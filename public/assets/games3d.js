(() => {
    const BS3D = window.BS3D;
    const THREE = BS3D?.THREE;
    if (!THREE) {
        console.warn("games3d: three.bundle.js não carregado");
        return;
    }

    const CASE_STYLE = {
        pc: {
            ratio: 0.667,
            depth: 0.07,
            edge: 0.015,
            rc: 0.02,
            color: 0x1b1f27,
            side: 0x11141a,
            ink: "#dfe8f3",
            band: { bg: "#11141a", fg: "#8fb4d9", label: "PC" },
            tag: { small: "PC", big: "DVD" },
            media: { kind: "disc", r: 58, data: "dvd" },
        },
        ps2: {
            ratio: 0.711,
            depth: 0.104,
            edge: 0.03,
            rc: 0.035,
            color: 0x0f1d55,
            side: 0x0a1440,
            ink: "#ffffff",
            band: { bg: "#0f1d55", fg: "#dfe6ff", label: "PS2" },
            tag: { small: "PS2", big: "DVD" },
            media: { kind: "disc", r: 58, data: "dvd", well: "ps2" },
        },
        ps3: {
            ratio: 0.787,
            depth: 0.1,
            edge: 0.03,
            rc: 0.065,
            color: 0x203553,
            side: 0x16263f,
            ink: "#ffffff",
            band: { bg: "#0c0d10", fg: "#ffffff", label: "PS3" },
            tag: { small: "PS3", big: "BD" },
            media: { kind: "disc", r: 58, data: "bd" },
        },
        x360: {
            ratio: 0.711,
            depth: 0.104,
            edge: 0.018,
            rc: 0.04,
            color: 0x1a7f1a,
            side: 0x0f5a12,
            ink: "#ffffff",
            band: { bg: "#107c10", fg: "#ffffff", label: "X360" },
            tag: { small: "X360", big: "DVD" },
            media: { kind: "disc", r: 58, data: "dvd" },
        },
        psp: {
            ratio: 0.589,
            depth: 0.14,
            edge: 0.03,
            rc: 0.055,
            color: 0x101014,
            side: 0x07070a,
            ink: "#e8e8f0",
            band: { bg: "#0a0a0d", fg: "#ffffff", label: "PSP" },
            tag: { small: "PSP", big: "UMD" },
            media: { kind: "umd", r: 30, data: "umd" },
        },
        sw: {
            ratio: 0.612,
            depth: 0.096,
            edge: 0.035,
            rc: 0.06,
            color: 0xd8101f,
            side: 0xa30a16,
            ink: "#ffffff",
            band: { bg: "#d8101f", fg: "#ffffff", label: "SW" },
            tag: { small: "SW", big: "CART" },
            media: { kind: "cart", w: 21, h: 31, t: 3, hand: 2.4 },
        },
        gc: {
            ratio: 0.712,
            depth: 0.105,
            edge: 0.022,
            rc: 0.03,
            color: 0x16161b,
            side: 0x0b0b0e,
            ink: "#e8e8f0",
            band: { bg: "#26262e", fg: "#c3c3cf", label: "GCN" },
            tag: { small: "GC", big: "DISC" },
            media: { kind: "disc", r: 40, data: "gc", well: "gc" },
        },
        wii: {
            ratio: 0.711,
            depth: 0.104,
            edge: 0.03,
            rc: 0.04,
            color: 0xf2f3f5,
            side: 0xd9dbe0,
            ink: "#4a4f58",
            band: { bg: "#ffffff", fg: "#8e949e", label: "Wii" },
            tag: { small: "Wii", big: "DVD" },
            media: { kind: "disc", r: 58, data: "dvd" },
        },
        gfw: {
            ratio: 0.667,
            depth: 0.07,
            edge: 0.015,
            rc: 0.02,
            color: 0xcdd2da,
            side: 0xaab0ba,
            ink: "#16202e",
            gfw: true,
            band: { bg: "#eef1f6", fg: "#16202e", label: "GFW" },
            tag: { small: "PC", big: "DVD" },
            media: { kind: "disc", r: 58, data: "dvd" },
        },
    };

    const U = 190;
    const CAMERA_Z = 3.9 * U;
    const DEG = Math.PI / 180;
    const POSE_RX = 6 * DEG;
    const POSE_RY = 16 * DEG;
    const POSE_ZOOM = 0.88;

    let renderer = null;
    let scene = null;
    let camera = null;
    let canvas = null;
    let rig = null;
    let raf = 0;
    let lastFrame = 0;
    let lastInput = 0;
    let targetRY = POSE_RY;
    let targetRX = POSE_RX;
    let targetZoom = POSE_ZOOM;
    let state = 0;
    let openK = 0;
    let outK = 0;
    let current = null;
    let disposed = [];

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function canvas2d(w, h, draw) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        draw(c.getContext("2d"), w, h);
        return c;
    }

    function solidCanvas(color, w, h) {
        return canvas2d(w, h, (x, W, H) => {
            x.fillStyle = `#${new THREE.Color(color).getHexString()}`;
            x.fillRect(0, 0, W, H);
        });
    }

    function spineCanvas(style, title) {
        return canvas2d(128, 768, (x, W, H) => {
            x.fillStyle = style.band.bg;
            x.fillRect(0, 0, W, H);
            const shade = x.createLinearGradient(0, 0, W, 0);
            shade.addColorStop(0, "rgba(0,0,0,.38)");
            shade.addColorStop(0.48, "rgba(255,255,255,.12)");
            shade.addColorStop(1, "rgba(0,0,0,.32)");
            x.fillStyle = shade;
            x.fillRect(0, 0, W, H);

            const bandH = H * 0.09;
            x.fillStyle = style.band.bg;
            x.fillRect(0, 0, W, bandH);
            x.fillStyle = style.band.fg;
            x.font = `700 ${Math.round(W * 0.36)}px "Segoe UI", Tahoma, sans-serif`;
            x.textAlign = "center";
            x.textBaseline = "middle";
            x.fillText(style.band.label, W / 2, bandH / 2);

            x.save();
            x.translate(W / 2, H / 2 + bandH / 2);
            x.rotate(Math.PI / 2);
            x.fillStyle = style.ink;
            let size = Math.round(W * 0.5);
            x.font = `600 ${size}px "Segoe UI", Tahoma, sans-serif`;
            while (x.measureText(title).width > H - bandH - 40 && size > 10) {
                size -= 2;
                x.font = `600 ${size}px "Segoe UI", Tahoma, sans-serif`;
            }
            x.fillText(title, 0, 0);
            x.restore();
        });
    }

    function roundRectPath(x, X, Y, W, H, R) {
        const r = Math.min(R, W / 2, H / 2);
        x.beginPath();
        x.moveTo(X + r, Y);
        x.arcTo(X + W, Y, X + W, Y + H, r);
        x.arcTo(X + W, Y + H, X, Y + H, r);
        x.arcTo(X, Y + H, X, Y, r);
        x.arcTo(X, Y, X + W, Y, r);
        x.closePath();
    }

    function gfwBandCanvas(style) {
        const tag = style?.tag || { small: "PC", big: "DVD" };
        return canvas2d(640, 68, (x, W, H) => {
            const base = x.createLinearGradient(0, 0, 0, H);
            base.addColorStop(0, "#fdfdfd");
            base.addColorStop(0.58, "#eceef2");
            base.addColorStop(1, "#d7dbe2");
            x.fillStyle = base;
            x.fillRect(0, 0, W, H);
            x.fillStyle = "rgba(0,0,0,.3)";
            x.fillRect(0, H - 1.5, W, 1.5);

            const px = W * 0.02;
            const py = H * 0.12;
            roundRectPath(x, px, py, W - px * 2, H - py * 2, H * 0.22);
            const inner = x.createLinearGradient(0, py, 0, H - py);
            inner.addColorStop(0, "#ffffff");
            inner.addColorStop(0.6, "#f2f4f8");
            inner.addColorStop(1, "#e4e8ef");
            x.fillStyle = inner;
            x.fill();
            x.strokeStyle = "#c7cdd7";
            x.lineWidth = 1;
            x.stroke();

            const orbR = H * 0.28;
            const orbX = px + H * 0.32;
            const orbY = H / 2;
            const orb = x.createRadialGradient(
                orbX - orbR * 0.4,
                orbY - orbR * 0.45,
                orbR * 0.1,
                orbX,
                orbY,
                orbR,
            );
            orb.addColorStop(0, "#d8ecff");
            orb.addColorStop(0.34, "#7cb6ea");
            orb.addColorStop(0.66, "#2f7fd0");
            orb.addColorStop(1, "#0b4f9c");
            x.fillStyle = orb;
            x.beginPath();
            x.arc(orbX, orbY, orbR, 0, Math.PI * 2);
            x.fill();
            x.strokeStyle = "rgba(255,255,255,.75)";
            x.lineWidth = 1;
            x.stroke();

            const fw = orbR * 1.15;
            const fh = orbR * 1.15;
            const fx = orbX - fw / 2;
            const fy = orbY - fh / 2;
            x.fillStyle = "#f25022";
            x.fillRect(fx, fy, fw * 0.47, fh * 0.47);
            x.fillStyle = "#7fba00";
            x.fillRect(fx + fw * 0.53, fy, fw * 0.47, fh * 0.47);
            x.fillStyle = "#00a4ef";
            x.fillRect(fx, fy + fh * 0.53, fw * 0.47, fh * 0.47);
            x.fillStyle = "#ffb900";
            x.fillRect(fx + fw * 0.53, fy + fh * 0.53, fw * 0.47, fh * 0.47);

            const textX = orbX + orbR + H * 0.14;
            x.textAlign = "left";
            x.textBaseline = "alphabetic";
            x.fillStyle = "#0b4fa8";
            x.font = `700 ${Math.round(H * 0.44)}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText("Games", textX, H * 0.47);
            x.fillStyle = "#16202e";
            x.font = `700 ${Math.round(H * 0.28)}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText("for Windows\u00AE", textX, H * 0.8);

            const rightX = W - px - H * 0.08;
            x.textAlign = "right";
            x.fillStyle = "#16202e";
            x.font = `800 ${Math.round(H * 0.4)}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText(tag.big, rightX, H * 0.62);
            const dvdW = x.measureText(tag.big).width;
            x.fillStyle = "#7d8590";
            x.font = `600 ${Math.round(H * 0.3)}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText(tag.small, rightX - dvdW - H * 0.12, H * 0.6);
            x.textAlign = "left";
        });
    }

    function gfwFrontTexture(url, style, w, h) {
        const W = 512;
        const H = Math.max(64, Math.round((W * h) / w));
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        const band = gfwBandCanvas(style);
        const texture = track(new THREE.CanvasTexture(canvas));
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;

        const paint = (img) => {
            ctx.fillStyle = "#0b0b0e";
            ctx.fillRect(0, 0, W, H);
            if (img?.width) {
                const ia = img.width / img.height;
                const pa = W / H;
                let dw = W;
                let dh = H;
                let dx = 0;
                let dy = 0;
                if (ia > pa) {
                    dh = H;
                    dw = H * ia;
                    dx = (W - dw) / 2;
                } else {
                    dw = W;
                    dh = W / ia;
                    dy = (H - dh) / 2;
                }
                ctx.drawImage(img, dx, dy, dw, dh);
            }
            const bH = (band.height / band.width) * W;
            ctx.drawImage(band, 0, 0, W, bH);
            texture.needsUpdate = true;
        };

        paint(null);
        if (url) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => paint(img);
            img.src = url;
        }
        return texture;
    }

    function gfwBackCanvas(style, title, w, h) {
        const tag = style?.tag || { small: "PC", big: "DVD" };
        const W = 512;
        const H = Math.round((W * h) / w) || 768;
        const safe = title || "Jogo";
        return canvas2d(W, H, (x, CW, CH) => {
            const bg = x.createLinearGradient(0, 0, 0, CH);
            bg.addColorStop(0, "#f7f5f1");
            bg.addColorStop(1, "#e7e4de");
            x.fillStyle = bg;
            x.fillRect(0, 0, CW, CH);

            const hb = Math.round(CH * 0.088);
            const hg = x.createLinearGradient(0, 0, 0, hb);
            hg.addColorStop(0, "#fdfdfd");
            hg.addColorStop(1, "#dde1e8");
            x.fillStyle = hg;
            x.fillRect(0, 0, CW, hb);
            x.fillStyle = "rgba(0,0,0,.25)";
            x.fillRect(0, hb - 1.5, CW, 1.5);

            const orbR = hb * 0.28;
            const orbX = hb * 0.36;
            const orbY = hb / 2;
            const orb = x.createRadialGradient(
                orbX - orbR * 0.4,
                orbY - orbR * 0.45,
                orbR * 0.1,
                orbX,
                orbY,
                orbR,
            );
            orb.addColorStop(0, "#d8ecff");
            orb.addColorStop(0.34, "#7cb6ea");
            orb.addColorStop(0.66, "#2f7fd0");
            orb.addColorStop(1, "#0b4f9c");
            x.fillStyle = orb;
            x.beginPath();
            x.arc(orbX, orbY, orbR, 0, Math.PI * 2);
            x.fill();

            const fw = orbR * 1.15;
            const fx = orbX - fw / 2;
            const fy = orbY - fw / 2;
            x.fillStyle = "#f25022";
            x.fillRect(fx, fy, fw * 0.47, fw * 0.47);
            x.fillStyle = "#7fba00";
            x.fillRect(fx + fw * 0.53, fy, fw * 0.47, fw * 0.47);
            x.fillStyle = "#00a4ef";
            x.fillRect(fx, fy + fw * 0.53, fw * 0.47, fw * 0.47);
            x.fillStyle = "#ffb900";
            x.fillRect(fx + fw * 0.53, fy + fw * 0.53, fw * 0.47, fw * 0.47);

            const wordX = orbX + orbR + hb * 0.16;
            x.textBaseline = "alphabetic";
            x.textAlign = "left";
            x.fillStyle = "#0b4fa8";
            x.font = `700 ${Math.round(hb * 0.5)}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText("Games", wordX, hb * 0.46);
            x.fillStyle = "#16202e";
            x.font = `700 ${Math.round(hb * 0.3)}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText("for Windows\u00AE", wordX, hb * 0.78);

            const rX = CW - hb * 0.3;
            x.textAlign = "right";
            x.fillStyle = "#16202e";
            x.font = `800 ${Math.round(hb * 0.42)}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText(tag.big, rX, hb * 0.62);
            const bigW = x.measureText(tag.big).width;
            x.fillStyle = "#7d8590";
            x.font = `600 ${Math.round(hb * 0.3)}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText(tag.small, rX - bigW - hb * 0.14, hb * 0.6);
            x.textAlign = "left";

            const titleSize = Math.round(CH * 0.05);
            x.fillStyle = "#16202e";
            x.font = `700 ${titleSize}px "Segoe UI", Tahoma, sans-serif`;
            let shown = safe;
            while (x.measureText(shown).width > CW * 0.86 && shown.length > 3) {
                shown = shown.slice(0, -2);
            }
            const titleY = hb + CH * 0.085;
            x.fillText(shown, CW * 0.07, titleY);
            x.fillStyle = "#c9cdd4";
            x.fillRect(CW * 0.07, titleY + CH * 0.018, CW * 0.86, 2);

            const small = Math.round(CH * 0.017);
            const head = Math.round(CH * 0.023);
            const bodyFont = `400 ${small}px "Segoe UI", Tahoma, sans-serif`;

            let y = titleY + CH * 0.075;
            x.fillStyle = "#16202e";
            x.font = `700 ${head}px "Segoe UI", Tahoma, sans-serif`;
            x.fillText("SYSTEM REQUIREMENTS", CW * 0.07, y);
            y += head * 1.5;
            const reqs = [
                "OS: Windows XP / Vista / 7",
                "Processor: 2.4 GHz dual core",
                "Memory: 2 GB RAM",
                "Hard drive: 8 GB free space",
                "Video: 256 MB DirectX 9",
                "Sound: DirectX compatible",
                "Input: keyboard and mouse",
            ];
            x.font = bodyFont;
            x.fillStyle = "#2c323c";
            for (const line of reqs) {
                x.fillText(line, CW * 0.07, y);
                y += small * 1.55;
            }

            const ex = CW * 0.63;
            const ew = CW * 0.3;
            const eh = ew * 1.28;
            const ey = titleY + CH * 0.07;
            x.fillStyle = "#000";
            x.fillRect(ex, ey, ew, eh);
            x.fillStyle = "#fff";
            x.textAlign = "center";
            x.font = `800 ${Math.round(eh * 0.5)}px Arial, sans-serif`;
            x.fillText("T", ex + ew / 2, ey + eh * 0.58);
            x.font = `700 ${Math.round(eh * 0.11)}px Arial, sans-serif`;
            x.fillText("TEEN", ex + ew / 2, ey + eh * 0.82);
            x.font = `600 ${Math.round(eh * 0.06)}px Arial, sans-serif`;
            x.fillText("CONTENT RATED BY", ex + ew / 2, ey + eh * 0.93);
            x.textAlign = "left";
            x.fillStyle = "#2c323c";
            x.font = bodyFont;
            x.fillText("Blood, Violence", ex, ey + eh + small * 1.7);

            const bcY = CH * 0.8;
            const bcH = CH * 0.075;
            const bcX = CW * 0.07;
            const bars = [
                2, 1, 3, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 1, 1, 2, 3,
                1, 2, 1, 1, 3, 1, 2,
            ];
            let bx = bcX;
            for (let i = 0; i < bars.length; i++) {
                const bw = bars[i] * 2;
                if (i % 2 === 0) {
                    x.fillStyle = "#111";
                    x.fillRect(bx, bcY, bw, bcH);
                }
                bx += bw + 2.5;
            }
            x.fillStyle = "#111";
            x.font = `700 ${Math.round(small)}px Arial, sans-serif`;
            x.fillText("0 14633 12345 6", bcX, bcY + bcH + small * 1.5);

            x.fillStyle = "#4a505a";
            x.font = `600 ${Math.round(small * 0.9)}px Arial, sans-serif`;
            x.fillText("ASSEMBLED & PRINTED IN USA", CW * 0.47, CH * 0.85);
            x.fillText("PROOF OF PURCHASE", CW * 0.47, CH * 0.872);

            const wbY = CH * 0.9;
            const wbH = CH * 0.07;
            x.fillStyle = "#e8731a";
            x.fillRect(CW * 0.07, wbY, CW * 0.86, wbH);
            x.fillStyle = "#1a1a1a";
            x.font = `400 ${Math.round(small * 0.92)}px "Segoe UI", sans-serif`;
            x.fillText(
                "WARNING: Read instruction manual for information about photosensitive",
                CW * 0.09,
                wbY + wbH * 0.42,
            );
            x.fillText(
                "seizures and other important safety and health information.",
                CW * 0.09,
                wbY + wbH * 0.72,
            );

            x.textAlign = "right";
            x.fillStyle = "#16202e";
            x.font = `800 ${Math.round(CH * 0.028)}px "Segoe UI", sans-serif`;
            x.fillText(tag.big, CW * 0.93, CH * 0.985);
            x.textAlign = "left";
        });
    }

    let grainTile = null;

    function grain() {
        if (grainTile) return grainTile;
        const size = 128;
        grainTile = canvas2d(size, size, (x, W, H) => {
            const image = x.createImageData(W, H);
            for (let i = 0; i < image.data.length; i += 4) {
                const n = Math.random() - 0.5;
                image.data[i] = n < 0 ? 0 : 255;
                image.data[i + 1] = n < 0 ? 0 : 255;
                image.data[i + 2] = n < 0 ? 0 : 255;
                image.data[i + 3] = Math.round(Math.abs(n) * 30);
            }
            x.putImageData(image, 0, 0);
        });
        return grainTile;
    }

    function emboss(x, path, depth) {
        x.save();
        x.lineWidth = 3;
        x.strokeStyle = `rgba(255,255,255,${0.16 * depth})`;
        x.translate(-1.5, -1.5);
        path();
        x.stroke();
        x.restore();
        x.save();
        x.lineWidth = 3;
        x.strokeStyle = `rgba(0,0,0,${0.35 * depth})`;
        x.translate(1.5, 1.5);
        path();
        x.stroke();
        x.restore();
    }

    function recycleMark(x, mx, my, size) {
        x.save();
        x.strokeStyle = "rgba(255,255,255,.13)";
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(mx, my - size);
        x.lineTo(mx + size, my + size * 0.8);
        x.lineTo(mx - size, my + size * 0.8);
        x.closePath();
        x.stroke();
        x.fillStyle = "rgba(255,255,255,.13)";
        x.font = `700 ${Math.round(size * 0.9)}px sans-serif`;
        x.textAlign = "center";
        x.fillText("5", mx, my + size * 0.55);
        x.font = `600 ${Math.round(size * 0.7)}px sans-serif`;
        x.fillText("PP", mx, my + size * 2);
        x.restore();
    }

    function plasticBase(x, W, H, color) {
        const base = new THREE.Color(color);
        const l = base.r * 0.3 + base.g * 0.59 + base.b * 0.11;
        if (l < 0.12) base.lerp(new THREE.Color(0x2c2d33), 0.75);
        x.fillStyle = `#${base.getHexString()}`;
        x.fillRect(0, 0, W, H);
        const pattern = x.createPattern(grain(), "repeat");
        if (pattern) {
            x.fillStyle = pattern;
            x.fillRect(0, 0, W, H);
        }
        const falloff = x.createRadialGradient(
            W / 2,
            H / 2,
            40,
            W / 2,
            H / 2,
            Math.max(W, H) * 0.62,
        );
        falloff.addColorStop(0, "rgba(255,255,255,.06)");
        falloff.addColorStop(1, "rgba(0,0,0,.32)");
        x.fillStyle = falloff;
        x.fillRect(0, 0, W, H);
    }

    function trayCanvas(style, media, w, h) {
        const W = 1024;
        const H = Math.max(64, Math.round((h / w) * W));
        return canvas2d(W, H, (x) => {
            const px = (v) => (v / h) * H;
            const cx = W / 2;
            const cy = H / 2;
            plasticBase(x, W, H, style.side);

            if (media.kind === "cart") {
                const cw = px(media.w * 1.06);
                const ch = px(media.h * 1.1);
                x.fillStyle = "rgba(0,0,0,.34)";
                x.beginPath();
                x.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 10);
                x.fill();
                emboss(
                    x,
                    () => {
                        x.beginPath();
                        x.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 10);
                    },
                    1,
                );
                x.fillStyle = "rgba(255,255,255,.14)";
                x.fillRect(cx - cw * 0.3, cy - ch / 2 - 4, cw * 0.6, 6);
                x.fillStyle = "rgba(0,0,0,.4)";
                x.beginPath();
                x.ellipse(cx, cy + ch / 2, cw * 0.3, px(3), 0, 0, Math.PI);
                x.fill();
                recycleMark(x, W - px(14), H - px(12), px(4));
                return;
            }

            if (media.kind === "umd") {
                const rw = px(media.w * 0.55);
                const rh = px(media.h * 0.55);
                x.fillStyle = "rgba(0,0,0,.24)";
                x.beginPath();
                x.roundRect(cx - rw, cy - rh, rw * 2, rh * 2, rw * 0.22);
                x.fill();
                emboss(
                    x,
                    () => {
                        x.beginPath();
                        x.roundRect(
                            cx - rw,
                            cy - rh,
                            rw * 2,
                            rh * 2,
                            rw * 0.22,
                        );
                    },
                    1,
                );
                for (const [sx, sy] of [
                    [-1, -0.55],
                    [1, -0.55],
                    [-1, 0.55],
                    [1, 0.55],
                ]) {
                    const hx = cx + sx * (rw + 6);
                    const hy = cy + sy * rh;
                    x.fillStyle = "rgba(0,0,0,.4)";
                    x.fillRect(hx - 9, hy - 16, 18, 32);
                    emboss(
                        x,
                        () => {
                            x.beginPath();
                            x.rect(hx - 9, hy - 16, 18, 32);
                        },
                        1,
                    );
                }
                recycleMark(x, W - px(14), H - px(12), px(4));
                return;
            }

            const r = px((media.r || 40) * 1.035);
            x.fillStyle = "rgba(0,0,0,.18)";
            x.beginPath();
            x.arc(cx, cy, r, 0, Math.PI * 2);
            x.fill();
            emboss(
                x,
                () => {
                    x.beginPath();
                    x.arc(cx, cy, r, 0, Math.PI * 2);
                },
                1,
            );
            for (const side of [-1, 1]) {
                x.fillStyle = "rgba(0,0,0,.3)";
                x.beginPath();
                x.ellipse(cx + side * r, cy, 34, 58, 0, 0, Math.PI * 2);
                x.fill();
                emboss(
                    x,
                    () => {
                        x.beginPath();
                        x.ellipse(
                            cx + side * r,
                            cy,
                            34,
                            58,
                            0,
                            side > 0 ? -Math.PI / 2 : Math.PI / 2,
                            side > 0 ? Math.PI / 2 : Math.PI * 1.5,
                        );
                    },
                    0.7,
                );
            }
            x.strokeStyle = "rgba(255,255,255,.07)";
            x.lineWidth = 2;
            x.beginPath();
            x.arc(cx, cy, px((media.r || 40) * 0.92), 0, Math.PI * 2);
            x.stroke();

            if (media.well === "ps2" || media.well === "gc") {
                const ps2 = media.well === "ps2";
                const mw = ps2 ? px(58) : px(42);
                const mh = ps2 ? px(40) : px(44);
                const my = cy + r + px(8);
                x.fillStyle = "rgba(0,0,0,.4)";
                x.beginPath();
                x.roundRect(cx - mw / 2, my, mw, mh, 8);
                x.fill();
                emboss(
                    x,
                    () => {
                        x.beginPath();
                        x.roundRect(cx - mw / 2, my, mw, mh, 8);
                    },
                    1.4,
                );
                x.fillStyle = "rgba(255,255,255,.1)";
                x.fillRect(cx - mw / 2 + 6, my + 4, mw - 12, px(2.4));
                x.fillStyle = "rgba(0,0,0,.45)";
                x.beginPath();
                x.ellipse(cx, my + mh, mw * 0.2, px(4), 0, 0, Math.PI);
                x.fill();
                x.fillStyle = "rgba(255,255,255,.2)";
                x.font = `600 ${Math.round(px(3))}px sans-serif`;
                x.textAlign = "center";
                x.fillText("MEMORY CARD", cx, my + px(8));
            }

            recycleMark(x, W - px(14), H - px(12), px(4));
        });
    }

    function dataCanvas(kind) {
        return canvas2d(1024, 1024, (x, W) => {
            const m = W / 2;
            const base =
                kind === "bd"
                    ? [196, 200, 232]
                    : kind === "gc"
                      ? [214, 210, 226]
                      : kind === "psx"
                        ? [46, 42, 56]
                        : kind === "cd"
                          ? [218, 218, 224]
                          : [226, 218, 196];
            const col = (k, a = 1) =>
                `rgba(${base
                    .map((v) => Math.max(0, Math.min(255, Math.round(v * k))))
                    .join(",")},${a})`;
            x.fillStyle = col(1);
            x.fillRect(0, 0, W, W);
            for (let r = m * 0.36; r < m * 0.985; r += 1.5) {
                x.strokeStyle = col(
                    0.9 +
                        0.12 * Math.sin(r * 0.9) +
                        (Math.random() - 0.5) * 0.05,
                    0.35,
                );
                x.lineWidth = 1;
                x.beginPath();
                x.arc(m, m, r, 0, Math.PI * 2);
                x.stroke();
            }
            const end = m * (0.82 + Math.random() * 0.12);
            x.fillStyle = col(0.86, 0.55);
            x.beginPath();
            x.arc(m, m, m * 0.985, 0, Math.PI * 2);
            x.arc(m, m, end, 0, Math.PI * 2, true);
            x.fill();
            x.strokeStyle = col(0.7, 0.6);
            x.lineWidth = 2;
            x.beginPath();
            x.arc(m, m, end, 0, Math.PI * 2);
            x.stroke();
            x.fillStyle = kind === "psx" ? "rgb(196,198,206)" : col(1.12);
            x.beginPath();
            x.arc(m, m, m * 0.36, 0, Math.PI * 2);
            x.fill();
            x.strokeStyle = col(0.75, 0.8);
            x.lineWidth = 3;
            x.beginPath();
            x.arc(m, m, m * 0.36, 0, Math.PI * 2);
            x.stroke();
        });
    }

    function track(resource) {
        if (resource) disposed.push(resource);
        return resource;
    }

    function canvasTexture(make) {
        const texture = new THREE.CanvasTexture(make());
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        return track(texture);
    }

    function imageTexture(url) {
        if (!url) return null;
        const loader = new THREE.TextureLoader();
        const texture = loader.load(
            url,
            (loaded) => {
                loaded.colorSpace = THREE.SRGBColorSpace;
                loaded.anisotropy = 4;
                loaded.needsUpdate = true;
            },
            undefined,
            () => {},
        );
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        return track(texture);
    }

    function faceTexture(url, make) {
        return url ? imageTexture(url) : canvasTexture(make);
    }

    function fitCover(mesh, texture, w, h) {
        const image = texture.image;
        if (!image) return false;
        const iw = image.naturalWidth || image.width;
        const ih = image.naturalHeight || image.height;
        if (!iw || !ih) return false;
        const ia = iw / ih;
        const pa = w / h;
        let su = 1;
        let sv = 1;
        if (ia > pa) su = pa / ia;
        else sv = ia / pa;
        const u0 = (1 - su) / 2;
        const v0 = (1 - sv) / 2;
        const uv = mesh.geometry.attributes.uv;
        const position = mesh.geometry.attributes.position;
        for (let i = 0; i < uv.count; i++) {
            uv.setXY(
                i,
                u0 + (position.getX(i) / w + 0.5) * su,
                v0 + (position.getY(i) / h + 0.5) * sv,
            );
        }
        uv.needsUpdate = true;
        return true;
    }

    function roundedShape(w, h, r) {
        const shape = new THREE.Shape();
        const x = -w / 2;
        const y = -h / 2;
        r = Math.max(0.4, Math.min(r, w / 2 - 0.4, h / 2 - 0.4));
        shape.moveTo(x + r, y);
        shape.lineTo(x + w - r, y);
        shape.quadraticCurveTo(x + w, y, x + w, y + r);
        shape.lineTo(x + w, y + h - r);
        shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        shape.lineTo(x + r, y + h);
        shape.quadraticCurveTo(x, y + h, x, y + h - r);
        shape.lineTo(x, y + r);
        shape.quadraticCurveTo(x, y, x + r, y);
        return shape;
    }

    function faceGeometry(w, h, r) {
        const geometry = new THREE.ShapeGeometry(roundedShape(w, h, r), 12);
        const position = geometry.attributes.position;
        const uv = geometry.attributes.uv;
        for (let i = 0; i < position.count; i++) {
            uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
        }
        return geometry;
    }

    function slabGeometry(w, h, r, thickness) {
        const bevel = Math.min(0.3, thickness * 0.25);
        const geometry = new THREE.ExtrudeGeometry(
            roundedShape(
                w - bevel * 2,
                h - bevel * 2,
                Math.max(0.4, r - bevel),
            ),
            {
                depth: Math.max(0.2, thickness - bevel * 2),
                bevelEnabled: true,
                bevelThickness: bevel,
                bevelSize: bevel,
                bevelSegments: 2,
                curveSegments: 12,
            },
        );
        geometry.translate(0, 0, -(thickness - bevel * 2) / 2);
        return geometry;
    }

    function plastic(color, extra) {
        return new THREE.MeshPhysicalMaterial(
            Object.assign(
                {
                    color,
                    roughness: 0.42,
                    metalness: 0.02,
                    clearcoat: 0.35,
                    clearcoatRoughness: 0.4,
                },
                extra || {},
            ),
        );
    }

    function sleeve(map, extra) {
        return new THREE.MeshPhysicalMaterial(
            Object.assign(
                {
                    map,
                    color: 0xffffff,
                    roughness: 0.62,
                    metalness: 0,
                    clearcoat: 0.55,
                    clearcoatRoughness: 0.22,
                    reflectivity: 0.3,
                    envMapIntensity: 0.6,
                },
                extra || {},
            ),
        );
    }

    function mesh(geometry, material, parent) {
        const item = new THREE.Mesh(track(geometry), track(material));
        if (parent) parent.add(item);
        return item;
    }

    function buildDisc(style, textures) {
        const group = new THREE.Group();
        const r = style.media.r;
        const label = new THREE.Mesh(
            track(new THREE.RingGeometry(r * 0.22, r, 72)),
            track(
                new THREE.MeshPhysicalMaterial({
                    map: textures.disc,
                    roughness: 0.32,
                    metalness: 0.08,
                    clearcoat: 0.9,
                    clearcoatRoughness: 0.12,
                    side: THREE.DoubleSide,
                }),
            ),
        );
        label.position.z = 0.45;
        group.add(label);

        const data = new THREE.Mesh(
            track(new THREE.RingGeometry(r * 0.22, r, 72)),
            track(
                new THREE.MeshPhysicalMaterial({
                    map: textures.data,
                    color: 0xffffff,
                    metalness: 0.92,
                    roughness: 0.1,
                    iridescence: 1,
                    iridescenceIOR: 1.3,
                    side: THREE.DoubleSide,
                }),
            ),
        );
        data.rotation.y = Math.PI;
        data.position.z = -0.45;
        group.add(data);

        const edge = new THREE.Mesh(
            track(new THREE.CylinderGeometry(r, r, 0.9, 72, 1, true)),
            track(
                plastic(0xd5dae2, {
                    metalness: 0.55,
                    roughness: 0.25,
                }),
            ),
        );
        edge.rotation.x = Math.PI / 2;
        group.add(edge);

        const hub = new THREE.Mesh(
            track(new THREE.CylinderGeometry(r * 0.22, r * 0.22, 1.0, 32)),
            track(plastic(0xe8ecf2, { roughness: 0.3 })),
        );
        hub.rotation.x = Math.PI / 2;
        group.add(hub);

        return group;
    }

    function buildUmd(style, textures) {
        const group = new THREE.Group();
        const shell = new THREE.Mesh(
            track(new BS3D.RoundedBoxGeometry(64, 65, 4.2, 2, 3)),
            track(
                plastic(0x1a1c22, {
                    roughness: 0.28,
                    clearcoat: 0.6,
                }),
            ),
        );
        group.add(shell);

        const disc = buildDisc(
            { media: { r: 26, data: style.media.data || "cd" } },
            textures,
        );
        disc.position.z = 2.15;
        group.add(disc);

        return group;
    }

    function buildCart(style, textures) {
        const media = style.media;
        const group = new THREE.Group();
        const body = new THREE.Mesh(
            track(
                new BS3D.RoundedBoxGeometry(media.w, media.h, media.t, 2, 1.2),
            ),
            track(plastic(0x2b2f38, { roughness: 0.6 })),
        );
        group.add(body);

        const label = new THREE.Mesh(
            track(new THREE.PlaneGeometry(media.w * 0.78, media.h * 0.74)),
            track(
                new THREE.MeshPhysicalMaterial({
                    map: textures.disc,
                    roughness: 0.55,
                    clearcoat: 0.3,
                }),
            ),
        );
        label.position.z = media.t / 2 + 0.02;
        group.add(label);

        return group;
    }

    function buildCase(game) {
        const style = CASE_STYLE[game.box] || CASE_STYLE.pc;
        const h = U;
        const w = h * style.ratio;
        const rc = Math.max(1.5, w * style.rc);
        const edge = Math.max(1.2, w * style.edge);
        const tb = 0.012 * h;
        const lt = Math.max(0.014 * h, style.depth * 0.18 * h);
        const mediaDepth =
            style.media.kind === "disc" ? 0.9 : style.media.t || 4.2;
        const manualDepth = 0.011 * h;
        const d = Math.max(
            0.045 * h,
            style.depth * 0.55 * h,
            mediaDepth + tb + 0.014 * h + manualDepth + 0.004 * h,
        );
        const z0 = -d / 2;
        const top = z0 + d;
        const floorZ = z0 + tb;

        const frontTexture = style.gfw
            ? gfwFrontTexture(game.front, style, w - edge * 2, h - edge * 2)
            : faceTexture(game.front, () => solidCanvas(style.color, 512, 720));
        const backTexture = faceTexture(game.back, () =>
            style.gfw
                ? gfwBackCanvas(style, game.title, w - edge * 2, h - edge * 2)
                : solidCanvas(style.side, 512, 720),
        );
        const spineTexture = faceTexture(game.spine, () =>
            spineCanvas(style, game.title),
        );
        const trayTexture = canvasTexture(() =>
            trayCanvas(style, style.media, w, h),
        );
        const dataTexture = canvasTexture(() => dataCanvas(style.media.data));
        const discTexture = game.disc
            ? faceTexture(game.disc, () => solidCanvas(0x22262e, 512, 512))
            : frontTexture;

        const textures = {
            front: frontTexture,
            back: backTexture,
            spine: spineTexture,
            tray: trayTexture,
            data: dataTexture,
            disc: discTexture,
        };

        const caseMat = track(
            plastic(style.color, { roughness: 0.4, clearcoat: 0.4 }),
        );
        const sideMat = track(plastic(style.side, { roughness: 0.5 }));
        const group = new THREE.Group();

        const backPlate = mesh(slabGeometry(w, h, rc, tb), caseMat, group);
        backPlate.position.z = z0 + tb / 2;

        const tray = mesh(
            faceGeometry(w - 1.6, h - 1.6, rc * 0.8),
            plastic(0xffffff, {
                map: trayTexture,
                roughness: 0.72,
                clearcoat: 0.1,
            }),
            group,
        );
        tray.position.z = floorZ + 0.4;

        const wall = Math.min(2.2, w * 0.03);
        const outer = roundedShape(w, h, rc);
        const hole = roundedShape(
            w - wall * 2,
            h - wall * 2,
            Math.max(1, rc - wall),
        );
        outer.holes.push(new THREE.Path(hole.getPoints(48)));
        const walls = mesh(
            new THREE.ExtrudeGeometry(outer, {
                depth: d - tb,
                bevelEnabled: false,
                curveSegments: 16,
            }),
            sideMat,
            group,
        );
        walls.position.z = floorZ;

        const spine = mesh(
            new THREE.PlaneGeometry(d + lt - 0.4, h - 0.8),
            sleeve(spineTexture),
            group,
        );
        spine.rotation.y = -Math.PI / 2;
        spine.position.set(-w / 2 - 0.1, 0, z0 + (d + lt) / 2);

        const backRim = mesh(
            faceGeometry(w - 0.8, h - 0.8, rc),
            caseMat,
            group,
        );
        backRim.rotation.y = Math.PI;
        backRim.position.z = z0 - 0.0003 * h;

        const backCover = mesh(
            faceGeometry(w - edge * 2, h - edge * 2, rc * 0.9),
            sleeve(backTexture),
            group,
        );
        backCover.rotation.y = Math.PI;
        backCover.position.z = z0 - 0.0006 * h;

        const pivot = new THREE.Group();
        pivot.position.set(-w / 2, 0, top + lt / 2);
        group.add(pivot);

        const lid = mesh(slabGeometry(w, h, rc, lt), caseMat, pivot);
        lid.position.x = w / 2;

        const lidRim = mesh(faceGeometry(w - 0.8, h - 0.8, rc), caseMat, pivot);
        lidRim.position.set(w / 2, 0, lt / 2 + 0.0003 * h);

        const cover = mesh(
            faceGeometry(w - edge * 2, h - edge * 2, rc * 0.9),
            sleeve(frontTexture),
            pivot,
        );
        cover.position.set(w / 2, 0, lt / 2 + 0.0006 * h);

        const mw = w * 0.84;
        const mh = h * 0.92;
        const mt = manualDepth;
        const paper = track(plastic(0xece8de, { roughness: 0.92 }));
        const booklet = new THREE.Mesh(
            track(new THREE.BoxGeometry(mw, mh, mt)),
            [paper, paper, paper, paper, paper, paper],
        );
        pivot.add(booklet);
        booklet.position.set(w / 2, 0, -lt / 2 - mt / 2 - 0.12);

        const media =
            style.media.kind === "umd"
                ? buildUmd(style, textures)
                : style.media.kind === "cart"
                  ? buildCart(style, textures)
                  : buildDisc(style, textures);
        const seatZ = floorZ + 0.004 * h + 0.45;
        media.position.set(0, 0, seatZ);

        const hub = new THREE.Group();
        hub.position.set(0, 0, floorZ);
        group.add(hub);
        const hubR = (style.media.r || 40) * 0.16;
        const collar = mesh(
            new THREE.CylinderGeometry(hubR * 1.5, hubR * 1.65, 1.2, 40),
            plastic(0xcfd4dd, { roughness: 0.5 }),
            hub,
        );
        collar.rotation.x = Math.PI / 2;
        collar.position.z = 0.6;
        const fingers = mesh(
            new THREE.TorusGeometry(hubR * 1.05, hubR * 0.16, 8, 28),
            plastic(0xcfd4dd, { roughness: 0.5 }),
            hub,
        );
        fingers.position.z = 0.7;

        return {
            style,
            group,
            pivot,
            booklet,
            media,
            w,
            seatZ,
            fits: [
                {
                    mesh: cover,
                    texture: frontTexture,
                    w: w - edge * 2,
                    h: h - edge * 2,
                },
                {
                    mesh: backCover,
                    texture: backTexture,
                    w: w - edge * 2,
                    h: h - edge * 2,
                },
            ],
            fitted: false,
        };
    }

    function disposeCurrent() {
        if (current) {
            rig.remove(current.group);
            rig.remove(current.media);
            current = null;
        }
        for (const resource of disposed) resource.dispose?.();
        disposed = [];
        openK = 0;
        outK = 0;
        state = 0;
    }

    function applyPose(yaw, pitch) {
        if (!current) return;
        const ry = yaw ?? targetRY;
        const rx = pitch ?? targetRX;
        current.pivot.rotation.y = -Math.PI * 0.9167 * openK;
        current.booklet.position.x = current.w / 2 + 18 * openK;
        current.group.position.set(
            -2.6 * U * outK,
            -0.3 * U * outK,
            -0.6 * U * outK,
        );
        current.group.rotation.y = (30 * Math.PI * outK) / 180;
        current.group.visible = outK < 0.995;
        current.media.position.x = 0;
        current.media.position.z = current.seatZ * (1 - outK) + 0.25 * U * outK;
        current.media.scale.setScalar(
            1 + (current.style.media.hand ?? 0.55) * outK,
        );
        current.media.rotation.y = ry * outK;
        current.media.rotation.x = rx * outK * 0.5;
    }

    function frame(now) {
        raf = requestAnimationFrame(frame);
        if (!renderer) return;
        const dt = Math.min((now - (lastFrame || now)) / 1000, 1 / 30);
        lastFrame = now;

        const idle = now - lastInput > 2600;
        const yaw = idle ? targetRY + Math.sin(now / 1700) * 9 * DEG : targetRY;
        const pitch = idle
            ? targetRX + Math.sin(now / 2300) * 3 * DEG
            : targetRX;
        const k = reduceMotion.matches ? 1 : 1 - Math.exp(-dt * 9);
        const sceneK = 1 - outK;
        rig.rotation.y += (yaw * sceneK - rig.rotation.y) * k;
        rig.rotation.x += (pitch * sceneK - rig.rotation.x) * k;
        const zoom = reduceMotion.matches ? targetZoom : rig.scale.x;
        const nextZoom = zoom + (targetZoom - zoom) * k;
        rig.scale.setScalar(nextZoom);

        if (current && !current.fitted) {
            let ready = true;
            for (const fit of current.fits) {
                if (!fitCover(fit.mesh, fit.texture, fit.w, fit.h)) {
                    ready = false;
                }
            }
            current.fitted = ready;
        }

        const openTarget = state >= 1 ? 1 : 0;
        const outTarget = state >= 2 ? 1 : 0;
        const ease = reduceMotion.matches ? 1 : 1 - Math.exp(-dt * 5.2);
        openK += (openTarget - openK) * ease;
        outK += (outTarget - outK) * ease;
        applyPose(yaw, pitch);

        if (
            current &&
            state === 2 &&
            !reduceMotion.matches &&
            now - lastInput > 1500
        ) {
            current.media.rotation.z += dt * 1.15;
        }

        renderer.render(scene, camera);
    }

    function resize() {
        if (!renderer || !canvas) return;
        const stage = canvas.parentElement;
        const w = Math.max(1, stage.clientWidth);
        const h = Math.max(1, stage.clientHeight);
        renderer.setSize(w, h, false);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }

    function init() {
        if (renderer) return true;
        const stage = document.getElementById("isp-stage");
        if (!stage) return false;

        canvas = document.createElement("canvas");
        canvas.className = "isp-gl";
        stage.appendChild(canvas);

        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
            });
        } catch {
            canvas.remove();
            canvas = null;
            return false;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.NeutralToneMapping;
        renderer.toneMappingExposure = 1;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(30, 1, 1, 4000);
        camera.position.set(0, 0, CAMERA_Z);
        camera.lookAt(0, 0, 0);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const environment = new BS3D.RoomEnvironment();
        environment.scale.set(100, 100, 100);
        scene.environment = pmrem.fromScene(environment, 0.04).texture;
        scene.environmentIntensity = 0.45;
        pmrem.dispose();

        const key = new THREE.DirectionalLight(0xffffff, 1.55);
        key.position.set(2, 3, 4);
        scene.add(key);

        const rim = new THREE.DirectionalLight(0xb9c6ff, 0.55);
        rim.position.set(-3, 1, -2);
        scene.add(rim);

        const fill = new THREE.DirectionalLight(0xfff3ea, 0.6);
        fill.position.set(-2, -1, 3);
        scene.add(fill);

        rig = new THREE.Group();
        scene.add(rig);

        window.addEventListener("resize", resize);
        lastInput = performance.now();
        raf = requestAnimationFrame(frame);
        resize();
        return true;
    }

    function show(game) {
        if (!init()) return false;
        disposeCurrent();
        current = buildCase(game);
        rig.add(current.group);
        rig.add(current.media);
        targetRY = POSE_RY;
        targetRX = POSE_RX;
        targetZoom = POSE_ZOOM;
        rig.rotation.set(POSE_RX, POSE_RY, 0);
        rig.scale.setScalar(POSE_ZOOM);
        state = 0;
        openK = 0;
        outK = 0;
        lastInput = performance.now();
        applyPose();
        resize();
        return true;
    }

    function hide() {
        disposeCurrent();
    }

    function setState(next) {
        state = Math.max(0, Math.min(2, next | 0));
        lastInput = performance.now();
    }

    function isActive() {
        return Boolean(renderer && current);
    }

    function nudge(dx, dy) {
        targetRY += dx * 0.012;
        targetRX = Math.max(-1.1, Math.min(1.1, targetRX + dy * 0.012));
        lastInput = performance.now();
    }

    function zoom(direction) {
        targetZoom = Math.max(
            0.75,
            Math.min(2.2, targetZoom * (direction > 0 ? 1.12 : 1 / 1.12)),
        );
        lastInput = performance.now();
    }

    function snap() {
        targetRY = Math.round(targetRY / (Math.PI / 2)) * (Math.PI / 2);
        lastInput = performance.now();
    }

    function reset() {
        targetRY = POSE_RY;
        targetRX = POSE_RX;
        targetZoom = POSE_ZOOM;
        lastInput = performance.now();
    }

    function destroy() {
        cancelAnimationFrame(raf);
        disposeCurrent();
        renderer?.dispose();
        renderer = null;
        canvas?.remove();
        canvas = null;
    }

    window.Games3D = {
        show,
        hide,
        setState,
        isActive,
        nudge,
        zoom,
        snap,
        reset,
        resize,
        destroy,
    };
})();
