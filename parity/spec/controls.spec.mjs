import { expect, test } from "@playwright/test";
import tokens from "../tokens.json" with { type: "json" };

const fixture = new URL("../fixtures/controls.html", import.meta.url).href;

test.beforeEach(async ({ page }) => {
    await page.goto(fixture);
});

test("botão tem a caixa canônica", async ({ page }) => {
    const box = await page.locator("#btn-normal").boundingBox();
    expect(Math.round(box.height)).toBe(tokens.button.box.h);
    expect(Math.round(box.width)).toBeGreaterThanOrEqual(tokens.button.box.w);
});

test("botão tem o raio canônico", async ({ page }) => {
    const radius = await page
        .locator("#btn-normal")
        .evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
    expect(radius).toBe(`${tokens.button.radius.px}px`);
});

test("checkbox usa a caixa do 7.css", async ({ page }) => {
    const box = await page.locator("label[for=check]").evaluate((el) => {
        const style = getComputedStyle(el, "::before");
        return { w: style.width, h: style.height };
    });
    expect(parseFloat(box.w)).toBe(tokens.checkbox.box.w);
    expect(parseFloat(box.h)).toBe(tokens.checkbox.box.h);
});

test("gradiente do botão respeita o hard stop do token", async ({ page }) => {
    const background = await page
        .locator("#btn-normal")
        .evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(background).toContain(`${tokens.button.gradientHardStop.pct}%`);
});
