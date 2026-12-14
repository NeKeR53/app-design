/**
 * socle-ui/office — moteur des aperçus Word, Excel et PowerPoint de `DocumentViewer` (D-645).
 * Dépendances facultatives à installer par l'app : docx-preview et jszip. L'app passe l'entrée à la visionneuse,
 * chargée au premier document Office : `<DocumentViewer loadOffice={() => import("socle-ui/office")} … />`.
 */
export { openDocx } from "../components/DocumentViewer/office/docx";
export { openSlides } from "../components/DocumentViewer/office/pptx";
export { openSheets } from "../components/DocumentViewer/office/sheets";
export type { OfficeDocument, OfficeEngine, SheetCell, SheetData } from "../components/DocumentViewer/office";
