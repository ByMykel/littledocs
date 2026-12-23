/** Pages made from JSON files: how to get each one, its fields and an example. */
import fs from "node:fs";
import path from "node:path";
import { highlight } from "./highlight.js";
import { codeBlock, escapeHtml, formatCount, formatSize, table } from "./html.js";
import { markdownLink, pager } from "./layout.js";
import { inline } from "./markdown.js";

export const MORE = Symbol("more");
const MAX_ARRAY = 2;
const MAX_STRING = 160;
const LARGE_FILE = 20e6;

const typeOf = value => (value === null ? "null" : Array.isArray(value) ? "array" : typeof value);

/** Goes through every item, so fields that are null or missing on the first one still get their type. */
function collectFields(items, descriptions) {
    const keys = [];
    const info = {};
    for (const item of items) {
        let previous = null;
        for (const [key, value] of Object.entries(item)) {
            if (!(key in info)) {
                // Keep optional fields next to the field they follow in the item
                keys.splice(previous === null ? 0 : keys.indexOf(previous) + 1, 0, key);
                info[key] = { types: new Set(), elements: new Set(), nested: new Set(), nullable: false, count: 0 };
            }
            const field = info[key];
            field.count++;
            if (value === null) field.nullable = true;
            else field.types.add(typeOf(value));
            for (const element of Array.isArray(value) ? value : [value]) {
                if (Array.isArray(value)) field.elements.add(typeOf(element));
                if (typeOf(element) === "object") Object.keys(element).forEach(k => field.nested.add(k));
            }
            previous = key;
        }
    }
    return keys.map(key => {
        const { types, elements, nested, nullable, count } = info[key];
        const names = (types.size ? [...types] : ["string"]).map(type => {
            if (type !== "array") return type;
            const element = [...elements].filter(e => e !== "null").join("|") || "any";
            return `${element}[]`;
        });
        if (nullable) names.push("null");
        return {
            key,
            type: names.join(" | "),
            shape: nested.size ? `{ ${[...nested].join(", ")} }` : "",
            optional: count < items.length,
            description: descriptions[key] ?? key.replace(/_/g, " "),
        };
    });
}

/** The item with the most data, so the example shows as many fields as possible. */
function pickSample(items) {
    const isFilled = value => value !== null && value !== false && !(Array.isArray(value) && !value.length);
    const score = item => Object.values(item).filter(isFilled).length;
    return items.reduce((best, item) => (score(item) > score(best) ? item : best));
}

