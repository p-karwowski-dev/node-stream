import type { GpuAdapterDescription } from "../metrics/index.js";
export type WebGpuOpening =
  | { readonly ok: true; readonly device: GPUDevice; readonly adapter: GpuAdapterDescription }
  | { readonly ok: false; readonly reason: string };
const missingGpuReason =
  "navigator.gpu is missing: this browser has no WebGPU, WebGPU is disabled, or the page is not a secure context";
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
function describeAdapter(info: GPUAdapterInfo, device: GPUDevice): GpuAdapterDescription {
  return {
    vendor: info.vendor,
    architecture: info.architecture,
    device: info.device,
    description: info.description,
    isFallbackAdapter: info.isFallbackAdapter,
    timestampQuery: device.features.has("timestamp-query"),
  };
}
export async function openWebGpu(): Promise<WebGpuOpening> {
  const gpu: GPU | undefined = navigator.gpu;
  if (gpu === undefined) {
    return { ok: false, reason: missingGpuReason };
  }
  let adapter: GPUAdapter | null;
  try {
    adapter = await gpu.requestAdapter({ powerPreference: "high-performance" });
  } catch (error) {
    return { ok: false, reason: `navigator.gpu.requestAdapter() failed: ${errorMessage(error)}` };
  }
  if (adapter === null) {
    return { ok: false, reason: "navigator.gpu.requestAdapter() returned no adapter" };
  }
  let device: GPUDevice;
  try {
    device = await adapter.requestDevice({ requiredFeatures: [...adapter.features] as GPUFeatureName[] });
  } catch (error) {
    return { ok: false, reason: `GPUAdapter.requestDevice() failed: ${errorMessage(error)}` };
  }
  return { ok: true, device, adapter: describeAdapter(adapter.info, device) };
}
