---
title: Writing pages
description: Everything you can use in a page, with its result.
---

## Top of the page {#top}

Every page starts with some data between two `---` lines:

```md page.md
---
title: Install
description: How to install it.
---
```

| Field | What it's for |
| --- | --- |
| `title` | Heading of the page, name in the menu and browser tab. The only required one |
| `description` | Text under the heading, and the one search engines and link previews show |
| `subtitle` | Another text under the heading, if you want it different from `description` |
| `styles` | CSS files only for this page, separated by commas |
| `scripts` | JavaScript files only for this page, separated by commas |
| `markdown` | Link to the Markdown version of the page, for tools that look for it |

Don't add a `#` heading, the title already is one.

## Headings {#headings}

```md Markdown
## Section
### Smaller section
## Section with its own id {#my-id}
```

The `##` ones show up in "On this page". Their id comes from the text (`#section`), so set your own if you may change the text later and want the links to keep working.

## Text and links {#text}

```md Markdown
**Bold**, `code`, a [page](config.html) and [another site](https://example.com).
```

**Bold**, `code`, a [page](config.html) and [another site](https://example.com).

Links that start with `http` open in a new tab.

## Lists {#lists}

```md Markdown
- One
- Two

1. First
2. Second
```

- One
- Two

1. First
2. Second

Each item is one line, and lists can't go inside other lists.

## Quotes and alerts {#alerts}

Alerts are written like on GitHub, so they also work in a README:

```md Markdown
> [!NOTE]
> Useful information, even for someone who only skims the page.

> [!TIP]
> Advice to do something better or more easily.

> [!IMPORTANT]
> Something you need to know to make it work.

> [!WARNING]
> Something that needs attention now, to avoid problems.

> [!CAUTION]
> What can go wrong if you do something.
```

> [!NOTE]
> Useful information, even for someone who only skims the page.

> [!TIP]
> Advice to do something better or more easily.

> [!IMPORTANT]
> Something you need to know to make it work.

> [!WARNING]
> Something that needs attention now, to avoid problems.

> [!CAUTION]
> What can go wrong if you do something.

They can have several paragraphs, lists, links and code. All their lines start with `>`, also the empty ones.

Without the first line, it's a normal quote:

> Just a quote.

## Tables {#tables}

```md Markdown
| Name | Size |
| --- | ---: |
| `a.json` | 12 |
| `b.json` | 1,340 |
```

| Name | Size |
| --- | ---: |
| `a.json` | 12 |
| `b.json` | 1,340 |

With `---:` the column goes to the right, for numbers. Write `\|` for a `|` inside a cell.

## Code {#code}

After the language goes the title of the block:

````md Markdown
```json package.json
{ "name": "demo", "private": true }
```
````

```json package.json
{ "name": "demo", "private": true }
```

These languages have colors: `js`, `ts`, `json`, `md`, `css`, `html`, `yaml`, `py` and `sh`. Any other name works too, without colors.

To show a code block inside another, like here, use four backticks for the outer one.

## Tabs {#tabs}

Put several code blocks between `:::tabs` and `:::`. The text after `:::tabs` is for screen readers:

````md Markdown
:::tabs Install
```sh npm
npm install demo
```
```sh yarn
yarn add demo
```
:::
````

:::tabs Install
```sh npm
npm install demo
```
```sh yarn
yarn add demo
```
:::

The browser remembers the last tab you picked, and uses it in the other pages.

## Numbers {#stats}

````md Markdown
```stats
Downloads: 1,234
Stars: 56
```
````

```stats
Downloads: 1,234
Stars: 56
```

They share the width, with up to four in a row, or two on a phone.

## HTML {#html}

For anything else, write HTML. A block starts with a tag at the beginning of a line and ends at the next empty line:

```html HTML
<div class="tiles">
    <a href="config.html"><span class="none">Tile</span>Config</a>
</div>
```

<div class="tiles">
    <a href="config.html"><span class="none">Tile</span>Config</a>
</div>

Markdown isn't read inside it. To add a block to "On this page", give it an id and a `data-toc`, in this order:

```html HTML
<div id="chart" data-toc="Chart"></div>
```
