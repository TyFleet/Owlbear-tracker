import { TurnTrackerState } from "../types";
import { UpdateState } from "../useTurnTrackerState";
import { setInitiative } from "../logic/actions";
import { sortByInitiative } from "../logic/individualTurns";
import { CombatantRow } from "./CombatantRow";

/** Individual-initiative mode: one list, highest initiative first. */
export function IndividualView({
  state,
  isGM,
  update,
}: {
  state: TurnTrackerState;
  isGM: boolean;
  update: UpdateState;
}) {
  return (
    <ul className="combatant-list">
      {sortByInitiative(state.combatants).map((c, index) => (
        <CombatantRow key={c.id} combatant={c} isGM={isGM} update={update} active={index === state.activeIndex}>
          {isGM ? (
            <input
              type="number"
              className="initiative-input"
              value={c.initiative}
              onChange={(e) => update((s) => setInitiative(s, c.id, Number(e.target.value)))}
            />
          ) : (
            <span className="initiative-value">{c.initiative}</span>
          )}
        </CombatantRow>
      ))}
    </ul>
  );
}
