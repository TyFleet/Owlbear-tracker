import { useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import { TurnTrackerState } from "../types";
import { UpdateState } from "../useTurnTrackerState";
import { addCombatants, endCombat, resetRound } from "../logic/actions";
import { combatantFromItem } from "../obr/tokens";
import { addMonsterGroup, removeMonsterGroup } from "../logic/groups";
import { toggleMonstersFirst } from "../logic/groupTurns";
import { canChangeTurn, nextTurn, previousTurn, toggleGroupInitiative } from "../logic/turns";

/** The GM-only control panel at the top of the popover. */
export function GMControls({ state, update }: { state: TurnTrackerState; update: UpdateState }) {
  const [newGroupName, setNewGroupName] = useState("");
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
      OBR.notification.show("Selected tokens are already in the tracker", "INFO");
      return;
    }
    const newCombatants = newItems.map(combatantFromItem);
    update((s) => addCombatants(s, newCombatants));
  }

  function submitNewGroup() {
    const name = newGroupName.trim();
    if (!name) return;
    update((s) => addMonsterGroup(s, name));
    setNewGroupName("");
  }

  return (
    <div className="controls">
      <label className="toggle-row">
        <input type="checkbox" checked={state.groupInitiativeEnabled} onChange={() => update(toggleGroupInitiative)} />
        Group initiative
      </label>

      {state.groupInitiativeEnabled && (
        <label className="toggle-row">
          <input type="checkbox" checked={state.monstersFirst} onChange={() => update(toggleMonstersFirst)} />
          Monsters go first
        </label>
      )}

      {state.groupInitiativeEnabled && (
        <div className="group-manager">
          {state.monsterGroups.map((g) => (
            <span key={g.id} className="group-chip" style={{ borderColor: g.color, color: g.color }}>
              {g.name}
              <button
                className="group-chip-remove"
                onClick={() => update((s) => removeMonsterGroup(s, g.id))}
                aria-label={`Remove group ${g.name}`}
              >
                ✕
              </button>
            </span>
          ))}
          <div className="group-add-row">
            <input
              type="text"
              placeholder="New group name (e.g. Red)"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitNewGroup();
              }}
            />
            <button onClick={submitNewGroup}>Add group</button>
          </div>
        </div>
      )}

      <button onClick={addSelectedTokens}>Add selected tokens</button>
      <div className="turn-buttons">
        <button onClick={() => update(previousTurn)} disabled={!turnsEnabled}>
          ◀ Previous Round
        </button>
        <button onClick={() => update(nextTurn)} disabled={!turnsEnabled}>
          Next Round ▶
        </button>
      </div>
      <div className="turn-buttons">
        <button onClick={() => update(resetRound)}>Reset round</button>
        <button className="end-combat-btn" onClick={() => update(endCombat)} disabled={state.combatants.length === 0}>
          End Combat
        </button>
      </div>
    </div>
  );
}
