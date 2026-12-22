/** Sorte de fichier d'une vignette (D-782) : elle choisit le dessin. */
export type FileKind = "document" | "pdf" | "sheet" | "slides" | "image" | "page" | "code" | "media" | "other";

const EXTENSIONS: Record<Exclude<FileKind, "other">, string> = {
  document: "doc docx odt rtf txt md pages eml",
  pdf: "pdf",
  sheet: "xls xlsx xlsm ods csv tsv numbers",
  slides: "ppt pptx odp key",
  image: "png jpg jpeg gif webp avif svg heic bmp tif tiff",
  page: "html htm",
  code: "ts tsx js jsx mjs css json yaml yml toml xml sql py rs go rb php java kt swift c h cpp cs sh ps1 diff patch",
  media: "mp3 wav m4a ogg flac mp4 mov webm mkv avi",
};
const KIND_OF = new Map(Object.entries(EXTENSIONS).flatMap(([kind, list]) => list.split(" ").map((ext) => [ext, kind as FileKind] as const)));

/** Sorte tirée de l'extension du nom ; `other` si elle est inconnue ou absente. */
export function fileKindOf(name: string): FileKind {
  const dot = name.lastIndexOf(".");
  return (dot > 0 ? KIND_OF.get(name.slice(dot + 1).toLowerCase()) : undefined) ?? "other";
}
