import OBR from "@owlbear-rodeo/sdk";
import { TurnTrackerState } from "../types";
import { UpdateState } from "../useTurnTrackerState";
import { addCombatants, endCombat, resetRound } from "../logic/actions";
import { combatantFromItem } from "../obr/tokens";
import { toggleMonstersFirst } from "../logic/groupTurns";
import {
  canChangeTurn,
  nextTurn,
  previousTurn,
  toggleGroupInitiative,
} from "../logic/turns";
import { GroupManager } from "./GroupManager";

/** The GM-only control panel at the top of the popover. */
export function GMControls({
  state,
  update,
}: {
  state: TurnTrackerState;
  update: UpdateState;
}) {
  const turnsEnabled = canChangeTurn(state);

  // Talks to Owlbear before touching state, so the updater passed to
  // update() stays pure.
  async function addSelectedTokens() {
    const selection = await OBR.player.getSelection();
    if (!selection || selection.length === 0) {
      OBR.notification.show("Select one or more tokens first", "WARNING");
      return;
    }
    const items = await OBR.scene.items.getItems(selection);
    const existingItemIds = new Set(state.combatants.map((c) => c.itemId));
    const newItems = items.filter((item) => !existingItemIds.has(item.id));
    if (newItems.length === 0) {
      OBR.notification.show(
        "Selected tokens are already in the tracker",
        "INFO",
      );
      return;
    }
    const newCombatants = newItems.map(combatantFromItem);
    update((s) => addCombatants(s, newCombatants));
  }

  return (
    <div className="controls">
      <label className="toggle-row">
        <input
          type="checkbox"
          checked={state.groupInitiativeEnabled}
          onChange={() => update(toggleGroupInitiative)}
        />
        Group initiative
      </label>

      {state.groupInitiativeEnabled && (
        <>
          <label className="toggle-row">
            <input
              type="checkbox"
              checked={state.monstersFirst}
              onChange={() => update(toggleMonstersFirst)}
            />
            Monsters go first
          </label>

          <GroupManager monsterGroups={state.monsterGroups} update={update} />
        </>
      )}

      <button onClick={addSelectedTokens}>Add selected tokens</button>
      <div className="turn-buttons">
        <button onClick={() => update(previousTurn)} disabled={!turnsEnabled}>
          ◀ Previous Turn
        </button>
        <button onClick={() => update(nextTurn)} disabled={!turnsEnabled}>
          Next Turn ▶
        </button>
      </div>
      <div className="turn-buttons">
        <button onClick={() => update(resetRound)}>Reset round</button>
        <button
          className="end-combat-btn"
          onClick={() => update(endCombat)}
          disabled={state.combatants.length === 0}
        >
          End Combat
        </button>
      </div>
    </div>
  );
}
