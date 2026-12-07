import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
 * Zone de repli quand un bloc plante. Spec : ErrorBoundary.spec.md. Décision : D-501.
 */
import { Component } from "react";
import { Alert } from "../Alert/Alert";
import { useMessages } from "../../provider/SocleProvider";
/**
 * Détails sans donnée métier : le type d'erreur et la chaîne des composants, jamais le message ni les propriétés.
 * Ils permettent de retrouver le bloc en cause à partir d'une capture d'écran.
 */
export function errorDetails(error, componentStack) {
    const name = error instanceof Error && /^[A-Za-z]+$/.test(error.name) ? error.name : "Error";
    const components = [...(componentStack ?? "").matchAll(/^\s*(?:at|in)\s+([A-Z][\w$.]*)/gm)].map((match) => match[1]).slice(0, 8);
    return [name, ...components].join(" ‹ ");
}
class Boundary extends Component {
    state = { failed: false, resetKey: this.props.resetKey, details: undefined };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    static getDerivedStateFromProps(props, state) {
        return props.resetKey !== state.resetKey ? { failed: false, resetKey: props.resetKey, details: undefined } : null;
    }
    componentDidCatch(error, info) {
        const details = errorDetails(error, info.componentStack);
        this.setState({ details });
        this.props.onError?.(error, details);
    }
    render() {
        if (!this.state.failed)
            return this.props.children;
        const { m } = this.props;
        return (_jsxs(Alert, { tone: "danger", title: m.viewUnavailable, action: { label: m.retry, onPress: () => this.setState({ failed: false, details: undefined }) }, children: [_jsx("p", { className: "m-0", children: m.viewUnavailableHint }), this.state.details ? (_jsxs("details", { className: "mt-1.5 text-sm text-fg-3", children: [_jsx("summary", { className: "cursor-default", children: m.technicalDetails }), _jsx("code", { className: "font-mono text-xs break-all", children: this.state.details })] })) : null] }));
    }
}
/** Un bloc qui plante est remplacé par une alerte « Réessayer », le reste de la page continue (D-501). */
export function ErrorBoundary(props) {
    const m = useMessages();
    return _jsx(Boundary, { ...props, m: m });
}
