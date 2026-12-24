---
title: How it works
description: What happens when you run a build.
---

## The build {#the-build}

1. It loads `docs.config.js` or `docs.config.mjs`
2. It reads the files in `assets`, and the JSON files if there are any
3. It goes through `nav`. For each page it reads the Markdown file, replaces the [variables](variables.html) and turns it into HTML
4. It puts each page inside the layout: menu, "On this page", previous and next links, footer
5. It writes the theme, the assets and the pages in the output folder

If something is wrong, like a page that doesn't exist, it stops with an [error](errors.html) before writing any file.

## The files {#the-files}

A folder like this:

```txt Before
my-docs/
├── docs.config.js
├── favicon.svg
├── index.md
└── install.md
```

ends up like this:

```txt my-docs/dist
favicon.svg     from assets
index.html      from index.md
install.html    from install.md
style.css       the theme
docs.js         copy buttons, tabs and menus
fonts/          Inter, so nothing is loaded from other sites
```

Old files aren't deleted. If you remove a page, delete the output folder before the next build.

## The code {#the-code}

| File | What it does |
| --- | --- |
| `bin/littledocs.js` | The command |
| `src/build.js` | The steps of the build |
| `src/markdown.js` | Markdown to HTML |
| `src/layout.js` | Everything around the page |
| `src/html.js` | Code blocks, tables and alerts |
| `src/icons.js` | The SVG of each icon |
| `src/highlight.js` | Colors of the code |
| `src/json.js` | Pages made from JSON files |
| `src/llms.js` | Text files for LLMs |
| `src/contributors.js` | List of contributors from GitHub |
| `icons/` | Icons for the links of the menu and the alerts |
| `theme/` | Styles, scripts and fonts, copied as they are |

A change in `src` or `theme` reaches every site the next time it's built.
