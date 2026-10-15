import { Combatant, MonsterGroup } from "../types";
import { UpdateState } from "../useTurnTrackerState";
import { assignGroup } from "../logic/groups";
import { CombatantRow } from "./CombatantRow";

/**
 * One block in the group view: the Players section, a monster group, or
 * Unassigned. Pass monsterGroups to show a group dropdown on each
 * non-player row, and onSelectPlayer to make rows clickable.
 */
export function GroupSection({
  label,
  color,
  combatants,
  active,
  activeCombatantId,
  isGM,
  update,
  monsterGroups,
  onSelectPlayer,
  pickHint,
}: {
  label: string;
  color: string;
  combatants: Combatant[];
  active: boolean;
  activeCombatantId?: string;
  isGM: boolean;
  update: UpdateState;
  monsterGroups?: MonsterGroup[];
  onSelectPlayer?: (id: string) => void;
  pickHint?: boolean;
}) {
  return (
    <div className={`group-section${active ? " active" : ""}`} style={{ borderColor: active ? color : undefined }}>
      <div className="group-section-label" style={{ color }}>
        <span className="group-dot" style={{ background: color }} />
        {label}
        {active && <span className="active-pill" style={{ background: color }}>Now</span>}
        {pickHint && <span className="pick-hint">click a player</span>}
      </div>
      {combatants.length === 0 ? (
        <p className="group-empty">None yet</p>
      ) : (
        <ul className="combatant-list">
          {combatants.map((c) => (
            <CombatantRow
              key={c.id}
              combatant={c}
              isGM={isGM}
              update={update}
              active={c.id === activeCombatantId}
              onSelect={onSelectPlayer ? () => onSelectPlayer(c.id) : undefined}
            >
              {isGM && monsterGroups && !c.isPlayer && (
                <select
                  className="group-select"
                  value={c.groupId ?? ""}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => update((s) => assignGroup(s, c.id, e.target.value || undefined))}
                >
                  <option value="">Unassigned</option>
                  {monsterGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              )}
            </CombatantRow>
          ))}
        </ul>
      )}
    </div>
  );
}
