(() => {
    const dataEl = document.getElementById("games-data");
    const grid = document.getElementById("flash-grid");
    const sentinel = document.getElementById("sentinel");
    const search = document.getElementById("search");
    const sort = document.getElementById("sort");
    const filter = document.getElementById("filter");
    const letters = document.getElementById("letters");
    const dialog = document.getElementById("player");
    const frame = document.getElementById("player-frame");
    const titleEl = document.getElementById("player-title");
    const closeBtn = document.getElementById("player-close");
    const back = document.getElementById("back");
    if (!dataEl || !grid || !sentinel) return;

    const games = JSON.parse(dataEl.textContent);
    const PAGE_SIZE = 24;
    const THUMB_BASE = "https://flash-games.io";
    const EMBED_BASE = "https://flash-games.io/";
    const normal = (text) =>
        text
            .toLowerCase()
            .normalize("NFD")
            .replace(/\p{Diacritic}/gu, "");
    const state = { query: "", sort: "az", category: "all", letter: "" };
    let view = [];
    let cursor = 0;

    function matches(game) {
        const title = normal(game.title);
        if (state.category === "classic" && !game.classic) return false;
        if (state.letter && !title.startsWith(state.letter)) return false;
        if (state.query && !title.includes(state.query)) return false;
        return true;
    }

    function rebuild() {
        view = games.filter(matches);
        const dir = state.sort === "za" ? -1 : 1;
        view.sort((a, b) => dir * a.title.localeCompare(b.title, "pt-BR"));
        grid.textContent = "";
        cursor = 0;
        loadMore();
    }

    function item(game) {
        const li = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "card";
        button.dataset.slug = game.slug;

        const img = document.createElement("img");
        img.src = THUMB_BASE + game.thumb;
        img.alt = "";
        img.width = 150;
        img.height = 150;
        img.loading = "lazy";

        const span = document.createElement("span");
        span.textContent = game.title;

        button.append(img, span);
        li.appendChild(button);
        return li;
    }

    function loadMore() {
        if (cursor >= view.length) {
            sentinel.textContent = view.length ? "fim" : "nada encontrado";
            return;
        }
        const frag = document.createDocumentFragment();
        for (const game of view.slice(cursor, cursor + PAGE_SIZE)) {
            frag.appendChild(item(game));
        }
        grid.appendChild(frag);
        cursor += Math.min(PAGE_SIZE, view.length - cursor);
        sentinel.textContent = `${cursor}/${view.length}`;
    }

    function openGame(slug, title) {
        if (!dialog) return;
        titleEl.textContent = title;
        frame.title = title;
        frame.src = `${EMBED_BASE}${slug}.embed`;
        dialog.showModal();
    }

    function closeGame() {
        if (!dialog?.open) return;
        frame.src = "about:blank";
        dialog.close();
    }

    grid.addEventListener("click", (event) => {
        const card = event.target.closest(".card");
        if (!card) return;
        const game = games.find((g) => g.slug === card.dataset.slug);
        if (game) openGame(game.slug, game.title);
    });

    search?.addEventListener("input", () => {
        state.query = normal(search.value.trim());
        rebuild();
    });

    sort?.addEventListener("change", () => {
        state.sort = sort.value;
        rebuild();
    });

    filter?.addEventListener("change", () => {
        state.category = filter.value;
        rebuild();
    });

    if (letters) {
        const options = ["todos", ..."abcdefghijklmnopqrstuvwxyz"];
        for (const option of options) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = option === "todos" ? "todos" : option;
            button.dataset.letter = option === "todos" ? "" : option;
            button.setAttribute(
                "aria-pressed",
                option === "todos" ? "true" : "false",
            );
            letters.appendChild(button);
        }
        letters.addEventListener("click", (event) => {
            const button = event.target.closest("button[data-letter]");
            if (!button) return;
            state.letter = button.dataset.letter;
            for (const other of letters.querySelectorAll("button")) {
                other.setAttribute("aria-pressed", "false");
            }
            button.setAttribute("aria-pressed", "true");
            rebuild();
        });
    }

    closeBtn?.addEventListener("click", closeGame);
    dialog?.addEventListener("close", () => {
        frame.src = "about:blank";
    });
    dialog?.addEventListener("click", (event) => {
        if (event.target === dialog) closeGame();
    });

    back?.addEventListener("click", () => {
        window.location.href = "/";
    });

    const observer = new IntersectionObserver(
        (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) loadMore();
        },
        { rootMargin: "300px" },
    );

    rebuild();
    observer.observe(sentinel);
})();
