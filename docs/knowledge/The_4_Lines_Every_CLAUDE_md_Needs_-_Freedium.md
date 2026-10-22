# The 4 Lines Every CLAUDE.md Needs - Freedium

In a single week in April 2026, Anthropic shipped Claude Opus 4.7, launched a new product called Claude Design, and added Routines that run even when your laptop is closed.

On the same day, OpenAI ratcheted up Codex with parallel agents that click and type on your Mac.

This is normal now. April 2026 has been called one of the most packed month for LLM releases on record. Roughly 65–70% of enterprise code is AI-written. Over 50% of companies describe their AI adoption as a "[chaotic free-for-all](https://siliconangle.com/2026/04/09/backlash-brewing-rapid-innovation-ai-coding-agents-may-force-push-enterprise-order-control/)."

[Read this for free](https://levelup.gitconnected.com/the-4-lines-every-claude-md-needs-2717a46866f6?sk=4663250d4954fa2a9b4e5944f0af8085)

  ![None](https://freedium-mirror.cfd/img/700/0*Pr54mj2p6BsDDb5e)

And yet the most-starred developer resource in this entire space isn't a framework, a plugin, or a model.

**It's four sentences in a markdown file.**

One GitHub repo. [60,000 stars](https://github.com/forrestchang/andrej-karpathy-skills).

No dependencies, no API, no build step.

Just a `CLAUDE.md` file with four behavioral guidelines derived from something Andrej Karpathy posted in January. What 60,000 developers bookmarked tells you more about the real bottleneck in AI-assisted coding than any product announcement this week.

I spent last weekend migrating my own `CLAUDE.md` to work better with the latest Claude Code update. Forty-seven rules, carefully accumulated over months. The agent ignored half of them and hallucinated conventions I never wrote. That's when I found this repo. And that's when I realized the problem wasn't my rules. It was how many I had.

  ![None](https://freedium-mirror.cfd/img/700/1*qZvawxo0HzQ6iCy0LSoFjg.png)

### What Karpathy Actually Diagnosed

In January 2026, Andrej Karpathy posted [a thread](https://x.com/karpathy/status/2015883857489522876) that landed differently than most AI commentary. He wasn't announcing anything. He was describing what broke.

Over roughly six weeks, from November to December 2025, he'd gone from 80% manual coding with 20% agent assist to the complete inverse. 80% agent, 20% edits. He called it "*easily the biggest change in ~2 decades of programming*." But the thread wasn't celebratory. It was diagnostic.

The models weren't failing at code. They were failing at judgment.

**"The models make wrong assumptions on your behalf and just run along with them without checking."** Karpathy nailed the deeper issue: "They don't manage their confusion, don't seek clarifications, don't surface inconsistencies, don't present tradeoffs, don't push back when they should."

You ask for "export user data" and the agent assumes JSON, writes to disk, includes every field, skips pagination. It never stops to say "I'm not sure which format you want." It just picks and runs.

This is where Line 1 comes from.

**"They really like to overcomplicate code and APIs, bloat abstractions."** Karpathy's version: they "implement a bloated construction over 1,000 lines when 100 would do."

You ask for a discount calculator and get a Strategy pattern with abstract base classes, an enum, a dataclass config, and 40 lines of setup. The agent builds for tomorrow's requirements instead of today's problem.

This maps directly to Line 2.

**"They still sometimes change/remove comments and code they don't sufficiently understand as side effects, even if orthogonal to the task."**

You ask the agent to fix a bug, and the PR also reformats your quotes from single to double, adds type hints you didn't ask for, and rewrites adjacent code. The fix was 3 lines. The diff is 40.

Line 3 exists because of this.

  ![None](https://freedium-mirror.cfd/img/700/1*gCO7x9ccyugYXsJ9-oZqYQ.png)

The thread resonated because it wasn't prescriptive. Karpathy didn't offer solutions. He described the failure modes clearly enough that within days, someone translated them into a four-line `CLAUDE.md` file and published it on GitHub.

But there's a fourth line that goes beyond discipline into something Karpathy himself hinted at: "*LLMs are exceptionally good at looping until they meet specific goals. Don't tell it what to do. Give it success criteria and watch it go.*"

That's Line 4. And it's the one that makes the whole thing more than a style guide.

[**The 9 Sections Every DESIGN.md Needs**](https://levelup.gitconnected.com/the-9-sections-every-design-md-needs-3a372dd7e7b1) *What 70,000 developers bookmarked, what Google open-sourced, and why plain markdown beats your design toolchain*

### The 4 Lines

Here they are. The complete behavioral section of a `CLAUDE.md` file that 55,000 developers decided was worth starring:

> 1.  Don't assume. Don't hide confusion. Surface tradeoffs.

> 2.  Minimum code that solves the problem. Nothing speculative.

> 3.  Touch only what you must. Clean up only your own mess.

> 4.  Define success criteria. Loop until verified.

That's the whole thing. Each line maps directly to one of Karpathy's failure modes:

  ![None](https://freedium-mirror.cfd/img/700/1*WdiRxtqaT8Z3XqL94rbvoA.png)

Let's break down why each one works. The before/after examples below are adapted from [the repo's EXAMPLES.md](https://github.com/forrestchang/andrej-karpathy-skills/blob/main/EXAMPLES.md), which has full walkthroughs for each principle.

#### Think Before Coding: Don't assume. Don't hide confusion. Surface tradeoffs.

This is the one that fixes the most common frustration with AI coding agents: they guess when they should ask.

Without this line, here's what happens when you tell an agent "add a feature to export user data":

The agent assumed JSON. Assumed all users. Assumed file output to disk. Assumed which fields to include. It never mentioned any of these decisions. It just picked and kept going.

With this principle, the agent's first response looks like this instead:

Four questions instead of four assumptions. The code comes after the answers, not before them.

**Why this matters more than it looks:** LLMs don't naturally externalize uncertainty. They're trained on completion, not on pausing. Every token in their training data moves forward. Stopping to say "I'm not sure" goes against the grain of how these models learned to generate text. This line forces a behavior the model has the capability for but doesn't default to. It's not adding a feature. It's overriding a default.

#### Simplicity First: Minimum code that solves the problem. Nothing speculative.

This kills premature abstraction. Without it, you ask for "a function to calculate a discount" and get this:

Abstract base class. Strategy pattern. Config dataclass. Forty-plus lines for arithmetic.

With this principle:

One function. One line of logic. If you need the Strategy pattern later, refactor then. Not now. Not speculatively.

**Here's the insight most articles miss:** the overcomplicated version isn't obviously wrong. It follows real design patterns. A senior engineer might actually use the Strategy pattern in a large billing system. The problem is *timing*. Premature abstraction has a cost that compounds: more code means more surface area for bugs, more cognitive load for reviewers, and more inertia when you need to change direction. The agent builds for requirements that don't exist yet and may never exist. Good code solves today's problem simply, not tomorrow's problem prematurely.

The senior engineer test from the original file nails it: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

  ![None](https://freedium-mirror.cfd/img/700/1*_D20rF4lhnDfy2n0pjJLvw.png)

#### Surgical Changes: Touch only what you must. Clean up only your own mess.

This one protects your diffs. You ask the agent to fix a bug where empty emails crash the validator. Without this principle, the diff looks like this:

The bug fix was the empty email handling. The agent also "improved" email validation, added username length checks, added alphanumeric enforcement, and changed variable names. None of that was requested.

With this principle, the diff is surgical:

Every changed line traces to the bug report. Nothing else.

**The real unlock here isn't cleanliness. It's auditability.** When an agent's diff contains 40 lines and only 3 trace to the request, you can't trust the other 37 without reviewing each one individually. That's not a minor annoyance. It's a review tax on every piece of AI-generated code. Surgical changes make AI output *reviewable* at the speed you actually need. The smaller the diff, the faster you can trust it, merge it, and move on.

The original file adds a subtle but important nuance: if YOUR changes create orphans (unused imports, dead variables), clean those up. But don't touch pre-existing dead code unless asked. Your mess, your cleanup. Their mess, their decision.

#### Goal-Driven Execution: Define success criteria. Loop until verified.

The first three principles are guardrails. They constrain behavior. This one is different. It's a capability unlock.

This is the principle that turns Karpathy's observation into leverage. He noticed that LLMs are "exceptionally good at looping until they meet specific goals." The problem isn't that agents can't iterate. It's that we give them vague instructions instead of verifiable targets.

Without this principle, you say "fix the authentication system" and the agent responds:

Vague plan. No success criteria. No verification. It'll change something and call it done.

With this principle, the same request transforms:

Each step has a check. The agent can loop independently because it knows what "done" looks like. Strong success criteria replace constant hand-holding.

  ![None](https://freedium-mirror.cfd/img/700/1*DMvvh_-_gdBV2aKA_coW1w.png)

**Here's what separates this principle from the other three:** Think Before Coding, Simplicity First, and Surgical Changes are discipline. They prevent bad behavior. Goal-Driven Execution is leverage. It unlocks behavior the agent is already good at but doesn't activate without the right prompt structure. The first three principles make the agent less annoying. The fourth makes it more capable. And that distinction matters. Discipline has diminishing returns. Leverage compounds.

One caveat: these examples show clean single-file tasks. I'd want to see how the 4 lines hold up on a 100K-line monorepo with multiple teams and tangled dependencies. Single-developer projects are the easy case. The harder question is whether behavioral guidelines alone can scale to the complexity that most enterprise codebases actually have.

### The Configuration Paradox

The natural instinct when an AI agent misbehaves is to add more rules. Don't use semicolons. Always add error handling. Follow the repository's naming convention. Prefer functional patterns. Use TypeScript strict mode.

This instinct has produced an ecosystem that's staggering in scope. One popular GitHub toolkit lists [135 agents, 35 curated skills, 400,000+ skills via marketplace, 176 plugins, and 42 commands](https://github.com/rohitg00/awesome-claude-code-toolkit). Another offers [30 specialized agents and 136 skills](https://github.com/affaan-m/everything-claude-code). There are now at least five competing config formats: `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `copilot-instructions.md`, and `.windsurfrules`. There's even a [tool to convert rules between formats](https://dev.to/nedcodes/rule-porter-convert-cursor-rules-to-claudemd-agentsmd-and-copilot-4hjc).

The ecosystem has more configuration options than most teams have engineers.

  ![None](https://freedium-mirror.cfd/img/700/1*5DOw6fscMhMK5TUvH_lE4w.png)

Here's the problem: it doesn't scale the way you'd expect. Claude Code caps individual rule files at 6,000 characters and total combined rules at 12,000. Those limits exist for a reason. Past a certain threshold, adding rules produces confused agents, not disciplined ones. Anthropic's own docs say it plainly: ["For each line, ask: 'Would removing this cause Claude to make mistakes?' If not, cut it."](https://code.claude.com/docs/en/best-practices)

Think of it like onboarding a new hire. You can hand them a 50-page employee handbook covering every possible scenario. Or you can tell them four principles the company actually lives by and trust them to apply judgment. The handbook gets filed in a drawer. The principles get used.

  ![None](https://freedium-mirror.cfd/img/700/1*oqRDZScmQh8AxF55RISLiQ.png)

That's the Configuration Paradox: more rules feel like more control, but past the behavioral foundation, they add noise that competes with signal. The 55,000 stars aren't a vote for minimalism as an aesthetic. They're a vote for the insight that behavioral constraints outperform feature checklists.

The 4 lines work because they shape *how* the agent thinks, not *what* it does. They're transferable across projects, languages, and problem types. A rule like "use TypeScript strict mode" applies to one stack. "Don't assume" applies to everything.

### What to Actually Put in Your File

The fastest path: just install the file directly from the repo that started this.

**Option A: Claude Code Plugin (recommended)**

From within Claude Code, add the marketplace and install:

This makes the guidelines available across all your projects automatically.

**Option B: Download the file directly**

New project:

Existing project (append to your current file):

The full file expands each of the 4 principles with sub-bullets and examples. But the core is still those four one-liners. Everything else is elaboration.

Once the behavioral foundation is in place, add a thin layer of project-specific context on top. Not rules about how to code. Context the agent can't infer by reading your files.

**Build commands.** The agent needs to know how to run your project:

**Conventions the code doesn't show.** Decisions that aren't visible in the existing code:

**Lessons from past failures.** One-line reminders about things that broke before:

  ![None](https://freedium-mirror.cfd/img/700/1*ztrq0xtJAZkS4DIZ1akFrA.png)

That's it. Behavioral foundation from the repo, build commands, a few conventions, maybe a warning. The litmus test for every line you add beyond the 4: "Would removing this cause the agent to make a mistake it couldn't recover from?" If the answer is no, leave it out.

What NOT to put in your file: architecture overviews the agent can read from the code, style guides it can infer from existing patterns, dependency lists it can find in `package.json`, or documentation it can access through your repo. The agent reads your codebase. Don't duplicate what's already there.

### Where 4 Lines Aren't Enough

These guidelines handle the behavioral layer well. But behavior isn't the only layer.

**Complex multi-file refactors.** When you're restructuring an entire module, moving functions across files, and updating import chains, the agent needs architectural context that behavioral constraints can't provide. "Don't assume" won't help if the agent doesn't know which files depend on what. For large refactors, you need to add a brief architecture section to your `CLAUDE.md` or break the work into smaller, well-scoped tasks the agent can handle one at a time.

**Regulated industries.** If you work in healthcare, fintech, or anything with compliance requirements, four behavioral lines won't cover "never log PII" or "all API changes require security review." Domain-specific guardrails are a separate concern from behavioral guidelines. Add them alongside the 4 lines, not instead of them.

**Team-scale consistency.** One developer's `CLAUDE.md` is straightforward. Getting 20 engineers to share behavioral norms for their agents is a coordination problem, not a configuration problem. That's where formats like `AGENTS.md` (checked into the repo, tool-agnostic) start to matter. The 4 lines are a starting point for teams, but teams also need agreement on which project-specific rules sit on top.

**Tool portability.** These guidelines were written for Claude Code specifically. Cursor, Copilot, and Codex have overlapping but different failure modes. The principles transfer. "Don't assume" is good advice regardless of which agent you're using. But the specific phrasing and how much the agent responds to it will vary by tool. If you're on Cursor, you'll need to adapt these for `.cursorrules` format and test whether the agent interprets them the same way.

  ![None](https://freedium-mirror.cfd/img/700/1*uWUvIjukVHKv5Q68AXLWtA.png)

One more honest note: the 60,000 stars are a signal of resonance, not proof of efficacy. We don't have rigorous before/after benchmarks showing exactly how much these guidelines improve output quality. One site claims [94% accuracy with the Karpathy guidelines](https://byteiota.com/karpathy-claude-md-ai-coding-pitfalls-accuracy-2/), but I'd want to see the methodology before treating that as a definitive number. What we have is strong anecdotal consensus from a large developer population. That's meaningful, but it's not a controlled study.

### The Behavioral Bottleneck

60,000 stars on a text file tells you something the product announcements don't: the bottleneck in AI-assisted coding was never capability. It was behavior.

  ![None](https://freedium-mirror.cfd/img/700/1*oD1WXxaEQj2Vkv6hJ32fAw.png)

The models can write code. They've been able to write code for a while now. What they can't do reliably is decide when to stop writing, what to ask before starting, how much to change, and how to verify they're done. Those are behavioral problems, not intelligence problems. And behavioral problems don't get solved by making the model smarter. They get solved by telling the model how to act.

That's why four sentences outperformed an ecosystem of plugins, agents, and skills. Not because the ecosystem is wrong. It isn't. But it's solving the capability layer while the behavioral layer remains the binding constraint.

Every model improvement helps. But until agents reliably manage their own uncertainty, scope their own changes, and verify their own work, the 4 lines will keep doing more per character than any feature announcement.

**Here's what I'd actually change in my workflow tomorrow:** open my `CLAUDE.md`, strip out every rule the agent could figure out by reading the codebase, add the 4 behavioral lines if they're not already there, and judge every future rule I'm tempted to add by one question: does this shape how the agent thinks, or just what it does? If it's the latter, it probably doesn't belong in the file.

If you want to go deeper, the [repo's EXAMPLES.md](https://github.com/forrestchang/andrej-karpathy-skills/blob/main/EXAMPLES.md) has full before/after code walkthroughs for each principle, including multi-step verification patterns for Line 4.

The models will keep getting smarter. The tools will keep getting more powerful. The bottleneck will stay behavioral until the models learn to manage their own judgment. And until then, four sentences in a markdown file will keep outperforming the product launch cycle.

[**Code Is Not Cheap: How to Multiply Your AI's Output With Software Fundamentals**](https://ai.gopubby.com/code-is-not-cheap-how-to-multiply-your-ais-output-with-software-fundamentals-40fff5a00f9f) *Code Is Not Cheap: How to Multiply Your AI's Output With Software Fundamentals Karpathy, Pocock, and the Software…*

[**Anthropic's Engineer Said Kill Markdown. Here's What He Actually Meant.**](https://generativeai.pub/anthropics-engineer-said-kill-markdown-here-s-what-he-actually-meant-36bee00c0ca2) *The HTML vs Markdown War Is Over. Here's the Decision Tree Both Sides Needed.*

[**Harness Engineering: What Every AI Engineer Needs to Know in 2026**](https://ai.gopubby.com/harness-engineering-what-every-ai-engineer-needs-to-know-in-2026-0ab649e5686a?postPublishedType=repub) *Three camps, three architectures - and what Opus 4.7 just proved about all of them*

### Before you go! 🦸🏻‍♀️

If you liked my story and you want to support me:

1.  Throw some Medium love 💕(claps, comments and highlights), your support means the world to me.👏
2.  [Follow me](https://medium.com/@yanli.liu/about) on Medium and subscribe to get my latest article🫶

[**About - Yanli Liu - Medium**](https://medium.com/@yanli.liu/about) *Read writing from Yanli Liu on Medium. Daytime finance practitioner based in Luxembourg, seasoned coder, and passionate…*

---
Source: [The 4 Lines Every CLAUDE.md Needs](https://freedium-mirror.cfd/https%3A%2F%2Fmedium.com%2Fgitconnected%2Fthe-4-lines-every-claude-md-needs-2717a46866f6)