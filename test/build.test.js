import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { build } from "../src/build.js";
import { highlight } from "../src/highlight.js";
import { inline, readFrontMatter, renderMarkdown } from "../src/markdown.js";

const project = files => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), "littledocs-"));
    for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(folder, name), text);
    return folder;
};

test("inline formatting can be nested, and code is escaped", () => {
    assert.equal(inline("[`a<b>`](page.html) & **x `y`**"), '<a href="page.html"><code>a&lt;b&gt;</code></a> &amp; <strong>x <code>y</code></strong>');
});

test("links to other sites open in a new tab", () => {
    assert.match(inline("[a](https://example.com)"), /target="_blank" rel="noopener"/);
    assert.doesNotMatch(inline("[a](other.html)"), /target/);
});

test("sections go to the table of contents", () => {
    const { html, toc } = renderMarkdown("## One\n\ntext\n\n## Two things {#two}\n\n### Three");
    assert.deepEqual(toc, [["one", "One"], ["two", "Two things"]]);
    assert.match(html, /<h2 id="two">Two things<\/h2>\n<h3>Three<\/h3>/);
});

test("tables, lists and highlighted code", () => {
    const { html } = renderMarkdown('| A | B |\n| --- | ---: |\n| x | 1 |\n\n- a\n- b\n\n```json f.json\n{ "k": "https://x", "n": 1 }\n```');
    assert.match(html, /<td>x<\/td><td class="num">1<\/td>/);
    assert.match(html, /<ul><li>a<\/li><li>b<\/li><\/ul>/);
    assert.match(html, /<span class="t-key">&quot;k&quot;<\/span>: <span class="t-str">&quot;https:\/\/x&quot;<\/span>/);
});

test("alerts and quotes", () => {
    const { html } = renderMarkdown("text\n> [!NOTE]\n> One **two**\n> three\n>\n> - a\n> - b\n\n> [!caution]\n> Careful\n\n> Just [!NOTE] a quote\nafter");
    assert.match(html, /^<p>text<\/p>\n<div class="alert note"><p class="alert-title"><svg.*<\/svg>Note<\/p>\n<p>One <strong>two<\/strong>\nthree<\/p>\n<ul><li>a<\/li><li>b<\/li><\/ul>\n<\/div>/);
    assert.match(html, /<div class="alert caution">.*Caution<\/p>\n<p>Careful<\/p>/);
    assert.match(html, /<blockquote>\n<p>Just \[!NOTE\] a quote<\/p>\n<\/blockquote>\n<p>after<\/p>$/);
    assert.throws(() => renderMarkdown("> [!INFO]\n> x"), /no alert called "INFO".*NOTE, TIP, IMPORTANT, WARNING, CAUTION/);
});

