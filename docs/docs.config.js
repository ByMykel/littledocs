import { previews } from "./previews.js";

export default {
    name: "littledocs",
    title: "littledocs",
    url: "https://bymykel.com/littledocs/",
    repo: "https://github.com/ByMykel/littledocs",
    out: "../dist/littledocs",
    assets: ["favicon.svg", "data-example.js", "previews.css", "home.css"],
    styles: ["previews.css"],
    links: [{ label: "Privacy", url: "https://bymykel.com/privacy/", icon: "shield", sameTab: true }],
    pager: true,
    llms: true,
    nav: [
        { title: "Start here", pages: ["index", "getting-started", "how-it-works"] },
        { title: "Guides", pages: ["writing-pages", "menu-and-sites", "variables", "styles-and-scripts", "json-pages", "llms"] },
        { title: "Reference", pages: ["config", "command-line", "errors"] },
    ],
    vars: { version: "0.0.0", pages: 12, ...previews },
    footer: "Built with littledocs, from the Markdown files in its <code>docs</code> folder.",
};
