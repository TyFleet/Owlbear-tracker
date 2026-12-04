import { describe, expect, it } from "vitest";
import { nextIndividualTurn, previousIndividualTurn, sortByInitiative } from "./individualTurns";
import { makeCombatant, makeState } from "./testFixtures";

describe("sortByInitiative", () => {
  it("orders combatants highest initiative first", () => {
    const combatants = [
      makeCombatant({ id: "goblin", initiative: 5 }),
      makeCombatant({ id: "PlayerNew", initiative: 18 }),
      makeCombatant({ id: "orc", initiative: 12 }),
    ];

    const sorted = sortByInitiative(combatants);

    expect(sorted.map((c) => c.id)).toEqual(["PlayerNew", "orc", "goblin"]);
  });

  it("does not mutate the array it was given", () => {
    const combatants = [
      makeCombatant({ id: "goblin", initiative: 5 }),
      makeCombatant({ id: "PlayerNew", initiative: 18 }),
      makeCombatant({ id: "orc", initiative: 12 }),
    ];

    sortByInitiative(combatants);

    expect(combatants.map((c) => c.id)).toEqual(["goblin", "PlayerNew", "orc"]);
  });
});

describe("nextIndividualTurn", () => {
  it("moves to the next combatant without changing the round", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin" }),
        makeCombatant({ id: "orc" }),
      ],
      activeIndex: 0,
      round: 3,
    });

    const next = nextIndividualTurn(state);

    expect(next.activeIndex).toBe(1);
    expect(next.round).toBe(3);
  });

  it("wraps to the first combatant and increments the round", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin" }),
        makeCombatant({ id: "orc" }),
        makeCombatant({ id: "slime" }),
      ],
      activeIndex: 2,
      round: 3,
    });

    const next = nextIndividualTurn(state);

    expect(next.activeIndex).toBe(0);
    expect(next.round).toBe(4);
  });

  it("clears hasActed on every combatant when the round wraps", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin", hasActed: true }),
        makeCombatant({ id: "orc", hasActed: true }),
        makeCombatant({ id: "slime", hasActed: true }),
      ],
      activeIndex: 2,
    });

    const next = nextIndividualTurn(state);

    expect(next.combatants.every((c) => !c.hasActed)).toBe(true);
  });

  it("returns the state unchanged when there are no combatants", () => {
    const state = makeState();

    const next = nextIndividualTurn(state);

    expect(next).toBe(state);
  });
});

describe("previousIndividualTurn", () => {
  it("wraps to the last combatant and decrements the round", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin" }),
        makeCombatant({ id: "orc" }),
        makeCombatant({ id: "slime" }),
      ],
      activeIndex: 0,
      round: 3,
    });

    const next = previousIndividualTurn(state);

    expect(next.activeIndex).toBe(2);
    expect(next.round).toBe(2);
  });

  it("does nothing at the very first turn of the fight", () => {
    const state = makeState({
      combatants: [
        makeCombatant({ id: "goblin" }),
        makeCombatant({ id: "orc" }),
        makeCombatant({ id: "slime" }),
      ],
      activeIndex: 0,
      round: 1,
    });

    const next = previousIndividualTurn(state);

    expect(next.activeIndex).toBe(0);
    expect(next.round).toBe(1);
  });
});
