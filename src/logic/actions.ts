import { Item, isImage } from "@owlbear-rodeo/sdk";
import { Combatant, TurnTrackerState } from "../types";

// Actions shared by both initiative modes. Every function here is pure:
// it takes the current state and returns the next one, so components
// call them as `update((s) => toggleActed(s, id))`.

export function clearActedFlags(combatants: Combatant[]): Combatant[] {
  return combatants.map((c) => ({ ...c, hasActed: false }));
}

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

/** Appends combatants, skipping any whose token is already in the tracker. */
export function addCombatants(state: TurnTrackerState, combatants: Combatant[]): TurnTrackerState {
  const existingItemIds = new Set(state.combatants.map((c) => c.itemId));
  return {
    ...state,
    combatants: [...state.combatants, ...combatants.filter((c) => !existingItemIds.has(c.itemId))],
  };
}

export function setInitiative(state: TurnTrackerState, id: string, initiative: number): TurnTrackerState {
  return {
    ...state,
    combatants: state.combatants.map((c) => (c.id === id ? { ...c, initiative } : c)),
  };
}

export function togglePlayer(state: TurnTrackerState, id: string): TurnTrackerState {
  return {
    ...state,
    combatants: state.combatants.map((c) =>
      c.id === id ? { ...c, isPlayer: !c.isPlayer, groupId: undefined } : c
    ),
    // The player count changed, so the group turn order changed shape.
    activeGroupIndex: 0,
    activePlayerId: undefined,
  };
}

export function toggleActed(state: TurnTrackerState, id: string): TurnTrackerState {
  return {
    ...state,
    combatants: state.combatants.map((c) => (c.id === id ? { ...c, hasActed: !c.hasActed } : c)),
  };
}

export function removeCombatant(state: TurnTrackerState, id: string): TurnTrackerState {
  const removed = state.combatants.find((c) => c.id === id);
  const combatants = state.combatants.filter((c) => c.id !== id);
  return {
    ...state,
    combatants,
    activeIndex: Math.min(state.activeIndex, Math.max(combatants.length - 1, 0)),
    activeGroupIndex: removed?.isPlayer ? 0 : state.activeGroupIndex,
    activePlayerId: removed?.isPlayer ? undefined : state.activePlayerId,
  };
}

export function resetRound(state: TurnTrackerState): TurnTrackerState {
  return { ...state, round: 1, combatants: clearActedFlags(state.combatants) };
}

/** Clears out everything but the players, ready for the next encounter. */
export function endCombat(state: TurnTrackerState): TurnTrackerState {
  return {
    ...state,
    combatants: clearActedFlags(state.combatants.filter((c) => c.isPlayer)),
    activeIndex: 0,
    activeGroupIndex: 0,
    activePlayerId: undefined,
    round: 1,
  };
}
