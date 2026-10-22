# CLAUDE.md Best Practices - Freedium

`CLAUDE.md` is a critical file for providing project-specific context to Claude Code. It serves an onboarding guide for AI to your project requirements and codebase. Whenever Claude's AI model writes new or modifies existing code in your project, the first thing it will do is check the Claude.md file.

In this article, I will share everything you need to know to craft a great `CLAUDE.md` file and streamline your coding process.

### File location, file format and how Claude AI uses it

`CLAUDE.md` file is typically placed in the root of the project repository. For example, if you're working with the React web app, you should have this structure.

  ![None](https://freedium-mirror.cfd/img/700/1*TFhi8ipJAPXeGFP-mxFTfA.png)

The file itself is structured in markdown format (.md stands for markdown).

Anthropic's docs say `CLAUDE.md` is part of Claude Code's project memory, loaded at the start of each conversation, and that Claude treats it as *context rather than hard enforcement.*

### Common sections

Although every project is different, and it's impossible to provide a one-size-fits-all structure for `CLAUDE.md` file, it is still possible to name 10 key sections that will be relevant to most projects:

### 1\. Project overview

This is the highest-value section that creates context for Claude. In this section, you should explain in plain language:

-   What the product is

-   Who it is for
-   What the app is trying to optimize for

-   Most important business or UX constraints

#### **Best practices**

Keep this to a few paragraphs. Claude does better with a crisp mental model than with a long brand story.

❌ Bad:

-   long origin story with a lot of historical facts about the company

-   generic statements like "we value innovation"
-   marketing copy with no implementation relevance

✅ Good:

-   "This is a B2B analytics dashboard for operations managers."

-   "Primary goal: reduce time-to-insight."

#### **Example**

#### 💡 **Pro tip**

Write this section so Claude can answer:

> "What kind of product is this, and what should it optimize for?"

### 2\. Tech stack

This section prevents a lot of bad assumptions. Without this section, Claude may introduce libraries that are technically valid but wrong for your project.

State the actual technologies in use:

-   framework

-   programming language
-   styling system

-   component library
-   state management

-   testing frameworks
-   build tooling

-   backend/data layer if relevant

#### Best practices

Be explicit. Don't write "React stack" when you really mean "Next.js App Router + TypeScript + Tailwind + shadcn/ui + Supabase".

Also include what **NOT** to use.

#### Example

### 3\. Architecture

This is where you teach Claude how the repo is organized.

You need to describe:

-   major directories

-   responsibilities of each area
-   data flow

-   separation of concerns
-   where new code should go

#### Best practices

Focus on decision rules, not just folder names.

❌ Bad:

✅ Good:

#### Example

#### 💡Pro tip

Add a short "*where new things go*" subsection. That helps a lot for project refinement.

#### ⚠️ ️Important

If you use API calls to 3rd party services and need to store API keys to access the tools, it's recommended to keep the keys it in a specific file in the root folder of your project:

Apart from that, you should provide a clear instruction to Claude Code on where the API keys are located:

This instruction will prevent Claude from storing the keys in random places and minimize the risk that the keys will be exposed.

### 4\. Coding conventions

Along with the project overview, I think that this is the second most important section in the whole file because it has a direct impact on the quality of code output produced by Claude. It defines whether the code is readable and clear for anyone who will read it.

You need to include anything that impacts day-to-day code generation:

-   naming conventions

-   component patterns
-   typing standards

-   file size preferences
-   import conventions

-   error handling
-   comments

-   async patterns

#### Best practices

Use clear rules, not vague preferences.

❌ **Weak:**

✅ **Strong:**

#### Example

#### 💡 Pro tip

Make rules actionable enough that Claude can follow them automatically.

### 5\. UI and design system rules

For frontend projects, this section is gold.

Define:

-   visual style

-   spacing philosophy
-   typography approach

-   interaction patterns
-   responsiveness

-   accessibility expectations
-   component usage rules

#### Example

#### 💡 Pro tip

If you want to achieve a particular look and feel in your design, don't just say "*make it modern*". That means nothing operationally. Always translate style into implementation guidance.

### 6\. Content and copy guidance

This section is underrated, especially for landing pages and product work.

State how copy should sound:

-   concise or detailed

-   technical or plain language
-   aspirational or practical

-   sentence length
-   headline style

-   forbidden patterns

#### Best practices

Include examples of what good copy looks like for your product. Provide link to your existing brand guidelines with tone and voice.

#### Example

### 7\. Testing and quality bar

Claude should know how finished work is validated.

Define:

-   what tests to add

-   when tests are required
-   lint/typecheck expectations

-   what "done" means

#### Example

The following set of actions will prevent Claude from under-testing and over-testing:

#### 💡 Pro tip

You can test not only functional, but business logic too.

### 8\. File and component placement rules

This deserves its own section because it stops repo drift. The section is especially useful in mature repos where duplicate components become a problem fast.

You need to define rules for:

-   where to create new files

-   when to edit existing files
-   when to create abstractions

-   naming patterns

#### Example

### 9\. Safe-change rules

Very valuable for real projects. Its a good idea to tell Claude what it should avoid changing casually. It reduces "*technically smart but operationally risky*" edits that will lead to pricy refactoring.

#### Example

### 10\. Specific Commands

Anthropic's recommends giving Claude concrete project context, and commands are part of that operational context.

Add the actual commands Claude should use (like *install, dev, build, lint, test, format, storybook (if relevant), SQL database commands if safe*)

Of course, only include commands that are real and current.

#### Example

### Example of CLAUDE.md file for a landing page design

Here is a quick preview of how `CLAUDE.md`will look like for a web project (landing page) crafted with React framework:

  ![None](https://freedium-mirror.cfd/img/700/1*y_qtVYZUVyBmhoyiqnxyqg.gif)

### Want to master Claude Code?

Check out my complete guide to Claude Code, packed with highly practical insights on how you can integrate it into your design process.

[**Claude Code: Practical Guide for Product Designers**](https://babich.gumroad.com/l/claude) *Practical guide for product designers who want to master Claude CodeIt covers following topics: Claude Code Best…*

---
Source: [CLAUDE.md Best Practices - Freedium](https://freedium-mirror.cfd/https%3A%2F%2Fuxplanet.org%2Fclaude-md-best-practices-1ef4f861ce7c)