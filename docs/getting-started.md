---
title: Getting started
description: From an empty folder to a site, in four steps.
---

You need [Node.js](https://nodejs.org) 20 or later. There is nothing to install: `npx` gets `littledocs` from GitHub each time you build.

## 1. Create the folder {#create}

Make a folder for the site, for example `my-docs`. It can be inside your project.

## 2. Add the config {#config}

```js my-docs/docs.config.mjs
export default {
    name: "Demo",
    title: "Demo docs",
    nav: [{ title: "Guide", pages: ["index", "install"] }],
};
```

If your project has `"type": "module"` in its `package.json`, you can also call it `docs.config.js`.

Each name in `pages` is a file: `index` is `index.md`, and it becomes `index.html`. The menu follows the same order.

## 3. Write the pages {#pages}

```md my-docs/index.md
---
title: Welcome
description: What this project does.
---

## First steps

Read [how to install it](install.html).
```

```md my-docs/install.md
---
title: Install
description: How to install it.
---

Nothing to install.
```

Links between pages use `.html`, because that's how the files are called in the result.

## 4. Build it {#build}

From the folder where `my-docs` is:

```sh Terminal
npx github:ByMykel/littledocs build my-docs
```

The site is now in `my-docs/dist`. Open `index.html` in the browser, no server needed:

{{preview.page}}

## Next {#next}

- [Writing pages](writing-pages.html) has everything you can put in a page
- [Config](config.html) has all the options
