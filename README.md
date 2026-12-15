# SimpliTableTop

Two independent React Native / Expo apps for D&D: **SimpliMaster** for the DM and **Fable & Folio** for the player, built from an empty workspace. No prior app designs or implementations were used.

## Run

Use Node 22 LTS or newer and npm 10+.

```sh
npm install
npm run simplimaster
```

In another terminal:

```sh
npm run player
```

The DM Metro server uses port 8081; the player server uses 8082. Scan each server’s QR code with a compatible Expo Go version, or press `i` / `a` for an installed iOS simulator / Android emulator. For browser development:

```sh
npm run simplimaster:web
npm run player:web
```

## Included

- **DM:** editable campaign and recap, session counter, party roster, encounter creation, initiative sorting and turns, HP and condition management, personal notes, dice tray.
- **Player:** editable level 3 ranger starter character, ability checks, longbow attack and damage rolls, HP and temporary HP, conditions, inspiration, short and long rests, known spells and spell slots, equipment quantities, gold, journal, dice tray.
- Shared typed game logic, accessible controls, responsive layouts, and versioned AsyncStorage persistence.
- Example 2014-style D&D mechanics. Spell casting and using inventory track resources; effects are resolved at the table. Zero-HP creatures remain in initiative for death saves or other table decisions. Initiative rolls are unmodified d20 rolls, with manual overrides. New combatants added mid-combat join the end; restart combat to sort again.

## Workspace

```text
apps/dm             Separate DM app and Expo configuration
apps/player         Separate player app and Expo configuration
packages/shared     UI, game rules, demo data, local persistence, tests
```

## Verify

```sh
npm run check
npm run export --workspace @tabletop/dm
npm run export --workspace @tabletop/player
```

## Current scope

This is a local, offline starter. The apps do **not** sync with each other. There is no backend, account system, multiplayer connection, full character creator, leveling, complete rules database, or automated spell resolution. Demo records persist separately on each device/browser origin. The player supports a level 3 ranger with level 1 spell slots; edit the name, ancestry, HP, AC, and ability scores in the app. The DM’s party records are independent of the player character.

Next steps: shared campaign backend, joining a table, character creation, richer encounter tools, and the new Figma visual design. Figma work is currently blocked by the connected account’s MCP usage limit.

## Verification notes

TypeScript and all 10 rule tests pass. Both apps export successfully for iOS, Android, and web. Browser smoke checks covered initiative advancement, HP damage/healing, spell-slot consumption, persistence after reload, and a 390 px phone layout. Native simulator/device execution has not been tested.

The current dependency audit reports three moderate advisories in Expo’s transitive fingerprint/minimatch tooling. There are no high or critical advisories. The suggested automatic fix downgrades Expo, so it has not been applied.
