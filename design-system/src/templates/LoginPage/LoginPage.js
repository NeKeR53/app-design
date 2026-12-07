import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * LoginPage : page de connexion, panneau centré sur la surface secondaire.
 * Spec : LoginPage.spec.md. Décision : D-339.
 * Une erreur de connexion est un message global en haut du panneau, jamais une erreur de champ :
 * la page ne dit pas si l'identifiant existe.
 */
import { useEffect, useId, useRef, useState } from "react";
import { Input, TextField as RACTextField } from "react-aria-components/TextField";
import { cx, nativeFocusRing } from "../../lib/cx";
import { useMessages } from "../../provider/SocleProvider";
import { CircleAlert, Eye, EyeOff } from "../../icons";
import { Button } from "../../components/Button/Button";
import { IconButton } from "../../components/IconButton/IconButton";
import { Checkbox } from "../../components/Checkbox/Checkbox";
import { Link } from "../../components/Link/Link";
import { TextInput } from "../../components/TextInput/TextInput";
import { FieldHelp, FieldLabel, fieldBox, fieldRoot } from "../../components/Field/Field";
const page = "socle-box flex min-h-dvh items-center justify-center bg-surface-side px-4 py-8 font-sans text-md text-fg";
const panel = "flex w-full max-w-[464px] flex-col gap-6 rounded-lg border border-line bg-surface px-8 py-8 max-tablet:px-5 max-tablet:py-6";
function PasswordField({ value, onChange, error }) {
    const m = useMessages();
    const [visible, setVisible] = useState(false);
    return (_jsxs(RACTextField, { name: "password", type: visible ? "text" : "password", autoComplete: "current-password", isRequired: true, value: value, onChange: onChange, ...(error ? { isInvalid: true } : {}), className: fieldRoot(), children: [_jsx(FieldLabel, { isRequired: true, children: m.loginPassword }), _jsxs("div", { className: "relative", children: [_jsx(Input, { className: cx(fieldBox(), "h-(--row-h) pr-(--row-h) pl-2.5") }), _jsx("span", { className: "absolute inset-y-0 right-0 flex w-(--row-h) items-center justify-center", children: _jsx(IconButton, { icon: visible ? _jsx(EyeOff, {}) : _jsx(Eye, {}), label: m.loginShowPassword, isSelected: visible, onChange: setVisible, tooltipPlacement: "top" }) })] }), _jsx(FieldHelp, { error: error })] }));
}
export function LoginPage({ logo, title, subtitle, identifierLabel, defaultIdentifier = "", showRemember = false, forgotHref, onForgot, providers, onSubmit, }) {
    const m = useMessages();
    const titleId = useId();
    const formRef = useRef(null);
    const alertRef = useRef(null);
    const [identifier, setIdentifier] = useState(defaultIdentifier);
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);
    const [missing, setMissing] = useState({});
    const [pending, setPending] = useState(false);
    // `n` change à chaque échec : le focus revient sur le message même s'il est identique.
    const [failure, setFailure] = useState(null);
    const mounted = useRef(true);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);
    useEffect(() => {
        if (failure)
            alertRef.current?.focus();
    }, [failure]);
    const submit = async (e) => {
        e.preventDefault();
        if (pending)
            return;
        const empty = { identifier: identifier.trim() === "", password: password === "" };
        if (empty.identifier || empty.password) {
            setMissing(empty);
            const first = empty.identifier ? "identifier" : "password";
            formRef.current?.querySelector(`input[name="${first}"]`)?.focus();
            return;
        }
        setMissing({});
        setFailure(null);
        setPending(true);
        let error = null;
        try {
            const result = await onSubmit({ identifier: identifier.trim(), password, remember });
            if (result && typeof result === "object" && "error" in result)
                error = result.error || m.loginFailed;
        }
        catch {
            error = m.loginFailed;
        }
        if (!mounted.current)
            return;
        setPending(false);
        if (error)
            setFailure((f) => ({ text: error, n: (f?.n ?? 0) + 1 }));
    };
    const hasForgot = forgotHref !== undefined || onForgot !== undefined;
    return (_jsx("main", { className: page, children: _jsxs("section", { "aria-labelledby": titleId, className: panel, children: [_jsxs("header", { className: "flex flex-col items-center gap-3 text-center", children: [logo && _jsx("div", { className: "flex max-h-12 items-center justify-center", children: logo }), _jsxs("div", { children: [_jsx("h1", { id: titleId, className: "m-0 text-xl leading-[1.3] font-heading [overflow-wrap:anywhere]", children: title ?? m.loginTitle }), subtitle && _jsx("p", { className: "mt-1 mb-0 text-fg-2", children: subtitle })] })] }), failure && (_jsxs("div", { ref: alertRef, role: "alert", tabIndex: -1, className: "flex items-start gap-2 rounded-md border border-[color-mix(in_srgb,var(--danger)_45%,var(--line))] bg-[color-mix(in_srgb,var(--danger)_8%,var(--surface))] px-3 py-2.5 text-fg " + nativeFocusRing, children: [_jsx("span", { className: "mt-0.5 text-danger", children: _jsx(CircleAlert, {}) }), _jsx("span", { className: "min-w-0 [overflow-wrap:anywhere]", children: failure.text })] })), providers && providers.length > 0 && (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx("div", { role: "group", "aria-label": m.loginProviders, className: "flex flex-col gap-2 [&>button]:w-full", children: providers.map((p) => (_jsx(Button, { icon: p.icon, onPress: p.onPress, isDisabled: pending, children: p.label }, p.label))) }), _jsxs("div", { className: "flex items-center gap-3 text-sm text-fg-3", "aria-hidden": "true", children: [_jsx("span", { className: "h-px flex-1 bg-line" }), m.loginOr, _jsx("span", { className: "h-px flex-1 bg-line" })] })] })), _jsxs("form", { ref: formRef, noValidate: true, onSubmit: submit, "aria-labelledby": titleId, "aria-busy": pending || undefined, className: "flex flex-col gap-4", children: [_jsx(TextInput, { name: "identifier", label: identifierLabel ?? m.loginIdentifier, autoComplete: "username", isRequired: true, value: identifier, onChange: (v) => {
                                setIdentifier(v);
                                if (missing.identifier)
                                    setMissing((s) => ({ ...s, identifier: false }));
                            }, ...(missing.identifier ? { error: m.loginIdentifierMissing } : {}) }), _jsx(PasswordField, { value: password, onChange: (v) => {
                                setPassword(v);
                                if (missing.password)
                                    setMissing((s) => ({ ...s, password: false }));
                            }, error: missing.password ? m.loginPasswordMissing : undefined }), (showRemember || hasForgot) && (_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-x-4 gap-y-2", children: [showRemember ? (_jsx(Checkbox, { name: "remember", isSelected: remember, onChange: setRemember, children: m.loginRemember })) : (_jsx("span", {})), hasForgot && (_jsx("span", { className: "text-sm", children: _jsx(Link, { ...(forgotHref !== undefined ? { href: forgotHref } : {}), ...(onForgot ? { onPress: onForgot } : {}), children: m.loginForgot }) }))] })), _jsx("div", { className: "flex flex-col [&>button]:w-full", children: _jsx(Button, { type: "submit", variant: "primary", isPending: pending, children: m.loginSubmit }) })] })] }) }));
}
