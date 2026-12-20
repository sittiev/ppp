import { expect, test } from "@playwright/test";
import { openApp, openGuestbook, stubApis } from "../helpers.mjs";

const upButton = (page) =>
    page
        .locator("#gb-messages")
        .locator("xpath=ancestor::div[contains(@class,'vsb-wrap')]")
        .locator(".vsb-up");

const buttonStyle = (locator) =>
    locator.evaluate((el) => {
        const before = getComputedStyle(el, "::before");
        const after = getComputedStyle(el, "::after");
        const self = getComputedStyle(el);
        return {
            coverOpacity: before.opacity,
            coverBackground: before.backgroundImage,
            coverTransition: `${before.transitionProperty} ${before.transitionDuration}`,
            selfBackground: self.backgroundImage,
            afterShadow: after.boxShadow,
            afterRadius: after.borderTopLeftRadius,
            height: Math.round(el.getBoundingClientRect().height),
        };
    });

test.beforeEach(async ({ page }) => {
    await stubApis(page);
    await openApp(page);
    await openGuestbook(page);
});

test("setas nascem neutras e do tamanho esperado", async ({ page }) => {
    const styles = await buttonStyle(upButton(page));
    expect(styles.afterShadow).toBe("none");
    expect(styles.afterRadius).toBe("0px");
    expect(Number(styles.coverOpacity)).toBe(1);
    expect(styles.coverBackground).toContain("rgb(242, 242, 242)");
    expect(styles.coverTransition).toContain("opacity");
    expect(styles.coverTransition).not.toContain("0s");
    expect(styles.height).toBeGreaterThanOrEqual(21);
});

test("hover revela o accent com transição e pressed escurece", async ({
    page,
}) => {
    const up = upButton(page);
    const rest = await buttonStyle(up);
    const box = await up.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect
        .poll(async () => Number((await buttonStyle(up)).coverOpacity))
        .toBeLessThan(0.1);
    const hover = await buttonStyle(up);
    expect(hover.selfBackground).toContain("color(srgb");
    expect(hover.selfBackground).not.toBe(rest.coverBackground);
    await page.mouse.down();
    await expect
        .poll(async () => (await buttonStyle(up)).selfBackground)
        .not.toBe(hover.selfBackground);
    await page.mouse.up();
});
