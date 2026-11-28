const percent = 100;
const bytesPerKilobyte = 1000;
const bytesPerMegabyte = 1000 * 1000;
export function formatMs(value: number): string {
  return value.toFixed(2);
}
export function formatPercent(value: number): string {
  return `${value.toFixed(1)} %`;
}
export function formatShareAsPercent(share: number): string {
  return formatPercent(share * percent);
}
export function formatBytes(bytes: number): string {
  return bytes >= bytesPerMegabyte
    ? `${(bytes / bytesPerMegabyte).toFixed(1)} MB`
    : `${(bytes / bytesPerKilobyte).toFixed(1)} kB`;
}
