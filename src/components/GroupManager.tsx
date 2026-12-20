import { useState } from "react";
import { addMonsterGroup, removeMonsterGroup } from "../logic/groups";
import { MonsterGroup } from "../types";
import { UpdateState } from "../useTurnTrackerState";

/** Group-mode chips for each monster group, plus the box for adding a new one. */
export function GroupManager({
  monsterGroups,
  update,
}: {
  monsterGroups: MonsterGroup[];
  update: UpdateState;
}) {
  const [newGroupName, setNewGroupName] = useState("");

  function submitNewGroup() {
    const name = newGroupName.trim();
    if (!name) return;
    update((s) => addMonsterGroup(s, name));
    setNewGroupName("");
  }

  return (
    <div className="group-manager">
      {monsterGroups.map((g) => (
        <span
          key={g.id}
          className="group-chip"
          style={{ borderColor: g.color, color: g.color }}
        >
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
  );
}
