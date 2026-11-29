import { Item, isImage } from "@owlbear-rodeo/sdk";
import { Combatant } from "../types";

// Turns Owlbear scene items into tracker combatants. This lives in obr/
// rather than logic/ because it needs the SDK at runtime (isImage), and
// importing the SDK requires a browser — logic/ has to stay loadable in
// plain Node so it can be unit tested.

/**
 * The text shown on the token itself, falling back to the token's Name
 * field when it has no text. Rich text is stored as Slate nodes, so if
 * plainText is empty we flatten those instead.
 */
function tokenDisplayName(item: Item): string {
  if (isImage(item)) {
    const text = item.text.plainText.trim() || richTextToPlain(item.text.richText).trim();
    if (text) return text;
  }
  return item.name;
}

function richTextToPlain(nodes: unknown[]): string {
  return nodes
    .map((node) => {
      const n = node as { text?: string; children?: unknown[] };
      return n.children ? richTextToPlain(n.children) : n.text ?? "";
    })
    .join(" ")
    .replace(/\s+/g, " ");
}

export function combatantFromItem(item: Item): Combatant {
  return {
    id: crypto.randomUUID(),
    itemId: item.id,
    name: tokenDisplayName(item),
    initiative: 0,
    isPlayer: false,
    hasActed: false,
    conditions: [],
  };
}
