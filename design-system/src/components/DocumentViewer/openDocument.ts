/*
 * Ouvre un document une seule fois, prêt à dessiner : la visionneuse (`DocumentViewer`) et la présentation du calque
 * (`PreviewOverlay`, D-876) le montrent chacune à leur façon. Spec : DocumentViewer.spec.md.
 */
import { type DocumentData, type LoadedDocument, loadDocument } from "./documentSource";
import { type OfficeDocument, type OfficeEngine, openOffice, type SheetData } from "./office";
import { DocumentError, openPdf, type PdfDocumentHandle, type PdfEngine, type PdfPageSize } from "./pdf";

/** Les moteurs que l'app fournit, chargés à la demande (D-311, D-645). */
export interface DocumentEngines {
  loadPdf?: (() => Promise<PdfEngine>) | undefined;
  loadOffice?: (() => Promise<OfficeEngine>) | undefined;
}

export interface OpenedDocument {
  loaded: LoadedDocument;
  pdf?: { document: PdfDocumentHandle; sizes: PdfPageSize[] };
  office?: OfficeDocument;
  sheets?: SheetData[];
  /** Libère les adresses et le moteur. */
  release: () => void;
}

/** Lit la source, puis l'ouvre avec le moteur de son format. Une erreur est toujours une `DocumentError`. */
export async function openDocument(
  source: { src: string } | { data: DocumentData },
  { name, type, loadPdf, loadOffice }: DocumentEngines & { name?: string | undefined; type?: string | undefined },
): Promise<OpenedDocument> {
  const urls: string[] = [];
  const revoke = () => {
    for (const url of urls) URL.revokeObjectURL(url);
  };
  try {
    let loaded: LoadedDocument;
    try {
      loaded = await loadDocument(source, { name, type, track: (url) => urls.push(url) });
    } catch {
      throw new DocumentError("read");
    }
    if (loaded.format === null || loaded.format === "image") return { loaded, release: revoke };
    if (loaded.format === "pdf") {
      const { document, sizes, destroy } = await openPdf(loadPdf, loaded.bytes);
      return {
        loaded,
        pdf: { document, sizes },
        release: () => {
          destroy();
          revoke();
        },
      };
    }
    const { document: office, sheets = [] } = await openOffice(loadOffice, loaded.format, loaded.bytes);
    if (!office) return { loaded, sheets, release: revoke };
    return {
      loaded,
      office,
      release: () => {
        office.release();
        revoke();
      },
    };
  } catch (cause) {
    revoke();
    throw cause instanceof DocumentError ? cause : new DocumentError("read");
  }
}
