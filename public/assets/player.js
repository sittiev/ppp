(() => {
    var PREVIEW_LIMIT_MS = 30000;

    var lastPreview = "";
    var lastVideoId = "";
    var pendingYoutubeId = "";
    var progressTimer = null;
    var elapsed = 0;
    var duration = 0;
    var muted = true;
    var soundUnlocked = false;

    function fmt(ms) {
        var s = Math.floor(ms / 1000);
        var m = Math.floor(s / 60);
        var sec = s % 60;
        return `${m}:${sec < 10 ? `0${sec}` : sec}`;
    }

    function setText(id, value) {
        var el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    function renderBar() {
        var pct = duration > 0 ? (elapsed / duration) * 100 : 0;
        var outer = document.getElementById("np-progress");
        var bar = document.getElementById("np-progress-bar");
        if (outer) {
            var label = String(Math.round(pct));
            if (bar) bar.style.width = `${label}%`;
            outer.setAttribute("aria-valuenow", label);
        }
    }

    function startProgress(dur, initialElapsed) {
        clearInterval(progressTimer);
        elapsed = initialElapsed || 0;
        duration = dur;
        setText("np-total", fmt(dur));
        setText("np-elapsed", fmt(elapsed));
        renderBar();
        progressTimer = setInterval(() => {
            elapsed += 1000;
            if (duration > 0 && elapsed >= duration) {
                elapsed = duration;
                clearInterval(progressTimer);
            } else if (pendingYoutubeId && elapsed >= PREVIEW_LIMIT_MS) {
                var handoffId = pendingYoutubeId;
                pendingYoutubeId = "";
                playYoutube(handoffId, duration, elapsed);
                return;
            }
            setText("np-elapsed", fmt(elapsed));
            renderBar();
        }, 1000);
    }

    function youtubeEmbedUrl(videoId, startSecs) {
        return (
            "https://www.youtube.com/embed/" +
            encodeURIComponent(videoId) +
            "?autoplay=1&rel=0&enablejsapi=1&start=" +
            Math.max(0, Math.floor(startSecs || 0)) +
            "&mute=" +
            (muted ? "1" : "0") +
            "&origin=" +
            encodeURIComponent(window.location.origin)
        );
    }

    function sendYtCommand(func) {
        var yt = document.getElementById("np-yt");
        if (!yt?.contentWindow || !yt.src) return false;
        yt.contentWindow.postMessage(
            JSON.stringify({ event: "command", func: func, args: [] }),
            "https://www.youtube.com",
        );
        return true;
    }

    function ytPlay(videoId, startSecs) {
        var yt = document.getElementById("np-yt");
        if (yt) yt.src = youtubeEmbedUrl(videoId, startSecs);
    }

    function ytStop() {
        var yt = document.getElementById("np-yt");
        if (yt) yt.removeAttribute("src");
    }

    function ytSetMuted(isMuted) {
        sendYtCommand(isMuted ? "mute" : "unMute");
    }

    function stopMedia() {
        var audio = document.getElementById("np-audio");
        if (audio) {
            audio.pause();
            audio.removeAttribute("src");
        }
        ytStop();
        pendingYoutubeId = "";
        clearInterval(progressTimer);
    }

    function isSameTrackResponse(html) {
        if (typeof html !== "string") return false;
        var match = /data-track-key="([^"]*)"/.exec(html);
        if (!match) return false;
        var incoming = match[1]
            .replace(/&quot;/g, '"')
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&amp;/g, "&");
        var current = document.querySelector(".np-track");
        if (!current) return false;
        return current.dataset.trackKey === incoming;
    }

    function isEmptyResponse(html) {
        if (typeof html !== "string") return false;
        if (!html.includes('class="np-empty"')) return false;
        return Boolean(document.querySelector(".np-empty .np-dots"));
    }

    function playYoutube(videoId, dur, elapsedMs) {
        var audio = document.getElementById("np-audio");
        if (audio) {
            audio.pause();
            audio.removeAttribute("src");
        }
        lastVideoId = videoId;
        lastPreview = "";
        pendingYoutubeId = "";
        ytPlay(videoId, elapsedMs / 1000);
        startProgress(dur, elapsedMs);
    }

    function playPreview(preview, dur, elapsedMs, handoffVideoId) {
        var audio = document.getElementById("np-audio");
        ytStop();
        lastVideoId = "";
        lastPreview = preview;
        pendingYoutubeId = handoffVideoId || "";
        if (elapsedMs >= PREVIEW_LIMIT_MS) {
            if (handoffVideoId) {
                playYoutube(handoffVideoId, dur, elapsedMs);
                return;
            }
            if (audio) {
                audio.pause();
                audio.removeAttribute("src");
            }
            clearInterval(progressTimer);
            elapsed = PREVIEW_LIMIT_MS;
            duration = dur;
            var outer = document.getElementById("np-progress");
            var bar = document.getElementById("np-progress-bar");
            if (outer) {
                if (bar) bar.style.width = "100%";
                outer.setAttribute("aria-valuenow", "100");
            }
            setText("np-elapsed", fmt(PREVIEW_LIMIT_MS));
            setText("np-total", fmt(dur));
            return;
        }
        if (!audio) return;
        audio.muted = muted;
        audio.src = preview;
        try {
            audio.currentTime = elapsedMs / 1000;
        } catch (_e) {}
        audio.play().catch(() => {});
        startProgress(dur, elapsedMs);
    }

    function init() {
        updatePlayer();
    }

    function updatePlayer() {
        var trackEl = document.querySelector(".np-track");
        var progressWrap = document.getElementById("np-progress-wrap");

        if (!trackEl) {
            if (progressWrap) progressWrap.hidden = true;
            lastPreview = "";
            lastVideoId = "";
            stopMedia();
            return;
        }

        var preview = trackEl.dataset.preview || "";
        var videoId = trackEl.dataset.videoId || "";
        var dur = parseInt(trackEl.dataset.duration, 10) || 0;
        var elapsedMs = parseInt(trackEl.dataset.elapsed, 10) || 0;

        if (progressWrap) progressWrap.hidden = false;

        if (preview && elapsedMs < PREVIEW_LIMIT_MS) {
            if (preview !== lastPreview)
                playPreview(preview, dur, elapsedMs, videoId);
            return;
        }

        if (videoId) {
            if (videoId !== lastVideoId) playYoutube(videoId, dur, elapsedMs);
            return;
        }

        if (preview) {
            if (preview !== lastPreview)
                playPreview(preview, dur, elapsedMs, "");
            return;
        }

        lastPreview = "";
        lastVideoId = "";
        stopMedia();
        if (progressWrap) progressWrap.hidden = true;
    }

    function updateClock() {
        var now = new Date();
        var date = now.toLocaleDateString("pt-BR", {
            timeZone: "America/Sao_Paulo",
            weekday: "short",
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
        var time = now.toLocaleTimeString("pt-BR", {
            timeZone: "America/Sao_Paulo",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
        });
        var location =
            window.innerWidth <= 480 ? "" : "Brasil, Rio de Janeiro · ";
        document.getElementById("clock").textContent =
            `${location + date} · ${time}`;
    }

    window.updatePlayer = updatePlayer;
    var npBody = document.getElementById("np-body");
    if (npBody)
        npBody.addEventListener("htmx:beforeSwap", (evt) => {
            var detail = evt.detail || {};
            if (
                isSameTrackResponse(detail.serverResponse) ||
                isEmptyResponse(detail.serverResponse)
            )
                evt.preventDefault();
        });

    function initAudioUnlock() {
        document.addEventListener("pointerdown", unlockAudioOnce, {
            once: true,
        });
        document.addEventListener("keydown", unlockAudioOnce, { once: true });
    }

    function unlockAudioOnce() {
        if (soundUnlocked) return;
        soundUnlocked = true;
        muted = false;
        var audio = document.getElementById("np-audio");
        if (audio) audio.muted = false;
        ytSetMuted(false);
        if (lastVideoId) {
            var yt = document.getElementById("np-yt");
            if (yt?.src) yt.src = youtubeEmbedUrl(lastVideoId, elapsed / 1000);
        }
        if (audio?.getAttribute("src")) audio.play().catch(() => {});
    }

    updateClock();
    setInterval(updateClock, 1000);
    init();
    initAudioUnlock();
})();
