import { escapeHtml } from "./html.js";

const STRING = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/;
const NUMBER = /-?\b\d+(?:\.\d+)?\b/;

// The first rule that matches wins. Each type is a t-* class of the theme
const LANGUAGES = {
    json: [
        ["key", /"(?:[^"\\]|\\.)*"(?=\s*:)/],
        ["str", /"(?:[^"\\]|\\.)*"/],
        ["comment", /\/\/.*/],
        ["bool", /\b(?:true|false)\b/],
        ["null", /\bnull\b/],
        ["num", NUMBER],
    ],
    js: [
        ["comment", /\/\/.*|\/\*[\s\S]*?\*\//],
        ["str", STRING],
        ["str", /`(?:[^`\\]|\\.)*`/],
        ["key", /(?<![\w$?.] ?)[\w$]+(?=:)/],
        ["keyword", /\b(?:import|export|default|from|const|let|await|async|function|return|new|if|else|for|of|throw)\b/],
        ["bool", /\b(?:true|false)\b/],
        ["null", /\b(?:null|undefined)\b/],
        ["num", NUMBER],
    ],
    ts: [
        ["comment", /\/\/.*|\/\*[\s\S]*?\*\//],
        ["str", STRING],
        ["str", /`(?:[^`\\]|\\.)*`/],
        ["key", /(?<![\w$?.] ?)[\w$]+(?=\??:)/],
        ["keyword", /\b(?:import|export|default|from|const|let|await|async|function|return|new|if|else|for|of|throw|interface|extends|implements|readonly|as)\b|\btype(?= \w)/],
        ["bool", /\b(?:true|false)\b/],
        ["null", /\b(?:null|undefined)\b/],
        ["num", /\b(?:string|number|boolean|unknown|any|void|never|[A-Z]\w*)\b/],
        ["num", NUMBER],
    ],
    py: [
        ["comment", /#.*/],
        ["str", STRING],
        ["keyword", /\b(?:import|from|as|def|return|with|for|in|if|else|not)\b/],
        ["bool", /\b(?:True|False|None)\b/],
        ["num", NUMBER],
    ],
    sh: [
        ["comment", /^#.*/],
        ["str", STRING],
        ["num", /(?<=[\s[])--?[a-zA-Z][\w-]*/],
    ],
    css: [
        ["comment", /\/\*[\s\S]*?\*\//],
        ["str", STRING],
        ["keyword", /@[\w-]+/],
        ["key", /[\w-]+(?=: )/],
        ["num", /#[\da-f]{3,8}\b|\b\d[\d.]*(?:%|[a-z]+)?/],
    ],
    html: [
        ["comment", /<!--[\s\S]*?-->/],
        ["key", /<\/?[a-z][\w-]*|\/?>/],
        ["str", /(?<==)"[^"]*"/],
        ["num", /[\w-]+(?==")/],
    ],
    yaml: [
        ["comment", /(?<=^|\s)#.*/],
        ["key", /(?<=^\s*(?:- )?)[\w.-]+(?=:)/],
        ["str", STRING],
        ["num", /\$\{\{.*?\}\}/],
    ],
    md: [
        ["comment", /^(?:---|`{3,}.*|:::.*)$/],
        // Only in the data at the top of the page
        ["key", /(?<=^---\n(?:[\w-]+:.*\n)*)[\w-]+(?=:)/],
        ["keyword", /^#{1,6} .*/],
        ["keyword", /\{\{[\w.-]+\}\}/],
        ["str", /`[^`\n]+`/],
        ["bool", /\*\*[^*\n]+\*\*/],
        ["key", /\[[^\]\n]+\](?=\()/],
        ["num", /(?<=\])\([^)\s]+\)/],
        ["num", /^(?:-|\d+\.)(?= )/],
    ],
};

const ready = Object.fromEntries(
    Object.entries(LANGUAGES).map(([lang, rules]) => [
        lang,
        { types: rules.map(([type]) => type), regex: new RegExp(rules.map(([, rule]) => `(${rule.source})`).join("|"), "gm") },
    ])
);

/** Colors the code. Languages that aren't here are only escaped. */
export function highlight(code, lang) {
    if (!ready[lang]) return escapeHtml(code);
    const { types, regex } = ready[lang];
    let html = "";
    let end = 0;
    for (const match of code.matchAll(regex)) {
        const type = types[match.slice(1).findIndex(group => group !== undefined)];
        html += `${escapeHtml(code.slice(end, match.index))}<span class="t-${type}">${escapeHtml(match[0])}</span>`;
        end = match.index + match[0].length;
    }
    return html + escapeHtml(code.slice(end));
}
