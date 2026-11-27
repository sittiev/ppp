(() => {
    const STORAGE_KEY = "theme-settings";
    const WALLPAPERS = [
        "wallpaper-1.jpg",
        "2.jpg",
        "3.jpg",
        "4.jpg",
        "5.jpg",
        "6.jpg",
        "7.jpg",
        "8.jpg",
        "9.jpg",
        "10.jpg",
        "11.jpg",
        "12.jpg",
        "13.jpg",
        "14.jpg",
    ];
    const WALLPAPER_BASE = "assets/images/wallpapers/";
    const AVATAR_TINT =
        "linear-gradient(color-mix(in srgb, var(--window-accent) 75%, transparent), color-mix(in srgb, var(--window-accent) 75%, transparent))";

    let state = {
        mode: 1,
        wallpaper: "wallpaper-1.jpg",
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

    function applyWallpaper(wallpaper) {
        document.documentElement.style.setProperty(
            "--wallpaper-url",
            `url("${WALLPAPER_BASE}${wallpaper}")`,
        );
    }

    function applyTint(mode) {
        const root = document.documentElement.style;
        root.setProperty("--wallpaper-tint", mode === 1 ? AVATAR_TINT : "none");
        root.setProperty(
            "--bg-blend-mode",
            mode === 1 ? "hue, normal" : "normal",
        );
    }

    function syncAccent() {
        if (typeof window.setAccentMode === "function") {
            window.setAccentMode(state.mode);
        }
        if (state.mode === 1) {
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
        applyTint(mode);
        syncAccent();
        saveState();
        syncControls();
    }

    function setWallpaper(wallpaper) {
        state.wallpaper = wallpaper;
        applyWallpaper(wallpaper);
        if (state.mode === 2) syncAccent();
        saveState();
        syncControls();
    }

    function renderWallpapers() {
        const grid = document.getElementById("theme-wallpaper-grid");
        if (!grid || grid.childElementCount) return;
        WALLPAPERS.forEach((wallpaper) => {
            const name = wallpaper.replace(/\.[^.]+$/, "");
            const item = document.createElement("button");
            item.type = "button";
            item.className = "theme-wallpaper-item";
            item.dataset.wallpaper = wallpaper;
            item.setAttribute("role", "option");
            item.setAttribute("aria-label", name);
            item.innerHTML = `<img src="${WALLPAPER_BASE}${wallpaper}" alt="" loading="lazy" draggable="false"><span class="theme-wallpaper-name">${name}</span>`;
            item.addEventListener("click", () => setWallpaper(wallpaper));
            grid.appendChild(item);
        });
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
        const showWindow = document.getElementById("desktop-show-window");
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
            if (!event.target.closest("button")) return;
            hideMenu();
        });
        personalize.addEventListener("click", openThemeDialog);
        showWindow?.addEventListener("click", () => window.showMainWindow?.());
    }

    function bindKeyboard() {
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;
            const menu = document.getElementById("desktop-menu");
            if (menu && !menu.hidden) {
                menu.hidden = true;
                return;
            }
            const dialog = document.getElementById("theme-dialog");
            if (dialog?.open) {
                event.preventDefault();
                closeDialog(dialog);
            }
        });
    }

    function init() {
        loadState();
        applyWallpaper(state.wallpaper);
        applyTint(state.mode);
        syncAccent();
        renderWallpapers();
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
