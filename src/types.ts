export type Combatant = {
  id: string; // internal id for this combatant entry, independent of the token
  itemId?: string; // links back to the OBR scene item (token), if added from selection
  name: string;
  initiative: number;
  hp?: {
    current: number;
    max: number;
  };
  conditions: string[];
};

export type TurnTrackerState = {
  combatants: Combatant[];
  activeIndex: number;
  round: number;
};

export const EMPTY_STATE: TurnTrackerState = {
  combatants: [],
  activeIndex: 0,
  round: 1,
};

// Namespaced key so this doesn't collide with other extensions' scene metadata.
export const METADATA_KEY = "com.example.turn-tracker/state";
