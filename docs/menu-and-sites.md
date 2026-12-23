---
title: Menu and other sites
description: The menu on the left, its links, and the switcher at the top.
---

## Groups and pages {#groups}

```js docs.config.js
nav: [
    { title: "Start here", pages: ["index", "getting-started"] },
    { title: "Reference", pages: ["config"] },
],
```

{{preview.groups}}

Only the pages in `nav` are built, so you can keep drafts in the folder.

## Text next to a page {#badges}

`badges` adds a small text at the right of a page, for example a count:

```js docs.config.js
badges: { status: "95.8%" },
```

{{preview.badges}}

## Links at the end {#links}

```js docs.config.js
repo: "https://github.com/you/demo",
links: [{ label: "Privacy", url: "https://example.com/privacy/", icon: "shield" }],
```

{{preview.links}}

`repo` adds a GitHub link. The icons for `links` are `github`, `npm` and `shield`, or leave `icon` out. With `sameTab: true` the link doesn't open a new tab.

## Previous and next {#pager}

With `pager: true`, every page ends with links to the previous and the next one, in the order of the menu. This site uses it:

{{preview.pager}}

## Switching between sites {#sites}

If you have more than one site, list all of them in the config of each one, also the current one:

```js docs.config.js
name: "API",
group: "Demo",
url: "https://example.com/api/",
sites: [
    { group: "Demo", name: "API", url: "https://example.com/api/" },
    { group: "Demo", name: "Tools", url: "https://example.com/tools/" },
    { name: "Blog", url: "https://example.com/blog/", external: true },
],
```

The name becomes a button that opens a menu with all of them:

{{preview.sites}}

The site with the same `url` as the config is marked as the current one. The `external` ones go at the end and open in a new tab.

Each site uses its `favicon.svg` as the logo, or the image in `icon`.

Without `sites`, there is only the logo and the name:

{{preview.one-site}}

To avoid repeating the list, put it in a file and import it. The config is normal JavaScript.
