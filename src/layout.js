import { escapeHtml, linkAttrs } from "./html.js";

const CHEVRON =
    '<svg class="brand-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m7 7.5 3-3 3 3m-6 5 3 3 3-3" /></svg>';
const CHECK =
    '<svg class="brand-check" viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>';
const EXTERNAL =
    '<svg class="brand-external" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10M7 17 17 7" /></svg>';
const MARKDOWN =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" fill="currentColor"/><path d="M5.5 15V9l2.5 3 2.5-3v6M15.5 9v6m-2-2 2 2 2-2" fill="none" stroke="var(--bg)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const ICONS = {
    github: '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.67 0 8.2c0 3.63 2.29 6.7 5.47 7.78.4.07.55-.17.55-.39 0-.19-.01-.84-.01-1.53-2.01.38-2.53-.5-2.69-.96-.09-.24-.48-.96-.82-1.16-.28-.15-.68-.53-.01-.54.63-.01 1.08.59 1.23.84.72 1.24 1.87.89 2.33.68.07-.53.28-.89.51-1.1-1.78-.2-3.64-.91-3.64-4.05 0-.89.31-1.63.82-2.2-.08-.21-.36-1.05.08-2.17 0 0 .67-.22 2.2.84.64-.18 1.32-.28 2-.28.68 0 1.36.09 2 .28 1.53-1.07 2.2-.84 2.2-.84.44 1.13.16 1.97.08 2.17.51.57.82 1.3.82 2.2 0 3.15-1.87 3.84-3.65 4.05.29.26.54.75.54 1.52 0 1.1-.01 1.98-.01 2.26 0 .22.15.47.55.39C13.71 14.9 16 11.82 16 8.2 16 3.67 12.42 0 8 0"/></svg>',
    npm: '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 0v16h16V0H0zm13 13h-2V5H8v8H3V3h10v10z"/></svg>',
    shield: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.75 13 3.5v4c0 3.2-2.1 5.6-5 6.75C5.1 13.1 3 10.7 3 7.5v-4z" /></svg>',
};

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

export function extraLinks({ repo, links = [] }) {
    const all = [...(repo ? [{ label: "GitHub", url: repo, icon: "github" }] : []), ...links];
    if (!all.length) return "";
    const items = all.map(
        ({ label, url, icon, sameTab }) =>
            `<li><a class="nav-link" ${sameTab ? `href="${escapeHtml(url)}"` : linkAttrs(url)}><span class="nav-icon">${ICONS[icon] ?? ""}${escapeHtml(label)}</span></a></li>`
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
