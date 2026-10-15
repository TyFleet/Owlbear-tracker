import { useEffect, useState } from "react";
import OBR from "@owlbear-rodeo/sdk";

/** Tracks whether the local player is the GM, updating if their role changes. */
export function useIsGM() {
  const [isGM, setIsGM] = useState(false);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    OBR.onReady(async () => {
      const role = await OBR.player.getRole();
      setIsGM(role === "GM");
      unsubscribe = OBR.player.onChange((player) => {
        setIsGM(player.role === "GM");
      });
    });
    return () => unsubscribe?.();
  }, []);

  return isGM;
}
