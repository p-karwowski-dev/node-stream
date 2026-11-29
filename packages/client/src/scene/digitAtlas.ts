import { CanvasTexture, SRGBColorSpace } from "three/webgpu";
export const digitAtlasDigitCount = 10;
const cellWidthPixels = 64;
const cellHeightPixels = 96;
const fontPixels = 88;
export const digitAtlasCellAspect = cellWidthPixels / cellHeightPixels;
export function createDigitAtlas(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = cellWidthPixels * digitAtlasDigitCount;
  canvas.height = cellHeightPixels;
  const context = canvas.getContext("2d");
  if (context === null) {
    throw new Error("2D canvas context is not available for the digit atlas");
  }
  context.fillStyle = "#fff";
  context.font = `bold ${fontPixels}px sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (let digit = 0; digit < digitAtlasDigitCount; digit += 1) {
    context.fillText(String(digit), (digit + 0.5) * cellWidthPixels, cellHeightPixels / 2);
  }
  const atlas = new CanvasTexture(canvas);
  atlas.colorSpace = SRGBColorSpace;
  return atlas;
}
