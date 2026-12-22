(() => {
    const STORAGE_KEY = "theme-settings";
    const WALLPAPER = "wallpaper-1.jpg";

    const state = {
        mode: 1,
    };

    function loadState() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed?.mode === 2) state.mode = 2;
            }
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
        body.style.setProperty(
            "--page-wallpaper",
            `url("assets/images/wallpapers/${WALLPAPER}")`,
        );
        body.classList.add("has-wallpaper");
    }

    function syncAccent() {
        if (typeof window.setAccentMode === "function") {
            window.setAccentMode(state.mode);
        }
        if (
            state.mode === 2 &&
            typeof window.extractWallpaperAccent === "function"
        ) {
            window.extractWallpaperAccent(WALLPAPER);
            return;
        }
        if (typeof window.fetchAvatarAccent === "function") {
            window.fetchAvatarAccent();
        }
    }

    function setMode(mode) {
        state.mode = mode;
        syncAccent();
        saveState();
        syncControls();
    }

    function syncControls() {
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
            }
        });
    }

    function init() {
        loadState();
        applyWallpaper();
        syncAccent();
        syncControls();
        bindDialog();
        bindDesktopMenu();
        bindKeyboard();
    }

    window.Theme = {
        getState: () => ({ ...state }),
        setMode,
        init,
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
