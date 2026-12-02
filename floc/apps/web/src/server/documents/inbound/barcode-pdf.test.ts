import { describe, expect, it, vi } from "vitest";

const pdf = vi.hoisted(() => ({
  destroy: vi.fn(async () => undefined),
  fail: false,
  pictures: [] as { data: Uint8Array; width: number; height: number }[],
  read: vi.fn(async () => [{ text: "TICKET" }, { text: "" }]),
}));

vi.mock("zxing-wasm/reader", () => ({ prepareZXingModule: () => undefined, readBarcodes: pdf.read }));

vi.mock("unpdf", () => ({
  getDocumentProxy: async () => ({ numPages: 1, loadingTask: { destroy: pdf.destroy } }),
  extractImages: async () => {
    if (pdf.fail) throw new Error("broken page");
    return pdf.pictures;
  },
}));

import { barcodeTexts } from "./barcode";

const file = { mimeType: "application/pdf", bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46]) };

describe("the PDF reader frees what it parsed (#843)", () => {
  it("destroys the document after a clean read", async () => {
    pdf.destroy.mockClear();
    await barcodeTexts(file);
    expect(pdf.destroy).toHaveBeenCalledTimes(1);
  });

  it("destroys the document when a page fails", async () => {
    pdf.destroy.mockClear();
    pdf.fail = true;
    expect(await barcodeTexts(file)).toEqual([]);
    expect(pdf.destroy).toHaveBeenCalledTimes(1);
  });

  it("reads each usable picture, skips unusable ones and stops at the picture cap", async () => {
    pdf.destroy.mockClear();
    pdf.read.mockClear();
    pdf.fail = false;
    const usable = { data: new Uint8Array(20 * 20 * 4), width: 20, height: 20 };
    const tiny = { data: new Uint8Array(4), width: 1, height: 1 };
    pdf.pictures = [tiny, ...Array.from({ length: 8 }, () => usable)];
    const texts = await barcodeTexts(file);
    expect(pdf.read).toHaveBeenCalledTimes(6);
    expect(texts).toEqual(Array.from({ length: 6 }, () => "TICKET"));
    expect(pdf.destroy).toHaveBeenCalledTimes(1);
  });
});
