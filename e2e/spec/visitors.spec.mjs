import { expect, test } from "@playwright/test";
import { stubApis } from "../helpers.mjs";

test.beforeEach(async ({ page }) => {
    await stubApis(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector('.orb-menu[data-ready="1"]', {
        state: "attached",
    });
});

test("tooltip de visitantes aparece ao abrir o card e some com fade", async ({
    page,
}) => {
    await expect(page.locator("#visitors")).toBeHidden();
    await page.locator("#logon-enter").click();
    const visitors = page.locator("#visitors");
    await expect(visitors).toBeVisible();
    await expect(visitors).not.toHaveClass(/is-hidden/);
    await expect(page.locator("#visitors .v-stat")).toHaveCount(3);

    await expect(visitors).toHaveClass(/is-hidden/, { timeout: 7000 });

    await page.hover(".avatar-wrap");
    await expect(visitors).not.toHaveClass(/is-hidden/);
    await expect(visitors).toBeVisible();
});

test("tooltip aparece com o fallback de visitas indisponíveis", async ({
    page,
}) => {
    await page.route("**/api/visitors", (route) => {
        const htmx = route.request().headers()["hx-request"];
        if (htmx === "true") {
            return route.fulfill({
                status: 200,
                contentType: "text/html",
                body: '<span class="v-stat v-offline">visitas indisponíveis</span>',
            });
        }
        return route.fulfill({
            status: 500,
            contentType: "application/json",
            body: '{"code":"VISITORS_FAILED"}',
        });
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("#logon-enter").click();
    const visitors = page.locator("#visitors");
    await expect(visitors).toBeVisible();
    await expect(visitors).toContainText("visitas indisponíveis");
});

test("tooltip entra com fade-in ao abrir o card", async ({ page }) => {
    const visitors = page.locator("#visitors");
    await expect(visitors).toHaveClass(/is-hidden/);
    await page.evaluate(() => {
        window.__visitorOpacityAtOpen = null;
        const card = document.getElementById("conteudo");
        const tooltip = document.getElementById("visitors");
        new MutationObserver(() => {
            if (card.hidden || window.__visitorOpacityAtOpen !== null) return;
            window.__visitorOpacityAtOpen = getComputedStyle(tooltip).opacity;
        }).observe(card, {
            attributes: true,
            attributeFilter: ["hidden"],
        });
    });
    await page.locator("#logon-enter").click();
    await expect(visitors).not.toHaveClass(/is-hidden/);
    const opacityAtOpen = await page.evaluate(
        () => window.__visitorOpacityAtOpen,
    );
    expect(Number(opacityAtOpen)).toBeLessThan(0.1);
    await expect(visitors).toHaveCSS("opacity", "1", { timeout: 2000 });
});
