import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { contributorsHtml, loadContributors } from "./contributors.js";
import { escapeHtml, formatCount } from "./html.js";
import { loadIcon } from "./icons.js";
import { endpointPage, loadEndpoints, markdownFiles } from "./json.js";
import { llmsFiles } from "./llms.js";
import { markdownLink, pager, renderPage } from "./layout.js";
import { inline, readFrontMatter, renderMarkdown } from "./markdown.js";

const THEME = fileURLToPath(new URL("../theme", import.meta.url));

const list = text => (text ? text.split(",").map(item => item.trim()) : []);

const read = file => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");

async function loadConfig(folder) {
    // .mjs is for projects whose package.json doesn't have "type": "module"
    const file = ["docs.config.js", "docs.config.mjs"].map(name => path.join(folder, name)).find(fs.existsSync);
    if (!file) throw new Error(`There is no docs.config.js in ${folder}`);
    const config = (await import(pathToFileURL(file))).default;
    for (const key of ["name", "title", "nav"]) {
        if (!config[key]) throw new Error(`${path.basename(file)} needs "${key}"`);
    }
    return config;
}

function loadPage(folder, id, vars, config) {
    const file = path.join(folder, `${id}.md`);
    if (!fs.existsSync(file)) throw new Error(`The page "${id}" is in the menu, but there is no ${id}.md`);
    const source = read(file).replace(/(\\?)\{\{([\w.-]+)\}\}/g, (all, escaped, name) => {
        if (escaped) return all.slice(1);
        if (!(name in vars)) throw new Error(`${id}.md uses ${all}, but it isn't in the config`);
        return vars[name];
    });
    const { meta, body } = readFrontMatter(source);
    if (!meta.title) throw new Error(`${id}.md needs a title`);
    const { html, toc } = renderMarkdown(body);
    const subtitle = meta.subtitle ?? meta.description;
    return {
        id,
        title: meta.title,
        description: meta.description ?? "",
        content: `<h1>${escapeHtml(meta.title)}</h1>\n${subtitle ? `<p class="subtitle">${inline(subtitle)}</p>\n` : ""}${html}`,
        toc,
        styles: list(meta.styles),
        scripts: [...(config.scripts ?? []), ...list(meta.scripts)],
        markdown: meta.markdown,
        body,
    };
}

/** Builds the site in `folder`, and returns where it is and how many pages it has. */
export async function build(folder, { out, offline = false } = {}) {
    const config = await loadConfig(folder);
    const output = out ?? path.resolve(folder, config.out ?? "dist");
    const files = new Map();

    // Copied as they are: icons, scripts of a page, data...
    for (const asset of config.assets ?? []) {
        const file = path.resolve(folder, asset);
        if (!fs.existsSync(file)) throw new Error(`Asset not found: ${file}`);
        files.set(path.basename(file), fs.readFileSync(file));
    }

    const endpoints = config.json ? loadEndpoints(config.json) : [];
    if (config.json) {
        for (const [name, text] of Object.entries(markdownFiles(config, endpoints))) files.set(name, text);
    }

    const vars = { "markdown-link": markdownLink("index.md"), ...config.vars };
    for (const { id, count } of endpoints) vars[`count.${id}`] = formatCount(count);
    if (config.contributors) {
        const contributors = await loadContributors(config.repo, path.resolve(folder, config.contributors), offline);
        vars.contributors = contributorsHtml(contributors);
        files.set("contributors.json", `${JSON.stringify(contributors, null, 4)}\n`);
    }

    const pages = [];
    const nav = config.nav.map(({ title, pages: ids }) => {
        if (ids === "json") {
            pages.push(...endpoints.map((e, i) => endpointPage(e, endpoints[i - 1], endpoints[i + 1], config.json)));
            return { title, pages: endpoints.map(e => ({ id: e.id, title: e.title, badge: e.badge ?? formatCount(e.count) })) };
        }
        const group = ids.map(id => loadPage(folder, id, vars, config));
        pages.push(...group);
        return { title, pages: group.map(({ id, title }) => ({ id, title, badge: config.badges?.[id] })) };
    });

    const own = pages.filter(page => !endpoints.some(({ id }) => id === page.id));
    if (config.llms && !config.json) {
        for (const [name, text] of Object.entries(llmsFiles(config, own))) files.set(name, text);
    }
    if (config.pager) {
        own.forEach((page, i) => (page.content += `\n${pager(own[i - 1], own[i + 1])}`));
    }

    const links = [...(config.repo ? [{ label: "GitHub", url: config.repo, icon: "github-logo" }] : []), ...(config.links ?? [])]
        .map(link => ({ ...link, icon: link.icon && loadIcon(link.icon, folder) }));
    const site = { icon: files.has("favicon.svg") ? "favicon.svg" : "", ...config, links, files };
    const rendered = pages.map(page => [`${page.id}.html`, renderPage(site, nav, page)]);

    fs.mkdirSync(output, { recursive: true });
    fs.cpSync(THEME, output, { recursive: true });
    for (const [name, content] of [...files, ...rendered]) fs.writeFileSync(path.join(output, name), content);
    return { out: output, pages: pages.length };
}
