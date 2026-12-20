import { expect, test } from "@playwright/test";
import tokens from "../tokens.json" with { type: "json" };

const fixture = new URL("../fixtures/dock.html", import.meta.url).href;

const typography = (page, selector) =>
    page.locator(selector).evaluate((el) => {
        const s = getComputedStyle(el);
        return {
            font: s.font,
            color: s.color,
            letterSpacing: s.letterSpacing,
            lineHeight: s.lineHeight,
            textShadow: s.textShadow,
        };
    });

const focusRing = (page, selector) =>
    page.locator(selector).evaluate((el) => {
        const s = getComputedStyle(el);
        return {
            outlineStyle: s.outlineStyle,
            outlineWidth: s.outlineWidth,
            outlineColor: s.outlineColor,
            outlineOffset: s.outlineOffset,
            boxShadow: s.boxShadow,
        };
    });

test.beforeEach(async ({ page }) => {
    await page.goto(fixture);
});

test("label do dock replica o title-bar-text do 7.css", async ({ page }) => {
    const ref = await typography(page, "#ref-title");
    const dock = await typography(page, "#dock-label");
    expect(dock).toEqual(ref);
    expect(dock.font).toContain("12px");
    expect(dock.font).toContain(tokens.font.ui.family);
    expect(dock.lineHeight).toBe(tokens.titleBar.text.lineHeight);
});

test("foco do item do dock usa o anel do botão 7.css", async ({ page }) => {
    await page.keyboard.press("Tab");
    const ref = await focusRing(page, "#ref-button");
    await page.keyboard.press("Tab");
    const dock = await focusRing(page, "#dock-profile");
    expect(dock).toEqual(ref);
    expect(dock.outlineStyle).toBe("dotted");
    expect(dock.boxShadow).toContain("inset");
});
