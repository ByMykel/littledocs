// What the HTML version needs, but only adds noise to the text: ids, tab marks and HTML blocks
function plainMarkdown(body) {
    const out = [];
    let fence = "";
    let html = false;
    for (const line of body.split("\n")) {
        const [ticks] = line.match(/^`{3,}/) ?? [];
        if (fence) {
            if (line.trim() === fence) fence = "";
            out.push(line);
            continue;
        }
        html = html ? Boolean(line.trim()) : line.startsWith("<");
        if (html || line.startsWith(":::")) continue;
        if (ticks) fence = ticks;
        out.push(ticks ? line : line.replace(/^(#{2,4} .*?)\s*\{#[\w-]+\}$/, "$1"));
    }
    return out
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

/** llms.txt has the list of pages, and llms-full.txt everything they say. */
export function llmsFiles({ title, url = "", repo }, pages) {
    const summary = pages.find(({ id }) => id === "index")?.description ?? pages[0].description;
    const intro = [`# ${title}`, summary && `> ${summary}`, repo && `Source: ${repo}`].filter(Boolean).join("\n\n");
    const list = pages.map(
        ({ id, title, description }) => `- [${title}](${url}${id}.html)${description ? `: ${description}` : ""}`
    );
    const texts = pages.map(({ title, description, body }) =>
        [`# ${title}`, description, plainMarkdown(body)].filter(Boolean).join("\n\n")
    );
    return {
        "llms.txt": `${intro}\n\n## Pages\n\n${list.join("\n")}\n\n## Optional\n\n- [Everything in one file](${url}llms-full.txt): the text of every page\n`,
        "llms-full.txt": `${[intro, ...texts].join("\n\n")}\n`,
    };
}
