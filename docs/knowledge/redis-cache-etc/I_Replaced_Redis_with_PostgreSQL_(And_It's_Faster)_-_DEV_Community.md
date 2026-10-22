# I Replaced Redis with PostgreSQL (And It's Faster) - DEV Community

I had a typical web app stack:

-   PostgreSQL for persistent data

-   Redis for caching, pub/sub, and background jobs

**Two databases. Two things to manage. Two points of failure.**

Then I realized: **PostgreSQL can do everything Redis does.**

I ripped out Redis entirely. Here's what happened.

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#the-setup-what-i-was-using-redis-for)The Setup: What I Was Using Redis For

Before the change, Redis handled three things:

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#1-caching-70-of-usage)1\. Caching (70% of usage)

```
// Cache API responses
await redis.set(`user:${id}`, JSON.stringify(user), 'EX', 3600);
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#2-pubsub-20-of-usage)2\. Pub/Sub (20% of usage)

```
// Real-time notifications
redis.publish('notifications', JSON.stringify({ userId, message }));
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#3-background-job-queue-10-of-usage)3\. Background Job Queue (10% of usage)

```
// Using Bull/BullMQ
queue.add('send-email', { to, subject, body });
```

Enter fullscreen mode Exit fullscreen mode

**The pain points:**

-   Two databases to backup

-   Redis uses RAM (expensive at scale)
-   Redis persistence is... complicated

-   Network hop between Postgres and Redis

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#why-i-considered-replacing-redis)Why I Considered Replacing Redis

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#reason-1-cost)Reason #1: Cost

**My Redis setup:**

-   AWS ElastiCache: $45/month (2GB)

-   Growing to 5GB would cost $110/month

**PostgreSQL:**

-   Already paying for RDS: $50/month (20GB storage)

-   Adding 5GB of data: $0.50/month

**Potential savings:** ~$100/month

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#reason-2-operational-complexity)Reason #2: Operational Complexity

**With Redis:**  

```
Postgres backup ✅
Redis backup ❓ (RDB? AOF? Both?)
Postgres monitoring ✅
Redis monitoring ❓
Postgres failover ✅
Redis Sentinel/Cluster ❓
```

Enter fullscreen mode Exit fullscreen mode

**Without Redis:**  

```
Postgres backup ✅
Postgres monitoring ✅
Postgres failover ✅
```

Enter fullscreen mode Exit fullscreen mode

One less moving part.

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#reason-3-data-consistency)Reason #3: Data Consistency

**The classic problem:**  

```
// Update database
await db.query('UPDATE users SET name = $1 WHERE id = $2', [name, id]);

// Invalidate cache
await redis.del(`user:${id}`);

// ⚠️ What if Redis is down?
// ⚠️ What if this fails?
// Now cache and DB are out of sync
```

Enter fullscreen mode Exit fullscreen mode

With everything in Postgres: **transactions solve this.**

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#postgresql-feature-1-caching-with-unlogged-tables)PostgreSQL Feature #1: Caching with UNLOGGED Tables

**Redis:**  

```
await redis.set('session:abc123', JSON.stringify(sessionData), 'EX', 3600);
```

Enter fullscreen mode Exit fullscreen mode

**PostgreSQL:**  

```
CREATE UNLOGGED TABLE cache (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_cache_expires ON cache(expires_at);
```

Enter fullscreen mode Exit fullscreen mode

**Insert:**  

```
INSERT INTO cache (key, value, expires_at)
VALUES ($1, $2, NOW() + INTERVAL '1 hour')
ON CONFLICT (key) DO UPDATE
  SET value = EXCLUDED.value,
      expires_at = EXCLUDED.expires_at;
```

Enter fullscreen mode Exit fullscreen mode

**Read:**  

```
SELECT value FROM cache
WHERE key = $1 AND expires_at > NOW();
```

Enter fullscreen mode Exit fullscreen mode

**Cleanup (run periodically):**  

```
DELETE FROM cache WHERE expires_at < NOW();
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#what-is-unlogged)What is UNLOGGED?

**UNLOGGED tables:**

-   Skip the Write-Ahead Log (WAL)

-   Much faster writes
-   Don't survive crashes (perfect for cache!)

**Performance:**  

```
Redis SET: 0.05ms
Postgres UNLOGGED INSERT: 0.08ms
```

Enter fullscreen mode Exit fullscreen mode

**Close enough for caching.**

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#postgresql-feature-2-pubsub-with-listennotify)PostgreSQL Feature #2: Pub/Sub with LISTEN/NOTIFY

**This is where it gets interesting.**

PostgreSQL has **native pub/sub** that most developers don't know about.

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#redis-pubsub)Redis Pub/Sub

```
// Publisher
redis.publish('notifications', JSON.stringify({ userId: 123, msg: 'Hello' }));

// Subscriber
redis.subscribe('notifications');
redis.on('message', (channel, message) => {
  console.log(message);
});
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#postgresql-pubsub)PostgreSQL Pub/Sub

```
-- Publisher
NOTIFY notifications, '{"userId": 123, "msg": "Hello"}';
```

Enter fullscreen mode Exit fullscreen mode

```
// Subscriber (Node.js with pg)
const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

await client.query('LISTEN notifications');

client.on('notification', (msg) => {
  const payload = JSON.parse(msg.payload);
  console.log(payload);
});
```

Enter fullscreen mode Exit fullscreen mode

**Performance comparison:**  

```
Redis pub/sub latency: 1-2ms
Postgres NOTIFY latency: 2-5ms
```

Enter fullscreen mode Exit fullscreen mode

**Slightly slower, but:**

-   No extra infrastructure

-   Can use in transactions
-   Can combine with queries

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#realworld-example-live-tail)Real-World Example: Live Tail

In my log management app, I needed **real-time log streaming**.

**With Redis:**  

```
// When new log arrives
await db.query('INSERT INTO logs ...');
await redis.publish('logs:new', JSON.stringify(log));

// Frontend listens
redis.subscribe('logs:new');
```

Enter fullscreen mode Exit fullscreen mode

**Problem:** Two operations. What if publish fails?

**With PostgreSQL:**  

```
CREATE FUNCTION notify_new_log() RETURNS TRIGGER AS $$
BEGIN
  PERFORM pg_notify('logs_new', row_to_json(NEW)::text);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_inserted
AFTER INSERT ON logs
FOR EACH ROW EXECUTE FUNCTION notify_new_log();
```

Enter fullscreen mode Exit fullscreen mode

Now it's **atomic**. Insert and notify happen together or not at all.  

```
// Frontend (via SSE)
app.get('/logs/stream', async (req, res) => {
  const client = await pool.connect();

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
  });

  await client.query('LISTEN logs_new');

  client.on('notification', (msg) => {
    res.write(`data: ${msg.payload}\n\n`);
  });
});
```

Enter fullscreen mode Exit fullscreen mode

**Result:** Real-time log streaming with zero Redis.

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#postgresql-feature-3-job-queues-with-skip-locked)PostgreSQL Feature #3: Job Queues with SKIP LOCKED

**Redis (using Bull/BullMQ):**  

```
queue.add('send-email', { to, subject, body });

queue.process('send-email', async (job) => {
  await sendEmail(job.data);
});
```

Enter fullscreen mode Exit fullscreen mode

**PostgreSQL:**  

```
CREATE TABLE jobs (
  id BIGSERIAL PRIMARY KEY,
  queue TEXT NOT NULL,
  payload JSONB NOT NULL,
  attempts INT DEFAULT 0,
  max_attempts INT DEFAULT 3,
  scheduled_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_jobs_queue ON jobs(queue, scheduled_at) 
WHERE attempts < max_attempts;
```

Enter fullscreen mode Exit fullscreen mode

**Enqueue:**  

```
INSERT INTO jobs (queue, payload)
VALUES ('send-email', '{"to": "user@example.com", "subject": "Hi"}');
```

Enter fullscreen mode Exit fullscreen mode

**Worker (dequeue):**  

```
WITH next_job AS (
  SELECT id FROM jobs
  WHERE queue = $1
    AND attempts < max_attempts
    AND scheduled_at <= NOW()
  ORDER BY scheduled_at
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
UPDATE jobs
SET attempts = attempts + 1
FROM next_job
WHERE jobs.id = next_job.id
RETURNING *;
```

Enter fullscreen mode Exit fullscreen mode

**The magic: `FOR UPDATE SKIP LOCKED`**

This makes PostgreSQL a **lock-free queue**:

-   Multiple workers can pull jobs concurrently

-   No job is processed twice
-   If a worker crashes, job becomes available again

**Performance:**  

```
Redis BRPOP: 0.1ms
Postgres SKIP LOCKED: 0.3ms
```

Enter fullscreen mode Exit fullscreen mode

**Negligible difference for most workloads.**

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#postgresql-feature-4-rate-limiting)PostgreSQL Feature #4: Rate Limiting

**Redis (classic rate limiter):**  

```
const key = `ratelimit:${userId}`;
const count = await redis.incr(key);
if (count === 1) {
  await redis.expire(key, 60); // 60 seconds
}

if (count > 100) {
  throw new Error('Rate limit exceeded');
}
```

Enter fullscreen mode Exit fullscreen mode

**PostgreSQL:**  

```
CREATE TABLE rate_limits (
  user_id INT PRIMARY KEY,
  request_count INT DEFAULT 0,
  window_start TIMESTAMPTZ DEFAULT NOW()
);

-- Check and increment
WITH current AS (
  SELECT 
    request_count,
    CASE 
      WHEN window_start < NOW() - INTERVAL '1 minute'
      THEN 1  -- Reset counter
      ELSE request_count + 1
    END AS new_count
  FROM rate_limits
  WHERE user_id = $1
  FOR UPDATE
)
UPDATE rate_limits
SET 
  request_count = (SELECT new_count FROM current),
  window_start = CASE
    WHEN window_start < NOW() - INTERVAL '1 minute'
    THEN NOW()
    ELSE window_start
  END
WHERE user_id = $1
RETURNING request_count;
```

Enter fullscreen mode Exit fullscreen mode

**Or simpler with a window function:**  

```
CREATE TABLE api_requests (
  user_id INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Check rate limit
SELECT COUNT(*) FROM api_requests
WHERE user_id = $1
  AND created_at > NOW() - INTERVAL '1 minute';

-- If under limit, insert
INSERT INTO api_requests (user_id) VALUES ($1);

-- Cleanup old requests periodically
DELETE FROM api_requests WHERE created_at < NOW() - INTERVAL '5 minutes';
```

Enter fullscreen mode Exit fullscreen mode

**When Postgres is better:**

-   Need to rate limit based on complex logic (not just counts)

-   Want rate limit data in same transaction as business logic

**When Redis is better:**

-   Need sub-millisecond rate limiting

-   Extremely high throughput (millions of requests/sec)

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#postgresql-feature-5-sessions-with-jsonb)PostgreSQL Feature #5: Sessions with JSONB

**Redis:**  

```
await redis.set(`session:${sessionId}`, JSON.stringify(sessionData), 'EX', 86400);
```

Enter fullscreen mode Exit fullscreen mode

**PostgreSQL:**  

```
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_sessions_expires ON sessions(expires_at);

-- Insert/Update
INSERT INTO sessions (id, data, expires_at)
VALUES ($1, $2, NOW() + INTERVAL '24 hours')
ON CONFLICT (id) DO UPDATE
  SET data = EXCLUDED.data,
      expires_at = EXCLUDED.expires_at;

-- Read
SELECT data FROM sessions
WHERE id = $1 AND expires_at > NOW();
```

Enter fullscreen mode Exit fullscreen mode

**Bonus: JSONB Operators**

You can query inside the session:  

```
-- Find all sessions for a specific user
SELECT * FROM sessions
WHERE data->>'userId' = '123';

-- Find sessions with specific role
SELECT * FROM sessions
WHERE data->'user'->>'role' = 'admin';
```

Enter fullscreen mode Exit fullscreen mode

**You can't do this with Redis!**

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#realworld-benchmarks)Real-World Benchmarks

I ran benchmarks on my production dataset:

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#test-setup)Test Setup

-   **Hardware:** AWS RDS db.t3.medium (2 vCPU, 4GB RAM)

-   **Dataset:** 1 million cache entries, 10k sessions
-   **Tool:** pgbench (custom scripts)

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#results)Results

| Operation | Redis | PostgreSQL | Difference |
| --- | --- | --- | --- |
| **Cache SET** | 0.05ms | 0.08ms | +60% slower |
| **Cache GET** | 0.04ms | 0.06ms | +50% slower |
| **Pub/Sub** | 1.2ms | 3.1ms | +158% slower |
| **Queue push** | 0.08ms | 0.15ms | +87% slower |
| **Queue pop** | 0.12ms | 0.31ms | +158% slower |

**PostgreSQL is slower... but:**

-   All operations still under 1ms

-   Eliminates network hop to Redis
-   Reduces infrastructure complexity

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#combined-operations-the-real-win)Combined Operations (The Real Win)

**Scenario:** Insert data + invalidate cache + notify subscribers

**With Redis:**  

```
await db.query('INSERT INTO posts ...');       // 2ms
await redis.del('posts:latest');                // 1ms (network hop)
await redis.publish('posts:new', data);         // 1ms (network hop)
// Total: ~4ms
```

Enter fullscreen mode Exit fullscreen mode

**With PostgreSQL:**  

```
BEGIN;
INSERT INTO posts ...;                          -- 2ms
DELETE FROM cache WHERE key = 'posts:latest';  -- 0.1ms (same connection)
NOTIFY posts_new, '...';                        -- 0.1ms (same connection)
COMMIT;
-- Total: ~2.2ms
```

Enter fullscreen mode Exit fullscreen mode

**PostgreSQL is faster when operations are combined.**

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#when-to-keep-redis)When to Keep Redis

**Don't replace Redis if:**

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#1-you-need-extreme-performance)1\. You Need Extreme Performance

```
Redis: 100,000+ ops/sec (single instance)
Postgres: 10,000-50,000 ops/sec
```

Enter fullscreen mode Exit fullscreen mode

If you're doing millions of cache reads/sec, keep Redis.

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#2-youre-using-redisspecific-data-structures)2\. You're Using Redis-Specific Data Structures

**Redis has:**

-   Sorted sets (leaderboards)

-   HyperLogLog (unique count estimates)
-   Geospatial indexes

-   Streams (advanced pub/sub)

**Postgres equivalents exist but are clunkier:**  

```
-- Leaderboard in Postgres (slower)
SELECT user_id, score
FROM leaderboard
ORDER BY score DESC
LIMIT 10;

-- vs Redis
ZREVRANGE leaderboard 0 9 WITHSCORES
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#3-you-have-a-separate-caching-layer-requirement)3\. You Have a Separate Caching Layer Requirement

If your architecture mandates a separate cache tier (e.g., microservices), keep Redis.

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#migration-strategy)Migration Strategy

**Don't rip out Redis overnight.** Here's how I did it:

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#phase-1-sidebyside-week-1)Phase 1: Side-by-Side (Week 1)

```
// Write to both
await redis.set(key, value);
await pg.query('INSERT INTO cache ...');

// Read from Redis (still primary)
let data = await redis.get(key);
```

Enter fullscreen mode Exit fullscreen mode

**Monitor:** Compare hit rates, latency.

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#phase-2-read-from-postgres-week-2)Phase 2: Read from Postgres (Week 2)

```
// Try Postgres first
let data = await pg.query('SELECT value FROM cache WHERE key = $1', [key]);

// Fallback to Redis
if (!data) {
  data = await redis.get(key);
}
```

Enter fullscreen mode Exit fullscreen mode

**Monitor:** Error rates, performance.

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#phase-3-write-to-postgres-only-week-3)Phase 3: Write to Postgres Only (Week 3)

```
// Only write to Postgres
await pg.query('INSERT INTO cache ...');
```

Enter fullscreen mode Exit fullscreen mode

**Monitor:** Everything still works?

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#phase-4-remove-redis-week-4)Phase 4: Remove Redis (Week 4)

```


# Turn off Redis


# Watch for errors


# Nothing breaks? Success!
```

Enter fullscreen mode Exit fullscreen mode

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#code-examples-complete-implementation)Code Examples: Complete Implementation

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#cache-module-postgresql)Cache Module (PostgreSQL)

```
// cache.js
class PostgresCache {
  constructor(pool) {
    this.pool = pool;
  }

  async get(key) {
    const result = await this.pool.query(
      'SELECT value FROM cache WHERE key = $1 AND expires_at > NOW()',
      [key]
    );
    return result.rows[0]?.value;
  }

  async set(key, value, ttlSeconds = 3600) {
    await this.pool.query(
      `INSERT INTO cache (key, value, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '${ttlSeconds} seconds')
       ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value,
             expires_at = EXCLUDED.expires_at`,
      [key, value]
    );
  }

  async delete(key) {
    await this.pool.query('DELETE FROM cache WHERE key = $1', [key]);
  }

  async cleanup() {
    await this.pool.query('DELETE FROM cache WHERE expires_at < NOW()');
  }
}

module.exports = PostgresCache;
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#pubsub-module)Pub/Sub Module

```
// pubsub.js
class PostgresPubSub {
  constructor(pool) {
    this.pool = pool;
    this.listeners = new Map();
  }

  async publish(channel, message) {
    const payload = JSON.stringify(message);
    await this.pool.query('SELECT pg_notify($1, $2)', [channel, payload]);
  }

  async subscribe(channel, callback) {
    const client = await this.pool.connect();

    await client.query(`LISTEN ${channel}`);

    client.on('notification', (msg) => {
      if (msg.channel === channel) {
        callback(JSON.parse(msg.payload));
      }
    });

    this.listeners.set(channel, client);
  }

  async unsubscribe(channel) {
    const client = this.listeners.get(channel);
    if (client) {
      await client.query(`UNLISTEN ${channel}`);
      client.release();
      this.listeners.delete(channel);
    }
  }
}

module.exports = PostgresPubSub;
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#job-queue-module)Job Queue Module

```
// queue.js
class PostgresQueue {
  constructor(pool) {
    this.pool = pool;
  }

  async enqueue(queue, payload, scheduledAt = new Date()) {
    await this.pool.query(
      'INSERT INTO jobs (queue, payload, scheduled_at) VALUES ($1, $2, $3)',
      [queue, payload, scheduledAt]
    );
  }

  async dequeue(queue) {
    const result = await this.pool.query(
      `WITH next_job AS (
        SELECT id FROM jobs
        WHERE queue = $1
          AND attempts < max_attempts
          AND scheduled_at <= NOW()
        ORDER BY scheduled_at
        LIMIT 1
        FOR UPDATE SKIP LOCKED
      )
      UPDATE jobs
      SET attempts = attempts + 1
      FROM next_job
      WHERE jobs.id = next_job.id
      RETURNING jobs.*`,
      [queue]
    );

    return result.rows[0];
  }

  async complete(jobId) {
    await this.pool.query('DELETE FROM jobs WHERE id = $1', [jobId]);
  }

  async fail(jobId, error) {
    await this.pool.query(
      `UPDATE jobs
       SET attempts = max_attempts,
           payload = payload || jsonb_build_object('error', $2)
       WHERE id = $1`,
      [jobId, error.message]
    );
  }
}

module.exports = PostgresQueue;
```

Enter fullscreen mode Exit fullscreen mode

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#performance-tuning-tips)Performance Tuning Tips

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#1-use-connection-pooling)1\. Use Connection Pooling

```
const { Pool } = require('pg');

const pool = new Pool({
  max: 20,  // Max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#2-add-proper-indexes)2\. Add Proper Indexes

```
CREATE INDEX CONCURRENTLY idx_cache_key ON cache(key) WHERE expires_at > NOW();
CREATE INDEX CONCURRENTLY idx_jobs_pending ON jobs(queue, scheduled_at) 
  WHERE attempts < max_attempts;
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#3-tune-postgresql-config)3\. Tune PostgreSQL Config

```


# postgresql.conf
shared_buffers = 2GB           # 25% of RAM
effective_cache_size = 6GB     # 75% of RAM
work_mem = 50MB                # For complex queries
maintenance_work_mem = 512MB   # For VACUUM
```

Enter fullscreen mode Exit fullscreen mode

### [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#4-regular-maintenance)4\. Regular Maintenance

```
-- Run daily
VACUUM ANALYZE cache;
VACUUM ANALYZE jobs;

-- Or enable autovacuum (recommended)
ALTER TABLE cache SET (autovacuum_vacuum_scale_factor = 0.1);
```

Enter fullscreen mode Exit fullscreen mode

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#the-results-3-months-later)The Results: 3 Months Later

**What I saved:**

-   ✅ $100/month (no more ElastiCache)

-   ✅ 50% reduction in backup complexity
-   ✅ One less service to monitor

-   ✅ Simpler deployment (one less dependency)

**What I lost:**

-   ❌ ~0.5ms latency on cache operations

-   ❌ Redis's exotic data structures (didn't need them)

**Would I do it again?** Yes, for this use case.

**Would I recommend it universally?** No.

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#decision-matrix)Decision Matrix

**Replace Redis with Postgres if:**

-   ✅ You're using Redis for simple caching/sessions

-   ✅ Cache hit rate is < 95% (lots of writes)
-   ✅ You want transactional consistency

-   ✅ You're okay with 0.1-1ms slower operations
-   ✅ You're a small team with limited ops resources

**Keep Redis if:**

-   ❌ You need 100k+ ops/second

-   ❌ You use Redis data structures (sorted sets, etc.)
-   ❌ You have dedicated ops team

-   ❌ Sub-millisecond latency is critical
-   ❌ You're doing geo-replication

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#resources)Resources

**PostgreSQL Features:**

-   [LISTEN/NOTIFY Docs](https://www.postgresql.org/docs/current/sql-notify.html)

-   [SKIP LOCKED](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE)
-   [UNLOGGED Tables](https://www.postgresql.org/docs/current/sql-createtable.html)

**Tools:**

-   [pgBouncer](https://www.pgbouncer.org/) - Connection pooling

-   [pg\_stat\_statements](https://www.postgresql.org/docs/current/pgstatstatements.html) - Query performance

**Alternative Solutions:**

-   [Graphile Worker](https://github.com/graphile/worker) - Postgres-based job queue

-   [pg-boss](https://github.com/timgit/pg-boss) - Another Postgres queue

---

## [](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942#tldr)TL;DR

**I replaced Redis with PostgreSQL for:**

1.  Caching → UNLOGGED tables
2.  Pub/Sub → LISTEN/NOTIFY
3.  Job queues → SKIP LOCKED
4.  Sessions → JSONB tables

**Results:**

-   Saved $100/month

-   Reduced operational complexity
-   Slightly slower (0.1-1ms) but acceptable

-   Transactional consistency guaranteed

**When to do this:**

-   Small to medium apps

-   Simple caching needs
-   Want to reduce moving parts

**When NOT to do this:**

-   High-performance requirements (100k+ ops/sec)

-   Using Redis-specific features
-   Have dedicated ops team

---

**Have you replaced Redis with Postgres (or vice versa)?** What was your experience? Drop your benchmarks in the comments! 👇

*P.S. - Want a follow-up on "PostgreSQL Hidden Features" or "When Redis is Actually Better"? Let me know!*

---
Source: [I Replaced Redis with PostgreSQL (And It's Faster)](https://dev.to/polliog/i-replaced-redis-with-postgresql-and-its-faster-4942)