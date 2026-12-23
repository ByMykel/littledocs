---
title: Working with LLMs
description: Files for your agent, about littledocs and about your own site.
---

## Ask about littledocs {#ask}

These docs are also in plain text. Give one of these files to your agent:

- [llms.txt](llms.txt): a short list of the pages
- [llms-full.txt](llms-full.txt): everything these docs say, in one file

The full one is small, so it's the best choice for most agents. With it, your agent can set up `littledocs` in your project and write the pages.

## Add it to your site {#your-site}

```js docs.config.js
url: "https://example.com/tools/",
llms: true,
```

Every build creates both files from your pages, so they are never outdated. Your pages also get a link to `llms.txt` that people don't see, but some tools look for.

- `llms.txt` has the title and the `description` of each page, so write good ones. With `url`, its links are complete
- `llms-full.txt` has the text of all the pages, with the [variables](variables.html) already replaced. HTML blocks are left out

Tell your readers about them, with a link to `llms.txt` in your first page.

Sites with [JSON pages](json-pages.html#llms) always have these files, with the fields and an example of each JSON file.
