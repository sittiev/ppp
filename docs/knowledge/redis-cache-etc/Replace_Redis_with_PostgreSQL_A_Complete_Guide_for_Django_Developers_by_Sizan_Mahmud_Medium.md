# Replace Redis with PostgreSQL: A Complete Guide for Django Developers | by Sizan Mahmud | Medium

[

![Sizan Mahmud](https://miro.medium.com/v2/resize:fill:64:64/1*RgheBokWniz7V-80HzgGyA.png)

](https://medium.com/@sizanmahmud08?source=post_page---byline--7cf413a97324---------------------------------------)

9 min read

Jan 15, 2026

Press enter or click to view image in full size

![](https://miro.medium.com/v2/resize:fit:764/1*wobHLe09kcQS8ufbgwDjTQ.png)

postgresql

## How to Use PostgreSQL for Caching, Pub/Sub, Job Queues, and More in Your Django Project

For years, Redis has been the go-to solution for caching, pub/sub messaging, background jobs, and session management in Django applications. But what if you could simplify your infrastructure and use PostgreSQL for all these use cases? Modern PostgreSQL offers powerful features that can replace Redis in most scenarios, reducing operational complexity and infrastructure costs.

In this comprehensive guide, we’ll explore how to leverage PostgreSQL as a complete replacement for Redis in your Django projects.

## Why Consider PostgreSQL Over Redis?

Before diving into implementation, let’s understand the benefits:

-   **Simplified Infrastructure**: One database instead of two means fewer moving parts to manage, monitor, and secure

-   **Reduced Costs**: Eliminate the need for separate Redis instances and associated hosting fees
-   **ACID Guarantees**: Enjoy transactional consistency across all your data operations

-   **Persistent Storage**: No need to worry about Redis persistence configurations or data loss
-   **Unified Backup Strategy**: Single database backup covers all your application data

-   **Lower Latency**: Eliminate network hops between your application, PostgreSQL, and Redis

## 1\. Caching with PostgreSQL in Django

PostgreSQL can serve as an effective cache backend using Django’s built-in database cache.

## Setup

```

CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.db.DatabaseCache',
        'LOCATION': 'cache_table',
        'OPTIONS': {
            'MAX_ENTRIES': 10000,
            'CULL_FREQUENCY': 3,  
        }
    }
}
```

## Create the Cache Table

```
python manage.py createcachetable
```

## Optimizing Cache Performance

Add indexes for better performance:

```
CREATE INDEX idx_cache_key ON cache_table(cache_key);
CREATE INDEX idx_expires ON cache_table(expires);
```

## Usage Example

```
from django.core.cache import cache
```

```


# Set cache
cache.set('user_profile_123', user_data, timeout=3600)# Get cache
user_data = cache.get('user_profile_123')# Delete cache
cache.delete('user_profile_123')# Cache decorator
from django.views.decorators.cache import cache_page@cache_page(60 * 15)  # Cache for 15 minutes
def my_view(request):
    return render(request, 'template.html')
```

## 2\. Pub/Sub with PostgreSQL LISTEN/NOTIFY

PostgreSQL’s LISTEN/NOTIFY feature provides lightweight pub/sub messaging without external dependencies.

## Implementation

```


# pubsub.py
import psycopg2
import psycopg2.extensions
import json
import select
```

```
class PostgresPubSub:
    def __init__(self, database_url):
        self.conn = psycopg2.connect(database_url)
        self.conn.set_isolation_level(psycopg2.extensions.ISOLATION_LEVEL_AUTOCOMMIT)
        self.cursor = self.conn.cursor()        def publish(self, channel, message):
        """Publish a message to a channel"""
        payload = json.dumps(message)
        self.cursor.execute(
            "SELECT pg_notify(%s, %s);",
            (channel, payload)
        )        def subscribe(self, channels, callback):
        """Subscribe to channels and execute callback on messages"""
        for channel in channels:
            self.cursor.execute(f"LISTEN {channel};")                print(f"Subscribed to channels: {channels}")                while True:
            if select.select([self.conn], [], [], 5) == ([], [], []):
                continue                        self.conn.poll()
            while self.conn.notifies:
                notify = self.conn.notifies.pop(0)
                message = json.loads(notify.payload)
                callback(notify.channel, message)        def close(self):
        self.cursor.close()
        self.conn.close()
```

## Django Integration

```

from django.core.management.base import BaseCommand
from myapp.pubsub import PostgresPubSub
from django.conf import settings
```

```
class Command(BaseCommand):
    help = 'Listen to PostgreSQL pub/sub channels'    def handle(self, *args, **options):
        pubsub = PostgresPubSub(settings.DATABASES['default']['NAME'])                def message_handler(channel, message):
            self.stdout.write(
                self.style.SUCCESS(f'Received on {channel}: {message}')
            )
            # Handle your message logic here
            if channel == 'notifications':
                # Send notification
                pass
            elif channel == 'events':
                # Process event
                pass                pubsub.subscribe(['notifications', 'events'], message_handler)
```

## Publishing Messages

```

from myapp.pubsub import PostgresPubSub
from django.conf import settings
```

```
def send_notification(request):
    pubsub = PostgresPubSub(settings.DATABASES['default']['NAME'])
    pubsub.publish('notifications', {
        'user_id': request.user.id,
        'message': 'New notification',
        'timestamp': str(timezone.now())
    })
    pubsub.close()
    return JsonResponse({'status': 'sent'})
```

## 3\. Real-Time Log Streaming with PostgreSQL

Stream logs in real-time using PostgreSQL’s LISTEN/NOTIFY combined with table triggers.

## Setup

```

CREATE TABLE application_logs (
    id SERIAL PRIMARY KEY,
    level VARCHAR(20),
    message TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);
```

```
-- Create notify function
CREATE OR REPLACE FUNCTION notify_log_insert()
RETURNS trigger AS $$
BEGIN
    PERFORM pg_notify(
        'log_stream',
        json_build_object(
            'id', NEW.id,
            'level', NEW.level,
            'message', NEW.message,
            'metadata', NEW.metadata,
            'created_at', NEW.created_at
        )::text
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;-- Create trigger
CREATE TRIGGER log_insert_trigger
AFTER INSERT ON application_logs
FOR EACH ROW
EXECUTE FUNCTION notify_log_insert();
```

## Django Logger

```

import logging
from django.db import connection
```

```
class PostgresLogHandler(logging.Handler):
    def emit(self, record):
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO application_logs (level, message, metadata)
                VALUES (%s, %s, %s)
                """,
                [
                    record.levelname,
                    self.format(record),
                    {
                        'pathname': record.pathname,
                        'lineno': record.lineno,
                        'funcName': record.funcName,
                    }
                ]
            )# settings.py
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'postgres': {
            'class': 'myapp.logging_handler.PostgresLogHandler',
            'level': 'INFO',
        },
    },
    'loggers': {
        'myapp': {
            'handlers': ['postgres'],
            'level': 'INFO',
        },
    },
}
```

## 4\. Background Job Queue with SKIP LOCKED

PostgreSQL’s `FOR UPDATE SKIP LOCKED` enables efficient job queue implementation without race conditions.

## Database Setup

```
CREATE TABLE job_queue (
    id SERIAL PRIMARY KEY,
    queue_name VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    priority INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    retry_count INTEGER DEFAULT 0,
    scheduled_at TIMESTAMP DEFAULT NOW(),
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

```
CREATE INDEX idx_queue_processing ON job_queue(queue_name, status, priority DESC, scheduled_at)
WHERE status = 'pending';
```

## Django Job Queue Implementation

```

from django.db import transaction, connection
from datetime import datetime, timedelta
import json
```

```
class JobQueue:
    @staticmethod
    def enqueue(queue_name, payload, priority=0, scheduled_at=None):
        """Add a job to the queue"""
        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO job_queue (queue_name, payload, priority, scheduled_at)
                VALUES (%s, %s, %s, %s)
                RETURNING id
                """,
                [queue_name, json.dumps(payload), priority, scheduled_at or datetime.now()]
            )
            job_id = cursor.fetchone()[0]
        return job_id        @staticmethod
    def dequeue(queue_name, batch_size=1):
        """Fetch and lock jobs for processing"""
        with transaction.atomic():
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    UPDATE job_queue
                    SET status = 'processing',
                        started_at = NOW(),
                        updated_at = NOW()
                    WHERE id IN (
                        SELECT id FROM job_queue
                        WHERE queue_name = %s
                        AND status = 'pending'
                        AND scheduled_at <= NOW()
                        ORDER BY priority DESC, scheduled_at ASC
                        LIMIT %s
                        FOR UPDATE SKIP LOCKED
                    )
                    RETURNING id, payload
                    """,
                    [queue_name, batch_size]
                )
                return cursor.fetchall()        @staticmethod
    def complete_job(job_id, success=True, error_message=None):
        """Mark job as completed or failed"""
        with connection.cursor() as cursor:
            if success:
                cursor.execute(
                    """
                    UPDATE job_queue
                    SET status = 'completed',
                        completed_at = NOW(),
                        updated_at = NOW()
                    WHERE id = %s
                    """,
                    [job_id]
                )
            else:
                cursor.execute(
                    """
                    UPDATE job_queue
                    SET status = CASE
                        WHEN retry_count + 1 >= max_retries THEN 'failed'
                        ELSE 'pending'
                    END,
                    retry_count = retry_count + 1,
                    error_message = %s,
                    scheduled_at = CASE
                        WHEN retry_count + 1 < max_retries
                        THEN NOW() + INTERVAL '5 minutes' * POWER(2, retry_count)
                        ELSE scheduled_at
                    END,
                    updated_at = NOW()
                    WHERE id = %s
                    """,
                    [error_message, job_id]
                )
```

## Worker Implementation

```

from django.core.management.base import BaseCommand
from myapp.job_queue import JobQueue
import time
import json
```

```
class Command(BaseCommand):
    help = 'Process background jobs from PostgreSQL queue'    def add_arguments(self, parser):
        parser.add_argument('queue_name', type=str)
        parser.add_argument('--batch-size', type=int, default=5)    def handle(self, *args, **options):
        queue_name = options['queue_name']
        batch_size = options['batch_size']                self.stdout.write(f'Worker started for queue: {queue_name}')                while True:
            jobs = JobQueue.dequeue(queue_name, batch_size)                        if not jobs:
                time.sleep(1)
                continue                        for job_id, payload in jobs:
                try:
                    data = json.loads(payload)
                    self.process_job(data)
                    JobQueue.complete_job(job_id, success=True)
                    self.stdout.write(
                        self.style.SUCCESS(f'Job {job_id} completed')
                    )
                except Exception as e:
                    JobQueue.complete_job(job_id, success=False, error_message=str(e))
                    self.stdout.write(
                        self.style.ERROR(f'Job {job_id} failed: {str(e)}')
                    )        def process_job(self, data):
        # Your job processing logic here
        task_type = data.get('task_type')                if task_type == 'send_email':
            # Send email logic
            pass
        elif task_type == 'process_image':
            # Image processing logic
            pass
```

## Usage Example

```

from myapp.job_queue import JobQueue
```

```
def create_task(request):
    # Enqueue a job
    job_id = JobQueue.enqueue(
        'default',
        {
            'task_type': 'send_email',
            'to': 'user@example.com',
            'subject': 'Welcome',
            'body': 'Welcome to our platform!'
        },
        priority=1
    )
    return JsonResponse({'job_id': job_id})
```

## 5\. Rate Limiting with PostgreSQL

Implement sophisticated rate limiting using PostgreSQL’s window functions and atomic operations.

## Database Setup

```
CREATE TABLE rate_limits (
    id SERIAL PRIMARY KEY,
    identifier VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);
```

```
CREATE INDEX idx_rate_limits_lookup ON rate_limits(identifier, action, timestamp DESC);
```

## Rate Limiter Implementation

```

from django.db import connection
from datetime import datetime, timedelta
```

```
class RateLimiter:
    @staticmethod
    def check_rate_limit(identifier, action, max_requests, window_seconds):
        """
        Check if rate limit is exceeded
        Returns: (allowed: bool, remaining: int, reset_at: datetime)
        """
        window_start = datetime.now() - timedelta(seconds=window_seconds)                with connection.cursor() as cursor:
            # Count requests in window
            cursor.execute(
                """
                SELECT COUNT(*) FROM rate_limits
                WHERE identifier = %s
                AND action = %s
                AND timestamp > %s
                """,
                [identifier, action, window_start]
            )
            count = cursor.fetchone()[0]                        if count >= max_requests:
                # Get oldest request in window for reset time
                cursor.execute(
                    """
                    SELECT timestamp FROM rate_limits
                    WHERE identifier = %s
                    AND action = %s
                    AND timestamp > %s
                    ORDER BY timestamp ASC
                    LIMIT 1
                    """,
                    [identifier, action, window_start]
                )
                oldest = cursor.fetchone()[0]
                reset_at = oldest + timedelta(seconds=window_seconds)
                return False, 0, reset_at                        # Record this request
            cursor.execute(
                """
                INSERT INTO rate_limits (identifier, action)
                VALUES (%s, %s)
                """,
                [identifier, action]
            )                        remaining = max_requests - count - 1
            reset_at = datetime.now() + timedelta(seconds=window_seconds)
            return True, remaining, reset_at        @staticmethod
    def cleanup_old_records(days=7):
        """Clean up old rate limit records"""
        cutoff = datetime.now() - timedelta(days=days)
        with connection.cursor() as cursor:
            cursor.execute(
                "DELETE FROM rate_limits WHERE timestamp < %s",
                [cutoff]
            )
```

## Django Middleware

```

from django.http import JsonResponse
from myapp.rate_limiter import RateLimiter
```

```
class RateLimitMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response    def __call__(self, request):
        # Use IP address as identifier
        identifier = self.get_client_ip(request)
        action = f"{request.method}:{request.path}"                # 100 requests per minute
        allowed, remaining, reset_at = RateLimiter.check_rate_limit(
            identifier, action, max_requests=100, window_seconds=60
        )                response = self.get_response(request) if allowed else JsonResponse(
            {'error': 'Rate limit exceeded'},
            status=429
        )                # Add rate limit headers
        response['X-RateLimit-Limit'] = '100'
        response['X-RateLimit-Remaining'] = str(remaining)
        response['X-RateLimit-Reset'] = reset_at.isoformat()                return response        def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip# settings.py
MIDDLEWARE = [
    # ... other middleware
    'myapp.middleware.RateLimitMiddleware',
]
```

## Decorator for View-Level Rate Limiting

```

from functools import wraps
from django.http import JsonResponse
from myapp.rate_limiter import RateLimiter
```

```
def rate_limit(max_requests=60, window_seconds=60):
    def decorator(view_func):
        @wraps(view_func)
        def wrapped_view(request, *args, **kwargs):
            identifier = request.user.id if request.user.is_authenticated else request.META.get('REMOTE_ADDR')
            action = f"{view_func.__name__}"                        allowed, remaining, reset_at = RateLimiter.check_rate_limit(
                identifier, action, max_requests, window_seconds
            )                        if not allowed:
                return JsonResponse(
                    {
                        'error': 'Rate limit exceeded',
                        'reset_at': reset_at.isoformat()
                    },
                    status=429
                )                        return view_func(request, *args, **kwargs)
        return wrapped_view
    return decorator# Usage
@rate_limit(max_requests=10, window_seconds=60)
def api_endpoint(request):
    return JsonResponse({'data': 'success'})
```

## 6\. Session Management with JSONB

Django supports PostgreSQL for session storage out of the box, with JSONB providing efficient storage.

## Setup

```

SESSION_ENGINE = 'django.contrib.sessions.backends.db'
```

```
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'your_db',
        'USER': 'your_user',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

## Create Session Table

```
python manage.py migrate
```

## Custom Session Model with JSONB

For more control, create a custom session backend:

```

from django.contrib.sessions.models import Session
from django.db import models
```

```
class CustomSession(models.Model):
    session_key = models.CharField(max_length=40, primary_key=True)
    session_data = models.JSONField()  # Uses JSONB in PostgreSQL
    expire_date = models.DateTimeField(db_index=True)
    user_id = models.IntegerField(null=True, db_index=True)
    ip_address = models.GenericIPAddressField(null=True)
    user_agent = models.TextField(null=True)        class Meta:
        db_table = 'custom_sessions'
        indexes = [
            models.Index(fields=['user_id', 'expire_date']),
        ]
```

## Advanced Session Queries

```

active_sessions = CustomSession.objects.filter(
    user_id=user.id,
    expire_date__gt=timezone.now()
)
```

```


# Query session data using JSONB
from django.contrib.postgres.fields import JSONFieldsessions_with_cart = CustomSession.objects.filter(
    session_data__cart__isnull=False
)
```

## Performance Optimization Tips

## 1\. Indexing Strategy

```

CREATE INDEX idx_cache_expires ON cache_table(expires) WHERE expires IS NOT NULL;
```

```
-- Job queue
CREATE INDEX idx_job_status ON job_queue(status, scheduled_at) WHERE status = 'pending';-- Rate limits
CREATE INDEX idx_rate_limits_window ON rate_limits(identifier, action, timestamp DESC);-- Sessions
CREATE INDEX idx_session_expire ON django_session(expire_date);
```

## 2\. Connection Pooling

```

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'your_db',
        'CONN_MAX_AGE': 600,  
        'OPTIONS': {
            'connect_timeout': 10,
        }
    }
}
```

Consider using pgBouncer for production environments to handle connection pooling at the database level.

## 3\. Vacuum and Maintenance

```
-- Regular maintenance
VACUUM ANALYZE job_queue;
VACUUM ANALYZE rate_limits;
VACUUM ANALYZE cache_table;
```

```
-- Auto-vacuum settings in postgresql.conf
autovacuum = on
autovacuum_vacuum_scale_factor = 0.1
autovacuum_analyze_scale_factor = 0.05
```

## 4\. Partitioning for High-Volume Tables

```

CREATE TABLE rate_limits (
    id SERIAL,
    identifier VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
) PARTITION BY RANGE (timestamp);
```

```
CREATE TABLE rate_limits_2025_01 PARTITION OF rate_limits
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
```

## When to Still Use Redis

While PostgreSQL can handle most use cases, Redis remains better for:

-   **Extremely high-frequency operations**: Millions of operations per second

-   **Complex data structures**: HyperLogLog, sorted sets, geospatial indexes
-   **Sub-millisecond latency requirements**: When every microsecond counts

-   **Temporary data only**: When you truly don’t need persistence
-   **Distributed caching**: Multi-region cache synchronization

## Monitoring and Troubleshooting

## Key Metrics to Monitor

```

from django.core.management.base import BaseCommand
from django.db import connection
```

```
class Command(BaseCommand):
    def handle(self, *args, **options):
        with connection.cursor() as cursor:
            # Check queue depth
            cursor.execute(
                "SELECT queue_name, COUNT(*) FROM job_queue WHERE status = 'pending' GROUP BY queue_name"
            )
            self.stdout.write("Queue depths:")
            for row in cursor.fetchall():
                self.stdout.write(f"  {row[0]}: {row[1]}")                        # Check long-running queries
            cursor.execute(
                """
                SELECT pid, now() - pg_stat_activity.query_start AS duration, query
                FROM pg_stat_activity
                WHERE state = 'active' AND now() - pg_stat_activity.query_start > interval '1 minute'
                """
            )
            self.stdout.write("\nLong-running queries:")
            for row in cursor.fetchall():
                self.stdout.write(f"  PID {row[0]}: {row[1]} - {row[2][:100]}")
```

## Conclusion

PostgreSQL is a powerful, versatile database that can effectively replace Redis for caching, pub/sub messaging, job queues, rate limiting, and session management in Django applications. By consolidating these functions into PostgreSQL, you can simplify your infrastructure, reduce operational overhead, and maintain strong data consistency guarantees.

The implementations provided in this guide offer production-ready solutions that scale well for most applications. Start by migrating one component at a time, monitor performance, and adjust based on your specific requirements.

For high-traffic applications with millions of requests per second, a hybrid approach using both PostgreSQL and Redis might be optimal. However, for the majority of Django projects, PostgreSQL alone provides an elegant, maintainable solution that reduces complexity while delivering excellent performance.

Ready to simplify your stack? Start replacing Redis with PostgreSQL today and experience the benefits of a unified data infrastructure.

---
> **Note:** This page contains 1 cross-origin iframe(s) that could not be accessed due to browser security policies. Some content may be missing. Links to these iframes have been preserved where possible.


---
Source: [Replace Redis with PostgreSQL: A Complete Guide for Django Developers](https://medium.com/@sizanmahmud08/replace-redis-with-postgresql-a-complete-guide-for-django-developers-7cf413a97324)