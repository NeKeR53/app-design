export const HUES = ["steel", "blue", "violet", "pink", "red", "orange", "green", "teal"];
/** Pose la teinte sur un élément `socle-hue` (variable CSS, aucune couleur en dur). */
export function hueStyle(hue) {
    return hue ? { style: { "--hue": `var(--hue-${hue})` } } : {};
}
/** Teinte stable tirée d'un nom : la même personne garde sa couleur partout (D-468). */
export function hueOf(name) {
    let h = 0;
    for (const c of name.trim().toLocaleLowerCase())
        h = (h * 31 + (c.codePointAt(0) ?? 0)) >>> 0;
    return HUES[h % HUES.length];
}
