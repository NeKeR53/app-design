import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import { Slider } from "./Slider";
const meta = {
    title: "Composants/Champs/Slider",
    component: Slider,
    parameters: { layout: "padded" },
    args: { label: "Seuil d'alerte", defaultValue: 0.6, minValue: 0, maxValue: 1, step: 0.01, formatOptions: { style: "percent" } },
};
export default meta;
/** Espaces de groupe du français (espace fine insécable) ramenées à une espace simple, pour comparer. */
const plain = (s) => (s ?? "").replace(/[\u00a0\u202f]/g, " ");
/** Couleur calculée d'un token, pour comparer. */
function token(name) {
    const probe = document.createElement("div");
    probe.style.backgroundColor = `var(${name})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return c;
}
export const ParDefaut = {};
/** Libellé au-dessus, valeur formatée à droite ; piste de 4 px en --field ; partie remplie en --primary ; poignée de 16 px (D-366). */
export const Anatomie = {
    args: { description: "Une alerte part quand le stock passe sous ce seuil." },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const slider = c.getByRole("slider", { name: "Seuil d'alerte" });
        await expect(slider).toHaveAttribute("aria-valuetext", expect.stringMatching(/60/));
        await expect(slider).toHaveAccessibleDescription("Une alerte part quand le stock passe sous ce seuil.");
        const output = canvasElement.querySelector("output");
        await expect(plain(output?.textContent)).toBe("60 %");
        // Valeur à droite du libellé, sur la même ligne.
        const labelBox = c.getByText("Seuil d'alerte").getBoundingClientRect();
        const outBox = output.getBoundingClientRect();
        await expect(outBox.left).toBeGreaterThan(labelBox.right);
        await expect(Math.abs(outBox.top - labelBox.top)).toBeLessThan(4);
        const fill = canvasElement.querySelector("[data-part=fill]");
        const line = fill.parentElement;
        await expect(line.offsetHeight).toBe(4);
        await expect(getComputedStyle(line).backgroundColor).toBe(token("--field"));
        await expect(getComputedStyle(fill).backgroundColor).toBe(token("--primary"));
        // Remplie jusqu'à la poignée : 60 % de la piste.
        await expect(Math.round((fill.offsetWidth / line.offsetWidth) * 100)).toBe(60);
        const thumb = slider.closest("[data-part=thumb]");
        await expect(thumb.offsetWidth).toBe(16);
        await expect(thumb.offsetHeight).toBe(16);
    },
};
function Controlled({ onEnd }) {
    const [v, setV] = useState(50);
    return (_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Slider, { label: "Volume", value: v, onChange: setV, ...(onEnd ? { onChangeEnd: onEnd } : {}) }), _jsx("output", { "data-testid": "v", children: v })] }));
}
/** Clavier : flèches un pas, Page haut / bas dix pas, Origine / Fin minimum / maximum ; anneau de focus. */
export const Clavier = {
    render: () => _jsx(Controlled, {}),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const slider = c.getByRole("slider", { name: "Volume" });
        const v = c.getByTestId("v");
        await userEvent.tab();
        await expect(document.activeElement).toBe(slider);
        const thumb = slider.closest("[data-part=thumb]");
        await expect(thumb).toHaveAttribute("data-focus-visible");
        await expect(getComputedStyle(thumb).outlineStyle).toBe("solid");
        await userEvent.keyboard("{ArrowRight}");
        await expect(v).toHaveTextContent("51");
        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
        await expect(v).toHaveTextContent("49");
        await userEvent.keyboard("{ArrowUp}");
        await expect(v).toHaveTextContent("50");
        await userEvent.keyboard("{PageUp}");
        await expect(v).toHaveTextContent("60");
        await userEvent.keyboard("{PageDown}{PageDown}");
        await expect(v).toHaveTextContent("40");
        await userEvent.keyboard("{End}");
        await expect(v).toHaveTextContent("100");
        await userEvent.keyboard("{PageUp}");
        await expect(v).toHaveTextContent("100");
        await userEvent.keyboard("{Home}");
        await expect(v).toHaveTextContent("0");
    },
};
const onEnd = fn();
/** `onChange` suit le geste ; `onChangeEnd` arrive une fois, au relâché : c'est là qu'on enregistre. */
export const EnregistrementAuRelache = {
    render: () => _jsx(Controlled, { onEnd: onEnd }),
    play: async ({ canvasElement }) => {
        onEnd.mockClear();
        const c = within(canvasElement);
        const v = c.getByTestId("v");
        const track = canvasElement.querySelector("[data-part=track]");
        const thumb = canvasElement.querySelector("[data-part=thumb]");
        const box = track.getBoundingClientRect();
        const y = box.top + box.height / 2;
        const at = (p) => box.left + box.width * p;
        const opts = { pointerId: 1, pointerType: "mouse", button: 0, isPrimary: true };
        fireEvent.pointerDown(thumb, { ...opts, clientX: at(0.5), clientY: y });
        fireEvent.pointerMove(thumb, { ...opts, clientX: at(0.6), clientY: y });
        fireEvent.pointerMove(thumb, { ...opts, clientX: at(0.7), clientY: y });
        await waitFor(() => expect(Number(v.textContent)).toBeGreaterThan(60));
        await expect(onEnd).not.toHaveBeenCalled();
        fireEvent.pointerUp(thumb, { ...opts, clientX: at(0.7), clientY: y });
        await waitFor(() => expect(onEnd).toHaveBeenCalledTimes(1));
        await expect(onEnd.mock.calls[0]?.[0]).toBe(Number(v.textContent));
        // Au clavier, chaque touche est un relâché.
        c.getByRole("slider").focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(onEnd).toHaveBeenCalledTimes(2);
    },
};
/** Plage : deux poignées nommées, valeurs « début – fin », les poignées ne se croisent pas. */
export const Plage = {
    render: () => {
        const Range = () => {
            const [v, setV] = useState([20, 80]);
            return (_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Slider, { label: "Prix", value: v, onChange: setV, formatOptions: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } }), _jsx("output", { "data-testid": "v", children: v.join("-") })] }));
        };
        return _jsx(Range, {});
    },
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const [lo, hi] = c.getAllByRole("slider");
        await expect(lo).toHaveAccessibleName(/Minimum/);
        await expect(lo).toHaveAccessibleName(/Prix/);
        await expect(hi).toHaveAccessibleName(/Maximum/);
        await expect(plain(canvasElement.querySelector("output")?.textContent)).toMatch(/^20\s*–\s*80 €$/);
        lo.focus();
        await userEvent.keyboard("{End}");
        await expect(c.getByTestId("v")).toHaveTextContent("80-80");
        hi.focus();
        await userEvent.keyboard("{Home}");
        await expect(c.getByTestId("v")).toHaveTextContent("80-80");
        await userEvent.keyboard("{End}");
        await expect(c.getByTestId("v")).toHaveTextContent("80-100");
    },
};
/** Désactivé : 40 %, la poignée ne bouge pas. */
export const Desactive = {
    args: { isDisabled: true },
    play: async ({ canvasElement }) => {
        const slider = within(canvasElement).getByRole("slider");
        await expect(slider).toBeDisabled();
        await expect(getComputedStyle(canvasElement.querySelector(".socle-box")).opacity).toBe("0.4");
    },
};
/** Échelle courte en mots : `formatValue` donne le texte affiché et lu ; `showSteps` marque les crans. */
export const EchelleEnMots = {
    render: () => (_jsx(Slider, { label: "Effort", minValue: 0, maxValue: 3, step: 1, defaultValue: 1, showSteps: true, formatValue: (v) => ["Faible", "Moyen", "Élevé", "Maximal"][v] ?? String(v) })),
    play: async ({ canvasElement }) => {
        const c = within(canvasElement);
        const thumb = c.getByRole("slider", { name: "Effort" });
        await expect(c.getByText("Moyen")).toBeInTheDocument();
        await waitFor(() => expect(thumb).toHaveAttribute("aria-valuetext", "Moyen"));
        await expect(canvasElement.querySelectorAll('[data-part="step"]')).toHaveLength(4);
        thumb.focus();
        await userEvent.keyboard("{ArrowRight}");
        await waitFor(() => expect(thumb).toHaveAttribute("aria-valuetext", "Élevé"));
        await expect(c.getByText("Élevé")).toBeInTheDocument();
    },
};
