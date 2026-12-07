const renderers = new Map();
/** Enregistre le rendu d'un langage de bloc de code ; renvoie la fonction qui le retire. */
export function registerCodeRenderer(language, render) {
    const key = language.toLowerCase();
    renderers.set(key, render);
    return () => {
        if (renderers.get(key) === render)
            renderers.delete(key);
    };
}
/** Rendu enregistré pour ce langage, s'il existe. */
export function codeRendererFor(language) {
    return renderers.get(language.toLowerCase());
}
