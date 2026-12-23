---
title: Variables
description: Values from the config inside the pages.
---

## Using them {#using}

Set them in `vars` and write their name between double braces:

```js docs.config.js
vars: { version: "0.0.0" },
```

```md page.md
The last version is \{{version}}.
```

The last version is {{version}}.

They work everywhere in the page, also in code blocks and in the data at the top. A name that isn't in the config stops the build, so a typo never gets published.

To write the braces without replacing them, put a `\` before.

## Values from your project {#from-files}

The config is JavaScript, so it can read files. The numbers are always the ones of the last build:

```js docs.config.js
import fs from "node:fs";

const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));

export default {
    // ...
    vars: { version },
};
```

Relative paths start from where you run the command. To start from the config, use `new URL("package.json", import.meta.url)`.

## The ones you already have {#built-in}

| Variable | Value |
| --- | --- |
| `{{count.<id>}}` | How many items a [JSON page](json-pages.html) has |
| `\{{contributors}}` | Pictures of the contributors, with the [`contributors`](config.html#other) option |
| `\{{markdown-link}}` | "View as Markdown" link to `index.md`, for sites with JSON pages |
