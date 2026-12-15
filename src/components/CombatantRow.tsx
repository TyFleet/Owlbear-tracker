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
  const className = [active && "active", onSelect && "selectable"]
    .filter(Boolean)
    .join(" ");

  const playerText = c.isPlayer
    ? {
        title: "Player token — click to unmark",
        label: `Unmark ${c.name} as player`,
      }
    : { title: "Mark as player token", label: `Mark ${c.name} as player` };
  const actedText = c.hasActed
    ? {
        title: "Mark as not yet acted",
        label: `Mark ${c.name} as not yet acted`,
      }
    : { title: "Mark as acted", label: `Mark ${c.name} as acted` };

  return (
    <li className={className} onClick={onSelect}>
      {isGM ? (
        <RowButton
          className={`player-toggle${c.isPlayer ? " is-player" : ""}`}
          title={playerText.title}
          label={playerText.label}
          onClick={() => update((s) => togglePlayer(s, c.id))}
        >
          ★
        </RowButton>
      ) : (
        c.isPlayer && (
          <span className="player-toggle is-player" title="Player token">
            ★
          </span>
        )
      )}
      <span className={`name${c.hasActed ? " acted" : ""}`}>{c.name}</span>
      {children}
      {isGM && (
        <>
          <RowButton
            className={`acted-toggle${c.hasActed ? " is-acted" : ""}`}
            title={actedText.title}
            label={actedText.label}
            onClick={() => update((s) => toggleActed(s, c.id))}
          >
            ✓
          </RowButton>
          <RowButton
            className="remove-btn"
            title={`Remove ${c.name}`}
            label={`Remove ${c.name}`}
            onClick={() => update((s) => removeCombatant(s, c.id))}
          >
            ✕
          </RowButton>
        </>
      )}
    </li>
  );
}

function RowButton({
  className,
  title,
  label,
  onClick,
  children,
}: {
  className: string;
  title?: string;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      className={className}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={title}
      aria-label={label}
    >
      {children}
    </button>
  );
}
