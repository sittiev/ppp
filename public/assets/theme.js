(() => {
    const STORAGE_KEY = "theme-settings";
    const WALLPAPER_BASE = "assets/images/wallpapers/";

    let state = {
        mode: 1,
        wallpaper: "",
    };

    function loadState() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) state = { ...state, ...JSON.parse(saved) };
        } catch (error) {
            console.warn("[theme] failed to load settings", error);
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
            console.warn("[theme] failed to save settings", error);
        }
    }

    function applyWallpaper() {
        const body = document.body;
        if (!body) return;
        if (!state.wallpaper) {
            body.classList.remove("has-wallpaper");
            body.style.removeProperty("--page-wallpaper");
            return;
        }
        body.style.setProperty(
            "--page-wallpaper",
            `url("${WALLPAPER_BASE}${state.wallpaper}")`,
        );
        body.classList.add("has-wallpaper");
    }

    function syncAccent() {
        if (typeof window.setAccentMode === "function") {
            window.setAccentMode(state.mode);
        }
        if (state.mode === 1 || !state.wallpaper) {
            if (typeof window.fetchAvatarAccent === "function") {
                window.fetchAvatarAccent();
            }
            return;
        }
        if (typeof window.extractWallpaperAccent === "function") {
            window.extractWallpaperAccent(state.wallpaper);
        }
    }

    function setMode(mode) {
        state.mode = mode;
        syncAccent();
        saveState();
        syncControls();
    }

    function setWallpaper(wallpaper) {
        state.wallpaper = wallpaper;
        applyWallpaper();
        if (state.mode === 2) syncAccent();
        saveState();
        syncControls();
    }

    async function fetchWallpapers() {
        try {
            const res = await fetch("/api/wallpapers");
            if (!res.ok) return [];
            const data = await res.json();
            return Array.isArray(data.wallpapers) ? data.wallpapers : [];
        } catch (error) {
            console.warn("[theme] failed to load wallpapers", error);
            return [];
        }
    }

    function hideWallpaperSection() {
        const grid = document.getElementById("theme-wallpaper-grid");
        const section = grid?.closest(".theme-section");
        if (section) section.hidden = true;
        const wallpaperMode = document.getElementById("mode-wallpaper");
        if (wallpaperMode) {
            wallpaperMode.checked = false;
            wallpaperMode
                .closest(".theme-mode-option")
                ?.setAttribute("hidden", "");
            const avatarMode = document.getElementById("mode-avatar");
            if (avatarMode) avatarMode.checked = true;
        }
        if (state.mode === 2) setMode(1);
        if (state.wallpaper) setWallpaper("");
    }

    function renderWallpapers(wallpapers) {
        const grid = document.getElementById("theme-wallpaper-grid");
        if (!grid || !wallpapers.length) return;
        if (grid.childElementCount) return;
        const none = document.createElement("button");
        none.type = "button";
        none.className = "theme-wallpaper-item theme-wallpaper-none";
        none.dataset.wallpaper = "";
        none.setAttribute("role", "option");
        none.setAttribute("aria-label", "Sem plano de fundo");
        none.innerHTML = '<span class="theme-wallpaper-none-mark"></span>';
        none.addEventListener("click", () => setWallpaper(""));
        grid.appendChild(none);
        wallpapers.forEach((wallpaper, index) => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "theme-wallpaper-item";
            item.dataset.wallpaper = wallpaper;
            item.setAttribute("role", "option");
            item.setAttribute("aria-label", `Plano de fundo ${index + 1}`);
            item.innerHTML = `<img src="${WALLPAPER_BASE}${wallpaper}" alt="" loading="lazy" draggable="false">`;
            item.addEventListener("click", () => setWallpaper(wallpaper));
            grid.appendChild(item);
        });
    }

    async function loadWallpapers() {
        const wallpapers = await fetchWallpapers();
        if (!wallpapers.length) {
            hideWallpaperSection();
            return;
        }
        if (state.wallpaper && !wallpapers.includes(state.wallpaper)) {
            setWallpaper("");
        }
        renderWallpapers(wallpapers);
        syncControls();
    }

    function syncControls() {
        document.querySelectorAll(".theme-wallpaper-item").forEach((item) => {
            const selected = item.dataset.wallpaper === state.wallpaper;
            item.setAttribute("aria-selected", selected ? "true" : "false");
        });
        const avatarMode = document.getElementById("mode-avatar");
        const wallpaperMode = document.getElementById("mode-wallpaper");
        if (avatarMode) avatarMode.checked = state.mode === 1;
        if (wallpaperMode) wallpaperMode.checked = state.mode === 2;
    }

    function closeDialog(dialog) {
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

    function openThemeDialog() {
        const dialog = document.getElementById("theme-dialog");
        if (!dialog) return;
        if (typeof window.openWindow === "function") window.openWindow(dialog);
        else dialog.show();
    }

    function bindDialog() {
        const dialog = document.getElementById("theme-dialog");
        if (!dialog) return;
        const close = document.getElementById("theme-dialog-close");
        if (close) close.addEventListener("click", () => closeDialog(dialog));
        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            closeDialog(dialog);
        });
        dialog.addEventListener("close", () => {
            if (document.querySelector("dialog.window[open]")) return;
            document.querySelector("main.window")?.classList.add("active");
        });
        document
            .querySelectorAll('input[name="theme-mode"]')
            .forEach((radio) => {
                radio.addEventListener("change", () => {
                    if (radio.checked) setMode(Number(radio.value));
                });
            });
    }

    function bindDesktopMenu() {
        const menu = document.getElementById("desktop-menu");
        const personalize = document.getElementById("desktop-personalize");
        if (!menu || !personalize) return;

        function hideMenu() {
            menu.hidden = true;
        }

        function showMenu(x, y) {
            menu.hidden = false;
            const rect = menu.getBoundingClientRect();
            menu.style.left = `${Math.min(x, window.innerWidth - rect.width - 4)}px`;
            menu.style.top = `${Math.min(y, window.innerHeight - rect.height - 4)}px`;
        }

        document.addEventListener("contextmenu", (event) => {
            if (
                event.target.closest(
                    "dialog, input, textarea, select, [contenteditable]",
                )
            )
                return;
            event.preventDefault();
            showMenu(event.clientX, event.clientY);
        });
        document.addEventListener("pointerdown", (event) => {
            if (!menu.hidden && !menu.contains(event.target)) hideMenu();
        });
        document.addEventListener("scroll", hideMenu, true);
        window.addEventListener("resize", hideMenu);
        menu.addEventListener("click", (event) => {
            if (!event.target.closest("a, button")) return;
            event.preventDefault();
            hideMenu();
        });
        personalize.addEventListener("click", openThemeDialog);
    }

    function bindKeyboard() {
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;
            const menu = document.getElementById("desktop-menu");
            if (menu && !menu.hidden) {
                menu.hidden = true;
                return;
            }
        });
    }

    function init() {
        loadState();
        applyWallpaper();
        syncAccent();
        loadWallpapers();
        syncControls();
        bindDialog();
        bindDesktopMenu();
        bindKeyboard();
    }

    window.Theme = {
        getState: () => ({ ...state }),
        setMode,
        setWallpaper,
        init,
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
