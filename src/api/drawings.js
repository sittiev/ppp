import { getSql, runSqlFile } from "../lib/db.js";
import { esc } from "../lib/html.js";
import { formatShortAgo } from "../lib/time.js";

const CACHE_TTL_MS = 15_000;
const RATE_LIMIT_WINDOW_SECS = 30;
const RATE_LIMIT_MAX = 1;
const MAX_AUTHOR_LENGTH = 30;
const MAX_IMAGE_BYTES = 1_000_000;
const MAX_DRAWINGS_KEPT = 200;
const WALL_LIMIT = 4;
const GALLERY_LIMIT = 60;

const PNG_PREFIX = "data:image/png;base64,";
const PNG_SIGNATURE = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

let schemaReady = false;

const cache = { entries: null, fetchedAt: 0 };

async function ensureSchema() {
    if (schemaReady) return;
    await runSqlFile("drawings.sql");
    await runSqlFile("index_drawings.sql");
    await runSqlFile("drawings_rate_limits.sql");
    await runSqlFile("check_drawings_rate_limit.sql");
    schemaReady = true;
}

async function checkRateLimit(clientKey) {
    try {
        await ensureSchema();
        const [row] =
            await getSql()`select * from check_drawings_rate_limit(${clientKey}, ${RATE_LIMIT_MAX}, ${RATE_LIMIT_WINDOW_SECS})`;
        return {
            allowed: row.allowed === true,
            retryAfterSecs: Number(row.retry_after_secs) || 0,
        };
    } catch (error) {
        console.warn("drawings rate limit check failed", {
            error: error.message,
        });
        return { allowed: true, retryAfterSecs: 0 };
    }
}

function validateImage(body) {
    const authorName =
        typeof body.authorName === "string" && body.authorName.trim()
            ? body.authorName.trim()
            : "Anônimo";
    const image = typeof body.image === "string" ? body.image : "";
    const width = Number(body.width);
    const height = Number(body.height);

    if (authorName.length > MAX_AUTHOR_LENGTH) {
        return {
            ok: false,
            code: "AUTHOR_TOO_LONG",
            message: `Nome máximo de ${MAX_AUTHOR_LENGTH} caracteres.`,
        };
    }
    if (
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width < 1 ||
        height < 1 ||
        width > 2000 ||
        height > 2000
    ) {
        return {
            ok: false,
            code: "DRAWING_SIZE_INVALID",
            message: "Dimensões inválidas.",
        };
    }
    const maxBase64Length =
        PNG_PREFIX.length + Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 2;
    if (!image.startsWith(PNG_PREFIX) || image.length > maxBase64Length) {
        return {
            ok: false,
            code: "DRAWING_IMAGE_INVALID",
            message: "Imagem inválida.",
        };
    }
    const base64 = image.slice(PNG_PREFIX.length);
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
        return {
            ok: false,
            code: "DRAWING_IMAGE_INVALID",
            message: "Imagem inválida.",
        };
    }
    const bytes = Buffer.from(base64, "base64");
    if (
        bytes.length > MAX_IMAGE_BYTES ||
        bytes.length < PNG_SIGNATURE.length ||
        !bytes.subarray(0, 8).equals(PNG_SIGNATURE)
    ) {
        return {
            ok: false,
            code: "DRAWING_IMAGE_INVALID",
            message: "Imagem inválida.",
        };
    }
    return { ok: true, authorName, imageData: base64, width, height };
}

function mapEntry(row) {
    return {
        id: Number(row.id),
        width: Number(row.width),
        height: Number(row.height),
        authorName: row.author_name,
        createdAt: new Date(row.created_at).toISOString(),
    };
}

function invalidateCache() {
    cache.entries = null;
    cache.fetchedAt = 0;
}

async function getRecentEntries() {
    if (cache.entries && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
        return cache.entries;
    }
    await ensureSchema();
    const db = getSql();
    const rows = await db`
        select id, width, height, author_name, created_at
        from drawings
        order by created_at desc, id desc
        limit ${GALLERY_LIMIT}
    `;
    const entries = rows.map(mapEntry);
    cache.entries = entries;
    cache.fetchedAt = Date.now();
    return entries;
}

async function insertDrawing(imageData, width, height, authorName) {
    await ensureSchema();
    const db = getSql();
    const [row] = await db`
        insert into drawings (image_data, width, height, author_name)
        values (${imageData}, ${width}, ${height}, ${authorName})
        returning id, width, height, author_name, created_at
    `;
    await db`
        delete from drawings
        where id not in (
            select id
            from drawings
            order by created_at desc, id desc
            limit ${MAX_DRAWINGS_KEPT}
        )
    `;
    invalidateCache();
    return mapEntry(row);
}

async function getDrawingImage(id) {
    await ensureSchema();
    const rows =
        await getSql()`select image_data from drawings where id = ${id}`;
    if (!rows.length) return null;
    return Buffer.from(rows[0].image_data, "base64");
}

function paperAttrs(entry) {
    return `data-id="${entry.id}" data-url="/api/drawings/${entry.id}" data-author="${esc(entry.authorName)}" data-time="${esc(formatShortAgo(entry.createdAt))}"`;
}

function renderPaper(entry, index) {
    return `<button type="button" class="drawing-paper" style="--i:${index};--rot:${(entry.id % 5) - 2}deg" ${paperAttrs(entry)} aria-label="Desenho de ${esc(entry.authorName)}">
        <img src="/api/drawings/${entry.id}" alt="Desenho de ${esc(entry.authorName)}" width="${entry.width}" height="${entry.height}" loading="lazy" decoding="async" draggable="false">
    </button>`;
}

function renderWallHtml(entries) {
    if (!entries.length) return "";
    return entries.slice(0, WALL_LIMIT).map(renderPaper).join("");
}

function renderGalleryItem(entry) {
    return `<button type="button" class="drawing-tile" ${paperAttrs(entry)}>
        <img src="/api/drawings/${entry.id}" alt="Desenho de ${esc(entry.authorName)}" width="${entry.width}" height="${entry.height}" loading="lazy" decoding="async" draggable="false">
        <span class="drawing-tile-meta">${esc(entry.authorName)} - ${esc(formatShortAgo(entry.createdAt))}</span>
    </button>`;
}

function renderGalleryHtml(entries) {
    if (!entries.length) {
        return `<p class="dw-empty">Nenhum desenho ainda. Seja o primeiro!</p>`;
    }
    return entries.map(renderGalleryItem).join("");
}

export {
    checkRateLimit,
    getDrawingImage,
    getRecentEntries,
    insertDrawing,
    renderGalleryHtml,
    renderWallHtml,
    validateImage,
};
