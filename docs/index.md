---
title: Introduction
description: A small tool that turns Markdown files into a docs site.
styles: home.css
---

You write the text, `littledocs` puts everything around it: the menu, the links on the right, the code blocks and the styles. The result is plain HTML that works on any static host, or by opening the file.

<div class="actions">
<a href="getting-started.html">Get started</a>
<a href="llms.html">Use it with an LLM</a>
</div>

## What you write {#what-you-write}

One config file, and one Markdown file per page:

```js docs.config.js
export default {
    name: "Demo",
    title: "Demo docs",
    nav: [{ title: "Guide", pages: ["index"] }],
};
```

```md index.md
---
title: Hello
description: My first page.
---

This is a **page**.
```

Then one command builds the site:

```sh Terminal
npx github:ByMykel/littledocs build my-docs
```

## What you get {#what-you-get}

- A menu with groups, that also works on phones
- "On this page" links, made from the headings
- Light and dark mode, following the system
- No dependencies, and nothing loaded from other sites

<div class="cards">
<a href="writing-pages.html"><b>Pages in Markdown</b>Tables, tabs, alerts, numbers, and code with colors and a copy button.</a>
<a href="menu-and-sites.html#sites"><b>Several sites</b>A menu to go from one of your sites to another.</a>
<a href="variables.html"><b>Variables</b>Versions and counts that come from your project.</a>
<a href="styles-and-scripts.html"><b>Your own style</b>Change the colors, or add your CSS and JavaScript.</a>
<a href="json-pages.html"><b>JSON pages</b>The fields and an example of each file, made from the data.</a>
<a href="llms.html"><b>Ready for LLMs</b>All your docs in one text file, for any agent.</a>
</div>

## Working with LLMs {#llms}

Give [llms-full.txt](llms-full.txt) to your agent, and it has everything these docs say. It can set up `littledocs` for you or write the pages. Your site can have [the same files](llms.html).

## When to use something else {#when-not}

It's small on purpose. There is no search, no versions of the docs, no translations and no plugins. If you need those, a bigger tool like VitePress or Docusaurus is a better choice.

## This site {#this-site}

These docs are made with `littledocs`. Their source is in the `docs` folder, so you can open any page there next to its result here.
