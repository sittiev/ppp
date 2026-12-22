(() => {
    var avatarEl = document.getElementById("discord-avatar");
    var logonEl = document.getElementById("logon-avatar");
    var DISCORD_USER_ID = null;
    var PLACEHOLDER = "assets/images/avatar.png";

    avatarEl.crossOrigin = "anonymous";

    function paint(url) {
        avatarEl.src = url;
        if (logonEl) logonEl.src = url;
    }

    function setPlaceholder() {
        paint(PLACEHOLDER);
        avatarEl.onerror = null;
    }

    function setAvatar(url) {
        avatarEl.onerror = setPlaceholder;
        paint(url);
    }

    function loadAvatar() {
        if (!DISCORD_USER_ID) {
            setPlaceholder();
            return;
        }

        fetch(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`)
            .then((res) => res.json())
            .then((data) => {
                if (data.success && data.data.discord_user.avatar) {
                    var id = DISCORD_USER_ID;
                    var hash = data.data.discord_user.avatar;
                    var ext = hash.startsWith("a_") ? "gif" : "png";
                    setAvatar(
                        "https://cdn.discordapp.com/avatars/" +
                            id +
                            "/" +
                            hash +
                            "." +
                            ext +
                            "?size=256",
                    );
                } else {
                    setPlaceholder();
                }
            })
            .catch(setPlaceholder);
    }

    function init() {
        fetch("/api/discord-user")
            .then((res) => res.json())
            .then((data) => {
                if (data.userId) {
                    DISCORD_USER_ID = data.userId;
                    loadAvatar();
                    setInterval(loadAvatar, 300000);
                } else {
                    setPlaceholder();
                }
            })
            .catch(setPlaceholder);
    }

    init();

    var visitorsEl = document.getElementById("visitors");
    var avatarWrap = document.querySelector(".avatar-wrap");

    if (visitorsEl && avatarWrap) {
        var hideTimer = null;
        var revealTimer = null;

        function showVisitors() {
            clearTimeout(hideTimer);
            clearTimeout(revealTimer);
            revealTimer = null;
            visitorsEl.classList.remove("is-hidden");
        }

        function armHideVisitors() {
            clearTimeout(hideTimer);
            hideTimer = setTimeout(() => {
                visitorsEl.classList.add("is-hidden");
            }, 5000);
        }

        function revealVisitors() {
            clearTimeout(hideTimer);
            clearTimeout(revealTimer);
            visitorsEl.classList.add("is-hidden");
            void visitorsEl.offsetWidth;
            revealTimer = setTimeout(() => {
                revealTimer = null;
                showVisitors();
                armHideVisitors();
            }, 550);
        }

        avatarWrap.addEventListener("mouseenter", showVisitors);
        avatarWrap.addEventListener("mouseleave", armHideVisitors);
        visitorsEl.classList.add("is-hidden");
        armHideVisitors();

        var card = document.getElementById("conteudo");
        if (card) {
            new MutationObserver(() => {
                if (card.hidden) {
                    clearTimeout(revealTimer);
                    revealTimer = null;
                    return;
                }
                revealVisitors();
            }).observe(card, {
                attributes: true,
                attributeFilter: ["hidden"],
            });
        }
    }
})();
