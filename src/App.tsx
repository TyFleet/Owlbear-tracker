import { useEffect, useState } from "react";
import OBR, { Item } from "@owlbear-rodeo/sdk";
import { useTurnTrackerState } from "./useTurnTrackerState";
import { Combatant, GROUP_COLOR_PALETTE, MonsterGroup } from "./types";
import { buildTurnOrder } from "./turnOrder";
import "./style.css";

type Section = {
  key: string;
  label: string;
  color: string;
  combatants: Combatant[];
  active: boolean;
  activeCombatantId?: string; // only set for the Players section — highlights the GM-picked player
  selectable?: boolean; // only true for the Players section
};

export default function App() {
  const { state, updateState, ready } = useTurnTrackerState();
  const [isGM, setIsGM] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    OBR.onReady(async () => {
      const theme = await OBR.theme.getTheme();
      document.body.dataset.theme = theme.mode.toLowerCase();
      unsubscribe = OBR.theme.onChange((theme) => {
        document.body.dataset.theme = theme.mode.toLowerCase();
      });
    });
    return () => unsubscribe?.();
  }, []);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    OBR.onReady(async () => {
      const role = await OBR.player.getRole();
      setIsGM(role === "GM");
      unsubscribe = OBR.player.onChange((player) => {
        setIsGM(player.role === "GM");
      });
    });
    return () => unsubscribe?.();
  }, []);

  const sorted = [...state.combatants].sort((a, b) => b.initiative - a.initiative);
  const activeCombatant = sorted[state.activeIndex];

  const players = state.combatants.filter((c) => c.isPlayer);
  const npcs = state.combatants.filter((c) => !c.isPlayer);

  const turnOrder = buildTurnOrder(players.length, state.monsterGroups);
  const activeSlot = turnOrder.length > 0 ? turnOrder[state.activeGroupIndex % turnOrder.length] : undefined;

  const activeTurnName =
    activeSlot?.type === "player"
      ? state.combatants.find((c) => c.id === state.activePlayerId)?.name
      : activeSlot?.type === "group"
        ? state.monsterGroups.find((g) => g.id === activeSlot.id)?.name
        : undefined;

  const allSections: Section[] = [
    {
      key: "players",
      label: "Players",
      color: "#7c3aed",
      combatants: players,
      active: activeSlot?.type === "player",
      activeCombatantId: activeSlot?.type === "player" ? state.activePlayerId : undefined,
      selectable: true,
    },
    ...state.monsterGroups.map((g) => ({
      key: g.id,
      label: g.name,
      color: g.color,
      combatants: npcs.filter((c) => c.groupId === g.id),
      active: activeSlot?.type === "group" && activeSlot.id === g.id,
    })),
  ];
  const unassigned = npcs.filter((c) => !c.groupId);
  const orderedSections = [
    ...allSections.filter((s) => s.active),
    ...allSections.filter((s) => !s.active),
  ];

  async function addSelectedTokens() {
    const selection = await OBR.player.getSelection();
    if (!selection || selection.length === 0) {
      OBR.notification.show("Select one or more tokens first", "WARNING");
      return;
    }
    const items: Item[] = await OBR.scene.items.getItems(selection);

    updateState((prev) => {
      const existingItemIds = new Set(prev.combatants.map((c) => c.itemId));
      const newCombatants: Combatant[] = items
        .filter((item) => !existingItemIds.has(item.id))
        .map((item) => ({
          id: crypto.randomUUID(),
          itemId: item.id,
          name: item.name,
          initiative: 0,
          isPlayer: false,
          hasActed: false,
          conditions: [],
        }));

      if (newCombatants.length === 0) {
        OBR.notification.show("Selected tokens are already in the tracker", "INFO");
      }

      return {
        ...prev,
        combatants: [...prev.combatants, ...newCombatants],
      };
    });
  }

  function setInitiative(id: string, initiative: number) {
    updateState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => (c.id === id ? { ...c, initiative } : c)),
    }));
  }

  function togglePlayer(id: string) {
    updateState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) =>
        c.id === id ? { ...c, isPlayer: !c.isPlayer, groupId: undefined } : c
      ),
      activeGroupIndex: 0,
      activePlayerId: undefined,
    }));
  }

  function selectActivePlayer(id: string) {
    updateState((prev) => ({ ...prev, activePlayerId: id }));
  }

  function toggleActed(id: string) {
    updateState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => (c.id === id ? { ...c, hasActed: !c.hasActed } : c)),
    }));
  }

  function clearActedFlags(combatants: Combatant[]): Combatant[] {
    return combatants.map((c) => ({ ...c, hasActed: false }));
  }

  function removeCombatant(id: string) {
    updateState((prev) => {
      const removed = prev.combatants.find((c) => c.id === id);
      const combatants = prev.combatants.filter((c) => c.id !== id);
      return {
        ...prev,
        combatants,
        activeIndex: Math.min(prev.activeIndex, Math.max(combatants.length - 1, 0)),
        activeGroupIndex: removed?.isPlayer ? 0 : prev.activeGroupIndex,
        activePlayerId: removed?.isPlayer ? undefined : prev.activePlayerId,
      };
    });
  }

  function assignGroup(combatantId: string, groupId: string | undefined) {
    updateState((prev) => ({
      ...prev,
      combatants: prev.combatants.map((c) => (c.id === combatantId ? { ...c, groupId } : c)),
    }));
  }

  function addMonsterGroup() {
    const name = newGroupName.trim();
    if (!name) return;
    updateState((prev) => {
      const color = GROUP_COLOR_PALETTE[prev.monsterGroups.length % GROUP_COLOR_PALETTE.length];
      const group: MonsterGroup = { id: crypto.randomUUID(), name, color };
      return {
        ...prev,
        monsterGroups: [...prev.monsterGroups, group],
        activeGroupIndex: 0,
        activePlayerId: undefined,
      };
    });
    setNewGroupName("");
  }

  function removeMonsterGroup(id: string) {
    updateState((prev) => ({
      ...prev,
      monsterGroups: prev.monsterGroups.filter((g) => g.id !== id),
      combatants: prev.combatants.map((c) => (c.groupId === id ? { ...c, groupId: undefined } : c)),
      activeGroupIndex: 0,
      activePlayerId: undefined,
    }));
  }

  function toggleGroupInitiative() {
    updateState((prev) => ({
      ...prev,
      groupInitiativeEnabled: !prev.groupInitiativeEnabled,
      activeIndex: 0,
      activeGroupIndex: 0,
      activePlayerId: undefined,
      combatants: clearActedFlags(prev.combatants),
    }));
  }

  function nextTurn() {
    updateState((prev) => {
      if (prev.groupInitiativeEnabled) {
        const playerCount = prev.combatants.filter((c) => c.isPlayer).length;
        const order = buildTurnOrder(playerCount, prev.monsterGroups);
        if (order.length === 0) return prev;
        const nextIndex = (prev.activeGroupIndex + 1) % order.length;
        const wrapped = nextIndex === 0; // completed a full lap = round done
        return {
          ...prev,
          activeGroupIndex: nextIndex,
          activePlayerId: undefined, // GM picks fresh for the new slot
          round: wrapped ? prev.round + 1 : prev.round,
          combatants: wrapped ? clearActedFlags(prev.combatants) : prev.combatants,
        };
      }

      const count = prev.combatants.length;
      if (count === 0) return prev;
      const nextIndex = prev.activeIndex + 1;
      const wrapped = nextIndex >= count;
      return {
        ...prev,
        activeIndex: wrapped ? 0 : nextIndex,
        round: wrapped ? prev.round + 1 : prev.round,
        combatants: wrapped ? clearActedFlags(prev.combatants) : prev.combatants,
      };
    });
  }

  function previousTurn() {
    updateState((prev) => {
      if (prev.groupInitiativeEnabled) {
        const playerCount = prev.combatants.filter((c) => c.isPlayer).length;
        const order = buildTurnOrder(playerCount, prev.monsterGroups);
        if (order.length === 0) return prev;
        const wrapped = prev.activeGroupIndex === 0;
        const prevIndex = (prev.activeGroupIndex - 1 + order.length) % order.length;
        return {
          ...prev,
          activeGroupIndex: prevIndex,
          activePlayerId: undefined,
          round: wrapped ? Math.max(0, prev.round - 1) : prev.round,
        };
      }

      const count = prev.combatants.length;
      if (count === 0) return prev;
      const prevIndex = prev.activeIndex - 1;
      const wrapped = prevIndex < 0;
      return {
        ...prev,
        activeIndex: wrapped ? count - 1 : prevIndex,
        round: wrapped ? Math.max(1, prev.round - 1) : prev.round,
      };
    });
  }

  function resetRound() {
    updateState((prev) => ({ ...prev, round: 0, combatants: clearActedFlags(prev.combatants) }));
  }

  function endCombat() {
    updateState((prev) => ({
      ...prev,
      combatants: clearActedFlags(prev.combatants.filter((c) => c.isPlayer)),
      activeIndex: 0,
      activeGroupIndex: 0,
      activePlayerId: undefined,
      round: 0,
    }));
  }

  if (!ready) {
    return <div className="panel">Loading…</div>;
  }

  return (
    <div className="panel">
      <header className="header">
        <h1>Turn Tracker</h1>
        <span className="round-badge">Round {state.round}</span>
      </header>

      {isGM && (
        <div className="controls">
          <label className="toggle-row">
            <input type="checkbox" checked={state.groupInitiativeEnabled} onChange={toggleGroupInitiative} />
            Group initiative
          </label>

          {state.groupInitiativeEnabled && (
            <div className="group-manager">
              {state.monsterGroups.map((g) => (
                <span key={g.id} className="group-chip" style={{ borderColor: g.color, color: g.color }}>
                  {g.name}
                  <button className="group-chip-remove" onClick={() => removeMonsterGroup(g.id)} aria-label={`Remove group ${g.name}`}>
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
                    if (e.key === "Enter") addMonsterGroup();
                  }}
                />
                <button onClick={addMonsterGroup}>Add group</button>
              </div>
            </div>
          )}

          <button onClick={addSelectedTokens}>Add selected tokens</button>
          <div className="turn-buttons">
            <button onClick={previousTurn} disabled={state.groupInitiativeEnabled ? turnOrder.length === 0 : sorted.length === 0}>
              ◀ Prev
            </button>
            <button onClick={nextTurn} disabled={state.groupInitiativeEnabled ? turnOrder.length === 0 : sorted.length === 0}>
              Next ▶
            </button>
          </div>
          <div className="turn-buttons">
            <button onClick={resetRound}>Reset round</button>
            <button className="end-combat-btn" onClick={endCombat} disabled={state.combatants.length === 0}>
              End Combat
            </button>
          </div>
        </div>
      )}

      {state.combatants.length === 0 ? (
        <p className="empty-state">
          {isGM ? "Select tokens on the map and add them to start." : "Waiting for the GM to start combat."}
        </p>
      ) : state.groupInitiativeEnabled ? (
        <div className="group-view">
          {orderedSections.map((s) => (
            <GroupSection
              key={s.key}
              label={s.label}
              color={s.color}
              combatants={s.combatants}
              active={s.active}
              activeCombatantId={s.activeCombatantId}
              isGM={isGM}
              onTogglePlayer={togglePlayer}
              onToggleActed={toggleActed}
              onRemove={removeCombatant}
              monsterGroups={s.key !== "players" ? state.monsterGroups : undefined}
              onAssignGroup={s.key !== "players" ? assignGroup : undefined}
              onSelectPlayer={s.selectable && isGM ? selectActivePlayer : undefined}
              pickHint={s.active && s.selectable && !s.activeCombatantId}
            />
          ))}
          {unassigned.length > 0 && (
            <GroupSection
              label="Unassigned"
              color="#888"
              combatants={unassigned}
              active={false}
              isGM={isGM}
              onTogglePlayer={togglePlayer}
              onToggleActed={toggleActed}
              onRemove={removeCombatant}
              monsterGroups={state.monsterGroups}
              onAssignGroup={assignGroup}
            />
          )}
        </div>
      ) : (
        <ul className="combatant-list">
          {sorted.map((c, index) => (
            <li key={c.id} className={index === state.activeIndex ? "active" : ""}>
              {isGM ? (
                <button
                  className={`player-toggle${c.isPlayer ? " is-player" : ""}`}
                  onClick={() => togglePlayer(c.id)}
                  title={c.isPlayer ? "Player token — click to unmark" : "Mark as player token"}
                  aria-label={c.isPlayer ? `Unmark ${c.name} as player` : `Mark ${c.name} as player`}
                >
                  ★
                </button>
              ) : (
                c.isPlayer && <span className="player-toggle is-player" title="Player token">★</span>
              )}
              <span className={`name${c.hasActed ? " acted" : ""}`}>{c.name}</span>
              {isGM ? (
                <input
                  type="number"
                  className="initiative-input"
                  value={c.initiative}
                  onChange={(e) => setInitiative(c.id, Number(e.target.value))}
                />
              ) : (
                <span className="initiative-value">{c.initiative}</span>
              )}
              {isGM && (
                <button
                  className={`acted-toggle${c.hasActed ? " is-acted" : ""}`}
                  onClick={() => toggleActed(c.id)}
                  title={c.hasActed ? "Mark as not yet acted" : "Mark as acted"}
                  aria-label={c.hasActed ? `Mark ${c.name} as not yet acted` : `Mark ${c.name} as acted`}
                >
                  ✓
                </button>
              )}
              {isGM && (
                <button className="remove-btn" onClick={() => removeCombatant(c.id)} aria-label={`Remove ${c.name}`}>
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {state.groupInitiativeEnabled
        ? activeTurnName && <div className="active-banner">{activeTurnName}'s turn</div>
        : activeCombatant && <div className="active-banner">{activeCombatant.name}'s turn</div>}
    </div>
  );
}

function GroupSection({
  label,
  color,
  combatants,
  active,
  activeCombatantId,
  isGM,
  onTogglePlayer,
  onToggleActed,
  onRemove,
  monsterGroups,
  onAssignGroup,
  onSelectPlayer,
  pickHint,
}: {
  label: string;
  color: string;
  combatants: Combatant[];
  active: boolean;
  activeCombatantId?: string;
  isGM: boolean;
  onTogglePlayer: (id: string) => void;
  onToggleActed: (id: string) => void;
  onRemove: (id: string) => void;
  monsterGroups?: MonsterGroup[];
  onAssignGroup?: (combatantId: string, groupId: string | undefined) => void;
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
            <li
              key={c.id}
              className={`${c.id === activeCombatantId ? "active" : ""}${onSelectPlayer ? " selectable" : ""}`}
              onClick={onSelectPlayer ? () => onSelectPlayer(c.id) : undefined}
            >
              {isGM && (
                <button
                  className={`player-toggle${c.isPlayer ? " is-player" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePlayer(c.id);
                  }}
                  title={c.isPlayer ? "Player token — click to unmark" : "Mark as player token"}
                  aria-label={c.isPlayer ? `Unmark ${c.name} as player` : `Mark ${c.name} as player`}
                >
                  ★
                </button>
              )}
              <span className={`name${c.hasActed ? " acted" : ""}`}>{c.name}</span>
              {isGM && monsterGroups && onAssignGroup && !c.isPlayer && (
                <select
                  className="group-select"
                  value={c.groupId ?? ""}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => onAssignGroup(c.id, e.target.value || undefined)}
                >
                  <option value="">Unassigned</option>
                  {monsterGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              )}
              {isGM && (
                <button
                  className={`acted-toggle${c.hasActed ? " is-acted" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleActed(c.id);
                  }}
                  title={c.hasActed ? "Mark as not yet acted" : "Mark as acted"}
                  aria-label={c.hasActed ? `Mark ${c.name} as not yet acted` : `Mark ${c.name} as acted`}
                >
                  ✓
                </button>
              )}
              {isGM && (
                <button
                  className="remove-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(c.id);
                  }}
                  aria-label={`Remove ${c.name}`}
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
