#!/usr/bin/env node
import path from "node:path";
import { parseArgs } from "node:util";
import { build } from "../src/build.js";

const USAGE = `Usage: littledocs build [folder] [--out <folder>] [--offline]

  folder     where docs.config.js and the pages are (default: this one)
  --out      where to write the site (default: "out" in the config, or dist)
  --offline  don't ask GitHub for the contributors, use the saved list`;

const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { out: { type: "string" }, offline: { type: "boolean" }, help: { type: "boolean" } },
});
const [command, folder = "."] = positionals;

if (values.help || command !== "build") {
    console.log(USAGE);
    process.exit(values.help ? 0 : 1);
}

try {
    const { out, pages } = await build(path.resolve(folder), {
        out: values.out && path.resolve(values.out),
        offline: values.offline,
    });
    console.log(`${pages} pages written to ${out}`);
} catch (error) {
    console.error(error.message);
    process.exit(1);
}