function printValue(value, wrap, indent = 0) {
    const pad = "  ".repeat(indent + 1);
    const end = "  ".repeat(indent);
    if (value === null) return wrap("null", "null");
    if (typeof value === "boolean") return wrap("bool", String(value));
    if (typeof value === "number") return wrap("num", String(value));
    if (typeof value === "string") {
        return wrap("str", JSON.stringify(value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…` : value));
    }
    const more = value[MORE] ? [pad + wrap("comment", `// ${value[MORE]}`)] : [];
    if (Array.isArray(value)) {
        if (!value.length) return "[]";
        const shown = value.slice(0, MAX_ARRAY).map(v => `${pad}${printValue(v, wrap, indent + 1)},`);
        if (value.length > MAX_ARRAY) more.push(pad + wrap("comment", `// ${value.length - MAX_ARRAY} more`));
        return `[\n${[...shown, ...more].join("\n")}\n${end}]`;
    }
    const lines = Object.entries(value).map(([k, v]) => {
        const key = /^[a-z_][a-z0-9_]*$/i.test(k) ? k : JSON.stringify(k);
        return `${pad}${wrap("key", key)}: ${printValue(v, wrap, indent + 1)},`;
    });
    if (!lines.length && !more.length) return "{}";
    return `{\n${[...lines, ...more].join("\n")}\n${end}}`;
}

const asHtml = (type, text) => `<span class="t-${type}">${escapeHtml(text)}</span>`;
const asText = (_type, text) => text;

// An array shows one item, and the comment says how many more there are
function describeArray(items, json) {
    const sample = [pickSample(items)];
    sample[MORE] = `${formatCount(items.length - 1)} more`;
    return {
        count: items.length,
        sample,
        schema: [{ text: json.arrayNote ?? "An array of objects. Fields marked optional aren't on every item.", textMd: "Array of objects:", fields: collectFields(items, json.fields) }],
    };
}

function describeKeyed(data, json) {
    const items = Object.values(data);
    const picked = pickSample(items);
    const key = Object.keys(data)[items.indexOf(picked)];
    return {
        count: items.length,
        sample: { [key]: picked, [MORE]: `${formatCount(items.length - 1)} more ids` },
        schema: [{ text: json.keyedNote ?? "An object keyed by item `id`." }],
    };
}

/** An endpoint can have its own `describe` for files with another shape. */
export function loadEndpoints(json) {
    return json.endpoints.flatMap(endpoint => {
        const file = path.join(json.dir, endpoint.file);
        if (!fs.existsSync(file)) {
            console.warn(`${endpoint.file} not found, skipping it`);
            return [];
        }
        const data = JSON.parse(fs.readFileSync(file, "utf8"));
        if (!Object.keys(data).length) {
            console.warn(`${endpoint.file} is empty, skipping it`);
            return [];
        }
        const described = endpoint.describe
            ? endpoint.describe(data, { MORE, collectFields: items => collectFields(items, json.fields) })
            : Array.isArray(data)
              ? describeArray(data, json)
              : describeKeyed(data, json);
        return {
            unit: "items",
            notes: [],
            ...endpoint,
            ...described,
            size: fs.statSync(file).size,
            url: `${json.url}/${endpoint.file}`,
            // Not agents.md, because agent tools read that name as instructions
            markdown: `${endpoint.file}.md`,
        };
    });
}

const camel = s => s.replace(/_(\w)/g, (_, c) => c.toUpperCase());

/** Ways to download a file. The names of the variables come from the file. */
export function snippets(url) {
    const file = url.split("/").pop();
    const name = file.replace(".json", "");
    return [
        { name: "URL", code: url },
        { name: "curl", lang: "sh", code: `curl -L ${url} -o ${file}` },
        { name: "JavaScript", lang: "js", code: `const res = await fetch("${url}");\nconst ${camel(name)} = await res.json();` },
        { name: "Python", lang: "py", code: `import requests\n\n${name} = requests.get("${url}").json()` },
    ];
}

const fieldsTable = fields =>
    table(
        [{ html: "Field" }, { html: "Type" }, { html: "Description" }],
        fields.map(({ key, type, shape, optional, description }) => [
            `<code>${escapeHtml(key)}</code>${optional ? '<span class="opt">optional</span>' : ""}`,
            `<span class="type">${escapeHtml(type)}</span>${shape ? `<div class="shape">${escapeHtml(shape)}</div>` : ""}`,
            escapeHtml(description),
        ])
    );

export function endpointPage(endpoint, previous, next, json) {
    const { title, description, markdown, count, unit, size, url, file, notes, schema, sample } = endpoint;
    const isLarge = size > LARGE_FILE;
    const content = [
        `<h1>${escapeHtml(title)}</h1>`,
        `<p class="subtitle">${inline(description)}</p>`,
        markdownLink(markdown),
        '<h2 id="request">Request</h2>',
        `<div class="meta"><span>${formatCount(count)} ${unit}</span><span${isLarge ? ' class="warn"' : ""}>${formatSize(size)}${isLarge ? ", large download" : ""}</span><a href="${url}" target="_blank" rel="noopener">Open raw file ↗</a></div>`,
        codeBlock({ id: "request-code", label: file, tabs: snippets(url).map(({ name, code, lang }) => ({ name, html: highlight(code, lang) })) }),
        notes.length ? `<ul>${notes.map(note => `<li>${inline(note)}</li>`).join("")}</ul>` : "",
        '<h2 id="schema">Schema</h2>',
        ...schema.map(({ text, fields }) => `<p>${inline(text)}</p>${fields ? fieldsTable(fields) : ""}`),
        '<h2 id="example">Example</h2>',
        `<p>${inline(json.exampleNote)}</p>`,
        codeBlock({ id: "example-code", tabs: [{ name: "Response", html: printValue(sample, asHtml) }], scroll: true }),
        pager(previous, next),
    ];
    return {
        id: endpoint.id,
        title,
        description: description.replace(/`/g, ""),
        content: content.filter(Boolean).join("\n"),
        toc: [
            ["request", "Request"],
            ["schema", "Schema"],
            ["example", "Example"],
        ],
        styles: [],
        scripts: [],
        markdown,
    };
}

// ---------- Markdown for agents ----------

const fieldsTableMd = fields =>
    [
        "| Field | Type | Description |",
        "| --- | --- | --- |",
        ...fields.map(
            ({ key, type, shape, optional, description }) =>
                `| \`${key}\`${optional ? " (optional)" : ""} | \`${type.replace(/\|/g, "\\|")}\`${shape ? ` ${shape}` : ""} | ${description} |`
        ),
    ].join("\n");

export function endpointMarkdown(endpoint, json, level = 1) {
    const { title, description, url, size, count, unit, notes, schema, sample } = endpoint;
    const h = "#".repeat(level);
    const facts = [`URL: ${url}`, ...(json.facts ?? []), `Size: ${formatSize(size)}, ${formatCount(count)} ${unit}`, ...notes];
    return [
        `${h} ${title}`,
        description,
        facts.map(fact => `- ${fact}`).join("\n"),
        `${h}# Schema`,
        ...schema.flatMap(({ text, textMd, fields }) => [textMd ?? text, ...(fields ? [fieldsTableMd(fields)] : [])]),
        `${h}# Example`,
        json.exampleNote,
        `\`\`\`jsonc\n${printValue(sample, asText)}\n\`\`\`\n`,
    ].join("\n\n");
}

/** llms.txt, llms-full.txt and the Markdown version of every page. */
export function markdownFiles(config, endpoints) {
    const { json } = config;
    const intro = `# ${config.title}\n\n${json.intro}`;
    const list = endpoints
        .map(
            ({ title, markdown, description, file, size }) =>
                `- [${title}](${config.url}${markdown}): ${description} \`${file}\`, ${formatSize(size)}`
        )
        .join("\n");
    const tips = `## Tips\n\n${json.tips.map(tip => `- ${tip}`).join("\n")}`;
    const example = snippets(endpoints[0].url).find(({ name }) => name === "JavaScript").code;
    return {
        "llms.txt": `${intro}\n\n## Endpoints\n\n${list}\n\n${tips}\n\n## Optional\n\n- [Everything in one file](${config.url}llms-full.txt): every schema and example\n`,
        "index.md": `${intro}\n\n## Fetch data\n\n\`\`\`js\n${example}\n\`\`\`\n\n## Endpoints\n\n${list}\n\n${tips}\n`,
        "llms-full.txt": `${intro}\n\n${tips}\n\n${endpoints.map(endpoint => endpointMarkdown(endpoint, json, 2)).join("\n")}`,
        ...Object.fromEntries(endpoints.map(endpoint => [endpoint.markdown, endpointMarkdown(endpoint, json)])),
    };
}
