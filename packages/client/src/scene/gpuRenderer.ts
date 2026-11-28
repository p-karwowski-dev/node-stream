import { WebGPURenderer } from "three/webgpu";
import type { GpuAdapterDescription } from "../metrics/index.js";
export type GpuRendererOpening =
  | { readonly ok: true; readonly renderer: WebGPURenderer }
  | { readonly ok: false; readonly reason: string };
export interface GpuContext {
  readonly renderer: WebGPURenderer;
  readonly adapter: GpuAdapterDescription;
  readonly maxStorageBufferBindingSize: number;
}
const backgroundColour = 0x000000;
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
function backendName(backend: object): string {
  return "isWebGLBackend" in backend ? "WebGL 2" : "unknown";
}
export async function createGpuRenderer(
  device: GPUDevice,
  onDeviceLost: (reason: string) => void,
): Promise<GpuRendererOpening> {
  const renderer = new WebGPURenderer({ device, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setClearColor(backgroundColour);
  try {
    await renderer.init();
  } catch (error) {
    return { ok: false, reason: `WebGPURenderer.init() failed: ${errorMessage(error)}` };
  }
  const backend = renderer.backend;
  if (!("isWebGPUBackend" in backend && backend.isWebGPUBackend === true)) {
    return { ok: false, reason: `three.js selected the ${backendName(backend)} backend instead of WebGPU` };
  }
  renderer.onDeviceLost = (info) => onDeviceLost(info.message);
  return { ok: true, renderer };
}
