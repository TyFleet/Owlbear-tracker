import { describe, expect, it } from "vitest";
import {
  addCombatants,
  endCombat,
  removeCombatant,
  togglePlayer,
  setMaxHP,
  healMonster,
  damageMonster,
} from "./actions";
import { makeCombatant, makePlayer, makeState } from "./testFixtures";

describe("addCombatants", () => {
  it("appends new combatants", () => {
    const state = makeState({
      combatants: [makeCombatant({ id: "goblin", itemId: "token-goblin" })],
    });

    const added = addCombatants(state, [
      makeCombatant({ id: "orc", itemId: "token-orc" }),
      makeCombatant({ id: "slime", itemId: "token-slime" }),
    ]);

    expect(added.combatants.map((c) => c.id)).toEqual([
      "goblin",
      "orc",
      "slime",
    ]);
  });

  it("skips combatants whose token is already in the tracker", () => {
    const state = makeState({
      combatants: [makeCombatant({ id: "goblin", itemId: "token-goblin" })],
    });

    const added = addCombatants(state, [
      makeCombatant({ id: "orc", itemId: "token-orc" }),
      makeCombatant({ id: "slime", itemId: "token-slime" }),
      makeCombatant({ id: "goblin-copy", itemId: "token-goblin" }),
    ]);

    expect(added.combatants.map((c) => c.id)).toEqual([
      "goblin",
      "orc",
      "slime",
    ]);
  });
});

describe("removeCombatant", () => {
  it("keeps activeIndex in range after removing the last combatant", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin" }),
        makeCombatant({ id: "orc" }),
        makeCombatant({ id: "slime" }),
      ],
      activeIndex: 2,
    });

    const removed = removeCombatant(state, "slime");

    expect(removed.combatants.map((c) => c.id)).toEqual(["goblin", "orc"]);
    expect(removed.activeIndex).toBe(1);
  });

  it("resets the group turn and activePlayerId when a player is removed", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew"), makePlayer("PlayerTwo")],
      activeGroupIndex: 1,
      activePlayerId: "PlayerTwo",
    });

    const next = removeCombatant(state, "PlayerNew");

    expect(next.activeGroupIndex).toBe(0);
    expect(next.activePlayerId).toBeUndefined();
  });

  it("leaves the group turn alone when a non-player is removed", () => {
    const state = makeState({
      combatants: [makePlayer("PlayerNew"), makeCombatant({ id: "goblin" })],
      activeGroupIndex: 1,
      activePlayerId: "PlayerNew",
    });

    const next = removeCombatant(state, "goblin");

    expect(next.activeGroupIndex).toBe(1);
    expect(next.activePlayerId).toBe("PlayerNew");
  });
});

describe("togglePlayer", () => {
  it("clears groupId when a combatant becomes a player", () => {
    const state = makeState({
      combatants: [makeCombatant({ id: "goblin", groupId: "red" })],
    });

    const toggled = togglePlayer(state, "goblin");

    expect(toggled.combatants[0].isPlayer).toBe(true);
    expect(toggled.combatants[0].groupId).toBeUndefined();
  });

  it("clears HP when a monster becomes a player", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "playerToBe", hp: { current: 5, max: 10 } }),
      ],
    });

    const transformMonster = togglePlayer(state, "playerToBe");

    expect(transformMonster.combatants[0].hp).toBeUndefined();
  });
});

describe("endCombat", () => {
  it("keeps only players, with hasActed cleared and the round back at the start", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hasActed: true }),
        makePlayer("PlayerNew", { hasActed: true }),
        makePlayer("PlayerTwo", { hasActed: true }),
      ],
      round: 4,
    });

    const end = endCombat(state);

    expect(end.combatants.map((c) => c.id)).toEqual(["PlayerNew", "PlayerTwo"]);
    expect(end.combatants.every((c) => !c.hasActed)).toBe(true);
    expect(end.round).toBe(1);
  });
});

