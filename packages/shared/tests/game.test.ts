import test from "node:test";
import assert from "node:assert/strict";
import {
  advanceTurn,
  castSpell,
  changeHp,
  damageCharacter,
  longRest,
  modifier,
  removeCombatant,
  rollDice,
  shortRest,
  startEncounter,
  toggleCondition,
  type Character,
  type Encounter,
} from "../src/game.ts";
const character: Character = {
  name: "Test",
  ancestry: "Elf",
  className: "Ranger",
  level: 3,
  hp: 9,
  maxHp: 28,
  tempHp: 5,
  ac: 15,
  speed: 30,
  proficiency: 2,
  hitDice: 0,
  maxHitDice: 3,
  inspiration: false,
  abilities: { STR: 12, DEX: 16, CON: 14, INT: 10, WIS: 15, CHA: 8 },
  slots: 0,
  maxSlots: 3,
  gold: 42,
  conditions: ["Poisoned"],
  inventory: [],
  notes: [],
};
const encounter: Encounter = {
  combatants: [
    {
      id: "a",
      name: "A",
      kind: "hero",
      initiative: 8,
      hp: 10,
      maxHp: 10,
      ac: 13,
      conditions: [],
    },
    {
      id: "b",
      name: "B",
      kind: "enemy",
      initiative: 16,
      hp: 0,
      maxHp: 12,
      ac: 12,
      conditions: [],
    },
  ],
  activeId: null,
  round: 0,
  started: false,
};
test("ability modifiers handle odd and below-average scores", () => {
  assert.equal(modifier(9), -1);
  assert.equal(modifier(15), 2);
  assert.equal(modifier(20), 5);
});
test("healing and damage stay within HP limits", () => {
  assert.equal(changeHp(character, 100).hp, 28);
  assert.equal(changeHp(character, -100).hp, 0);
  assert.equal(character.hp, 9);
});
test("temporary HP absorbs damage first and never goes negative", () => {
  const hit = damageCharacter(character, 8);
  assert.equal(hit.tempHp, 0);
  assert.equal(hit.hp, 6);
  assert.equal(damageCharacter(character, 2).tempHp, 3);
  assert.equal(damageCharacter(character, 100).hp, 0);
});
test("initiative is sorted without mutating original; rounds wrap", () => {
  const started = startEncounter(encounter);
  assert.equal(started.activeId, "b");
  assert.equal(encounter.combatants[0].id, "a");
  const next = advanceTurn(started);
  assert.equal(next.activeId, "a");
  assert.equal(next.round, 1);
  assert.equal(advanceTurn(next).round, 2);
});
test("removing active combatant advances and empty encounter stops", () => {
  const started = startEncounter(encounter);
  const removed = removeCombatant(started, "b");
  assert.equal(removed.activeId, "a");
  const empty = removeCombatant(removed, "a");
  assert.equal(empty.started, false);
  assert.equal(empty.activeId, null);
  assert.equal(startEncounter(empty).round, 0);
});
test("dice include both extremes and apply modifier", () => {
  assert.equal(rollDice(2, 20, -2, () => 0).total, 0);
  assert.equal(rollDice(2, 20, 3, () => 0.99999).total, 43);
  assert.throws(() => rollDice(0, 20));
  assert.throws(() => rollDice(1, 1));
  assert.throws(() => rollDice(101, 6));
});
test("casting spends slots, cantrips do not, empty slots reject", () => {
  assert.throws(() => castSpell(character, 1));
  assert.equal(castSpell({ ...character, slots: 2 }, 1).slots, 1);
  assert.equal(castSpell(character, 0).slots, 0);
});
test("long rest restores HP and slots but only half max hit dice", () => {
  const rested = longRest(character);
  assert.equal(rested.hp, 28);
  assert.equal(rested.slots, 3);
  assert.equal(rested.hitDice, 1);
  assert.equal(rested.tempHp, 0);
  assert.deepEqual(rested.conditions, ["Poisoned"]);
});
test("short rest spends hit die and adds Constitution modifier", () => {
  assert.throws(() => shortRest(character, 5));
  const rested = shortRest({ ...character, hitDice: 2 }, 5);
  assert.equal(rested.hp, 16);
  assert.equal(rested.hitDice, 1);
});
test("conditions toggle without duplicates", () => {
  assert.deepEqual(toggleCondition(["Prone"], "Prone"), []);
  assert.deepEqual(toggleCondition([], "Poisoned"), ["Poisoned"]);
});
