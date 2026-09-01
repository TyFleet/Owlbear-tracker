import { MonsterGroup } from "./types";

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
 */
export function buildTurnOrder(playerCount: number, monsterGroups: MonsterGroup[]): TurnSlot[] {
  const slots: TurnSlot[] = [];
  const maxLen = Math.max(playerCount, monsterGroups.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < playerCount) slots.push({ type: "player" });
    if (i < monsterGroups.length) slots.push({ type: "group", id: monsterGroups[i].id });
  }
  return slots;
}