import { GROUP_COLOR_PALETTE, MonsterGroup, TurnTrackerState } from "../types";

// Managing monster groups (group-initiative mode only).

export function addMonsterGroup(state: TurnTrackerState, name: string): TurnTrackerState {
  const color = GROUP_COLOR_PALETTE[state.monsterGroups.length % GROUP_COLOR_PALETTE.length];
  const group: MonsterGroup = { id: crypto.randomUUID(), name, color };
  return {
    ...state,
    monsterGroups: [...state.monsterGroups, group],
    activeGroupIndex: 0,
    activePlayerId: undefined,
  };
}

export function removeMonsterGroup(state: TurnTrackerState, id: string): TurnTrackerState {
  return {
    ...state,
    monsterGroups: state.monsterGroups.filter((g) => g.id !== id),
    combatants: state.combatants.map((c) => (c.groupId === id ? { ...c, groupId: undefined } : c)),
    activeGroupIndex: 0,
    activePlayerId: undefined,
  };
}

export function assignGroup(state: TurnTrackerState, combatantId: string, groupId: string | undefined): TurnTrackerState {
  return {
    ...state,
    combatants: state.combatants.map((c) => (c.id === combatantId ? { ...c, groupId } : c)),
  };
}
