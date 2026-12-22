import "dotenv/config";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { getAboutInfo, renderHtml as renderAboutHtml } from "./api/about.js";
import { getCover, getCoverage, hasGame } from "./api/covers.js";
import {
    checkRateLimit as checkDrawingsRateLimit,
    getDrawingImage,
    getRecentEntries as getRecentDrawings,
    insertDrawing,
    renderGalleryHtml,
    renderWallHtml,
    validateImage,
} from "./api/drawings.js";
import {
    checkRateLimit,
    getRecentEntries,
    insertEntry,
    renderEntryHtml,
    renderHtml as renderGuestbookHtml,
    validateInput,
} from "./api/guestbook.js";
import { getNowPlaying, renderHtml } from "./api/now-playing.js";
import {
    renderHtml as renderVisitorsHtml,
    trackAndGetStats,
} from "./api/visitors.js";
import { config } from "./config.js";
import { getBuildInfo } from "./lib/build.js";
import { getUserAgent, getVerifiedIp } from "./lib/request.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, "..", "public");
const app = new Hono();

app.get("/version.json", (c) =>
    c.json({ version: getBuildInfo().version }, 200, {
        "Cache-Control": "no-store",
    }),
);

app.get("/index.html", (c) => c.redirect("/"));

const sectionGates = [
    ["games", () => config.gamesEnabled],
    ["customize", () => config.customizeEnabled],
    ["retro", () => config.retroEnabled],
];

function stripDisabledSections(html) {
    return sectionGates.reduce((output, [name, isEnabled]) => {
        if (isEnabled()) return output;
        return output.replace(
            new RegExp(
                `[ \\t]*<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->\\n?`,
                "g",
            ),
            "",
        );
    }, html);
}

function sendHtml(c, fileName) {
    try {
        const html = stripDisabledSections(
            readFileSync(join(publicDir, fileName), "utf8").replaceAll(
                "__V__",
                getBuildInfo().version,
            ),
        );
        return c.html(html, 200, { "Cache-Control": "no-store" });
    } catch (error) {
        console.error("html handler failed", {
            file: fileName,
            error: error.message,
        });
        return c.text("Página temporariamente indisponível.", 500);
    }
}

app.get("/", (c) => sendHtml(c, "index.html"));
app.get("/jogos", (c) => {
    if (!config.retroEnabled) return c.notFound();
    return sendHtml(c, "jogos.html");
});

app.use("*", async (c, next) => {
    await next();
    const path = c.req.path;
    if (path === "/styles.css" || path.startsWith("/assets/")) {
        c.header("Cache-Control", "public, max-age=31536000, immutable");
    }
});

app.use("*", serveStatic({ root: publicDir }));

app.get("/api/now-playing", async (c) => {
    try {
        const nowPlayingTrack = await getNowPlaying();

        if (c.req.header("hx-request") === "true") {
            return c.html(renderHtml(nowPlayingTrack));
        }

        return c.json(nowPlayingTrack ?? { isPlaying: false });
    } catch (error) {
        console.error("now-playing handler failed", { error: error.message });
        return c.json(
            {
                code: "NOW_PLAYING_FAILED",
                message: "Unable to fetch now-playing data.",
            },
            500,
        );
    }
});

app.get("/api/discord-user", (c) => {
    if (!config.discordUserId) {
        return c.json({ error: "Discord user ID not configured" }, 404);
    }
    return c.json({ userId: config.discordUserId });
});

app.get("/api/guestbook", async (c) => {
    try {
        const entries = await getRecentEntries();

        if (c.req.header("hx-request") === "true") {
            return c.html(renderGuestbookHtml(entries));
        }

        return c.json(entries);
    } catch (error) {
        console.error("guestbook GET handler failed", { error: error.message });
        return c.json(
            {
                code: "GUESTBOOK_FAILED",
                message: "Unable to fetch guestbook entries.",
            },
            500,
        );
    }
});

app.post("/api/guestbook", async (c) => {
    try {
        const body = await c.req.parseBody();
        const validation = validateInput(body);
        if (!validation.ok) {
            return c.json(
                {
                    code: "GUESTBOOK_INVALID",
                    message: validation.message,
                },
                400,
            );
        }
        const ip = getVerifiedIp(c);
        const ua = getUserAgent(c);
        const limited = await checkRateLimit(ip, ua);
        if (limited) {
            return c.json(
                {
                    code: "GUESTBOOK_RATE_LIMITED",
                    message: "Calma aí. Tenta de novo em instantes.",
                    retry_after_seconds: 30,
                },
                429,
                { "Retry-After": "30" },
            );
        }
        const entry = await insertEntry(
            validation.sanitizedName,
            validation.sanitizedMessage,
            ip,
            ua,
        );
        if (c.req.header("hx-request") === "true") {
            return c.html(renderEntryHtml(entry, validation.authorName));
        }

        return c.json(entry, 201);
    } catch (error) {
        console.error("guestbook POST handler failed", {
            error: error.message,
        });
        return c.json(
            {
                code: "GUESTBOOK_POST_FAILED",
                message: "Não foi possível postar a mensagem.",
            },
            500,
        );
    }
});

