export interface WebGpuErrorScreenProps {
  readonly title?: string;
  readonly reason: string;
}
const defaultTitle = "WebGPU is not available in this browser";
const requirementText = "This client runs only on WebGPU. Use Chrome or Chromium 113 or later with WebGPU enabled.";
export function WebGpuErrorScreen({ title = defaultTitle, reason }: WebGpuErrorScreenProps) {
  return (
    <div className="fatal-error" role="alert">
      <h1>{title}</h1>
      <p>{reason}</p>
      <p>{requirementText}</p>
    </div>
  );
}
