import { Combatant, EMPTY_STATE, MonsterGroup, TurnTrackerState } from "../types";

// Builders for test data. Each takes overrides for just the fields a
// test cares about, so tests stay short and say what they're checking.
// Ids are readable strings rather than UUIDs so failures are easy to read.

export function makeCombatant(overrides: Partial<Combatant> & { id: string }): Combatant {
  return {
    name: overrides.id,
    initiative: 0,
    isPlayer: false,
    hasActed: false,
    conditions: [],
    ...overrides,
  };
}

export function makePlayer(id: string, overrides: Partial<Combatant> = {}): Combatant {
  return makeCombatant({ id, isPlayer: true, ...overrides });
}

export function makeGroup(id: string, overrides: Partial<MonsterGroup> = {}): MonsterGroup {
  return { id, name: id, color: "#000000", ...overrides };
}

export function makeState(overrides: Partial<TurnTrackerState> = {}): TurnTrackerState {
  return { ...EMPTY_STATE, ...overrides };
}
