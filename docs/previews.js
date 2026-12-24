// The pictures of these docs. They use the code of littledocs, so they always look like the real thing
import { fileURLToPath } from "node:url";
import { iconNames, loadIcon } from "../src/build.js";
import { escapeHtml } from "../src/html.js";
import { endpointPage, loadEndpoints } from "../src/json.js";
import { brand, extraLinks, navGroup, pager, renderPage } from "../src/layout.js";
import { renderMarkdown } from "../src/markdown.js";

// Markdown ends an HTML block at the first empty line
const oneBlock = html => html.replace(/\n\s*/g, "\n").trim();

// The ids and aria-controls are for the real menu of the page
const picture = (label, ...parts) => {
    const html = parts.map(part => `<div>${part}</div>`).join("\n");
    return oneBlock(
        `<div class="preview" role="img" aria-label="${escapeHtml(label)}"><div class="preview-parts" inert>\n${html.replace(/ (id|aria-controls)="[^"]*"| hidden(?=>)/g, "")}\n</div></div>`
    );
};

const letterIcon = (letter, color) =>
    `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${color}"/><text x="16" y="22.5" fill="#fff" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle">${letter}</text></svg>`)}`;

const [api, tools, blog] = [letterIcon("A", "#2f54eb"), letterIcon("T", "#0d9488"), letterIcon("B", "#e0457b")];

const one = { group: "Demo", name: "API", icon: api };
const several = {
    ...one,
    url: "https://example.com/api/",
    sites: [
        { group: "Demo", name: "API", url: "https://example.com/api/" },
        { group: "Demo", name: "Tools", url: "https://example.com/tools/", icon: tools },
        { name: "Blog", url: "https://example.com/blog/", icon: blog, external: true },
    ],
};

// Less empty space than a real page, so the text can be bigger
const COMPACT = `html { overflow: hidden; }
@media (min-width: 861px) {
    .layout { grid-template-columns: 11rem minmax(0, 1fr) 8rem; gap: 2.25rem; padding: 0 1.75rem; }
    .sidebar, .toc, main { padding-top: 2rem; }
    .toc { display: block; }
}`;

const page = (config, nav, content, { css = "", size = "" } = {}) => {
    const site = { title: config.name, icon: "", files: new Map(), ...config };
    const html = renderPage(site, nav, { description: "", styles: [], scripts: [], ...content });
    const doc = escapeHtml(html.replace("</head>", `<style>${COMPACT}${css}</style>\n</head>`)).replace(/\n/g, "&#10;");
    return `<div class="preview preview-page ${size}"><iframe title="Example of a page" srcdoc="${doc}" scrolling="no" loading="lazy" tabindex="-1" inert></iframe></div>`;
};

const demoPage = (title, description, markdown) => ({
    id: "index",
    title,
    content: `<h1>${title}</h1>\n<p class="subtitle">${description}</p>\n${renderMarkdown(markdown).html}`,
    toc: renderMarkdown(markdown).toc,
});

const booksJson = {
    dir: fileURLToPath(new URL(".", import.meta.url)),
    url: "https://example.com/books/data",
    exampleNote: "A real item from the file.",
    fields: { id: "Unique id", title: "Title of the book" },
    endpoints: [
        { id: "books", file: "books.json", title: "Books", description: "All the books.", notes: ["Sorted by `id`."] },
    ],
};
const [books] = loadEndpoints(booksJson);

const welcome = demoPage(
    "Welcome",
    "What this project does.",
    "## First steps\n\nRead [how to install it](install.html)."
);
const demoNav = [
    {
        title: "Guide",
        pages: [
            { id: "index", title: "Welcome" },
            { id: "install", title: "Install" },
        ],
    },
];

const colors = `:root {
    --bg: #fffdf8;
    --accent: #b4532a;
}

@media (prefers-color-scheme: dark) {
    :root {
        --bg: #14110e;
        --accent: #f0a07a;
    }
}`;

const groups = [
    {
        title: "Start here",
        pages: [
            { id: "index", title: "Introduction" },
            { id: "getting-started", title: "Getting started" },
        ],
    },
    { title: "Reference", pages: [{ id: "config", title: "Config" }] },
];

export const previews = {
    "colors-css": colors,
    "preview.groups": picture("A menu with two groups", groups.map(group => navGroup(group, "index")).join("")),
    "preview.badges": picture(
        "A menu where the Status page has 95.8% next to it",
        navGroup(
            {
                title: "Overview",
                pages: [
                    { id: "index", title: "Quick start" },
                    { id: "status", title: "Status", badge: "95.8%" },
                ],
            },
            "index"
        )
    ),
    "preview.links": picture(
        "GitHub and Privacy links with their icons",
        extraLinks({
            links: [
                { label: "GitHub", url: "https://github.com/you/demo", icon: loadIcon("", "github") },
                { label: "Privacy", url: "https://example.com/privacy/", icon: loadIcon("", "privacy-policy") },
            ],
        })
    ),
    "preview.icons": oneBlock(
        `<ul class="icon-list">${iconNames().map(name => `<li>${loadIcon("", name)}<code>${name}</code></li>`).join("\n")}</ul>`
    ),
    "preview.pager": oneBlock(
        `<div class="preview preview-wide" role="img" aria-label="Links to the previous and the next page"><div inert>${pager({ id: "index", title: "Introduction" }, { id: "config", title: "Config" })}</div></div>`
    ),
    "preview.sites": picture(
        "The name as a button, and the menu it opens with the three sites",
        brand(several).sidebar,
        brand(several).menu
    ),
    "preview.one-site": picture("The logo and the name, without a menu", brand(one).sidebar),
    "preview.page": page({ name: "Demo", title: "Demo docs" }, demoNav, welcome, { size: "small" }),
    "preview.colors": page({ name: "Demo", title: "Demo docs" }, demoNav, welcome, { css: colors, size: "small" }),
    "preview.json": page(
        { name: "Books" },
        [
            { title: "Overview", pages: [{ id: "index", title: "Quick start" }] },
            { title: "Files", pages: [{ id: "books", title: "Books", badge: "3" }] },
        ],
        endpointPage(books, undefined, undefined, booksJson)
    ),
};