describe("setMaxHP", () => {
  it("gives a monster with no HP full health at the new max", () => {
    const state = makeState({
      combatants: [makeCombatant({ id: "goblin" }), makePlayer("PlayerNew")],
    });

    const setMax = setMaxHP(state, "goblin", 10);

    expect(setMax.combatants[0].hp).toEqual({ current: 10, max: 10 });
    expect(setMax.combatants[1].hp).toBeUndefined();
  });

  it("resets current HP to full when max changes on a damaged monster", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hp: { current: 5, max: 20 } }),
        makePlayer("PlayerNew"),
      ],
    });

    const setMax = setMaxHP(state, "goblin", 25);

    expect(setMax.combatants[0].hp).toEqual({ current: 25, max: 25 });
    expect(setMax.combatants[1].hp).toBeUndefined();
  });

  it.each([-2, 0, 2.2])("ignores an invalid amount of %s", (amount) => {
    const state = makeState({
      combatants: [makeCombatant({ id: "goblin" })],
    });

    expect(setMaxHP(state, "goblin", amount)).toBe(state);
  });
});

describe("healMonster", () => {
  it("heals (adds) HP to a single monster's HP pool", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hp: { current: 5, max: 10 } }),
        makeCombatant({ id: "goblinTwo", hp: { current: 5, max: 10 } }),
      ],
    });

    const healing = healMonster(state, "goblin", 5);

    expect(healing.combatants[0].hp).toEqual({ current: 10, max: 10 });
    expect(healing.combatants[1].hp).toEqual({ current: 5, max: 10 });
  });

  it("does nothing to a monster with no HP set", () => {
    const state = makeState({
      combatants: [makeCombatant({ id: "goblin" })],
    });

    const healing = healMonster(state, "goblin", 5);

    expect(healing.combatants[0].hp).toBeUndefined();
  });

  it("allows healing past max to represent temporary HP", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hp: { current: 5, max: 10 } }),
      ],
    });

    const healing = healMonster(state, "goblin", 10);

    expect(healing.combatants[0].hp).toEqual({ current: 15, max: 10 });
  });

  it("can be applied to dead monsters to revive them", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hp: { current: 0, max: 10 } }),
      ],
    });

    const healing = healMonster(state, "goblin", 10);

    expect(healing.combatants[0].hp).toEqual({ current: 10, max: 10 });
  });

  it.each([-2, 0, 2.2])("ignores an invalid amount of %s", (amount) => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hp: { current: 5, max: 10 } }),
      ],
    });

    expect(healMonster(state, "goblin", amount)).toBe(state);
  });
});

describe("damageMonster", () => {
  it("damages (subtracts) HP from a single monster's HP pool", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hp: { current: 9, max: 10 } }),
        makeCombatant({ id: "goblinTwo", hp: { current: 9, max: 10 } }),
      ],
    });

    const damaging = damageMonster(state, "goblin", 5);

    expect(damaging.combatants[0].hp).toEqual({ current: 4, max: 10 });
    expect(damaging.combatants[1].hp).toEqual({ current: 9, max: 10 });
  });

  it("does nothing to a monster with no HP set", () => {
    const state = makeState({
      combatants: [makeCombatant({ id: "goblin" })],
    });

    const damaging = damageMonster(state, "goblin", 5);

    expect(damaging.combatants[0].hp).toBeUndefined();
  });

  it("does not take monster HP below 0", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hp: { current: 9, max: 10 } }),
      ],
    });

    const damaging = damageMonster(state, "goblin", 10);

    expect(damaging.combatants[0].hp).toEqual({ current: 0, max: 10 });
  });

  it.each([-2, 0, 2.2])("ignores an invalid amount of %s", (amount) => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hp: { current: 5, max: 10 } }),
      ],
    });

    expect(damageMonster(state, "goblin", amount)).toBe(state);
  });
});
