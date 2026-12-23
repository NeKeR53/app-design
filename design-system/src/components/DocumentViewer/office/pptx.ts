/*
 * Diapositives PowerPoint (.pptx) dessinées en HTML et SVG, d'après leur XML (DrawingML) : fond, formes (géométries
 * prédéfinies courantes et géométries libres), images (rognage compris), zones de texte avec l'héritage des
 * masques et des dispositions, puces et numéros, tableaux, groupes, rotations et retournements.
 * Pas de graphique (cadre à la place), de SmartArt hors de son image de repli, d'animation, d'ombre ni d'effet 3D.
 * Spec : DocumentViewer.spec.md (D-645).
 */
import type { OfficeDocument } from "../office";
import { attr, relationId, child, children, descendants, imageType, numberAttr, openArchive, path, readXml, relations, type Archive } from "./xml";

/** EMU par pixel CSS (914 400 EMU par pouce, 96 px par pouce). */
const EMU = 9525;
const px = (emu: number | undefined) => (emu ?? 0) / EMU;

type Relations = Map<string, { target: string; type: string; external: boolean }>;

interface Theme {
  colors: Map<string, string>;
  major: string;
  minor: string;
}

/** Une partie (diapositive, disposition, masque) : son XML et ses relations. */
interface Part {
  path: string;
  root: Element;
  links: Relations;
}

interface Context {
  archive: Archive;
  theme: Theme;
  /** Correspondance bg1/tx1… → lt1/dk1… du masque. */
  colorMap: Map<string, string>;
  master: Part;
  layout: Part | undefined;
  defaultText: Element | undefined;
  urls: string[];
  images: Map<string, string>;
  /** Image d'une relation de la partie en cours de dessin. */
  part: Part;
}

export async function openSlides(bytes: Uint8Array): Promise<OfficeDocument> {
  const archive = await openArchive(bytes);
  const presentation = await readXml(archive, "ppt/presentation.xml");
  if (!presentation) throw new Error("presentation");
  const links = await relations(archive, "ppt/presentation.xml");
  const size = descendants(presentation, "sldSz")[0];
  const width = px(numberAttr(size, "cx") ?? 12_192_000);
  const height = px(numberAttr(size, "cy") ?? 6_858_000);
  const defaultText = descendants(presentation, "defaultTextStyle")[0];
  const urls: string[] = [];
  const images = new Map<string, string>();
  const parts = new Map<string, Promise<Part | undefined>>();
  const themes = new Map<string, Promise<Theme>>();
  const loadPart = (target: string) => {
    let promise = parts.get(target);
    if (!promise) {
      promise = (async () => {
        const document = await readXml(archive, target);
        return document ? { path: target, root: document.documentElement, links: await relations(archive, target) } : undefined;
      })();
      parts.set(target, promise);
    }
    return promise;
  };
  const loadTheme = (target: string | undefined) => {
    const key = target ?? "";
    let promise = themes.get(key);
    if (!promise) {
      promise = (async () => readTheme(target ? await readXml(archive, target) : undefined))();
      themes.set(key, promise);
    }
    return promise;
  };

  const slides: HTMLElement[] = [];
  const order = children(descendants(presentation, "sldIdLst")[0], "sldId");
  for (const [index, entry] of order.entries()) {
    const target = links.get(relationId(entry) ?? "")?.target;
    const slide = target ? await loadPart(target) : undefined;
    if (!slide || attr(slide.root, "show") === "0") continue;
    const layoutTarget = [...slide.links.values()].find((link) => link.type.endsWith("/slideLayout"))?.target;
    const layout = layoutTarget ? await loadPart(layoutTarget) : undefined;
    const masterTarget = layout ? [...layout.links.values()].find((link) => link.type.endsWith("/slideMaster"))?.target : undefined;
    const master = masterTarget ? await loadPart(masterTarget) : undefined;
    const themeTarget = master ? [...master.links.values()].find((link) => link.type.endsWith("/theme"))?.target : undefined;
    const theme = await loadTheme(themeTarget);
    const colorMap = new Map<string, string>();
    const map = child(master?.root, "clrMap");
    for (const item of map?.attributes ?? []) colorMap.set(item.localName, item.value);
    const context: Context = {
      archive,
      theme,
      colorMap,
      master: master ?? slide,
      layout,
      defaultText,
      urls,
      images,
      part: slide,
    };
    slides.push(await renderSlide(context, slide, { width, height, number: index + 1 }));
  }

  const slideStyle = () => {
    const style = document.createElement("style");
    style.textContent = SLIDE_STYLE;
    return style;
  };
  return {
    width,
    height,
    pageCount: Math.max(1, slides.length),
    // Une copie : la même diapositive est en grand et en vignette.
    mountPage(root, index) {
      const slide = slides[index]?.cloneNode(true);
      root.replaceChildren(slideStyle(), ...(slide ? [slide] : []));
    },
    mount(root) {
      const list = document.createElement("div");
      list.className = "slides";
      list.append(...slides);
      root.replaceChildren(slideStyle(), list);
      return slides;
    },
    release() {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.length = 0;
    },
  };
}

const SLIDE_STYLE = `
:host { display: block; }
.slides { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.slide { position: relative; overflow: hidden; flex: none; background: #fff; box-shadow: 0 1px 2px rgb(0 0 0 / 0.12), 0 1px 3px rgb(0 0 0 / 0.08); font-family: var(--minor), "Segoe UI", system-ui, sans-serif; color: #000; }
.shape { position: absolute; box-sizing: border-box; }
.shape > svg.geometry { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.text { position: absolute; inset: 0; display: flex; flex-direction: column; box-sizing: border-box; overflow: visible; }
.text p { margin: 0; white-space: pre-wrap; overflow-wrap: break-word; }
.text p > .bullet { display: inline-block; text-indent: 0; }
.image { position: absolute; overflow: hidden; }
.image > img { position: absolute; display: block; max-width: none; }
.frame { position: absolute; display: grid; place-items: center; box-sizing: border-box; border: 1px dashed #b5b5b5; color: #8a8a8a; font: 12px system-ui, sans-serif; }
table.table { position: absolute; border-collapse: collapse; table-layout: fixed; }
table.table td { position: relative; vertical-align: top; padding: 0; box-sizing: border-box; overflow: hidden; }
table.table td .text { position: static; }
`;

// ---------------------------------------------------------------------------------------------------------------
// Thème et couleurs

function readTheme(document: Document | undefined): Theme {
  const colors = new Map<string, string>();
  const scheme = descendants(document, "clrScheme")[0];
  for (const item of children(scheme)) {
    const value = attr(child(item, "srgbClr"), "val") ?? attr(child(item, "sysClr"), "lastClr");
    if (value) colors.set(item.localName, `#${value.toLowerCase()}`);
  }
  const fonts = descendants(document, "fontScheme")[0];
  const major = attr(path(fonts, "majorFont", "latin"), "typeface") ?? "Calibri Light";
  const minor = attr(path(fonts, "minorFont", "latin"), "typeface") ?? "Calibri";
  return { colors, major, minor };
}

