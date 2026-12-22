import { expect, test } from "@playwright/test";

const PORTED = 11;
const PAGE_SIZE = 24;
const CLASSICS = 40;
const LINKS = 11;

test("página branca, centralizada, sem webring e com botão Voltar", async ({
    page,
}) => {
    const res = await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    expect(res.status()).toBe(200);
    await expect(page).toHaveTitle("Jogos");

    const info = await page.evaluate(() => {
        const body = getComputedStyle(document.body);
        const wrap = document.querySelector(".wrap").getBoundingClientRect();
        return {
            bg: body.backgroundColor,
            color: body.color,
            wrapWidth: Math.round(wrap.width),
            centered: Math.abs(innerWidth / 2 - (wrap.x + wrap.width / 2)) < 2,
            wrapMax: getComputedStyle(document.querySelector(".wrap")).maxWidth,
        };
    });
    expect(info.bg).toBe("rgb(255, 255, 255)");
    expect(info.color).toBe("rgb(0, 0, 0)");
    expect(info.wrapWidth).toBeLessThanOrEqual(720);
    expect(info.wrapMax).toBe("720px");
    expect(info.centered).toBe(true);

    await expect(page.locator(".ring")).toHaveCount(0);
    await page.locator("#back").click();
    await expect(page).toHaveURL(/\/$/);
});

test("tabela com os 11 jogos portados primeiro", async ({ page }) => {
    await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    await expect(page.locator("table.ported tbody tr")).toHaveCount(PORTED);
    await expect(
        page.locator("table.ported tbody tr a").first(),
    ).toHaveAttribute("target", "_blank");
    const firstSection = await page.evaluate(() =>
        document.querySelector("h2").textContent.trim().toLowerCase(),
    );
    expect(firstSection).toBe("portados");
});

test("grid de 1 a 4 colunas e lista infinita de 24 em 24", async ({ page }) => {
    await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    const grid = page.locator("#flash-grid");
    await expect(grid.locator(".card")).toHaveCount(PAGE_SIZE);

    const cols = async () =>
        grid.evaluate(
            (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
        );
    expect(await cols()).toBe(4);

    const img = await grid.locator(".card img").first().boundingBox();
    expect(Math.round(img.width)).toBe(Math.round(img.height));

    await page.locator("#sentinel").scrollIntoViewIfNeeded();
    await expect
        .poll(async () => grid.locator(".card").count())
        .toBeGreaterThan(PAGE_SIZE);
});

test("pesquisar filtra por nome", async ({ page }) => {
    await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    await page.locator("#search").fill("mario");
    await expect(page.locator("#flash-grid .card")).toHaveCount(1);
    await expect(page.locator("#flash-grid .card span")).toHaveText(
        "Super Mario 63",
    );

    await page.locator("#search").fill("zzzzz");
    await expect(page.locator("#flash-grid .card")).toHaveCount(0);
    await expect(page.locator("#sentinel")).toHaveText("nada encontrado");
});

test("ordenar Z–A e filtrar só clássicos", async ({ page }) => {
    await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    await page.locator("#sort").selectOption("za");
    await expect(page.locator("#flash-grid .card span").first()).toHaveText(
        "Zombocalypse",
    );

    await page.locator("#sort").selectOption("az");
    await page.locator("#filter").selectOption("classic");
    await expect(page.locator("#sentinel")).toContainText("/40");
    for (let i = 0; i < 3; i++) {
        await page.locator("#sentinel").scrollIntoViewIfNeeded();
    }
    await expect
        .poll(async () => page.locator("#flash-grid .card").count())
        .toBe(CLASSICS);
});

test("filtro por letra A–Z", async ({ page }) => {
    await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    await page.locator("#letters button", { hasText: /^a$/ }).click();
    const titles = await page
        .locator("#flash-grid .card span")
        .allTextContents();
    expect(titles.length).toBeGreaterThan(0);
    expect(titles.every((t) => t.toLowerCase().startsWith("a"))).toBe(true);

    await page.locator("#letters button", { hasText: "todos" }).click();
    await expect(page.locator("#flash-grid .card").first()).toBeVisible();
});

test("clicar no card abre o player embutido e Fechar limpa o iframe", async ({
    page,
}) => {
    await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    const first = page.locator("#flash-grid .card").first();
    const title = (await first.locator("span").textContent()).trim();
    await first.click();

    const dialog = page.locator("#player");
    await expect(dialog).toHaveJSProperty("open", true);
    await expect(page.locator("#player-title")).toHaveText(title);
    await expect(page.locator("#player-frame")).toHaveAttribute(
        "src",
        /flash-games\.io\/.+\.embed$/,
    );

    await page.locator("#player-close").click();
    await expect(dialog).toHaveJSProperty("open", false);
    await expect(page.locator("#player-frame")).toHaveAttribute(
        "src",
        "about:blank",
    );
});

test("links de acervo abrem em nova aba com noopener", async ({ page }) => {
    await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    const info = await page.evaluate(() => {
        const links = [...document.querySelectorAll("a[target='_blank']")];
        return {
            noopener: links.every((a) => a.rel.includes("noopener")),
            external: links.every((a) => !a.href.startsWith(location.origin)),
        };
    });
    expect(info.noopener).toBe(true);
    expect(info.external).toBe(true);
    expect(await page.locator(".links li").count()).toBe(LINKS);
});

test("iPhone SE: 2 colunas, sem estouro de largura", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/jogos", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#flash-grid .card")).toHaveCount(PAGE_SIZE);
    const info = await page.evaluate(() => ({
        cols: getComputedStyle(
            document.getElementById("flash-grid"),
        ).gridTemplateColumns.split(" ").length,
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
    }));
    expect(info.cols).toBe(2);
    expect(info.overflow).toBe(false);
});

test("retro só aparece com RETRO_ENABLED=true", async ({ page, request }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const item = page.locator('.orb-item[href="/jogos"]');
    await expect(item).toHaveCount(1);
    await expect(item).toHaveAttribute("target", "_blank");
    await expect(item).toHaveAttribute("rel", /noopener/);

    const off = await request.get("http://127.0.0.1:3457/");
    expect(await off.text()).not.toContain('href="/jogos"');
    expect((await request.get("http://127.0.0.1:3457/jogos")).status()).toBe(
        404,
    );
    expect((await request.get("/jogos")).status()).toBe(200);
});
