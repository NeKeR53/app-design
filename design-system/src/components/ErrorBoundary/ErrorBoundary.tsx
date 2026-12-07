/*
 * Zone de repli quand un bloc plante. Spec : ErrorBoundary.spec.md. Décision : D-501.
 */
import { Component, type ErrorInfo, type ReactNode } from "react";
import { Alert } from "../Alert/Alert";
import { useMessages } from "../../provider/SocleProvider";
import type { SocleMessages } from "../../i18n/messages";

/**
 * Détails sans donnée métier : le type d'erreur et la chaîne des composants, jamais le message ni les propriétés.
 * Ils permettent de retrouver le bloc en cause à partir d'une capture d'écran.
 */
export function errorDetails(error: unknown, componentStack?: string | null): string {
  const name = error instanceof Error && /^[A-Za-z]+$/.test(error.name) ? error.name : "Error";
  const components = [...(componentStack ?? "").matchAll(/^\s*(?:at|in)\s+([A-Z][\w$.]*)/gm)].map((match) => match[1]).slice(0, 8);
  return [name, ...components].join(" ‹ ");
}

export interface ErrorBoundaryProps {
  /** Le bloc protégé. */
  children: ReactNode;
  /** Une nouvelle valeur réaffiche le bloc (autre élément choisi, autre page). */
  resetKey?: string;
  /** Pour le rapport de l'app. Le message de l'erreur peut contenir des données : l'app décide de ce qu'elle envoie. */
  onError?: (error: unknown, details: string) => void;
}

interface State {
  failed: boolean;
  resetKey: string | undefined;
  details: string | undefined;
}

class Boundary extends Component<ErrorBoundaryProps & { m: SocleMessages }, State> {
  override state: State = { failed: false, resetKey: this.props.resetKey, details: undefined };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: ErrorBoundaryProps, state: State): Partial<State> | null {
    return props.resetKey !== state.resetKey ? { failed: false, resetKey: props.resetKey, details: undefined } : null;
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    const details = errorDetails(error, info.componentStack);
    this.setState({ details });
    this.props.onError?.(error, details);
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    const { m } = this.props;
    return (
      <Alert tone="danger" title={m.viewUnavailable} action={{ label: m.retry, onPress: () => this.setState({ failed: false, details: undefined }) }}>
        <p className="m-0">{m.viewUnavailableHint}</p>
        {this.state.details ? (
          <details className="mt-1.5 text-sm text-fg-3">
            <summary className="cursor-default">{m.technicalDetails}</summary>
            <code className="font-mono text-xs break-all">{this.state.details}</code>
          </details>
        ) : null}
      </Alert>
    );
  }
}

/** Un bloc qui plante est remplacé par une alerte « Réessayer », le reste de la page continue (D-501). */
export function ErrorBoundary(props: ErrorBoundaryProps) {
  const m = useMessages();
  return <Boundary {...props} m={m} />;
}

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
ErrorBoundary.displayName = "ErrorBoundary";
