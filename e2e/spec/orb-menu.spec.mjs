import { expect, test } from "@playwright/test";
import { openApp, stubApis } from "../helpers.mjs";

test.beforeEach(async ({ page }) => {
    await stubApis(page);
    await openApp(page);
});

test("inicia fechado", async ({ page }) => {
    await expect(page.locator("#orb-toggle")).toHaveAttribute(
        "aria-expanded",
        "false",
    );
    await expect(page.locator("#orb-panel")).toBeHidden();
});

test("abre no clique e mostra os itens", async ({ page }) => {
    await page.locator("#orb-toggle").click();
    await expect(page.locator("#orb-panel")).toBeVisible();
    await expect(page.locator("#orb-toggle")).toHaveAttribute(
        "aria-expanded",
        "true",
    );
    await expect(page.locator("#orb-menu")).toHaveClass(/is-open/);
    expect(await page.locator(".orb-item").count()).toBe(7);
});

test("Esc fecha e devolve o foco ao botão", async ({ page }) => {
    await page.locator("#orb-toggle").click();
    await expect(page.locator("#orb-menu")).toHaveClass(/is-open/);
    await page.keyboard.press("Escape");
    await expect(page.locator("#orb-panel")).toBeHidden();
    await expect(page.locator("#orb-toggle")).toBeFocused();
});

test("clique fora fecha", async ({ page }) => {
    await page.locator("#orb-toggle").click();
    await expect(page.locator("#orb-menu")).toHaveClass(/is-open/);
    await page.mouse.click(200, 300);
    await expect(page.locator("#orb-panel")).toBeHidden();
});

test("Guestbook fecha o menu e abre o diálogo", async ({ page }) => {
    await page.locator("#orb-toggle").click();
    await page.locator("#orb-guestbook").click();
    await expect(page.locator("#orb-panel")).toBeHidden();
    await expect(page.locator("#guestbook-dialog")).toHaveJSProperty(
        "open",
        true,
    );
});

test("Jogos só aparece com GAMES_ENABLED=true", async ({ page, request }) => {
    await expect(page.locator("#orb-games")).toHaveCount(1);
    await page.locator("#orb-toggle").click();
    await expect(page.locator("#orb-games")).toBeVisible();

    const off = await request.get("http://127.0.0.1:3457/");
    expect(off.ok()).toBe(true);
    const html = await off.text();
    expect(html).not.toContain("orb-games");
    expect(html).not.toContain("games-dialog");
});

test("Personalizar só aparece com CUSTOMIZE_ENABLED=true", async ({
    page,
    request,
}) => {
    await expect(page.locator("#orb-theme")).toHaveCount(1);
    await expect(page.locator("#theme-dialog")).toHaveCount(1);

    const off = await request.get("http://127.0.0.1:3457/");
    expect(off.ok()).toBe(true);
    const html = await off.text();
    expect(html).not.toContain("orb-theme");
    expect(html).not.toContain("theme-dialog");
    expect(html).not.toContain("desktop-personalize");
});

test("reduced motion abre e fecha sem esperar transição", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator("#orb-toggle").click();
    await expect(page.locator("#orb-panel")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#orb-panel")).toBeHidden();
});

test("some com janela aberta e volta ao fechar", async ({ page }) => {
    await expect(page.locator("#orb-menu")).toBeVisible();
    await page.locator("#orb-toggle").click();
    await expect(page.locator("#orb-panel")).toBeVisible();
    await page.evaluate(() => {
        document.getElementById("theme-dialog").showModal();
    });
    await expect(page.locator("#orb-menu")).toBeHidden();
    await page.evaluate(() => {
        document.getElementById("theme-dialog").close();
    });
    await expect(page.locator("#orb-menu")).toBeVisible();
    await expect(page.locator("#orb-panel")).toBeHidden();
});

test("só aparece com o card aberto e fecha ao minimizar", async ({ page }) => {
    await page.evaluate(() => {
        document.getElementById("conteudo").hidden = true;
    });
    await expect(page.locator("#orb-menu")).toBeHidden();
    await page.evaluate(() => {
        document.getElementById("conteudo").hidden = false;
    });
    await expect(page.locator("#orb-menu")).toBeVisible();
    await page.locator("#orb-toggle").click();
    await expect(page.locator("#orb-panel")).toBeVisible();
    await page.evaluate(() => {
        document.getElementById("conteudo").hidden = true;
    });
    await expect(page.locator("#orb-menu")).toBeHidden();
    await page.evaluate(() => {
        document.getElementById("conteudo").hidden = false;
    });
    await expect(page.locator("#orb-panel")).toBeHidden();
});
