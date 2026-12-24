---
title: Errors
description: What each error means and how to fix it.
---

## In the config {#config}

| Error | What to do |
| --- | --- |
| `There is no docs.config.js in ...` | Check the folder in the command |
| `docs.config.js needs "nav"` | Add that option. `name`, `title` and `nav` are required |
| `Asset not found: ...` | Fix the path in `assets`. It starts from the config |
| `There is no icon called "..."` | Use one of the [names](menu-and-sites.html#icons), or the path of an SVG file |
| `Icon not found: ...` | Fix the path in `icon`. It starts from the config |
| `... isn't an SVG` | Open that icon file, its content is something else |
| `Unexpected token 'export'` | Call the config `docs.config.mjs` |

## In a page {#page}

| Error | What to do |
| --- | --- |
| `The page "x" is in the menu, but there is no x.md` | Create the file, or take it out of `nav` |
| `x.md needs a title` | Add `title` at the top, between the `---` lines |
| `Expected "key: value" and got "..."` | A line at the top of the page has no `:` |
| `x.md uses \{{name}}, but it isn't in the config` | Add it to `vars`, or put a `\` before the braces |
| `Code block "..." isn't closed` | Add the closing backticks, alone in their line |
| `There is no alert called "..."` | Use one of the [five types](writing-pages.html#alerts) |
| `":::tabs ..." isn't closed` | Add a line with `:::` after the last code block |

## Only a warning {#warnings}

These don't stop the build:

| Warning | What it means |
| --- | --- |
| `x.json not found, skipping it` | That file won't have a page |
| `x.json is empty, skipping it` | The same, because there is nothing to show |
| `Couldn't get the contributors` | GitHub didn't answer, so it uses the saved list |

## It builds, but looks wrong {#looks-wrong}

- **A page you deleted is still there.** Old files aren't removed from the output folder. Delete it and build again
- **A script or style doesn't load.** Being in `styles` or `scripts` isn't enough, it has to be in `assets` too
- **Markdown shows up as text.** It's probably inside HTML, leave an empty line after the block
- **There is no logo.** Add a `favicon.svg` to `assets`