const PRESET_COLORS: Record<string, string> = {
  black: "#000000",
  white: "#ffffff",
  red: "#ff0000",
  green: "#008000",
  blue: "#0000ff",
  yellow: "#ffff00",
  gray: "#808080",
  grey: "#808080",
  darkGray: "#a9a9a9",
  lightGray: "#d3d3d3",
  orange: "#ffa500",
  purple: "#800080",
  navy: "#000080",
};

const COLOR_NODES = new Set(["srgbClr", "schemeClr", "sysClr", "prstClr", "scrgbClr", "hslClr"]);

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** Couleur d'un élément qui en contient une (`solidFill`, `fgClr`, `gs`…), avec ses transformations. */
function color(context: Context, holder: Element | undefined, placeholder?: string): string | undefined {
  const node = children(holder).find((item) => COLOR_NODES.has(item.localName));
  if (!node) return undefined;
  let base: string | undefined;
  switch (node.localName) {
    case "srgbClr":
      base = `#${(attr(node, "val") ?? "000000").toLowerCase()}`;
      break;
    case "sysClr":
      base = `#${(attr(node, "lastClr") ?? "000000").toLowerCase()}`;
      break;
    case "prstClr":
      base = PRESET_COLORS[attr(node, "val") ?? ""] ?? "#000000";
      break;
    case "scrgbClr": {
      const channel = (name: string) => Math.round(Math.min(1, (numberAttr(node, name) ?? 0) / 100_000) ** (1 / 2.2) * 255);
      base = toHex({ r: channel("r"), g: channel("g"), b: channel("b"), a: 1 });
      break;
    }
    case "hslClr":
      base = toHex(fromHsl((numberAttr(node, "hue") ?? 0) / 60_000 / 360, (numberAttr(node, "sat") ?? 0) / 100_000, (numberAttr(node, "lum") ?? 0) / 100_000));
      break;
    case "schemeClr": {
      const name = attr(node, "val") ?? "tx1";
      if (name === "phClr") base = placeholder;
      else base = context.theme.colors.get(context.colorMap.get(name) ?? name) ?? context.theme.colors.get(name);
      break;
    }
  }
  if (!base) return undefined;
  return css(transform(parseHex(base), node));
}

function parseHex(hex: string): Rgba {
  const value = hex.replace("#", "");
  return {
    r: Number.parseInt(value.slice(0, 2), 16) || 0,
    g: Number.parseInt(value.slice(2, 4), 16) || 0,
    b: Number.parseInt(value.slice(4, 6), 16) || 0,
    a: value.length === 8 ? Number.parseInt(value.slice(6, 8), 16) / 255 : 1,
  };
}

function toHex({ r, g, b }: Rgba): string {
  return `#${[r, g, b].map((value) => Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, "0")).join("")}`;
}

function css(color: Rgba): string {
  return color.a >= 1 ? toHex(color) : `rgb(${Math.round(color.r)} ${Math.round(color.g)} ${Math.round(color.b)} / ${color.a.toFixed(3)})`;
}

function toHsl({ r, g, b }: Rgba): [number, number, number] {
  const [red, green, blue] = [r / 255, g / 255, b / 255];
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const light = (max + min) / 2;
  if (max === min) return [0, 0, light];
  const delta = max - min;
  const saturation = light > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  const hue = max === red ? (green - blue) / delta + (green < blue ? 6 : 0) : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4;
  return [hue / 6, saturation, light];
}

function fromHsl(hue: number, saturation: number, light: number): Rgba {
  if (saturation === 0) return { r: light * 255, g: light * 255, b: light * 255, a: 1 };
  const q = light < 0.5 ? light * (1 + saturation) : light + saturation - light * saturation;
  const p = 2 * light - q;
  const channel = (t: number) => {
    const value = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    if (value < 1 / 6) return p + (q - p) * 6 * value;
    if (value < 1 / 2) return q;
    if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
    return p;
  };
  return { r: channel(hue + 1 / 3) * 255, g: channel(hue) * 255, b: channel(hue - 1 / 3) * 255, a: 1 };
}

/** Transformations DrawingML d'une couleur : luminance, teinte, ombre, saturation, opacité. */
function transform(start: Rgba, node: Element): Rgba {
  let color = { ...start };
  for (const modifier of children(node)) {
    const value = (numberAttr(modifier, "val") ?? 0) / 100_000;
    switch (modifier.localName) {
      case "alpha":
        color.a = value;
        break;
      case "lumMod": {
        const [h, s, l] = toHsl(color);
        color = { ...fromHsl(h, s, Math.min(1, l * value)), a: color.a };
        break;
      }
      case "lumOff": {
        const [h, s, l] = toHsl(color);
        color = { ...fromHsl(h, s, Math.min(1, Math.max(0, l + value))), a: color.a };
        break;
      }
      case "satMod": {
        const [h, s, l] = toHsl(color);
        color = { ...fromHsl(h, Math.min(1, s * value), l), a: color.a };
        break;
      }
      case "tint":
        color = { r: color.r + (255 - color.r) * (1 - value), g: color.g + (255 - color.g) * (1 - value), b: color.b + (255 - color.b) * (1 - value), a: color.a };
        break;
      case "shade":
        color = { r: color.r * value, g: color.g * value, b: color.b * value, a: color.a };
        break;
    }
  }
  return color;
}

// ---------------------------------------------------------------------------------------------------------------
// Remplissages et traits

type Fill = { kind: "none" } | { kind: "solid"; color: string } | { kind: "gradient"; stops: Array<{ position: number; color: string }>; angle: number } | { kind: "image"; url: string };

/** Remplissage déclaré dans des propriétés de forme (`spPr`, `bgPr`, `tcPr`), ou `undefined` s'il n'y en a pas. */
async function readFill(context: Context, properties: Element | undefined, placeholder?: string): Promise<Fill | undefined> {
  if (!properties) return undefined;
  if (child(properties, "noFill")) return { kind: "none" };
  const solid = child(properties, "solidFill");
  if (solid) {
    const value = color(context, solid, placeholder);
    return value ? { kind: "solid", color: value } : undefined;
  }
  const gradient = child(properties, "gradFill");
  if (gradient) {
    const stops = children(child(gradient, "gsLst"), "gs")
      .map((stop) => ({ position: (numberAttr(stop, "pos") ?? 0) / 1000, color: color(context, stop, placeholder) ?? "#000000" }))
      .sort((a, b) => a.position - b.position);
    const angle = (numberAttr(child(gradient, "lin"), "ang") ?? 5_400_000) / 60_000;
    return stops.length ? { kind: "gradient", stops, angle } : undefined;
  }
  const blip = child(properties, "blipFill");
  if (blip) {
    const url = await imageUrl(context, child(blip, "blip"));
    return url ? { kind: "image", url } : undefined;
  }
  return undefined;
}

