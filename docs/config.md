---
title: Config
description: All the options of docs.config.js.
---

The config is a JavaScript file that exports an object. Call it `docs.config.mjs`, or `docs.config.js` if your `package.json` has `"type": "module"`. Only `name`, `title` and `nav` are required.

## Basics {#basics}

| Option | What it is |
| --- | --- |
| `name` | Short name, at the top of the menu |
| `title` | Full name, for the browser tab and link previews |
| `nav` | [Groups of the menu](menu-and-sites.html), with their pages |
| `group` | Small text over the name |
| `url` | Address of the site, with `/` at the end |
| `out` | Output folder, from the config. `dist` by default |
| `lang` | Language of the text, `en` by default |

## Menu and page {#menu}

| Option | What it is |
| --- | --- |
| `badges` | [Text next to a page](menu-and-sites.html#badges) in the menu |
| `repo` | Address of the project on GitHub |
| `links` | [Other links](menu-and-sites.html#links) at the end of the menu, with their [icons](menu-and-sites.html#icons) |
| `sites` | [Your other sites](menu-and-sites.html#sites) |
| `pager` | `true` to add previous and next links |
| `footer` | HTML at the end of every page |
| `llms` | `true` to create [`llms.txt` and `llms-full.txt`](llms.html) from the pages |

## Files {#files}

| Option | What it is |
| --- | --- |
| `assets` | [Files to copy](styles-and-scripts.html#assets), from the config |
| `styles` | CSS files for every page |
| `scripts` | JavaScript files for every Markdown page |
| `icon` | Logo at the top of the menu, if it isn't `favicon.svg`. Use `""` for no logo |
| `image` | Picture for link previews. It needs `url`, and to be in `assets` |

## Data {#other}

| Option | What it is |
| --- | --- |
| `vars` | [Values](variables.html) to use in the pages |
| `json` | [Pages made from JSON files](json-pages.html) |
| `contributors` | File where the last list of contributors is saved, for example `contributors.json` |

With `contributors`, each build asks GitHub for the people with commits or merged pull requests in `repo`, and adds the `\{{contributors}}` variable. The new list goes to `contributors.json` in the output folder. If GitHub doesn't answer, it uses the file you set here.

## A complete one {#example}

```js docs.config.js
export default {
    group: "Demo",
    name: "Tools",
    title: "Demo Tools",
    url: "https://example.com/tools/",
    repo: "https://github.com/you/tools",
    out: "../public",
    assets: ["favicon.svg", "colors.css", "preview.png"],
    styles: ["colors.css"],
    image: "preview.png",
    pager: true,
    nav: [
        { title: "Start here", pages: ["index", "install"] },
        { title: "Reference", pages: ["commands"] },
    ],
    vars: { version: "1.2.0" },
    footer: "Made by the Demo team.",
};
```
