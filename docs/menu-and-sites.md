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
links: [{ label: "Privacy", url: "https://example.com/privacy/", icon: "privacy-policy" }],
```

{{preview.links}}

`repo` adds a GitHub link. With `sameTab: true` a link doesn't open a new tab.

## Icons {#icons}

These [Iconoir](https://iconoir.com/) icons can be used by their name, or you can leave `icon` out:

{{preview.icons}}

For any other icon, from Iconoir or another place, save its SVG in your docs folder and write the path:

```js docs.config.js
links: [{ label: "Twitch", url: "https://example.com/", icon: "icons/twitch.svg" }],
```

Other places to find icons are [Phosphor](https://phosphoricons.com/), [Heroicons](https://heroicons.com/) and [Tabler](https://tabler.io/icons).

Your icon goes inside the page, so it doesn't have to be in `assets`. If its color is `currentColor`, it looks like the text of the link, also in dark mode.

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
