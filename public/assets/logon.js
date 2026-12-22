(() => {
    const screen = document.getElementById("logon-screen");
    const enterButton = document.getElementById("logon-enter");
    const tile = document.getElementById("logon-tile");
    const hat = document.querySelector(".logon-frame-hat");
    if (!screen || !enterButton) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function enterSite() {
        if (document.documentElement.classList.contains("is-logged-in")) return;
        function revealDesktop() {
            document.documentElement.classList.add("is-logged-in");
            screen.classList.remove("is-leaving");
            window.showMainWindow?.();
        }

        if (reducedMotion.matches) {
            revealDesktop();
            return;
        }
        screen.classList.add("is-leaving");
        setTimeout(revealDesktop, 500);
    }

    function showLogonScreen() {
        document.documentElement.classList.remove("is-logged-in");
        screen.classList.remove("is-leaving");
        const card = document.getElementById("conteudo");
        if (card) card.hidden = true;
    }

    window.showLogonScreen = showLogonScreen;
    enterButton.addEventListener("click", enterSite);
    tile?.addEventListener("click", enterSite);
    hat?.addEventListener("click", enterSite);

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        if (document.documentElement.classList.contains("is-logged-in")) return;
        if (event.target.closest("dialog, input, textarea, select")) return;
        event.preventDefault();
        enterSite();
    });
})();
