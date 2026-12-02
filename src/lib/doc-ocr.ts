/** Extract KYC / company fields from any uploaded document. */

const GSTIN_RE =
  /\b([0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z])\b/gi;
const PAN_RE = /\b([A-Z]{5}[0-9]{4}[A-Z])\b/g;
const CIN_RE =
  /\b([UL][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6})\b/gi;
const EMAIL_RE = /\b([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})\b/gi;
const PHONE_RE = /(?:\+91[\s-]*)?(?:\b0)?([6-9][0-9]{9})\b/g;
const AADHAAR_RE = /\b([0-9]{4}[\s-]?[0-9]{4}[\s-]?[0-9]{4})\b/g;

export type OcrFields = {
  gstin?: string;
  pan?: string;
  cin?: string;
  legalName?: string;
  tradeName?: string;
  address?: string;
  email?: string;
  phone?: string;
  aadhaar?: string;
  city?: string;
  state?: string;
};

function cleanName(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/[^A-Za-z0-9 &.,'\-/()]/g, "")
    .trim()
    .slice(0, 160);
}

function labeledValue(text: string, labels: string[]): string | undefined {
  for (const label of labels) {
    const re = new RegExp(
      `${label}\\s*[:\\-]?\\s*([^\\n\\r]{3,160})`,
      "i",
    );
    const m = text.match(re);
    if (m?.[1]) {
      const v = cleanName(m[1]);
      if (v.length >= 3) return v;
    }
  }
  return undefined;
}

function firstMatch(text: string, re: RegExp): string | undefined {
  re.lastIndex = 0;
  const m = re.exec(text);
  return m?.[1]?.trim();
}

/** Pull the fields we care about from free-form document text. */
export function parseBusinessFields(text: string): OcrFields {
  const normalized = text
    .replace(/\0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\u00a0/g, " ");
  const fields: OcrFields = {};
  const upper = normalized.toUpperCase();

  const gstin = firstMatch(upper, GSTIN_RE);
  if (gstin) fields.gstin = gstin;

  const pans = [...upper.matchAll(PAN_RE)]
    .map((m) => m[1])
    .filter((p) => !fields.gstin || !fields.gstin.includes(p));
  if (pans[0]) fields.pan = pans[0];
  else if (fields.gstin) fields.pan = fields.gstin.slice(2, 12);

  const cin = firstMatch(upper, CIN_RE);
  if (cin) fields.cin = cin;

  const email = firstMatch(normalized, EMAIL_RE);
  if (email) fields.email = email.toLowerCase();

  PHONE_RE.lastIndex = 0;
  const phone = PHONE_RE.exec(normalized)?.[1];
  if (phone) fields.phone = `+91 ${phone}`;

  const aadhaar = firstMatch(normalized, AADHAAR_RE);
  if (aadhaar) {
    const digits = aadhaar.replace(/\D/g, "");
    if (digits.length === 12) {
      fields.aadhaar = `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
    }
  }

  fields.legalName = labeledValue(normalized, [
    "Legal Name of Business",
    "Legal Name",
    "Name of the Taxpayer",
    "Name of Taxpayer",
    "Taxpayer Name",
    "Name of Business",
    "Business Name",
    "Entity Name",
    "Company Name",
    "Registered Name",
  ]);
  fields.tradeName = labeledValue(normalized, [
    "Trade Name of Business",
    "Trade Name",
    "Brand Name",
    "Doing Business As",
  ]);
  fields.address = labeledValue(normalized, [
    "Principal Place of Business",
    "Registered Office Address",
    "Registered Address",
    "Place of Business",
    "Business Address",
    "Office Address",
    "Address",
  ]);
  fields.city = labeledValue(normalized, ["City", "District"]);
  fields.state = labeledValue(normalized, ["State", "State / UT", "State/UT"]);

  return fields;
}

export function mergeOcrFields(...parts: OcrFields[]): OcrFields {
  const out: OcrFields = {};
  for (const part of parts) {
    for (const key of Object.keys(part) as Array<keyof OcrFields>) {
      if (!out[key] && part[key]) out[key] = part[key];
    }
  }
  return out;
}

export function countOcrFields(fields: OcrFields): number {
  return Object.values(fields).filter((v) => Boolean(v && String(v).trim()))
    .length;
}

/** Fallback: scan raw PDF bytes for embedded ASCII / UTF-16 text. */
export function extractTextFromPdfBuffer(buffer: ArrayBuffer): string {
  const raw = new TextDecoder("latin1").decode(buffer);
  const parts: string[] = [];

  for (const m of raw.matchAll(/\((?:\\.|[^\\)]){2,220}\)/g)) {
    const inner = m[0]
      .slice(1, -1)
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\n")
      .replace(/\\t/g, " ")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\");
    if (/[A-Za-z0-9]{2,}/.test(inner)) parts.push(inner);
  }

  let utf16 = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i + 1 < bytes.length; i += 2) {
    if (bytes[i] === 0 && bytes[i + 1] >= 32 && bytes[i + 1] < 127) {
      utf16 += String.fromCharCode(bytes[i + 1]);
    } else if (utf16.length > 0) {
      if (utf16.length >= 3) parts.push(utf16);
      utf16 = "";
    }
  }
  if (utf16.length >= 3) parts.push(utf16);

  parts.push(raw.replace(/[^\x20-\x7E\n\r]/g, " "));
  return parts.join("\n");
}

async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  // CDN worker matched to the installed pdfjs version (reliable in Next/Turbopack).
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  return pdfjs;
}

async function extractTextWithPdfjs(file: File): Promise<string> {
  const pdfjs = await loadPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const parts: string[] = [];
  const max = Math.min(doc.numPages, 4);
  for (let i = 1; i <= max; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const line = content.items
      .map((item) => ("str" in item ? String(item.str) : ""))
      .filter(Boolean)
      .join(" ");
    if (line.trim()) parts.push(line);
  }
  return parts.join("\n");
}

async function ocrPdfPages(file: File): Promise<string> {
  const pdfjs = await loadPdfjs();
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data }).promise;
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");
  const parts: string[] = [];
  try {
    const max = Math.min(doc.numPages, 2);
    for (let i = 1; i <= max; i += 1) {
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      const {
        data: { text },
      } = await worker.recognize(canvas);
      if (text?.trim()) parts.push(text);
    }
  } finally {
    await worker.terminate();
  }
  return parts.join("\n");
}

async function extractTextFromImage(file: File): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");
  try {
    const {
      data: { text },
    } = await worker.recognize(file);
    return text || "";
  } finally {
    await worker.terminate();
  }
}

function isPdf(file: File) {
  const name = file.name.toLowerCase();
  return file.type === "application/pdf" || name.endsWith(".pdf");
}

function isImage(file: File) {
  const name = file.name.toLowerCase();
  return (
    file.type.startsWith("image/") ||
    /\.(png|jpe?g|webp|gif|bmp|tif{1,2})$/i.test(name)
  );
}

/** Read text from any uploaded document, then parse the fields we need. */
export async function ocrDocument(file: File): Promise<{
  text: string;
  fields: OcrFields;
}> {
  let text = "";

  if (isPdf(file)) {
    const buffer = await file.arrayBuffer();
    // 1) pdf.js text layer  2) raw byte scan  3) page-render OCR for scans
    try {
      text = await extractTextWithPdfjs(file);
    } catch {
      text = "";
    }
    text = `${text}\n${extractTextFromPdfBuffer(buffer)}`;
    if (countOcrFields(parseBusinessFields(text)) === 0) {
      try {
        text = `${text}\n${await ocrPdfPages(file)}`;
      } catch {
        // Keep whatever text we already have.
      }
    }
  } else if (isImage(file)) {
    text = await extractTextFromImage(file);
  } else {
    text = extractTextFromPdfBuffer(await file.arrayBuffer());
  }

  return { text, fields: parseBusinessFields(text) };
}

/** Scan many files and merge extracted fields (first hit wins). */
export async function ocrDocuments(files: File[]): Promise<OcrFields> {
  const parts: OcrFields[] = [];
  for (const file of files) {
    try {
      const { fields } = await ocrDocument(file);
      parts.push(fields);
    } catch {
      // Skip unreadable files; others may still yield data.
    }
  }
  return mergeOcrFields(...parts);
}

/**
 * Merge OCR into current values.
 * Pass `force` keys to overwrite soft values (e.g. basic no-GST company name).
 */
export function fillEmptyFields<T extends Record<string, string | undefined>>(
  current: T,
  ocr: OcrFields,
  force: Array<keyof T> = [],
): Partial<T> {
  const next: Partial<T> = {};
  const map: Array<[keyof OcrFields, keyof T]> = [
    ["gstin", "gstin" as keyof T],
    ["pan", "pan" as keyof T],
    ["cin", "cin" as keyof T],
    ["legalName", "legalName" as keyof T],
    ["tradeName", "tradeName" as keyof T],
    ["address", "address" as keyof T],
    ["email", "email" as keyof T],
    ["phone", "phone" as keyof T],
    ["aadhaar", "aadhaar" as keyof T],
    ["city", "city" as keyof T],
    ["state", "state" as keyof T],
  ];
  const forceSet = new Set(force);
  for (const [from, to] of map) {
    const existing = String(current[to] ?? "").trim();
    const incoming = ocr[from];
    if (!incoming) continue;
    if (!existing || forceSet.has(to)) {
      (next as Record<string, string>)[to as string] = incoming;
    }
  }
  return next;
}
