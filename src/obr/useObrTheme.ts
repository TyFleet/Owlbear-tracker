import { useEffect } from "react";
import OBR from "@owlbear-rodeo/sdk";

/**
 * Mirrors Owlbear's light/dark theme onto body[data-theme] so style.css
 * can match it.
 */
export function useObrTheme() {
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    OBR.onReady(async () => {
      const theme = await OBR.theme.getTheme();
      document.body.dataset.theme = theme.mode.toLowerCase();
      unsubscribe = OBR.theme.onChange((theme) => {
        document.body.dataset.theme = theme.mode.toLowerCase();
      });
    });
    return () => unsubscribe?.();
  }, []);
}
