import { MonsterGroup, TurnTrackerState } from "../types";
import { clearActedFlags } from "./actions";

// Turn order for group-initiative mode. The active turn is
// state.activeGroupIndex, an index into the slots from buildTurnOrder().

// Player slots no longer carry a fixed identity — the GM picks which
// player occupies a player slot live, rather than it being auto-assigned
// by list order. Only group slots have a fixed id, since a monster
// group's members always act together as that one group.
export type TurnSlot = { type: "player" } | { type: "group"; id: string };

/**
 * Builds one round's turn order shape for group-initiative mode:
 * one slot per player (identity chosen live by the GM) and one slot
 * per monster group, interleaved player/group/player/group... Once
 * one side runs out, the other side's remaining slots continue
 * back-to-back — e.g. 3 players and 1 monster group produces
 * [player, Group, player, player]; 1 player and 3 groups produces
 * [player, GroupA, GroupB, GroupC].
 *
 * With monstersFirst, each pair starts with the group instead, so the
 * round opens on a monster group: 3 players and 1 group produces
 * [Group, player, player, player].
 */
export function buildTurnOrder(playerCount: number, monsterGroups: MonsterGroup[], monstersFirst = false): TurnSlot[] {
  const slots: TurnSlot[] = [];
  const maxLen = Math.max(playerCount, monsterGroups.length);
  for (let i = 0; i < maxLen; i++) {
    const player: TurnSlot[] = i < playerCount ? [{ type: "player" }] : [];
    const group: TurnSlot[] = i < monsterGroups.length ? [{ type: "group", id: monsterGroups[i].id }] : [];
    slots.push(...(monstersFirst ? [...group, ...player] : [...player, ...group]));
  }
  return slots;
}

export function getTurnOrder(state: TurnTrackerState): TurnSlot[] {
  const playerCount = state.combatants.filter((c) => c.isPlayer).length;
  return buildTurnOrder(playerCount, state.monsterGroups, state.monstersFirst);
}

export function getActiveSlot(state: TurnTrackerState): TurnSlot | undefined {
  const order = getTurnOrder(state);
  return order.length > 0 ? order[state.activeGroupIndex % order.length] : undefined;
}

export function getActiveGroupTurnName(state: TurnTrackerState): string | undefined {
  const slot = getActiveSlot(state);
  if (slot?.type === "player") return state.combatants.find((c) => c.id === state.activePlayerId)?.name;
  if (slot?.type === "group") return state.monsterGroups.find((g) => g.id === slot.id)?.name;
  return undefined;
}

/**
 * Switches which side opens each round. The order changes shape, so the
 * turn goes back to the start of the round.
 */
export function toggleMonstersFirst(state: TurnTrackerState): TurnTrackerState {
  return { ...state, monstersFirst: !state.monstersFirst, activeGroupIndex: 0, activePlayerId: undefined };
}

/**
 * Makes a monster group's slot the current turn, for when the GM needs to
 * correct the order mid-round. The round number is left alone.
 */
export function jumpToGroup(state: TurnTrackerState, groupId: string): TurnTrackerState {
  const index = getTurnOrder(state).findIndex((slot) => slot.type === "group" && slot.id === groupId);
  if (index === -1) return state;
  return { ...state, activeGroupIndex: index, activePlayerId: undefined };
}

/** The GM spotlights which player is taking the current player slot. */
export function selectActivePlayer(state: TurnTrackerState, id: string): TurnTrackerState {
  return { ...state, activePlayerId: id };
}

export function nextGroupTurn(state: TurnTrackerState): TurnTrackerState {
  const order = getTurnOrder(state);
  if (order.length === 0) return state;
  const nextIndex = (state.activeGroupIndex + 1) % order.length;
  const wrapped = nextIndex === 0; // completed a full lap = round done
  return {
    ...state,
    activeGroupIndex: nextIndex,
    activePlayerId: undefined, // GM picks fresh for the new slot
    round: wrapped ? state.round + 1 : state.round,
    combatants: wrapped ? clearActedFlags(state.combatants) : state.combatants,
  };
}

export function previousGroupTurn(state: TurnTrackerState): TurnTrackerState {
  const order = getTurnOrder(state);
  if (order.length === 0) return state;
  const wrapped = state.activeGroupIndex === 0;
  if (wrapped && state.round <= 1) return state; // already at the very first turn of the fight
  const prevIndex = (state.activeGroupIndex - 1 + order.length) % order.length;
  return {
    ...state,
    activeGroupIndex: prevIndex,
    activePlayerId: undefined,
    round: wrapped ? state.round - 1 : state.round,
  };
}
