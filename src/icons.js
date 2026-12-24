import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ICONS = fileURLToPath(new URL("../icons", import.meta.url));

export const iconNames = () =>
    fs.readdirSync(ICONS).filter(file => file.endsWith(".svg")).map(file => file.slice(0, -4)).sort();

/** An SVG file of the site, or the name of one in `icons`. It goes inside the page, so `currentColor` is the color of the text. */
export function loadIcon(icon, folder) {
    const own = icon.endsWith(".svg");
    const file = own ? path.resolve(folder, icon) : path.join(ICONS, `${icon}.svg`);
    if (!fs.existsSync(file)) {
        throw new Error(own ? `Icon not found: ${file}` : `There is no icon called "${icon}". Use an SVG file or one of these: ${iconNames().join(", ")}`);
    }
    const svg = fs.readFileSync(file, "utf8").match(/<svg[\s>][\s\S]*<\/svg>/)?.[0];
    if (!svg) throw new Error(`${file} isn't an SVG`);
    return svg.replace("<svg", '<svg aria-hidden="true"');
}
