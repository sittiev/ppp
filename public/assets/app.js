(() => {
    var POLL_INTERVAL_MS = 5000;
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
        dialog.showModal();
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

    var streamOpen = document.getElementById("stream-open");
    if (streamOpen) {
        streamOpen.addEventListener("click", () => {
            window.open("/stream", "_blank", "noopener");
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
        uacDialog.showModal();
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
        about: () => document.getElementById("about-dialog")?.showModal(),
        wmp: () => {
            loadWmpTrack();
            document.getElementById("wmp-dialog")?.showModal();
        },
        stream: () => window.open("/stream", "_blank", "noopener"),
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
    var gamesViewToggle = document.getElementById("games-view-toggle");
    var gamesRefresh = document.querySelector(".w7-refresh");
    var gamesSelected = null;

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
        promptUac(
            row.querySelector("b").textContent.trim(),
            row.dataset.url,
            row,
        );
    }

    function closeGamesMenu() {
        if (!gamesMenu) return;
        gamesMenu.hidden = true;
        gamesOrganize?.setAttribute("aria-expanded", "false");
    }

    function setGamesView(view) {
        gamesDialog.dataset.view = view;
        gamesViewToggle?.setAttribute(
            "aria-label",
            view === "tiles" ? "Mudar para detalhes" : "Mudar para blocos",
        );
        try {
            localStorage.setItem("games-view", view);
        } catch {
            return;
        }
    }

    if (gamesDialog && gamesList) {
        if (gamesClose)
            gamesClose.addEventListener("click", () =>
                animatedClose(gamesDialog),
            );
        gamesDialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            animatedClose(gamesDialog);
        });
        gamesDialog.addEventListener("close", () => {
            if (gamesSearch) gamesSearch.value = "";
            gameRows().forEach((row) => {
                row.hidden = false;
            });
            closeGamesMenu();
            selectGame(null);
            updateGamesCount();
        });
        gamesList.addEventListener("click", (event) => {
            var row = event.target.closest(".game-row");
            if (row) selectGame(row);
        });
        gamesList.addEventListener("dblclick", (event) => {
            var row = event.target.closest(".game-row");
            if (!row) return;
            selectGame(row);
            openGame(row);
        });
        gamesList.addEventListener("keydown", (event) => {
            if (event.key !== "Enter") return;
            var row = event.target.closest(".game-row");
            if (!row) return;
            event.preventDefault();
            selectGame(row);
            openGame(row);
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
                var button = event.target.closest("[data-games-view]");
                if (!button) return;
                setGamesView(button.dataset.gamesView);
                closeGamesMenu();
            });
        document.addEventListener("click", (event) => {
            if (!gamesMenu || gamesMenu.hidden) return;
            if (gamesOrganize?.contains(event.target)) return;
            closeGamesMenu();
        });
        if (gamesViewToggle)
            gamesViewToggle.addEventListener("click", () => {
                setGamesView(
                    gamesDialog.dataset.view === "tiles" ? "details" : "tiles",
                );
            });
        try {
            var savedView = localStorage.getItem("games-view");
            if (savedView === "tiles" || savedView === "details")
                setGamesView(savedView);
        } catch {
            setGamesView("tiles");
        }
        selectGame(null);
        updateGamesCount();
    }

    var bcOpen = document.getElementById("bc-open");
    if (bcOpen && sessionStorage.getItem("stream.broadcastKey")) {
        bcOpen.hidden = false;
    }

    setInterval(checkForUpdate, POLL_INTERVAL_MS);

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) checkForUpdate();
    });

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
