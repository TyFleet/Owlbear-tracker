import { ReactNode } from "react";
import { Combatant } from "../types";
import { UpdateState } from "../useTurnTrackerState";
import { removeCombatant, toggleActed, togglePlayer } from "../logic/actions";

/**
 * One combatant in a list, shared by both views. The view-specific
 * control (initiative input or group dropdown) is passed as children
 * and sits between the name and the GM buttons.
 */
export function CombatantRow({
  combatant: c,
  isGM,
  update,
  active = false,
  onSelect,
  children,
}: {
  combatant: Combatant;
  isGM: boolean;
  update: UpdateState;
  active?: boolean;
  onSelect?: () => void; // makes the whole row clickable
  children?: ReactNode;
}) {
  const className = [active && "active", onSelect && "selectable"].filter(Boolean).join(" ");

  return (
    <li className={className} onClick={onSelect}>
      {isGM ? (
        <button
          className={`player-toggle${c.isPlayer ? " is-player" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            update((s) => togglePlayer(s, c.id));
          }}
          title={c.isPlayer ? "Player token — click to unmark" : "Mark as player token"}
          aria-label={c.isPlayer ? `Unmark ${c.name} as player` : `Mark ${c.name} as player`}
        >
          ★
        </button>
      ) : (
        c.isPlayer && <span className="player-toggle is-player" title="Player token">★</span>
      )}
      <span className={`name${c.hasActed ? " acted" : ""}`}>{c.name}</span>
      {children}
      {isGM && (
        <button
          className={`acted-toggle${c.hasActed ? " is-acted" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            update((s) => toggleActed(s, c.id));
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
            update((s) => removeCombatant(s, c.id));
          }}
          aria-label={`Remove ${c.name}`}
        >
          ✕
        </button>
      )}
    </li>
  );
}
