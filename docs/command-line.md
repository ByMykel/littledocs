---
title: Command line
description: The only command there is, and its options.
---

## build {#build}

```sh Terminal
npx github:ByMykel/littledocs build [folder] [--out <folder>] [--offline]
```

| Option | What it does |
| --- | --- |
| `folder` | Where the config is. The current folder by default |
| `--out <folder>` | Where to write the site. It goes before the `out` of the config |
| `--offline` | Doesn't ask GitHub for the contributors, uses the saved list |
| `--help` | Shows the options |

## Examples {#examples}

```sh Terminal
# The folder you are in
npx github:ByMykel/littledocs build

# Another folder, with the result somewhere else
npx github:ByMykel/littledocs build my-docs --out public

# These docs, from the littledocs folder
node bin/littledocs.js build docs
```

## Contributors and the GitHub limit {#token}

GitHub only allows a few requests per hour without an account. If `GITHUB_TOKEN` is set, the build uses it. In GitHub Actions you can pass the one every workflow has:

```yaml .github/workflows/docs.yml
env:
  GITHUB_TOKEN: ${{ github.token }}
```

## In your project {#project}

Add it to the scripts of your `package.json`, so you and your workflows run the same command. `--yes` skips the question `npx` asks the first time:

```json package.json
{
    "scripts": {
        "generate-docs": "npx --yes github:ByMykel/littledocs build docs-source"
    }
}
```

It uses the latest version. To stay on one, add a tag or a commit at the end, like `github:ByMykel/littledocs#v1`.

## From JavaScript {#javascript}

```js build-docs.js
import { build } from "./littledocs/src/build.js";

const { out, pages } = await build("my-docs", { offline: true });
```

## Tests {#tests}

```sh Terminal
npm test
```
