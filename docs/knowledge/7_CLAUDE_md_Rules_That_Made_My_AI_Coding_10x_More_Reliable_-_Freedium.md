# 7 CLAUDE.md Rules That Made My AI Coding 10x More Reliable - Freedium

**What's in This Post**

1.  Why Most CLAUDE.md Files Don't Work
2.  Seven Rules
3.  Before & After: A Real Trim
4.  The Bottom Line

I spent months convinced my CLAUDE.md was making Claude *worse*. Every rule I added seemed to make compliance drop. Claude would start a session strong, then halfway through forget our conventions, ignore my "NEVER do X" warnings, and confidently produce code I'd explicitly ruled out.

Turns out I was making the same mistakes most teams make. The CLAUDE.md was 350 lines. Half of it was redundant with our linter. A third was vague directives Claude couldn't act on. The rest was buried under so much noise that the rules I actually cared about got filtered out.

After a brutal trim and seven specific rules, my CLAUDE.md works. Claude follows my conventions across long sessions. The team's standards apply uniformly. Onboarding new engineers takes less time because the file actually documents what matters.

Here are the seven rules. Each one solves a specific failure mode.

### Why Most CLAUDE.md Files Don't Work

Anthropic's own documentation puts it bluntly: **"Bloated CLAUDE.md files cause Claude to ignore your actual instructions."**

There's a measurable reason. Claude Code's system prompt already consumes ~50 of the 150–200 effective instruction slots before compliance starts degrading. That leaves around 100 slots for your rules. Past that, Claude doesn't treat everything as a persistent command — it filters. The rules that survive are the ones that look most relevant to the current task.

You can observe this directly. Add *"always address me as Captain"* to your CLAUDE.md and watch how many messages pass before Claude stops doing it. When it disappears, every rule near it has lost influence too.

Compliance for CLAUDE.md instructions sits around **70%**. For style preferences, that's acceptable. For *"don't push to main"* or *"don't delete production data"*, 70% compliance is a production incident waiting to happen.

