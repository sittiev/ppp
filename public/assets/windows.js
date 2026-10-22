(() => {
    var topZ = 2000;

    function bringToFront(dialog) {
        topZ += 1;
        dialog.style.zIndex = String(topZ);
        document.querySelectorAll(".window.active").forEach((win) => {
            win.classList.remove("active");
        });
        dialog.classList.add("active");
    }

    function pinToPixels(dialog) {
        var rect = dialog.getBoundingClientRect();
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
        var dialog = event.currentTarget.closest("dialog.window");
        if (!dialog) return;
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
        if (!dialog.open) dialog.show();
        centerWindow(dialog);
        bringToFront(dialog);
        dialog.focus();
    }

    window.openWindow = openWindow;

    document.addEventListener("DOMContentLoaded", () => {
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
    });
})();
