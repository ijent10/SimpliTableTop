export type Ability = "STR" | "DEX" | "CON" | "INT" | "WIS" | "CHA";
export type Combatant = {
  id: string;
  name: string;
  kind: "hero" | "enemy";
  initiative: number;
  hp: number;
  maxHp: number;
  ac: number;
  conditions: string[];
};
export type Encounter = {
  combatants: Combatant[];
  activeId: string | null;
  round: number;
  started: boolean;
};
export type Note = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
};
export type Item = {
  id: string;
  name: string;
  quantity: number;
  detail: string;
};
export type Spell = {
  id: string;
  name: string;
  level: number;
  school: string;
  range: string;
  description: string;
};
export type Character = {
  name: string;
  ancestry: string;
  className: string;
  level: number;
  hp: number;
  maxHp: number;
  tempHp: number;
  ac: number;
  speed: number;
  proficiency: number;
  hitDice: number;
  maxHitDice: number;
  inspiration: boolean;
  abilities: Record<Ability, number>;
  slots: number;
  maxSlots: number;
  gold: number;
  conditions: string[];
  inventory: Item[];
  notes: Note[];
};
export type Campaign = {
  name: string;
  chapter: string;
  session: number;
  recap: string;
  notes: Note[];
  encounter: Encounter;
};
export const abilities: Ability[] = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
export const conditions = [
  "Blinded",
  "Charmed",
  "Deafened",
  "Frightened",
  "Grappled",
  "Incapacitated",
  "Invisible",
  "Paralyzed",
  "Petrified",
  "Poisoned",
  "Prone",
  "Restrained",
  "Stunned",
  "Unconscious",
];
export const modifier = (score: number) => Math.floor((score - 10) / 2);
export const signed = (value: number) =>
  value >= 0 ? `+${value}` : String(value);
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
export function changeHp<T extends { hp: number; maxHp: number }>(
  target: T,
  delta: number,
): T {
  return { ...target, hp: clamp(target.hp + delta, 0, target.maxHp) };
}
export function damageCharacter(
  character: Character,
  amount: number,
): Character {
  const damage = Math.max(0, amount);
  const absorbed = Math.min(character.tempHp, damage);
  return {
    ...character,
    tempHp: character.tempHp - absorbed,
    hp: Math.max(0, character.hp - damage + absorbed),
  };
}
export const toggleCondition = (current: string[], condition: string) =>
  current.includes(condition)
    ? current.filter((c) => c !== condition)
    : [...current, condition];
export function orderCombatants(combatants: Combatant[]) {
  return [...combatants].sort(
    (a, b) => b.initiative - a.initiative || a.name.localeCompare(b.name),
  );
}
export function startEncounter(encounter: Encounter): Encounter {
  const combatants = orderCombatants(encounter.combatants);
  return combatants.length
    ? {
        ...encounter,
        combatants,
        activeId: combatants[0].id,
        round: 1,
        started: true,
      }
    : { ...encounter, activeId: null, round: 0, started: false };
}
export function advanceTurn(encounter: Encounter): Encounter {
  if (!encounter.started) return startEncounter(encounter);
  if (!encounter.combatants.length)
    return { ...encounter, started: false, activeId: null, round: 0 };
  const index = encounter.combatants.findIndex(
    (c) => c.id === encounter.activeId,
  );
  const next = (index + 1) % encounter.combatants.length;
  return {
    ...encounter,
    activeId: encounter.combatants[next].id,
    round: encounter.round + (next === 0 && index >= 0 ? 1 : 0),
  };
}
export function removeCombatant(encounter: Encounter, id: string): Encounter {
  const next = encounter.activeId === id ? advanceTurn(encounter) : encounter;
  const combatants = next.combatants.filter((c) => c.id !== id);
  return combatants.length
    ? { ...next, combatants }
    : { combatants: [], activeId: null, round: 0, started: false };
}
export type DiceResult = {
  notation: string;
  rolls: number[];
  modifier: number;
  total: number;
};
export function rollDice(
  count: number,
  sides: number,
  bonus = 0,
  random: () => number = Math.random,
): DiceResult {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 100 ||
    !Number.isInteger(sides) ||
    sides < 2 ||
    sides > 1000 ||
    !Number.isInteger(bonus)
  )
    throw new Error(
      "Invalid dice. Use 1–100 dice, 2–1000 sides, and a whole-number modifier.",
    );
  const rolls = Array.from(
    { length: count },
    () => Math.floor(clamp(random(), 0, 0.999999999999) * sides) + 1,
  );
  return {
    notation: `${count}d${sides}${bonus ? signed(bonus) : ""}`,
    rolls,
    modifier: bonus,
    total: rolls.reduce((sum, roll) => sum + roll, bonus),
  };
}
export function castSpell(character: Character, level: number): Character {
  if (level === 0) return character;
  if (level !== 1 || character.slots < 1)
    throw new Error("No available spell slots.");
  return { ...character, slots: character.slots - 1 };
}
export function longRest(character: Character): Character {
  return {
    ...character,
    hp: character.maxHp,
    tempHp: 0,
    slots: character.maxSlots,
    hitDice: Math.min(
      character.maxHitDice,
      character.hitDice + Math.max(1, Math.floor(character.maxHitDice / 2)),
    ),
  };
}
export function shortRest(character: Character, roll: number): Character {
  if (character.hitDice < 1) throw new Error("No hit dice remaining.");
  return {
    ...changeHp(
      character,
      Math.max(0, roll + modifier(character.abilities.CON)),
    ),
    hitDice: character.hitDice - 1,
  };
}
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
export function newNote(title: string, body: string): Note {
  return {
    id: newId(),
    title: title.trim() || "Untitled note",
    body: body.trim(),
    createdAt: new Date().toISOString(),
  };
}
