import { getSql, runSqlFile } from "../lib/db.js";
import { esc } from "../lib/html.js";
import { formatShortAgo } from "../lib/time.js";

const EMOTICON_BASE = "/assets/images/emoticons/";

const EMOTICONS = {
    "😊": "smile.png",
    ":)": "smile.png",
    ":3": "smile.png",
    "😄": "laugh.png",
    "😃": "laugh.png",
    "😀": "laugh.png",
    ":D": "laugh.png",
    ":d": "laugh.png",
    "😉": "wink.gif",
    ";)": "wink.gif",
    "😮": "ooh.png",
    "😯": "ooh.png",
    "😨": "ooh.png",
    ":-O": "ooh.png",
    ":-o": "ooh.png",
    "😛": "tongue.png",
    "😋": "tongue.png",
    ":P": "tongue.png",
    ":p": "tongue.png",
    "(H)": "cool.png",
    "(h)": "cool.png",
    "B)": "cool.png",
    "😡": "angry.png",
    "💢": "angry.png",
    ":@": "angry.png",
    ":$": "blush.png",
    "😖": "erm.png",
    ":S": "erm.png",
    ":s": "erm.png",
    "☹️": "sad.png",
    "🙁": "sad.png",
    ":(": "sad.png",
    ":/": "sad.png",
    "😢": "cry.gif",
    "😭": "cry.gif",
    "😐": "what.png",
    "😑": "what.png",
    "😒": "what.png",
    "🙍": "what.png",
    ":|": "what.png",
    "👿": "devil.png",
    "😈": "devil.png",
    "👹": "devil.png",
    "(6)": "devil.png",
    "😇": "angel.png",
    "👼": "angel.png",
    "(A)": "angel.png",
    "(a)": "angel.png",
    "💕": "heart.png",
    "❤️": "heart.png",
    "(l)": "heart.png",
    "<3": "heart.png",
    "(L)": "heart.png",
    "💔": "broken.png",
    "(u)": "broken.png",
    "(U)": "broken.png",
    "👥": "msn.png",
    "(M)": "msn.png",
    "(m)": "msn.png",
    "🐱": "cat.png",
    "(@)": "cat.png",
    "🐶": "dog.png",
    "(&)": "dog.png",
    "🌜": "moon.png",
    "🌛": "moon.png",
    "(s)": "moon.png",
    "(S)": "moon.png",
    "⭐️": "star.png",
    "🌟": "star.png",
    "💫": "star.png",
    "✨": "star.png",
    "(*)": "star.png",
    "🎬": "filmstrip.png",
    "(~)": "filmstrip.png",
    "🎵": "note.png",
    "🎶": "note.png",
    "🎼": "note.png",
    "(8)": "note.png",
    "🌺": "rose.png",
    "🌹": "rose.png",
    "(f)": "rose.png",
    "(F)": "rose.png",
    "🥀": "wilted.png",
    "(W)": "wilted.png",
    "(w)": "wilted.png",
    "⏰": "clock.png",
    "⌚️": "clock.png",
    "🕒": "clock.png",
    "(o)": "clock.png",
    "(O)": "clock.png",
    "💋": "kiss.png",
    "💏": "kiss.png",
    "😗": "kiss.png",
    "😙": "kiss.png",
    "😚": "kiss.png",
    "(k)": "kiss.png",
    "(K)": "kiss.png",
    "🎁": "gift.png",
    "🎀": "gift.png",
    "💝": "gift.png",
    "(g)": "gift.png",
    "(G)": "gift.png",
    "🎂": "cake.gif",
    "(^)": "cake.gif",
    "📸": "camera.png",
    "📷": "camera.png",
    "📹": "camera.png",
    "🎥": "camera.png",
    "(P)": "camera.png",
    "💡": "lightbulb.png",
    "(I)": "lightbulb.png",
    "(i)": "lightbulb.png",
    "☕️": "coffee.png",
    "(c)": "coffee.png",
    "(C)": "coffee.png",
    "📞": "telephone.png",
    "(T)": "telephone.png",
    "(t)": "telephone.png",
    "🤗": "hugl.png",
    "({)": "hugl.png",
    "(})": "hugr.png",
    "🍺": "beer.png",
    "(b)": "beer.png",
    "(B)": "beer.png",
    "🍸": "cocktail.png",
    "(D)": "cocktail.png",
    "(d)": "cocktail.png",
    "👦": "guy.png",
    "(z)": "guy.png",
    "(Z)": "guy.png",
    "👧": "girl.png",
    "(X)": "girl.png",
    "(x)": "girl.png",
    "👍": "thup.png",
    "(y)": "thup.png",
    "(Y)": "thup.png",
    "👎": "thdown.png",
    "(N)": "thdown.png",
    "(n)": "thdown.png",
    "🦇": "bat.gif",
    "🧛": "bat.gif",
    ":[": "bat.gif",
    "☀️": "sun.png",
    "🌞": "sun.png",
    "(#)": "sun.png",
    "🌈": "rainbow.png",
    "(r)": "rainbow.png",
    "(R)": "rainbow.png",
    "🤐": "zipit.gif",
    "😶": "zipit.gif",
    ":-#": "zipit.gif",
    "😠": "mad.gif",
    "8o|": "mad.gif",
    "8O|": "mad.gif",
    "🤓": "nerd.gif",
    "8-|": "nerd.gif",
    "🤨": "sarcasm.gif",
    "😏": "sarcasm.gif",
    "^o)": "sarcasm.gif",
    "^O)": "sarcasm.gif",
    ":-*": "secret.gif",
    "🤢": "sick.gif",
    "🤒": "sick.gif",
    "😷": "sick.gif",
    "🤕": "sick.gif",
    "🤮": "sick.gif",
    "+o(": "sick.gif",
    "+O(": "sick.gif",
    "🐌": "snail.gif",
    "(sn)": "snail.gif",
    "(SN)": "snail.gif",
    "🐢": "turtle.gif",
    "(tu)": "turtle.gif",
    "(TU)": "turtle.gif",
    "🍽": "plate.gif",
    "(pl)": "plate.gif",
    "(PL)": "plate.gif",
    "🍜": "chops.gif",
    "(||)": "chops.gif",
    "🍕": "pizza.gif",
    "(pi)": "pizza.gif",
    "(PI)": "pizza.gif",
    "⚽️": "a3.gif",
    "(so)": "a3.gif",
    "(SO)": "a3.gif",
    "🚘": "car.gif",
    "🚗": "car.gif",
    "(AU)": "car.gif",
    "(au)": "car.gif",
    "✈️": "plane.gif",
    "(ap)": "plane.gif",
    "(AP)": "plane.gif",
    "🌂": "umbrella.gif",
    "☂️": "umbrella.gif",
    "☔️": "umbrella.gif",
    "(UM)": "umbrella.gif",
    "(um)": "umbrella.gif",
    "🏖️": "island.gif",
    "(ip)": "island.gif",
    "(IP)": "island.gif",
    "💻": "computer.gif",
    "(CO)": "computer.gif",
    "(co)": "computer.gif",
    "📱": "mobile.gif",
    "(mp)": "mobile.gif",
    "(MP)": "mobile.gif",
    "(BRB)": "brb.gif",
    "(brb)": "brb.gif",
    "(st)": "storm.gif",
    "(ST)": "storm.gif",
    "✋": "hi5.gif",
    "(H5)": "hi5.gif",
    "(h5)": "hi5.gif",
    "💵": "coins.gif",
    "💴": "coins.gif",
    "💶": "coins.gif",
    "💷": "coins.gif",
    "💰": "coins.gif",
    "💸": "coins.gif",
    "(mo)": "coins.gif",
    "(MO)": "coins.gif",
    "🐏": "sheep.gif",
    "🐑": "sheep.gif",
    "(BAH)": "sheep.gif",
    "(bah)": "sheep.gif",
    "🤷": "huh.gif",
    ":^)": "huh.gif",
    "🤔": "thinking.gif",
    "*-)": "thinking.gif",
    "⚡️": "lightning.gif",
    "(li)": "lightning.gif",
    "(LI)": "lightning.gif",
    "🎉": "party.gif",
    "🎊": "party.gif",
    "<:o)": "party.gif",
    "<:O)": "party.gif",
    "🙄": "eyeroll.gif",
    "8-)": "eyeroll.gif",
    "😫": "sleepy.gif",
    "😩": "sleepy.gif",
    "😪": "sleepy.gif",
    "|-)": "sleepy.gif",
};

function escRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const EMOTICON_LOOKUP = {};
for (const [alias, file] of Object.entries(EMOTICONS)) {
    EMOTICON_LOOKUP[esc(alias)] = file;
    const lower = esc(alias.toLowerCase());
    if (!EMOTICON_LOOKUP[lower]) EMOTICON_LOOKUP[lower] = file;
}

const EMOTICON_PATTERN = new RegExp(
    Object.keys(EMOTICON_LOOKUP)
        .map(escRegExp)
        .sort((a, b) => b.length - a.length)
        .join("|"),
    "g",
);

function renderMessageHtml(message) {
    return esc(message).replace(EMOTICON_PATTERN, (match) => {
        const file =
            EMOTICON_LOOKUP[match] || EMOTICON_LOOKUP[match.toLowerCase()];
        if (!file) return match;
        return `<img class="gb-emoji" src="${EMOTICON_BASE}${file}" alt="${match}" width="19" height="19" loading="lazy">`;
    });
}

const CACHE_TTL_MS = 15_000;
const RATE_LIMIT_WINDOW_SECS = 15;
const RATE_LIMIT_MAX = 1;
const MAX_MESSAGE_LENGTH = 280;
const MAX_AUTHOR_LENGTH = 30;

let schemaReady = false;

const cache = { entries: null, fetchedAt: 0 };

