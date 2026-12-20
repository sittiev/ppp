(() => {
    var flags = window.NEOCITIES_FLAGS || {};
    if (flags.seasonal === false) return;

    var SPRITES = "assets/images/neocities/sprites.png";
    var LIGHTS_BASE = "assets/images/neocities/titlebar-lights/";
    var LIGHTS_3D_BASE = `${LIGHTS_BASE}3d/`;
    var LIGHTS_VARIANTS = [
        "classic",
        "ice",
        "warm",
        "tinsel",
        "candy",
        "stars",
        "baubles3d",
        "snowflakes3d",
        "stars3d",
    ];
    var BAUBLE_COLORS = ["red", "gold", "blue", "green", "pearl"];
    var LIGHTS_3D = {
        baubles3d: {
            kind: "bauble",
            edge: 6,
            side: 2,
            sizes: [16, 21, 14, 23, 17, 19],
            dur: [2.3, 2.8, 2.5, 3.1],
        },
        snowflakes3d: {
            kind: "snowflake",
            edge: 5,
            side: 1,
            sizes: [14, 19, 12, 17, 15],
            dur: [4.2, 5.1, 3.6, 4.7],
        },
        stars3d: {
            kind: "star",
            edge: 6,
            side: 2,
            sizes: [14, 18, 12, 20, 15, 17],
            dur: [2.4, 2.9, 2.6, 3.2],
        },
    };
    var SPRITE_SIZE = 16;
    var SPRITE_FRAMES = 4;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    var SEASONS = {
        natal: {
            layers: [
                {
                    row: 0,
                    count: 56,
                    vy: [26, 58],
                    drift: [-8, 8],
                    sway: [8, 20],
                    scale: [0.65, 1.3],
                    frameMs: 190,
                    alpha: [0.65, 0.95],
                },
            ],
        },
        halloween: {
            layers: [
                {
                    row: 1,
                    count: 9,
                    vy: [8, 18],
                    drift: [-24, 24],
                    sway: [14, 30],
                    scale: [0.8, 1.35],
                    frameMs: 130,
                    alpha: [0.72, 0.95],
                },
                {
                    row: 3,
                    count: 16,
                    vy: [-42, -18],
                    drift: [-10, 10],
                    sway: [6, 14],
                    scale: [0.3, 0.6],
                    frameMs: 220,
                    alpha: [0.5, 0.85],
                },
            ],
        },
        junina: {
            layers: [
                {
                    row: 2,
                    count: 34,
                    vy: [22, 52],
                    drift: [-14, 14],
                    sway: [10, 24],
                    scale: [0.55, 1.05],
                    frameMs: 180,
                    alpha: [0.65, 0.95],
                },
                {
                    row: 3,
                    count: 8,
                    vy: [6, 16],
                    drift: [-8, 8],
                    sway: [4, 10],
                    scale: [0.3, 0.55],
                    frameMs: 260,
                    alpha: [0.45, 0.75],
                },
            ],
        },
        web1: {
            layers: [
                {
                    row: 3,
                    count: 26,
                    vy: [4, 12],
                    drift: [-8, 8],
                    sway: [6, 16],
                    scale: [0.3, 0.8],
                    frameMs: 240,
                    alpha: [0.35, 0.8],
                },
            ],
        },
    };

    function pickLightsVariant() {
        try {
            var forced = new URLSearchParams(window.location.search).get(
                "lights",
            );
            if (forced && LIGHTS_VARIANTS.includes(forced)) {
                return {
                    name: forced,
                    index: LIGHTS_VARIANTS.indexOf(forced),
                    forced: true,
                };
            }
        } catch {}
        try {
            var stored = sessionStorage.getItem("nb-lights-variant");
            var next =
                stored === null
                    ? 0
                    : (Number(stored) + 1) % LIGHTS_VARIANTS.length;
            sessionStorage.setItem("nb-lights-variant", String(next));
            return {
                name: LIGHTS_VARIANTS[next],
                index: next,
                forced: false,
            };
        } catch {
            var idx = Math.floor(Math.random() * LIGHTS_VARIANTS.length);
            return {
                name: LIGHTS_VARIANTS[idx],
                index: idx,
                forced: false,
            };
        }
    }

    function seasonIdForMonth(month) {
        if (month === 12) return "natal";
        if (month === 10) return "halloween";
        if (month === 6 || month === 7) return "junina";
        return "web1";
    }

    var seasonId = seasonIdForMonth(new Date().getMonth() + 1);
    var season = SEASONS[seasonId];

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    var spriteSheet = new Image();
    var spriteReady = false;
    var overlay = null;

    spriteSheet.addEventListener("load", () => {
        spriteReady = true;
        if (overlay) overlay.redraw();
    });
    spriteSheet.src = SPRITES;

    function makeOverlayCanvas() {
        var canvas = document.createElement("canvas");
        canvas.id = "nb-season-overlay";
        canvas.className = `nb-season-canvas nb-season-${seasonId}`;
        canvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(canvas);
        var ctx = canvas.getContext("2d");
        var state = {
            el: canvas,
            ctx,
            w: window.innerWidth,
            h: window.innerHeight,
            particles: [],
            raf: 0,
            last: 0,
            time: 0,
        };

        function resize() {
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            state.w = window.innerWidth;
            state.h = window.innerHeight;
            canvas.width = Math.max(1, Math.floor(state.w * dpr));
            canvas.height = Math.max(1, Math.floor(state.h * dpr));
            canvas.style.width = `${state.w}px`;
            canvas.style.height = `${state.h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.imageSmoothingEnabled = false;
            spawn();
            if (reduceMotion.matches) drawFrame(ctx, state, 0);
        }

        function spawn() {
            var area = Math.max(1, (state.w * state.h) / (1280 * 800));
            var scale = Math.min(1.5, Math.max(0.55, Math.sqrt(area)));
            state.particles = [];
            season.layers.forEach((layer) => {
                var count = Math.max(3, Math.round(layer.count * scale));
                for (var i = 0; i < count; i += 1) {
                    state.particles.push({
                        layer,
                        x: Math.random() * state.w,
                        y: Math.random() * state.h,
                        phase: Math.random() * Math.PI * 2,
                        frame: Math.floor(Math.random() * SPRITE_FRAMES),
                        scale: rand(layer.scale[0], layer.scale[1]),
                        alpha: rand(layer.alpha[0], layer.alpha[1]),
                        vy: rand(layer.vy[0], layer.vy[1]),
                        drift: rand(layer.drift[0], layer.drift[1]),
                        sway: rand(layer.sway[0], layer.sway[1]),
                        swaySpeed: rand(0.5, 1.3),
                    });
                }
            });
        }

        function drawFrame(context, st, time) {
            if (!spriteReady) return;
            context.clearRect(0, 0, st.w, st.h);
            for (var i = 0; i < st.particles.length; i += 1) {
                var p = st.particles[i];
                var layer = p.layer;
                var col =
                    reduceMotion.matches || layer.frameMs <= 0
                        ? p.frame
                        : Math.floor(time / layer.frameMs + p.frame) %
                          SPRITE_FRAMES;
                var size = SPRITE_SIZE * p.scale;
                var sway = reduceMotion.matches
                    ? 0
                    : Math.sin(time * 0.001 * p.swaySpeed + p.phase) * p.sway;
                context.globalAlpha = p.alpha;
                context.drawImage(
                    spriteSheet,
                    col * SPRITE_SIZE,
                    layer.row * SPRITE_SIZE,
                    SPRITE_SIZE,
                    SPRITE_SIZE,
                    Math.round(p.x + sway - size / 2),
                    Math.round(p.y - size / 2),
                    Math.round(size),
                    Math.round(size),
                );
            }
            context.globalAlpha = 1;
        }

        function step(time) {
            if (!canvas.isConnected) {
                state.raf = 0;
                return;
            }
            if (!state.last) state.last = time;
            var dt = Math.min(0.05, (time - state.last) / 1000);
            state.last = time;
            state.time = time;
            for (var i = 0; i < state.particles.length; i += 1) {
                var p = state.particles[i];
                p.y += p.vy * dt;
                p.x += p.drift * dt;
                var margin = 24 * p.scale;
                if (p.vy >= 0 && p.y > state.h + margin) {
                    p.y = -margin;
                    p.x = Math.random() * state.w;
                } else if (p.vy < 0 && p.y < -margin) {
                    p.y = state.h + margin;
                    p.x = Math.random() * state.w;
                }
                if (p.x > state.w + margin) p.x = -margin;
                if (p.x < -margin) p.x = state.w + margin;
            }
            drawFrame(ctx, state, time);
            state.raf = requestAnimationFrame(step);
        }

        function start() {
            if (reduceMotion.matches) {
                if (spriteReady) drawFrame(ctx, state, 0);
                return;
            }
            if (state.raf || document.hidden) return;
            state.last = 0;
            state.raf = requestAnimationFrame(step);
        }

        function stop() {
            if (!state.raf) return;
            cancelAnimationFrame(state.raf);
            state.raf = 0;
        }

        resize();
        start();
        return {
            el: canvas,
            ctx,
            resize,
            start,
            stop,
            state,
            redraw: () => drawFrame(ctx, state, 0),
        };
    }

    overlay = makeOverlayCanvas();
    window.addEventListener("resize", () => overlay.resize());
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) overlay.stop();
        else overlay.start();
    });

    function render3dLights(lights, name) {
        var config = LIGHTS_3D[name];
        lights.classList.add("nb-lights-3d");
        var frame = document.createElement("div");
        frame.className = "nb-3d-frame";
        lights.appendChild(frame);

        var items = [];
        function edgeX(i, count) {
            return `${(8 + (i * 84) / Math.max(1, count - 1)).toFixed(2)}%`;
        }
        for (var i = 0; i < config.edge; i += 1) {
            items.push({ x: edgeX(i, config.edge), y: "0%" });
        }
        for (var j = 0; j < config.edge; j += 1) {
            items.push({ x: edgeX(j, config.edge), y: "100%" });
        }
        var sideY = config.side === 1 ? ["50%"] : ["33%", "67%"];
        sideY.forEach((y) => {
            items.push({ x: "0%", y: y });
            items.push({ x: "100%", y: y });
        });

        items.forEach((pos, index) => {
            var orn = document.createElement("span");
            var kind = config.kind;
            orn.className = `nb-orn nb-orn-${kind}`;
            orn.style.left = pos.x;
            orn.style.top = pos.y;
            var size =
                config.sizes[index % config.sizes.length] +
                (kind === "bauble" && index % 3 === 0 ? 2 : 0);
            orn.style.setProperty("--size", `${size}px`);
            var dur = config.dur[index % config.dur.length];
            orn.style.setProperty("--dur", `${dur}s`);
            orn.style.setProperty(
                "--delay",
                `-${((index * 0.43) % dur).toFixed(2)}s`,
            );
            var imgName = `${kind}.png`;
            if (kind === "bauble") {
                imgName = `ornament-${BAUBLE_COLORS[index % BAUBLE_COLORS.length]}.png`;
            }
            orn.style.setProperty(
                "--img",
                `url("${LIGHTS_3D_BASE}${imgName}")`,
            );
            var dir = index % 2 === 0 ? 1 : -1;
            orn.style.setProperty(
                "--ry1",
                `${dir * (kind === "star" ? 30 : 13)}deg`,
            );
            orn.style.setProperty(
                "--ry2",
                `${dir * (kind === "star" ? -30 : -13)}deg`,
            );
            orn.style.setProperty("--rx1", `${index % 3 === 0 ? 8 : -6}deg`);
            orn.style.setProperty("--rx2", `${index % 3 === 0 ? -8 : 6}deg`);
            orn.style.setProperty("--z1", `${index % 2 === 0 ? 6 : 10}px`);
            orn.style.setProperty("--z2", `${index % 2 === 0 ? 20 : 16}px`);
            frame.appendChild(orn);
        });
    }

    function addTitleLights() {
        if (seasonId !== "natal") return;
        var titleBar = document.querySelector(".card-window > .title-bar");
        if (!titleBar || titleBar.querySelector(":scope > .nb-title-lights"))
            return;
        var variant = pickLightsVariant();
        var lights = document.createElement("div");
        lights.className = "nb-title-lights";
        lights.dataset.variant = variant.name;
        lights.setAttribute("aria-hidden", "true");
        if (LIGHTS_3D[variant.name]) {
            render3dLights(lights, variant.name);
        } else {
            lights.style.setProperty(
                "--nb-lights",
                `url("${LIGHTS_BASE}${variant.name}.png")`,
            );
            ["top", "right", "bottom", "left"].forEach((edge) => {
                var strip = document.createElement("span");
                strip.className = `nb-light nb-light-${edge}`;
                lights.appendChild(strip);
            });
        }
        titleBar.appendChild(lights);
        if (window.console?.info) {
            console.info(
                `[titlebar-lights] variante ${variant.index + 1}/${LIGHTS_VARIANTS.length}: ${variant.name} (F5 troca; ?lights=${variant.name} fixa)`,
            );
        }
    }

    addTitleLights();
})();
