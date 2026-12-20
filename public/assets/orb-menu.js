(() => {
    var nav = document.getElementById("orb-menu");
    var toggle = document.getElementById("orb-toggle");
    var panel = document.getElementById("orb-panel");
    var label = document.getElementById("orb-toggle-label");
    if (!nav || !toggle || !panel) return;
    nav.dataset.ready = "1";

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var closeTimer = null;
    var openFrame = 0;
    var openState = false;

    var forwards = {
        "orb-guestbook": "guestbook-open",
        "orb-games": "games-open",
        "orb-theme": "desktop-personalize",
    };

    function openMenu() {
        clearTimeout(closeTimer);
        openState = true;
        panel.hidden = false;
        cancelAnimationFrame(openFrame);
        openFrame = requestAnimationFrame(() => {
            if (openState) nav.classList.add("is-open");
        });
        toggle.setAttribute("aria-expanded", "true");
        if (label) label.textContent = "Fechar menu";
    }

    function closeMenu(restoreFocus) {
        if (!openState) return;
        openState = false;
        cancelAnimationFrame(openFrame);
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        if (label) label.textContent = "Abrir menu";
        if (restoreFocus) toggle.focus();
        if (reducedMotion.matches) {
            panel.hidden = true;
            return;
        }
        clearTimeout(closeTimer);
        closeTimer = setTimeout(() => {
            if (!openState) panel.hidden = true;
        }, 320);
    }

    function forward(id) {
        var target = forwards[id];
        if (target) {
            document.getElementById(target)?.click();
            return;
        }
        if (id === "orb-about") {
            var dialog = document.getElementById("about-dialog");
            if (window.openWindow) {
                window.openWindow(dialog, { modal: true, noStagger: true });
            } else if (dialog) {
                dialog.showModal();
            }
        }
    }

    toggle.addEventListener("click", (event) => {
        if (openState) {
            closeMenu(false);
            return;
        }
        openMenu();
        if (event.detail === 0) {
            panel.querySelector(".orb-item")?.focus();
        }
    });

    panel.addEventListener("click", (event) => {
        var item = event.target.closest(".orb-item");
        if (!item) return;
        closeMenu(false);
        if (item.id) {
            event.preventDefault();
            forward(item.id);
        }
    });

    document.addEventListener("pointerdown", (event) => {
        if (!openState || nav.contains(event.target)) return;
        closeMenu(false);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !openState) return;
        event.stopPropagation();
        closeMenu(true);
    });

    var cardWindow = document.getElementById("conteudo");
    if (cardWindow) {
        new MutationObserver(() => {
            if (cardWindow.hidden) closeMenu(false);
        }).observe(cardWindow, {
            attributes: true,
            attributeFilter: ["hidden"],
        });
    }

    new MutationObserver((records) => {
        for (var record of records) {
            if (record.target.tagName === "DIALOG" && record.target.open) {
                closeMenu(false);
                return;
            }
        }
    }).observe(document.body, {
        attributes: true,
        subtree: true,
        attributeFilter: ["open"],
    });
})();
