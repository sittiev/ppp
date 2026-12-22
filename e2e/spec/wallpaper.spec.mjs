import { expect, test } from "@playwright/test";
import { openApp, stubApis } from "../helpers.mjs";

test.beforeEach(async ({ page }) => {
    await stubApis(page);
    await openApp(page);
});

test("aplica o plano de fundo do Windows 7 por padrão", async ({ page }) => {
    await expect(page.locator("body")).toHaveClass(/has-wallpaper/);
    const wallpaper = await page.evaluate(() =>
        getComputedStyle(document.body).getPropertyValue("--page-wallpaper"),
    );
    expect(wallpaper).toContain("wallpaper-1.jpg");
});

test("ignora wallpaper antigo salvo no navegador", async ({ page }) => {
    await page.evaluate(() => {
        localStorage.setItem(
            "theme-settings",
            JSON.stringify({ mode: 1, wallpaper: "13.jpg" }),
        );
        window.Theme.init();
    });
    const wallpaper = await page.evaluate(() =>
        getComputedStyle(document.body).getPropertyValue("--page-wallpaper"),
    );
    expect(wallpaper).toContain("wallpaper-1.jpg");
    expect(wallpaper).not.toContain("13.jpg");
});

test("diálogo de personalização não oferece escolha de plano de fundo", async ({
    page,
}) => {
    await page.locator("#orb-toggle").click();
    await page.locator("#orb-theme").click();
    const dialog = page.locator("#theme-dialog");
    await expect(dialog).toHaveJSProperty("open", true);
    await expect(page.locator("#theme-wallpaper-grid")).toHaveCount(0);
    await expect(
        dialog.locator("legend", { hasText: "Plano de fundo" }),
    ).toHaveCount(0);
});
