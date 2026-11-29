import { useEffect, useRef } from "react";
import { createSpaceScene } from "../../scene/index.js";
import type { GpuContext, SceneFrame } from "../../scene/index.js";
import type { FrameMeasurement } from "../../metrics/index.js";
import type { GameClient } from "../../session/index.js";
import type { ClientStore } from "../../state/index.js";
export interface SpaceViewProps {
  readonly client: GameClient;
  readonly store: ClientStore;
  readonly gpu: GpuContext;
  readonly measurement: FrameMeasurement;
}
export function SpaceView({ client, store, gpu, measurement }: SpaceViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (container === null) {
      return undefined;
    }
    const readFrame = (): SceneFrame | null => {
      const { match, identity, selectedSourceId } = store.getState();
      return match === null || identity === null
        ? null
        : { match, myId: identity.playerId, selectedSourceId, now: performance.now() };
    };
    const scene = createSpaceScene({
      renderer: gpu.renderer,
      container,
      onPlanetClick: client.choosePlanet,
      onLinkClick: client.removeLink,
      onEmptyClick: client.clearSource,
      readFrame,
      measurement,
      timestampQuery: gpu.adapter.timestampQuery,
      maxStorageBufferBindingSize: gpu.maxStorageBufferBindingSize,
    });
    return () => scene.dispose();
  }, [client, store, gpu, measurement]);
  return <div className="space-view" ref={containerRef} />;
}
