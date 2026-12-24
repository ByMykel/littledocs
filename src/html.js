import { loadIcon } from "./icons.js";

export const escapeHtml = s =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const formatCount = n => n.toLocaleString("en-US");

export const formatSize = bytes =>
    bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;

const NEW_TAB = ' target="_blank" rel="noopener"';

/** Links to other sites open in a new tab. */
export const linkAttrs = url => `href="${escapeHtml(url)}"${/^https?:/.test(url) ? NEW_TAB : ""}`;

/** `tabs` are { name, html }. With only one, its name is the title of the block. */
export function codeBlock({ id, label, tabs, scroll = false }) {
    const many = tabs.length > 1;
    const head = many
        ? `<div class="code-tabs" role="tablist" aria-label="${escapeHtml(label)}">${tabs
              .map(
                  (tab, i) =>
                      `<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ""}>${escapeHtml(tab.name)}</button>`
              )
              .join("")}</div>`
        : `<span class="code-label">${escapeHtml(tabs[0].name)}</span>`;
    const panels = tabs
        .map(
            (tab, i) =>
                `<pre id="${id}-p${i}"${many ? ` role="tabpanel" aria-labelledby="${id}-t${i}"` : ""}${i ? " hidden" : ""}><code>${tab.html}</code></pre>`
        )
        .join("");
    return `<div class="code-block"><div class="code-head">${head}<button type="button" class="copy" aria-label="Copy code"></button></div>${scroll ? `<div class="scroll">${panels}</div>` : panels}</div>`;
}

const ALERT_ICONS = {
    note: "info",
    tip: "lightbulb",
    important: "warning-circle",
    warning: "warning",
    caution: "warning-octagon",
};

export const ALERTS = Object.keys(ALERT_ICONS);

/** `type` is one of ALERTS. */
export function alert(type, html) {
    const title = type[0].toUpperCase() + type.slice(1);
    return `<div class="alert ${type}"><p class="alert-title">${loadIcon(ALERT_ICONS[type])}${title}</p>\n${html}\n</div>`;
}

/** `columns` are { html, num }, `rows` are lists of HTML cells. */
export function table(columns, rows) {
    const num = i => (columns[i]?.num ? ' class="num"' : "");
    const head = columns.map((column, i) => `<th scope="col"${num(i)}>${column.html}</th>`).join("");
    const body = rows
        .map(cells => `<tr>${cells.map((cell, i) => `<td${num(i)}>${cell}</td>`).join("")}</tr>`)
        .join("\n");
    return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>\n${body}\n</tbody></table></div>`;
}
