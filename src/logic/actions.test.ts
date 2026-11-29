import { describe, it } from "vitest";

describe("addCombatants", () => {
  it.todo("appends new combatants");
  it.todo("skips combatants whose token is already in the tracker");
});

describe("removeCombatant", () => {
  it.todo("keeps activeIndex in range after removing the last combatant");
  it.todo("resets the group turn and activePlayerId when a player is removed");
  it.todo("leaves the group turn alone when a non-player is removed");
});

describe("togglePlayer", () => {
  it.todo("clears groupId when a combatant becomes a player");
});

describe("endCombat", () => {
  it.todo("keeps only players, with hasActed cleared and the round back at the start");
});
