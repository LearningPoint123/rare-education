"use client";

import { toJpeg } from "html-to-image";
import { jsPDF } from "jspdf";
import JSZip from "jszip";

export interface MedicalExportItem {
  order: number;
  formKey: string;
  title: string;
  element: HTMLElement;
}

export function sanitizeFilePart(raw: string): string {
  return (raw || "")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildCertificateBaseName(reportTitle: string, patientName?: string): string {
  const cleanTitle = sanitizeFilePart(reportTitle) || "Medical Certificate";
  const cleanPatient = sanitizeFilePart(patientName || "");
  return cleanPatient ? `${cleanTitle} - ${cleanPatient}` : cleanTitle;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function waitForImagesLoaded(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
        window.setTimeout(done, 3000);
      });
    })
  );
}

async function captureElementAsA4Jpeg(
  element: HTMLElement
): Promise<{ dataUrl: string; widthMm: number; heightMm: number }> {
  await waitForImagesLoaded(element);

  const width = element.offsetWidth || 794;
  const height = element.offsetHeight || 1119;

  const dataUrl = await toJpeg(element, {
    quality: 0.96,
    pixelRatio: 2.2,
    width,
    height,
    backgroundColor: "#ffffff",
    skipFonts: true,
    cacheBust: false,
    style: {
      margin: "0",
      letterSpacing: "normal",
      textRendering: "auto",
    },
  });

  const aspect = width > 0 ? height / width : 297 / 210;
  let widthMm = 210;
  let heightMm = widthMm * aspect;
  if (heightMm > 297) {
    const scale = 297 / heightMm;
    widthMm = widthMm * scale;
    heightMm = 297;
  }

  return { dataUrl, widthMm, heightMm };
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header.match(/data:(.*?);base64/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function createSinglePagePdfBuffer(
  jpegDataUrl: string,
  widthMm: number,
  heightMm: number
): ArrayBuffer {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });
  const xOffset = Math.max(0, (210 - widthMm) / 2);
  pdf.addImage(jpegDataUrl, "JPEG", xOffset, 0, widthMm, heightMm, undefined, "FAST");
  return pdf.output("arraybuffer");
}

export async function downloadSingleMedicalJpg(
  element: HTMLElement,
  reportTitle: string,
  patientName?: string
): Promise<void> {
  const { dataUrl } = await captureElementAsA4Jpeg(element);
  const filename = `${buildCertificateBaseName(reportTitle, patientName)}.jpg`;
  triggerBlobDownload(dataUrlToBlob(dataUrl), filename);
}

export async function downloadSingleMedicalPdf(
  element: HTMLElement,
  reportTitle: string,
  patientName?: string
): Promise<void> {
  const { dataUrl, widthMm, heightMm } = await captureElementAsA4Jpeg(element);
  const pdfBuffer = createSinglePagePdfBuffer(dataUrl, widthMm, heightMm);
  const filename = `${buildCertificateBaseName(reportTitle, patientName)}.pdf`;
  triggerBlobDownload(new Blob([pdfBuffer], { type: "application/pdf" }), filename);
}

export async function downloadAllMedicalZip(
  items: MedicalExportItem[],
  patientName?: string,
  mode: "both" | "pdf" | "jpg" = "both",
  onProgress?: (current: number, total: number, label: string) => void
): Promise<void> {
  const zip = new JSZip();
  const cleanPatient = sanitizeFilePart(patientName || "");

  const pdfFolder = mode === "both" ? zip.folder("PDFs") : zip;
  const jpgFolder = mode === "both" ? zip.folder("JPGs") : zip;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    onProgress?.(i + 1, items.length, item.title);

    const { dataUrl, widthMm, heightMm } = await captureElementAsA4Jpeg(item.element);
    const baseName = buildCertificateBaseName(item.title, cleanPatient);

    if (mode === "both" || mode === "jpg") {
      jpgFolder?.file(`${baseName}.jpg`, dataUrlToBlob(dataUrl));
    }
    if (mode === "both" || mode === "pdf") {
      const pdfBuffer = createSinglePagePdfBuffer(dataUrl, widthMm, heightMm);
      pdfFolder?.file(`${baseName}.pdf`, pdfBuffer);
    }
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  const modeLabel = mode === "pdf" ? " PDF" : mode === "jpg" ? " JPG" : "";
  const zipFilename = cleanPatient
    ? `Medical Report${modeLabel} - ${cleanPatient}.zip`
    : `Medical Report${modeLabel}.zip`;

  triggerBlobDownload(zipBlob, zipFilename);
}