The seven rules below are about (a) keeping the file inside the slot budget, (b) writing rules in a form Claude actually follows, and © using the right tool for the job — markdown for guidance, settings for enforcement.

  ![None](https://freedium-mirror.cfd/img/700/1*aip2bAL2peLnVyey2aYc7w.png)

### Rule 1 — Keep It Under 200 Lines

**The mistake:** Treating CLAUDE.md as a comprehensive style manual.

**Why it fails:** Every line you add dilutes every other line. Past ~200 lines, Claude's compliance drops sharply. The file gets ignored not because Claude is ignoring you — because it's drowning in context.

**The fix:** For each line, ask one question: *"Would removing this cause Claude to make mistakes?"* If not, cut it.

Most teams find that 60–120 lines is the sweet spot. My current CLAUDE.md across multiple production projects sits at 60–80 lines. That's not a constraint; it's the upper limit before things break.

What to cut first:

-   Style rules your linter already enforces (Prettier, Black, ESLint)

-   Generic best practices Claude already knows
-   Vague directives like *"write clean code"* or *"follow SOLID"*

-   Anything that hasn't caused a real bug

What to keep:

-   Conventions Claude consistently gets wrong

-   Domain-specific rules (your auth flow, your data model)
-   Verification steps that catch mistakes

-   Stack version pins

> ***Test:*** If you removed a rule, would Claude make a mistake within a week? If not, it's not earning its line.

### Rule 2 — Tell Claude What To Do (Not What Not To Do)

**The mistake:** Writing rules as *"NEVER do X"* in all caps, expecting compliance.

**Why it fails:** LLMs respond to clarity, not volume. *"YOU MUST NEVER X"* lands no better than *"don't X"* — and worse than *"always Y."* Negative directives also force Claude to think about the forbidden thing, which sometimes triggers it.

**The fix:** Convert every *don't* into a *do*. Frame rules as positive instructions toward the right behavior.

  ![None](https://freedium-mirror.cfd/img/700/1*0tzEyzR-CNYJjwd9f_7R3Q.png)

Reserve the small set of `Don'ts` for things Claude consistently does wrong despite positive framing. Mine has three: "Don't use `print()`. Don't bundle multi-file commits. Don't add Co-Authored-By." These are targeted, actionable, and don't get filtered.

### Rule 3 — Pin Versions, Not Defaults

**The mistake:** Writing *"we use FastAPI and Pydantic."*

**Why it fails:** Every LLM has a training cutoff. Without a pinned version, Claude generates code against whatever version dominated its training data — usually 6–12 months stale. That means deprecated decorators, removed flags, syntax that errors at runtime.

**The fix:** Pin the major and minor version of every framework that matters. Be specific.

The parenthetical hints are the magic. They steer Claude toward the *current* idiom for each library. Without them, you'll see SQLAlchemy 1.x patterns, deprecated Pydantic v1 validators, and FastAPI startup events from 2022.

For libraries that move fast, this rule alone eliminates the most common hallucination class.

### Rule 4 — Reference, Don't Embed

**The mistake:** Using `@docs/architecture.md` to embed entire docs files into your CLAUDE.md.

**Why it fails:** `@-imports` load the *entire referenced file* into every prompt. A 500-line architecture doc embedded in CLAUDE.md eats your token budget before the conversation starts. Claude reads the whole thing, every session, whether it's relevant or not.

**The fix:** Reference docs by path; let Claude read them on demand.

Claude reads these files only when it enters that part of the codebase. The token cost moves from "every conversation" to "only when needed." That's the entire game.

The `@-import` syntax has its place — for short, always-relevant additions like a personal-overrides file. But for anything 50+ lines, reference and let Claude pull it in lazily.

### Rule 5 — Add Verification Steps

**The mistake:** Writing rules that assume Claude will verify its own work.

**Why it fails:** Claude declares "done" eagerly. Without explicit verification rules, you get code that *looks* finished, never tested. The bug you'll find tomorrow is the one Claude never ran.

**The fix:** Encode the verification step as part of the rule. Make "done" mean *tests pass* and *types check*, not *code is written*.

This single section changed Claude's behavior more than any other rule I added. It transforms a 60% reliable code generator into a 95% reliable one — because Claude now treats *running the tests* as part of the task, not optional cleanup.

For deeper guarantees, pair this with hooks (Rule 6). Markdown rules tell Claude what to do; hooks make it impossible to skip.

### Rule 6 — Use Settings, Not Markdown, for Hard Rules

**The mistake:** Putting non-negotiable rules in CLAUDE.md and hoping for compliance.

**Why it fails:** Markdown rules hit ~70% compliance. For *"don't commit secrets"* or *"don't delete production data,"* 70% is unacceptable. That last 30% is where careers end.

**The fix:** Push hard rules into structural enforcement.

  ![None](https://freedium-mirror.cfd/img/700/1*r2C994AiujwKv85tvucn-g.png)

Hooks run at specific points in Claude's workflow. Before-action hooks can *block* a command entirely, forcing Claude to try something different. After-action hooks provide non-blocking feedback (run a linter after every file edit, feed the output back).

The mental model: markdown is *guidance* for fuzzy decisions; settings and hooks are *enforcement* for binary decisions. If a rule must hold 100% of the time, it doesn't belong in markdown.

### Rule 7 — Prune When Claude Drifts

**The mistake:** CLAUDE.md only grows. Rules get added when something breaks; nothing ever gets removed.

**Why it fails:** Eventually the file crosses the 200-line threshold and compliance collapses. The rules that mattered get diluted by rules that became obsolete six months ago.

**The fix:** Treat CLAUDE.md like code. Review it. Prune it. Test changes.

The triggers for pruning:

-   **When Claude consistently follows a rule** without enforcement, remove it. The convention has propagated. Keeping the rule wastes tokens.

-   **When Claude consistently ignores a rule** despite explicit phrasing, the file is too long — or the rule belongs in settings, not markdown.
-   **When you add a new rule**, audit which old rule it replaces. Don't add without removing.

-   **Quarterly**, do a full pass. Anything that hasn't caused a real bug in 3 months is a candidate to cut.

The retro pattern that works: at the end of each major session, ask Claude *"What did you learn during this session?"* Sort the answers — general project concepts go in CLAUDE.md, specific edge cases go in skills or referenced docs, deterministic enforcement goes in settings.

A good CLAUDE.md is small, current, and actively maintained. A bad one is a graveyard of rules nobody remembers writing.

### Before & After: A Real Trim

This is what the trim looked like for a recent project:

  ![None](https://freedium-mirror.cfd/img/700/1*ns1ky-ourMLt72G_YuMi8w.png)

Same project. Same goals. The 350-line version had ~50% compliance and Claude ignored entire sections within 5 messages. The 60-line version sits at ~95% compliance, loads 60% fewer tokens, and the team treats it like reviewable code instead of an ever-growing junk drawer.

The cuts that mattered most:

1.  Removed all 30 rules already in `.eslintrc` / `.prettierrc` — Claude already follows them via the tool config. Listing them in CLAUDE.md was pure noise.
2.  Removed the 90-line embedded `architecture.md` — replaced with a one-line reference.
3.  Trimmed 80 lines of `Don'ts` to 3 targeted ones — kept only the rules Claude consistently broke.
4.  **Cut "Be careful" / "Try to" / "Generally"** — vague directives Claude can't act on.
5.  **Pinned framework versions** — replaced "we use FastAPI" with "FastAPI 0.115."

### The Bottom Line

  ![None](https://freedium-mirror.cfd/img/700/1*8f5BpaD3UIgxvjjb_dYqDg.png)

CLAUDE.md isn't a documentation exercise. It's a context budget. Every rule competes for Claude's attention with every other rule and the system prompt itself. Treat it like code, prune it ruthlessly, and reserve markdown for guidance and settings for enforcement.

**Get these seven right and Claude becomes the consistent teammate you wanted in the first place.**

*If this saved you from the bloated CLAUDE.md trap, clap 👏 up to 50 times. Bookmarks travel further.*

*What's the one rule in your CLAUDE.md you can't live without? Drop it in the comments — I'm collecting community examples for a follow-up post.*

*Follow me for more on Claude Code, MCP servers, and AI engineering patterns that actually ship.*

**Tags:** Claude Code, AI Coding, Productivity, Software Engineering, Tips and Tricks

---
Source: [7 CLAUDE.md Rules That Made My AI Coding 10x More Reliable](https://freedium-mirror.cfd/https%3A%2F%2Fdiptendud.medium.com%2F7-claude-md-rules-that-made-my-ai-coding-10x-more-reliable-c7d5d23728b6)