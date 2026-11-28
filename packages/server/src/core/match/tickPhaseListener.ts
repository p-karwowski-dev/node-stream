import type { TickPhase } from "@node-stream/shared";
export type TickPhaseBoundary = "start" | "end";
export type TickPhaseListener = (phase: TickPhase, boundary: TickPhaseBoundary) => void;