function fillCss(fill: Fill | undefined): string {
  if (!fill || fill.kind === "none") return "transparent";
  if (fill.kind === "solid") return fill.color;
  if (fill.kind === "image") return `center / cover no-repeat url("${fill.url}")`;
  // DrawingML compte l'angle depuis la droite, dans le sens horaire ; CSS depuis le haut.
  return `linear-gradient(${fill.angle + 90}deg, ${fill.stops.map((stop) => `${stop.color} ${stop.position}%`).join(", ")})`;
}

interface Line {
  color: string;
  width: number;
  dash?: string;
}

function readLine(context: Context, properties: Element | undefined, reference?: string): Line | null | undefined {
  return lineOf(context, child(properties, "ln"), reference);
}

/** Trait d'un élément `ln`, `lnL`… : `null` s'il est sans trait, `undefined` s'il ne dit rien. */
function lineOf(context: Context, line: Element | undefined, reference?: string): Line | null | undefined {
  if (!line) return undefined;
  if (child(line, "noFill")) return null;
  const value = color(context, child(line, "solidFill"), reference) ?? reference;
  if (!value) return undefined;
  const width = Math.max(0.75, px(numberAttr(line, "w") ?? 12_700));
  const preset = attr(child(line, "prstDash"), "val");
  const dash = preset && preset !== "solid" ? (preset.includes("dot") || preset === "sysDot" ? `${width} ${width * 2}` : `${width * 4} ${width * 3}`) : undefined;
  return dash ? { color: value, width, dash } : { color: value, width };
}

async function imageUrl(context: Context, blip: Element | undefined): Promise<string | undefined> {
  const id = attr(blip, "embed");
  if (!id) return undefined;
  const target = context.part.links.get(id);
  if (!target || target.external) return undefined;
  const cached = context.images.get(target.target);
  if (cached) return cached;
  const type = imageType(target.target);
  const file = context.archive.file(target.target);
  if (!type || !file) return undefined;
  const bytes = await file.async("uint8array");
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }));
  context.urls.push(url);
  context.images.set(target.target, url);
  return url;
}

// ---------------------------------------------------------------------------------------------------------------
// Diapositive

async function renderSlide(context: Context, slide: Part, size: { width: number; height: number; number: number }): Promise<HTMLElement> {
  const element = document.createElement("div");
  element.className = "slide";
  element.dataset.slide = String(size.number);
  element.style.width = `${size.width}px`;
  element.style.height = `${size.height}px`;
  element.style.setProperty("--major", fontStack(context.theme.major));
  element.style.setProperty("--minor", fontStack(context.theme.minor));

  // Fond : la diapositive, sinon sa disposition, sinon le masque.
  for (const part of [slide, context.layout, context.master]) {
    if (!part) continue;
    const background = path(part.root, "cSld", "bg");
    if (!background) continue;
    const fill = await readBackground({ ...context, part }, background);
    if (fill) {
      element.style.background = fillCss(fill);
      break;
    }
  }

  const showMaster = (part: Part | undefined) => attr(part?.root, "showMasterSp") !== "0";
  if (showMaster(slide) && showMaster(context.layout) && context.master !== slide)
    await renderTree({ ...context, part: context.master }, path(context.master.root, "cSld", "spTree"), element, identity, true);
  if (context.layout && showMaster(slide)) await renderTree({ ...context, part: context.layout }, path(context.layout.root, "cSld", "spTree"), element, identity, true);
  await renderTree({ ...context, part: slide }, path(slide.root, "cSld", "spTree"), element, identity, false);
  return element;
}

async function readBackground(context: Context, background: Element): Promise<Fill | undefined> {
  const properties = child(background, "bgPr");
  if (properties) return readFill(context, properties);
  const reference = child(background, "bgRef");
  if (reference) {
    const value = color(context, reference);
    return value ? { kind: "solid", color: value } : undefined;
  }
  return undefined;
}

function fontStack(typeface: string): string {
  return `"${typeface.replace(/"/g, "")}"`;
}

type Place = (box: Box) => Box;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const identity: Place = (box) => box;

function readBox(xfrm: Element | undefined): Box | undefined {
  const offset = child(xfrm, "off");
  const extent = child(xfrm, "ext");
  if (!offset || !extent) return undefined;
  return { x: px(numberAttr(offset, "x")), y: px(numberAttr(offset, "y")), width: px(numberAttr(extent, "cx")), height: px(numberAttr(extent, "cy")) };
}

/** Formes d'un arbre (`spTree`, `grpSp`), dans l'ordre : les premières dessous. */
async function renderTree(context: Context, tree: Element | undefined, into: HTMLElement, place: Place, inherited: boolean) {
  for (const item of children(tree)) await renderItem(context, item, into, place, inherited);
}

