---
title: Styles and scripts
description: Changing the colors, and adding your own CSS and JavaScript.
scripts: data-example.js
---

## Adding files {#assets}

List every file you want to copy in `assets`. They all go to the main folder of the site, so two files can't have the same name:

```js docs.config.js
assets: ["favicon.svg", "colors.css", "images/photo.png"],
```

`favicon.svg` is the icon of the browser tab, and the logo at the top of the menu. `favicon.ico` and `apple-touch-icon.png` are added to the pages if they are there.

## Colors {#colors}

The theme uses CSS variables. Change the ones you want in your own file, and add it to `assets` and to `styles`:

```css colors.css
{{colors-css}}
```

```js docs.config.js
assets: ["colors.css"],
styles: ["colors.css"],
```

{{preview.colors}}

| Variable | Used for |
| --- | --- |
| `--bg`, `--bg-soft`, `--bg-hover` | Page, code titles and current page, things under the pointer |
| `--border` | Lines and borders |
| `--text`, `--text-2` | Headings, normal text |
| `--muted`, `--faint` | Less important text |
| `--accent` | Outline of what's selected with the keyboard |
| `--mono` | Font of the code |
| `--t-key`, `--t-str`, `--t-num`... | Colors of the code |

## For only one page {#one-page}

Use the data at the top of the page. The files have to be in `assets` too:

```md page.md
---
title: Status
styles: status.css
scripts: status.js
---
```

The scripts run when the page is already loaded. This date comes from one: <strong id="clock"></strong>

## For every page {#every-page}

`styles` in the config goes to every page. `scripts` only goes to the ones written in Markdown, not to the JSON pages.
