const now = Date.now();

export const GUESTBOOK_ENTRIES = Array.from({ length: 14 }, (_, i) => ({
    id: 900 + i,
    authorName: `anon${i}`,
    message: `mensagem de teste numero ${i} para gerar scroll no guestbook`,
    createdAt: new Date(now - i * 60000).toISOString(),
}));

const json = (body) => ({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(body),
});

export async function stubApis(page) {
    await page.route("**/api/guestbook", (r) =>
        r.fulfill(json(GUESTBOOK_ENTRIES)),
    );
    await page.route("**/api/now-playing", (r) =>
        r.fulfill(json({ isPlaying: false })),
    );
    await page.route("**/api/visitors", (r) => {
        const htmx = r.request().headers()["hx-request"];
        if (htmx === "true") {
            return r.fulfill({
                status: 200,
                contentType: "text/html",
                body: '<span class="v-stat v-online">1 vendo agora</span><span class="v-stat v-views">10 visitas</span><span class="v-stat v-last">última há 1 min</span>',
            });
        }
        return r.fulfill(
            json({
                onlineNow: 1,
                totalViews: 10,
                lastVisitAt: new Date(now).toISOString(),
            }),
        );
    });
    await page.route("**/api/about", (r) =>
        r.fulfill(
            json({ version: "test", createdAt: null, lastUpdatedAt: null }),
        ),
    );
    await page.route("**/api/cover/**", (r) =>
        r.fulfill({ status: 404, contentType: "application/json", body: "{}" }),
    );
    await page.route("**/api/discord-user", (r) =>
        r.fulfill({ status: 404, contentType: "application/json", body: "{}" }),
    );
    await page.route("**/color.global.js", (r) => r.abort());
    await page.route("**/danmaku.min.js", (r) => r.abort());
    await page.route("**/cdn.discordapp.com/**", (r) => r.abort());
}

export async function openApp(page) {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector('#orb-menu[data-ready="1"]', {
        state: "attached",
    });
    await page.evaluate(() => {
        document.getElementById("conteudo").hidden = false;
    });
}

export async function openGuestbook(page) {
    await page.evaluate(() => {
        const dialog = document.getElementById("guestbook-dialog");
        if (!dialog.open) dialog.showModal();
    });
    await page.waitForSelector(".gb-msg");
}
