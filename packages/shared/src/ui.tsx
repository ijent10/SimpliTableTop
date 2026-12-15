import React, { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type KeyboardTypeOptions,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { newNote, rollDice, signed, type DiceResult, type Note } from "./game";

export const colors = {
  bg: "#F4F1E9",
  surface: "#FFFEFA",
  ink: "#202F2A",
  muted: "#627068",
  line: "#DDDCD2",
  green: "#234D3B",
  pale: "#E5EDE2",
  gold: "#E8C579",
  danger: "#9A3E37",
  dark: "#162A23",
};
export const ui = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  },
  stack: { gap: 14 },
  flex: { flex: 1 },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: -1,
  },
  heading: { fontSize: 20, fontWeight: "700", color: colors.ink },
  body: { fontSize: 15, lineHeight: 23, color: colors.ink },
  muted: { fontSize: 13, lineHeight: 20, color: colors.muted },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.6,
    color: colors.muted,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
    borderRadius: 18,
    gap: 14,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 10,
    minHeight: 46,
    paddingHorizontal: 13,
    paddingVertical: 11,
    color: colors.ink,
    fontSize: 15,
  },
  badge: {
    backgroundColor: colors.pale,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  separator: { height: 1, backgroundColor: colors.line },
});
export function Button({
  title,
  onPress,
  secondary = false,
  danger = false,
  disabled = false,
  small = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  small?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingHorizontal: small ? 12 : 18,
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: secondary
          ? colors.pale
          : danger
            ? colors.danger
            : colors.green,
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Text
        style={{
          color: secondary ? colors.green : "#FFFFFF",
          fontWeight: "700",
          fontSize: small ? 13 : 14,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Card({ children }: { children: ReactNode }) {
  return <View style={ui.card}>{children}</View>;
}
export function Heading({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <View style={ui.between}>
      <View style={{ flexShrink: 1, gap: 6 }}>
        {eyebrow && <Text style={ui.label}>{eyebrow}</Text>}
        <Text accessibilityRole="header" style={ui.title}>
          {title}
        </Text>
        {subtitle && <Text style={ui.muted}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}
export function Field({
  label,
  value,
  onChangeText,
  multiline = false,
  keyboardType,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  placeholder?: string;
}) {
  return (
    <View style={{ gap: 7, flexGrow: 1 }}>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={[
          ui.input,
          multiline && { minHeight: 110, textAlignVertical: "top" },
        ]}
      />
    </View>
  );
}
export function Stat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        minWidth: 76,
        alignItems: "center",
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: 14,
        padding: 14,
        gap: 6,
      }}
    >
      <Text style={ui.label}>{label}</Text>
      <Text style={{ fontSize: 29, color: colors.ink, fontWeight: "700" }}>
        {value}
      </Text>
      {detail && <Text style={ui.muted}>{detail}</Text>}
    </View>
  );
}
export function Notice({
  text,
  onDismiss,
}: {
  text: string;
  onDismiss?: () => void;
}) {
  return (
    <View
      accessibilityRole="alert"
      style={{
        backgroundColor: "#FAE9C6",
        borderRadius: 12,
        padding: 14,
        gap: 10,
      }}
    >
      <Text style={ui.body}>{text}</Text>
      {onDismiss && (
        <Button secondary small title="Dismiss" onPress={onDismiss} />
      )}
    </View>
  );
}
export function Dialog({
  visible,
  title,
  children,
  onClose,
}: {
  visible: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "#10231BC9",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 480,
            maxHeight: "90%",
            backgroundColor: colors.bg,
            padding: 24,
            borderRadius: 20,
          }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 18 }}
          >
            <Text accessibilityRole="header" style={ui.heading}>
              {title}
            </Text>
            {children}
            <Button secondary title="Close" onPress={onClose} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
export function Shell({
  role,
  tabs,
  active,
  onTab,
  ready,
  workspaceTitle = "Fable & Folio",
  children,
}: {
  role: "DM" | "PLAYER";
  tabs: string[];
  active: string;
  onTab: (tab: string) => void;
  ready: boolean;
  workspaceTitle?: string;
  children: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const wide = role === "DM" && width >= 900;
  const nav = (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: wide ? "column" : "row",
        gap: 5,
        padding: wide ? 16 : 8,
      }}
    >
      {tabs.map((tab) => (
        <Pressable
          key={tab}
          accessibilityRole="tab"
          accessibilityState={{ selected: active === tab }}
          onPress={() => onTab(tab)}
          style={({ pressed }) => ({
            minHeight: 48,
            paddingHorizontal: wide ? 16 : 8,
            paddingVertical: 12,
            borderRadius: 10,
            justifyContent: "center",
            flex: wide ? undefined : 1,
            backgroundColor: active === tab ? colors.green : "transparent",
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text
            style={{
              color:
                active === tab ? "#FFFFFF" : wide ? "#CBD6CB" : colors.muted,
              fontWeight: "700",
              fontSize: 13,
              textAlign: wide ? "left" : "center",
            }}
          >
            {tab}
          </Text>
        </Pressable>
      ))}
    </View>
  );
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <StatusBar style="dark" />
        <View style={{ flex: 1, flexDirection: wide ? "row" : "column" }}>
          {wide && (
            <View
              style={{
                width: 226,
                backgroundColor: colors.dark,
                paddingTop: 30,
              }}
            >
              <Text
                style={{
                  fontSize: 25,
                  color: "#F8F1DA",
                  fontWeight: "700",
                  paddingHorizontal: 30,
                }}
              >
                {role === "DM" ? "SimpliMaster" : "Fable & Folio"}
              </Text>
              <Text
                style={{
                  color: "#A3B5A7",
                  paddingHorizontal: 30,
                  paddingTop: 8,
                  paddingBottom: 34,
                  fontSize: 11,
                  letterSpacing: 2,
                }}
              >
                DUNGEON MASTER
              </Text>
              {nav}
              <View style={{ marginTop: "auto", padding: 28 }}>
                <Text
                  style={{ color: "#B7C7B8", fontSize: 12, lineHeight: 20 }}
                >
                  Your table. Your story.{"\n"}Local demo workspace
                </Text>
              </View>
            </View>
          )}
          <View style={ui.flex}>
            <View
              style={{
                paddingHorizontal: 24,
                paddingVertical: 18,
                backgroundColor: colors.surface,
                borderBottomColor: colors.line,
                borderBottomWidth: 1,
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{ fontWeight: "700", color: colors.ink, fontSize: 16 }}
              >
                {wide
                  ? workspaceTitle
                  : role === "DM"
                    ? "SimpliMaster"
                    : "Fable & Folio"}
              </Text>
              <Text style={ui.label}>
                {role === "DM" ? "DM workspace" : "Player companion"}
              </Text>
            </View>
            {ready ? (
              <ScrollView
                key={active}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                  padding: wide ? 32 : 20,
                  gap: 22,
                  width: "100%",
                  maxWidth: 1180,
                  alignSelf: "center",
                  paddingBottom: 40,
                }}
              >
                {children}
              </ScrollView>
            ) : (
              <View
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ActivityIndicator color={colors.green} />
                <Text style={ui.muted}>Opening your adventure…</Text>
              </View>
            )}
            {!wide && (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderTopColor: colors.line,
                  borderTopWidth: 1,
                }}
              >
                {nav}
              </View>
            )}
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
export function Notes({
  notes,
  onChange,
  privateLabel = "Saved on this device",
}: {
  notes: Note[];
  onChange: (notes: Note[]) => void;
  privateLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Note | null>(null);
  function save() {
    if (!title.trim() && !body.trim()) return;
    const note = newNote(title, body);
    onChange(
      editing
        ? notes.map((n) =>
            n.id === editing
              ? { ...note, id: n.id, createdAt: n.createdAt }
              : n,
          )
        : [note, ...notes],
    );
    setOpen(false);
  }
  return (
    <>
      <View style={ui.between}>
        <Text style={ui.muted}>{privateLabel}</Text>
        <Button
          title="Add note"
          onPress={() => {
            setEditing(null);
            setTitle("");
            setBody("");
            setOpen(true);
          }}
        />
      </View>
      {notes.length === 0 && (
        <Card>
          <Text style={ui.body}>A fresh page. Add your first note.</Text>
        </Card>
      )}
      {notes.map((note) => (
        <Card key={note.id}>
          <View style={ui.between}>
            <Text style={ui.heading}>{note.title}</Text>
            <Text style={ui.muted}>
              {new Date(note.createdAt).toLocaleDateString()}
            </Text>
          </View>
          <Text selectable style={ui.body}>
            {note.body}
          </Text>
          <View style={ui.row}>
            <Button
              small
              secondary
              title={`Edit ${note.title}`}
              onPress={() => {
                setEditing(note.id);
                setTitle(note.title);
                setBody(note.body);
                setOpen(true);
              }}
            />
            <Button
              small
              secondary
              title={`Delete ${note.title}`}
              onPress={() => setDeleting(note)}
            />
          </View>
        </Card>
      ))}
      <Dialog
        visible={open}
        title={editing ? "Edit note" : "New note"}
        onClose={() => setOpen(false)}
      >
        <Field label="Title" value={title} onChangeText={setTitle} />
        <Field
          label="Your notes"
          multiline
          value={body}
          onChangeText={setBody}
        />
        <Button
          title="Save note"
          disabled={!title.trim() && !body.trim()}
          onPress={save}
        />
      </Dialog>
      <Dialog
        visible={!!deleting}
        title="Delete this note?"
        onClose={() => setDeleting(null)}
      >
        <Text style={ui.body}>
          {deleting?.title} will be removed from this device.
        </Text>
        <Button
          title="Delete note"
          danger
          onPress={() => {
            onChange(notes.filter((n) => n.id !== deleting?.id));
            setDeleting(null);
          }}
        />
      </Dialog>
    </>
  );
}
export function DiceTray({
  onRoll,
}: {
  onRoll?: (result: DiceResult) => void;
}) {
  const [sides, setSides] = useState(20);
  const [count, setCount] = useState("1");
  const [bonus, setBonus] = useState("0");
  const [history, setHistory] = useState<DiceResult[]>([]);
  const valid =
    /^\d+$/.test(count) &&
    Number(count) >= 1 &&
    Number(count) <= 100 &&
    /^-?\d+$/.test(bonus);
  function roll() {
    if (!valid) return;
    const result = rollDice(Number(count), sides, Number(bonus));
    setHistory((h) => [result, ...h].slice(0, 10));
    onRoll?.(result);
  }
  return (
    <Card>
      <Text style={ui.heading}>Dice tray</Text>
      <View style={ui.row}>
        {[4, 6, 8, 10, 12, 20, 100].map((d) => (
          <Button
            key={d}
            small
            secondary={sides !== d}
            title={`d${d}`}
            onPress={() => setSides(d)}
          />
        ))}
      </View>
      <View style={ui.row}>
        <Field
          label="Number of dice"
          value={count}
          onChangeText={setCount}
          keyboardType="number-pad"
        />
        <Field
          label="Modifier"
          value={bonus}
          onChangeText={setBonus}
          keyboardType="numbers-and-punctuation"
        />
      </View>
      <Button
        title={`Roll ${count || "?"}d${sides}${Number(bonus) ? signed(Number(bonus)) : ""}`}
        disabled={!valid}
        onPress={roll}
      />
      {history[0] && (
        <View
          accessibilityLiveRegion="polite"
          style={{
            alignItems: "center",
            backgroundColor: colors.pale,
            padding: 20,
            borderRadius: 12,
          }}
        >
          <Text
            style={{ fontSize: 54, fontWeight: "700", color: colors.green }}
          >
            {history[0].total}
          </Text>
          <Text style={ui.body}>
            {history[0].notation}: {history[0].rolls.join(" + ")}
            {history[0].modifier ? ` (${signed(history[0].modifier)})` : ""}
          </Text>
        </View>
      )}
      {history.length > 1 && (
        <Text style={ui.muted}>
          Earlier rolls:{" "}
          {history
            .slice(1)
            .map((h) => `${h.notation} → ${h.total}`)
            .join("  ·  ")}
        </Text>
      )}
    </Card>
  );
}
