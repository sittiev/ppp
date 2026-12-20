(() => {
    var AUTO_RELOAD_SECONDS = 12;

    var versionMeta = document.querySelector('meta[name="app-version"]');
    var currentVersion = versionMeta ? versionMeta.content : "";
    var countdownTimer = null;
    var secondsLeft = 0;

    var dialog = document.getElementById("update-dialog");
    var countdownEl = document.getElementById("update-countdown");

    function stopCountdown() {
        clearInterval(countdownTimer);
        countdownTimer = null;
    }

    function reloadPage() {
        stopCountdown();
        window.location.reload();
    }

    function startCountdown() {
        secondsLeft = AUTO_RELOAD_SECONDS;
        countdownEl.textContent = String(secondsLeft);
        stopCountdown();
        countdownTimer = setInterval(() => {
            secondsLeft -= 1;
            if (secondsLeft <= 0) {
                reloadPage();
                return;
            }
            countdownEl.textContent = String(secondsLeft);
        }, 1000);
    }

    function promptUpdate() {
        if (!dialog || dialog.open) return;
        startCountdown();
        window.openWindow(dialog, { modal: true, noStagger: true });
    }

    function checkForUpdate() {
        fetch("/version.json", { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (!data?.version || data.version === currentVersion) {
                    return;
                }
                currentVersion = data.version;
                promptUpdate();
            })
            .catch(() => {});
    }

    function bindDialog() {
        if (!dialog) return;

        var reloadBtn = document.getElementById("update-reload");
        if (reloadBtn) reloadBtn.addEventListener("click", reloadPage);

        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
        });
    }

    var uacDialog = document.getElementById("uac-dialog");
    var uacName = document.getElementById("uac-name");
    var uacOrigin = document.getElementById("uac-origin");
    var uacUrl = document.getElementById("uac-url");
    var uacDetails = document.getElementById("uac-details");
    var uacToggle = document.getElementById("uac-toggle");
    var uacYes = document.getElementById("uac-yes");
    var uacNo = document.getElementById("uac-no");
    var uacClose = document.getElementById("uac-close");
    var uacPending = null;
    var uacInvoker = null;

    function openExternal(url) {
        window.open(url, "_blank", "noopener");
    }

    function animatedClose(dialog) {
        if (!dialog?.open || dialog.classList.contains("is-closing")) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            dialog.close();
            return;
        }
        dialog.classList.add("is-closing");
        setTimeout(() => {
            dialog.classList.remove("is-closing");
            if (dialog.open) dialog.close();
        }, 150);
    }

    var aboutDialog = document.getElementById("about-dialog");
    var aboutClose = document.getElementById("about-dialog-close");
    if (aboutDialog) {
        if (aboutClose)
            aboutClose.addEventListener("click", () =>
                animatedClose(aboutDialog),
            );
        aboutDialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            animatedClose(aboutDialog);
        });
    }

    var uacToggleLabel = uacToggle
        ? uacToggle.querySelector(".uac-toggle-label")
        : null;
    var uacSettings = document.getElementById("uac-settings");
    var uacNote = document.getElementById("uac-note");

    function closeUac() {
        animatedClose(uacDialog);
    }

    function resetUacDetails() {
        if (!uacDetails || !uacToggle) return;
        uacDetails.hidden = true;
        uacToggle.setAttribute("aria-expanded", "false");
        if (uacToggleLabel) uacToggleLabel.textContent = "Mostrar detalhes";
        if (uacNote) uacNote.hidden = true;
    }

    function promptUac(name, url, invoker) {
        uacPending = url;
        uacInvoker = invoker || null;
        if (uacName) uacName.textContent = name;
        try {
            if (uacOrigin) uacOrigin.textContent = new URL(url).host || url;
        } catch {
            if (uacOrigin) uacOrigin.textContent = url;
        }
        if (uacUrl) uacUrl.textContent = url;
        resetUacDetails();
        if (!uacDialog || uacDialog.open) return;
        window.openWindow(uacDialog, { modal: true, noStagger: true });
        if (uacNo) uacNo.focus();
    }

    if (uacDialog) {
        if (uacToggle)
            uacToggle.addEventListener("click", () => {
                var willShow = uacDetails.hidden;
                uacDetails.hidden = !willShow;
                uacToggle.setAttribute("aria-expanded", String(willShow));
                if (uacToggleLabel)
                    uacToggleLabel.textContent = willShow
                        ? "Ocultar detalhes"
                        : "Mostrar detalhes";
            });
        if (uacSettings && uacNote)
            uacSettings.addEventListener("click", () => {
                uacNote.hidden = !uacNote.hidden;
            });
        if (uacYes)
            uacYes.addEventListener("click", () => {
                var url = uacPending;
                uacPending = null;
                closeUac();
                if (url) openExternal(url);
            });
        if (uacNo) uacNo.addEventListener("click", closeUac);
        if (uacClose) uacClose.addEventListener("click", closeUac);
        uacDialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            closeUac();
        });
        uacDialog.addEventListener("close", () => {
            uacPending = null;
            resetUacDetails();
            if (uacInvoker && document.contains(uacInvoker)) {
                uacInvoker.focus();
                uacInvoker = null;
            }
        });
    }

    document.querySelectorAll(".desktop-app[data-open]").forEach((app) => {
        app.addEventListener("click", (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) {
                openExternal(app.dataset.open);
                return;
            }
            event.preventDefault();
            var label = app.querySelector("span");
            promptUac(
                label ? label.textContent.trim() : app.dataset.open,
                app.dataset.open,
                app,
            );
        });
        app.addEventListener("auxclick", (event) => {
            if (event.button === 1) {
                event.preventDefault();
                openExternal(app.dataset.open);
            }
        });
    });

    var cpanelDialog = document.getElementById("cpanel-dialog");
    var cpanelClose = document.getElementById("cpanel-dialog-close");
    var cpanelSearch = document.getElementById("cpanel-search");
    var cpanelGrid = document.getElementById("cpanel-grid");
    var cpanelEmpty = document.getElementById("cpanel-empty");
    var cpanelSelected = null;

    function normalizeText(value) {
        return value
            .normalize("NFD")
            .replace(/\p{Diacritic}/gu, "")
            .toLowerCase();
    }

    function flashElement(element) {
        if (!element) return;
        element.classList.remove("is-flash");
        void element.offsetWidth;
        element.classList.add("is-flash");
        setTimeout(() => element.classList.remove("is-flash"), 1200);
    }

    function revealTarget(element) {
        if (!element) return;
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        flashElement(element);
    }

    var cpanelActions = {
        about: () =>
            window.openWindow(document.getElementById("about-dialog"), {
                modal: true,
                noStagger: true,
            }),
        wmp: () => {
            loadWmpTrack();
            window.openWindow(document.getElementById("wmp-dialog"), {
                modal: true,
                noStagger: true,
            });
        },
        programs: () => revealTarget(document.querySelector(".apps-box")),
        clock: () => revealTarget(document.getElementById("clock")),
        avatar: () => revealTarget(document.querySelector(".avatar-box")),
    };

    function selectCpanelItem(item) {
        cpanelSelected = item;
        cpanelGrid
            .querySelectorAll(".cpanel-item.is-selected")
            .forEach((element) => {
                element.classList.remove("is-selected");
            });
        if (item) item.classList.add("is-selected");
    }

    function runCpanelItem(item) {
        selectCpanelItem(item);
        var action = cpanelActions[item.dataset.action];
        if (!action) return;
        animatedClose(cpanelDialog);
        setTimeout(action, 150);
    }

    if (cpanelDialog && cpanelGrid) {
        if (cpanelClose)
            cpanelClose.addEventListener("click", () =>
                animatedClose(cpanelDialog),
            );
        cpanelDialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            animatedClose(cpanelDialog);
        });
        cpanelDialog.addEventListener("close", () => {
            if (cpanelSearch) cpanelSearch.value = "";
            cpanelGrid.querySelectorAll(".cpanel-item").forEach((item) => {
                item.hidden = false;
            });
            if (cpanelEmpty) cpanelEmpty.hidden = true;
            selectCpanelItem(null);
        });
        cpanelGrid.addEventListener("click", (event) => {
            var item = event.target.closest(".cpanel-item");
            if (item) selectCpanelItem(item);
        });
        cpanelGrid.addEventListener("dblclick", (event) => {
            var item = event.target.closest(".cpanel-item");
            if (item) runCpanelItem(item);
        });
        cpanelGrid.addEventListener("keydown", (event) => {
            if (event.key !== "Enter") return;
            var item = event.target.closest(".cpanel-item");
            if (!item) return;
            event.preventDefault();
            runCpanelItem(item);
        });
        if (cpanelSearch)
            cpanelSearch.addEventListener("input", () => {
                var query = normalizeText(cpanelSearch.value.trim());
                var visible = 0;
                cpanelGrid.querySelectorAll(".cpanel-item").forEach((item) => {
                    var match =
                        query === "" ||
                        normalizeText(item.dataset.name || "").includes(query);
                    item.hidden = !match;
                    if (match) visible += 1;
                });
                if (cpanelEmpty) cpanelEmpty.hidden = visible > 0;
                if (cpanelSelected?.hidden) selectCpanelItem(null);
            });
    }

    var wmpDialog = document.getElementById("wmp-dialog");
    var wmpClose = document.getElementById("wmp-dialog-close");
    var wmpNow = document.getElementById("wmp-now");
    var wmpEmpty = document.getElementById("wmp-empty");
    var wmpArt = document.getElementById("wmp-art");
    var wmpTitle = document.getElementById("wmp-title");
    var wmpArtist = document.getElementById("wmp-artist");
    var wmpAlbum = document.getElementById("wmp-album");
    var wmpProgress = document.getElementById("wmp-progress");
    var wmpToggle = document.getElementById("wmp-toggle");
    var wmpStop = document.getElementById("wmp-stop");
    var wmpMute = document.getElementById("wmp-mute");
    var wmpVolume = document.getElementById("wmp-volume");
    var wmpShuffle = document.getElementById("wmp-shuffle");
    var wmpLoop = document.getElementById("wmp-loop");
    var wmpIconPlay = wmpToggle?.querySelector(".wmp-icon-play");
    var wmpIconPause = wmpToggle?.querySelector(".wmp-icon-pause");
    var wmpAudio = new Audio();
    var wmpTrack = null;
    var wmpFetching = false;

    wmpAudio.preload = "none";
    if (wmpVolume) wmpAudio.volume = Number(wmpVolume.value) / 100;

    function setWmpPlaying(playing) {
        if (wmpIconPlay) wmpIconPlay.hidden = playing;
        if (wmpIconPause) wmpIconPause.hidden = !playing;
        if (wmpToggle)
            wmpToggle.setAttribute(
                "aria-label",
                playing ? "Pausar" : "Reproduzir",
            );
    }

    function resetWmpAudio() {
        wmpAudio.pause();
        wmpAudio.removeAttribute("src");
        wmpAudio.load();
        if (wmpProgress) wmpProgress.value = "0";
        setWmpPlaying(false);
    }

    function renderWmpTrack(track) {
        wmpTrack = track;
        var hasTrack = Boolean(track?.isPlaying && track.title);
        if (wmpNow) wmpNow.hidden = !hasTrack;
        if (wmpEmpty) wmpEmpty.hidden = hasTrack;
        if (!hasTrack) {
            resetWmpAudio();
            if (wmpToggle) wmpToggle.disabled = true;
            if (wmpStop) wmpStop.disabled = true;
            return;
        }
        if (wmpTitle) wmpTitle.textContent = track.title;
        if (wmpArtist) wmpArtist.textContent = track.artist;
        if (wmpAlbum) wmpAlbum.textContent = track.album;
        if (wmpArt) {
            wmpArt.src = track.albumArt || "";
            wmpArt.hidden = !track.albumArt;
        }
        var preview = track.preview || "";
        if (wmpAudio.getAttribute("src") !== preview) {
            wmpAudio.pause();
            if (preview) wmpAudio.src = preview;
            else wmpAudio.removeAttribute("src");
            if (wmpProgress) wmpProgress.value = "0";
            setWmpPlaying(false);
        }
        if (wmpToggle) wmpToggle.disabled = !preview;
        if (wmpStop) wmpStop.disabled = !preview;
        if (wmpProgress) wmpProgress.disabled = !preview;
    }

    async function loadWmpTrack() {
        if (wmpFetching) return;
        wmpFetching = true;
        try {
            var res = await fetch("/api/now-playing", { cache: "no-store" });
            if (!res.ok) return;
            renderWmpTrack(await res.json());
        } catch {
            return;
        } finally {
            wmpFetching = false;
        }
    }

    function toggleWmp() {
        if (!wmpTrack?.preview) return;
        if (wmpAudio.paused) {
            wmpAudio.play().catch(() => setWmpPlaying(false));
            return;
        }
        wmpAudio.pause();
    }

    if (wmpDialog) {
        if (wmpClose)
            wmpClose.addEventListener("click", () => animatedClose(wmpDialog));
        wmpDialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            animatedClose(wmpDialog);
        });
        wmpDialog.addEventListener("close", () => {
            wmpAudio.pause();
            if (wmpProgress) wmpProgress.value = "0";
        });
        document
            .querySelector('[commandfor="wmp-dialog"]')
            ?.addEventListener("click", loadWmpTrack);
        if (wmpToggle) wmpToggle.addEventListener("click", toggleWmp);
        if (wmpStop)
            wmpStop.addEventListener("click", () => {
                wmpAudio.pause();
                wmpAudio.currentTime = 0;
                if (wmpProgress) wmpProgress.value = "0";
            });
        if (wmpMute)
            wmpMute.addEventListener("click", () => {
                wmpAudio.muted = !wmpAudio.muted;
                wmpMute.setAttribute("aria-pressed", String(wmpAudio.muted));
                wmpMute.setAttribute(
                    "aria-label",
                    wmpAudio.muted ? "Ativar som" : "Silenciar",
                );
                wmpMute.classList.toggle("is-active", wmpAudio.muted);
            });
        if (wmpVolume)
            wmpVolume.addEventListener("input", () => {
                wmpAudio.volume = Number(wmpVolume.value) / 100;
                if (wmpAudio.muted && wmpAudio.volume > 0) {
                    wmpAudio.muted = false;
                    wmpMute?.setAttribute("aria-pressed", "false");
                    wmpMute?.classList.remove("is-active");
                }
            });
        if (wmpProgress)
            wmpProgress.addEventListener("input", () => {
                if (!Number.isFinite(wmpAudio.duration)) return;
                wmpAudio.currentTime = Number(wmpProgress.value);
            });
        wmpAudio.addEventListener("play", () => setWmpPlaying(true));
        wmpAudio.addEventListener("pause", () => setWmpPlaying(false));
        wmpAudio.addEventListener("timeupdate", () => {
            if (wmpProgress) wmpProgress.value = String(wmpAudio.currentTime);
        });
        wmpAudio.addEventListener("ended", () => {
            if (wmpLoop?.getAttribute("aria-pressed") === "true") {
                wmpAudio.currentTime = 0;
                wmpAudio.play().catch(() => setWmpPlaying(false));
                return;
            }
            if (wmpProgress) wmpProgress.value = "0";
            setWmpPlaying(false);
        });
        [wmpShuffle, wmpLoop].forEach((button) => {
            button?.addEventListener("click", () => {
                var pressed = button.getAttribute("aria-pressed") === "true";
                button.setAttribute("aria-pressed", String(!pressed));
                button.classList.toggle("is-active", !pressed);
            });
        });
    }

    var gamesDialog = document.getElementById("games-dialog");
    var gamesClose = document.getElementById("games-dialog-close");
    var gamesList = document.getElementById("games-list");
    var gamesSearch = document.getElementById("games-search");
    var gamesEmpty = document.getElementById("games-empty");
    var gamesGroupCount = document.getElementById("games-group-count");
    var gamesOrganize = document.getElementById("games-organize");
    var gamesMenu = document.getElementById("games-menu");
    var gamesRefresh = document.querySelector(".w7-refresh");
    var gamesSelected = null;

    var BOX_STYLE = {
        pc: {
            ratio: 0.667,
            depth: 0.07,
            edge: 0.015,
            rc: 0.02,
            re: 0.16,
            case: "#1b1f27",
            side: "#11141a",
            ink: "#dfe8f3",
            glow: "#8fc3ff",
            band: { bg: "#11141a", fg: "#8fb4d9", label: "PC" },
            tag: { small: "PC", big: "DVD" },
        },
        ps2: {
            ratio: 0.711,
            depth: 0.104,
            edge: 0.03,
            rc: 0.035,
            re: 0.2,
            case: "#0f1d55",
            side: "#0a1440",
            ink: "#ffffff",
            glow: "#8fa6ff",
            band: { bg: "#0f1d55", fg: "#dfe6ff", label: "PS2" },
            tag: { small: "PS2", big: "DVD" },
        },
        ps3: {
            ratio: 0.787,
            depth: 0.1,
            edge: 0.03,
            rc: 0.065,
            re: 0.26,
            case: "#203553",
            side: "#16263f",
            ink: "#ffffff",
            glow: "#7ab4ff",
            band: { bg: "#0c0d10", fg: "#ffffff", label: "PS3" },
            tag: { small: "PS3", big: "BD" },
        },
        x360: {
            ratio: 0.711,
            depth: 0.104,
            edge: 0.018,
            rc: 0.04,
            re: 0.22,
            case: "#1a7f1a",
            side: "#0f5a12",
            ink: "#ffffff",
            glow: "#7ee87e",
            band: { bg: "#107c10", fg: "#ffffff", label: "XBOX 360" },
            tag: { small: "X360", big: "DVD" },
        },
        psp: {
            ratio: 0.589,
            depth: 0.14,
            edge: 0.03,
            rc: 0.055,
            re: 0.24,
            case: "#101014",
            side: "#07070a",
            ink: "#e8e8f0",
            glow: "#cfd6ff",
            band: { bg: "#0a0a0d", fg: "#ffffff", label: "PSP" },
            tag: { small: "PSP", big: "UMD" },
        },
        sw: {
            ratio: 0.612,
            depth: 0.096,
            edge: 0.035,
            rc: 0.06,
            re: 0.28,
            case: "#d8101f",
            side: "#a30a16",
            ink: "#ffffff",
            glow: "#ff6470",
            band: { bg: "#d8101f", fg: "#ffffff", label: "SWITCH" },
            tag: { small: "SW", big: "CART" },
        },
        gc: {
            ratio: 0.712,
            depth: 0.105,
            edge: 0.022,
            rc: 0.03,
            re: 0.2,
            case: "#16161b",
            side: "#0b0b0e",
            ink: "#e8e8f0",
            glow: "#9d8cff",
            band: { bg: "#2c2c35", fg: "#c3c3cf", label: "GCN" },
            tag: { small: "GC", big: "DISC" },
        },
        wii: {
            ratio: 0.711,
            depth: 0.104,
            edge: 0.03,
            rc: 0.04,
            re: 0.22,
            case: "#f2f3f5",
            side: "#d9dbe0",
            ink: "#4a4f58",
            glow: "#9fd0ff",
            band: { bg: "#ffffff", fg: "#8e949e", label: "Wii" },
            tag: { small: "Wii", big: "DVD" },
        },
        gfw: {
            ratio: 0.667,
            depth: 0.07,
            edge: 0.015,
            rc: 0.02,
            re: 0.16,
            case: "#cdd2da",
            side: "#aab0ba",
            ink: "#16202e",
            glow: "#8fc1ee",
            gfw: true,
            band: { bg: "#eef1f6", fg: "#16202e", label: "GFW" },
            tag: { small: "PC", big: "DVD" },
        },
    };

    function coverFace(className, children) {
        var face = document.createElement("span");
        face.className = `face ${className}`;
        children.forEach((child) => {
            if (child) face.appendChild(child);
        });
        return face;
    }

    function coverLayer(className) {
        var layer = document.createElement("span");
        layer.className = className;
        return layer;
    }

    function coverSpine(className, label, titleText) {
        var face = coverFace(className, []);
        var band = document.createElement("span");
        band.className = "spine-band";
        band.textContent = label;
        var title = document.createElement("span");
        title.className = "spine-title";
        title.textContent = titleText;
        face.appendChild(band);
        face.appendChild(title);
        return face;
    }

    var GFW_FLAG_SVG =
        '<svg class="gfw-flag" viewBox="0 0 20 20" aria-hidden="true" focusable="false">' +
        '<path fill="#f25022" d="M0 1.4l8.9 1.2v7.1H0z"/>' +
        '<path fill="#7fba00" d="M10.5 2.8L20 4.2v5.5h-9.5z"/>' +
        '<path fill="#00a4ef" d="M0 10.8h8.9v7.2L0 19.2z"/>' +
        '<path fill="#ffb900" d="M10.5 10.8H20v5.4l-9.5 1.5z"/>' +
        "</svg>";

    function buildGfwBand(className, tag) {
        var mediaTag = tag || { small: "PC", big: "DVD" };
        var band = document.createElement("span");
        band.className = className ? `${className} gfw-band` : "gfw-band";
        band.setAttribute("aria-hidden", "true");

        var brand = coverLayer("gfw-brand");
        var orb = coverLayer("gfw-orb");
        orb.innerHTML = GFW_FLAG_SVG;
        var word = coverLayer("gfw-word");
        var games = document.createElement("span");
        games.className = "gfw-games";
        games.textContent = "Games";
        var forWin = document.createElement("span");
        forWin.className = "gfw-for";
        forWin.innerHTML = "for Windows<sup>&reg;</sup>";
        word.appendChild(games);
        word.appendChild(forWin);
        brand.appendChild(orb);
        brand.appendChild(word);

        var media = coverLayer("gfw-media");
        var pc = document.createElement("span");
        pc.className = "gfw-pc";
        pc.textContent = mediaTag.small;
        var dvd = document.createElement("span");
        dvd.className = "gfw-dvd";
        dvd.textContent = mediaTag.big;
        media.appendChild(pc);
        media.appendChild(dvd);

        band.appendChild(brand);
        band.appendChild(media);
        return band;
    }

    function coverSlug(src) {
        var match = String(src || "").match(/\/covers\/([^/.?]+)\.webp/);
        return match ? match[1] : "";
    }

    function attachRuntimeCover(img, slug, staticUrl) {
        if (!img) return;
        img.addEventListener("error", () => {
            if (img.dataset.staticTried === "1" || !staticUrl) return;
            img.dataset.staticTried = "1";
            img.src = staticUrl;
        });
        img.src = `/api/cover/${encodeURIComponent(slug)}`;
    }

    function attachCoverFallback(img) {
        if (!img) return;
        img.addEventListener("error", () => {
            var staticUrl = img.dataset.staticCover;
            if (!staticUrl) return;
            if (img.getAttribute("src") === staticUrl) return;
            img.src = staticUrl;
        });
    }

    function buildShelfBox(row) {
        var cover = row.querySelector(".game-cover");
        if (!cover || cover.dataset.built === "1") return;
        cover.dataset.built = "1";

        var style = BOX_STYLE[row.dataset.box] || BOX_STYLE.pc;
        var img = cover.querySelector("img");
        if (img) {
            var staticCover = img.getAttribute("src") || "";
            img.dataset.staticCover = staticCover;
            var coverId = coverSlug(staticCover);
            if (coverId) attachRuntimeCover(img, coverId, staticCover);
        }
        var label = row.querySelector(".game-row-text > b");
        var titleText = label ? label.textContent.trim() : "";
        var bh = 204;
        var bw = Math.round(bh * style.ratio);
        var bd = Math.max(8, Math.round(bw * style.depth));

        cover.classList.add("box");
        cover.style.setProperty("--bw", `${bw}px`);
        cover.style.setProperty("--bh", `${bh}px`);
        cover.style.setProperty("--bd", `${bd}px`);
        cover.style.setProperty(
            "--rc",
            `${Math.max(2, bw * style.rc).toFixed(1)}px`,
        );
        cover.style.setProperty(
            "--re",
            `${Math.max(2, bd * style.re).toFixed(1)}px`,
        );
        cover.style.setProperty(
            "--edge",
            `${Math.max(2, bw * style.edge).toFixed(1)}px`,
        );
        cover.style.setProperty("--case", style.case);
        cover.style.setProperty("--case-side", style.side);
        cover.style.setProperty("--spine-ink", style.ink);
        cover.style.setProperty("--glow", style.glow);
        if (style.band) {
            cover.style.setProperty("--band-bg", style.band.bg);
            cover.style.setProperty("--band-fg", style.band.fg);
        }

        var bandLabel = style.band ? style.band.label : "PC";
        while (cover.firstChild) cover.removeChild(cover.firstChild);

        var front = coverFace("f-front", [img, coverLayer("glare")]);
        front.appendChild(coverLayer("dim"));
        front.appendChild(coverLayer("sheen"));
        if (style.gfw) front.appendChild(buildGfwBand(undefined, style.tag));
        cover.appendChild(front);
        cover.appendChild(coverFace("f-back", []));
        cover.appendChild(coverSpine("f-left", bandLabel, titleText));
        cover.appendChild(coverSpine("f-right", bandLabel, titleText));
    }

    var gamesInspect = document.getElementById("games-inspect");
    var ispStage = document.getElementById("isp-stage");
    var ispRot = document.getElementById("isp-rot");
    var ispFront = document.getElementById("isp-front");
    var ispManual = document.getElementById("isp-manual");
    var ispBackImg = document.getElementById("isp-back-img");
    var ispSpineImg = document.getElementById("isp-spine");
    var ispSpineText = document.getElementById("isp-spine-text");
    var ispDiscTop = document.getElementById("isp-disc-top");
    var ispTitle = document.getElementById("isp-title");
    var ispOrigin = document.getElementById("isp-origin");
    var ispStep = document.getElementById("isp-step");
    var ispAdvanceBtn = document.getElementById("isp-advance");
    var ispPlayBtn = document.getElementById("isp-play");
    var ispVideo = document.getElementById("isp-video");
    var ispVideoFrame = document.getElementById("isp-video-frame");
    var ispBackBtn = document.getElementById("isp-back");
    var ispReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    );
    var ISP_CW = 300;
    var ISP_SPINES = {
        "counter-strike-source": true,
        diablo: true,
        "gta-vice-city": true,
        "half-life": true,
        "pes-6": true,
        "skate-3": true,
    };
    var ISP_DISCS = {
        "cod-black-ops": true,
        "counter-strike-source": true,
        diablo: true,
        "gta-vice-city": true,
        "half-life": true,
        "pes-6": true,
        "simpsons-hit-and-run": true,
        "skate-3": true,
    };
    var ispState = 0;
    var ispRow = null;
    var games3dLoading = null;

    function loadGames3D() {
        if (window.Games3D) return Promise.resolve(true);
        if (games3dLoading) return games3dLoading;
        games3dLoading = new Promise((resolve) => {
            var three = document.createElement("script");
            three.src = "assets/vendor/three.bundle.js";
            three.onload = () => {
                var module = document.createElement("script");
                module.src = "assets/games3d.js";
                module.onload = () => {
                    resolve(Boolean(window.Games3D));
                };
                module.onerror = () => {
                    resolve(false);
                };
                document.head.appendChild(module);
            };
            three.onerror = () => {
                resolve(false);
            };
            document.head.appendChild(three);
        });
        return games3dLoading;
    }
    var isp = {
        rx: 0,
        ry: 0,
        tx: 0,
        ty: 0,
        zoom: 1,
        tz: 1,
        sy0: 0,
        raf: 0,
        lt: 0,
        lastInput: 0,
        dragging: false,
        moved: false,
        lastX: 0,
        lastY: 0,
    };

    function gameRows() {
        return Array.from(gamesList.querySelectorAll(".game-row"));
    }

    function visibleGameRows() {
        return gameRows().filter((row) => !row.hidden);
    }

    function updateGamesCount() {
        var count = visibleGameRows().length;
        if (gamesGroupCount) gamesGroupCount.textContent = String(count);
        if (gamesEmpty) gamesEmpty.hidden = count > 0;
    }

    function selectGame(row) {
        gamesSelected = row;
        gameRows().forEach((element) => {
            element.classList.toggle("is-selected", element === row);
        });
    }

    function openGame(row) {
        if (!row) return;
        var label = row.querySelector(".game-row-text > b");
        promptUac(label ? label.textContent.trim() : "", row.dataset.url, row);
    }

    function closeGamesMenu() {
        if (!gamesMenu) return;
        gamesMenu.hidden = true;
        gamesOrganize?.setAttribute("aria-expanded", "false");
    }

    function ispEase(rate, dt) {
        return 1 - (1 - rate) ** (dt / 16.667);
    }

    function ispLoop(now) {
        var dt = now - (isp.lt || now - 16.667);
        isp.lt = now;
        var idle = now - isp.lastInput > 2600;
        var ty =
            idle && ispState !== 2 ? isp.ty + Math.sin(now / 1700) * 9 : isp.ty;
        var tx = idle ? isp.tx + Math.sin(now / 2300) * 3 : isp.tx;

        if (ispReducedMotion.matches) {
            isp.ry = ty;
            isp.rx = tx;
            isp.zoom = isp.tz;
        } else {
            var big = Math.abs(ty - isp.ry) > 60;
            var k = ispEase(big ? 0.09 : 0.16, dt);
            var k2 = ispEase(0.1, dt);
            isp.ry += (ty - isp.ry) * k;
            isp.rx += (tx - isp.rx) * k;
            isp.zoom += (isp.tz - isp.zoom) * k2;
        }

        var pose;
        if (ispState === 2) {
            var pivot = ISP_CW * 0.3;
            pose = `translate3d(0, 0, 0) scale(${isp.zoom.toFixed(3)}) translateZ(${pivot}px) rotateX(${isp.rx.toFixed(2)}deg) rotateY(${(isp.ry - isp.sy0).toFixed(2)}deg) translateZ(${-pivot}px)`;
        } else {
            pose = `translate3d(0, 0, 0) scale(${isp.zoom.toFixed(3)}) rotateX(${isp.rx.toFixed(2)}deg) rotateY(${isp.ry.toFixed(2)}deg)`;
        }
        ispRot.style.transform = pose;
        isp.raf = requestAnimationFrame(ispLoop);
    }

    function ispStart() {
        cancelAnimationFrame(isp.raf);
        if (gamesInspect?.classList.contains("is-3d")) return;
        isp.lt = 0;
        isp.lastInput = performance.now();
        isp.raf = requestAnimationFrame(ispLoop);
    }

    function ispStop() {
        cancelAnimationFrame(isp.raf);
        isp.raf = 0;
        isp.lt = 0;
    }

    function ispTurn(dx, dy) {
        if (gamesInspect?.classList.contains("is-3d")) {
            window.Games3D?.nudge(dx, dy);
            return;
        }
        var scale = Math.max(1, isp.tz);
        isp.ty += dx / scale;
        var limit = ispState === 2 ? 85 : 50;
        isp.tx = Math.max(-limit, Math.min(limit, isp.tx + dy / scale));
        isp.lastInput = performance.now();
    }

    function ispSnap() {
        if (gamesInspect?.classList.contains("is-3d")) {
            window.Games3D?.snap();
            return;
        }
        if (ispState !== 2) isp.ty = Math.round(isp.ty / 90) * 90;
        if (Math.abs(isp.tx) < 14) isp.tx = Math.sign(isp.tx) * 6;
        isp.lastInput = performance.now();
    }

    function ispZoom(direction) {
        if (gamesInspect?.classList.contains("is-3d")) {
            window.Games3D?.zoom(direction);
            return;
        }
        var factor = 1.12;
        isp.tz = Math.max(
            0.88,
            Math.min(2.6, direction > 0 ? isp.tz * factor : isp.tz / factor),
        );
        if (direction < 0 && isp.tz <= 0.9) isp.tz = 0.88;
        isp.lastInput = performance.now();
    }

    function setInspectStep() {
        var steps = ["Fechada", "Aberta", "Disco fora"];
        var actions = ["Abrir caixa", "Tirar disco", "Guardar disco"];
        if (ispStep) ispStep.textContent = steps[ispState];
        if (ispAdvanceBtn) ispAdvanceBtn.textContent = actions[ispState];
        if (ispBackBtn)
            ispBackBtn.textContent = ispState === 0 ? "Fechar" : "Voltar";
        if (gamesInspect?.classList.contains("is-3d"))
            window.Games3D?.setState(ispState);
    }

    function ispAdvance() {
        isp.lastInput = performance.now();
        if (ispState === 0) {
            ispState = 1;
            gamesInspect.classList.add("open");
            isp.ty = Math.round(isp.ty / 360) * 360 + 18;
            isp.tx = -6;
        } else if (ispState === 1) {
            ispState = 2;
            gamesInspect.classList.add("out");
            isp.sy0 = isp.ry;
            isp.ty = isp.ry;
            isp.tx = -4;
        } else {
            ispBack();
            return;
        }
        setInspectStep();
    }

    function ispBack() {
        isp.lastInput = performance.now();
        if (ispState === 2) {
            isp.ty = isp.sy0 + Math.round((isp.ty - isp.sy0) / 360) * 360;
            isp.tx = Math.max(-50, Math.min(50, isp.tx));
            ispState = 1;
            gamesInspect.classList.remove("out");
        } else if (ispState === 1) {
            ispState = 0;
            gamesInspect.classList.remove("open");
        } else {
            closeInspect();
            return;
        }
        setInspectStep();
    }

    function resetInspect() {
        ispStop();
        ispState = 0;
        isp.rx = 0;
        isp.ry = 0;
        isp.tx = 0;
        isp.ty = 0;
        isp.zoom = 1;
        isp.tz = 1;
        isp.sy0 = 0;
        isp.dragging = false;
        isp.moved = false;
        ispRow = null;
        setInspectVideo("");
        if (ispRot) ispRot.style.transform = "";
        window.Games3D?.hide();
        if (gamesInspect)
            gamesInspect.classList.remove(
                "open",
                "out",
                "dragging",
                "is-3d",
                "is-gfw",
            );
        setInspectStep();
    }

    function closeInspect() {
        if (gamesInspect?.open) gamesInspect.close();
    }

    function setDiscArt(slug, frontSrc) {
        if (!ispDiscTop) return;
        ispDiscTop.style.backgroundImage =
            slug && ISP_DISCS[slug]
                ? `url("/assets/images/boxes/${slug}-disc.webp")`
                : `url("${frontSrc}")`;
    }

    function setInspectVideo(id) {
        if (!ispVideo || !ispVideoFrame) return;
        if (!id) {
            ispVideo.hidden = true;
            ispVideoFrame.src = "about:blank";
            return;
        }
        ispVideo.hidden = false;
        ispVideoFrame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&vq=small&start=15`;
    }

    function openInspect(row) {
        if (!row || !gamesInspect) return;
        var cover = row.querySelector(".game-cover img");
        var label = row.querySelector(".game-row-text > b");
        var origin = row.querySelector(".game-row-text > span");
        var title = label ? label.textContent.trim() : "";
        var src = cover ? cover.getAttribute("src") : "";
        var staticSrc = cover?.dataset.staticCover || src;
        var slugMatch = staticSrc.match(/\/covers\/([^/.?]+)\.webp/);
        var slug = slugMatch ? slugMatch[1] : "";

        resetInspect();
        ispRow = row;

        if (ispFront) {
            ispFront.dataset.staticCover = staticSrc;
            ispFront.src = src;
        }
        if (ispManual) {
            ispManual.dataset.staticCover = staticSrc;
            ispManual.src = src;
        }
        if (ispBackImg) {
            ispBackImg.hidden = !slug;
            if (slug) ispBackImg.src = `/assets/images/boxes/${slug}-back.webp`;
            else ispBackImg.removeAttribute("src");
        }
        if (ispSpineImg) {
            var hasSpine = Boolean(slug && ISP_SPINES[slug]);
            ispSpineImg.hidden = !hasSpine;
            if (hasSpine)
                ispSpineImg.src = `/assets/images/boxes/${slug}-spine.webp`;
            else ispSpineImg.removeAttribute("src");
        }
        if (ispSpineText) ispSpineText.textContent = title;
        if (ispTitle) ispTitle.textContent = title;
        if (ispOrigin) ispOrigin.textContent = origin?.textContent.trim() || "";

        setDiscArt(slug, src);
        setInspectVideo(row.dataset.trailer || "");

        if (!gamesInspect.open) gamesInspect.showModal();
        ispStart();
        (ispPlayBtn || ispAdvanceBtn)?.focus();

        var box = row.dataset.box || "pc";
        var isGfw = box === "gfw";
        gamesInspect.classList.toggle("is-gfw", isGfw);
        if (ispLidFront) {
            var oldBand = ispLidFront.querySelector(".isp-gfw-band");
            if (oldBand) oldBand.remove();
            if (isGfw) {
                var bandStyle = BOX_STYLE[box] || BOX_STYLE.pc;
                ispLidFront.appendChild(
                    buildGfwBand("isp-gfw-band", bandStyle.tag),
                );
            }
        }
        loadGames3D().then((ready) => {
            if (!ready || !gamesInspect.open || ispRow !== row) return;
            var started = window.Games3D?.show({
                box: box,
                title: title,
                front: src,
                back: slug ? `/assets/images/boxes/${slug}-back.webp` : "",
                spine:
                    slug && ISP_SPINES[slug]
                        ? `/assets/images/boxes/${slug}-spine.webp`
                        : "",
                disc:
                    slug && ISP_DISCS[slug]
                        ? `/assets/images/boxes/${slug}-disc.webp`
                        : "",
            });
            if (!started) return;
            ispStop();
            gamesInspect.classList.add("is-3d");
            window.Games3D.reset();
            window.Games3D.setState(ispState);
            window.Games3D.resize();
        });
    }

    if (ispBackImg)
        ispBackImg.addEventListener("error", () => {
            ispBackImg.hidden = true;
        });
    if (ispSpineImg)
        ispSpineImg.addEventListener("error", () => {
            ispSpineImg.hidden = true;
        });
    if (ispFront) attachCoverFallback(ispFront);
    if (ispManual) attachCoverFallback(ispManual);

    var ispLidFront = gamesInspect?.querySelector(".isp-lid-front");

    if (gamesDialog && gamesList) {
        if (gamesClose)
            gamesClose.addEventListener("click", () =>
                animatedClose(gamesDialog),
            );
        gamesDialog.addEventListener("contextmenu", (event) => {
            event.preventDefault();
        });
        gamesDialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            if (gamesInspect?.open) {
                ispBack();
                return;
            }
            animatedClose(gamesDialog);
        });
        gamesDialog.addEventListener("close", () => {
            if (gamesSearch) gamesSearch.value = "";
            gameRows().forEach((row) => {
                row.hidden = false;
            });
            closeGamesMenu();
            closeInspect();
            selectGame(null);
            updateGamesCount();
        });
        if (gamesInspect) {
            gamesInspect.addEventListener("cancel", (event) => {
                event.preventDefault();
                ispBack();
            });
            gamesInspect.addEventListener("close", () => {
                var row = ispRow;
                resetInspect();
                (row || gamesSelected)?.focus();
            });
        }
        gamesList.addEventListener("click", (event) => {
            var row = event.target.closest(".game-row");
            if (row) selectGame(row);
        });
        gamesList.addEventListener("dblclick", (event) => {
            var row = event.target.closest(".game-row");
            if (!row) return;
            selectGame(row);
            openInspect(row);
        });
        gamesList.addEventListener("keydown", (event) => {
            var row = event.target.closest(".game-row");
            if (!row) return;
            if (event.key === "Enter") {
                event.preventDefault();
                selectGame(row);
                openInspect(row);
                return;
            }
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            var rows = visibleGameRows();
            var step = event.key === "ArrowRight" ? 1 : -1;
            var next = rows[rows.indexOf(row) + step];
            if (!next) return;
            selectGame(next);
            next.focus();
            next.scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "nearest",
            });
        });
        gamesList.addEventListener(
            "wheel",
            (event) => {
                if (gamesList.scrollWidth <= gamesList.clientWidth) return;
                if (event.deltaX !== 0) return;
                var step = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
                if (!step) return;
                event.preventDefault();
                gamesList.scrollLeft += step;
            },
            { passive: false },
        );
        gamesList.addEventListener("pointermove", (event) => {
            var cover = event.target.closest(".game-cover");
            if (!cover) return;
            var rect = cover.getBoundingClientRect();
            if (!rect.width) return;
            var ratio = (event.clientX - rect.left) / rect.width;
            cover.style.setProperty(
                "--tilt",
                `${((0.5 - ratio) * 18).toFixed(1)}deg`,
            );
        });
        gamesList.addEventListener("pointerleave", () => {
            gameRows().forEach((row) => {
                row.querySelector(".game-cover")?.style.removeProperty(
                    "--tilt",
                );
            });
        });
        gameRows().forEach(buildShelfBox);
        gameRows().forEach((row, index) => {
            row.style.setProperty("--i", String(index));
        });
        if (gamesSearch)
            gamesSearch.addEventListener("input", () => {
                var query = gamesSearch.value.trim().toLowerCase();
                gameRows().forEach((row) => {
                    row.hidden =
                        query !== "" &&
                        !row.textContent.toLowerCase().includes(query);
                });
                if (gamesSelected?.hidden) selectGame(visibleGameRows()[0]);
                updateGamesCount();
            });
        if (gamesRefresh)
            gamesRefresh.addEventListener("click", () => {
                if (gamesSearch) gamesSearch.value = "";
                gameRows().forEach((row) => {
                    row.hidden = false;
                });
                if (gamesSelected?.hidden) selectGame(null);
                updateGamesCount();
            });
        if (gamesOrganize)
            gamesOrganize.addEventListener("click", (event) => {
                event.stopPropagation();
                if (!gamesMenu) return;
                var open = gamesMenu.hidden;
                gamesMenu.hidden = !open;
                gamesOrganize.setAttribute("aria-expanded", String(open));
            });
        if (gamesMenu)
            gamesMenu.addEventListener("click", (event) => {
                if (!event.target.closest("button")) return;
                closeGamesMenu();
            });
        document.addEventListener("click", (event) => {
            if (!gamesMenu || gamesMenu.hidden) return;
            if (gamesOrganize?.contains(event.target)) return;
            closeGamesMenu();
        });

        if (ispStage) {
            ispStage.addEventListener("pointerdown", (event) => {
                if (event.button !== 0) return;
                isp.dragging = true;
                isp.moved = false;
                isp.lastX = event.clientX;
                isp.lastY = event.clientY;
                isp.lastInput = performance.now();
                gamesInspect.classList.add("dragging");
                ispStage.setPointerCapture(event.pointerId);
            });
            ispStage.addEventListener("pointermove", (event) => {
                if (!isp.dragging) return;
                var dx = event.clientX - isp.lastX;
                var dy = event.clientY - isp.lastY;
                isp.lastX = event.clientX;
                isp.lastY = event.clientY;
                if (Math.abs(dx) + Math.abs(dy) > 3) isp.moved = true;
                ispTurn(dx, dy);
            });
            var endDrag = (event) => {
                if (!isp.dragging) return;
                isp.dragging = false;
                gamesInspect.classList.remove("dragging");
                if (ispStage.hasPointerCapture(event.pointerId)) {
                    ispStage.releasePointerCapture(event.pointerId);
                }
                if (!isp.moved) {
                    ispAdvance();
                    return;
                }
                ispSnap();
            };
            ispStage.addEventListener("pointerup", endDrag);
            ispStage.addEventListener("pointercancel", endDrag);
            ispStage.addEventListener(
                "wheel",
                (event) => {
                    event.preventDefault();
                    ispZoom(event.deltaY < 0 ? 1 : -1);
                },
                { passive: false },
            );
        }

        if (ispAdvanceBtn) ispAdvanceBtn.addEventListener("click", ispAdvance);
        if (ispBackBtn) ispBackBtn.addEventListener("click", ispBack);
        if (ispPlayBtn)
            ispPlayBtn.addEventListener("click", () => {
                var row = ispRow;
                closeInspect();
                openGame(row);
            });

        document.addEventListener("keydown", (event) => {
            if (!gamesInspect?.open) return;
            var onControl =
                event.target instanceof Element &&
                event.target.closest("button, input, textarea, select");
            var key = event.key;
            if (key === "ArrowLeft" || key === "ArrowRight") {
                event.preventDefault();
                ispTurn(key === "ArrowRight" ? 90 : -90, 0);
                ispSnap();
                return;
            }
            if (key === "f" || key === "F") {
                event.preventDefault();
                ispTurn(180, 0);
                ispSnap();
                return;
            }
            if (key === "+" || key === "=") {
                event.preventDefault();
                ispZoom(1);
                return;
            }
            if (key === "-" || key === "_") {
                event.preventDefault();
                ispZoom(-1);
                return;
            }
            if (key === "0") {
                event.preventDefault();
                isp.tz = 1;
                isp.lastInput = performance.now();
                return;
            }
            if (key !== "Enter" && key !== " ") return;
            if (onControl) return;
            event.preventDefault();
            ispAdvance();
        });

        selectGame(null);
        updateGamesCount();
    }

    window.addEventListener("pageshow", (event) => {
        if (event.persisted) checkForUpdate();
    });

    bindDialog();
    checkForUpdate();

    var bannerMeta = [
        { photo: "Fonte não identificada", url: "" },
        { photo: "Fonte não identificada", url: "" },
        { photo: "Fonte não identificada", url: "" },
        { photo: "Fonte não identificada", url: "" },
    ];
    var banner = document.getElementById("photo-banner");
    if (banner) {
        var randomIndex = Math.floor(Math.random() * 4) + 1;
        banner.classList.add(`banner-${randomIndex}`);
        var meta = bannerMeta[randomIndex - 1];
        var credit = document.querySelector(".photo-box .credit");
        if (credit) {
            var photoLink = meta.url
                ? '<a href="' +
                  meta.url +
                  '" target="_blank" rel="noopener noreferrer">' +
                  meta.photo +
                  "</a>"
                : meta.photo;
            credit.innerHTML = `Foto: ${photoLink}`;
        }
    }
})();
