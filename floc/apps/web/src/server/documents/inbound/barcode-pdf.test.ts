import { describe, expect, it, vi } from "vitest";

const pdf = vi.hoisted(() => ({ destroy: vi.fn(async () => undefined), fail: false }));

vi.mock("unpdf", () => ({
  getDocumentProxy: async () => ({ numPages: 1, loadingTask: { destroy: pdf.destroy } }),
  extractImages: async () => {
    if (pdf.fail) throw new Error("broken page");
    return [];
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
});
