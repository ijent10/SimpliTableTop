import React, { useState } from "react";
import { Text, View } from "react-native";
import {
  Button,
  Card,
  Dialog,
  DiceTray,
  Field,
  Heading,
  Notes,
  Notice,
  Shell,
  Stat,
  abilities,
  castSpell,
  changeHp,
  clamp,
  colors,
  conditions,
  damageCharacter,
  initialCharacter,
  longRest,
  modifier,
  newId,
  rangerSpells,
  rollDice,
  shortRest,
  signed,
  toggleCondition,
  ui,
  useStoredState,
  type Ability,
  type Spell,
} from "@tabletop/shared";
const tabs = ["Hero", "Spells", "Pack", "Journal"];
export default function App() {
  const {
    value: hero,
    setValue,
    ready,
    error,
    dismissError,
  } = useStoredState("fable-folio:player:v1", initialCharacter);
  const [tab, setTab] = useState("Hero");
  const [message, setMessage] = useState<string | null>(null);
  const [hpOpen, setHpOpen] = useState(false);
  const [amount, setAmount] = useState("1");
  const [restOpen, setRestOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [heroName, setHeroName] = useState("");
  const [ancestry, setAncestry] = useState("");
  const [scores, setScores] = useState<Record<Ability, string>>({
    STR: "",
    DEX: "",
    CON: "",
    INT: "",
    WIS: "",
    CHA: "",
  });
  const [maxHp, setMaxHp] = useState("");
  const [armor, setArmor] = useState("");
  const [spell, setSpell] = useState<Spell | null>(null);
  const [search, setSearch] = useState("");
  const [itemOpen, setItemOpen] = useState(false);
  const [itemName, setItemName] = useState("");
  const [itemDetail, setItemDetail] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [goldOpen, setGoldOpen] = useState(false);
  const [goldChange, setGoldChange] = useState("1");
  const validAmount =
    /^\d+$/.test(amount) && Number(amount) >= 1 && Number(amount) <= 9999;
  const validItem =
    !!itemName.trim() &&
    /^\d+$/.test(quantity) &&
    Number(quantity) >= 1 &&
    Number(quantity) <= 999;
  const validGold =
    /^\d+$/.test(goldChange) &&
    Number(goldChange) >= 1 &&
    Number(goldChange) <= 999999;
  const validProfile =
    !!heroName.trim() &&
    /^\d+$/.test(maxHp) &&
    Number(maxHp) >= 1 &&
    Number(maxHp) <= 9999 &&
    /^\d+$/.test(armor) &&
    Number(armor) >= 1 &&
    Number(armor) <= 40 &&
    abilities.every(
      (a) =>
        /^\d+$/.test(scores[a]) &&
        Number(scores[a]) >= 1 &&
        Number(scores[a]) <= 30,
    );
  function abilityRoll(ability: Ability) {
    const result = rollDice(1, 20, modifier(hero.abilities[ability]));
    setMessage(
      `${ability} check: ${result.total} (d20: ${result.rolls[0]}, modifier: ${signed(result.modifier)}).`,
    );
  }
  function openProfile() {
    setHeroName(hero.name);
    setAncestry(hero.ancestry);
    setMaxHp(String(hero.maxHp));
    setArmor(String(hero.ac));
    setScores(
      Object.fromEntries(
        abilities.map((a) => [a, String(hero.abilities[a])]),
      ) as Record<Ability, string>,
    );
    setProfileOpen(true);
  }
  return (
    <>
      <Shell
        role="PLAYER"
        tabs={tabs}
        active={tab}
        onTab={setTab}
        ready={ready}
      >
        {error && <Notice text={error} onDismiss={dismissError} />}
        {message && (
          <Notice text={message} onDismiss={() => setMessage(null)} />
        )}
        {tab === "Hero" && (
          <>
            <Heading
              eyebrow="Your next chapter awaits"
              title={hero.name}
              subtitle={`${hero.ancestry} · Level ${hero.level} ${hero.className}`}
              action={
                <Button
                  small
                  secondary
                  title="Edit hero"
                  onPress={openProfile}
                />
              }
            />
            <View
              style={[ui.card, { backgroundColor: colors.dark, padding: 24 }]}
            >
              <Text
                style={{
                  color: colors.gold,
                  fontWeight: "700",
                  letterSpacing: 2,
                  fontSize: 11,
                }}
              >
                HIT POINTS
              </Text>
              <View style={ui.between}>
                <Text
                  style={{ color: "#FFFFFF", fontSize: 48, fontWeight: "700" }}
                >
                  {hero.hp}
                  <Text style={{ color: "#B8C8B9", fontSize: 24 }}>
                    {" "}
                    / {hero.maxHp}
                  </Text>
                </Text>
                <Button
                  secondary
                  title="Manage HP"
                  onPress={() => {
                    setAmount("1");
                    setHpOpen(true);
                  }}
                />
              </View>
              <View
                style={{
                  backgroundColor: "#3B5343",
                  height: 7,
                  borderRadius: 8,
                }}
              >
                <View
                  style={{
                    backgroundColor: colors.gold,
                    width: `${(hero.hp / hero.maxHp) * 100}%`,
                    height: 7,
                    borderRadius: 8,
                  }}
                />
              </View>
              {hero.tempHp > 0 && (
                <Text style={{ color: colors.gold }}>
                  {hero.tempHp} temporary hit points
                </Text>
              )}
              {hero.hp === 0 && (
                <Text style={{ color: colors.gold }}>
                  At 0 HP — resolve death saving throws at the table.
                </Text>
              )}
            </View>
            <View style={ui.row}>
              <Stat label="Armor" value={hero.ac} />
              <Stat label="Speed" value={hero.speed} detail="feet" />
              <Stat label="Proficiency" value={signed(hero.proficiency)} />
            </View>
            <Card>
              <Text style={ui.heading}>Ability checks</Text>
              <Text style={ui.muted}>
                Tap an ability to roll a d20 with its modifier.
              </Text>
              <View style={ui.row}>
                {abilities.map((ability) => (
                  <View
                    key={ability}
                    style={{
                      flexGrow: 1,
                      flexBasis: "28%",
                      gap: 6,
                      minWidth: 80,
                    }}
                  >
                    <Button
                      secondary
                      title={`${ability} ${signed(modifier(hero.abilities[ability]))}`}
                      onPress={() => abilityRoll(ability)}
                    />
                    <Text style={[ui.muted, { textAlign: "center" }]}>
                      Score {hero.abilities[ability]}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
            <Card>
              <Text style={ui.heading}>At the ready</Text>
              <Text style={ui.body}>
                Longbow ·{" "}
                {signed(modifier(hero.abilities.DEX) + hero.proficiency)} to hit
                · 1d8 {signed(modifier(hero.abilities.DEX))} piercing
              </Text>
              <View style={ui.row}>
                <Button
                  title="Roll longbow attack"
                  onPress={() => {
                    const r = rollDice(
                      1,
                      20,
                      modifier(hero.abilities.DEX) + hero.proficiency,
                    );
                    setMessage(
                      `Longbow attack: ${r.total} (d20: ${r.rolls[0]}).${r.rolls[0] === 20 ? " Natural 20!" : r.rolls[0] === 1 ? " Natural 1." : ""}`,
                    );
                  }}
                />
                <Button
                  secondary
                  title="Roll damage"
                  onPress={() => {
                    const r = rollDice(1, 8, modifier(hero.abilities.DEX));
                    setMessage(
                      `Longbow damage: ${r.total} piercing. Apply this to your target at the table.`,
                    );
                  }}
                />
              </View>
            </Card>
            <View style={ui.row}>
              <Button
                secondary={!hero.inspiration}
                title={
                  hero.inspiration ? "Inspiration: on" : "Inspiration: off"
                }
                onPress={() =>
                  setValue((c) => ({ ...c, inspiration: !c.inspiration }))
                }
              />
              <Button
                secondary
                title="Take a rest"
                onPress={() => setRestOpen(true)}
              />
            </View>
            <Card>
              <Text style={ui.heading}>Conditions</Text>
              <Text style={ui.muted}>
                {hero.conditions.length
                  ? hero.conditions.join(" · ")
                  : "No active conditions. Ready for adventure."}
              </Text>
              <View style={ui.row}>
                {conditions.map((condition) => (
                  <Button
                    key={condition}
                    small
                    title={condition}
                    secondary={!hero.conditions.includes(condition)}
                    onPress={() =>
                      setValue((c) => ({
                        ...c,
                        conditions: toggleCondition(c.conditions, condition),
                      }))
                    }
                  />
                ))}
              </View>
            </Card>
            <DiceTray />
            <Text style={ui.muted}>
              Starter character uses 2014-style ranger rules. Rolls and effects
              are resolved at your table. This app is not connected to the DM
              yet.
            </Text>
          </>
        )}
        {tab === "Spells" && (
          <>
            <Heading
              eyebrow="Your spellbook"
              title="A little wilderness magic."
              subtitle="Level 1 spells · Wisdom is your spellcasting ability."
            />
            <View style={ui.row}>
              <Stat
                label="Save DC"
                value={8 + hero.proficiency + modifier(hero.abilities.WIS)}
              />
              <Stat
                label="Spell attack"
                value={signed(hero.proficiency + modifier(hero.abilities.WIS))}
              />
            </View>
            <Card>
              <Text style={ui.label}>Level 1 spell slots</Text>
              <Text style={ui.heading}>
                {hero.slots} of {hero.maxSlots} available
              </Text>
              <View style={ui.row}>
                {Array.from({ length: hero.maxSlots }, (_, i) => (
                  <View
                    key={i}
                    accessibilityLabel={
                      i < hero.slots ? "Available slot" : "Used slot"
                    }
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 9,
                      backgroundColor:
                        i < hero.slots ? colors.green : colors.pale,
                      borderWidth: 1,
                      borderColor: colors.green,
                    }}
                  />
                ))}
              </View>
              <Text style={ui.muted}>
                Casting spends one slot. A long rest restores them.
              </Text>
            </Card>
            <Field
              label="Find a spell"
              value={search}
              onChangeText={setSearch}
              placeholder="Search your known spells"
            />
            {rangerSpells
              .filter((s) =>
                s.name.toLowerCase().includes(search.toLowerCase()),
              )
              .map((s) => (
                <Card key={s.id}>
                  <View style={ui.between}>
                    <View style={{ flexShrink: 1, gap: 6 }}>
                      <Text style={ui.label}>
                        Level {s.level} · {s.school}
                      </Text>
                      <Text style={ui.heading}>{s.name}</Text>
                      <Text style={ui.muted}>{s.range}</Text>
                    </View>
                    <Button
                      secondary
                      small
                      title={`Open ${s.name}`}
                      onPress={() => setSpell(s)}
                    />
                  </View>
                </Card>
              ))}
            {!rangerSpells.some((s) =>
              s.name.toLowerCase().includes(search.toLowerCase()),
            ) && <Text style={ui.muted}>No known spells match that name.</Text>}
          </>
        )}
        {tab === "Pack" && (
          <>
            <Heading
              eyebrow="Everything you carry"
              title="Pack for the unexpected."
              subtitle="Equipment, supplies, and the odd mysterious trinket."
              action={
                <Button
                  title="Add item"
                  onPress={() => {
                    setItemName("");
                    setItemDetail("");
                    setQuantity("1");
                    setItemOpen(true);
                  }}
                />
              }
            />
            <Card>
              <View style={ui.between}>
                <View>
                  <Text style={ui.label}>Coin purse</Text>
                  <Text style={ui.title}>{hero.gold} GP</Text>
                </View>
                <Button
                  secondary
                  title="Manage gold"
                  onPress={() => {
                    setGoldChange("1");
                    setGoldOpen(true);
                  }}
                />
              </View>
            </Card>
            {hero.inventory.length === 0 && (
              <Card>
                <Text style={ui.body}>
                  Your pack is empty. Add some supplies for the road.
                </Text>
              </Card>
            )}
            {hero.inventory.map((item) => (
              <Card key={item.id}>
                <View style={ui.between}>
                  <View style={{ flexShrink: 1, gap: 6 }}>
                    <Text style={ui.heading}>{item.name}</Text>
                    <Text style={ui.muted}>{item.detail}</Text>
                  </View>
                  <Text style={ui.heading}>×{item.quantity}</Text>
                </View>
                <View style={ui.row}>
                  <Button
                    secondary
                    small
                    title={`Use one ${item.name}`}
                    disabled={item.quantity === 0}
                    onPress={() =>
                      setValue((c) => ({
                        ...c,
                        inventory: c.inventory.map((i) =>
                          i.id === item.id
                            ? { ...i, quantity: Math.max(0, i.quantity - 1) }
                            : i,
                        ),
                      }))
                    }
                  />
                  <Button
                    secondary
                    small
                    title={`Add one ${item.name}`}
                    disabled={item.quantity >= 999}
                    onPress={() =>
                      setValue((c) => ({
                        ...c,
                        inventory: c.inventory.map((i) =>
                          i.id === item.id
                            ? { ...i, quantity: Math.min(999, i.quantity + 1) }
                            : i,
                        ),
                      }))
                    }
                  />
                  {item.quantity === 0 && (
                    <Button
                      secondary
                      small
                      title={`Remove ${item.name}`}
                      onPress={() =>
                        setValue((c) => ({
                          ...c,
                          inventory: c.inventory.filter(
                            (i) => i.id !== item.id,
                          ),
                        }))
                      }
                    />
                  )}
                </View>
              </Card>
            ))}
            <Text style={ui.muted}>
              Using an item adjusts its quantity. Apply healing and other
              effects with Manage HP.
            </Text>
          </>
        )}
        {tab === "Journal" && (
          <>
            <Heading
              eyebrow="Your part of the story"
              title="Remember the small things."
              subtitle="Clues, promises, names, and moments worth keeping."
            />
            <Notes
              notes={hero.notes}
              onChange={(notes) => setValue((c) => ({ ...c, notes }))}
              privateLabel="Personal journal · saved on this device"
            />
          </>
        )}
      </Shell>
      <Dialog
        visible={hpOpen}
        title="Manage hit points"
        onClose={() => setHpOpen(false)}
      >
        <Text style={ui.body}>
          {hero.hp} / {hero.maxHp} HP · {hero.tempHp} temporary HP
        </Text>
        <Field
          label="Amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="number-pad"
        />
        <View style={ui.row}>
          <Button
            danger
            title="Take damage"
            disabled={!validAmount}
            onPress={() => setValue((c) => damageCharacter(c, Number(amount)))}
          />
          <Button
            secondary
            title="Heal"
            disabled={!validAmount}
            onPress={() => setValue((c) => changeHp(c, Number(amount)))}
          />
        </View>
        <Button
          secondary
          title="Set temporary HP"
          disabled={!validAmount}
          onPress={() =>
            setValue((c) => ({
              ...c,
              tempHp: Math.max(c.tempHp, Number(amount)),
            }))
          }
        />
        <Text style={ui.muted}>
          Temporary HP absorbs damage first. New temporary HP replaces a smaller
          amount; it does not stack.
        </Text>
      </Dialog>
      <Dialog
        visible={restOpen}
        title="A moment to recover"
        onClose={() => setRestOpen(false)}
      >
        <Text style={ui.body}>
          {hero.hitDice} / {hero.maxHitDice} hit dice remaining (d10).
        </Text>
        <Button
          secondary
          title="Short rest: spend 1 hit die"
          disabled={hero.hitDice < 1}
          onPress={() => {
            const die = rollDice(1, 10).total;
            const heal = Math.max(0, die + modifier(hero.abilities.CON));
            setValue((c) => shortRest(c, die));
            setMessage(
              `Short rest: rolled ${die} ${signed(modifier(hero.abilities.CON))}. Recovered up to ${heal} HP.`,
            );
            setRestOpen(false);
          }}
        />
        <Button
          title="Finish long rest"
          onPress={() => {
            setValue(longRest);
            setMessage(
              "Long rest complete. HP and spell slots restored; recovered half your maximum hit dice (rounded down, minimum one).",
            );
            setRestOpen(false);
          }}
        />
        <Text style={ui.muted}>
          Finish the appropriate rest at the table before applying recovery.
          Conditions are managed separately.
        </Text>
      </Dialog>
      <Dialog
        visible={profileOpen}
        title="Edit your starter hero"
        onClose={() => setProfileOpen(false)}
      >
        <Field
          label="Character name"
          value={heroName}
          onChangeText={setHeroName}
        />
        <Field label="Ancestry" value={ancestry} onChangeText={setAncestry} />
        <Field
          label="Maximum HP"
          value={maxHp}
          onChangeText={setMaxHp}
          keyboardType="number-pad"
        />
        <Field
          label="Armor class"
          value={armor}
          onChangeText={setArmor}
          keyboardType="number-pad"
        />
        {abilities.map((a) => (
          <Field
            key={a}
            label={`${a} score`}
            value={scores[a]}
            onChangeText={(text) => setScores((s) => ({ ...s, [a]: text }))}
            keyboardType="number-pad"
          />
        ))}
        <Text style={ui.muted}>
          This first build supports a level 3 ranger. Class selection and
          leveling will come later.
        </Text>
        <Button
          title="Save hero"
          disabled={!validProfile}
          onPress={() => {
            setValue((c) => ({
              ...c,
              name: heroName.trim(),
              ancestry: ancestry.trim(),
              maxHp: Number(maxHp),
              hp: clamp(c.hp, 0, Number(maxHp)),
              ac: Number(armor),
              abilities: Object.fromEntries(
                abilities.map((a) => [a, Number(scores[a])]),
              ) as Record<Ability, number>,
            }));
            setProfileOpen(false);
          }}
        />
      </Dialog>
      <Dialog
        visible={!!spell}
        title={spell?.name ?? "Spell"}
        onClose={() => setSpell(null)}
      >
        {spell && (
          <>
            <Text style={ui.label}>
              Level {spell.level} · {spell.school}
            </Text>
            <Text style={ui.muted}>{spell.range}</Text>
            <Text style={ui.body}>{spell.description}</Text>
            <Text style={ui.muted}>
              Casting tracks your slot. Resolve the spell’s effect at the table.
            </Text>
            <Button
              title={
                hero.slots
                  ? "Cast spell · use 1 slot"
                  : "No spell slots remaining"
              }
              disabled={!hero.slots}
              onPress={() => {
                setValue((c) => castSpell(c, spell.level));
                setMessage(`${spell.name} cast. One level 1 spell slot used.`);
                setSpell(null);
              }}
            />
          </>
        )}
      </Dialog>
      <Dialog
        visible={itemOpen}
        title="Add to your pack"
        onClose={() => setItemOpen(false)}
      >
        <Field label="Item name" value={itemName} onChangeText={setItemName} />
        <Field
          label="Quantity"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="number-pad"
        />
        <Field
          label="Details"
          value={itemDetail}
          onChangeText={setItemDetail}
          multiline
        />
        <Button
          title="Add item"
          disabled={!validItem}
          onPress={() => {
            setValue((c) => ({
              ...c,
              inventory: [
                ...c.inventory,
                {
                  id: newId(),
                  name: itemName.trim(),
                  detail: itemDetail.trim(),
                  quantity: Number(quantity),
                },
              ],
            }));
            setItemOpen(false);
          }}
        />
      </Dialog>
      <Dialog
        visible={goldOpen}
        title="Manage your gold"
        onClose={() => setGoldOpen(false)}
      >
        <Text style={ui.body}>{hero.gold} GP available</Text>
        <Field
          label="Gold amount"
          value={goldChange}
          onChangeText={setGoldChange}
          keyboardType="number-pad"
        />
        <View style={ui.row}>
          <Button
            title="Add gold"
            disabled={!validGold}
            onPress={() =>
              setValue((c) => ({ ...c, gold: c.gold + Number(goldChange) }))
            }
          />
          <Button
            secondary
            title="Spend gold"
            disabled={!validGold || Number(goldChange) > hero.gold}
            onPress={() =>
              setValue((c) => ({
                ...c,
                gold: Math.max(0, c.gold - Number(goldChange)),
              }))
            }
          />
        </View>
      </Dialog>
    </>
  );
}