async function renderItem(context: Context, item: Element, into: HTMLElement, place: Place, inherited: boolean) {
  switch (item.localName) {
    case "sp":
    case "cxnSp": {
      // Sur le masque et la disposition, seules les formes qui ne sont pas des espaces réservés se dessinent.
      const placeholder = path(item, item.localName === "sp" ? "nvSpPr" : "nvCxnSpPr", "nvPr", "ph");
      if (inherited && placeholder) return;
      await renderShape(context, item, into, place);
      return;
    }
    case "pic": {
      if (inherited && path(item, "nvPicPr", "nvPr", "ph")) return;
      await renderPicture(context, item, into, place);
      return;
    }
    case "grpSp": {
      const xfrm = path(item, "grpSpPr", "xfrm");
      const outer = readBox(xfrm);
      const childOffset = child(xfrm, "chOff");
      const childExtent = child(xfrm, "chExt");
      if (!outer || !childOffset || !childExtent) {
        await renderTree(context, item, into, place, inherited);
        return;
      }
      const inner = { x: px(numberAttr(childOffset, "x")), y: px(numberAttr(childOffset, "y")), width: px(numberAttr(childExtent, "cx")), height: px(numberAttr(childExtent, "cy")) };
      const scaleX = inner.width ? outer.width / inner.width : 1;
      const scaleY = inner.height ? outer.height / inner.height : 1;
      const groupPlace: Place = (box) =>
        place({ x: outer.x + (box.x - inner.x) * scaleX, y: outer.y + (box.y - inner.y) * scaleY, width: box.width * scaleX, height: box.height * scaleY });
      await renderTree(context, item, into, groupPlace, inherited);
      return;
    }
    case "graphicFrame":
      await renderFrame(context, item, into, place);
      return;
    case "AlternateContent": {
      // Contenu de repli (image d'un SmartArt, d'une équation…) : celui qu'une visionneuse simple sait dessiner.
      const choice = child(item, "Fallback") ?? child(item, "Choice");
      if (choice) for (const inner of children(choice)) await renderItem(context, inner, into, place, inherited);
      return;
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Espaces réservés : position et styles hérités

interface Placeholder {
  type: string;
  index: string | undefined;
}

function placeholderOf(shape: Element): Placeholder | undefined {
  const holder = children(shape).find((item) => item.localName.startsWith("nv"));
  const ph = path(holder, "nvPr", "ph");
  if (!ph) return undefined;
  return { type: attr(ph, "type") ?? "body", index: attr(ph, "idx") };
}

/** Espace réservé correspondant d'une disposition ou d'un masque : même index, sinon même type. */
function matchingShape(part: Part | undefined, placeholder: Placeholder, byIndex: boolean): Element | undefined {
  if (!part) return undefined;
  const shapes = descendants(path(part.root, "cSld", "spTree"), "sp");
  const family = (type: string) => (type === "ctrTitle" ? "title" : type === "subTitle" || type === "obj" ? "body" : type);
  if (byIndex && placeholder.index !== undefined) {
    const found = shapes.find((shape) => placeholderOf(shape)?.index === placeholder.index);
    if (found) return found;
  }
  return (
    shapes.find((shape) => placeholderOf(shape)?.type === placeholder.type) ??
    shapes.find((shape) => {
      const other = placeholderOf(shape);
      return other !== undefined && family(other.type) === family(placeholder.type);
    })
  );
}

/** Formes dont la forme hérite : celle de la disposition, puis celle du masque. */
function inheritance(context: Context, shape: Element): Element[] {
  const placeholder = placeholderOf(shape);
  if (!placeholder || context.part === context.master) return [];
  const chain: Element[] = [];
  if (context.part !== context.layout) {
    const fromLayout = matchingShape(context.layout, placeholder, true);
    if (fromLayout) chain.push(fromLayout);
  }
  const fromMaster = matchingShape(context.master, placeholder, false);
  if (fromMaster) chain.push(fromMaster);
  return chain;
}

// ---------------------------------------------------------------------------------------------------------------
// Formes

async function renderShape(context: Context, shape: Element, into: HTMLElement, place: Place) {
  const properties = child(shape, "spPr");
  const chain = inheritance(context, shape);
  const xfrm = child(properties, "xfrm") ?? chain.map((item) => path(item, "spPr", "xfrm")).find(Boolean);
  const local = readBox(xfrm);
  if (!local) return;
  const box = place(local);
  const element = document.createElement("div");
  element.className = "shape";
  position(element, box, xfrm);

  const style = child(shape, "style");
  const fillReference = child(style, "fillRef");
  const lineReference = child(style, "lnRef");
  const fontReference = child(style, "fontRef");
  const referenceFill = fillReference && numberAttr(fillReference, "idx") ? color(context, fillReference) : undefined;
  const referenceLine = lineReference && numberAttr(lineReference, "idx") ? color(context, lineReference) : undefined;

  let fill = await readFill(context, properties, referenceFill);
  for (const item of chain) fill ??= await readFill(context, child(item, "spPr"));
  fill ??= referenceFill ? { kind: "solid", color: referenceFill } : undefined;
  let line = readLine(context, properties, referenceLine);
  for (const item of chain) if (line === undefined) line = readLine(context, child(item, "spPr"));
  if (line === undefined && referenceLine) line = { color: referenceLine, width: 1 };

  const geometry = child(properties, "prstGeom") ?? chain.map((item) => path(item, "spPr", "prstGeom")).find(Boolean);
  const custom = child(properties, "custGeom");
  const preset = attr(geometry, "prst") ?? (custom ? "custom" : "rect");
  const isLine = shape.localName === "cxnSp" || preset === "line" || preset.startsWith("straightConnector") || preset.startsWith("bentConnector") || preset.startsWith("curvedConnector");
  if (isLine) {
    if (line) element.append(lineSvg(box, line));
  } else if (preset === "rect" && fill?.kind !== "gradient") {
    element.style.background = fillCss(fill);
    if (line) element.style.border = `${line.width}px ${line.dash ? "dashed" : "solid"} ${line.color}`;
  } else if (preset === "rect") {
    element.style.background = fillCss(fill);
    if (line) element.style.border = `${line.width}px solid ${line.color}`;
  } else {
    const svg = geometrySvg(box, preset, custom, geometry, fill, line);
    if (svg) element.append(svg);
    else {
      element.style.background = fillCss(fill);
      if (line) element.style.border = `${line.width}px solid ${line.color}`;
    }
  }

  const body = child(shape, "txBody");
  if (body) {
    const fontColor = fontReference ? color(context, fontReference) : undefined;
    const text = renderText(context, shape, body, chain, fontColor);
    if (text) element.append(text);
  }
  into.append(element);
}

function position(element: HTMLElement, box: Box, xfrm: Element | undefined) {
  element.style.left = `${box.x}px`;
  element.style.top = `${box.y}px`;
  element.style.width = `${Math.max(0, box.width)}px`;
  element.style.height = `${Math.max(0, box.height)}px`;
  const rotation = (numberAttr(xfrm, "rot") ?? 0) / 60_000;
  const flipH = attr(xfrm, "flipH") === "1";
  const flipV = attr(xfrm, "flipV") === "1";
  const transforms: string[] = [];
  if (rotation) transforms.push(`rotate(${rotation}deg)`);
  if (flipH) transforms.push("scaleX(-1)");
  if (flipV) transforms.push("scaleY(-1)");
  if (transforms.length) element.style.transform = transforms.join(" ");
}

const SVG = "http://www.w3.org/2000/svg";
let gradientCount = 0;

function svgElement<K extends keyof SVGElementTagNameMap>(name: K, attributes: Record<string, string | number>): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  return element;
}

function lineSvg(box: Box, line: Line): SVGSVGElement {
  const svg = svgElement("svg", { class: "geometry", viewBox: `0 0 ${Math.max(box.width, 0.01)} ${Math.max(box.height, 0.01)}`, preserveAspectRatio: "none" });
  svg.append(
    svgElement("line", {
      x1: 0,
      y1: 0,
      x2: box.width,
      y2: box.height,
      stroke: line.color,
      "stroke-width": line.width,
      "vector-effect": "non-scaling-stroke",
      ...(line.dash ? { "stroke-dasharray": line.dash } : {}),
    }),
  );
  return svg;
}

/** Tracé d'une géométrie prédéfinie, dans une boîte de `w` × `h` ; `undefined` si elle n'est pas connue. */
export function presetPath(preset: string, w: number, h: number, adjust: (index: number, fallback: number) => number): string | undefined {
  const m = Math.min(w, h);
  switch (preset) {
    case "roundRect": {
      const r = Math.min(m / 2, m * adjust(1, 16_667) / 100_000);
      return `M${r},0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h - r} A${r},${r} 0 0 1 ${w - r},${h} H${r} A${r},${r} 0 0 1 0,${h - r} V${r} A${r},${r} 0 0 1 ${r},0 Z`;
    }
    case "ellipse":
    case "flowChartConnector":
      return `M0,${h / 2} A${w / 2},${h / 2} 0 1 0 ${w},${h / 2} A${w / 2},${h / 2} 0 1 0 0,${h / 2} Z`;
    case "triangle":
    case "flowChartExtract": {
      const x = (w * adjust(1, 50_000)) / 100_000;
      return `M${x},0 L${w},${h} L0,${h} Z`;
    }
    case "rtTriangle":
      return `M0,0 L${w},${h} L0,${h} Z`;
    case "diamond":
    case "flowChartDecision":
      return `M${w / 2},0 L${w},${h / 2} L${w / 2},${h} L0,${h / 2} Z`;
    case "parallelogram":
    case "flowChartInputOutput": {
      const x = (m * adjust(1, 25_000)) / 100_000;
      return `M${x},0 H${w} L${w - x},${h} H0 Z`;
    }
    case "trapezoid": {
      const x = (m * adjust(1, 25_000)) / 100_000;
      return `M${x},0 H${w - x} L${w},${h} H0 Z`;
    }
    case "pentagon":
    case "homePlate": {
      const x = w - (m * adjust(1, 50_000)) / 100_000;
      return `M0,0 H${x} L${w},${h / 2} L${x},${h} H0 Z`;
    }
    case "chevron": {
      const x = (m * adjust(1, 50_000)) / 100_000;
      return `M0,0 H${w - x} L${w},${h / 2} L${w - x},${h} H0 L${x},${h / 2} Z`;
    }
    case "hexagon": {
      const x = (m * adjust(1, 25_000)) / 100_000;
      return `M${x},0 H${w - x} L${w},${h / 2} L${w - x},${h} H${x} L0,${h / 2} Z`;
    }
    case "octagon": {
      const x = (m * adjust(1, 29_289)) / 100_000;
      return `M${x},0 H${w - x} L${w},${x} V${h - x} L${w - x},${h} H${x} L0,${h - x} V${x} Z`;
    }
    case "plus": {
      const x = (m * adjust(1, 25_000)) / 100_000;
      return `M${x},0 H${w - x} V${x} H${w} V${h - x} H${w - x} V${h} H${x} V${h - x} H0 V${x} H${x} Z`;
    }
    case "rightArrow": {
      const body = (h * adjust(1, 50_000)) / 100_000;
      const head = w - (m * adjust(2, 50_000)) / 100_000;
      const top = (h - body) / 2;
      return `M0,${top} H${head} V0 L${w},${h / 2} L${head},${h} V${top + body} H0 Z`;
    }
    case "leftArrow": {
      const body = (h * adjust(1, 50_000)) / 100_000;
      const head = (m * adjust(2, 50_000)) / 100_000;
      const top = (h - body) / 2;
      return `M${w},${top} H${head} V0 L0,${h / 2} L${head},${h} V${top + body} H${w} Z`;
    }
    case "upArrow": {
      const body = (w * adjust(1, 50_000)) / 100_000;
      const head = (m * adjust(2, 50_000)) / 100_000;
      const left = (w - body) / 2;
      return `M${left},${h} V${head} H0 L${w / 2},0 L${w},${head} H${left + body} V${h} Z`;
    }
    case "downArrow": {
      const body = (w * adjust(1, 50_000)) / 100_000;
      const head = h - (m * adjust(2, 50_000)) / 100_000;
      const left = (w - body) / 2;
      return `M${left},0 V${head} H0 L${w / 2},${h} L${w},${head} H${left + body} V0 Z`;
    }
    case "star5": {
      const points: string[] = [];
      for (let index = 0; index < 10; index += 1) {
        const angle = -Math.PI / 2 + (index * Math.PI) / 5;
        const radius = index % 2 === 0 ? 1 : 0.382;
        points.push(`${w / 2 + (w / 2) * radius * Math.cos(angle)},${h / 2 + (h / 2) * radius * Math.sin(angle)}`);
      }
      return `M${points.join(" L")} Z`;
    }
    case "flowChartProcess":
    case "rect":
      return `M0,0 H${w} V${h} H0 Z`;
    case "flowChartTerminator":
      return `M${h / 2},0 H${w - h / 2} A${h / 2},${h / 2} 0 0 1 ${w - h / 2},${h} H${h / 2} A${h / 2},${h / 2} 0 0 1 ${h / 2},0 Z`;
    case "snip1Rect": {
      const x = (m * adjust(1, 16_667)) / 100_000;
      return `M0,0 H${w - x} L${w},${x} V${h} H0 Z`;
    }
    case "round1Rect": {
      const r = (m * adjust(1, 16_667)) / 100_000;
      return `M0,0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h} H0 Z`;
    }
    case "round2SameRect": {
      const r = (m * adjust(1, 16_667)) / 100_000;
      return `M${r},0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h} H0 V${r} A${r},${r} 0 0 1 ${r},0 Z`;
    }
    default:
      return undefined;
  }
}

/** Tracé d'une géométrie libre (`custGeom`), ramené à la boîte. */
function customPath(custom: Element, w: number, h: number): string | undefined {
  const parts: string[] = [];
  for (const shapePath of children(child(custom, "pathLst"), "path")) {
    const pathWidth = numberAttr(shapePath, "w") || w * EMU;
    const pathHeight = numberAttr(shapePath, "h") || h * EMU;
    const point = (element: Element | undefined) => `${((numberAttr(element, "x") ?? 0) / pathWidth) * w},${((numberAttr(element, "y") ?? 0) / pathHeight) * h}`;
    for (const command of children(shapePath)) {
      const points = children(command, "pt");
      switch (command.localName) {
        case "moveTo":
          parts.push(`M${point(points[0])}`);
          break;
        case "lnTo":
          parts.push(`L${point(points[0])}`);
          break;
        case "cubicBezTo":
          parts.push(`C${points.map(point).join(" ")}`);
          break;
        case "quadBezTo":
          parts.push(`Q${points.map(point).join(" ")}`);
          break;
        case "close":
          parts.push("Z");
          break;
      }
    }
  }
  return parts.length ? parts.join(" ") : undefined;
}

function geometrySvg(box: Box, preset: string, custom: Element | undefined, geometry: Element | undefined, fill: Fill | undefined, line: Line | null | undefined): SVGSVGElement | undefined {
  const w = Math.max(box.width, 0.01);
  const h = Math.max(box.height, 0.01);
  const guides = children(child(geometry, "avLst"), "gd");
  const adjust = (index: number, fallback: number) => {
    const guide = guides.find((item) => attr(item, "name") === (index === 1 ? "adj" : `adj${index}`)) ?? (index === 1 ? guides.find((item) => attr(item, "name") === "adj1") : undefined);
    const value = attr(guide, "fmla")?.match(/^val (-?\d+)/)?.[1];
    return value !== undefined ? Number(value) : fallback;
  };
  const d = custom ? customPath(custom, w, h) : presetPath(preset, w, h, adjust);
  if (!d) return undefined;
  const svg = svgElement("svg", { class: "geometry", viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "none" });
  let paint = "none";
  if (fill?.kind === "solid") paint = fill.color;
  else if (fill?.kind === "gradient") {
    gradientCount += 1;
    const id = `g${gradientCount}`;
    const radians = (fill.angle * Math.PI) / 180;
    const gradient = svgElement("linearGradient", {
      id,
      x1: 0.5 - Math.cos(radians) / 2,
      y1: 0.5 - Math.sin(radians) / 2,
      x2: 0.5 + Math.cos(radians) / 2,
      y2: 0.5 + Math.sin(radians) / 2,
    });
    for (const stop of fill.stops) gradient.append(svgElement("stop", { offset: `${stop.position}%`, "stop-color": stop.color }));
    const defs = svgElement("defs", {});
    defs.append(gradient);
    svg.append(defs);
    paint = `url(#${id})`;
  } else if (fill?.kind === "image") {
    const clip = `c${(gradientCount += 1)}`;
    const defs = svgElement("defs", {});
    const clipPath = svgElement("clipPath", { id: clip });
    clipPath.append(svgElement("path", { d }));
    defs.append(clipPath);
    svg.append(defs, svgElement("image", { href: fill.url, x: 0, y: 0, width: w, height: h, preserveAspectRatio: "xMidYMid slice", "clip-path": `url(#${clip})` }));
  }
  svg.append(
    svgElement("path", {
      d,
      fill: fill?.kind === "image" ? "none" : paint,
      stroke: line ? line.color : "none",
      "stroke-width": line ? line.width : 0,
      "vector-effect": "non-scaling-stroke",
      ...(line?.dash ? { "stroke-dasharray": line.dash } : {}),
    }),
  );
  return svg;
}

// ---------------------------------------------------------------------------------------------------------------
// Images

async function renderPicture(context: Context, picture: Element, into: HTMLElement, place: Place) {
  const properties = child(picture, "spPr");
  const chain = inheritance(context, picture);
  const xfrm = child(properties, "xfrm") ?? chain.map((item) => path(item, "spPr", "xfrm")).find(Boolean);
  const local = readBox(xfrm);
  if (!local) return;
  const box = place(local);
  const blipFill = child(picture, "blipFill");
  const url = await imageUrl(context, child(blipFill, "blip"));
  const element = document.createElement("div");
  element.className = "image";
  position(element, box, xfrm);
  if (url) {
    const image = document.createElement("img");
    image.src = url;
    image.alt = attr(path(picture, "nvPicPr", "cNvPr"), "descr") ?? "";
    image.decoding = "async";
    image.loading = "lazy";
    // Rognage (`srcRect`, en millièmes de pour cent de chaque bord).
    const crop = child(blipFill, "srcRect");
    const left = (numberAttr(crop, "l") ?? 0) / 100_000;
    const top = (numberAttr(crop, "t") ?? 0) / 100_000;
    const right = (numberAttr(crop, "r") ?? 0) / 100_000;
    const bottom = (numberAttr(crop, "b") ?? 0) / 100_000;
    const shownWidth = Math.max(0.01, 1 - left - right);
    const shownHeight = Math.max(0.01, 1 - top - bottom);
    image.style.width = `${(100 / shownWidth).toFixed(3)}%`;
    image.style.height = `${(100 / shownHeight).toFixed(3)}%`;
    image.style.left = `${((-left / shownWidth) * 100).toFixed(3)}%`;
    image.style.top = `${((-top / shownHeight) * 100).toFixed(3)}%`;
    element.append(image);
    const geometry = attr(child(properties, "prstGeom"), "prst");
    if (geometry === "ellipse") element.style.borderRadius = "50%";
    else if (geometry === "roundRect") element.style.borderRadius = `${Math.min(box.width, box.height) * 0.16667}px`;
  } else {
    element.classList.add("frame");
  }
  const line = readLine(context, properties);
  if (line) element.style.border = `${line.width}px solid ${line.color}`;
  into.append(element);
}

// ---------------------------------------------------------------------------------------------------------------
// Cadres : tableaux, graphiques

async function renderFrame(context: Context, frame: Element, into: HTMLElement, place: Place) {
  const xfrm = child(frame, "xfrm");
  const local = readBox(xfrm);
  if (!local) return;
  const box = place(local);
  const data = path(frame, "graphic", "graphicData");
  const table = child(data, "tbl");
  if (table) {
    into.append(await renderTable(context, table, box));
    return;
  }
  const fallback = descendants(data, "AlternateContent")[0];
  if (fallback) {
    await renderItem(context, fallback, into, place, false);
    return;
  }
  const element = document.createElement("div");
  element.className = "frame";
  position(element, box, xfrm);
  const uri = attr(data, "uri") ?? "";
  element.textContent = uri.includes("chart") ? "Graphique" : uri.includes("diagram") ? "SmartArt" : "";
  into.append(element);
}

/** Style de tableau par défaut de PowerPoint (« Style moyen 2 – Accentuation 1 ») : en-tête plein, lignes alternées. */
async function renderTable(context: Context, table: Element, box: Box): Promise<HTMLElement> {
  const element = document.createElement("table");
  element.className = "table";
  element.style.left = `${box.x}px`;
  element.style.top = `${box.y}px`;
  element.style.width = `${box.width}px`;
  const properties = child(table, "tblPr");
  const firstRow = attr(properties, "firstRow") === "1";
  const banded = attr(properties, "bandRow") === "1";
  const accent = context.theme.colors.get("accent1") ?? "#4472c4";
  const columns = children(child(table, "tblGrid"), "gridCol").map((column) => px(numberAttr(column, "w")));
  const group = document.createElement("colgroup");
  for (const width of columns) {
    const column = document.createElement("col");
    column.style.width = `${width}px`;
    group.append(column);
  }
  element.append(group);
  for (const [rowIndex, row] of children(table, "tr").entries()) {
    const tr = document.createElement("tr");
    tr.style.height = `${px(numberAttr(row, "h"))}px`;
    const header = firstRow && rowIndex === 0;
    for (const cell of children(row, "tc")) {
      if (attr(cell, "hMerge") === "1" || attr(cell, "vMerge") === "1") continue;
      const td = document.createElement("td");
      const span = numberAttr(cell, "gridSpan");
      const rows = numberAttr(cell, "rowSpan");
      if (span && span > 1) td.colSpan = span;
      if (rows && rows > 1) td.rowSpan = rows;
      const cellProperties = child(cell, "tcPr");
      const fill = await readFill(context, cellProperties);
      const band = banded && !header && (rowIndex - (firstRow ? 1 : 0)) % 2 === 0;
      td.style.background = fill ? fillCss(fill) : header ? accent : band ? mix(accent, 0.2) : mix(accent, 0.08);
      const border = (side: string) => {
        const line = lineOf(context, child(cellProperties, side));
        return line ? `${line.width}px solid ${line.color}` : "1px solid #ffffff";
      };
      td.style.borderLeft = border("lnL");
      td.style.borderRight = border("lnR");
      td.style.borderTop = border("lnT");
      td.style.borderBottom = border("lnB");
      const body = child(cell, "txBody");
      const margin = (name: string, fallback: number) => px(numberAttr(cellProperties, name) ?? fallback);
      td.style.padding = `${margin("marT", 45_720)}px ${margin("marR", 91_440)}px ${margin("marB", 45_720)}px ${margin("marL", 91_440)}px`;
      const anchor = attr(cellProperties, "anchor");
      td.style.verticalAlign = anchor === "ctr" ? "middle" : anchor === "b" ? "bottom" : "top";
      if (body) {
        const text = renderText(context, cell, body, [], header ? "#ffffff" : undefined, { cell: true, bold: header });
        if (text) td.append(text);
      }
      tr.append(td);
    }
    element.append(tr);
  }
  return element;
}

/** Couleur mêlée de blanc : `ratio` de la couleur, le reste de blanc. */
function mix(hex: string, ratio: number): string {
  const color = parseHex(hex);
  return toHex({ r: 255 + (color.r - 255) * ratio, g: 255 + (color.g - 255) * ratio, b: 255 + (color.b - 255) * ratio, a: 1 });
}

// ---------------------------------------------------------------------------------------------------------------
// Texte

interface Level {
  align?: string;
  marginLeft?: number;
  indent?: number;
  before?: { points?: number; percent?: number };
  after?: { points?: number; percent?: number };
  lineSpacing?: { points?: number; percent?: number };
  bullet?: { kind: "none" } | { kind: "char"; char: string } | { kind: "number"; scheme: string; start: number };
  bulletFont?: string;
  bulletColor?: string;
  bulletSize?: number;
  run: RunStyle;
}

interface RunStyle {
  size?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  color?: string;
  font?: string;
  baseline?: number;
  caps?: boolean;
}

function spacing(element: Element | undefined): { points?: number; percent?: number } | undefined {
  if (!element) return undefined;
  const points = numberAttr(child(element, "spcPts"), "val");
  if (points !== undefined) return { points: points / 100 };
  const percent = numberAttr(child(element, "spcPct"), "val");
  if (percent !== undefined) return { percent: percent / 100_000 };
  return undefined;
}

function readRunStyle(context: Context, properties: Element | undefined): RunStyle {
  const style: RunStyle = {};
  if (!properties) return style;
  const size = numberAttr(properties, "sz");
  if (size !== undefined) style.size = size / 100;
  const bold = attr(properties, "b");
  if (bold !== undefined) style.bold = bold === "1" || bold === "true";
  const italic = attr(properties, "i");
  if (italic !== undefined) style.italic = italic === "1" || italic === "true";
  const underline = attr(properties, "u");
  if (underline !== undefined) style.underline = underline !== "none";
  const strike = attr(properties, "strike");
  if (strike !== undefined) style.strike = strike !== "noStrike";
  const baseline = numberAttr(properties, "baseline");
  if (baseline !== undefined) style.baseline = baseline / 1000;
  if (attr(properties, "cap") === "all") style.caps = true;
  const value = color(context, child(properties, "solidFill"));
  if (value) style.color = value;
  const typeface = attr(child(properties, "latin"), "typeface") ?? attr(child(properties, "cs"), "typeface");
  if (typeface) style.font = typeface;
  return style;
}

function readLevel(context: Context, element: Element | undefined): Partial<Level> {
  if (!element) return {};
  const level: Partial<Level> = {};
  const align = attr(element, "algn");
  if (align) level.align = align;
  const marginLeft = numberAttr(element, "marL");
  if (marginLeft !== undefined) level.marginLeft = px(marginLeft);
  const indent = numberAttr(element, "indent");
  if (indent !== undefined) level.indent = px(indent);
  const before = spacing(child(element, "spcBef"));
  if (before) level.before = before;
  const after = spacing(child(element, "spcAft"));
  if (after) level.after = after;
  const line = spacing(child(element, "lnSpc"));
  if (line) level.lineSpacing = line;
  if (child(element, "buNone")) level.bullet = { kind: "none" };
  const char = attr(child(element, "buChar"), "char");
  if (char !== undefined) level.bullet = { kind: "char", char };
  const number = child(element, "buAutoNum");
  if (number) level.bullet = { kind: "number", scheme: attr(number, "type") ?? "arabicPeriod", start: numberAttr(number, "startAt") ?? 1 };
  const font = attr(child(element, "buFont"), "typeface");
  if (font) level.bulletFont = font;
  const bulletColor = color(context, child(element, "buClr"));
  if (bulletColor) level.bulletColor = bulletColor;
  const bulletSize = numberAttr(child(element, "buSzPct"), "val");
  if (bulletSize !== undefined) level.bulletSize = bulletSize / 100_000;
  level.run = readRunStyle(context, child(element, "defRPr"));
  return level;
}

function merge(target: Level, source: Partial<Level>) {
  const { run, ...rest } = source;
  Object.assign(target, rest);
  if (run) target.run = { ...target.run, ...run };
}

/** Style d'un niveau de paragraphe, du plus général au plus précis. */
function levelStyle(context: Context, lists: Array<Element | undefined>, level: number): Level {
  const result: Level = { run: {} };
  const name = `lvl${level + 1}pPr`;
  for (const list of lists) {
    if (!list) continue;
    merge(result, readLevel(context, child(list, "defPPr")));
    merge(result, readLevel(context, child(list, name)));
  }
  return result;
}

const AUTO_NUMBERS: Record<string, (n: number) => string> = {
  arabicPeriod: (n) => `${n}.`,
  arabicParenR: (n) => `${n})`,
  arabicParenBoth: (n) => `(${n})`,
  arabicPlain: (n) => `${n}`,
  alphaLcPeriod: (n) => `${letters(n)}.`,
  alphaUcPeriod: (n) => `${letters(n).toUpperCase()}.`,
  alphaLcParenR: (n) => `${letters(n)})`,
  alphaUcParenR: (n) => `${letters(n).toUpperCase()})`,
  romanLcPeriod: (n) => `${roman(n).toLowerCase()}.`,
  romanUcPeriod: (n) => `${roman(n)}.`,
};

function letters(n: number): string {
  let value = n;
  let text = "";
  while (value > 0) {
    value -= 1;
    text = String.fromCharCode(97 + (value % 26)) + text;
    value = Math.floor(value / 26);
  }
  return text;
}

function roman(n: number): string {
  const table: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let value = n;
  let text = "";
  for (const [number, letter] of table)
    while (value >= number) {
      text += letter;
      value -= number;
    }
  return text;
}

/** Police d'une valeur DrawingML : `+mj-lt` et `+mn-lt` renvoient aux polices du thème. */
function fontFamily(context: Context, typeface: string | undefined, title: boolean): string {
  if (!typeface || typeface === "+mn-lt" || typeface === "+mn-ea" || typeface === "+mn-cs") return title && !typeface ? "var(--major)" : "var(--minor)";
  if (typeface.startsWith("+mj")) return "var(--major)";
  return `${fontStack(typeface)}, var(--minor)`;
}

function renderText(
  context: Context,
  shape: Element,
  body: Element,
  chain: Element[],
  fontColor: string | undefined,
  options: { cell?: boolean; bold?: boolean } = {},
): HTMLElement | undefined {
  const paragraphs = children(body, "p");
  if (!paragraphs.some((paragraph) => (paragraph.textContent ?? "").length > 0)) return undefined;
  const placeholder = placeholderOf(shape);
  const type = placeholder?.type;
  const title = type === "title" || type === "ctrTitle";
  const masterStyles = child(context.master.root, "txStyles");
  const base = title ? child(masterStyles, "titleStyle") : placeholder && !["dt", "ftr", "sldNum"].includes(type ?? "") ? child(masterStyles, "bodyStyle") : child(masterStyles, "otherStyle");
  const lists = [
    placeholder ? undefined : context.defaultText,
    base,
    ...[...chain].reverse().map((item) => path(item, "txBody", "lstStyle")),
    child(body, "lstStyle"),
  ];

  // Propriétés du cadre de texte : ancrage, marges, ajustement automatique (héritées comme le reste).
  const bodyProperties = [child(body, "bodyPr"), ...chain.map((item) => path(item, "txBody", "bodyPr"))];
  const bodyAttr = (name: string) => bodyProperties.map((item) => attr(item, name)).find((value) => value !== undefined);
  const anchor = bodyAttr("anchor") ?? (title ? "ctr" : "t");
  const inset = (name: string, fallback: number) => px(Number(bodyAttr(name) ?? fallback));
  const autofit = bodyProperties.map((item) => child(item, "normAutofit")).find(Boolean);
  const fontScale = (numberAttr(autofit, "fontScale") ?? 100_000) / 100_000;
  const spacingReduction = (numberAttr(autofit, "lnSpcReduction") ?? 0) / 100_000;
  const wrap = bodyAttr("wrap") !== "none";

  const container = document.createElement("div");
  container.className = "text";
  container.style.justifyContent = anchor === "ctr" ? "center" : anchor === "b" ? "flex-end" : "flex-start";
  if (!options.cell) container.style.padding = `${inset("tIns", 45_720)}px ${inset("rIns", 91_440)}px ${inset("bIns", 45_720)}px ${inset("lIns", 91_440)}px`;

  const counters = new Map<number, number>();
  for (const paragraph of paragraphs) {
    const properties = child(paragraph, "pPr");
    const level = numberAttr(properties, "lvl") ?? 0;
    const style = levelStyle(context, lists, level);
    merge(style, readLevel(context, properties));
    const element = document.createElement("p");
    const runs = children(paragraph).filter((item) => item.localName === "r" || item.localName === "br" || item.localName === "fld");
    const end = readRunStyle(context, child(paragraph, "endParaRPr"));
    const firstRun = runs.find((item) => item.localName !== "br");
    const paragraphSize = (style.run.size ?? 18) * fontScale;
    const size = runs.length ? paragraphSize : (end.size ?? style.run.size ?? 18) * fontScale;

    const align = style.align ?? "l";
    element.style.textAlign = align === "ctr" ? "center" : align === "r" ? "right" : align === "just" || align === "dist" ? "justify" : "left";
    element.style.paddingLeft = `${style.marginLeft ?? 0}px`;
    element.style.textIndent = `${style.indent ?? 0}px`;
    element.style.fontSize = `${size}pt`;
    if (!wrap) element.style.whiteSpace = "pre";
    const lineSpacing = style.lineSpacing;
    if (lineSpacing?.percent !== undefined) element.style.lineHeight = String(Math.max(0.5, lineSpacing.percent * (1 - spacingReduction)) * 1.2);
    else if (lineSpacing?.points !== undefined) element.style.lineHeight = `${lineSpacing.points}pt`;
    else element.style.lineHeight = String(1.2 * (1 - spacingReduction));
    const space = (value: { points?: number; percent?: number } | undefined) =>
      value?.points !== undefined ? `${value.points}pt` : value?.percent !== undefined ? `${value.percent * size * 1.2}pt` : "0";
    element.style.marginTop = space(style.before);
    element.style.marginBottom = space(style.after);

    // Puce ou numéro : la puce occupe le retrait négatif de la première ligne.
    const bullet = style.bullet;
    const hasText = runs.some((item) => (item.textContent ?? "").length > 0);
    if (bullet?.kind === "number") {
      const count = (counters.get(level) ?? bullet.start - 1) + 1;
      counters.set(level, count);
      for (const deeper of [...counters.keys()]) if (deeper > level) counters.delete(deeper);
    } else counters.delete(level);
    if (bullet && bullet.kind !== "none" && hasText && !options.cell) {
      const mark = document.createElement("span");
      mark.className = "bullet";
      mark.textContent = bullet.kind === "char" ? bullet.char : (AUTO_NUMBERS[bullet.scheme] ?? AUTO_NUMBERS.arabicPeriod!)(counters.get(level) ?? 1);
      const indent = style.indent ?? 0;
      if (indent < 0) mark.style.width = `${-indent}px`;
      else mark.style.paddingRight = "0.5em";
      const firstStyle = { ...style.run, ...readRunStyle(context, child(firstRun, "rPr")) };
      mark.style.color = style.bulletColor ?? firstStyle.color ?? fontColor ?? "inherit";
      if (style.bulletFont && !/symbol|wingdings/i.test(style.bulletFont)) mark.style.fontFamily = fontFamily(context, style.bulletFont, title);
      if (style.bulletSize) mark.style.fontSize = `${style.bulletSize * 100}%`;
      if (bullet.kind === "char" && /wingdings|symbol/i.test(style.bulletFont ?? "")) mark.textContent = "•";
      element.append(mark);
    }

    for (const run of runs) {
      if (run.localName === "br") {
        element.append(document.createElement("br"));
        continue;
      }
      const span = document.createElement("span");
      const runProperties = child(run, "rPr");
      const runStyle: RunStyle = { ...style.run, ...readRunStyle(context, runProperties) };
      const link = child(runProperties, "hlinkClick");
      span.textContent = child(run, "t")?.textContent ?? "";
      span.style.fontSize = `${(runStyle.size ?? style.run.size ?? 18) * fontScale}pt`;
      span.style.fontFamily = fontFamily(context, runStyle.font, title);
      const weight = runStyle.bold ?? options.bold;
      if (weight) span.style.fontWeight = "700";
      if (runStyle.italic) span.style.fontStyle = "italic";
      const decorations = [runStyle.underline || link ? "underline" : "", runStyle.strike ? "line-through" : ""].filter(Boolean);
      if (decorations.length) span.style.textDecoration = decorations.join(" ");
      if (runStyle.caps) span.style.textTransform = "uppercase";
      if (runStyle.baseline) {
        span.style.verticalAlign = runStyle.baseline > 0 ? "super" : "sub";
        span.style.fontSize = `${(runStyle.size ?? 18) * fontScale * 0.65}pt`;
      }
      const textColor = runStyle.color ?? (link ? context.theme.colors.get("hlink") : undefined) ?? fontColor ?? defaultTextColor(context);
      if (textColor) span.style.color = textColor;
      element.append(span);
    }
    if (!runs.length) element.append(document.createElement("br"));
    container.append(element);
  }
  return container;
}

function defaultTextColor(context: Context): string | undefined {
  const name = context.colorMap.get("tx1") ?? "dk1";
  return context.theme.colors.get(name);
}
