import { expect, test } from "@playwright/test";
import { openApp, stubApis } from "../helpers.mjs";

test.beforeEach(async ({ page }) => {
    await stubApis(page);
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
    await openApp(page);
});

test("canvas sazonal desenha sprites e guirlanda aparece em dezembro", async ({
    page,
}) => {
    await expect(page.locator(".status-bar-field")).toHaveCount(1);
    const overlay = page.locator("#nb-season-overlay");
    await expect(overlay).toBeVisible();
    await expect
        .poll(
            async () =>
                page.evaluate(() => {
                    const canvas = document.getElementById("nb-season-overlay");
                    if (!canvas) return 0;
                    const data = canvas
                        .getContext("2d")
                        .getImageData(0, 0, canvas.width, canvas.height).data;
                    let count = 0;
                    for (let i = 3; i < data.length; i += 4) {
                        if (data[i] > 0) count += 1;
                    }
                    return count;
                }),
            { timeout: 30000, intervals: [250, 500, 1000] },
        )
        .toBeGreaterThan(100);
    const month = new Date().getMonth() + 1;
    if (month === 12) {
        const lights = page.locator(".nb-title-lights");
        await expect(lights).toHaveCount(1);
        await expect(lights.locator(".nb-light")).toHaveCount(4);
        const first = await lights.getAttribute("data-variant");
        expect(first).toBeTruthy();
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForSelector('#orb-menu[data-ready="1"]', {
            state: "attached",
        });
        const second = await page
            .locator(".nb-title-lights")
            .getAttribute("data-variant");
        expect(second).not.toBe(first);
    } else {
        await expect(page.locator(".nb-title-lights")).toHaveCount(0);
    }
});
