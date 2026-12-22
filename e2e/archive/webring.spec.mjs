import { expect, test } from "@playwright/test";
import { stubApis } from "../helpers.mjs";

const BARS = 13;
const BANNERS = 9;

test.beforeEach(async ({ page }) => {
    await stubApis(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector('.orb-menu[data-ready="1"]', {
        state: "attached",
    });
});

test("mostra as 13 userbars numa caixa fixa no canto inferior esquerdo", async ({
    page,
}) => {
    const info = await page.evaluate(() => {
        const box = document.querySelector(".webring-bars");
        const imgs = [...box.querySelectorAll("img")];
        const banners = [...box.querySelectorAll(".webring-banners img")];
        const r = box.getBoundingClientRect();
        const style = getComputedStyle(box);
        return {
            count: imgs.length,
            banners: banners.length,
            bannersLoaded: banners.filter(
                (img) => img.complete && img.naturalWidth > 0,
            ).length,
            loaded: imgs.filter((img) => img.complete && img.naturalWidth > 0)
                .length,
            position: style.position,
            left: Math.round(r.x),
            width: Math.round(r.width),
            barWidth: Math.round(imgs[0].getBoundingClientRect().width),
            hasBorder: style.borderTopWidth,
            boxPointerEvents: style.pointerEvents,
            imgPointerEvents: getComputedStyle(imgs[0]).pointerEvents,
        };
    });
    expect(info.count).toBe(BARS + BANNERS);
    expect(info.banners).toBe(BANNERS);
    expect(info.bannersLoaded).toBe(BANNERS);
    expect(info.loaded).toBe(BARS + BANNERS);
    expect(info.position).toBe("fixed");
    expect(info.left).toBe(10);
    expect(info.barWidth).toBe(350);
    expect(info.width).toBeGreaterThan(info.barWidth);
    expect(info.hasBorder).toBe("1px");
    expect(info.boxPointerEvents).toBe("auto");
    expect(info.imgPointerEvents).toBe("none");
});

test("some quando o profile card abre", async ({ page }) => {
    await page.locator("#logon-enter").click();
    await expect(page.locator("#conteudo")).toBeVisible();
    await expect(page.locator(".webring-bars")).toBeHidden();
    await page.locator("#conteudo .is-minimize").click();
    await expect(page.locator("#logon-screen")).toBeVisible();
    await expect(page.locator(".webring-bars")).toBeVisible();
});

test("cabe no iPhone SE sem sobrepor botão, marca e desligar", async ({
    page,
}) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload({ waitUntil: "domcontentloaded" });
    const info = await page.evaluate(() => {
        const box = document.querySelector(".webring-bars");
        const bar = box.getBoundingClientRect();
        const pane = document
            .querySelector(".logon-pane")
            .getBoundingClientRect();
        const badge = document
            .querySelector(".logon-shutdown")
            .getBoundingClientRect();
        const brand = document
            .querySelector(".logon-brand")
            .getBoundingClientRect();
        return {
            boxWidth: Math.round(bar.width),
            belowPane: bar.top > pane.bottom,
            aboveBadge: bar.bottom < badge.top,
            aboveBrand: bar.bottom < brand.top,
            scrollable: box.scrollHeight > box.clientHeight + 1,
            overflowX: document.documentElement.scrollWidth > innerWidth + 1,
        };
    });
    expect(info.boxWidth).toBeLessThanOrEqual(355);
    expect(info.belowPane).toBe(true);
    expect(info.aboveBadge).toBe(true);
    expect(info.aboveBrand).toBe(true);
    expect(info.scrollable).toBe(true);
    expect(info.overflowX).toBe(false);
});

test("em 320px a caixa encolhe junto com a tela", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.reload({ waitUntil: "domcontentloaded" });
    const info = await page.evaluate(() => {
        const box = document.querySelector(".webring-bars");
        const bar = box.getBoundingClientRect();
        const img = box.querySelector("img").getBoundingClientRect();
        return {
            boxWidth: Math.round(bar.width),
            imgWidth: Math.round(img.width),
            overflowX: document.documentElement.scrollWidth > innerWidth + 1,
        };
    });
    expect(info.boxWidth).toBeLessThanOrEqual(300);
    expect(info.imgWidth).toBeLessThan(info.boxWidth);
    expect(info.overflowX).toBe(false);
});
