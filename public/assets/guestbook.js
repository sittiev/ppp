(() => {
    var POLL_MS = 30000;
    var LOOP_MS = 8000;
    var dialog = document.getElementById("guestbook-dialog");
    var overlay = document.getElementById("gb-danmaku-overlay");
    var messages = document.getElementById("gb-messages");
    var form = document.getElementById("guestbook-form");
    var closeBtn = document.getElementById("gb-dialog-close");
    var card = document.querySelector("main.card-window");

    if (!dialog || !overlay || !messages || !form) return;

    var danmaku = null;
    var pollTimer = null;
    var loopTimer = null;
    var knownIds = {};
    var danmakuPool = [];

    function isCardOpen() {
        return !!card && !card.hidden;
    }

    function syncDanmakuVisibility() {
        overlay.classList.toggle("is-muted", isCardOpen());
    }

    function addToPool(author, text) {
        danmakuPool.push({ author: author, text: text });
    }

    function liveMessage(author, text) {
        var line = document.createElement("span");
        line.className = "gb-live-msg";
        var who = document.createElement("strong");
        who.textContent = `${author}: `;
        line.appendChild(who);
        line.appendChild(document.createTextNode(text));
        return line;
    }

    function emitToDanmaku(author, text) {
        if (!danmaku || isCardOpen()) return;
        try {
            danmaku.emit({
                render: () => liveMessage(author, text),
            });
        } catch (_) {}
    }

    function emitRandom() {
        if (!danmaku || !danmakuPool.length) return;
        var item = danmakuPool[Math.floor(Math.random() * danmakuPool.length)];
        emitToDanmaku(item.author, item.text);
    }

    function initDanmaku() {
        if (typeof Danmaku === "undefined" || danmaku) return;
        try {
            danmaku = new Danmaku({
                container: overlay,
                speed: 100,
            });
        } catch (_) {
            try {
                danmaku = new Danmaku({ container: overlay });
            } catch (_) {
                danmaku = null;
            }
        }
    }

    function fetchEntries() {
        return fetch("/api/guestbook").then((res) =>
            res.ok ? res.json() : [],
        );
    }

    function formatShortAgo(createdAt) {
        var secs = Math.max(
            0,
            Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000),
        );
        if (secs >= 86400) return `${Math.floor(secs / 86400)}d`;
        if (secs >= 3600) return `${Math.floor(secs / 3600)}h`;
        if (secs >= 60) return `${Math.floor(secs / 60)}min`;
        return "agora";
    }

    function buildEntryElement(entry) {
        var wrap = document.createElement("div");
        wrap.className = "gb-msg";
        wrap.setAttribute("data-id", String(entry.id));

        var header = document.createElement("div");
        header.className = "gb-msg-header";
        var author = document.createElement("span");
        author.className = "gb-msg-author";
        author.textContent = entry.authorName;
        var time = document.createElement("span");
        time.className = "gb-msg-time";
        time.textContent = formatShortAgo(entry.createdAt);
        header.appendChild(author);
        header.appendChild(time);

        var text = document.createElement("p");
        text.className = "gb-msg-text";
        text.textContent = entry.message;

        wrap.appendChild(header);
        wrap.appendChild(text);
        return wrap;
    }

    function textOf(root) {
        return root.textContent;
    }

    function loadInitialMessages() {
        messages.innerHTML = '<p class="gb-empty">carregando…</p>';
        fetchEntries()
            .then((entries) => {
                if (!Array.isArray(entries) || !entries.length) {
                    messages.innerHTML =
                        '<p class="gb-empty">Nenhuma mensagem ainda. Seja o primeiro!</p>';
                    return;
                }
                messages.innerHTML = "";
                for (var i = 0; i < entries.length; i++) {
                    var e = entries[i];
                    knownIds[String(e.id)] = true;
                    messages.appendChild(buildEntryElement(e));
                }
                messages.scrollTop = messages.scrollHeight;
            })
            .catch(() => {
                messages.innerHTML =
                    '<p class="gb-empty">Erro ao carregar.</p>';
            });
    }

    function pollNewMessages() {
        fetchEntries()
            .then((entries) => {
                if (!Array.isArray(entries)) return;
                for (var i = 0; i < entries.length; i++) {
                    var e = entries[i];
                    var id = String(e.id);
                    if (!knownIds[id]) {
                        knownIds[id] = true;
                        addToPool(e.authorName, e.message);
                        emitToDanmaku(e.authorName, e.message);
                        if (dialog.open) {
                            messages.appendChild(buildEntryElement(e));
                            messages.scrollTop = messages.scrollHeight;
                        }
                    }
                }
            })
            .catch(() => {});
    }

    function startPolling() {
        stopPolling();
        pollTimer = setInterval(pollNewMessages, POLL_MS);
    }

    function stopPolling() {
        if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
        }
    }

    function startLoop() {
        stopLoop();
        loopTimer = setInterval(emitRandom, LOOP_MS);
    }

    function stopLoop() {
        if (loopTimer) {
            clearInterval(loopTimer);
            loopTimer = null;
        }
    }

    function openDialog() {
        if (!dialog.open) loadInitialMessages();
        window.openWindow(dialog);
    }

    function closeDialog() {
        if (!dialog.open || dialog.classList.contains("is-closing")) return;
        var errEl = document.getElementById("gb-form-error");
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            dialog.close();
            form.reset();
            if (errEl) errEl.textContent = "";
            return;
        }
        dialog.classList.add("is-closing");
        setTimeout(() => {
            dialog.classList.remove("is-closing");
            if (dialog.open) dialog.close();
            form.reset();
            if (errEl) errEl.textContent = "";
        }, 150);
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", closeDialog);
    }

    dialog.addEventListener("cancel", (evt) => {
        evt.preventDefault();
        closeDialog();
    });

    dialog.addEventListener("close", () => {
        form.reset();
        var errEl = document.getElementById("gb-form-error");
        if (errEl) errEl.textContent = "";
    });

    document.addEventListener("htmx:afterRequest", (evt) => {
        if (!evt.detail?.xhr) return;
        var path = evt.detail.pathInfo ? evt.detail.pathInfo.requestPath : "";
        if (path !== "/api/guestbook") return;

        var btn = document.getElementById("gb-submit-btn");
        if (btn) btn.disabled = false;

        if (evt.detail.xhr.status >= 400) {
            try {
                var errData = JSON.parse(evt.detail.xhr.responseText);
                var errEl = document.getElementById("gb-form-error");
                if (errEl && errData.message)
                    errEl.textContent = errData.message;
            } catch (_) {}
            return;
        }

        var res = evt.detail.xhr.responseText;
        if (!res) return;

        var tmp = document.createElement("div");
        tmp.innerHTML = res;
        var el = tmp.querySelector(".gb-msg");
        if (!el) return;

        var id = el.getAttribute("data-id");
        if (id) knownIds[id] = true;

        var authorEl = el.querySelector(".gb-msg-author");
        var textEl = el.querySelector(".gb-msg-text");
        if (authorEl && textEl) {
            var author = authorEl.textContent;
            var text = textOf(textEl);
            addToPool(author, text);
            emitToDanmaku(author, text);
        }

        messages.appendChild(el);
        messages.scrollTop = messages.scrollHeight;
        form.reset();
        errEl = document.getElementById("gb-form-error");
        if (errEl) errEl.textContent = "";
    });

    function emitInitialAsDanmaku(entries) {
        if (!Array.isArray(entries) || !danmaku) return;
        var start = Math.max(0, entries.length - 10);
        for (var i = start; i < entries.length; i++) {
            var e = entries[i];
            knownIds[String(e.id)] = true;
            addToPool(e.authorName, e.message);
            emitToDanmaku(e.authorName, e.message);
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        initDanmaku();
        startLoop();
        syncDanmakuVisibility();

        if (card) {
            new MutationObserver(syncDanmakuVisibility).observe(card, {
                attributes: true,
                attributeFilter: ["hidden"],
            });
        }

        var openBtn = document.querySelector("#guestbook-open");
        if (openBtn) {
            openBtn.addEventListener("click", (evt) => {
                evt.preventDefault();
                openDialog();
            });
        }

        fetchEntries()
            .then((entries) => {
                emitInitialAsDanmaku(entries);
                startPolling();
            })
            .catch(() => {
                startPolling();
            });

        var observer = new MutationObserver(() => {
            if (dialog.open) {
                loadInitialMessages();
            }
        });
        observer.observe(dialog, {
            attributes: true,
            attributeFilter: ["open"],
        });
    });
})();
