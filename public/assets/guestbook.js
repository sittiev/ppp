(() => {
    var POLL_MS = 30000;
    var LOOP_MS = 8000;
    var RECENT_KEY = "gb-recent-emoticons";
    var RECENT_MAX = 11;
    var EMOTICON_BASE = "/assets/images/emoticons/";

    var dialog = document.getElementById("guestbook-dialog");
    var overlay = document.getElementById("gb-danmaku-overlay");
    var messages = document.getElementById("gb-messages");
    var form = document.getElementById("guestbook-form");
    var closeBtn = document.getElementById("gb-dialog-close");
    var emojiBtn = document.getElementById("gb-emoji-btn");
    var emojiPanel = document.getElementById("gb-emoji-panel");
    var emojiRecent = document.getElementById("gb-emoji-recent");
    var emojiPinned = document.getElementById("gb-emoji-pinned");
    var textarea = document.getElementById("gb-message");

    if (!dialog || !overlay || !messages || !form) return;

    var danmaku = null;
    var pollTimer = null;
    var loopTimer = null;
    var knownIds = {};
    var danmakuPool = [];

    function escapeRegExp(text) {
        return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    var emoticonMap =
        typeof window.GB_EMOTICONS === "object" && window.GB_EMOTICONS
            ? window.GB_EMOTICONS
            : {};
    var pinnedAliases = Array.isArray(window.GB_PINNED_EMOTICONS)
        ? window.GB_PINNED_EMOTICONS
        : [];
    var emoticonLookup = {};
    var emoticonPattern = null;

    (function buildEmoticons() {
        var aliases = Object.keys(emoticonMap);
        if (!aliases.length) return;
        for (var i = 0; i < aliases.length; i++) {
            emoticonLookup[aliases[i]] = emoticonMap[aliases[i]];
            var lower = aliases[i].toLowerCase();
            if (!emoticonLookup[lower])
                emoticonLookup[lower] = emoticonMap[aliases[i]];
        }
        var keys = Object.keys(emoticonLookup).sort(
            (a, b) => b.length - a.length,
        );
        emoticonPattern = new RegExp(keys.map(escapeRegExp).join("|"), "g");
    })();

    function emoticonImg(alias, file) {
        var img = document.createElement("img");
        img.className = "gb-emoji";
        img.src = EMOTICON_BASE + file;
        img.alt = alias;
        img.width = 19;
        img.height = 19;
        img.loading = "lazy";
        img.draggable = false;
        return img;
    }

    function appendEmoticons(parent, text) {
        if (!emoticonPattern) {
            parent.textContent = text;
            return;
        }
        emoticonPattern.lastIndex = 0;
        var last = 0;
        var match = emoticonPattern.exec(text);
        while (match !== null) {
            if (match.index > last) {
                parent.appendChild(
                    document.createTextNode(text.slice(last, match.index)),
                );
            }
            var file =
                emoticonLookup[match[0]] ||
                emoticonLookup[match[0].toLowerCase()];
            if (file) {
                parent.appendChild(emoticonImg(match[0], file));
            } else {
                parent.appendChild(document.createTextNode(match[0]));
            }
            last = match.index + match[0].length;
            match = emoticonPattern.exec(text);
        }
        if (last < text.length) {
            parent.appendChild(document.createTextNode(text.slice(last)));
        }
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
        appendEmoticons(line, text);
        return line;
    }

    function emitToDanmaku(author, text) {
        if (!danmaku) return;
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
        appendEmoticons(text, entry.message);

        wrap.appendChild(header);
        wrap.appendChild(text);
        return wrap;
    }

    function restoreAliases(root) {
        var imgs = root.querySelectorAll("img.gb-emoji");
        for (var i = 0; i < imgs.length; i++) {
            imgs[i].replaceWith(
                document.createTextNode(imgs[i].getAttribute("alt") || ""),
            );
        }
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

    function getRecent() {
        try {
            var saved = JSON.parse(localStorage.getItem(RECENT_KEY));
            if (!Array.isArray(saved)) return [];
            return saved.filter(
                (alias) => typeof alias === "string" && emoticonLookup[alias],
            );
        } catch (_) {
            return [];
        }
    }

    function saveRecent(alias) {
        var list = getRecent().filter((item) => item !== alias);
        list.unshift(alias);
        try {
            localStorage.setItem(
                RECENT_KEY,
                JSON.stringify(list.slice(0, RECENT_MAX)),
            );
        } catch (_) {}
        renderPicker();
    }

    function insertAlias(alias) {
        if (!textarea) return;
        var value = textarea.value;
        var start =
            typeof textarea.selectionStart === "number"
                ? textarea.selectionStart
                : value.length;
        var end =
            typeof textarea.selectionEnd === "number"
                ? textarea.selectionEnd
                : value.length;
        textarea.value = value.slice(0, start) + alias + value.slice(end);
        textarea.focus();
        try {
            textarea.setSelectionRange(
                start + alias.length,
                start + alias.length,
            );
        } catch (_) {}
        saveRecent(alias);
    }

    function emojiCell(alias) {
        var file = emoticonLookup[alias];
        if (!file) return null;
        var cell = document.createElement("button");
        cell.type = "button";
        cell.className = "gb-emoji-cell";
        cell.title = alias;
        cell.setAttribute("aria-label", `Emoticon ${alias}`);
        cell.appendChild(emoticonImg(alias, file));
        cell.addEventListener("click", () => insertAlias(alias));
        return cell;
    }

    function renderPicker() {
        if (!emojiRecent || !emojiPinned) return;
        emojiRecent.innerHTML = "";
        var recent = getRecent();
        if (!recent.length) {
            var hint = document.createElement("span");
            hint.className = "gb-emoji-hint";
            hint.textContent = "Os que você usar aparecem aqui.";
            emojiRecent.appendChild(hint);
        }
        for (var i = 0; i < recent.length; i++) {
            var recentCell = emojiCell(recent[i]);
            if (recentCell) emojiRecent.appendChild(recentCell);
        }
        emojiPinned.innerHTML = "";
        for (var j = 0; j < pinnedAliases.length; j++) {
            var pinnedCell = emojiCell(pinnedAliases[j]);
            if (pinnedCell) emojiPinned.appendChild(pinnedCell);
        }
    }

    function togglePicker(open) {
        if (!emojiPanel || !emojiBtn) return;
        var willOpen = typeof open === "boolean" ? open : emojiPanel.hidden;
        emojiPanel.hidden = !willOpen;
        emojiBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    }

    if (emojiBtn && emojiPanel && emoticonPattern) {
        renderPicker();
        emojiBtn.addEventListener("click", (evt) => {
            evt.stopPropagation();
            togglePicker();
        });
        document.addEventListener("click", (evt) => {
            if (
                !emojiPanel.hidden &&
                !emojiPanel.contains(evt.target) &&
                evt.target !== emojiBtn &&
                !emojiBtn.contains(evt.target)
            ) {
                togglePicker(false);
            }
        });
        document.addEventListener("keydown", (evt) => {
            if (evt.key === "Escape" && !emojiPanel.hidden) {
                togglePicker(false);
            }
        });
        form.addEventListener("submit", () => togglePicker(false));
    } else if (emojiBtn) {
        emojiBtn.hidden = true;
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", closeDialog);
    }

    dialog.addEventListener("cancel", (evt) => {
        evt.preventDefault();
        closeDialog();
    });

    dialog.addEventListener("close", () => {
        togglePicker(false);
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
            var text = restoreAliases(textEl);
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
