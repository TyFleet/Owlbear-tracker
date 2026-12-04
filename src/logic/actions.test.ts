import { describe, expect, it } from "vitest";
import { addCombatants, endCombat, removeCombatant, togglePlayer } from "./actions";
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

    expect(added.combatants.map((c) => c.id)).toEqual(["goblin", "orc", "slime"]);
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

    expect(added.combatants.map((c) => c.id)).toEqual(["goblin", "orc", "slime"]);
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
