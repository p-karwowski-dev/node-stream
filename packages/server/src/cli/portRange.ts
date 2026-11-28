export const defaultPort = 8080;
export const minPort = 1;
export const maxPort = 65535;
export function isValidPort(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minPort && value <= maxPort;
}
