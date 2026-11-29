import { describe, expect, it } from "vitest";
import { buildTurnOrder } from "./groupTurns";
import { makeGroup } from "./testFixtures";

describe("buildTurnOrder", () => {
  // Example test to copy from. The cases below are suggestions — fill
  // them in (or replace them with your own) and delete the .todo.
  it("interleaves players and groups, players first by default", () => {
    const groups = [makeGroup("red"), makeGroup("blue")];

    expect(buildTurnOrder(2, groups)).toEqual([
      { type: "player" },
      { type: "group", id: "red" },
      { type: "player" },
      { type: "group", id: "blue" },
    ]);
  });

  it.todo("puts leftover players back-to-back when there are more players than groups");
  it.todo("puts leftover groups back-to-back when there are more groups than players");
  it.todo("starts with a group when monstersFirst is true");
  it.todo("returns an empty order when there are no players and no groups");
});

describe("nextGroupTurn", () => {
  it.todo("moves to the next slot without changing the round");
  it.todo("wraps to the first slot and increments the round at the end of the order");
  it.todo("clears hasActed on every combatant when the round wraps");
  it.todo("clears activePlayerId when the turn advances");
  it.todo("returns the state unchanged when there are no slots");
});

describe("previousGroupTurn", () => {
  it.todo("wraps to the last slot and decrements the round when at the first slot");
  it.todo("never takes the round below 1");
});

describe("jumpToGroup", () => {
  it.todo("sets activeGroupIndex to that group's slot");
  it.todo("works when monstersFirst changes where the group's slot is");
  it.todo("returns the state unchanged for an unknown group id");
});

describe("toggleMonstersFirst", () => {
  it.todo("flips monstersFirst and resets the turn to the first slot");
  it.todo("leaves the round number alone");
});
