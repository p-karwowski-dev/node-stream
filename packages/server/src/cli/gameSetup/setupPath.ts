import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
export const defaultSetupPath = fileURLToPath(new URL("../../../../../gameSetup.json", import.meta.url));
export function resolveSetupPath(option: string | undefined): string {
  return option === undefined ? defaultSetupPath : resolve(process.cwd(), option);
}
