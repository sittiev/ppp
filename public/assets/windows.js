(() => {
    var topZ = 8000;

    function bringToFront(dialog) {
        if (dialog.tagName === "MAIN") dialog.style.zIndex = "";
        else {
            topZ += 1;
            dialog.style.zIndex = String(topZ);
        }
        document.querySelectorAll(".window.active").forEach((win) => {
            win.classList.remove("active");
        });
        dialog.classList.add("active");
    }

    function pinToPixels(dialog) {
        var rect = dialog.getBoundingClientRect();
        if (dialog.tagName === "MAIN") dialog.classList.add("is-pinned");
        dialog.style.left = `${rect.left}px`;
        dialog.style.top = `${rect.top}px`;
        dialog.style.margin = "0";
        dialog.style.transform = "none";
    }

    function clampWindow(dialog) {
        if (dialog.style.transform !== "none") return;
        var rect = dialog.getBoundingClientRect();
        var minLeft = 80 - rect.width;
        var maxLeft = window.innerWidth - 80;
        var left = Math.min(Math.max(minLeft, rect.left), maxLeft);
        var top = Math.max(0, rect.top);
        if (left !== rect.left) dialog.style.left = `${left}px`;
        if (top !== rect.top) dialog.style.top = `${top}px`;
    }

    function startDrag(event) {
        if (event.button !== 0) return;
        var dialog = event.currentTarget.closest(
            "dialog.window, main.card-window",
        );
        if (!dialog) return;
        if (dialog.classList.contains("is-maximized")) return;
        if (event.target.closest(".title-bar-controls")) return;

        pinToPixels(dialog);
        bringToFront(dialog);

        var startX = event.clientX;
        var startY = event.clientY;
        var rect = dialog.getBoundingClientRect();
        var originLeft = rect.left;
        var originTop = rect.top;

        dialog.classList.add("is-dragging");
        event.preventDefault();

        function onMove(moveEvent) {
            var minLeft = 80 - dialog.offsetWidth;
            var maxLeft = window.innerWidth - 80;
            var left = originLeft + (moveEvent.clientX - startX);
            var top = originTop + (moveEvent.clientY - startY);
            dialog.style.left = `${Math.min(Math.max(minLeft, left), maxLeft)}px`;
            dialog.style.top = `${Math.max(0, top)}px`;
        }

        function onUp() {
            dialog.classList.remove("is-dragging");
            document.removeEventListener("pointermove", onMove);
            document.removeEventListener("pointerup", onUp);
            document.removeEventListener("pointercancel", onUp);
        }

        document.addEventListener("pointermove", onMove);
        document.addEventListener("pointerup", onUp);
        document.addEventListener("pointercancel", onUp);
    }

    function centerWindow(dialog) {
        if (dialog.style.left) return;
        var rect = dialog.getBoundingClientRect();
        var openCount = document.querySelectorAll("dialog.window[open]").length;
        var offset = (Math.max(0, openCount - 1) % 5) * 24;
        var left = Math.max(0, (window.innerWidth - rect.width) / 2) + offset;
        var top = Math.max(0, (window.innerHeight - rect.height) / 2) + offset;
        dialog.style.left = `${left}px`;
        dialog.style.top = `${top}px`;
        dialog.style.margin = "0";
        dialog.style.transform = "none";
    }

    function openWindow(dialog) {
        if (!dialog) return;
        var invoker = document.activeElement;
        if (!dialog.open) {
            dialog.show();
            dialog.addEventListener(
                "close",
                () => {
                    if (document.contains(invoker)) invoker.focus();
                },
                { once: true },
            );
        }
        centerWindow(dialog);
        bringToFront(dialog);
        dialog.focus();
    }

    window.openWindow = openWindow;

    function bindMainWindow() {
        var win = document.querySelector("main.card-window");
        if (!win) return;
        var dock = document.getElementById("aero-dock");
        var dockItem = document.getElementById("dock-profile");
        var titleBar = win.querySelector(".title-bar");
        var controls = win.querySelector(".title-bar-controls");
        var maximizeButton = controls?.querySelector(".is-maximize");
        var minimizeButton = controls?.querySelector(".is-minimize");
        var closeButton = controls?.querySelector(".is-close");
        var savedGeometry = null;
        var reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );

        function afterAnimation(element, done) {
            if (reducedMotion.matches) {
                done();
                return;
            }
            element.addEventListener(
                "animationend",
                (event) => {
                    if (event.target === element) done();
                },
                { once: true },
            );
        }

        function hideToDock(keepInDock) {
            win.classList.add("is-minimizing");
            afterAnimation(win, () => {
                win.classList.remove("is-minimizing");
                win.hidden = true;
                if (dock) dock.hidden = !keepInDock;
            });
        }

        function restoreWindow() {
            if (!win.hidden) {
                bringToFront(win);
                return;
            }
            win.hidden = false;
            win.classList.remove("is-maximized");
            win.classList.add("is-restoring");
            setTimeout(() => win.classList.remove("is-restoring"), 220);
            if (dock) dock.hidden = true;
            bringToFront(win);
        }

        function toggleMaximize() {
            if (win.classList.contains("is-maximized")) {
                win.classList.remove("is-maximized");
                if (savedGeometry?.pinned) {
                    win.classList.add("is-pinned");
                    win.style.left = savedGeometry.left;
                    win.style.top = savedGeometry.top;
                }
                savedGeometry = null;
                return;
            }
            savedGeometry = {
                left: win.style.left,
                top: win.style.top,
                pinned: win.classList.contains("is-pinned"),
            };
            win.style.left = "";
            win.style.top = "";
            win.classList.add("is-maximized");
            bringToFront(win);
        }

        if (titleBar) titleBar.addEventListener("pointerdown", startDrag);
        if (minimizeButton)
            minimizeButton.addEventListener("click", () => hideToDock(true));
        if (maximizeButton)
            maximizeButton.addEventListener("click", toggleMaximize);
        if (closeButton)
            closeButton.addEventListener("click", () => hideToDock(true));
        if (dockItem) dockItem.addEventListener("click", restoreWindow);
        window.showMainWindow = restoreWindow;
    }

    document.addEventListener("DOMContentLoaded", () => {
        bindMainWindow();
        var gamesOpen = document.getElementById("games-open");
        var gamesDialog = document.getElementById("games-dialog");
        if (gamesOpen && gamesDialog) {
            gamesOpen.addEventListener("click", () => openWindow(gamesDialog));
        }

        document.querySelectorAll("dialog.window").forEach((dialog) => {
            if (dialog.id === "uac-dialog" || dialog.id === "update-dialog")
                return;
            var titleBar = dialog.querySelector(".title-bar");
            if (titleBar) titleBar.addEventListener("pointerdown", startDrag);
            dialog.addEventListener(
                "pointerdown",
                () => bringToFront(dialog),
                true,
            );
            dialog.addEventListener("close", () => {
                if (document.querySelector("dialog.window[open]")) return;
                document.querySelector("main.window")?.classList.add("active");
            });
        });

        document.addEventListener(
            "pointerdown",
            (event) => {
                if (event.target.closest("dialog.window")) return;
                document
                    .querySelectorAll("dialog.window.active")
                    .forEach((win) => {
                        win.classList.remove("active");
                    });
                document.querySelector("main.window")?.classList.add("active");
            },
            true,
        );

        window.addEventListener("resize", () => {
            document
                .querySelectorAll("dialog.window[open]")
                .forEach(clampWindow);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            if (document.querySelector("dialog[open]:modal")) return;
            var top = null;
            document
                .querySelectorAll("dialog.window[open]")
                .forEach((dialog) => {
                    if (
                        !top ||
                        Number(dialog.style.zIndex) > Number(top.style.zIndex)
                    )
                        top = dialog;
                });
            if (top)
                top.dispatchEvent(new Event("cancel", { cancelable: true }));
        });
    });
})();
