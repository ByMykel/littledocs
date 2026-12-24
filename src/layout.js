import { escapeHtml, linkAttrs } from "./html.js";

const CHEVRON =
    '<svg class="brand-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m7 7.5 3-3 3 3m-6 5 3 3 3-3" /></svg>';
const CHECK =
    '<svg class="brand-check" viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>';
const EXTERNAL =
    '<svg class="brand-external" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10M7 17 17 7" /></svg>';
const MARKDOWN =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" fill="currentColor"/><path d="M5.5 15V9l2.5 3 2.5-3v6M15.5 9v6m-2-2 2 2 2-2" fill="none" stroke="var(--bg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const markdownLink = href => `<a class="md-link" href="${href}">${MARKDOWN}View as Markdown</a>`;

const pagerLink = (page, label) =>
    page
        ? `<a href="${page.id}.html"${label === "Next" ? ' style="text-align:right"' : ""}><small>${label}</small>${escapeHtml(page.title)}</a>`
        : "<span></span>";

export const pager = (previous, next) =>
    `<nav class="pager" aria-label="Pagination">${pagerLink(previous, "Previous")}${pagerLink(next, "Next")}</nav>`;

const brandName = ({ name, group }) =>
    `<span class="brand-name">${group ? `<small>${escapeHtml(group)}</small>` : ""}${escapeHtml(name)}</span>`;

const logo = (src, size = 34) => src && `<img src="${escapeHtml(src)}" alt="" width="${size}" height="${size}" />`;

function siteLink(site, config) {
    const isCurrent = site.url === config.url;
    const icon = isCurrent ? config.icon : (site.icon ?? `${site.url}favicon.svg`);
    const attrs = isCurrent ? ' aria-current="page"' : site.external ? ' target="_blank" rel="noopener"' : "";
    return `<a href="${escapeHtml(site.url)}"${attrs}>${logo(icon)}${brandName(site)}${isCurrent ? CHECK : ""}${site.external ? EXTERNAL : ""}</a>`;
}

/** The menu to go from one site to another. Without other sites it is only the logo and the name. */
export function brand(config) {
    const sites = config.sites ?? [];
    if (!sites.length) {
        const text = site => `<div class="brand-text">${logo(config.icon, 24)}${brandName(site)}</div>`;
        return { topbar: text({ name: config.name }), sidebar: text(config), menu: "" };
    }
    const button = (attrs, content) =>
        `<button type="button" ${attrs} aria-expanded="false" aria-controls="brand-menu">${content}${CHEVRON}</button>`;
    const links = external =>
        sites
            .filter(site => Boolean(site.external) === external)
            .map(site => siteLink(site, config))
            .join("\n");
    return {
        topbar: button('class="topbar-brand"', logo(config.icon, 30) + brandName({ name: config.name })),
        sidebar: button('class="brand-button" id="brand-button"', logo(config.icon) + brandName(config)),
        menu: `<div class="brand-menu" id="brand-menu" hidden>\n${[links(false), links(true)].filter(Boolean).join('\n<hr class="brand-sep" />\n')}\n</div>`,
    };
}

const navLink = ({ id, title, badge }, current) =>
    `<li><a class="nav-link" href="${id}.html"${id === current ? ' aria-current="page"' : ""}><span>${escapeHtml(title)}</span>${badge ? `<span class="nav-count">${escapeHtml(badge)}</span>` : ""}</a></li>`;

export const navGroup = ({ title, pages }, current) =>
    `<div class="nav-group"><p class="nav-title">${escapeHtml(title)}</p><ul>\n${pages.map(page => navLink(page, current)).join("\n")}\n</ul></div>`;

/** Here the `icon` of a link is already the SVG, not the name of the file. */
export function extraLinks({ links = [] }) {
    if (!links.length) return "";
    const items = links.map(
        ({ label, url, icon, sameTab }) =>
            `<li><a class="nav-link" ${sameTab ? `href="${escapeHtml(url)}"` : linkAttrs(url)}><span class="nav-icon">${icon ?? ""}${escapeHtml(label)}</span></a></li>`
    );
    return `<hr class="nav-sep" />\n<ul class="nav-extra">\n${items.join("\n")}\n</ul>`;
}

const meta = (attr, name, content) => `<meta ${attr}="${name}" content="${escapeHtml(content)}" />`;

function head(config, page) {
    const title = `${page.title} · ${config.title}`;
    const shared = page.id === "index" ? config.title : title;
    const { image } = config;
    const has = file => config.files.has(file);
    return [
        '<meta charset="UTF-8" />',
        '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        `<title>${escapeHtml(title)}</title>`,
        meta("name", "description", page.description),
        has("favicon.ico") && '<link rel="icon" href="favicon.ico" sizes="48x48" />',
        has("favicon.svg") && '<link rel="icon" href="favicon.svg" type="image/svg+xml" />',
        has("apple-touch-icon.png") && '<link rel="apple-touch-icon" href="apple-touch-icon.png" />',
        page.markdown && `<link rel="alternate" type="text/markdown" href="${page.markdown}" title="Markdown version" />`,
        has("llms.txt") && '<link rel="alternate" type="text/plain" href="llms.txt" title="llms.txt" />',
        meta("property", "og:type", "website"),
        config.url && meta("property", "og:url", config.url),
        meta("property", "og:title", shared),
        meta("property", "og:description", page.description),
        image && meta("property", "og:image", new URL(image, config.url).href),
        meta("name", "twitter:card", image ? "summary_large_image" : "summary"),
        '<link rel="stylesheet" href="fonts/inter.css" />',
        '<link rel="stylesheet" href="style.css" />',
        ...[...(config.styles ?? []), ...page.styles].map(file => `<link rel="stylesheet" href="${file}" />`),
    ]
        .filter(Boolean)
        .join("\n");
}

/** `page` is { id, title, description, content, toc, styles, scripts, markdown }. */
export function renderPage(config, nav, page) {
    const { topbar, sidebar, menu } = brand(config);
    const toc = page.toc.map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join("\n");
    return `<!doctype html>
<html lang="${config.lang ?? "en"}">
<head>
${head(config, page)}
</head>

<body>
<a class="skip" href="#content">Skip to content</a>

<header class="topbar">
<button type="button" class="copy" id="nav-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="sidebar"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" /></svg></button>
${topbar}
</header>
<div class="scrim" id="scrim"></div>
${menu}

<div class="layout">
<aside class="sidebar" id="sidebar">
<div class="brand">${sidebar}</div>
<nav aria-label="Documentation">
${nav.map(group => navGroup(group, page.id)).join("\n")}
${extraLinks(config)}
</nav>
</aside>

<main id="content">
${page.content}
${config.footer ? `<p class="footer-note">${config.footer}</p>` : ""}
</main>

<aside class="toc" aria-label="On this page">
${toc ? `<p class="toc-title">On this page</p>\n<ul>\n${toc}\n</ul>` : ""}
</aside>
</div>

${[...page.scripts, "docs.js"].map(file => `<script src="${file}"></script>`).join("\n")}
</body>
</html>
`;
}
