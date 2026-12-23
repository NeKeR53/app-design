/* Une page de PDF dans une zone qui défile (D-314). Spec : DocumentViewer.spec.md. */
import { memo, type RefObject, useEffect, useRef, useState } from "react";
import { useMessages } from "../../provider/SocleProvider";
import { type PdfDocumentHandle, type PdfPageSize, renderPdfPage } from "./pdf";

/** Une page : sa place est réservée ; elle n'est dessinée qu'à l'approche de la zone visible, puis à chaque zoom (D-314). */
export const PdfPage = memo(function PdfPage({
  document,
  number,
  size,
  scale,
  root,
}: {
  document: PdfDocumentHandle;
  number: number;
  size: PdfPageSize;
  scale: number;
  root: RefObject<HTMLDivElement | null>;
}) {
  const m = useMessages();
  const holder = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const element = holder.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => setNear(entries.some((e) => e.isIntersecting)), {
      root: root.current,
      rootMargin: "600px 0px",
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [root]);

  useEffect(() => {
    const element = holder.current;
    if (!near || !element) return;
    let live = true;
    const render = renderPdfPage(document, number, scale);
    // Le dessin précédent reste jusqu'au nouveau : pas de clignotement pendant le zoom.
    render.promise.then(
      (canvas) => {
        if (live) element.replaceChildren(canvas);
      },
      () => undefined,
    );
    return () => {
      live = false;
      render.cancel();
    };
  }, [document, near, number, scale]);

  return (
    <div
      ref={holder}
      role="img"
      aria-label={m.pageNumber(number)}
      data-page={number}
      className="shrink-0 bg-paper shadow-sm [&>canvas]:block [&>canvas]:size-full"
      style={{ width: Math.floor(size.width * scale), height: Math.floor(size.height * scale) }}
    />
  );
});

/* Noms lus par le profileur de React, y compris en build minifiée (D-568). */
PdfPage.displayName = "PdfPage";