app.get("/api/drawings", async (c) => {
    try {
        const entries = await getRecentDrawings();

        if (c.req.header("hx-request") === "true") {
            return c.html(renderWallHtml(entries));
        }

        return c.json(entries);
    } catch (error) {
        console.error("drawings GET handler failed", { error: error.message });
        return c.json(
            {
                code: "DRAWINGS_FAILED",
                message: "Unable to fetch drawings.",
            },
            500,
        );
    }
});

app.get("/api/drawings/wall", async (c) => {
    try {
        const entries = await getRecentDrawings();
        return c.html(renderWallHtml(entries));
    } catch (error) {
        console.error("drawings wall handler failed", { error: error.message });
        return c.text("Wall failed", 500);
    }
});

app.get("/api/drawings/gallery", async (c) => {
    try {
        const entries = await getRecentDrawings();
        return c.html(renderGalleryHtml(entries));
    } catch (error) {
        console.error("drawings gallery handler failed", {
            error: error.message,
        });
        return c.text("Gallery failed", 500);
    }
});

app.post("/api/drawings", async (c) => {
    try {
        const body = await c.req.parseBody();
        const validation = validateImage(body);
        if (!validation.ok) {
            return c.json(
                {
                    code: "DRAWING_INVALID",
                    message: validation.message,
                },
                400,
            );
        }
        const ip = getVerifiedIp(c);
        const ua = getUserAgent(c);
        const limited = await checkDrawingsRateLimit(ip, ua);
        if (limited) {
            return c.json(
                {
                    code: "DRAWING_RATE_LIMITED",
                    message: "Muitos desenhos. Tenta de novo em instantes.",
                    retry_after_seconds: 30,
                },
                429,
                { "Retry-After": "30" },
            );
        }
        const entry = await insertDrawing(
            validation.imageBuffer,
            validation.width,
            validation.height,
            ip,
            ua,
        );
        if (c.req.header("hx-request") === "true") {
            return c.html(renderWallHtml([entry]));
        }

        return c.json(entry, 201);
    } catch (error) {
        console.error("drawings POST handler failed", { error: error.message });
        return c.json(
            {
                code: "DRAWING_POST_FAILED",
                message: "Não foi possível publicar o desenho.",
            },
            500,
        );
    }
});

app.get("/api/drawings/:id", async (c) => {
    try {
        const id = Number(c.req.param("id"));
        if (!Number.isInteger(id) || id < 1) return c.text("Not found", 404);
        const image = await getDrawingImage(id);
        if (!image) return c.text("Not found", 404);
        return c.body(image, 200, {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=31536000, immutable",
        });
    } catch (error) {
        console.error("drawings image handler failed", {
            error: error.message,
        });
        return c.text("Not found", 500);
    }
});

app.get("/api/about", (c) => {
    const info = getAboutInfo();

    if (c.req.header("hx-request") === "true") {
        return c.html(renderAboutHtml(info));
    }

    return c.json(info);
});

app.get("/api/cover/:slug", async (c) => {
    const slug = c.req.param("slug");
    if (!/^[a-z0-9-]{1,64}$/.test(slug) || !hasGame(slug)) {
        return c.text("Not found", 404);
    }
    try {
        const cover = await getCover(slug);
        if (!cover) {
            return c.redirect(`/assets/images/covers/${slug}.webp`, 302);
        }
        return c.body(cover.bytes, 200, {
            "Content-Type": cover.contentType,
            "Cache-Control":
                "public, max-age=86400, stale-while-revalidate=604800",
        });
    } catch (error) {
        console.error("cover handler failed", { slug, error: error.message });
        return c.text("Cover unavailable", 500);
    }
});

app.get("/api/covers", async (c) => {
    try {
        return c.json(await getCoverage());
    } catch (error) {
        console.error("covers handler failed", { error: error.message });
        return c.json(
            {
                code: "COVERS_FAILED",
                message: "Unable to read cover coverage.",
            },
            500,
        );
    }
});

app.get("/api/visitors", async (c) => {
    try {
        let city = c.req.header("x-vercel-ip-city") || "";
        try {
            city = decodeURIComponent(city);
        } catch {}

        const visitor = {
            ip: getVerifiedIp(c),
            userAgent: getUserAgent(c),
            country: c.req.header("x-vercel-ip-country") || "",
            city,
        };

        const stats = await trackAndGetStats(visitor);

        if (c.req.header("hx-request") === "true") {
            return c.html(renderVisitorsHtml(stats));
        }

        return c.json(stats);
    } catch (error) {
        console.error("visitors handler failed", { error: error.message });
        if (c.req.header("hx-request") === "true") {
            return c.html(
                '<span class="v-stat v-offline">visitas indisponíveis</span>',
                200,
                { "Cache-Control": "no-store" },
            );
        }
        return c.json(
            {
                code: "VISITORS_FAILED",
                message: "Unable to track visit.",
            },
            500,
        );
    }
});

if (!process.env.VERCEL) {
    serve({ fetch: app.fetch, port: config.port }, (info) => {
        console.log(`Servidor rodando em http://localhost:${info.port}`);
    });
}

export default app;
