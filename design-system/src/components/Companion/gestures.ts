/*
 * Les six gestes (D-731). Temps en secondes après le oui, repris du film validé (gestes.js : le oui y est à 2,62 s).
 * L'objet change avec l'action, le geste non. L'app n'en apporte pas d'autre.
 */
const SPRING = "cubic-bezier(.3,1.45,.5,1)";
const DROP = "cubic-bezier(.5,0,.75,.2)";

/** De l'oui à la phrase : la lettre part sans revenir, les autres objets rentrent dans l'icône. */
export const GESTURE_MS = { send: 1080, change: 1180, place: 1480, file: 1480, launch: 1480, confirm: 1480 } as const;

type Step = [at: number, frame: Keyframe, easing?: string];

/** Une animation par élément, sur tout le geste ; elle garde sa dernière image. */
function track(node: Element | null, steps: Step[]): Animation | null {
  if (!node) return null;
  const end = steps[steps.length - 1]?.[0] ?? 0;
  const first = steps[0];
  if (!first || end <= 0) return null;
  const frames = steps.map(([at, frame, easing]): Keyframe => ({ ...frame, offset: at / end, ...(easing ? { easing } : {}) }));
  if (first[0] > 0) frames.unshift({ ...first[1], offset: 0, easing: "linear" });
  return node.animate(frames, { duration: end * 1000, fill: "both" });
}

/** Centre d'un élément dans la scène, sans ses transformations. */
function centre(node: HTMLElement) {
  let x = node.offsetWidth / 2;
  let y = node.offsetHeight / 2;
  for (let at: HTMLElement | null = node; at; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y };
}

/** Joue le geste de l'objet, puis appelle `done`. Rend l'arrêt : l'objet reprend sa place. */
export function playGesture(object: HTMLElement, icon: { x: number; y: number }, done: () => void): () => void {
  const kind = (object.dataset.kind ?? "confirm") as keyof typeof GESTURE_MS;
  const from = centre(object);
  const into = `translate(${icon.x - from.x}px,${icon.y - from.y}px)`;
  const $ = (selector: string) => object.querySelector(selector);
  const running: (Animation | null)[] = [];
  // Il rentre dans l'icône.
  const home = (at: number) =>
    track(object, [
      [at, { transform: "none", opacity: 1 }, DROP],
      [at + 0.4, { transform: `${into} scale(.07)`, opacity: 1 }],
      [at + 0.42, { transform: `${into} scale(.05)`, opacity: 0 }],
    ]);
  switch (kind) {
    case "send":
      running.push(
        track(object, [
          [0.13, { transform: "none", opacity: 1 }, "ease-out"],
          [0.43, { transform: "translateY(12px) scale(.96)", opacity: 1 }, "cubic-bezier(.6,-.1,.8,.5)"],
          [1.13, { transform: "translate(150px,-300px) rotate(15deg) scale(.4)", opacity: 0 }],
        ]),
      );
      break;
    case "change":
      running.push(
        track($(".socle-cp-fly"), [
          [0.12, { transform: "none", opacity: 0 }],
          [0.14, { transform: "none", opacity: 1 }, "cubic-bezier(.5,0,.2,1)"],
          [0.62, { transform: "translate(-190px,-150px) rotate(2.2deg) scale(.5)", opacity: 1 }],
          [0.74, { transform: "translate(-190px,-150px) rotate(2.2deg) scale(.5)", opacity: 0 }],
        ]),
        track($(".socle-cp-change > b > span"), [
          [0.12, { opacity: 1 }],
          [0.14, { opacity: 0.12 }],
        ]),
        home(0.83),
      );
      break;
    case "place":
      running.push(
        track($(".socle-cp-slot"), [
          [0.08, { transform: "translateY(-6px) rotate(-7deg)" }, "cubic-bezier(.6,0,.9,.5)"],
          [0.38, { transform: "translateY(23px) scale(1.04,.88)" }, SPRING],
          [0.73, { transform: "translateY(21px)" }],
        ]),
        track($(".socle-cp-days"), [
          [0.36, { transform: "none" }],
          [0.44, { transform: "translateY(3px)" }],
          [0.63, { transform: "none" }],
        ]),
        home(1.13),
      );
      break;
    case "file":
      object.querySelectorAll(".socle-cp-folder-page").forEach((page, i) => {
        running.push(
          track(page, [
            [0.13 + i * 0.13, { transform: `rotate(${[-7, 5, -2][i] ?? 0}deg)` }, "cubic-bezier(.5,-.3,.7,1)"],
            [0.58 + i * 0.13, { transform: "translateY(74px) rotate(0deg)" }],
          ]),
        );
      });
      running.push(
        track($(".socle-cp-folder-front"), [
          [0.13, { transform: "perspective(400px) rotateX(-16deg)" }],
          [0.73, { transform: "perspective(400px) rotateX(-16deg)" }, SPRING],
          [1.08, { transform: "none" }],
        ]),
        home(1.13),
      );
      break;
    case "launch":
      running.push(
        track($(".socle-cp-thread > i"), [
          [0.13, { transform: "scaleX(0)" }],
          [0.93, { transform: "scaleX(1)" }],
        ]),
      );
      object.querySelectorAll(".socle-cp-steps u > i").forEach((dot, i) => {
        running.push(
          track(dot, [
            [0.1 + i * 0.4, { transform: "scale(0)" }, SPRING],
            [0.36 + i * 0.4, { transform: "scale(1)" }],
          ]),
        );
      });
      running.push(home(1.13));
      break;
    default:
      running.push(
        track($(".socle-cp-check > path"), [
          [0.18, { strokeDashoffset: 48, opacity: 0 }],
          [0.2, { strokeDashoffset: 48, opacity: 1 }, "cubic-bezier(.5,0,.3,1)"],
          [0.68, { strokeDashoffset: 0, opacity: 1 }],
        ]),
        home(1.13),
      );
  }
  const timer = window.setTimeout(done, GESTURE_MS[kind] ?? GESTURE_MS.confirm);
  return () => {
    window.clearTimeout(timer);
    for (const animation of running) animation?.cancel();
  };
}
