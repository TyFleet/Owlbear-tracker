import { TurnTrackerState } from "../types";
import { UpdateState } from "../useTurnTrackerState";
import {
  getActiveSlot,
  jumpToGroup,
  selectActivePlayer,
} from "../logic/groupTurns";
import { GroupSection } from "./GroupSection";

const PLAYERS_COLOR = "#7c3aed";
const UNASSIGNED_COLOR = "#888";

/**
 * Group-initiative mode: a Players section plus one section per monster
 * group, with whichever section is taking its turn moved to the top.
 */
export function GroupView({
  state,
  isGM,
  update,
}: {
  state: TurnTrackerState;
  isGM: boolean;
  update: UpdateState;
}) {
  const activeSlot = getActiveSlot(state);
  const players = state.combatants.filter((c) => c.isPlayer);
  const npcs = state.combatants.filter((c) => !c.isPlayer);
  const unassigned = npcs.filter((c) => !c.groupId);

  const playersActive = activeSlot?.type === "player";
  const playersSection = (
    <GroupSection
      key="players"
      label="Players"
      color={PLAYERS_COLOR}
      combatants={players}
      active={playersActive}
      activeCombatantId={playersActive ? state.activePlayerId : undefined}
      isGM={isGM}
      update={update}
      onSelectPlayer={
        isGM ? (id) => update((s) => selectActivePlayer(s, id)) : undefined
      }
      pickHint={playersActive && !state.activePlayerId}
    />
  );

  const groupSections = state.monsterGroups.map((g) => {
    const active = activeSlot?.type === "group" && activeSlot.id === g.id;
    return {
      active,
      element: (
        <GroupSection
          key={g.id}
          label={g.name}
          color={g.color}
          combatants={npcs.filter((c) => c.groupId === g.id)}
          active={active}
          isGM={isGM}
          update={update}
          monsterGroups={state.monsterGroups}
          onActivate={
            isGM && !active
              ? () => update((s) => jumpToGroup(s, g.id))
              : undefined
          }
        />
      ),
    };
  });

  // Tag each section with whether it's active, so the active one can be moved to the top.
  const sections = [
    { active: playersActive, element: playersSection },
    ...groupSections,
  ];
  const ordered = [
    ...sections.filter((s) => s.active),
    ...sections.filter((s) => !s.active),
  ];

  return (
    <div className="group-view">
      {ordered.map((s) => s.element)}
      {unassigned.length > 0 && (
        <GroupSection
          label="Unassigned"
          color={UNASSIGNED_COLOR}
          combatants={unassigned}
          active={false}
          isGM={isGM}
          update={update}
          monsterGroups={state.monsterGroups}
        />
      )}
    </div>
  );
}
