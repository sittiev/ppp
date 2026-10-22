(() => {
    var PREVIEW_LIMIT_MS = 30000;

    var lastPreview = "";
    var lastVideoId = "";
    var pendingYoutubeId = "";
    var progressTimer = null;
    var elapsed = 0;
    var duration = 0;
    var muted = true;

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
        if (outer) {
            outer.value = String(Math.round(pct));
            outer.setAttribute("aria-valuenow", String(Math.round(pct)));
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

    function youtubeEmbedUrl(videoId, startSecs, isMuted) {
        return (
            "https://www.youtube.com/embed/" +
            encodeURIComponent(videoId) +
            "?autoplay=1&rel=0&start=" +
            Math.max(0, Math.floor(startSecs || 0)) +
            "&mute=" +
            (isMuted ? "1" : "0")
        );
    }

    function stopMedia() {
        var audio = document.getElementById("np-audio");
        var ytWrap = document.getElementById("np-yt-wrap");
        var yt = document.getElementById("np-yt");
        if (audio) {
            audio.pause();
            audio.removeAttribute("src");
        }
        if (yt) yt.removeAttribute("src");
        if (ytWrap) ytWrap.hidden = true;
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

    function playYoutube(videoId, dur, elapsedMs) {
        var audio = document.getElementById("np-audio");
        var ytWrap = document.getElementById("np-yt-wrap");
        var yt = document.getElementById("np-yt");
        if (audio) {
            audio.pause();
            audio.removeAttribute("src");
        }
        lastVideoId = videoId;
        lastPreview = "";
        pendingYoutubeId = "";
        if (yt) {
            yt.src = youtubeEmbedUrl(videoId, elapsedMs / 1000, muted);
            if (ytWrap) ytWrap.hidden = true;
        }
        startProgress(dur, elapsedMs);
    }

    function playPreview(preview, dur, elapsedMs, handoffVideoId) {
        var audio = document.getElementById("np-audio");
        var ytWrap = document.getElementById("np-yt-wrap");
        var yt = document.getElementById("np-yt");
        if (yt) yt.removeAttribute("src");
        if (ytWrap) ytWrap.hidden = true;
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
            if (outer) {
                outer.value = "100";
                outer.setAttribute("aria-valuenow", "100");
            }
            setText("np-elapsed", fmt(PREVIEW_LIMIT_MS));
            setText("np-total", fmt(dur));
            return;
        }
        if (!audio) return;
        audio.muted = muted;
        var npVolume = document.getElementById("np-volume");
        if (npVolume) audio.volume = Number(npVolume.value) / 100;
        audio.src = preview;
        try {
            audio.currentTime = elapsedMs / 1000;
        } catch (_e) {}
        audio.play().catch(() => {});
        startProgress(dur, elapsedMs);
    }

    function updatePlayer() {
        var trackEl = document.querySelector(".np-track");
        var progressWrap = document.getElementById("np-progress-wrap");

        if (!trackEl) {
            if (progressWrap) progressWrap.hidden = true;
            lastPreview = "";
            lastVideoId = "";
            stopMedia();
            updateNpMuteButton();
            return;
        }

        var preview = trackEl.dataset.preview || "";
        var videoId = trackEl.dataset.videoId || "";
        var dur = parseInt(trackEl.dataset.duration, 10) || 0;
        var elapsedMs = parseInt(trackEl.dataset.elapsed, 10) || 0;

        if (progressWrap) progressWrap.hidden = false;

        if (preview && elapsedMs < PREVIEW_LIMIT_MS) {
            updateNpMuteButton();
            if (preview !== lastPreview)
                playPreview(preview, dur, elapsedMs, videoId);
            return;
        }

        if (videoId) {
            updateNpMuteButton();
            if (videoId !== lastVideoId) playYoutube(videoId, dur, elapsedMs);
            return;
        }

        if (preview) {
            updateNpMuteButton();
            if (preview !== lastPreview)
                playPreview(preview, dur, elapsedMs, "");
            return;
        }

        lastPreview = "";
        lastVideoId = "";
        stopMedia();
        if (progressWrap) progressWrap.hidden = true;
        updateNpMuteButton();
    }

    function updateNpMuteButton() {
        var btn = document.getElementById("np-mute");
        if (!btn) return;
        var onIcon = btn.querySelector(".np-icon-volume");
        var offIcon = btn.querySelector(".np-icon-muted");
        if (onIcon) onIcon.hidden = muted;
        if (offIcon) offIcon.hidden = !muted;
        btn.setAttribute("aria-label", muted ? "Ativar som" : "Silenciar");
        btn.setAttribute("aria-pressed", String(muted));
        btn.classList.toggle("is-active", !muted);
    }

    function toggleSound() {
        muted = !muted;
        var audio = document.getElementById("np-audio");
        var yt = document.getElementById("np-yt");
        if (audio) audio.muted = muted;
        if (yt?.src && lastVideoId) {
            yt.src = youtubeEmbedUrl(lastVideoId, elapsed / 1000, muted);
        }
        updateNpMuteButton();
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

    document.addEventListener("input", (event) => {
        if (event.target?.id !== "np-volume") return;
        var audio = document.getElementById("np-audio");
        if (!audio) return;
        audio.volume = Number(event.target.value) / 100;
        if (audio.muted && Number(event.target.value) > 0) {
            muted = false;
            audio.muted = false;
            updateNpMuteButton();
        }
    });

    window.updatePlayer = updatePlayer;
    window.toggleNpSound = toggleSound;

    var npBody = document.getElementById("np-body");
    if (npBody)
        npBody.addEventListener("htmx:beforeSwap", (evt) => {
            var detail = evt.detail || {};
            if (isSameTrackResponse(detail.serverResponse))
                evt.preventDefault();
        });

    updateClock();
    setInterval(updateClock, 1000);
})();
