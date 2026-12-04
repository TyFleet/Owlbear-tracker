import { describe, expect, it } from "vitest";
import { buildTurnOrder, jumpToGroup, nextGroupTurn, previousGroupTurn, toggleMonstersFirst } from "./groupTurns";
import { makeCombatant, makeGroup, makePlayer, makeState } from "./testFixtures";

describe("buildTurnOrder", () => {
  it("interleaves players and groups, players first by default", () => {
    const groups = [makeGroup("red"), makeGroup("blue")];

    expect(buildTurnOrder(2, groups)).toEqual([
      { type: "player" },
      { type: "group", id: "red" },
      { type: "player" },
      { type: "group", id: "blue" },
    ]);
  });

  it("puts leftover players back-to-back when there are more players than groups", () => {
    const groups = [makeGroup("red")];

    expect(buildTurnOrder(3, groups)).toEqual([
      { type: "player" },
      { type: "group", id: "red" },
      { type: "player" },
      { type: "player" },
    ]);
  });

  it("puts leftover groups back-to-back when there are more groups than players", () => {
    const groups = [makeGroup("red"), makeGroup("blue"), makeGroup("green")];

    expect(buildTurnOrder(1, groups)).toEqual([
      { type: "player" },
      { type: "group", id: "red" },
      { type: "group", id: "blue" },
      { type: "group", id: "green" },
    ]);
  });

  it("starts with a group when monstersFirst is true", () => {
    const groups = [makeGroup("red")];

    expect(buildTurnOrder(3, groups, true)).toEqual([
      { type: "group", id: "red" },
      { type: "player" },
      { type: "player" },
      { type: "player" },
    ]);
  });

  it("returns an empty order when there are no players and no groups", () => {
    expect(buildTurnOrder(0, [])).toHaveLength(0);
  });
});

describe("nextGroupTurn", () => {
  it("moves to the next slot without changing the round", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew")],
      monsterGroups: [makeGroup("red")],
      activeGroupIndex: 0,
      round: 3,
    });

    const next = nextGroupTurn(state);

    expect(next.activeGroupIndex).toBe(1);
    expect(next.round).toBe(3);
  });

  it("wraps to the first slot and increments the round at the end of the order", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew")],
      monsterGroups: [makeGroup("red")],
      activeGroupIndex: 1,
      round: 3,
    });

    const next = nextGroupTurn(state);

    expect(next.activeGroupIndex).toBe(0);
    expect(next.round).toBe(4);
  });

  it("clears hasActed on every combatant when the round wraps", () => {
    const state = makeState({
      combatants: [
        makePlayer("PlayerNew", { hasActed: true }),
        makePlayer("PlayerTwo", { hasActed: true }),
        makeCombatant({ id: "goblin", groupId: "red", hasActed: true }),
      ],
      monsterGroups: [makeGroup("red")],
      activeGroupIndex: 2,
    });

    const next = nextGroupTurn(state);

    expect(next.combatants.every((c) => !c.hasActed)).toBe(true);
  });

  it("clears activePlayerId when the turn advances", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew")],
      monsterGroups: [makeGroup("red")],
      activePlayerId: "PlayerNew",
    });

    const next = nextGroupTurn(state);

    expect(next.activePlayerId).toBeUndefined();
  });

  it("returns the state unchanged when there are no slots", () => {
    const state = makeState();

    const next = nextGroupTurn(state);

    expect(next).toBe(state);
  });
});

describe("previousGroupTurn", () => {
  it("wraps to the last slot and decrements the round when at the first slot", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew")],
      monsterGroups: [makeGroup("red")],
      activeGroupIndex: 0,
      round: 3,
    });

    const previous = previousGroupTurn(state);

    expect(previous.activeGroupIndex).toBe(1);
    expect(previous.round).toBe(2);
  });

  it("does nothing at the very first turn of the fight", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew")],
      monsterGroups: [makeGroup("red")],
      activeGroupIndex: 0,
      round: 1,
    });

    const previous = previousGroupTurn(state);

    expect(previous.activeGroupIndex).toBe(0);
    expect(previous.round).toBe(1);
  });
});

describe("jumpToGroup", () => {
  it("sets activeGroupIndex to that group's slot", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew"), makePlayer("PlayerTwo")],
      monsterGroups: [makeGroup("red"), makeGroup("blue")],
    });

    const newGroup = jumpToGroup(state, "blue");

    expect(newGroup.activeGroupIndex).toBe(3);
  });

  it("works when monstersFirst changes where the group's slot is", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew"), makePlayer("PlayerTwo")],
      monsterGroups: [makeGroup("red"), makeGroup("blue")],
      monstersFirst: true,
    });

    const newGroup = jumpToGroup(state, "blue");

    expect(newGroup.activeGroupIndex).toBe(2);
  });

  it("returns the state unchanged for an unknown group id", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew"), makePlayer("PlayerTwo")],
      monsterGroups: [makeGroup("red"), makeGroup("blue")],
    });

    const newGroup = jumpToGroup(state, "apple");

    expect(newGroup).toBe(state);
  });
});

describe("toggleMonstersFirst", () => {
  it("flips monstersFirst and resets the turn to the first slot", () => {
    const state = makeState({
      activeGroupIndex: 1,
      monstersFirst: false,
    });

    const toggled = toggleMonstersFirst(state);

    expect(toggled.monstersFirst).toBe(true);
    expect(toggled.activeGroupIndex).toBe(0);
  });

  it("leaves the round number alone", () => {
    const state = makeState({ round: 2 });

    const toggled = toggleMonstersFirst(state);

    expect(toggled.round).toBe(2);
  });
});
