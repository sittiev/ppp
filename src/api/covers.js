import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getSql, runSqlFile } from "../lib/db.js";

const dataFile = join(
    dirname(fileURLToPath(import.meta.url)),
    "..",
    "data",
    "game-covers.json",
);
const manifest = JSON.parse(readFileSync(dataFile, "utf8"));
const games = manifest.games;
const gamesBySlug = new Map(games.map((game) => [game.slug, game]));

const LIBRETRO = {
    gc: "Nintendo - GameCube",
    wii: "Nintendo - Wii",
    wiiu: "Nintendo - Wii U",
    sw: "Nintendo - Switch",
    n3ds: "Nintendo - Nintendo 3DS",
    psp: "Sony - PlayStation Portable",
    ps2: "Sony - PlayStation 2",
    ps3: "Sony - PlayStation 3",
    psx: "Sony - PlayStation",
    x360: "Microsoft - Xbox 360",
    xbox: "Microsoft - Xbox",
};

const CACHE_TTL_DAYS = 30;
const FETCH_TIMEOUT_MS = 8_000;
const MAX_IMAGE_BYTES = 4_000_000;
const MIN_IMAGE_BYTES = 1_024;
const USER_AGENT =
    "profile-covers/1.0 (+https://github.com/sassiestrhihno/boxshelf-source)";

let schemaReady = false;

async function ensureSchema() {
    if (schemaReady) return;
    await runSqlFile("game_covers.sql");
    schemaReady = true;
}

function sourceUrls(game) {
    if (game.category === "pc") {
        if (!game.appid) return [];
        const base = `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}`;
        return [
            `${base}/library_600x900_2x.jpg`,
            `${base}/library_600x900.jpg`,
        ];
    }
    const system = LIBRETRO[game.category];
    const name = game.libretro_name;
    if (!system || !name) return [];
    const file = encodeURIComponent(`${name}.png`);
    return [
        `https://thumbnails.libretro.com/${encodeURIComponent(system)}/Named_Boxarts/${file}`,
        `https://raw.githubusercontent.com/libretro-thumbnails/${system.replaceAll(" ", "_")}/master/Named_Boxarts/${file}`,
    ];
}

function sniffImage(bytes) {
    if (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
    ) {
        return "image/png";
    }
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8) {
        return "image/jpeg";
    }
    if (
        bytes.length >= 12 &&
        bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP"
    ) {
        return "image/webp";
    }
    return null;
}

async function downloadImage(url) {
    try {
        const response = await fetch(url, {
            headers: { "User-Agent": USER_AGENT, Accept: "image/*" },
            signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
            redirect: "follow",
        });
        if (!response.ok) return null;
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length < MIN_IMAGE_BYTES || bytes.length > MAX_IMAGE_BYTES) {
            return null;
        }
        const contentType = sniffImage(bytes);
        if (!contentType) return null;
        return { bytes, contentType };
    } catch (error) {
        console.warn("cover download failed", { url, error: error.message });
        return null;
    }
}

async function readCache(slug) {
    try {
        await ensureSchema();
        const rows = await getSql()`
            select content_type, image_data, fetched_at, expires_at
            from game_covers
            where slug = ${slug}
        `;
        if (!rows.length) return null;
        const row = rows[0];
        return {
            contentType: row.content_type,
            bytes: Buffer.from(row.image_data, "base64"),
            fetchedAt: new Date(row.fetched_at).getTime(),
            expiresAt: new Date(row.expires_at).getTime(),
        };
    } catch (error) {
        console.warn("cover cache read failed", { slug, error: error.message });
        return null;
    }
}

async function writeCache(slug, sourceUrl, image) {
    try {
        await ensureSchema();
        await getSql()`
            insert into game_covers
                (slug, source_url, content_type, image_data,
                 fetched_at, expires_at)
            values
                (${slug}, ${sourceUrl}, ${image.contentType},
                 ${image.bytes.toString("base64")}, now(),
                 now() + ${CACHE_TTL_DAYS} * interval '1 day')
            on conflict (slug) do update set
                source_url = excluded.source_url,
                content_type = excluded.content_type,
                image_data = excluded.image_data,
                fetched_at = now(),
                expires_at = excluded.expires_at
        `;
    } catch (error) {
        console.warn("cover cache write failed", {
            slug,
            error: error.message,
        });
    }
}

async function getCover(slug) {
    const game = gamesBySlug.get(slug);
    if (!game) return null;

    const cached = await readCache(slug);
    if (cached && cached.expiresAt > Date.now()) {
        return {
            bytes: cached.bytes,
            contentType: cached.contentType,
            source: "cache",
        };
    }

    for (const url of sourceUrls(game)) {
        const image = await downloadImage(url);
        if (!image) continue;
        await writeCache(slug, url, image);
        return {
            bytes: image.bytes,
            contentType: image.contentType,
            source: url,
        };
    }

    if (cached) {
        return {
            bytes: cached.bytes,
            contentType: cached.contentType,
            source: "stale",
        };
    }

    return null;
}

function hasGame(slug) {
    return gamesBySlug.has(slug);
}

async function getCoverage() {
    let rows = [];
    try {
        await ensureSchema();
        rows = await getSql()`
            select slug, source_url, content_type, fetched_at, expires_at
            from game_covers
        `;
    } catch (error) {
        console.warn("cover coverage read failed", { error: error.message });
    }

    const bySlug = new Map(rows.map((row) => [row.slug, row]));
    return {
        cached: rows.length,
        total: games.length,
        games: games.map((game) => {
            const row = bySlug.get(game.slug);
            return {
                slug: game.slug,
                title: game.title,
                category: game.category,
                source: row ? row.source_url : null,
                contentType: row ? row.content_type : null,
                fetchedAt: row ? new Date(row.fetched_at).toISOString() : null,
                expiresAt: row ? new Date(row.expires_at).toISOString() : null,
                status: row ? "cached" : "missing",
            };
        }),
    };
}

export { getCover, getCoverage, hasGame };
