import { Combatant, TurnTrackerState } from "../types";
import { clearActedFlags } from "./actions";

// Turn order for individual-initiative mode. The active turn is
// state.activeIndex, an index into the combatants sorted by initiative.

export function sortByInitiative(combatants: Combatant[]): Combatant[] {
  return [...combatants].sort((a, b) => b.initiative - a.initiative);
}

export function getActiveCombatant(state: TurnTrackerState): Combatant | undefined {
  return sortByInitiative(state.combatants)[state.activeIndex];
}

export function nextIndividualTurn(state: TurnTrackerState): TurnTrackerState {
  const count = state.combatants.length;
  if (count === 0) return state;
  const nextIndex = state.activeIndex + 1;
  const wrapped = nextIndex >= count;
  return {
    ...state,
    activeIndex: wrapped ? 0 : nextIndex,
    round: wrapped ? state.round + 1 : state.round,
    combatants: wrapped ? clearActedFlags(state.combatants) : state.combatants,
  };
}

export function previousIndividualTurn(state: TurnTrackerState): TurnTrackerState {
  const count = state.combatants.length;
  if (count === 0) return state;
  const prevIndex = state.activeIndex - 1;
  const wrapped = prevIndex < 0;
  if (wrapped && state.round <= 1) return state; // already at the very first turn of the fight
  return {
    ...state,
    activeIndex: wrapped ? count - 1 : prevIndex,
    round: wrapped ? state.round - 1 : state.round,
  };
}
