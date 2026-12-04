export type MonsterGroup = {
  id: string;
  name: string;
  color: string;
};

export type Combatant = {
  id: string; // internal id for this combatant entry, independent of the token
  itemId?: string; // links back to the OBR scene item (token), if added from selection
  name: string;
  initiative: number; // only meaningful when groupInitiativeEnabled is false
  isPlayer: boolean; // manually tagged by the GM
  groupId?: string; // monster sub-group membership — only meaningful when !isPlayer
  hasActed: boolean; // marked by the GM once this combatant has taken their turn this round — clears automatically at the start of the next round
  hp?: {
    current: number;
    max: number;
  };
  conditions: string[];
};

export type TurnTrackerState = {
  combatants: Combatant[];
  activeIndex: number; // used when groupInitiativeEnabled is false
  // Index into the array built by buildTurnOrder() — used when
  // groupInitiativeEnabled is true. See logic/groupTurns.ts.
  activeGroupIndex: number;
  // Which player is currently spotlighted for a player-type slot — chosen
  // live by the GM (see App.tsx), not auto-assigned by list order. Cleared
  // whenever the turn advances, so the GM re-picks fresh each player slot.
  activePlayerId?: string;
  round: number;
  groupInitiativeEnabled: boolean;
  // Group mode only: when true, each round starts with a monster group
  // instead of a player. See buildTurnOrder().
  monstersFirst: boolean;
  monsterGroups: MonsterGroup[];
};

export const EMPTY_STATE: TurnTrackerState = {
  combatants: [],
  activeIndex: 0,
  activeGroupIndex: 0,
  round: 1,
  groupInitiativeEnabled: false,
  monstersFirst: false,
  monsterGroups: [],
};

// Cycled through as monster groups are added, so each gets a distinct
// color without the GM having to pick one manually.
export const GROUP_COLOR_PALETTE = [
  "#dc4c4c", // red
  "#4c8bdc", // blue
  "#4cdc7a", // green
  "#dc9a4c", // orange
  "#a24cdc", // purple
  "#4cdcd0", // teal
];

// Namespaced key so this doesn't collide with other extensions' scene metadata.
export const METADATA_KEY = "com.example.turn-tracker/state";