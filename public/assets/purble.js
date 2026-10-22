(() => {
    var IMG = "assets/images/purble/";
    var SND = "assets/media/purble/";
    var FACES = [
        "purblepairs-0.5744ca13.webp",
        "purblepairs-1.f868a9eb.webp",
        "purblepairs-2.de5ea50a.webp",
        "purblepairs-3.4ecddd04.webp",
        "purblepairs-4.3a3f953a.webp",
        "purblepairs-5.89dfb115.webp",
        "purblepairs-6.31d44495.webp",
        "purblepairs-7.df5c9910.webp",
        "purblepairs-8.11dd583b.webp",
        "purblepairs-9.0a654a3e.webp",
        "purblepairs-10.8147dfd7.webp",
        "purblepairs-11.9a983a21.webp",
        "purblepairs-12.15be62ed.webp",
        "purblepairs-13.e841e4d1.webp",
        "purblepairs-14.e5569097.webp",
        "purblepairs-15.3e915629.webp",
        "purblepairs-16.b4b1fc8d.webp",
        "purblepairs-17.36f2b8fb.webp",
        "purblepairs-18.abba95ea.webp",
        "purblepairs-19.4c42352a.webp",
        "purblepairs-20.82b497c4.webp",
        "purblepairs-21.a3d11e4b.webp",
        "purblepairs-22.9b91b16e.webp",
        "purblepairs-23.218c8e04.webp",
        "purblepairs-24.42d8a4b2.webp",
        "purblepairs-25.cc521cfa.webp",
        "purblepairs-26.ce461e34.webp",
        "purblepairs-27.f7b1a252.webp",
    ];
    var PAIRS_STAGE_FILES = {
        shamrock: "purblepairs-shamrock.54fed01d.webp",
        gumdrops: "purblepairs-gumdrops.3473e30c.webp",
        heart: "purblepairs-heart.27d784b3.webp",
        smiley: "purblepairs-smiley.38d40948.webp",
    };
    var CARD_BACKS = {
        shamrock: "purblepairs-card-shamrock.1852dd5b.webp",
        gumdrops: "purblepairs-card-gumdrops.18689d1a.webp",
        heart: "purblepairs-card-heart.c400bce5.webp",
        smiley: "purblepairs-card-smiley.d8191b61.webp",
    };
    var JOKER = "purblepairs-joker.55cd1ffd.webp";
    var SHOP_ICON_SHEETS = {
        eyes: "purbleshop-icons-eyes.9f32c049.webp",
        nose: "purbleshop-icons-nose.36d8b5c7.webp",
        mouth: "purbleshop-icons-mouth.c417cdd1.webp",
        top: "purbleshop-icons-top.3ee7a34d.webp",
        clothes: "purbleshop-icons-clothes.a6671383.webp",
    };
    var SHOP_FEATURE_FILES = {
        eyes: {
            blue: "purbleshop-feature-eyes-blue.20c10eb3.webp",
            green: "purbleshop-feature-eyes-green.9203bee4.webp",
            purple: "purbleshop-feature-eyes-purple.0be62841.webp",
            red: "purbleshop-feature-eyes-red.fb932145.webp",
            yellow: "purbleshop-feature-eyes-yellow.817b854c.webp",
        },
        nose: {
            blue: "purbleshop-feature-nose-blue.03dfa9df.webp",
            green: "purbleshop-feature-nose-green.fe412958.webp",
            purple: "purbleshop-feature-nose-purple.9295d3b0.webp",
            red: "purbleshop-feature-nose-red.1cbe0028.webp",
            yellow: "purbleshop-feature-nose-yellow.b333e343.webp",
        },
        mouth: {
            blue: "purbleshop-feature-mouth-blue.8a16a0d9.webp",
            green: "purbleshop-feature-mouth-green.b8d9aa1f.webp",
            purple: "purbleshop-feature-mouth-purple.d6491372.webp",
            red: "purbleshop-feature-mouth-red.26d80b30.webp",
            yellow: "purbleshop-feature-mouth-yellow.1c524e2d.webp",
        },
        top: {
            blue: "purbleshop-feature-top-blue.e19d78da.webp",
            green: "purbleshop-feature-top-green.7f34d31b.webp",
            purple: "purbleshop-feature-top-purple.9175a11b.webp",
            red: "purbleshop-feature-top-red.12da616b.webp",
            yellow: "purbleshop-feature-top-yellow.6db51338.webp",
        },
    };
    var CAKE_SHAPE_FILE = {
        round: "comfycakes-cake-round.87435dc4.webp",
        rectangle: "comfycakes-cake-rectangle.f7be7660.webp",
        heart: "comfycakes-cake-heart.9547f4a5.webp",
    };
    var DIFFS = {
        cakes: [
            {
                name: "Principiante",
                desc: "Receitas fáceis, um bolo de cada vez",
                target: 5,
                fails: 3,
            },
            {
                name: "Intermediário",
                desc: "Receitas mais difíceis, vários bolos",
                target: 7,
                fails: 3,
            },
            {
                name: "Avançado",
                desc: "Receitas difíceis, vários bolos",
                target: 9,
                fails: 3,
            },
        ],
        pairs: [
            {
                name: "Principiante",
                desc: "Grelha 5x5, imagens fáceis",
                grid: 5,
                time: 180,
            },
            {
                name: "Intermediário",
                desc: "Grelha 6x6, imagens mais desafiantes",
                grid: 6,
                time: 240,
            },
            {
                name: "Avançado",
                desc: "Grelha 8x8, imagens muito desafiantes",
                grid: 8,
                time: 300,
            },
        ],
        shop: [
            {
                name: "Principiante",
                desc: "Três características, três cores",
                features: 3,
                colors: 3,
            },
            {
                name: "Intermediário",
                desc: "Quatro características, quatro cores",
                features: 4,
                colors: 4,
            },
            {
                name: "Avançado",
                desc: "Cinco características, cinco cores",
                features: 5,
                colors: 5,
            },
        ],
    };
    var HELP_TEXT = {
        cakes: "Podes ajudar-nos a satisfazer as encomendas? Estamos muito atrasados! Olha para os bolos que aparecem na televisão e faz bolos iguais. Boa sorte!",
        pairs: "Olá! Pronto para jogar Purble Pairs? Neste jogo vais precisar da tua memória. Clica em 2 azulejos para os virar. Se as imagens coincidirem, tens um par!",
        shop: "Podes ajudar-me a encontrar um novo visual? Escolhe os meus olhos, nariz e boca e, depois, prime o botão verde com o visto.",
    };
    var HELP_AVATAR = {
        cakes: "purble-chef.8032e4bc.webp",
        pairs: "purble-professor.4acb17b2.webp",
        shop: "purble-star.ef63f836.webp",
    };

    var dialog = document.getElementById("purble-dialog");
    if (!dialog) return;
    var stage = document.getElementById("pb-stage");
    var statusbar = document.getElementById("pb-statusbar");
    var statusLeft = document.getElementById("pb-status-left");
    var statusRight = document.getElementById("pb-status-right");
    var closeBtn = document.getElementById("pb-dialog-close");

    function reducedMotion() {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function play(file) {
        try {
            var a = new Audio(SND + file);
            a.play().catch(() => {});
        } catch (_) {}
    }

    function el(tag, cls, parent) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (parent) parent.appendChild(n);
        return n;
    }

    function bg(node, file) {
        node.style.backgroundImage = `url("${IMG + file}")`;
        return node;
    }

    function totals() {
        try {
            return JSON.parse(localStorage.getItem("pb-scores") || "{}");
        } catch (_) {
            return {};
        }
    }

    function addScore(game, pts) {
        var t = totals();
        t[game] = (t[game] || 0) + pts;
        try {
            localStorage.setItem("pb-scores", JSON.stringify(t));
        } catch (_) {}
    }

    function setStatus(left, right) {
        if (left == null) {
            statusbar.hidden = true;
            return;
        }
        statusbar.hidden = false;
        statusLeft.textContent = left;
        statusRight.textContent = right || "";
    }

    function refreshVsb() {
        if (!window.initVistaScrollbar) return;
        stage.querySelectorAll(".has-scrollbar").forEach((b) => {
            window.initVistaScrollbar(b);
        });
    }

    function closeDialog() {
        if (!dialog.open || dialog.classList.contains("is-closing")) return;
        stopAll();
        if (reducedMotion()) {
            dialog.close();
            return;
        }
        dialog.classList.add("is-closing");
        setTimeout(() => {
            dialog.classList.remove("is-closing");
            if (dialog.open) dialog.close();
        }, 150);
    }

    function stopAll() {
        stopPairsClock();
    }

    if (closeBtn) closeBtn.addEventListener("click", closeDialog);
    dialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        closeDialog();
    });

    function helpBalloon(parent, game, onClose) {
        var box = el("div", "pb-help", parent);
        var head = el("div", "pb-help-head", box);
        var img = el("img", "", head);
        img.src = IMG + HELP_AVATAR[game];
        img.alt = "";
        var title = el("b", "", head);
        title.textContent = "Como jogar";
        var x = el("button", "", head);
        x.type = "button";
        x.textContent = "×";
        x.setAttribute("aria-label", "Fechar ajuda");
        x.addEventListener("click", () => {
            box.remove();
            if (onClose) onClose();
        });
        var text = el("p", "pb-help-text has-scrollbar", box);
        text.textContent = HELP_TEXT[game];
        refreshVsb();
        return box;
    }

    function showDiff(game) {
        stage.innerHTML = "";
        setStatus(null);
        var menu = el(
            "div",
            "center-flex w-full h-full purble__menu-wrapper",
            stage,
        );
        var box = el(
            "div",
            "box-border relative center-flex h-full purble__menu",
            menu,
        );
        var back = el("img", "w-full h-full object-contain", box);
        back.id = "bg";
        back.src = `${IMG}purbleplace-main.47e8e2a8.webp`;
        back.alt = "";
        back.draggable = false;
        var panel = el("div", "pb-diff", stage);
        el("div", "pb-diff-title", panel).textContent =
            "Selecionar Dificuldade";
        var q = el("p", "pb-diff-q", panel);
        q.textContent = "Que nível de dificuldade pretende jogar?";
        DIFFS[game].forEach((d, i) => {
            var b = el("button", "", panel);
            b.type = "button";
            var name = el("b", "", b);
            name.textContent = d.name;
            var desc = el("span", "", b);
            desc.textContent = d.desc;
            b.addEventListener("click", () => {
                play("purble_button.d7e70157.mp3");
                if (game === "cakes") startCakes(i);
                if (game === "pairs") startPairs(i);
                if (game === "shop") startShop(i);
            });
        });
        var note = el("p", "pb-diff-note", panel);
        note.textContent =
            "Nota: Pode alterar o nível de dificuldade mais tarde clicando em Opções no menu Jogo.";
    }

    function showHub() {
        stopAll();
        stage.innerHTML = "";
        setStatus(null);
        var wrap = el(
            "div",
            "center-flex w-full h-full purble__menu-wrapper",
            stage,
        );
        var menu = el(
            "div",
            "box-border relative center-flex h-full purble__menu",
            wrap,
        );
        var back = el("img", "w-full h-full object-contain", menu);
        back.id = "bg";
        back.src = `${IMG}purbleplace-main.47e8e2a8.webp`;
        back.alt = "Purble Place";
        back.draggable = false;
        var glow = el(
            "img",
            "top-0 left-0 w-full h-full object-contain cursor-auto",
            menu,
        );
        glow.src = `${IMG}purbleplace-main.47e8e2a8.webp`;
        glow.alt = "";
        glow.style.display = "none";
        glow.style.filter = "brightness(1.18) saturate(1.15)";
        var spots = [
            { id: "purblepairs", game: "pairs" },
            { id: "comfycakes", game: "cakes" },
            { id: "purbleshop", game: "shop" },
        ];
        spots.forEach((s) => {
            var h = el("div", "", menu);
            h.id = s.id;
            h.title = s.game;
            h.addEventListener("mouseenter", () => {
                glow.style.display = "";
                back.style.filter = "brightness(1.12)";
            });
            h.addEventListener("mouseleave", () => {
                glow.style.display = "none";
                back.style.filter = "";
            });
            h.addEventListener("click", () => {
                play("purble_button.d7e70157.mp3");
                showDiff(s.game);
            });
        });
        var exit = el("div", "", menu);
        exit.id = "purbleplace-exit";
        exit.title = "Sair";
        exit.addEventListener("click", closeDialog);
        var title = el(
            "div",
            "absolute pointer-events-none purble__title",
            menu,
        );
        title.textContent = "PURBLE PLACE";
    }

    function exitToHub(parent, top, left) {
        var b = el(
            "div",
            "absolute bg-contain bg-center purble__pairs-exit",
            parent,
        );
        b.style.top = top || "0";
        b.style.left = left || "5%";
        b.style.width = "12%";
        b.style.height = "11%";
        b.style.zIndex = "10";
        bg(b, "purbleplace-to-mainmenu.9b781334.webp");
        b.title = "Menu principal";
        b.addEventListener("click", () => {
            play("purble_button.d7e70157.mp3");
            showHub();
        });
        return b;
    }

    var cakes = null;

    var CAKES_DIFF = {
        beginner: {
            correctCakePoint: 10,
            wrongCakePenalty: -10,
            cakesNeeded: 5,
            wrongCakesAllowed: 3,
        },
        intermediate: {
            correctCakePoint: 50,
            wrongCakePenalty: -50,
            cakesNeeded: 5,
            wrongCakesAllowed: 3,
            timer: 5,
            slidesToAddCake: 7,
        },
        advanced: {
            correctCakePoint: 100,
            wrongCakePenalty: -100,
            cakesNeeded: 6,
            wrongCakesAllowed: 2,
            timer: 4,
            slidesToAddCake: 7,
        },
    };
    var CAKES_EFFICIENCY = {
        beginner: [1600, 1250, 900, 650, 400, 200, 130, 100, 75, 50, 30],
        intermediate: [2000, 1500, 1000, 750, 500, 300, 150, 100, 75, 50, 30],
        advanced: [3000, 2000, 1000, 600, 400, 300, 200, 100, 75, 50, 30],
    };
    var CAKES_RANK = {
        beginner: [
            { min: 0, max: 200, rank: "kitchen-trainee" },
            { min: 200, max: 500, rank: "apprentice-baker" },
            { min: 500, max: 900, rank: "baker" },
            { min: 900, max: 1300, rank: "baker-supreme" },
            { min: 1300, max: Infinity, rank: "master-chef" },
        ],
        intermediate: [
            { min: 0, max: 300, rank: "kitchen-trainee" },
            { min: 300, max: 700, rank: "apprentice-baker" },
            { min: 700, max: 1200, rank: "baker" },
            { min: 1200, max: 1800, rank: "baker-supreme" },
            { min: 1800, max: Infinity, rank: "master-chef" },
        ],
        advanced: [
            { min: 0, max: 400, rank: "kitchen-trainee" },
            { min: 400, max: 900, rank: "apprentice-baker" },
            { min: 900, max: 1500, rank: "baker" },
            { min: 1500, max: 2200, rank: "baker-supreme" },
            { min: 2200, max: Infinity, rank: "master-chef" },
        ],
    };
    var CAKES_SND = {
        pan: "purbles_cakepanbutton.c68ac600.mp3",
        batter: "purbles_cakebatterbutton.04445002.mp3",
        filling: "purbles_cakefillingbutton.16aadbd1.mp3",
        icing: "purbles_frostingbutton.36a43eed.mp3",
        decoration: "purbles_decorationsbuttons.97b7862e.mp3",
        final: "purbles_shakerbutton.85c7d03a.mp3",
        flame: "purbles_flamebutton.3c2ae701.mp3",
        correct: "purbles_comfywin.f6dfa819.mp3",
        win: "purbles_cakeboxed.e550b3f0.mp3",
        dumped: "purbles_cakedumped.685bbf90.mp3",
        fail: "purbles_generalfailure.a67843e6.mp3",
        conveyor: "purbles_conveyor.f7e87a65.mp3",
        tvonDing: "purbles_tvon_ding.79b8ee04.mp3",
    };

    function cakePick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function cakeGenTarget(diffName) {
        var shape = cakePick(["heart", "rectangle", "round"]);
        var flavor = () => cakePick(["chocolate", "strawberry", "vanilla"]);
        var decor = () => cakePick(["gumdrops", "heart", "smiley", "shamrock"]);
        var fill = () => cakePick(CAKES_FILLING);
        if (diffName === "beginner") {
            cakes.minimumMoves += 9;
            return {
                layer1: {
                    shape,
                    flavor: flavor(),
                    icing: flavor(),
                    decoration: decor(),
                },
            };
        }
        var layer1 = {
            shape,
            flavor: flavor(),
            icing: flavor(),
            decoration: decor(),
        };
        var layer2 = {
            shape,
            flavor: flavor(),
            filling: diffName === "intermediate" ? undefined : fill(),
            icing: diffName === "intermediate" ? flavor() : undefined,
            decoration: diffName === "intermediate" ? decor() : undefined,
        };
        if (diffName === "intermediate") {
            cakes.minimumMoves += 17;
            return { layer1, layer2 };
        }
        var icing = Math.random() < 0.5 ? flavor() : undefined;
        var sugar = Math.random() < 0.5;
        var glaze = icing && !sugar && Math.random() < 0.5;
        var layer3 = {
            shape,
            flavor: flavor(),
            icing,
            decoration: decor(),
            isGlazed: glaze || undefined,
            hasSugar: sugar || undefined,
        };
        cakes.minimumMoves +=
            23 + (icing ? 1 : 0) + (glaze ? 1 : 0) + (sugar ? 1 : 0);
        return { layer1, layer2, layer3 };
    }

    function cakeLayersOf(cake) {
        return [cake.layer1, cake.layer2, cake.layer3].filter(Boolean);
    }

    function cakeMatch(a, target) {
        var al = cakeLayersOf(a);
        var tl = cakeLayersOf(target);
        if (al.length !== tl.length) return false;
        for (var i = 0; i < al.length; i++) {
            var keys = ["shape", "flavor", "filling", "icing", "decoration"];
            for (var k = 0; k < keys.length; k++) {
                if (al[i][keys[k]] !== tl[i][keys[k]]) return false;
            }
            if (!!al[i].isGlazed !== !!tl[i].isGlazed) return false;
            if (!!al[i].hasSugar !== !!tl[i].hasSugar) return false;
        }
        return true;
    }

    function paintCakeLayers(parent, layers) {
        parent.innerHTML = "";
        if (!layers?.length) return;
        layers.forEach((spec, x) => {
            if (!spec?.shape) return;
            var wrap = el("div", "absolute comfycakes__cake-layer", parent);
            wrap.style.top = `${x * -30}%`;
            var baseCls = `absolute comfycakes__cake is-${spec.shape}`;
            if (spec.flavor) baseCls += ` is-${spec.flavor} is-batter`;
            else baseCls += " is-pan";
            var base = el("div", baseCls, wrap);
            bg(base, CAKE_SHAPE_FILE[spec.shape]);
            if (spec.filling || spec.icing) {
                var midCls = "absolute comfycakes__cake";
                if (spec.filling) midCls += ` is-${spec.filling}`;
                if (spec.icing) midCls += ` is-${spec.icing}`;
                if (spec.isGlazed) midCls += " is-glazed";
                if (spec.filling) midCls += " is-filling";
                if (spec.icing) midCls += " is-icing";
                var mid = el("div", midCls, wrap);
                bg(mid, CAKE_SHAPE_FILE[spec.shape]);
            }
            if (spec.hasSugar) {
                var sugar = el(
                    "div",
                    "absolute comfycakes__cake is-sugar",
                    wrap,
                );
                bg(sugar, CAKE_SHAPE_FILE[spec.shape]);
            }
            if (spec.decoration) {
                var d = el(
                    "div",
                    `absolute comfycakes__cake is-decoration is-${spec.decoration}`,
                    wrap,
                );
                bg(d, "comfycakes-decorations.f4a402c2.webp");
                d.style.top = `${layers.length * 7}%`;
            }
        });
    }

    function startCakes(diffIdx) {
        var names = ["beginner", "intermediate", "advanced"];
        var diffName = names[diffIdx] || "beginner";
        var cfg = CAKES_DIFF[diffName];
        stage.innerHTML = "";
        var conveyor = Array(9).fill(null);
        var startSlot = diffName === "beginner" ? 3 : 2;
        conveyor[startSlot] = { layer1: null, layer2: null, layer3: null };
        cakes = {
            diffName,
            cfg,
            oneCakeAtATime: diffName === "beginner",
            conveyor,
            moves: 0,
            minimumMoves: 0,
            correctCakes: 0,
            incorrectCakes: 0,
            over: false,
            won: false,
            slidesSinceWaxPaper: 99,
            moving: false,
            timerId: null,
            timerElapsed: 0,
            timerLast: 0,
            stations: {
                pan: diffName === "beginner" ? 3 : 2,
                batter: diffName === "beginner" ? 4 : 3,
                filling: diffName === "beginner" ? -1 : 4,
                icing: 5,
                decoration: 6,
                final: diffName === "advanced" ? 7 : -1,
            },
        };
        cakes.targetCake = cakeGenTarget(diffName);
        var root = el(
            "div",
            "relative center-flex w-full h-full comfycakes z-1",
            stage,
        );
        var box = el(
            "div",
            "relative bg-contain bg-center h-full overflow-hidden comfycakes__container",
            root,
        );
        bg(box, "comfycakes-background.68554bcd.webp");
        var backwall = el(
            "div",
            "z-10 absolute bg-contain bg-no-repeat comfycakes__backwall",
            box,
        );
        bg(backwall, "comfycakes-backwall.1dcde0ed.webp");
        backwall.style.left = "14%";
        var tv = el(
            "div",
            "z-40 absolute center-flex bg-contain bg-no-repeat comfycakes__tv",
            box,
        );
        bg(tv, "comfycakes-tv.54fc7fb6.webp");
        tv.style.left = "0.5%";
        var tvbg = el(
            "div",
            "absolute bg-contain bg-no-repeat comfycakes__tv-bg",
            tv,
        );
        bg(tvbg, "comfycakes-tv-background.ca5e71a8.webp");
        var orderLayers = el("div", "absolute", tv);
        orderLayers.style.inset = "18% 22% 30% 22%";
        paintCakeLayers(orderLayers, cakeLayersOf(cakes.targetCake));
        var glass = el(
            "div",
            "absolute bg-contain bg-no-repeat comfycakes__tv-bg",
            tv,
        );
        bg(glass, "comfycakes-tv-glass.4b4b05cd.webp");
        var convL = el("div", "comfycakes__conveyor-left absolute", box);
        bg(convL, "comfycakes-conveyor-left.7f02f560.webp");
        var convWrap = el(
            "div",
            "absolute comfycakes__conveyor-main-wrapper",
            box,
        );
        for (var m = 0; m < 7; m++) {
            var mm = el(
                "div",
                "w-full h-full comfycakes__conveyor-main",
                convWrap,
            );
            bg(
                mm,
                m === 6
                    ? "comfycakes-conveyor-end.97851e28.webp"
                    : "comfycakes-conveyor-main.38effcfd.webp",
            );
        }
        var convR = el("div", "comfycakes__conveyor-right absolute", box);
        bg(convR, "comfycakes-conveyor-right.fc269d38.webp");
        var end = el(
            "div",
            "absolute bg-contain bg-no-repeat comfycakes__end-platform",
            box,
        );
        bg(end, "comfycakes-end-platform.76d52dbc.webp");
        end.style.left = "82%";
        var slotLayer = el("div", "absolute", box);
        slotLayer.style.inset = "0";
        slotLayer.style.pointerEvents = "none";
        var machines = [
            {
                key: "pan",
                left: diffName === "beginner" ? "23%" : "12%",
                file: "comfycakes-machine-pan.b44690cb.webp",
            },
            {
                key: "batter",
                left: diffName === "beginner" ? "33%" : "20.5%",
                file: "comfycakes-machine-batter.84aa8d4e.webp",
            },
            {
                key: "icing",
                left: "46%",
                file: "comfycakes-machine-icing.32bd349b.webp",
            },
            {
                key: "decoration",
                left: "58.5%",
                file: "comfycakes-machine-decoration.324753ff.webp",
            },
        ];
        machines.forEach((mc) => {
            var mach = el(
                "div",
                `z-50 absolute bg-contain bg-no-repeat comfycakes__machine is-${mc.key}`,
                box,
            );
            bg(mach, mc.file);
            mach.style.left = mc.left;
        });
        var toolsDef = [
            {
                type: "pan",
                items: ["round", "rectangle", "heart"],
                img: "comfycakes-buttons-mainmachine.1b164a6b.webp",
                left: diffName === "beginner" ? 21.3 : 8.5,
            },
            {
                type: "batter",
                items: ["chocolate", "strawberry", "vanilla"],
                img: "comfycakes-buttons-mainmachine.1b164a6b.webp",
                left: diffName === "beginner" ? 33.8 : 21.3,
            },
            {
                type: "icing",
                items: ["chocolate", "strawberry", "vanilla"],
                img: "comfycakes-buttons-mainmachine.1b164a6b.webp",
                left: 46.5,
            },
            {
                type: "decoration",
                items: ["gumdrops", "heart", "smiley", "shamrock"],
                img: "comfycakes-buttons-decoration.c40a7848.webp",
                left: 58.8,
            },
        ];
        if (diffName !== "beginner") {
            toolsDef.splice(2, 0, {
                type: "filling",
                items: ["raspberry", "chocolate", "vanilla"],
                img: "comfycakes-buttons-mainmachine.1b164a6b.webp",
                left: 33.8,
            });
        }
        if (diffName === "advanced") {
            toolsDef.push({
                type: "final",
                items: ["glaze", "sugar"],
                img: "comfycakes-buttons-finaltouch.5e2f0c6a.webp",
                left: 71.2,
            });
        }
        toolsDef.forEach((st) => {
            var tools = el(
                "div",
                `absolute center-flex comfycakes__tools is-${st.type}${st.type === "decoration" ? " flex flex-wrap" : ""}`,
                box,
            );
            tools.style.left = `${st.left}%`;
            st.items.forEach((item) => {
                var b = el(
                    "div",
                    `comfycakes__tool is-${st.type} is-${item}`,
                    tools,
                );
                bg(b, st.img);
                b.setAttribute("role", "button");
                b.tabIndex = 0;
                b.title = item;
                var fire = () => cakesTool(st.type, item);
                b.addEventListener("click", fire);
                b.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fire();
                    }
                });
            });
        });
        var btnL = el("div", "is-left absolute comfycakes__button", box);
        var btnR = el("div", "is-right absolute comfycakes__button", box);
        [btnL, btnR].forEach((bb, i) => {
            var sp = el(
                "div",
                `top-0 ${i === 0 ? "is-left left-0" : "is-right right-0"} absolute pointer-events-none comfycakes__button is-sprite`,
                bb,
            );
            bg(
                sp,
                i === 0
                    ? "comfycakes-button-left.efa81dda.webp"
                    : "comfycakes-button-right.f3347fe7.webp",
            );
        });
        btnL.setAttribute("role", "button");
        btnL.tabIndex = 0;
        btnL.title = "Para trás";
        btnR.setAttribute("role", "button");
        btnR.tabIndex = 0;
        btnR.title = "Para frente";
        btnL.addEventListener("click", () => cakesSlide(true));
        btnR.addEventListener("click", () => cakesSlide(false));
        var trash = el(
            "div",
            "absolute bg-contain bg-no-repeat comfycakes__trashcan",
            box,
        );
        bg(trash, "comfycakes-trashcan.d87d88ad.webp");
        trash.style.left = "80%";
        trash.style.top = "28%";
        trash.title = "Lixo";
        trash.setAttribute("role", "button");
        trash.tabIndex = 0;
        trash.addEventListener("click", () => {
            if (!cakes || cakes.over) return;
            cakes.conveyor[cakes.conveyor.length - 1] = null;
            play(CAKES_SND.dumped);
            paintConveyor();
        });
        exitToHub(box);
        var chef = el("img", "absolute", box);
        chef.src = `${IMG}purble-chef.8032e4bc.webp`;
        chef.alt = "";
        chef.draggable = false;
        chef.style.left = "78%";
        chef.style.top = "52%";
        chef.style.width = "13%";
        chef.style.zIndex = "15";
        chef.style.pointerEvents = "none";
        box._orderLayers = orderLayers;
        helpBalloon(box, "cakes");
        paintConveyor();
        updateCakesStatus();
        if (cakes.cfg.timer) cakesTimerReset();
    }

    function cakesSlotX(i) {
        return 7 + (i + 0.5) * (86 / 9);
    }

    function paintConveyor() {
        if (!cakes) return;
        var box = stage.querySelector(".comfycakes__container");
        if (!box) return;
        var old = box.querySelector(".pb-slots");
        if (old) old.remove();
        var slots = el("div", "absolute pb-slots", box);
        slots.style.inset = "0";
        slots.style.pointerEvents = "none";
        slots.style.zIndex = "18";
        cakes.conveyor.forEach((cake, i) => {
            if (!cake) return;
            var layers = cakeLayersOf(cake);
            if (!layers.length) return;
            var holder = el("div", "absolute", slots);
            holder.style.left = `${cakesSlotX(i) - 4}%`;
            holder.style.top = "36%";
            holder.style.width = "8%";
            holder.style.aspectRatio = "1 / 1";
            paintCakeLayers(holder, layers);
        });
    }

    function cakesRepaintOrder() {
        if (!cakes) return;
        var box = stage.querySelector(".comfycakes__container");
        box?._orderLayers &&
            paintCakeLayers(box._orderLayers, cakeLayersOf(cakes.targetCake));
    }

    function updateCakesStatus() {
        if (!cakes) return;
        setStatus(
            `Bolos concluídos: ${cakes.correctCakes}/${cakes.cfg.cakesNeeded}`,
            `Bolos incorretos: ${cakes.incorrectCakes}/${cakes.cfg.wrongCakesAllowed}`,
        );
    }

    function cakesScore() {
        var base = Math.max(
            0,
            cakes.correctCakes * cakes.cfg.correctCakePoint +
                cakes.incorrectCakes * cakes.cfg.wrongCakePenalty,
        );
        return { base, bonus: cakesBonus(), final: base + cakesBonus() };
    }

    function cakesBonus() {
        var target = cakes.oneCakeAtATime
            ? cakes.minimumMoves
            : cakes.minimumMoves * cakes.cfg.cakesNeeded;
        if (!target) return 0;
        var table = CAKES_EFFICIENCY[cakes.diffName];
        var i = Math.floor((cakes.moves / target - 1) * 10);
        if (i >= table.length) return 0;
        return table[Math.max(0, i)];
    }

    function cakesRank(final) {
        var table = CAKES_RANK[cakes.diffName];
        for (var i = 0; i < table.length; i++) {
            if (final >= table[i].min && final < table[i].max)
                return table[i].rank;
        }
        return "";
    }

    function cakesFinish(won) {
        cakes.over = true;
        cakes.won = won;
        if (cakes.timerId) clearInterval(cakes.timerId);
        var s = cakesScore();
        var rank = cakesRank(s.final);
        addScore("cakes", s.final);
        if (won) {
            play(CAKES_SND.win);
            setStatus(`Venceu! ${s.final} pts (${rank})`, `Bônus +${s.bonus}`);
        } else {
            play(CAKES_SND.fail);
            setStatus(`Fim. ${s.final} pts`, `Corretos: ${cakes.correctCakes}`);
        }
    }

    function cakesCheckOver() {
        if (!cakes || cakes.over) return true;
        if (cakes.correctCakes >= cakes.cfg.cakesNeeded) {
            cakesFinish(true);
            return true;
        }
        if (
            cakes.diffName !== "beginner" &&
            cakes.incorrectCakes >= cakes.cfg.wrongCakesAllowed
        ) {
            cakesFinish(false);
            return true;
        }
        return false;
    }

    function cakesTool(type, item) {
        if (!cakes || cakes.over || cakes.moving) return;
        var slot = cakes.stations[type];
        if (slot == null || slot < 0) return;
        var cake = cakes.conveyor[slot];
        if (!cake) return;
        var order = ["layer1", "layer2", "layer3"];
        var layerKey = null;
        for (var li = 0; li < order.length; li++) {
            var cand = cake[order[li]] || {};
            if (type === "pan" && !cand.flavor) {
                layerKey = order[li];
                break;
            }
            if (
                type !== "pan" &&
                cand.shape &&
                !cand.flavor &&
                !cand.filling &&
                !cand.icing &&
                !cand.decoration &&
                !cand.hasSugar &&
                !cand.isGlazed
            ) {
                if (type === "batter") {
                    layerKey = order[li];
                    break;
                }
            }
            if (type !== "pan" && type !== "batter" && cand.flavor) {
                layerKey = order[li];
                break;
            }
        }
        if (!layerKey) return;
        if (!cake[layerKey]) cake[layerKey] = {};
        var layer = cake[layerKey];
        var ok = false;
        if (type === "pan") {
            if (layer?.flavor === undefined) {
                layer.shape = item;
                ok = true;
            }
        } else if (type === "batter") {
            if (
                layer?.shape &&
                !layer.flavor &&
                !layer.filling &&
                !layer.icing &&
                !layer.decoration &&
                !layer.hasSugar &&
                !layer.isGlazed
            ) {
                layer.flavor = item;
                ok = true;
            }
        } else if (type === "filling") {
            if (layer?.flavor) {
                cake[layerKey] = {
                    shape: layer.shape,
                    flavor: layer.flavor,
                    filling: item,
                    icing: undefined,
                    decoration: undefined,
                    isGlazed: undefined,
                    hasSugar: undefined,
                };
                ok = true;
            }
        } else if (type === "icing") {
            if (layer?.flavor) {
                cake[layerKey] = {
                    shape: layer.shape,
                    flavor: layer.flavor,
                    filling: undefined,
                    icing: item,
                    decoration: undefined,
                    isGlazed: undefined,
                    hasSugar: undefined,
                };
                ok = true;
            }
        } else if (type === "decoration") {
            if (layer?.flavor) {
                layer.decoration = item;
                ok = true;
            }
        } else if (type === "final") {
            if (layer?.flavor) {
                if (item === "glaze") layer.isGlazed = true;
                else layer.hasSugar = true;
                ok = true;
                play(item === "glaze" ? CAKES_SND.flame : CAKES_SND.sugar);
            }
        }
        if (ok) {
            cakes.moves += 1;
            if (type !== "final") play(CAKES_SND[type]);
            paintConveyor();
        }
    }

    function cakesSlide(left) {
        if (!cakes || cakes.over || cakes.moving) return;
        cakes.moving = true;
        play(CAKES_SND.conveyor);
        setTimeout(() => {
            if (!cakes) return;
            if (left) {
                var c = cakes.conveyor;
                if (c[0]) {
                    var moved = false;
                    for (var i = 1; i < c.length; i++) {
                        if (c[i] && !c[i - 1]) {
                            c[i - 1] = c[i];
                            c[i] = null;
                            moved = true;
                        }
                    }
                    if (moved) cakes.moves += 1;
                } else {
                    c.shift();
                    c.push(null);
                    cakes.moves += 1;
                }
            } else {
                var last = cakes.conveyor.length - 1;
                if (cakes.conveyor[last]) {
                    cakesShip();
                } else {
                    cakes.conveyor.pop();
                    cakes.conveyor.unshift(null);
                    cakes.moves += 1;
                }
            }
            cakes.slidesSinceWaxPaper += 1;
            cakes.moving = false;
            paintConveyor();
            cakesMaybeWax();
        }, 350);
    }

    function cakesShip() {
        var last = cakes.conveyor.length - 1;
        if (window.__pbdbg)
            window.__pbdbg.shipped = JSON.parse(
                JSON.stringify({
                    cake: cakes.conveyor[last],
                    target: cakes.targetCake,
                }),
            );
        var cake = cakes.conveyor[last];
        if (!cake) return;
        var ok = cakeMatch(cake, cakes.targetCake);
        if (ok) {
            cakes.correctCakes += 1;
            play(CAKES_SND.correct);
            if (cakes.oneCakeAtATime)
                cakes.targetCake = cakeGenTarget(cakes.diffName);
            cakes.conveyor[last] = null;
            cakesRepaintOrder();
            if (!cakesCheckOver()) play(CAKES_SND.tvonDing);
        } else {
            cakes.incorrectCakes += 1;
            play(CAKES_SND.dumped);
            cakes.conveyor[last] = null;
            if (!cakesCheckOver()) play(CAKES_SND.tvonDing);
        }
        paintConveyor();
        updateCakesStatus();
        cakesMaybeWax();
    }

    function cakesMaybeWax() {
        if (!cakes || cakes.over) return;
        if (cakes.conveyor[0] || cakes.conveyor[1]) return;
        if (cakes.slidesSinceWaxPaper < 7 && !cakes.oneCakeAtATime) return;
        cakes.slidesSinceWaxPaper = 0;
        cakes.conveyor[0] = { layer1: null, layer2: null, layer3: null };
        play(CAKES_SND.tvonDing);
        paintConveyor();
    }

    function cakesTimerReset() {
        if (cakes.timerId) clearInterval(cakes.timerId);
        cakes.timerElapsed = 0;
        cakes.timerLast = Date.now();
        cakes.timerId = setInterval(() => {
            if (!cakes || cakes.over || !cakes.cfg.timer) return;
            var now = Date.now();
            cakes.timerElapsed += now - cakes.timerLast;
            cakes.timerLast = now;
            if (cakes.timerElapsed >= cakes.cfg.timer * 1000) {
                cakes.timerElapsed = 0;
                cakesSlide(false);
            }
        }, 100);
    }

    var pairs = null;

    var PAIRS_DIFF = {
        beginner: {
            token: 2,
            cols: 5,
            rows: 5,
            countdown: -1,
            stageCount: 1,
            numCardTypes: 4,
        },
        intermediate: {
            token: 1,
            cols: 6,
            rows: 6,
            countdown: 240,
            stageCount: 2,
            numCardTypes: 6,
        },
        advanced: {
            token: 0,
            cols: 8,
            rows: 8,
            countdown: 210,
            stageCount: 4,
            numCardTypes: 18,
        },
    };
    var PAIRS_MATCH_POINT = 10;
    var PAIRS_BONUS_POINT = 10;
    var PAIRS_MAX_TOKENS = 3;
    var PAIRS_BONUS_SHOW_MS = 20000;
    var PAIRS_BONUS_HIDE_MS = 10000;
    var PAIRS_STAGE_ITEMS = ["shamrock", "heart", "smiley", "gumdrops"];
    var PAIRS_TIME_BONUS = [
        { min: 75, max: 101, advanced: 5000, intermediate: 3000 },
        { min: 70, max: 75, advanced: 3000, intermediate: 2000 },
        { min: 60, max: 70, advanced: 2200, intermediate: 1500 },
        { min: 50, max: 60, advanced: 1700, intermediate: 1000 },
        { min: 30, max: 50, advanced: 1100, intermediate: 600 },
        { min: 10, max: 30, advanced: 600, intermediate: 300 },
        { min: 5, max: 10, advanced: 300, intermediate: 100 },
        { min: 0, max: 5, advanced: 0, intermediate: 0 },
    ];
    var PAIRS_FLIP_BONUS = [
        { ratio: 1.5, advanced: 5000, intermediate: 3000, beginner: 2300 },
        { ratio: 2, advanced: 3000, intermediate: 2000, beginner: 1600 },
        { ratio: 2.5, advanced: 2200, intermediate: 1500, beginner: 1100 },
        { ratio: 3, advanced: 1700, intermediate: 1000, beginner: 700 },
        { ratio: 4, advanced: 1100, intermediate: 600, beginner: 400 },
        { ratio: 5, advanced: 600, intermediate: 300, beginner: 200 },
        { ratio: 6, advanced: 300, intermediate: 100, beginner: 100 },
        { ratio: Infinity, advanced: 100, intermediate: 50, beginner: 50 },
    ];
    var PAIRS_RANK = {
        beginner: [
            { min: 0, max: 540, rank: "junior-detective" },
            { min: 540, max: 860, rank: "detective" },
            { min: 860, max: 1600, rank: "senior-detective" },
            { min: 1600, max: 2000, rank: "champion-of-logic" },
            { min: 2000, max: Infinity, rank: "purble-master" },
        ],
        intermediate: {
            timed: [
                { min: 0, max: 820, rank: "junior-detective" },
                { min: 820, max: 1820, rank: "detective" },
                { min: 1820, max: 3000, rank: "senior-detective" },
                { min: 3000, max: 5000, rank: "champion-of-logic" },
                { min: 5000, max: Infinity, rank: "purble-master" },
            ],
            untimed: [
                { min: 0, max: 500, rank: "junior-detective" },
                { min: 500, max: 820, rank: "detective" },
                { min: 820, max: 1600, rank: "senior-detective" },
                { min: 1600, max: 2000, rank: "champion-of-logic" },
                { min: 2000, max: Infinity, rank: "purble-master" },
            ],
        },
        advanced: {
            timed: [
                { min: 0, max: 960, rank: "junior-detective" },
                { min: 960, max: 2000, rank: "detective" },
                { min: 2000, max: 3500, rank: "senior-detective" },
                { min: 3500, max: 5000, rank: "champion-of-logic" },
                { min: 5000, max: Infinity, rank: "purble-master" },
            ],
            untimed: [
                { min: 0, max: 500, rank: "junior-detective" },
                { min: 500, max: 820, rank: "detective" },
                { min: 820, max: 1600, rank: "senior-detective" },
                { min: 1600, max: 2000, rank: "champion-of-logic" },
                { min: 2000, max: Infinity, rank: "purble-master" },
            ],
        },
    };
    var PAIRS_JAR = {
        shamrock: [
            [29, 60],
            [3, 55],
            [56, 55],
            [30, 57],
            [60, 45],
            [5, 47],
            [15, 51],
            [36, 49],
            [-2, 40],
            [60, 35],
            [18, 40],
            [52, 43],
            [1, 33],
            [20, 34],
            [50, 28],
            [2, 21],
            [58, 27],
            [26, 16],
            [55, 16],
            [4, 13],
            [30, 1],
            [54, -1],
            [15, 2],
            [53, -8],
            [38, -13],
            [54, -10],
            [22, -4],
        ],
        heart: [
            [29, 65],
            [3, 60],
            [56, 60],
            [30, 62],
            [60, 50],
            [5, 52],
            [15, 56],
            [36, 54],
            [-2, 45],
            [60, 39],
            [18, 45],
            [52, 48],
            [1, 38],
            [20, 39],
            [50, 33],
            [2, 26],
            [58, 31],
            [26, 21],
            [55, 20],
            [4, 18],
            [30, 6],
            [54, 4],
            [15, 7],
            [53, -3],
            [8, -8],
            [38, -8],
            [54, -5],
            [22, 1],
        ],
        smiley: [
            [29, 62],
            [3, 57],
            [56, 58],
            [30, 60],
            [60, 47],
            [5, 49],
            [15, 54],
            [36, 51],
            [-2, 43],
            [60, 37],
            [18, 42],
            [52, 46],
            [1, 35],
            [20, 36],
            [50, 31],
            [2, 24],
            [58, 29],
            [26, 19],
            [55, 18],
            [4, 15],
            [30, 4],
            [54, 1],
            [15, 4],
            [53, -6],
            [8, -11],
            [38, -10],
            [54, -7],
            [22, -2],
        ],
        gumdrops: [
            [28, 67],
            [2, 62],
            [54, 62],
            [30, 57],
            [58, 52],
            [4, 54],
            [14, 58],
            [35, 56],
            [-3, 47],
            [58, 42],
            [17, 47],
            [51, 50],
            [0, 40],
            [19, 41],
            [49, 35],
            [1, 28],
            [57, 33],
            [25, 23],
            [54, 23],
            [3, 20],
            [29, 8],
            [53, 6],
            [13, 9],
            [51, -1],
            [6, -6],
            [37, -6],
            [53, -3],
            [22, -4],
        ],
    };
    var PAIRS_SND = {
        Flip: "tileflip.2903c0f6.mp3",
        Incorrect: "tileflip_incorrect.33a53a9c.mp3",
        Match: "correct.ee6e24bd.mp3",
        Joker: "powerup.bf7aa286.mp3",
        Chef: "cheftile.53dc5173.mp3",
        Timer: "timedelaybonus.6aa26937.mp3",
        Mixer: "mixer.7b60bd6b.mp3",
        NewGame: "newscreen.35050f09.mp3",
        SneakPeek: "sneakpeek_get.7bf8258a.mp3",
        SneakPeekGet: "sneakpeek_get.7bf8258a.mp3",
        Win: "win.8d69f03b.mp3",
        Lose: "gameover.340c5bc3.mp3",
        BoardCleared: "boardcleared.a83933f7.mp3",
    };
    var PAIRS_TIPS = {
        welcome:
            "Olá! Pronto para jogar Purble Pairs? Vira 2 cartas de cada vez e ache os pares.",
        flipMatchUntimed: "Boa! Continua assim e limpa a mesa.",
        flipMatchTimed: "Boa! De olho no relógio.",
        sneakPeek: "Espiar revela tudo por um instante. Usa com sabedoria.",
        emptySneak: "Sem fichas de espiar. Ache o bônus.",
        jokerFlip: "Coringa! Vale por qualquer carta.",
        chefFlip: "Chef! Vira as cartas do bolo.",
        clockFlip: "Relógio! Ganha mais tempo.",
        mixerFlip: "Batedeira! Embaralha a mesa.",
        win: "Limpou a mesa!",
        lose: "Tempo esgotado. Tente de novo.",
    };

    function stopPairsClock() {
        clearInterval(pairs?.clock);
        if (pairs) pairs.clock = null;
    }

    function stopPairsBonus() {
        clearTimeout(pairs?.bonusTimer);
        if (pairs) pairs.bonusTimer = null;
    }

    function fmtTime(s) {
        var m = Math.floor(Math.max(0, s) / 60);
        var r = Math.max(0, s) % 60;
        return `${m < 10 ? `0${m}` : `${m}`}:${r < 10 ? `0${r}` : `${r}`}`;
    }

    function pairsSample(arr, n) {
        var pool = arr.slice();
        var out = [];
        while (out.length < n && pool.length) {
            out.push(
                pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
            );
        }
        return out;
    }

    function pairsShuffle(arr) {
        for (var i = arr.length - 1; i > 0; i--) {
            var k = Math.floor(Math.random() * (i + 1));
            var t = arr[i];
            arr[i] = arr[k];
            arr[k] = t;
        }
        return arr;
    }

    function pairsGenBoard(diffName, rows, cols) {
        var total = rows * cols;
        var deck = [];
        var id = 0;
        var push = (v) => deck.push({ id: id++, value: v });
        var n = 0;
        if (total % 2 !== 0) {
            push("joker");
            n = Math.floor(total / 2);
        } else {
            if (diffName === "intermediate") {
                n = (total - 4) / 2;
                var special = Math.random() < 0.5 ? "joker" : "chef";
                [special, special, "timer", "timer"].forEach(push);
            }
            if (diffName === "advanced") {
                n = (total - 10) / 2;
                [
                    "joker",
                    "joker",
                    "chef",
                    "chef",
                    "timer",
                    "timer",
                    "mixer",
                    "mixer",
                    "mixer",
                    "mixer",
                ].forEach(push);
            }
        }
        var cfg = PAIRS_DIFF[diffName];
        if (cfg.numCardTypes) {
            var faces = pairsSample(
                Array.from({ length: 28 }, (_, i) => i),
                cfg.numCardTypes,
            );
            faces.forEach((f) => {
                push(f);
                push(f);
            });
            var extra = pairsSample(
                Array.from({ length: 28 }, (_, i) => i),
                1,
            );
            for (var e = faces.length; e < n; e++) {
                push(extra[0]);
                push(extra[0]);
            }
        } else {
            for (var s = 0; s < n; s++) {
                push(s);
                push(s);
            }
        }
        return pairsShuffle(deck);
    }

    function pairsFaceFile(v) {
        if (v === "joker") return JOKER;
        if (v === "chef") return "purblepairs-chef.e56e21c6.webp";
        if (v === "timer") return "purblepairs-timer.c1c9f67a.webp";
        if (v === "mixer") return "purblepairs-mixer.e5cdf71a.webp";
        return FACES[v % FACES.length];
    }

    function startPairs(diffIdx) {
        var names = ["beginner", "intermediate", "advanced"];
        var diffName = names[diffIdx] || "beginner";
        var cfg = PAIRS_DIFF[diffName];
        stopPairsClock();
        stopPairsBonus();
        stage.innerHTML = "";
        pairs = {
            diffName,
            cfg,
            rows: cfg.rows,
            cols: cfg.cols,
            timed: diffName !== "beginner",
            countdown: cfg.countdown,
            countdownMax: cfg.countdown,
            tokenCount: cfg.token,
            stageCount: cfg.stageCount,
            currentStage: 0,
            flipCount: 0,
            score: 0,
            bonusPosition: Math.floor(Math.random() * (cfg.rows * cfg.cols)),
            previousCard: -1,
            lock: false,
            matched: 0,
            over: false,
            won: false,
            clock: null,
            bonusTimer: null,
            tipsShown: {},
            deck: pairsGenBoard(diffName, cfg.rows, cfg.cols),
        };
        renderPairsBoard(true);
        pairsTip("welcome", 6000);
        play(PAIRS_SND.NewGame);
        updatePairsStatus();
        schedulePairsBonus();
    }

    function renderPairsBoard(entrance) {
        var cont = stage.querySelector(".purble__pairs-container");
        if (!cont) {
            var root = el("div", "purble__pairs", stage);
            cont = el("div", "relative purble__pairs-container", root);
            bg(cont, "purblepairs-bg.a6fe3f15.webp");
            cont.style.backgroundSize = "cover";
            cont.style.backgroundPosition = "center";
            var stages = el("div", "purble__pairs-stages", cont);
            for (var s = 0; s < pairs.stageCount; s++) {
                var badge = el("div", "purble__pairs-stage", stages);
                bg(
                    badge,
                    PAIRS_STAGE_FILES[
                        PAIRS_STAGE_ITEMS[s % PAIRS_STAGE_ITEMS.length]
                    ],
                );
            }
            var timerBox = el("div", "purble__pairs-timer", cont);
            bg(timerBox, "purblepairs-timer.c1c9f67a.webp");
            var timerFill = el("div", "purble__pairs-timer-filled", timerBox);
            bg(timerFill, "purblepairs-countdown-filled.cfc8f933.webp");
            timerFill.style.position = "absolute";
            timerFill.style.left = "0";
            timerFill.style.right = "0";
            timerFill.style.bottom = "0";
            cont._timerFill = timerFill;
            var jarWrap = el("div", "purble__pairs-jar-wrapper", cont);
            var jarItems = el("div", "purble__pairs-jar-items", jarWrap);
            for (var j = 0; j < 16; j++) {
                var ji = el("div", "purble__pairs-jar-item", jarItems);
                bg(ji, "purblepairs-jar-items.3b79f78e.webp");
                ji.style.visibility = "hidden";
            }
            var jarFg = el("div", "purble__pairs-jar-foreground", cont);
            jarFg.style.backgroundImage = `url("${IMG}purblepairs-jar-foreground.d5d91d39.webp")`;
            jarFg.style.backgroundSize = "contain";
            jarFg.style.backgroundRepeat = "no-repeat";
            jarFg.style.backgroundPosition = "center";
            var tokens = el("div", "purble__pairs-tokens", cont);
            for (var t = 0; t < 3; t++) {
                var tok = el("div", "purble__pairs-token", tokens);
                bg(tok, "purblepairs-sneak-peek-token.ddd90074.webp");
                tok.setAttribute("role", "button");
                tok.tabIndex = 0;
                tok.title = "Espiar";
                tok.addEventListener("click", pairsPeek);
                tok.addEventListener("mouseenter", () =>
                    pairsTip("sneakPeek", 2500),
                );
            }
            exitToHub(cont, "2%", "1%");
            var prof = el("img", "absolute", cont);
            prof.src = `${IMG}purble-professor.4acb17b2.webp`;
            prof.alt = "";
            prof.draggable = false;
            prof.style.right = "2%";
            prof.style.bottom = "18%";
            prof.style.width = "13%";
            prof.style.zIndex = "15";
            prof.style.pointerEvents = "none";
            var wrap0 = el("div", "", cont);
            wrap0.className = "purble__pairs-wrapper";
            wrap0.style.position = "absolute";
            wrap0.style.top = "0";
            wrap0.style.left = "33%";
            wrap0.style.height = "100%";
            wrap0.style.aspectRatio = "1 / 1";
            wrap0.style.transform = "none";
            wrap0.style.display = "grid";
            cont._wrap = wrap0;
            helpBalloon(cont, "pairs");
        }
        var backType =
            PAIRS_STAGE_ITEMS[pairs.currentStage % PAIRS_STAGE_ITEMS.length];
        cont.querySelectorAll(".purble__pairs-stage").forEach((b, i) => {
            b.classList.toggle("is-beaten", i < pairs.currentStage);
        });
        cont._wrap.className = "purble__pairs-wrapper";
        var wrap = cont._wrap;
        wrap.style.position = "absolute";
        wrap.style.top = "0";
        wrap.style.left = "33%";
        wrap.style.height = "100%";
        wrap.style.aspectRatio = "1 / 1";
        wrap.style.transform = "none";
        wrap.style.display = "grid";
        wrap.style.gridTemplateColumns = `repeat(${pairs.cols}, 1fr)`;
        wrap.style.gridTemplateRows = `repeat(${pairs.rows}, 1fr)`;
        wrap.innerHTML = "";
        pairs.deck.forEach((card, idx) => {
            var w = el("div", "relative purble__pairs-card-wrapper", wrap);
            if (entrance) {
                w.classList.add("is-startup");
                w.style.animationDelay = `${Math.random().toFixed(2)}s`;
            }
            var gone = card.value === -1;
            if (gone) w.style.visibility = "hidden";
            var front = el(
                "div",
                "z-1 absolute bg-contain w-full h-full purble__pairs-card is-front",
                w,
            );
            front.style.backgroundImage = `url("${IMG + CARD_BACKS[backType]}")`;
            var back = el(
                "div",
                "absolute bg-contain w-full h-full purble__pairs-card is-back",
                w,
            );
            back.style.backgroundImage = `url("${IMG + pairsFaceFile(card.value)}")`;
            var bonus = el(
                "div",
                "absolute bg-contain bg-no-repeat bg-center purble__pairs-bonus-indicator",
                w,
            );
            bonus.style.backgroundImage = `url("${IMG}purblepairs-bonus-indicator.593d207d.webp")`;
            bonus.style.top = "0";
            bonus.style.right = "0";
            bonus.style.visibility =
                pairs.bonusPosition === idx && !gone ? "visible" : "hidden";
            w.addEventListener("click", () => onPairFlip(idx));
        });
        paintJar();
        paintPairsTokens();
        paintTimer();
    }

    function pairsTip(id, ms) {
        if (!pairs || pairs.tipsShown[id]) return;
        pairs.tipsShown[id] = true;
        var cont = stage.querySelector(".purble__pairs-container");
        if (!cont) return;
        var old = cont.querySelector(".pb-tip");
        if (old) old.remove();
        var box = el("div", "pb-help pb-tip", cont);
        var head = el("div", "pb-help-head", box);
        var title = el("b", "", head);
        title.textContent = "Purble Pairs";
        var x = el("button", "", head);
        x.type = "button";
        x.textContent = "×";
        x.setAttribute("aria-label", "Fechar dica");
        x.addEventListener("click", () => box.remove());
        var text = el("p", "pb-help-text", box);
        text.textContent = PAIRS_TIPS[id] || id;
        setTimeout(() => {
            if (box.parentNode) box.remove();
        }, ms || 5000);
    }

    function paintJar() {
        if (!pairs) return;
        var items = stage.querySelectorAll(".purble__pairs-jar-item");
        var pts =
            PAIRS_JAR[
                PAIRS_STAGE_ITEMS[pairs.currentStage % PAIRS_STAGE_ITEMS.length]
            ] || [];
        var shown = Math.min(
            pts.length - 1,
            Math.round((pairs.matched / pairs.deck.length) * (pts.length - 1)),
        );
        items.forEach((it, i) => {
            if (i < pts.length && i <= shown && pairs.matched > 0) {
                it.style.visibility = "";
                it.style.left = `${(pts[i][0] / 150) * 100}%`;
                it.style.top = `${pts[i][1]}%`;
            } else {
                it.style.visibility = "hidden";
            }
        });
    }

    function paintPairsTokens() {
        if (!pairs) return;
        stage.querySelectorAll(".purble__pairs-token").forEach((tok, i) => {
            tok.style.visibility = pairs.tokenCount > i ? "" : "hidden";
        });
    }

    function paintTimer() {
        if (!pairs) return;
        var cont = stage.querySelector(".purble__pairs-container");
        var fill = cont?._timerFill;
        if (!fill) return;
        if (!pairs.timed) {
            fill.style.height = "100%";
            return;
        }
        var norm =
            6 + (Math.max(0, pairs.countdown) / pairs.countdownMax) * (95 - 6);
        fill.style.height = `${Math.round(norm)}%`;
    }

    function paintBonus() {
        if (!pairs) return;
        stage
            .querySelectorAll(".purble__pairs-card-wrapper")
            .forEach((w, idx) => {
                var bonus = w.querySelector(".purble__pairs-bonus-indicator");
                if (!bonus) return;
                var gone = pairs.deck[idx].value === -1;
                bonus.style.visibility =
                    pairs.bonusPosition === idx && !gone ? "visible" : "hidden";
            });
    }

    function pairsUnflippedCount() {
        return pairs.deck.filter((c) => c.value !== -1).length;
    }

    function schedulePairsBonus() {
        stopPairsBonus();
        if (!pairs || pairs.over) return;
        if (pairsUnflippedCount() / pairs.deck.length <= 0.25) {
            pairs.bonusPosition = -1;
            paintBonus();
            return;
        }
        var alive = pairs.deck
            .map((c, i) => (c.value !== -1 ? i : -1))
            .filter((i) => i >= 0);
        if (!alive.length) {
            pairs.bonusPosition = -1;
            paintBonus();
            return;
        }
        pairs.bonusPosition = alive[Math.floor(Math.random() * alive.length)];
        paintBonus();
        pairs.bonusTimer = setTimeout(() => {
            if (!pairs) return;
            pairs.bonusPosition = -1;
            paintBonus();
            if (
                pairsUnflippedCount() / pairs.deck.length > 0.25 &&
                !pairs.over
            ) {
                pairs.bonusTimer = setTimeout(
                    schedulePairsBonus,
                    PAIRS_BONUS_HIDE_MS,
                );
            }
        }, PAIRS_BONUS_SHOW_MS);
    }

    function pairsTimeBonus() {
        if (pairs.diffName === "beginner") return 0;
        for (var i = 0; i < PAIRS_TIME_BONUS.length; i++) {
            var b = PAIRS_TIME_BONUS[i];
            if (
                (pairs.countdown >= b.min && pairs.countdown < b.max) ||
                pairs.countdown > b.max
            ) {
                return b[pairs.diffName];
            }
        }
        return 0;
    }

    function pairsFlipBonus() {
        var ratio =
            pairs.flipCount / (pairs.rows * pairs.cols * pairs.stageCount);
        for (var i = 0; i < PAIRS_FLIP_BONUS.length; i++) {
            if (ratio <= PAIRS_FLIP_BONUS[i].ratio)
                return PAIRS_FLIP_BONUS[i][pairs.diffName];
        }
        return 0;
    }

    function pairsRank(total) {
        var table =
            pairs.diffName === "beginner"
                ? PAIRS_RANK.beginner
                : PAIRS_RANK[pairs.diffName][pairs.timed ? "timed" : "untimed"];
        for (var i = 0; i < table.length; i++) {
            if (total >= table[i].min && total < table[i].max)
                return table[i].rank;
        }
        return "";
    }

    function pairsClearBoard() {
        return pairs.deck.every((c) => c.value === -1);
    }

    function pairsNextStage() {
        pairs.currentStage += 1;
        if (pairs.currentStage >= pairs.stageCount) {
            pairsFinish(true);
            return;
        }
        pairs.deck = pairsGenBoard(pairs.diffName, pairs.rows, pairs.cols);
        pairs.previousCard = -1;
        pairs.bonusPosition = Math.floor(
            Math.random() * (pairs.rows * pairs.cols),
        );
        pairs.countdown = pairs.timed ? pairs.countdownMax : -1;
        play(PAIRS_SND.BoardCleared);
        renderPairsBoard(false);
        updatePairsStatus();
        schedulePairsBonus();
    }

    function pairsFinish(won) {
        pairs.over = true;
        pairs.won = won;
        stopPairsClock();
        stopPairsBonus();
        var timeBonus = won ? pairsTimeBonus() : 0;
        var flipBonus = won ? pairsFlipBonus() : 0;
        var final = won ? pairs.score + timeBonus + flipBonus : 0;
        var rank = pairsRank(won ? final : pairs.score);
        addScore("pairs", final);
        if (won) {
            play(PAIRS_SND.Win);
            setStatus(
                `Venceu! ${final} pts (${rank})`,
                `Bônus tempo +${timeBonus} viradas +${flipBonus}`,
            );
        } else {
            play(PAIRS_SND.Lose);
            pairsTip("lose", 6000);
            setStatus(
                `Tempo esgotado. ${pairs.score} pts`,
                `Peças: ${pairs.matched}/${pairs.deck.length}`,
            );
        }
    }

    function updatePairsStatus() {
        if (!pairs) return;
        var left = pairs.timed
            ? `Pontuação: ${pairs.score}   Tempo: ${fmtTime(pairs.countdown)}`
            : `Pontuação: ${pairs.score}   Peças: ${pairs.matched}/${pairs.deck.length}`;
        setStatus(left, `Fase ${pairs.currentStage + 1}/${pairs.stageCount}`);
    }

    function pairSetFlipped(idx, on) {
        var wrap = stage.querySelectorAll(".purble__pairs-card-wrapper")[idx];
        if (wrap) wrap.classList.toggle("is-flipped", on);
    }

    function pairsMatchTile(value, exclude) {
        for (var i = 0; i < pairs.deck.length; i++) {
            if (!exclude.includes(i) && pairs.deck[i].value === value) return i;
        }
        return -1;
    }

    function pairsCakeTiles() {
        var vals = [0, 12, 13, 20, 22, 25, 26, 27];
        var present = pairs.deck.filter((c) => vals.includes(c.value));
        if (!present.length) return [];
        var pick = present[Math.floor(Math.random() * present.length)].value;
        var out = [];
        pairs.deck.forEach((c, i) => {
            if (c.value === pick) out.push(i);
        });
        return out;
    }

    function onPairFlip(idx) {
        if (!pairs || pairs.lock || pairs.over) return;
        var card = pairs.deck[idx];
        if (!card || card.value === -1) return;
        var wraps = stage.querySelectorAll(".purble__pairs-card-wrapper");
        var w = wraps[idx];
        if (!w || w.classList.contains("is-flipped")) return;
        if (pairs.timed && !pairs.clock) {
            pairs.clock = setInterval(() => {
                if (!pairs || pairs.over) return;
                pairs.countdown = Math.max(0, pairs.countdown - 1);
                paintTimer();
                if (pairs.countdown === 0) {
                    pairsFinish(false);
                    return;
                }
                updatePairsStatus();
            }, 1000);
        }
        play(PAIRS_SND.Flip);
        pairSetFlipped(idx, true);
        if (pairsUnflippedCount() === 1) {
            pairs.previousCard = -1;
            pairs.lock = true;
            setTimeout(() => {
                if (!pairs) return;
                pairs.deck[idx].value = -1;
                pairs.matched += 1;
                var wrap = stage.querySelectorAll(
                    ".purble__pairs-card-wrapper",
                )[idx];
                if (wrap) wrap.style.visibility = "hidden";
                play(PAIRS_SND.Match);
                paintJar();
                pairs.lock = false;
                if (pairsClearBoard()) {
                    play(PAIRS_SND.BoardCleared);
                    setTimeout(() => pairsNextStage(), 900);
                    return;
                }
                updatePairsStatus();
            }, 450);
            updatePairsStatus();
            return;
        }
        if (pairs.previousCard < 0) {
            pairs.previousCard = idx;
            return;
        }
        var a = pairs.previousCard;
        pairs.previousCard = -1;
        if (a === idx) {
            pairSetFlipped(idx, false);
            updatePairsStatus();
            return;
        }
        var va = pairs.deck[a].value;
        var vb = card.value;
        pairs.flipCount += 1;
        if (va === "joker" || vb === "joker") {
            resolvePairMatch(a, idx, "matchjoker");
        } else if (va === vb) {
            pairs.score += PAIRS_MATCH_POINT;
            if (
                pairs.bonusPosition >= 0 &&
                (a === pairs.bonusPosition || idx === pairs.bonusPosition)
            ) {
                pairs.score += PAIRS_BONUS_POINT;
            }
            if (vb === "timer") resolvePairMatch(a, idx, "matchtimer");
            else if (vb === "chef") resolvePairMatch(a, idx, "matchchef");
            else if (vb === "mixer") resolvePairMatch(a, idx, "matchmixer");
            else resolvePairMatch(a, idx, "match");
        } else {
            resolvePairNoMatch(a, idx);
        }
        updatePairsStatus();
    }

    function resolvePairMatch(a, b, kind) {
        pairs.lock = true;
        var extra = -1;
        if (kind === "matchjoker") {
            var va = pairs.deck[a].value;
            var vb = pairs.deck[b].value;
            if (va !== vb) {
                extra = pairsMatchTile(va !== "joker" ? va : vb, [a, b]);
            }
        }
        var third = [];
        if (kind === "matchchef") {
            third = pairsCakeTiles().filter((i) => i !== a && i !== b);
        }
        setTimeout(() => {
            if (!pairs) return;
            var hitBonus =
                kind !== "match" && kind !== "matchjoker"
                    ? false
                    : pairs.bonusPosition === a || pairs.bonusPosition === b;
            if (
                kind === "matchjoker" &&
                pairs.deck[a].value !== pairs.deck[b].value &&
                extra < 0
            ) {
                resolvePairNoMatch(a, b);
                return;
            }
            [a, b].concat(extra >= 0 ? [extra] : [], third).forEach((i) => {
                pairs.deck[i].value = -1;
                pairs.matched += 1;
                var wrap = stage.querySelectorAll(
                    ".purble__pairs-card-wrapper",
                )[i];
                if (wrap) wrap.style.visibility = "hidden";
            });
            if (kind === "matchjoker") {
                play(PAIRS_SND.Joker);
                pairsTip("jokerFlip", 4000);
            } else play(PAIRS_SND.Match);
            if (kind === "matchchef") {
                play(PAIRS_SND.Chef);
                pairsTip("chefFlip", 4000);
            }
            if (kind === "matchtimer") {
                pairs.countdown = Math.max(0, pairs.countdown + 50);
                paintTimer();
                play(PAIRS_SND.Timer);
                pairsTip("clockFlip", 4000);
            }
            if (kind === "matchmixer") {
                var vals = pairsShuffle(
                    pairs.deck
                        .filter((c) => c.value !== -1)
                        .map((c) => c.value),
                );
                pairs.deck.forEach((c) => {
                    if (c.value !== -1) c.value = vals.pop();
                });
                pairs.previousCard = -1;
                renderPairsBoard(false);
                play(PAIRS_SND.Mixer);
                pairsTip("mixerFlip", 4000);
            }
            if (hitBonus) {
                pairs.tokenCount = Math.min(
                    pairs.tokenCount + 1,
                    PAIRS_MAX_TOKENS,
                );
                pairs.bonusPosition = -1;
                paintPairsTokens();
                play(PAIRS_SND.SneakPeekGet);
            }
            pairsTip(pairs.timed ? "flipMatchTimed" : "flipMatchUntimed", 4000);
            paintJar();
            pairs.lock = false;
            if (pairsClearBoard()) {
                play(PAIRS_SND.BoardCleared);
                setTimeout(() => pairsNextStage(), 900);
                return;
            }
            updatePairsStatus();
        }, 550);
    }

    function resolvePairNoMatch(a, b) {
        pairs.lock = true;
        play(PAIRS_SND.Incorrect);
        setTimeout(() => {
            if (!pairs) return;
            pairSetFlipped(a, false);
            pairSetFlipped(b, false);
            pairs.lock = false;
        }, 750);
    }

    function pairsPeek() {
        if (!pairs || pairs.over || pairs.lock) return;
        if (pairs.tokenCount <= 0) {
            pairsTip("emptySneak", 3000);
            return;
        }
        pairs.tokenCount -= 1;
        paintPairsTokens();
        pairs.lock = true;
        var wraps = stage.querySelectorAll(".purble__pairs-card-wrapper");
        wraps.forEach((w, i) => {
            if (pairs.deck[i].value !== -1 && i !== pairs.previousCard)
                w.classList.add("is-flipped");
        });
        play(PAIRS_SND.SneakPeek);
        setTimeout(() => {
            if (!pairs) return;
            wraps.forEach((w, i) => {
                if (pairs.deck[i].value !== -1 && i !== pairs.previousCard) {
                    w.classList.remove("is-flipped");
                }
            });
            pairs.lock = false;
        }, 2500);
    }

    var shop = null;

    var SHOP_SCORE_EXACT = 10;
    var SHOP_SCORE_PARTIAL = 5;
    var SHOP_LOW_BONUS = [
        { max: 1, beginner: 2000, intermediate: 2500, advanced: 3000 },
        { max: 2, beginner: 1200, intermediate: 1500, advanced: 1800 },
        { max: 3, beginner: 700, intermediate: 900, advanced: 1100 },
        { max: 4, beginner: 500, intermediate: 650, advanced: 800 },
        { max: 5, beginner: 400, intermediate: 500, advanced: 600 },
    ];
    var SHOP_RANK = {
        beginner: [
            { min: 0, max: 200, rank: "window-shopper" },
            { min: 200, max: 500, rank: "casual-shopper" },
            { min: 500, max: 900, rank: "smart-shopper" },
            { min: 900, max: 1300, rank: "expert-shopper" },
            { min: 1300, max: Infinity, rank: "master-shopper" },
        ],
        intermediate: [
            { min: 0, max: 300, rank: "window-shopper" },
            { min: 300, max: 700, rank: "casual-shopper" },
            { min: 700, max: 1200, rank: "smart-shopper" },
            { min: 1200, max: 1800, rank: "expert-shopper" },
            { min: 1800, max: Infinity, rank: "master-shopper" },
        ],
        advanced: [
            { min: 0, max: 400, rank: "window-shopper" },
            { min: 400, max: 900, rank: "casual-shopper" },
            { min: 900, max: 1500, rank: "smart-shopper" },
            { min: 1500, max: 2200, rank: "expert-shopper" },
            { min: 2200, max: Infinity, rank: "master-shopper" },
        ],
    };
    var SHOP_TIPS = {
        missingHair: "Escolhe o cabelo do Purble.",
        missingEyes: "Escolhe os olhos do Purble.",
        missingNose: "Escolhe o nariz do Purble.",
        missingMouth: "Escolhe a boca do Purble.",
        missingAccessory: "Escolhe a roupa do Purble.",
        alreadyMadeGuess: "Já tentaste essa combinação.",
        alreadySelected: "Já está vestido com isso.",
        win: "Acertou o Purble!",
        lose: "Acabaram as tentativas.",
    };

    function shopSoundFile(part, color) {
        var base = color.replace("-alt", "");
        var variant = color.endsWith("-alt") ? "2" : "1";
        var names = {
            eyes: [`${base}eyes${variant}`, `${base}eyes${variant}`],
            nose: [`${base}nose${variant}`],
            mouth: [`${base}mouth${variant}`],
            top: [`${base}hair${variant}`],
            clothes: [`${base}outfit${variant}`],
        };
        return `${(names[part] || names.eyes)[0]}.mp3`;
    }

    function startShop(diffIdx) {
        var names = ["beginner", "intermediate", "advanced"];
        var diffName = names[diffIdx] || "beginner";
        stage.innerHTML = "";
        var baseColors = ["red", "purple", "yellow"];
        if (diffName !== "beginner") baseColors.push("blue");
        if (diffName === "advanced") baseColors.push("green");
        var alt = () => (Math.random() < 0.5 ? "-alt" : "");
        var mkShelf = () =>
            baseColors.map((c) => ({ color: c + alt(), state: null }));
        var shelf = {
            top: diffName !== "beginner" ? mkShelf() : [],
            eyes: mkShelf(),
            nose: mkShelf(),
            mouth: mkShelf(),
            clothes: diffName === "advanced" ? mkShelf() : [],
        };
        var parts = [
            ...(diffName !== "beginner" ? ["top"] : []),
            "eyes",
            "nose",
            "mouth",
            ...(diffName === "advanced" ? ["clothes"] : []),
        ];
        var pickColor = (list) =>
            list[Math.floor(Math.random() * list.length)].color;
        var target = {
            type: ["a", "b", "c", "d", "e", "f"][Math.floor(Math.random() * 6)],
            top: shelf.top.length ? pickColor(shelf.top) : null,
            eyes: pickColor(shelf.eyes),
            nose: pickColor(shelf.nose),
            mouth: pickColor(shelf.mouth),
            clothes: shelf.clothes.length ? pickColor(shelf.clothes) : null,
        };
        shop = {
            diffName,
            parts,
            shelf,
            target,
            dressed: {
                type: target.type,
                top: null,
                eyes: null,
                nose: null,
                mouth: null,
                clothes: null,
            },
            history: [],
            score: 100,
            hints: 0,
            over: false,
            won: false,
            exact: 0,
            partial: 0,
        };
        var root = el("div", "purbleshop", stage);
        var cont = el(
            "div",
            "relative bg-contain bg-center h-full overflow-hidden purbleshop__container",
            root,
        );
        bg(cont, "purbleshop-background.6e27be64.webp");
        var shelves = el("div", "purbleshop__shelves", cont);
        var shelvesWrap = el(
            "div",
            "flex flex-col justify-between purbleshop__shelves-wrapper",
            shelves,
        );
        var tags = el(
            "div",
            "flex justify-between pointer-events-none purbleshop__shelf-tags",
            shelvesWrap,
        );
        baseColors.slice(0, 3).forEach((c) => {
            var tag = el(
                "div",
                `purbleshop__shelf-tag is-${c} is-beginner`,
                tags,
            );
            bg(tag, "purbleshop-coloredtags.9359af69.webp");
        });
        var dressFire = (cat, idx) => {
            if (!shop || shop.over) return;
            var entry = shop.shelf[cat][idx];
            if (!entry) return;
            if (
                shop.diffName === "beginner" &&
                ["eyes", "nose", "mouth"].includes(cat) &&
                entry.state !== null
            ) {
                shopTip(entry.state ? "locked-certo" : "locked-errado", cat);
                play(
                    entry.state
                        ? "correct.ee6e24bd.mp3"
                        : "tileflip_incorrect.33a53a9c.mp3",
                );
                return;
            }
            if (shop.dressed[cat] === entry.color) {
                shopTip("alreadySelected", null);
                play("purble_button.d7e70157.mp3");
                return;
            }
            shop.dressed[cat] = entry.color;
            play(shopSoundFile(cat, entry.color));
            shopPaint();
        };
        parts.forEach((cat) => {
            var sw = el(
                "div",
                "relative flex purbleshop__shelf-wrapper",
                shelvesWrap,
            );
            var shelfBg = el(
                "div",
                "bottom-0 z-0 absolute purbleshop__shelf",
                sw,
            );
            bg(shelfBg, "purbleshop-shelves.0fc6c87b.webp");
            var iw = el(
                "div",
                "z-1 flex justify-between w-full h-full purbleshop__item-wrapper",
                sw,
            );
            shop.shelf[cat].forEach((entry, idx) => {
                var item = el(
                    "div",
                    "relative flex flex-col items-center purbleshop__item",
                    iw,
                );
                var icon = el(
                    "div",
                    `top-0 center-absolute-x w-full h-full purbleshop__item-icon is-${entry.color}`,
                    item,
                );
                bg(icon, SHOP_ICON_SHEETS[cat]);
                item.setAttribute("role", "button");
                item.tabIndex = 0;
                item.title = `${cat} ${entry.color}`;
                item.addEventListener("click", () => dressFire(cat, idx));
                item.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        dressFire(cat, idx);
                    }
                });
            });
        });
        var histWrap = el("div", "flex purbleshop__history-wrapper", cont);
        var btnL = el(
            "div",
            "is-left purbleshop__history-button disabled",
            histWrap,
        );
        bg(btnL, "purbleshop-arrowbuttons.904017a4.webp");
        var hist = el("div", "flex flex-1 purbleshop__history", histWrap);
        hist.style.overflowX = "auto";
        var histScroll = (dir) => {
            hist.scrollBy({
                left: dir * hist.clientWidth * 0.5 || 0,
                behavior: "smooth",
            });
        };
        btnL.setAttribute("role", "button");
        btnL.tabIndex = 0;
        btnL.setAttribute("aria-label", "Rolar histórico para trás");
        btnL.addEventListener("click", () => histScroll(-1));
        for (var h = 0; h < 6; h++) {
            var hi = el(
                "div",
                "relative w-1/6 h-full purbleshop__history-item",
                hist,
            );
            var th = el("div", "purbleshop__history-thermometer", hi);
            bg(th, "purbleshop-thermometer.f2a379c6.webp");
            th.style.backgroundPosition = "0% 0%";
            el(
                "div",
                "top-0 absolute flex-1 w-full h-full purbleshop__history-content",
                hi,
            );
        }
        var btnR = el(
            "div",
            "is-right purbleshop__history-button disabled",
            histWrap,
        );
        bg(btnR, "purbleshop-arrowbuttons.904017a4.webp");
        btnR.setAttribute("role", "button");
        btnR.tabIndex = 0;
        btnR.setAttribute("aria-label", "Rolar histórico para frente");
        btnR.addEventListener("click", () => histScroll(1));
        var curtain = el(
            "div",
            "absolute purbleshop__curtain is-closing",
            cont,
        );
        bg(curtain, "purbleshop-curtain.0ec5f98e.webp");
        setTimeout(() => curtain.classList.remove("is-closing"), 700);
        play("purbles_curtain_intro_open.19d15579.mp3");
        var purble = el("div", "purbleshop__purble is-animated", cont);
        var clothes = el("div", "purbleshop__purble-clothes is-type-f", purble);
        bg(clothes, "purbleshop-clothes.4deb94bd.webp");
        var head = el("div", "purbleshop__purble-head is-type-f", purble);
        bg(head, "purbleshop-heads.4196f730.webp");
        var overlays = el("div", "absolute", purble);
        overlays.style.inset = "0";
        overlays.style.pointerEvents = "none";
        var check = el("button", "absolute purbleshop__button", cont);
        bg(check, "purbleshop-greenbutton.3359417c.webp");
        check.setAttribute("aria-label", "Conferir");
        check.addEventListener("click", () => {
            if (!shop || shop.over) return;
            bg(check, "purbleshop-greenbutton-animated.6183fb62.webp");
            setTimeout(() => {
                if (document.body.contains(check))
                    bg(check, "purbleshop-greenbutton.3359417c.webp");
            }, 500);
            shopCheck();
        });
        exitToHub(cont, "5%", "5%");
        cont._overlays = overlays;
        cont._clothes = clothes;
        cont._head = head;
        helpBalloon(cont, "shop");
        shopPaint();
        updateShopStatus();
    }

    function shopTip(id, cat) {
        if (!shop) return;
        var cont = stage.querySelector(".purbleshop__container");
        if (!cont) return;
        var old = cont.querySelector(".pb-tip");
        if (old) old.remove();
        var messages = {
            "missing-hair": SHOP_TIPS.missingHair,
            "missing-eyes": SHOP_TIPS.missingEyes,
            "missing-nose": SHOP_TIPS.missingNose,
            "missing-mouth": SHOP_TIPS.missingMouth,
            "missing-accessory": SHOP_TIPS.missingAccessory,
            alreadyMadeGuess: SHOP_TIPS.alreadyMadeGuess,
            alreadySelected: SHOP_TIPS.alreadySelected,
            "locked-certo": `Isso está certo para ${cat || ""}.`,
            "locked-errado": `Isso está errado para ${cat || ""}.`,
        };
        var box = el("div", "pb-help pb-tip", cont);
        var head = el("div", "pb-help-head", box);
        var title = el("b", "", head);
        title.textContent = "Purble Shop";
        var x = el("button", "", head);
        x.type = "button";
        x.textContent = "×";
        x.setAttribute("aria-label", "Fechar dica");
        x.addEventListener("click", () => box.remove());
        var text = el("p", "pb-help-text", box);
        text.textContent = messages[id] || SHOP_TIPS[id] || id;
        setTimeout(() => {
            if (box.parentNode) box.remove();
        }, 5000);
    }

    function shopPaint() {
        if (!shop) return;
        var cont = stage.querySelector(".purbleshop__container");
        if (!cont) return;
        var ov = cont._overlays;
        ov.innerHTML = "";
        var order = ["top", "eyes", "nose", "mouth"];
        var tops = ["-6%", "16%", "34%", "52%"];
        var heights = ["30%", "26%", "24%", "26%"];
        order.forEach((part, i) => {
            var c = shop.dressed[part];
            if (!SHOP_FEATURE_FILES[part]?.[c]) return;
            var img = document.createElement("img");
            img.src = IMG + SHOP_FEATURE_FILES[part][c];
            img.alt = "";
            img.draggable = false;
            img.style.position = "absolute";
            img.style.left = "0";
            img.style.width = "100%";
            img.style.objectFit = "contain";
            img.style.pointerEvents = "none";
            img.style.top = tops[i];
            img.style.height = heights[i];
            ov.appendChild(img);
        });
        if (shop.dressed.clothes) {
            cont._clothes.className = `purbleshop__purble-clothes is-type-f is-${shop.dressed.clothes.replace("-alt", "")}`;
        }
    }

    function shopCompare(guess, target, markShelf) {
        var exact = 0;
        var partial = 0;
        var left = [];
        var want = [];
        shop.parts.forEach((d) => {
            var g = guess[d];
            var t = target[d];
            if (g && t && g === t) {
                exact += 1;
                if (markShelf && shop.diffName === "beginner") {
                    shop.shelf[d].forEach((entry) => {
                        if (entry.color === g) entry.state = true;
                    });
                }
            } else {
                if (g) {
                    left.push(g);
                    if (markShelf && shop.diffName === "beginner") {
                        var idx = shop.shelf[d].findIndex(
                            (entry) => entry.color === g,
                        );
                        if (idx >= 0) shop.shelf[d][idx].state = false;
                    }
                }
                if (t) want.push(t);
            }
        });
        left.forEach((c) => {
            var at = want.indexOf(c);
            if (at !== -1) {
                partial += 1;
                want.splice(at, 1);
            }
        });
        return { exact, partial, matched: exact === shop.parts.length };
    }

    function shopLowBonus() {
        var n = shop.history.length + 1 + shop.hints;
        for (var i = 0; i < SHOP_LOW_BONUS.length; i++) {
            if (n <= SHOP_LOW_BONUS[i].max)
                return SHOP_LOW_BONUS[i][shop.diffName];
        }
        return 0;
    }

    function shopRank(total) {
        var table = SHOP_RANK[shop.diffName];
        for (var i = 0; i < table.length; i++) {
            if (total >= table[i].min && total < table[i].max)
                return table[i].rank;
        }
        return "";
    }

    function updateShopStatus() {
        if (!shop) return;
        setStatus(
            `Pontuação: ${shop.score}`,
            `Tentativas: ${shop.history.length}`,
        );
    }

    function shopCheck() {
        if (!shop || shop.over) return;
        var missing = {
            top: "missing-hair",
            eyes: "missing-eyes",
            nose: "missing-nose",
            mouth: "missing-mouth",
            clothes: "missing-accessory",
        };
        for (var i = 0; i < shop.parts.length; i++) {
            if (!shop.dressed[shop.parts[i]]) {
                shopTip(missing[shop.parts[i]], null);
                play("purbles_generalfailure.a67843e6.mp3");
                return;
            }
        }
        var dupe = shop.history.some((h) =>
            shop.parts.every((p) => h.guess[p] === shop.dressed[p]),
        );
        if (dupe) {
            shopTip("alreadyMadeGuess", null);
            play("purble_button.d7e70157.mp3");
            return;
        }
        var res = shopCompare(shop.dressed, shop.target, true);
        shop.history.push({
            guess: { ...shop.dressed },
            exact: res.exact,
            partial: res.partial,
        });
        shop.score +=
            res.exact * SHOP_SCORE_EXACT + res.partial * SHOP_SCORE_PARTIAL;
        paintShopHistory();
        if (res.matched) {
            shop.over = true;
            shop.won = true;
            var bonus = shopLowBonus();
            var final = shop.score + bonus;
            var rank = shopRank(final);
            addScore("shop", final);
            play("purbles_win.eb9fbde4.mp3");
            setStatus(`Acertou! ${final} pts (${rank})`, `Bônus +${bonus}`);
            return;
        }
        var max =
            shop.diffName === "intermediate"
                ? 7
                : shop.diffName === "advanced"
                  ? 13
                  : 0;
        if (max > 0 && shop.history.length >= max) {
            shop.over = true;
            play("purbles_generalfailure.a67843e6.mp3");
            setStatus(
                "Não foi dessa vez.",
                `Era: ${shop.parts.map((p) => shop.target[p]).join(" · ")}`,
            );
            return;
        }
        play("purble_button.d7e70157.mp3");
        updateShopStatus();
    }

    function paintShopHistory() {
        if (!shop) return;
        var items = stage.querySelectorAll(".purbleshop__history-item");
        items.forEach((slot, i) => {
            var content = slot.querySelector(".purbleshop__history-content");
            var therm = slot.querySelector(".purbleshop__history-thermometer");
            var h =
                shop.history[shop.history.length - items.length + i] ||
                shop.history[i];
            if (!h) {
                content.innerHTML = "";
                if (therm) therm.style.backgroundPosition = "0% 0%";
                return;
            }
            content.innerHTML = "";
            shop.parts.forEach((p) => {
                var ok = h.guess[p] === shop.target[p];
                var mark = el(
                    "div",
                    `purbleshop__item-mark ${ok ? "is-correct" : "is-incorrect"}`,
                    content,
                );
                bg(mark, "purbleshop-marks.f40032f4.webp");
            });
            if (therm) {
                var pct = Math.round((h.exact / shop.parts.length) * 100);
                therm.style.backgroundPosition = `0% ${pct}%`;
            }
        });
    }
    var opened = false;
    var openObs = new MutationObserver(() => {
        if (dialog.open && !opened) {
            opened = true;
            showHub();
        }
        if (!dialog.open) {
            opened = false;
            stopAll();
            pairs = null;
            cakes = null;
            shop = null;
        }
    });
    openObs.observe(dialog, { attributes: true, attributeFilter: ["open"] });
})();
