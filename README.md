## Run the local learning demo

Run `node demo/server.cjs` or `npm start`, then open the printed local URL. Web Studio is a playful first step for people who build with AI and want to understand the code they get. Six short remix missions start with a realistic AI request: personalize a welcome card, calculate a ticket total, unlock a room, filter a feed, catch a string-versus-number bug, and wait for an async answer. Learners predict an outcome, try quick controls, play their version, and see a miniature app rendered from actual sandbox output. Original code has a clickable plain-language tour; the editable code is available when learners feel curious. Earned badges and practical follow-up questions reward understanding without grades or streak pressure.

All 32 deeper lessons now use the same playful format as the six starter missions. Each has a practical AI feature request, an outcome prediction with friendly feedback, three validated code versions to compare, a real sandbox-backed mini-app preview, a plain-language tour of the starting code, a small earned badge, and a useful question to ask AI. Examples include festival guest lists, power-ups, arcade counters, snack deliveries, reusable feature packages, and a quest board. Optional editing, hints, worked solutions, and the original JavaScript checks remain available. Lesson IDs, drafts, and completion markers stay compatible. The 32-remix path spans eight chapters: foundations, control flow, collections, functions, objects and classes, everyday data, async JavaScript, and selected advanced topics including ES modules and a task-tracker capstone. Existing progress and drafts are preserved. The app includes a free-play editor, runnable checks, console output, hints, worked solutions, topic search, and progress/draft export and import. It is not the complete upstream curriculum and does not issue certifications.

HTML and CSS each have 32 missions with the same prediction, three-version remix, code tour, hints, and badge flow. HTML covers headings, emphasis, links, lists, image descriptions, landmarks, labels, email fields, buttons, native disclosure panels, tables, an event card, richer forms, sliders, measurements, suggestions, accessible help, and a build-festival finale. CSS covers colors, type, spacing, box sizing, flexbox, grid, surfaces, responsive layouts, keyboard focus, custom properties, positioning, a styled card, selector conflicts, relative units, gradients, wrapping, alignment, grid spans, proportions, overflow, transforms, transitions, sticky headings, empty states, and a dashboard finale. Roomy and Compact controls resize the real preview and rerun browser checks. All existing JavaScript progress remains compatible.

Use `npm test` to check all worked solutions, progress validation, and the local server. `npm run build` copies seven static assets into `demo-dist/`, with no package installation. The server binds only to `127.0.0.1`; set `PORT=0` for an available port (PowerShell: `$env:PORT=0`). The standalone demo uses Node.js built-in modules and runs on Node.js 22.16 or newer.

The application renders untrusted text with textContent or form values; script-like search and name input produces a warning. Quick controls use validated choices and numbers or JSON-quoted strings. JavaScript mini-app previews render bounded sandbox results as text. Progress imports are size-limited and validated against a strict schema. Imported drafts never run automatically. Practice JavaScript runs in a fresh blob worker inside a sandboxed, opaque-origin iframe with no same-origin permission. The runner policy blocks network requests; workers cannot access the app DOM, cookies, or localStorage. Runs are terminated after two seconds, with a parent watchdog for recovery. Evaluation permission belongs only to the isolated runner, not the main app. This is a browser learning sandbox, not a hardened service for executing adversarial workloads; large memory allocations can still exhaust browser resources. DOM and network programming are outside the sandbox's scope. A production multi-user execution service would need server-side resource isolation.

HTML and CSS use a separate opaque-origin iframe with only allow-scripts. Its CSP permits only the exact generated bridge script by SHA-256 hash, blocks connections and submissions, and limits images to bundled raster data. Markup is checked against tag and attribute allowlists; scripts, handlers, embeds, and resource URLs are rejected with a visible warning. Learner CSS applies only inside this preview; imports and URL functions are rejected. Checks inspect actual DOM and computed styles without evaluating learner JavaScript. Regenerate web-runner.html with node demo/build.cjs whenever its bridge or source guard changes. These controls provide defense in depth, not an unlimited hostile-code execution service.

The full upstream application below remains separate. It requires Node.js 26, pnpm and its documented services. Its original commands are available as `npm run start:full`, `npm run test:full` and `npm run build:full`; that path has not been validated end to end in this fork. The portfolio publishes the seven static demo assets without a backend.

