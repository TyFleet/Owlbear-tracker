import { describe, it } from "vitest";

describe("sortByInitiative", () => {
  it.todo("orders combatants highest initiative first");
  it.todo("does not mutate the array it was given");
});

describe("nextIndividualTurn", () => {
  it.todo("moves to the next combatant without changing the round");
  it.todo("wraps to the first combatant and increments the round");
  it.todo("clears hasActed on every combatant when the round wraps");
  it.todo("returns the state unchanged when there are no combatants");
});

describe("previousIndividualTurn", () => {
  it.todo("wraps to the last combatant and decrements the round");
  it.todo("never takes the round below 1");
});
