import { TurnTrackerState } from "../types";
import { clearActedFlags } from "./actions";
import { getActiveGroupTurnName, getTurnOrder, nextGroupTurn, previousGroupTurn } from "./groupTurns";
import { getActiveCombatant, nextIndividualTurn, previousIndividualTurn } from "./individualTurns";

// The single place that branches on initiative mode for turn handling.
// Components call these and never need to know which mode is active.

export function nextTurn(state: TurnTrackerState): TurnTrackerState {
  return state.groupInitiativeEnabled ? nextGroupTurn(state) : nextIndividualTurn(state);
}

export function previousTurn(state: TurnTrackerState): TurnTrackerState {
  return state.groupInitiativeEnabled ? previousGroupTurn(state) : previousIndividualTurn(state);
}

export function canChangeTurn(state: TurnTrackerState): boolean {
  return state.groupInitiativeEnabled ? getTurnOrder(state).length > 0 : state.combatants.length > 0;
}

export function getActiveTurnName(state: TurnTrackerState): string | undefined {
  return state.groupInitiativeEnabled ? getActiveGroupTurnName(state) : getActiveCombatant(state)?.name;
}

export function toggleGroupInitiative(state: TurnTrackerState): TurnTrackerState {
  return {
    ...state,
    groupInitiativeEnabled: !state.groupInitiativeEnabled,
    activeIndex: 0,
    activeGroupIndex: 0,
    activePlayerId: undefined,
    combatants: clearActedFlags(state.combatants),
  };
}
