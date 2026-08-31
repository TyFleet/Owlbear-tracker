import { useEffect, useState } from "react";
import OBR, { Item } from "@owlbear-rodeo/sdk";
import { useTurnTrackerState } from "./useTurnTrackerState";
import { Combatant } from "./types";
import "./style.css";

export default function App() {
  const { state, updateState, ready } = useTurnTrackerState();
  const [isGM, setIsGM] = useState(false);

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

  function removeCombatant(id: string) {
    updateState((prev) => {
      const combatants = prev.combatants.filter((c) => c.id !== id);
      return {
        ...prev,
        combatants,
        activeIndex: Math.min(prev.activeIndex, Math.max(combatants.length - 1, 0)),
      };
    });
  }

  function nextTurn() {
    updateState((prev) => {
      const count = prev.combatants.length;
      if (count === 0) return prev;
      const nextIndex = prev.activeIndex + 1;
      const wrapped = nextIndex >= count;
      return {
        ...prev,
        activeIndex: wrapped ? 0 : nextIndex,
        round: wrapped ? prev.round + 1 : prev.round,
      };
    });
  }

  function previousTurn() {
    updateState((prev) => {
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
          <button onClick={addSelectedTokens}>Add selected tokens</button>
          <div className="turn-buttons">
            <button onClick={previousTurn} disabled={sorted.length === 0}>
              ◀ Prev
            </button>
            <button onClick={nextTurn} disabled={sorted.length === 0}>
              Next ▶
            </button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <p className="empty-state">
          {isGM ? "Select tokens on the map and add them to start." : "Waiting for the GM to start combat."}
        </p>
      ) : (
        <ul className="combatant-list">
          {sorted.map((c, index) => (
            <li key={c.id} className={index === state.activeIndex ? "active" : ""}>
              <span className="name">{c.name}</span>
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
                <button className="remove-btn" onClick={() => removeCombatant(c.id)} aria-label={`Remove ${c.name}`}>
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {activeCombatant && <div className="active-banner">{activeCombatant.name}'s turn</div>}
    </div>
  );
}
