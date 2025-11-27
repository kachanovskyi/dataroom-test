import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?worker&url";

GlobalWorkerOptions.workerSrc = pdfWorker;

export async function generatePdfThumbnail(pdfBlob: Blob): Promise<Blob> {
  const buffer = await pdfBlob.arrayBuffer();
  const pdf = await getDocument({ data: buffer }).promise;

  const page = await pdf.getPage(1);

  const viewport = page.getViewport({ scale: 0.6 });

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("No 2D canvas context");
  }

  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await page.render({
    canvasContext: ctx,
    viewport,
    background: "white",
  } as any).promise;

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob!), "image/png", 0.85);
  });
}
