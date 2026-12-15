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
  advanceTurn,
  changeHp,
  colors,
  conditions,
  initialCampaign,
  newId,
  removeCombatant,
  rollDice,
  startEncounter,
  toggleCondition,
  ui,
  useStoredState,
  type Combatant,
  type Encounter,
} from "@tabletop/shared";

const tabs = ["Session", "Encounter", "Party", "Notebook"];
export default function App() {
  const {
    value: campaign,
    setValue,
    ready,
    error,
    dismissError,
  } = useStoredState("fable-folio:dm:v1", initialCampaign);
  const [tab, setTab] = useState("Session");
  const [addOpen, setAddOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [name, setName] = useState("");
  const [hp, setHp] = useState("11");
  const [ac, setAc] = useState("13");
  const [initiative, setInitiative] = useState("10");
  const [kind, setKind] = useState<"hero" | "enemy">("enemy");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [amount, setAmount] = useState("1");
  const [message, setMessage] = useState<string | null>(null);
  const [campaignName, setCampaignName] = useState("");
  const [chapter, setChapter] = useState("");
  const [recap, setRecap] = useState("");
  const encounter = campaign.encounter;
  const selected = encounter.combatants.find((c) => c.id === selectedId);
  const heroes = encounter.combatants.filter((c) => c.kind === "hero");
  const active = encounter.combatants.find((c) => c.id === encounter.activeId);
  const validAmount =
    /^\d+$/.test(amount) && Number(amount) > 0 && Number(amount) <= 9999;
  function updateEncounter(update: (current: Encounter) => Encounter) {
    setValue((c) => ({ ...c, encounter: update(c.encounter) }));
  }
  function updateCombatant(id: string, update: (c: Combatant) => Combatant) {
    updateEncounter((e) => ({
      ...e,
      combatants: e.combatants.map((c) => (c.id === id ? update(c) : c)),
    }));
  }
  function openAdd() {
    setName("");
    setHp("11");
    setAc("13");
    setInitiative("10");
    setKind("enemy");
    setAddOpen(true);
  }
  const validNew =
    !!name.trim() &&
    /^\d+$/.test(hp) &&
    Number(hp) > 0 &&
    Number(hp) <= 9999 &&
    /^\d+$/.test(ac) &&
    Number(ac) >= 1 &&
    Number(ac) <= 40 &&
    /^-?\d+$/.test(initiative) &&
    Math.abs(Number(initiative)) <= 100;
  function addCombatant() {
    if (!validNew) return;
    const combatant: Combatant = {
      id: newId(),
      name: name.trim(),
      kind,
      hp: Number(hp),
      maxHp: Number(hp),
      ac: Number(ac),
      initiative: Number(initiative),
      conditions: [],
    };
    updateEncounter((e) => ({
      ...e,
      combatants: [...e.combatants, combatant],
    }));
    setAddOpen(false);
    setMessage(
      encounter.started
        ? `${combatant.name} joins at the end of this turn order. End and restart combat to re-sort initiative.`
        : `${combatant.name} added to the encounter.`,
    );
  }
  function openCombatant(id: string) {
    setSelectedId(id);
    setAmount("1");
  }
  function participant(c: Combatant) {
    return (
      <Card key={c.id}>
        <View style={ui.between}>
          <View style={{ flexShrink: 1, gap: 6 }}>
            <Text style={ui.label}>
              {c.kind === "hero" ? "Party member" : "Adversary"}
              {encounter.activeId === c.id ? " · current turn" : ""}
            </Text>
            <Text style={ui.heading}>{c.name}</Text>
          </View>
          <View style={ui.badge}>
            <Text style={{ color: colors.green, fontWeight: "700" }}>
              INIT {c.initiative}
            </Text>
          </View>
        </View>
        <View style={ui.between}>
          <Text style={ui.body}>
            {c.hp} / {c.maxHp} HP · AC {c.ac}
          </Text>
          <Button
            secondary
            small
            title={`Manage ${c.name}`}
            onPress={() => openCombatant(c.id)}
          />
        </View>
        <View
          style={{ height: 6, backgroundColor: colors.pale, borderRadius: 6 }}
        >
          <View
            style={{
              width: `${(c.hp / c.maxHp) * 100}%`,
              height: 6,
              backgroundColor: c.hp === 0 ? colors.danger : colors.green,
              borderRadius: 6,
            }}
          />
        </View>
        {c.conditions.length > 0 && (
          <Text style={ui.muted}>{c.conditions.join(" · ")}</Text>
        )}
        {c.hp === 0 && (
          <Text style={{ color: colors.danger, fontWeight: "700" }}>
            At 0 HP — resolve death saves or defeat at the table
          </Text>
        )}
      </Card>
    );
  }
  return (
    <>
      <Shell
        role="DM"
        workspaceTitle={campaign.name}
        tabs={tabs}
        active={tab}
        onTab={setTab}
        ready={ready}
      >
        {error && <Notice text={error} onDismiss={dismissError} />}
        {message && (
          <Notice text={message} onDismiss={() => setMessage(null)} />
        )}
        {tab === "Session" && (
          <>
            <Heading
              eyebrow={`Campaign / Session ${campaign.session}`}
              title="Set the scene."
              subtitle="Everything you need to bring tonight’s story to life."
              action={
                <Button
                  secondary
                  title="Edit session"
                  onPress={() => {
                    setCampaignName(campaign.name);
                    setChapter(campaign.chapter);
                    setRecap(campaign.recap);
                    setSessionOpen(true);
                  }}
                />
              }
            />
            <View
              style={[
                ui.card,
                { backgroundColor: colors.dark, padding: 28, gap: 18 },
              ]}
            >
              <Text
                style={{
                  color: colors.gold,
                  fontSize: 11,
                  fontWeight: "700",
                  letterSpacing: 2,
                }}
              >
                TONIGHT’S ADVENTURE
              </Text>
              <Text
                style={{
                  color: "#FFFEF4",
                  fontSize: 34,
                  fontWeight: "700",
                  letterSpacing: -1,
                }}
              >
                {campaign.name}
              </Text>
              <Text style={{ color: "#CED9CC", fontSize: 18 }}>
                {campaign.chapter}
              </Text>
              <View style={ui.row}>
                <Button
                  title={
                    encounter.started ? "Resume encounter" : "Open encounter"
                  }
                  onPress={() => setTab("Encounter")}
                />
                <Button
                  secondary
                  title="Session notes"
                  onPress={() => setTab("Notebook")}
                />
              </View>
            </View>
            <View style={ui.row}>
              <Stat label="Session" value={campaign.session} />
              <Stat
                label="Party"
                value={heroes.length}
                detail="heroes at the table"
              />
              <Stat
                label="Encounter"
                value={
                  encounter.combatants.filter((c) => c.kind === "enemy").length
                }
                detail="adversaries"
              />
            </View>
            <Card>
              <Text style={ui.label}>Previously at the table</Text>
              <Text style={ui.body}>
                {campaign.recap || "Add a recap using Edit session."}
              </Text>
              <Button
                secondary
                title="Start next session"
                onPress={() =>
                  setValue((c) => ({ ...c, session: c.session + 1 }))
                }
              />
            </Card>
            <DiceTray />
            <Text style={ui.muted}>
              Demo campaign · Everything saves on this device. Player devices
              are not connected yet.
            </Text>
          </>
        )}
        {tab === "Encounter" && (
          <>
            <Heading
              eyebrow="Live table / Initiative"
              title="Keep the story moving."
              subtitle="Track turns, hit points, and conditions in one place."
              action={<Button title="Add combatant" onPress={openAdd} />}
            />
            <Card>
              <View style={ui.between}>
                <View style={ui.stack}>
                  <Text style={ui.label}>
                    {encounter.started
                      ? `Round ${encounter.round}`
                      : "Ready when you are"}
                  </Text>
                  <Text style={ui.heading}>
                    {encounter.started
                      ? `${active?.name ?? "Choose a combatant"}’s turn`
                      : "The watchtower ambush"}
                  </Text>
                </View>
                <View style={ui.row}>
                  {!encounter.started ? (
                    <>
                      <Button
                        secondary
                        title="Roll all initiative"
                        disabled={!encounter.combatants.length}
                        onPress={() =>
                          updateEncounter((e) => ({
                            ...e,
                            combatants: e.combatants.map((c) => ({
                              ...c,
                              initiative: rollDice(1, 20).total,
                            })),
                          }))
                        }
                      />
                      <Button
                        title="Start combat"
                        disabled={!encounter.combatants.length}
                        onPress={() => updateEncounter(startEncounter)}
                      />
                    </>
                  ) : (
                    <>
                      <Button
                        secondary
                        title="End combat"
                        onPress={() =>
                          updateEncounter((e) => ({
                            ...e,
                            started: false,
                            activeId: null,
                            round: 0,
                          }))
                        }
                      />
                      <Button
                        title="Next turn"
                        onPress={() => updateEncounter(advanceTurn)}
                      />
                    </>
                  )}
                </View>
              </View>
              {!encounter.started && (
                <Text style={ui.muted}>
                  Set initiative manually, or roll unmodified d20s for everyone.
                  Starting combat sorts highest first.
                </Text>
              )}
            </Card>
            {encounter.combatants.length ? (
              encounter.combatants.map(participant)
            ) : (
              <Card>
                <Text style={ui.body}>
                  The battlefield is quiet. Add a hero or an adversary to begin.
                </Text>
              </Card>
            )}
          </>
        )}
        {tab === "Party" && (
          <>
            <Heading
              eyebrow="The adventuring party"
              title="Know your heroes."
              subtitle="A local DM reference for the heroes in this encounter."
              action={
                <Button
                  title="Add hero"
                  onPress={() => {
                    openAdd();
                    setKind("hero");
                  }}
                />
              }
            />
            {heroes.length ? (
              heroes.map(participant)
            ) : (
              <Card>
                <Text style={ui.body}>
                  No heroes yet. Add your first party member.
                </Text>
              </Card>
            )}
            <Notice text="These are the DM’s local records. Changes do not update the player app." />
          </>
        )}
        {tab === "Notebook" && (
          <>
            <Heading
              eyebrow="Behind the screen"
              title="Leave yourself a thread."
              subtitle="Secrets, NPCs, loose ends, and the next big reveal."
            />
            <Notes
              notes={campaign.notes}
              onChange={(notes) => setValue((c) => ({ ...c, notes }))}
              privateLabel="DM-only notes · saved on this device"
            />
          </>
        )}
      </Shell>
      <Dialog
        visible={addOpen}
        title="Add to the encounter"
        onClose={() => setAddOpen(false)}
      >
        <Field
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Briar wolf"
        />
        <View style={ui.row}>
          <Button
            secondary={kind !== "hero"}
            title="Hero"
            onPress={() => setKind("hero")}
          />
          <Button
            secondary={kind !== "enemy"}
            title="Adversary"
            onPress={() => setKind("enemy")}
          />
        </View>
        <Field
          label="Maximum HP"
          value={hp}
          onChangeText={setHp}
          keyboardType="number-pad"
        />
        <Field
          label="Armor class"
          value={ac}
          onChangeText={setAc}
          keyboardType="number-pad"
        />
        <Field
          label="Initiative"
          value={initiative}
          onChangeText={setInitiative}
          keyboardType="numbers-and-punctuation"
        />
        <Button
          title="Add combatant"
          disabled={!validNew}
          onPress={addCombatant}
        />
      </Dialog>
      <Dialog
        visible={!!selected}
        title={selected?.name ?? "Combatant"}
        onClose={() => setSelectedId(null)}
      >
        {selected && (
          <>
            <Text style={ui.body}>
              {selected.hp} / {selected.maxHp} HP · AC {selected.ac}
            </Text>
            <Field
              label="Damage or healing amount"
              value={amount}
              onChangeText={setAmount}
              keyboardType="number-pad"
            />
            <View style={ui.row}>
              <Button
                danger
                title="Apply damage"
                disabled={!validAmount}
                onPress={() =>
                  updateCombatant(selected.id, (c) =>
                    changeHp(c, -Number(amount)),
                  )
                }
              />
              <Button
                secondary
                title="Heal"
                disabled={!validAmount}
                onPress={() =>
                  updateCombatant(selected.id, (c) =>
                    changeHp(c, Number(amount)),
                  )
                }
              />
            </View>
            <Field
              label="Initiative"
              value={String(selected.initiative)}
              onChangeText={(text) => {
                if (/^-?\d+$/.test(text) && Math.abs(Number(text)) <= 100)
                  updateCombatant(selected.id, (c) => ({
                    ...c,
                    initiative: Number(text),
                  }));
              }}
              keyboardType="numbers-and-punctuation"
            />
            <Text style={ui.label}>Conditions</Text>
            <View style={ui.row}>
              {conditions.map((condition) => (
                <Button
                  key={condition}
                  small
                  title={condition}
                  secondary={!selected.conditions.includes(condition)}
                  onPress={() =>
                    updateCombatant(selected.id, (c) => ({
                      ...c,
                      conditions: toggleCondition(c.conditions, condition),
                    }))
                  }
                />
              ))}
            </View>
            <Button
              secondary
              title="Remove from encounter"
              onPress={() => {
                updateEncounter((e) => removeCombatant(e, selected.id));
                setSelectedId(null);
              }}
            />
          </>
        )}
      </Dialog>
      <Dialog
        visible={sessionOpen}
        title="Edit your session"
        onClose={() => setSessionOpen(false)}
      >
        <Field
          label="Campaign name"
          value={campaignName}
          onChangeText={setCampaignName}
        />
        <Field label="Chapter" value={chapter} onChangeText={setChapter} />
        <Field label="Recap" value={recap} onChangeText={setRecap} multiline />
        <Button
          title="Save session"
          disabled={!campaignName.trim()}
          onPress={() => {
            setValue((c) => ({
              ...c,
              name: campaignName.trim(),
              chapter: chapter.trim(),
              recap: recap.trim(),
            }));
            setSessionOpen(false);
          }}
        />
      </Dialog>
    </>
  );
}
