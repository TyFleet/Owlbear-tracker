import { Combatant, TurnTrackerState } from "../types";

// Actions shared by both initiative modes. Every function here is pure:
// it takes the current state and returns the next one, so components
// call them as `update((s) => toggleActed(s, id))`.

export function clearActedFlags(combatants: Combatant[]): Combatant[] {
  return combatants.map((c) => ({ ...c, hasActed: false }));
}

/** Appends combatants, skipping any whose token is already in the tracker. */
export function addCombatants(
  state: TurnTrackerState,
  combatants: Combatant[],
): TurnTrackerState {
  const existingItemIds = new Set(state.combatants.map((c) => c.itemId));
  return {
    ...state,
    combatants: [
      ...state.combatants,
      ...combatants.filter((c) => !existingItemIds.has(c.itemId)),
    ],
  };
}

export function setInitiative(
  state: TurnTrackerState,
  id: string,
  initiative: number,
): TurnTrackerState {
  return {
    ...state,
    combatants: state.combatants.map((c) =>
      c.id === id ? { ...c, initiative } : c,
    ),
  };
}

export function togglePlayer(
  state: TurnTrackerState,
  id: string,
): TurnTrackerState {
  return {
    ...state,
    combatants: state.combatants.map((c) =>
      c.id === id
        ? { ...c, isPlayer: !c.isPlayer, groupId: undefined, hp: undefined }
        : c,
    ),
    // The player count changed, so the group turn order changed shape.
    activeGroupIndex: 0,
    activePlayerId: undefined,
  };
}

export function toggleActed(
  state: TurnTrackerState,
  id: string,
): TurnTrackerState {
  return {
    ...state,
    combatants: state.combatants.map((c) =>
      c.id === id ? { ...c, hasActed: !c.hasActed } : c,
    ),
  };
}

export function removeCombatant(
  state: TurnTrackerState,
  id: string,
): TurnTrackerState {
  const removed = state.combatants.find((c) => c.id === id);
  const combatants = state.combatants.filter((c) => c.id !== id);
  return {
    ...state,
    combatants,
    activeIndex: Math.min(
      state.activeIndex,
      Math.max(combatants.length - 1, 0),
    ),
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

// Set monster HP with checks on invalid input
export function setMaxHP(
  state: TurnTrackerState,
  id: string,
  newMax: number,
): TurnTrackerState {
  if (!Number.isInteger(newMax) || newMax <= 0) {
    return state;
  }
  return {
    ...state,
    combatants: state.combatants.map((c) =>
      c.id === id ? { ...c, hp: { current: newMax, max: newMax } } : c,
    ),
  };
}

// Heal monster HP with checks on invalid input
export function healMonster(
  state: TurnTrackerState,
  id: string,
  incomingHealing: number,
): TurnTrackerState {
  if (!Number.isInteger(incomingHealing) || incomingHealing <= 0) {
    return state;
  }

  return {
    ...state,
    combatants: state.combatants.map((c) => {
      if (c.id !== id) return c;
      if (!c.hp) return c;
      return {
        ...c,
        hp: { current: c.hp.current + incomingHealing, max: c.hp.max },
      };
    }),
  };
}

// Damage monster HP with checks on invalid input
export function damageMonster(
  state: TurnTrackerState,
  id: string,
  incomingDamage: number,
): TurnTrackerState {
  if (!Number.isInteger(incomingDamage) || incomingDamage <= 0) {
    return state;
  }

  return {
    ...state,
    combatants: state.combatants.map((c) => {
      if (c.id !== id) return c;
      if (!c.hp) return c;
      return {
        ...c,
        hp: {
          current: Math.max(c.hp.current - incomingDamage, 0),
          max: c.hp.max,
        },
      };
    }),
  };
}
