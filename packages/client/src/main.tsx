import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { describeBrowser } from "./browser/browserDescription.js";
import { downloadJson } from "./browser/downloadJson.js";
import { listenForKey } from "./browser/keyListener.js";
import { resolveServerUrl } from "./browser/serverUrl.js";
import { createSessionTokenStore } from "./browser/sessionTokenStore.js";
import { openWebGpu } from "./browser/webGpuSupport.js";
import {
  buildRunExport,
  createFrameMeasurement,
  createMeasurementStore,
  createRunRecorder,
  createServerStatsIntake,
  runFileName,
} from "./metrics/index.js";
import type { Measurement } from "./metrics/index.js";
import { createGpuRenderer } from "./scene/index.js";
import { createGameClient } from "./session/index.js";
import { createClientStore, initialClientState } from "./state/index.js";
import { App } from "./ui/App.js";
import { applyPaletteVariables } from "./ui/theme/applyPaletteVariables.js";
import { WebGpuErrorScreen } from "./ui/WebGpuErrorScreen.js";
import "./ui/theme/theme.css";
import "./ui/layout.css";
const rootElement = document.getElementById("root");
if (rootElement === null) {
  throw new Error("The page has no #root element");
}
applyPaletteVariables(document.documentElement);
const root = createRoot(rootElement);
const deviceLostTitle = "The WebGPU device was lost";
const measurementWindowMs = 1000;
const overlayKey = "F1";
function showFatal(title: string | undefined, reason: string): void {
  root.render(<WebGpuErrorScreen title={title} reason={reason} />);
}
async function startApp(): Promise<void> {
  const opening = await openWebGpu();
  if (!opening.ok) {
    showFatal(undefined, opening.reason);
    return;
  }
  const { device, adapter } = opening;
  const rendererOpening = await createGpuRenderer(device, (reason) => showFatal(deviceLostTitle, reason));
  if (!rendererOpening.ok) {
    showFatal(undefined, rendererOpening.reason);
    return;
  }
  const gpu = {
    renderer: rendererOpening.renderer,
    adapter,
    maxStorageBufferBindingSize: device.limits.maxStorageBufferBindingSize,
  };
  const browser = await describeBrowser();
  const tokens = createSessionTokenStore(window.sessionStorage);
  const store = createClientStore(initialClientState(tokens.load() !== null));
  const measurementStore = createMeasurementStore();
  const recorder = createRunRecorder();
  const frame = createFrameMeasurement({ store: measurementStore, recorder, windowMs: measurementWindowMs });
  const onServerStats = createServerStatsIntake({
    store: measurementStore,
    recorder,
    readMatch: () => store.getState().match,
    now: () => performance.now(),
  });
  const saveRun = () => {
    const run = recorder.run();
    if (run !== null) {
      const recordedAt = new Date().toISOString();
      downloadJson(runFileName(run, recordedAt), buildRunExport(run, { adapter, browser }, recordedAt));
    }
  };
  const measurement: Measurement = { store: measurementStore, frame, saveRun };
  const client = createGameClient({ url: resolveServerUrl(), tokens, store, now: () => performance.now(), onServerStats });
  listenForKey(overlayKey, measurementStore.toggleVisible);
  client.connect();
  root.render(
    <StrictMode>
      <App client={client} store={store} gpu={gpu} measurement={measurement} />
    </StrictMode>,
  );
}
void startApp();
