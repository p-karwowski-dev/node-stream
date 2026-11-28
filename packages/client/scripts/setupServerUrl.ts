import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
export interface ClientServerUrl {
  readonly source: string;
  readonly serverUrl: string;
}
const defaultSetupPath = fileURLToPath(new URL("../../../gameSetup.json", import.meta.url));
const serverHost = "127.0.0.1";
const defaultPort = 8080;
const minPort = 1;
const maxPort = 65535;
const serverUrlVariable = "VITE_SERVER_URL";
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function readSetup(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Cannot read setup file ${path}: ${reason}`);
  }
}
function readPort(setup: unknown, path: string): number {
  const invalid = (problem: string) => new Error(`Setup file ${path} is invalid: ${problem}`);
  if (!isPlainObject(setup)) {
    throw invalid("the file must contain a JSON object");
  }
  if (setup.server === undefined) {
    return defaultPort;
  }
  if (!isPlainObject(setup.server)) {
    throw invalid("server must be an object");
  }
  const port = setup.server.port;
  if (port === undefined) {
    return defaultPort;
  }
  if (typeof port !== "number" || !Number.isSafeInteger(port) || port < minPort || port > maxPort) {
    throw invalid(`server.port must be an integer from ${minPort} to ${maxPort}`);
  }
  return port;
}
export function resolveClientServerUrl(args: string[]): ClientServerUrl {
  const { values } = parseArgs({ args, options: { setup: { type: "string" } }, strict: true, allowPositionals: false });
  const path = values.setup === undefined ? defaultSetupPath : resolve(process.cwd(), values.setup);
  const port = readPort(readSetup(path), path);
  const override = process.env[serverUrlVariable];
  if (override !== undefined && override !== "") {
    return { source: serverUrlVariable, serverUrl: override };
  }
  return { source: path, serverUrl: `ws://${serverHost}:${port}` };
}
export function applyClientServerUrl(args: string[]): boolean {
  try {
    const { source, serverUrl } = resolveClientServerUrl(args);
    process.env[serverUrlVariable] = serverUrl;
    console.log(`game server ${serverUrl} (from ${source})`);
    return true;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
    return false;
  }
}