[![freeCodeCamp Social Banner](https://cdn.freecodecamp.org/platform/universal/fcc_banner_new.png)](https://www.freecodecamp.org/)

[![first-timers-only Friendly](https://img.shields.io/badge/first--timers--only-friendly-blue.svg)](https://www.firsttimersonly.com/)
[![Discord](https://img.shields.io/discord/692816967895220344?logo=discord&label=Discord&color=5865F2)](https://discord.gg/PRyKn3Vbay)
[![LFX Active Contributors](https://insights.linuxfoundation.org/api/badge/active-contributors?project=freecodecamp&repos=https://github.com/freeCodeCamp/freeCodeCamp)](https://insights.linuxfoundation.org/project/freecodecamp/repository/freecodecamp-freecodecamp)

## freeCodeCamp.org's open-source codebase and curriculum

[freeCodeCamp.org](https://www.freecodecamp.org) is a friendly community where you can learn to code for free. It is run by a [donor-supported 501(c)(3) charity](https://www.freecodecamp.org/donate) to help millions of busy adults transition into tech. Our community has already helped more than 100,000 people get their first developer job.

Our full-stack web development and machine learning curriculum is completely free and self-paced. We have thousands of interactive coding challenges to help you expand your skills.

## Table of Contents

- [Certifications](#certifications)
- [The Learning Platform](#the-learning-platform)
- [Reporting Bugs and Issues](#reporting-bugs-and-issues)
- [Reporting Security Issues and Responsible Disclosure](#reporting-security-issues-and-responsible-disclosure)
- [Contributing](#contributing)
- [License](#license)

### Certifications

freeCodeCamp.org offers several free developer certifications that make up the [Full-Stack Developer Curriculum](https://www.freecodecamp.org/learn/full-stack-developer-v9/):

- [Responsive Web Design](https://www.freecodecamp.org/learn/responsive-web-design-v9/)
- [JavaScript](https://www.freecodecamp.org/learn/javascript-v9/)
- [Front-End Development Libraries](https://www.freecodecamp.org/learn/front-end-development-libraries-v9/)
- [Python](https://www.freecodecamp.org/learn/python-v9/)
- [Relational Databases](https://www.freecodecamp.org/learn/relational-databases-v9/)
- [Back-End Development and APIs](https://www.freecodecamp.org/learn/back-end-development-and-apis-v9/)

Each of these certifications involves completing interactive lessons, workshops, labs, reviews, and quizzes. Throughout the certification, you'll need to complete 5 required projects to qualify for the exam. Once you pass the exam, then you can claim the certification.

freeCodeCamp.org also offers free language certifications designed around internationally recognized proficiency levels:

- [A2 English for Developers (Beta)](https://www.freecodecamp.org/learn/a2-english-for-developers/)
- [B1 English for Developers (Beta)](https://www.freecodecamp.org/learn/b1-english-for-developers/)
- [A1 Professional Spanish (Beta)](https://www.freecodecamp.org/learn/a1-professional-spanish/)
- [A1 Professional Chinese (Beta)](https://www.freecodecamp.org/learn/a1-professional-chinese/)

Each of these certifications is organized into modules, with sections for warm-ups, lessons, practice exercises, review pages, and quizzes to ensure you fully grasp the material before progressing to the next module. You'll need to complete all of the quizzes in order to qualify for the exam at the end of the certification.

Once you've earned a certification, you will always have it. You will always be able to link to it from your LinkedIn or resume. And when your prospective employers or freelance clients click that link, they'll see a verified certification specific to you.

The one exception to this is if we discover violations of our [Academic Honesty Policy](https://www.freecodecamp.org/news/academic-honesty-policy/). When we catch people unambiguously plagiarizing (submitting other people's code or projects as their own without citation), we do what all rigorous institutions of learning should do - we revoke their certifications and ban those people.

In addition, to help prepare for job interviews, freeCodeCamp.org includes The Odin Project (freeCodeCamp Remix), Coding Interview Prep, Project Euler, and Rosetta Code.

A free, professional Foundational C# with Microsoft Certification is also available.

### The Learning Platform

This code is running live at [freeCodeCamp.org](https://www.freecodecamp.org).

Our community also has:

- A [forum](https://forum.freecodecamp.org) where you can usually get programming help or project feedback within hours.
- A [YouTube channel](https://youtube.com/freecodecamp) with free courses on Python, SQL, Android, and a wide variety of other technologies.
- A [technical publication](https://www.freecodecamp.org/news) with thousands of programming tutorials and articles about mathematics and computer science.
- A [Discord server](https://discord.gg/Z7Fm39aNtZ) where you can hang out and talk with developers and people who are learning to code.

> #### [Join the community here](https://www.freecodecamp.org/signin).

### Reporting Bugs and Issues

If you think you've found a bug, first read the [how to report a bug](https://forum.freecodecamp.org/t/how-to-report-a-bug/19543) article and follow its instructions.

If you're confident it's a new bug and have confirmed that someone else is facing the same issue, go ahead and create a new GitHub issue. Be sure to include as much information as possible so we can reproduce the bug.

### Reporting Security Issues and Responsible Disclosure

We appreciate responsible disclosure of vulnerabilities that might impact the integrity of our platforms and users.

> #### [Read our security policy and follow these steps to report a vulnerability](https://contribute.freecodecamp.org/security/).

### Contributing

The freeCodeCamp.org community is possible thanks to thousands of kind volunteers like you. We welcome all contributions to the community and are excited to welcome you aboard.

> #### [Please follow these steps to contribute](https://contribute.freecodecamp.org).

Recent Contributions:

![Live summary of recent repository activity: contributions in the last 30 days, issue open/close ratio, pull requests opened, and pushes, each compared to the previous month. Below are bar charts of issues, pull requests, and pushes over time, and a list of top contributors.](https://repobeats.axiom.co/api/embed/89be0a1a1c8f641c54f9234a7423e7755352c746.svg 'Repobeats analytics image')

### License

Copyright © 2014 freeCodeCamp.org

The content of this repository is bound by the following licenses:

- The computer software is licensed under the [BSD-3-Clause](LICENSE.md) license.
- The learning resources in the [`/curriculum`](/curriculum) directory including their subdirectories therein are copyright © 2014 freeCodeCamp.org

---

### Sponsors

These organizations have supported our non-profit through grants:

<div align="center">
  <a href="https://www.vultr.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/vultr_logo__on-dark.png">
      <img alt="Vultr" src=".github/assets/vultr_logo__on-white.png" width="480">
    </picture>
  </a>
</div>

