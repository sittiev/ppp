import { expect, test } from "@playwright/test";
import { stubApis } from "../helpers.mjs";

test.beforeEach(async ({ page }) => {
    await stubApis(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector('.orb-menu[data-ready="1"]', {
        state: "attached",
    });
});

test("abre no logon: esconde dock e orb, mostrando o danmaku", async ({
    page,
}) => {
    await expect(page.locator("#logon-screen")).toBeVisible();
    await expect(page.locator(".logon-tile")).toBeVisible();
    await expect(page.locator(".aero-dock")).toHaveCount(0);
    await expect(page.locator(".orb-menu")).toBeHidden();
    await expect(page.locator("#gb-danmaku-overlay")).toBeVisible();
});

test("Entrar abre o profile card", async ({ page }) => {
    await expect(page.locator("#conteudo")).toBeHidden();
    await page.locator("#logon-enter").click();
    await expect(page.locator("#logon-screen")).toBeHidden();
    await expect(page.locator("#conteudo")).toBeVisible();
    expect(
        await page.evaluate(() =>
            document.documentElement.classList.contains("is-logged-in"),
        ),
    ).toBe(true);
});

test("Enter no teclado também entra", async ({ page }) => {
    await page.keyboard.press("Enter");
    await expect(page.locator("#logon-screen")).toBeHidden();
});

test("minimizar a janela volta para o logon", async ({ page }) => {
    await page.locator("#logon-enter").click();
    await expect(page.locator("#conteudo")).toBeVisible();
    await page.locator("#conteudo .is-minimize").click();
    await expect(page.locator("#logon-screen")).toBeVisible();
    await expect(page.locator("#conteudo")).toBeHidden();
    expect(
        await page.evaluate(() =>
            document.documentElement.classList.contains("is-logged-in"),
        ),
    ).toBe(false);
});

test("fechar a janela volta para o logon", async ({ page }) => {
    await page.locator("#logon-enter").click();
    await expect(page.locator("#conteudo")).toBeVisible();
    await page.locator("#conteudo .is-close").click();
    await expect(page.locator("#logon-screen")).toBeVisible();
    await expect(page.locator("#conteudo")).toBeHidden();
});

test("F5 mostra o logon de novo", async ({ page }) => {
    await page.locator("#logon-enter").click();
    await expect(page.locator("#logon-screen")).toBeHidden();
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("#logon-screen")).toBeVisible();
    await expect(page.locator("#conteudo")).toBeHidden();
    expect(
        await page.evaluate(() =>
            document.documentElement.classList.contains("is-logged-in"),
        ),
    ).toBe(false);
});

test("centro usa a moldura e o avatar do profile card", async ({ page }) => {
    const out = await page.evaluate(() => {
        const box = (el) => {
            const r = el.getBoundingClientRect();
            return { w: Math.round(r.width), h: Math.round(r.height) };
        };
        const overlay = document.querySelector(".logon-frame-overlay");
        const flag = document.querySelector(".logon-brand-icon");
        return {
            frame: box(document.querySelector(".logon-frame")),
            avatar: box(document.querySelector(".logon-avatar")),
            overlaySrc: overlay.getAttribute("src"),
            overlayLoaded: overlay.complete && overlay.naturalWidth > 0,
            flagLoaded: flag.complete && flag.naturalWidth > 0,
        };
    });
    expect(out.frame).toEqual({ w: 139, h: 139 });
    expect(out.avatar).toEqual({ w: 93, h: 93 });
    expect(out.overlaySrc).toContain("frame.webp");
    expect(out.overlayLoaded).toBe(true);
    expect(out.flagLoaded).toBe(true);
});

test("avatar do logon não tem efeito de hover", async ({ page }) => {
    const tile = page.locator(".logon-tile");
    const read = () =>
        tile.evaluate((el) => {
            const s = getComputedStyle(el);
            return {
                filter: s.filter,
                background: s.backgroundImage,
                boxShadow: s.boxShadow,
            };
        });
    const before = await read();
    await tile.hover();
    await page.waitForTimeout(250);
    const after = await read();
    expect(before).toEqual(after);
    expect(after.filter).toBe("none");
    expect(after.background).toBe("none");
    expect(after.boxShadow).toBe("none");
});

test("marca diz Christmas Edition", async ({ page }) => {
    await expect(page.locator(".logon-brand-tag")).toHaveText(
        "Christmas Edition",
    );
    await expect(page.locator(".logon-brand-tree")).toHaveCount(0);
});

test("chapéu de natal fica sobre a moldura", async ({ page }) => {
    const info = await page.evaluate(() => {
        const hat = document.querySelector(".logon-frame-hat");
        const frame = document.querySelector(".logon-frame");
        const h = hat.getBoundingClientRect();
        const f = frame.getBoundingClientRect();
        return {
            src: hat.getAttribute("src"),
            loaded: hat.complete && hat.naturalWidth > 0,
            insideTile:
                hat.parentElement === document.querySelector(".logon-tile"),
            pointerEvents: getComputedStyle(hat).pointerEvents,
            centeredOnPhoto:
                Math.abs(h.x + h.width / 2 - (f.x + 25 + 93 / 2)) < 6,
            overPhoto: h.bottom > f.top + 40 && h.bottom < f.top + 80,
            fitsInsideFrame: Math.round(h.width) < Math.round(f.width),
            hatCenter: { x: h.x + h.width / 2, y: h.y + h.height / 2 },
        };
    });
    expect(info.src).toContain("santa-hat.png");
    expect(info.loaded).toBe(true);
    expect(info.insideTile).toBe(true);
    expect(info.pointerEvents).toBe("auto");
    expect(info.centeredOnPhoto).toBe(true);
    expect(info.overPhoto).toBe(true);
    expect(info.fitsInsideFrame).toBe(true);

    await page.mouse.click(info.hatCenter.x, info.hatCenter.y);
    await expect(page.locator("#logon-screen")).toBeHidden();
});

test("botão de desligar replica o sprite do win7simu", async ({ page }) => {
    const info = await page.evaluate(() => {
        const el = document.querySelector(".logon-shutdown");
        const r = el.getBoundingClientRect();
        const before = getComputedStyle(el, "::before");
        return {
            right: Math.round(innerWidth - r.right),
            bottom: Math.round(innerHeight - r.bottom),
            size: { w: Math.round(r.width), h: Math.round(r.height) },
            sprite: before.backgroundImage,
            cover: before.backgroundSize,
            pointerEvents: getComputedStyle(el).pointerEvents,
        };
    });
    expect(info.size).toEqual({ w: 66, h: 32 });
    expect(info.right).toBe(24);
    expect(info.bottom).toBe(18);
    expect(info.sprite).toContain("shutdown.webp");
    expect(info.cover).toBe("cover");
    expect(info.pointerEvents).toBe("none");
});

test("botão Entrar não tem outline pontilhado", async ({ page }) => {
    const enter = page.locator("#logon-enter");
    const read = () =>
        enter.evaluate((el) => {
            const s = getComputedStyle(el);
            return { style: s.outlineStyle, color: s.outlineColor };
        });
    expect((await read()).style).toBe("none");
    await enter.hover();
    await page.waitForTimeout(200);
    expect((await read()).style).toBe("none");
});

test("clicar no tile do avatar entra direto", async ({ page }) => {
    await page.locator(".logon-tile").click();
    await expect(page.locator("#logon-screen")).toBeHidden();
});