async function ensureSchema() {
    if (schemaReady) return;
    await runSqlFile("guestbook_entries.sql");
    await runSqlFile("guestbook_rate_limits.sql");
    await runSqlFile("check_guestbook_rate_limit.sql");
    schemaReady = true;
}

async function checkRateLimit(clientKey) {
    try {
        await ensureSchema();
        const [row] =
            await getSql()`select * from check_guestbook_rate_limit(${clientKey}, ${RATE_LIMIT_MAX}, ${RATE_LIMIT_WINDOW_SECS})`;
        return {
            allowed: row.allowed === true,
            retryAfterSecs: Number(row.retry_after_secs) || 0,
        };
    } catch (error) {
        console.warn("guestbook rate limit check failed", {
            error: error.message,
        });
        return { allowed: true, retryAfterSecs: 0 };
    }
}

async function getRecentEntries() {
    if (cache.entries && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
        return cache.entries;
    }
    await ensureSchema();
    const db = getSql();
    const rows = await db`
        select id, author_name, message, created_at
        from guestbook_entries
        order by created_at desc
        limit 50
    `;
    const entries = rows.map(mapEntry);
    cache.entries = entries;
    cache.fetchedAt = Date.now();
    return entries;
}

function invalidateCache() {
    cache.entries = null;
    cache.fetchedAt = 0;
}

async function insertEntry(authorName, message, deviceHash) {
    await ensureSchema();
    const db = getSql();
    const [row] = await db`
        insert into guestbook_entries (author_name, message, device_hash)
        values (${authorName}, ${message}, ${deviceHash})
        returning id, author_name, message, created_at
    `;
    invalidateCache();
    return mapEntry(row);
}

function mapEntry(row) {
    return {
        id: Number(row.id),
        authorName: row.author_name,
        message: row.message,
        createdAt: new Date(row.created_at).toISOString(),
    };
}

function renderEntryHtml(entry) {
    return `<div class="gb-msg" data-id="${entry.id}">
        <div class="gb-msg-header">
            <span class="gb-msg-author">${esc(entry.authorName)}</span>
            <span class="gb-msg-time">${esc(formatShortAgo(entry.createdAt))}</span>
        </div>
        <p class="gb-msg-text">${renderMessageHtml(entry.message)}</p>
    </div>`;
}

function renderHtml(entries) {
    if (!entries.length) {
        return `<p class="gb-empty">Nenhuma mensagem ainda. Seja o primeiro!</p>`;
    }
    return entries.map(renderEntryHtml).join("");
}

function validateInput(body) {
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const authorName =
        typeof body.authorName === "string" && body.authorName.trim()
            ? body.authorName.trim()
            : "Anônimo";

    if (!message) {
        return {
            ok: false,
            code: "MESSAGE_EMPTY",
            message: "Escreva uma mensagem.",
        };
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
        return {
            ok: false,
            code: "MESSAGE_TOO_LONG",
            message: `Máximo de ${MAX_MESSAGE_LENGTH} caracteres.`,
        };
    }
    if (authorName.length > MAX_AUTHOR_LENGTH) {
        return {
            ok: false,
            code: "AUTHOR_TOO_LONG",
            message: `Nome máximo de ${MAX_AUTHOR_LENGTH} caracteres.`,
        };
    }
    return { ok: true, authorName, message };
}

export {
    checkRateLimit,
    getRecentEntries,
    insertEntry,
    renderEntryHtml,
    renderHtml,
    validateInput,
};
