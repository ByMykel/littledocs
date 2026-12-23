import fs from "node:fs";
import { escapeHtml } from "./html.js";

const BOTS = new Set(["actions-user"]);

async function githubPages(url) {
    const headers = { Accept: "application/vnd.github+json" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const items = [];
    for (let page = 1; ; page++) {
        const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}per_page=100&page=${page}`, { headers });
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
        const batch = await res.json();
        items.push(...batch);
        if (batch.length < 100) return items;
    }
}

// Authors of commits and of merged pull requests, because a rewritten history can lose the commits
async function fetchContributors(repo) {
    const api = repo.replace("https://github.com/", "https://api.github.com/repos/");
    const [authors, pulls] = await Promise.all([
        githubPages(`${api}/contributors`),
        githubPages(`${api}/pulls?state=closed`),
    ]);
    const byLogin = new Map();
    const add = (user, count, url) => {
        if (user?.type !== "User" || BOTS.has(user.login)) return;
        const entry = byLogin.get(user.login) ?? { login: user.login, avatar: user.avatar_url, url, count: 0 };
        entry.count += count;
        byLogin.set(user.login, entry);
    };
    for (const author of authors) {
        add(author, author.contributions, `${repo}/commits?author=${encodeURIComponent(author.login)}`);
    }
    for (const { user, merged_at: merged } of pulls) {
        if (!merged) continue;
        add(user, 1, `${repo}/pulls?q=${encodeURIComponent(`is:pr is:merged author:${user.login}`)}`);
    }
    return [...byLogin.values()]
        .sort((a, b) => b.count - a.count)
        .map(({ login, avatar, url }) => ({ login, avatar, url }));
}

/** `saved` is the list of the last build, for when there is no connection or GitHub limits the requests. */
export async function loadContributors(repo, saved, offline) {
    if (!offline) {
        try {
            return await fetchContributors(repo);
        } catch (error) {
            console.warn(`Couldn't get the contributors (${error.message}), using the saved list`);
        }
    }
    return saved && fs.existsSync(saved) ? JSON.parse(fs.readFileSync(saved, "utf8")) : [];
}

export function contributorsHtml(contributors) {
    const avatars = contributors.map(({ login, avatar, url }) => {
        const name = escapeHtml(login);
        const src = `${avatar}${avatar.includes("?") ? "&" : "?"}s=88`;
        return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" title="${name}"><img src="${escapeHtml(src)}" alt="${name}" width="44" height="44" loading="lazy"></a>`;
    });
    return `<div class="contributor-list">${avatars.join("")}</div>`;
}
