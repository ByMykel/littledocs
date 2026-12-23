import { highlight } from "./highlight.js";
import { codeBlock, escapeHtml, linkAttrs, table } from "./html.js";

const slug = text =>
    text
        .toLowerCase()
        .replace(/<[^>]+>|`/g, "")
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-|-$/g, "");

/** Code, links and bold. HTML tags and entities are kept, because the author of the page wrote them. */
export function inline(text) {
    // Finished pieces are replaced with \0index\0, so the next steps don't touch them
    const saved = [];
    const save = html => `\0${saved.push(html) - 1}\0`;
    const restore = html => html.replace(/\0(\d+)\0/g, (_, i) => restore(saved[i]));
    const wrap = (before, content, after) => save(before) + content + save(after);
    const html = text
        .replace(/`([^`]+)`/g, (_, code) => save(`<code>${escapeHtml(code)}</code>`))
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => wrap(`<a ${linkAttrs(url)}>`, label, "</a>"))
        .replace(/<\/?[a-z][^>]*>|&#?\w+;/gi, save)
        .replace(/\*\*([^*]+)\*\*/g, (_, bold) => wrap("<strong>", bold, "</strong>"));
    return restore(escapeHtml(html));
}

/** The lines between --- at the top of a page, as "key: value". */
export function readFrontMatter(source) {
    const match = source.match(/^---\n([\s\S]*?)\n---\n/);
    if (!match) return { meta: {}, body: source };
    const meta = Object.fromEntries(
        match[1].split("\n").map(line => {
            const at = line.indexOf(":");
            if (at < 0) throw new Error(`Expected "key: value" and got "${line}"`);
            return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
        })
    );
    return { meta, body: source.slice(match[0].length) };
}

const cellsOf = row =>
    row
        .trim()
        .replace(/^\||\|$/g, "")
        .split(/(?<!\\)\|/)
        .map(cell => cell.trim().replace(/\\\|/g, "|"));

// A fence with more backticks can have other fences inside
const FENCE = /^(`{3,})(\w*) ?(.*)$/;
const LIST_ITEM = /^(-|\d+\.) /;
const startsBlock = line => /^(#{2,4} |```|:::|<|\|)/.test(line) || LIST_ITEM.test(line);

/** Turns a page into HTML, with the list of its sections for "On this page". */
export function renderMarkdown(source) {
    const lines = source.split("\n");
    const html = [];
    const toc = [];
    let i = 0;
    let blocks = 0;

    const until = end => {
        const from = i;
        while (i < lines.length && !end(lines[i])) i++;
        return lines.slice(from, i);
    };

    const readFence = () => {
        const [, marks, lang, name] = lines[i++].match(FENCE);
        const code = until(line => line === marks).join("\n");
        if (i >= lines.length) throw new Error(`Code block "${name || lang}" isn't closed`);
        i++;
        return { lang, name: name || lang, code };
    };

    const block = (label, fences) =>
        codeBlock({
            id: `code${blocks++}`,
            label,
            tabs: fences.map(({ name, code, lang }) => ({ name, html: highlight(code, lang) })),
        });

    while (i < lines.length) {
        const line = lines[i];

        if (!line.trim()) {
            i++;
        } else if (line.startsWith("```")) {
            const fence = readFence();
            if (fence.lang === "stats") {
                const stats = fence.code.split("\n").map(stat => stat.split(/:\s*/));
                html.push(
                    `<div class="stats">${stats
                        .map(
                            ([label, value]) =>
                                `<div class="stat"><span class="stat-num">${escapeHtml(value)}</span><span class="stat-label">${escapeHtml(label)}</span></div>`
                        )
                        .join("")}</div>`
                );
            } else html.push(block("", [fence]));
        } else if (line.startsWith(":::tabs")) {
            const fences = [];
            i++;
            while (i < lines.length && lines[i] !== ":::") {
                if (lines[i].startsWith("```")) fences.push(readFence());
                else i++;
            }
            if (i++ >= lines.length) throw new Error(`"${line}" isn't closed`);
            html.push(block(line.slice(":::tabs".length).trim(), fences));
        } else if (/^#{2,4} /.test(line)) {
            const [, marks, text, id] = line.match(/^(#+) (.*?)(?:\s*\{#([\w-]+)\})?$/);
            const level = marks.length;
            const anchor = id ?? slug(text);
            if (level === 2) toc.push([anchor, inline(text)]);
            html.push(level === 2 || id ? `<h${level} id="${anchor}">${inline(text)}</h${level}>` : `<h${level}>${inline(text)}</h${level}>`);
            i++;
        } else if (line.startsWith("|")) {
            const [head, align, ...rows] = until(l => !l.startsWith("|")).map(cellsOf);
            const columns = head.map((cell, c) => ({ html: inline(cell), num: align[c].endsWith(":") }));
            html.push(table(columns, rows.map(row => row.map(inline))));
        } else if (LIST_ITEM.test(line)) {
            const tag = line.startsWith("-") ? "ul" : "ol";
            const items = until(l => !LIST_ITEM.test(l)).map(l => `<li>${inline(l.replace(LIST_ITEM, ""))}</li>`);
            html.push(`<${tag}>${items.join("")}</${tag}>`);
        } else if (line.startsWith("<")) {
            const raw = until(l => !l.trim()).join("\n");
            for (const [, id, label] of raw.matchAll(/id="([^"]+)" data-toc="([^"]+)"/g)) toc.push([id, label]);
            html.push(raw);
        } else {
            i++;
            const more = until(l => !l.trim() || startsBlock(l));
            html.push(`<p>${inline([line, ...more].join("\n"))}</p>`);
        }
    }

    return { html: html.join("\n"), toc };
}