test("code and sections inside an alert", () => {
    const { html, toc } = renderMarkdown("```js a\n1\n```\n\n> [!TIP]\n> ## Inside\n> ```js b\n> 2\n> ```\n\n```js c\n3\n```");
    assert.deepEqual(html.match(/<pre id="[^"]+"/g), ['<pre id="code0-p0"', '<pre id="code1-p0"', '<pre id="code2-p0"']);
    assert.deepEqual(toc, [["inside", "Inside"]]);
});

test("a code block that isn't closed is an error", () => {
    assert.throws(() => renderMarkdown("```js a.js\ncode"), /isn't closed/);
});

test("a longer fence shows other fences as text", () => {
    assert.match(renderMarkdown("````txt x\n```js\n1\n```\n````").html, /<code>```js\n1\n```<\/code>/);
});

test("colors never change the code", () => {
    const text = html => html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    for (const file of ["src/build.js", "src/layout.js", "theme/style.css", "docs/writing-pages.md", "README.md", "package.json"]) {
        const code = fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
        for (const lang of ["js", "json", "md", "css", "html", "yaml", "py", "sh", "txt"]) assert.equal(text(highlight(code, lang)), code);
    }
});

test("colors of a config and a page", () => {
    const js = highlight('import a from "b"; // c\nexport default { name: "https://x", pager: true };', "js");
    assert.match(js, /t-keyword">import<.*t-str">&quot;b&quot;<.*t-comment">\/\/ c</);
    assert.match(js, /t-key">name<\/span>: <span class="t-str">&quot;https:\/\/x&quot;<\/span>, <span class="t-key">pager</);
    const md = highlight("---\ntitle: A\nstyles: b\n---\n\nNote: hi", "md");
    assert.equal(md.match(/t-key"/g).length, 2);
});

test("front matter values can have colons", () => {
    assert.equal(readFrontMatter("---\ntitle: a: b\n---\ntext").meta.title, "a: b");
});

test("a site only needs a name, a title and its pages", async () => {
    const folder = project({
        "docs.config.mjs": 'export default { name: "Demo", title: "Demo docs", nav: [{ title: "Guide", pages: ["index", "next"] }], vars: { n: 3 }, pager: true };',
        "index.md": "---\ntitle: Start\ndescription: A demo.\n---\n\nThere are {{n}} things. Use `\\{{n}}`.",
        "next.md": "---\ntitle: After\n---\n\nBye.",
    });
    const { out, pages } = await build(folder);
    const html = fs.readFileSync(path.join(out, "index.html"), "utf8");
    assert.equal(pages, 2);
    assert.match(html, /<title>Start · Demo docs<\/title>/);
    assert.match(html, /<p>There are 3 things. Use <code>\{\{n\}\}<\/code>.<\/p>/);
    assert.doesNotMatch(html, /undefined|brand-menu|GitHub|<img/);
    assert.match(html, /<a href="next.html"[^>]*><small>Next<\/small>After<\/a>/);
    assert.ok(fs.existsSync(path.join(out, "style.css")));
});

test("icons of the links", async () => {
    const site = icon => project({
        "docs.config.mjs": `export default { name: "D", title: "D", links: [{ label: "Chat", url: "https://example.com", icon: "${icon}" }, { label: "Plain", url: "https://example.com" }], nav: [{ title: "G", pages: ["index"] }] };`,
        "index.md": "---\ntitle: a\n---\ntext",
        "own.svg": '<?xml version="1.0"?>\n<!-- by someone -->\n<svg viewBox="0 0 24 24"><path d="M1 1"/></svg>\n',
        "empty.svg": "",
    });
    const html = async icon => fs.readFileSync(path.join((await build(site(icon))).out, "index.html"), "utf8");
    assert.match(await html("own.svg"), /<span class="nav-icon"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M1 1"\/><\/svg>Chat<\/span>/);
    assert.doesNotMatch(await html("own.svg"), /by someone/);
    assert.match(await html("discord-logo"), /<span class="nav-icon"><svg aria-hidden="true"[^>]*>.*<\/svg>Chat<\/span>[^]*<span class="nav-icon">Plain</);
    await assert.rejects(build(site("discrod")), /no icon called "discrod".*discord-logo/);
    await assert.rejects(build(site("nope.svg")), /Icon not found: .*nope\.svg/);
    await assert.rejects(build(site("empty.svg")), /empty\.svg isn't an SVG/);
});

test("unknown variables and missing pages are errors", async () => {
    const config = 'export default { name: "D", title: "D", nav: [{ title: "G", pages: ["index"] }] };';
    await assert.rejects(build(project({ "docs.config.mjs": config })), /no index\.md/);
    await assert.rejects(build(project({ "docs.config.mjs": config, "index.md": "---\ntitle: a\n---\n{{nope}}" })), /\{\{nope\}\}/);
});

test("pages from JSON files", async () => {
    const folder = project({
        "things.json": '[{"id":1,"tags":["a"]},{"id":2,"tags":["a"],"extra":null}]',
        "docs.config.mjs": `export default { name: "D", title: "D", url: "https://example.com/", nav: [{ title: "Files", pages: "json" }],
            json: { dir: import.meta.dirname, url: "https://example.com", intro: "Hi", tips: [], exampleNote: "One.", fields: { id: "The id" }, endpoints: [{ id: "things", file: "things.json", title: "Things", description: "All." }] } };`,
    });
    const { out } = await build(folder);
    const html = fs.readFileSync(path.join(out, "things.html"), "utf8");
    assert.match(html, /<code>id<\/code><\/td><td><span class="type">number<\/span><\/td><td>The id/);
    assert.match(html, /<code>extra<\/code><span class="opt">optional/);
    assert.match(fs.readFileSync(path.join(out, "things.json.md"), "utf8"), /\| `tags` \| `string\[\]` \| tags \|/);
});

test("text files for LLMs", async () => {
    const page = [
        "---\ntitle: Start\ndescription: The first page.\n---",
        "## One {#one}",
        '<div class="x">\nhidden\n</div>',
        "Version {{v}}.",
        ":::tabs Install\n```sh npm\nnpm i\n```\n:::",
        "````md Markdown\n## Two {#two}\n:::tabs A\n<b>shown</b>\n````",
    ].join("\n\n");
    const folder = project({
        "index.md": page,
        "docs.config.mjs": `export default { name: "D", title: "Demo", url: "https://example.com/", llms: true, vars: { v: 2 }, nav: [{ title: "G", pages: ["index"] }] };`,
    });
    const { out } = await build(folder);
    const read = file => fs.readFileSync(path.join(out, file), "utf8");
    assert.match(read("llms.txt"), /^# Demo\n\n> The first page\.\n\n## Pages\n\n- \[Start\]\(https:\/\/example\.com\/index\.html\): The first page\.\n/);
    assert.equal(
        read("llms-full.txt"),
        "# Demo\n\n> The first page.\n\n# Start\n\nThe first page.\n\n## One\n\nVersion 2.\n\n```sh npm\nnpm i\n```\n\n````md Markdown\n## Two {#two}\n:::tabs A\n<b>shown</b>\n````\n"
    );
    assert.match(read("index.html"), /href="llms\.txt"/);
});
