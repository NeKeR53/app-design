/**
 * Temps des toasts (D-820). React Aria tient une minuterie par toast ; cette file décide seule quand elles s'arrêtent :
 * souris ou focus sur la pile, fenêtre inactive. Un toast qui arrive pendant l'arrêt attend lui aussi : React Aria
 * lançait sa minuterie, et il partait sans avoir été vu.
 */
import { UNSTABLE_ToastQueue as ToastQueue } from "react-aria-components/Toast";

export class ToastTimers<T> extends ToastQueue<T> {
  #held = false;
  #watchers = new Set<() => void>();
  #runs = new Map<string, number>();

  /** Les minuteries sont arrêtées. */
  isHeld = () => this.#held;

  /** Nombre de départs d'un toast : il change quand le toast reprend tout son temps. */
  runs = (key: string) => this.#runs.get(key) ?? 0;

  /** Suit l'arrêt, la reprise et les nouveaux départs. */
  watch = (watcher: () => void) => {
    this.#watchers.add(watcher);
    return () => {
      this.#watchers.delete(watcher);
    };
  };

  #tell() {
    for (const watcher of this.#watchers) watcher();
  }

  /** Arrête ou relance toutes les minuteries. Sans effet si rien ne change : relancer deux fois laisserait une minuterie perdue. */
  hold(held: boolean) {
    if (held === this.#held) return;
    this.#held = held;
    if (held) super.pauseAll();
    else super.resumeAll();
    this.#tell();
  }

  /** Un toast vient d'être monté : React Aria a lancé sa minuterie, même pendant l'arrêt. */
  mounted() {
    if (this.#held) super.pauseAll();
  }

  /** Le même toast, avec un contenu neuf et tout son temps (D-821). */
  restart(key: string, content: T) {
    const toast = this.visibleToasts.find((t) => t.key === key);
    if (!toast) return;
    toast.content = content;
    if (toast.timer && toast.timeout !== undefined) {
      toast.timer.pause();
      toast.timer.reset(toast.timeout);
      if (this.#held) toast.timer.pause();
    }
    this.#runs.set(key, this.runs(key) + 1);
    this.#tell();
  }

  override close(key: string) {
    this.#runs.delete(key);
    super.close(key);
  }

  /* React Aria arrête et relance au survol et au focus, sans regarder la fenêtre : `hold` fait les deux. */
  override pauseAll() {}
  override resumeAll() {}
}
