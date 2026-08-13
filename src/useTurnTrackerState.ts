import { useCallback, useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { EMPTY_STATE, METADATA_KEY, TurnTrackerState } from "./types";

/**
 * Scene metadata is a shared object every extension writes its own
 * namespaced key into, so this only ever touches METADATA_KEY and
 * leaves whatever other extensions have stored alone.
 *
 * Reads happen via OBR.scene.getMetadata() once on mount, then stay
 * live via OBR.scene.onMetadataChange() so every connected client
 * (GM and players) sees updates in real time. Writes go through
 * OBR.scene.setMetadata(), which is what triggers that change event
 * on everyone else's client.
 */
export function useTurnTrackerState() {
  const [state, setState] = useState<TurnTrackerState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    OBR.onReady(async () => {
      const sceneReady = await OBR.scene.isReady();
      if (sceneReady) {
        const metadata = await OBR.scene.getMetadata();
        const existing = metadata[METADATA_KEY] as TurnTrackerState | undefined;
        if (existing) setState(existing);
      }
      setReady(true);

      unsubscribe = OBR.scene.onMetadataChange((metadata) => {
        const next = metadata[METADATA_KEY] as TurnTrackerState | undefined;
        if (next) setState(next);
      });
    });

    return () => unsubscribe?.();
  }, []);

  const updateState = useCallback(
    async (updater: (prev: TurnTrackerState) => TurnTrackerState) => {
      setState((prev) => {
        const next = updater(prev);
        // Fire and forget — the metadata change listener above will
        // reconcile this client's state too, keeping a single source
        // of truth instead of trusting local state to stay in sync.
        OBR.scene.setMetadata({ [METADATA_KEY]: next });
        return next;
      });
    },
    []
  );

  return { state, updateState, ready };
}
