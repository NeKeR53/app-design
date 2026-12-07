import { jsx as _jsx } from "react/jsx-runtime";
import { FormattedValue, useFormatValue } from "../../components/FormattedValue/FormattedValue";
import { Tag, TagGroup } from "../../components/Tag/Tag";
const PLAIN = new Set(["text", "tags", "boolean"]);
export function useFieldValue() {
    const format = useFormatValue();
    return ({ value, label, details, type = "text", statuses, currency, decimals, durationUnit }) => {
        const fmt = { type, ...(statuses ? { statuses } : {}), ...(currency ? { currency } : {}), ...(decimals !== undefined ? { decimals } : {}), ...(durationUnit ? { durationUnit } : {}) };
        // Dans une ligne à détails (un bouton), un groupe d'étiquettes n'a pas sa place : le texte reste.
        if (type === "tags" && Array.isArray(value) && !details) {
            const tags = [...new Set(value.map(String).filter(Boolean))];
            return (_jsx(TagGroup, { label: label, hideLabel: true, children: tags.map((t) => (_jsx(Tag, { id: t, children: t }, t))) }));
        }
        if (PLAIN.has(type))
            return format(value, fmt);
        return _jsx(FormattedValue, { value: value, ...fmt });
    };
}
