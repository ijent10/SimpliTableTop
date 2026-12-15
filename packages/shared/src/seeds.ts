import type { Campaign, Character, Spell } from "./game";
export const initialCampaign: Campaign = {
  name: "The Hollow Road",
  chapter: "The bell beneath Briarwood",
  session: 4,
  recap:
    "The party reached Briarwood at dusk. The old watchtower bell rang three times, though no one has lived there for years. Mara offered a reward for the missing courier.",
  notes: [
    {
      id: "dm-note-1",
      title: "Mara knows more",
      body: "The innkeeper saw the courier head toward the watchtower. She is hiding a silver key behind the bar.",
      createdAt: "2026-12-01T12:00:00Z",
    },
  ],
  encounter: {
    started: false,
    activeId: null,
    round: 0,
    combatants: [
      {
        id: "hero-1",
        name: "Rowan Ashford",
        kind: "hero",
        initiative: 17,
        hp: 24,
        maxHp: 28,
        ac: 15,
        conditions: [],
      },
      {
        id: "enemy-1",
        name: "Briar wolf",
        kind: "enemy",
        initiative: 14,
        hp: 11,
        maxHp: 11,
        ac: 13,
        conditions: [],
      },
      {
        id: "hero-2",
        name: "Lyra Vale",
        kind: "hero",
        initiative: 12,
        hp: 18,
        maxHp: 21,
        ac: 13,
        conditions: [],
      },
      {
        id: "hero-3",
        name: "Thorne Stone",
        kind: "hero",
        initiative: 9,
        hp: 31,
        maxHp: 31,
        ac: 18,
        conditions: [],
      },
    ],
  },
};
export const initialCharacter: Character = {
  name: "Rowan Ashford",
  ancestry: "Wood elf",
  className: "Ranger",
  level: 3,
  hp: 24,
  maxHp: 28,
  tempHp: 0,
  ac: 15,
  speed: 30,
  proficiency: 2,
  hitDice: 3,
  maxHitDice: 3,
  inspiration: false,
  abilities: { STR: 12, DEX: 16, CON: 14, INT: 10, WIS: 15, CHA: 8 },
  slots: 3,
  maxSlots: 3,
  gold: 42,
  conditions: [],
  inventory: [
    {
      id: "item-1",
      name: "Longbow",
      quantity: 1,
      detail: "1d8 piercing · 150/600 ft · two-handed",
    },
    {
      id: "item-2",
      name: "Shortsword",
      quantity: 2,
      detail: "1d6 piercing · finesse · light",
    },
    { id: "item-3", name: "Arrows", quantity: 20, detail: "Ammunition" },
    {
      id: "item-4",
      name: "Potion of healing",
      quantity: 2,
      detail: "Use to recover 2d4 + 2 HP",
    },
    {
      id: "item-5",
      name: "Explorer’s pack",
      quantity: 1,
      detail: "Bedroll, mess kit, tinderbox, torches, rations, waterskin, rope",
    },
  ],
  notes: [
    {
      id: "player-note-1",
      title: "A bell in the woods",
      body: "Find the courier. Ask Mara about the silver key. Stay off the road after dark.",
      createdAt: "2026-12-01T12:00:00Z",
    },
  ],
};
export const rangerSpells: Spell[] = [
  {
    id: "spell-1",
    name: "Hunter’s Mark",
    level: 1,
    school: "Divination",
    range: "90 ft · bonus action",
    description:
      "Mark one creature you can see. Your weapon attacks deal an extra 1d6 damage to the target. Concentration, up to 1 hour.",
  },
  {
    id: "spell-2",
    name: "Cure Wounds",
    level: 1,
    school: "Evocation",
    range: "Touch · action",
    description:
      "A creature you touch regains 1d8 + your spellcasting ability modifier hit points. This has no effect on undead or constructs.",
  },
  {
    id: "spell-3",
    name: "Goodberry",
    level: 1,
    school: "Transmutation",
    range: "Touch · action",
    description:
      "Create ten berries. A creature can use an action to eat one, restoring 1 hit point and providing a day’s nourishment. Berries last 24 hours.",
  },
];
