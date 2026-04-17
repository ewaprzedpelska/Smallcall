import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { memo, useEffect, useRef, useState } from "react";
import {
  Animated,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const theme = {
  bg: "#FFECE8",
  button: "#f47356",
  accent: "#fbb752",
  text: "#1a1a1a",
};

type Contact = {
  id: number;
  name: string;
  emoji: string;
  number: string;
};

const emojiOptions = ["👩", "👨", "👵", "🧑‍🦰", "🤖", "👻", "🐸", "🐵", "🦄"];

// ─────────────────────────────────────────────────────────────────────────────
// ZMIANA e) — FIX FLICKERA
// Wydzielamy kartę kontaktu do osobnego komponentu i owijamy go w memo().
// Dzięki temu React nie re-renderuje wszystkich kart przy każdym naciśnięciu
// klawisza w TextInput — re-renderuje tylko tę kartę, która jest aktualnie
// edytowana.
// ─────────────────────────────────────────────────────────────────────────────
type ContactCardProps = {
  c: Contact;
  editing: number | null;
  tempNumber: string;
  emojiPickerFor: number | null;
  isEditingList: boolean;
  scaleAnim: Animated.Value;
  opacityAnim: Animated.Value;
  onEmojiPress: (id: number) => void;
  onChangeEmoji: (id: number, emoji: string) => void;
  onClosePicker: () => void;
  onCall: (number: string) => void;
  onStartEditNumber: (contact: Contact) => void;
  onSaveEdit: () => void;
  onTempNumberChange: (text: string) => void;
  onDeletePress: (id: number) => void;
  // ZMIANA 3) — nowe callbacki do edycji imienia
  onStartEditName: (contact: Contact) => void;
  editingName: number | null;
  tempName: string;
  onTempNameChange: (text: string) => void;
  onSaveNameEdit: () => void;
};

const ContactCard = memo(
  ({
    c,
    editing,
    tempNumber,
    emojiPickerFor,
    isEditingList,
    scaleAnim,
    opacityAnim,
    onEmojiPress,
    onChangeEmoji,
    onClosePicker,
    onCall,
    onStartEditNumber,
    onSaveEdit,
    onTempNumberChange,
    onDeletePress,
    // ZMIANA 3)
    onStartEditName,
    editingName,
    tempName,
    onTempNameChange,
    onSaveNameEdit,
  }: ContactCardProps) => {
    return (
      <View
        style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}
      >
        <View style={[styles.card, { flex: 1 }]}>
          {/* EMOJI */}
          <TouchableOpacity
            activeOpacity={0.6}
            onPress={(e) => {
              e.stopPropagation();
              onEmojiPress(c.id);
            }}
          >
            <Text style={styles.emoji}>{c.emoji}</Text>
          </TouchableOpacity>

          {/* NAME + NUMBER */}
          <View style={{ flex: 1 }}>
            {/* ─────────────────────────────────────────────────────────────
                ZMIANA 3) — kliknięcie DOKŁADNIE w tekst imienia otwiera
                edycję imienia.  Wcześniej było tu onPress={() => call(...)},
                teraz jest onPress={() => onStartEditName(c)}.
                Zmieniamy też renderowanie: jeśli edytujemy to imię, pokazujemy
                TextInput zamiast zwykłego tekstu.
            ───────────────────────────────────────────────────────────── */}
            {editingName === c.id ? (
              <View style={styles.editRow}>
                <TextInput
                  value={tempName}
                  onChangeText={onTempNameChange}
                  style={styles.input}
                  autoFocus
                />
                <TouchableOpacity onPress={onSaveNameEdit}>
                  <Text style={{ fontSize: 18 }}>✔</Text>
                </TouchableOpacity>
              </View>
            ) : (
              // ZMIANA 3) — pressable tylko na samym tekście imienia
              <TouchableOpacity onPress={() => onStartEditName(c)}>
                <Text style={styles.name}>{c.name}</Text>
              </TouchableOpacity>
            )}

            {/* ─────────────────────────────────────────────────────────────
                ZMIANA 4) — kliknięcie DOKŁADNIE w cyfry numeru otwiera
                edycję numeru.  Wcześniej cały wiersz był klikalny i
                czasem dało się wejść w tryb edycji przez kliknięcie obok
                cyfr.  Teraz <TouchableOpacity> otacza wyłącznie <Text>
                z numerem, więc klikalne jest tylko to co widać.
            ───────────────────────────────────────────────────────────── */}
            {editing === c.id ? (
              <View style={styles.editRow}>
                <TextInput
                  value={tempNumber}
                  onChangeText={(t) =>
                    onTempNumberChange(t.replace(/[^0-9]/g, "").slice(0, 9))
                  }
                  keyboardType="number-pad"
                  style={styles.input}
                  autoFocus
                />
                <TouchableOpacity onPress={onSaveEdit}>
                  <Text style={{ fontSize: 18 }}>✔</Text>
                </TouchableOpacity>
              </View>
            ) : (
              // ZMIANA 4) — alignSelf: "flex-start" sprawia że TouchableOpacity
              // jest dokładnie tak szeroki jak tekst, nie rozciąga się na cały
              // wiersz
              <TouchableOpacity
                onPress={() => onStartEditNumber(c)}
                style={{ alignSelf: "flex-start" }}
              >
                <Text style={styles.number}>+48 {c.number}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* CALL */}
          <TouchableOpacity onPress={() => onCall(c.number)}>
            <Feather name="phone-call" size={18} color="black" />
          </TouchableOpacity>

          {/* EMOJI PICKER */}
          {emojiPickerFor === c.id && (
            <Animated.View
              style={[
                styles.emojiPicker,
                {
                  transform: [{ scale: scaleAnim }],
                  opacity: opacityAnim,
                },
              ]}
            >
              {emojiOptions.map((e) => (
                <TouchableOpacity
                  key={e}
                  onPress={(ev) => {
                    ev.stopPropagation();
                    onChangeEmoji(c.id, e);
                    onClosePicker();
                  }}
                >
                  <Text style={styles.emojiOption}>{e}</Text>
                </TouchableOpacity>
              ))}
            </Animated.View>
          )}
        </View>

        {isEditingList && (
          <TouchableOpacity
            onPress={() => onDeletePress(c.id)}
            style={styles.deleteBtn}
          >
            <Feather name="trash-2" size={18} color="black" />
          </TouchableOpacity>
        )}
      </View>
    );
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// GŁÓWNY KOMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);

  // ─────────────────────────────────────────────────────────────────────────
  // ZMIANA d) — FIX BUGA Z ASYNCSTORAGE
  // Dodajemy flagę `loaded`. Drugi useEffect (który zapisuje kontakty)
  // nie uruchomi się dopóki pierwszy (który wczytuje) nie skończy działania.
  // Bez tej flagi: przy starcie aplikacji contacts = [], co od razu
  // triggerowało drugi useEffect i nadpisywało storage pustą tablicą.
  // ─────────────────────────────────────────────────────────────────────────
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadContacts = async () => {
      const saved = await AsyncStorage.getItem("contacts");

      if (saved) {
        setContacts(JSON.parse(saved));
      } else {
        const defaultContacts = [
          { id: 1, name: "Mama", emoji: "👩", number: "123456789" },
          { id: 2, name: "Tata", emoji: "👨", number: "987654321" },
          { id: 3, name: "Babcia", emoji: "👵", number: "111222333" },
        ];
        setContacts(defaultContacts);
        await AsyncStorage.setItem(
          "contacts",
          JSON.stringify(defaultContacts)
        );
      }

      // ZMIANA d) — dopiero tutaj, po wczytaniu, ustawiamy flagę na true
      setLoaded(true);
    };

    loadContacts();
  }, []);

  useEffect(() => {
    // ZMIANA d) — jeśli dane jeszcze nie zostały wczytane, nie zapisuj
    if (!loaded) return;
    AsyncStorage.setItem("contacts", JSON.stringify(contacts));
  }, [contacts, loaded]);

  const [editing, setEditing] = useState<number | null>(null);
  const [tempNumber, setTempNumber] = useState("");

  // ZMIANA 3) — nowe stany do edycji imienia
  const [editingName, setEditingName] = useState<number | null>(null);
  const [tempName, setTempName] = useState("");

  const deleteContact = (id: number) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("👩");

  const [emojiPickerFor, setEmojiPickerFor] = useState<number | null>(null);
  const [isEditingList, setIsEditingList] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<number | null>(null);

  useEffect(() => {
    if (contactToDelete !== null) {
      popupScale.setValue(0.8);
      Animated.spring(popupScale, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    }
  }, [contactToDelete]);

  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const popupScale = useRef(new Animated.Value(0.8)).current;

  const addScale = useRef(new Animated.Value(1)).current;
  const backScale = useRef(new Animated.Value(1)).current;

  const pressIn = (anim: Animated.Value) => {
    Animated.spring(anim, { toValue: 0.95, useNativeDriver: true }).start();
  };
  const pressOut = (anim: Animated.Value) => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: true }).start();
  };

  const openPicker = (id: number) => {
    setEmojiPickerFor(id);
    scaleAnim.setValue(0.8);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closePicker = () => setEmojiPickerFor(null);

  const changeEmoji = (id: number, emoji: string) => {
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, emoji } : c)));
  };

  const toggleEditMode = () => setIsEditingList((prev) => !prev);

  const startEditNumber = (contact: Contact) => {
    setEditing(contact.id);
    setTempNumber(contact.number);
  };

  const saveEditNumber = () => {
    setContacts((prev) =>
      prev.map((c) =>
        c.id === editing ? { ...c, number: tempNumber.slice(0, 9) } : c
      )
    );
    setEditing(null);
    setTempNumber("");
  };

  // ZMIANA 3) — funkcje do edycji imienia
  const startEditName = (contact: Contact) => {
    setEditingName(contact.id);
    setTempName(contact.name);
  };

  const saveEditName = () => {
    if (!tempName.trim()) return; // nie zapisuj pustego imienia
    setContacts((prev) =>
      prev.map((c) =>
        c.id === editingName ? { ...c, name: tempName.trim() } : c
      )
    );
    setEditingName(null);
    setTempName("");
  };

  const call = async (number: string) => {
    if (!number) return;
    const url = `tel:+48${number}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
    } catch (e) {
      console.log("Błąd przy otwieraniu połączenia:", e);
    }
  };

  const addContact = () => {
    if (!newName) return;
    const newContact: Contact = {
      id: Date.now(),
      name: newName,
      emoji: newEmoji,
      number: "000000000",
    };
    setContacts((prev) => [...prev, newContact]);
    setNewName("");
    setNewEmoji("👩");
  };

  const handleEmojiPress = (id: number) => {
    if (emojiPickerFor === id) {
      setEmojiPickerFor(null);
    } else {
      openPicker(id);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {/* POPUP USUWANIA */}
      {contactToDelete !== null && (
        <View style={styles.popupOverlay}>
          <Animated.View
            style={[styles.popup, { transform: [{ scale: popupScale }] }]}
          >
            <Text style={{ fontWeight: "700", marginBottom: 10 }}>
              Usunąć kontakt?
            </Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                onPress={() => {
                  deleteContact(contactToDelete);
                  setContactToDelete(null);
                }}
                style={styles.popupBtn}
              >
                <Text>TAK</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setContactToDelete(null)}
                style={styles.popupBtn}
              >
                <Text>NIE</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      )}

      {emojiPickerFor !== null && (
        <Pressable style={StyleSheet.absoluteFill} onPress={closePicker} />
      )}

      <View style={styles.container}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={styles.title}>KONTAKTY</Text>
          <TouchableOpacity onPress={toggleEditMode}>
            <Text style={{ fontWeight: "700", fontSize: 14 }}>
              {isEditingList ? "GOTOWE" : "EDYTUJ"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 6 }}
        >
          {contacts.map((c) => (
            // ZMIANA e) — używamy komponentu ContactCard zamiast inline JSX
            // memo() wewnątrz ContactCard sprawia że re-render jest izolowany
            <ContactCard
              key={c.id}
              c={c}
              editing={editing}
              tempNumber={tempNumber}
              emojiPickerFor={emojiPickerFor}
              isEditingList={isEditingList}
              scaleAnim={scaleAnim}
              opacityAnim={opacityAnim}
              onEmojiPress={handleEmojiPress}
              onChangeEmoji={changeEmoji}
              onClosePicker={closePicker}
              onCall={call}
              onStartEditNumber={startEditNumber}
              onSaveEdit={saveEditNumber}
              onTempNumberChange={setTempNumber}
              onDeletePress={setContactToDelete}
              // ZMIANA 3)
              onStartEditName={startEditName}
              editingName={editingName}
              tempName={tempName}
              onTempNameChange={setTempName}
              onSaveNameEdit={saveEditName}
            />
          ))}

          {/* DODAJ KONTAKT */}
          <View style={styles.addCard}>
            <Text style={styles.addTitle}>Dodaj kontakt</Text>
            <TextInput
              placeholder="Imię"
              value={newName}
              onChangeText={setNewName}
              style={styles.inputAdd}
            />
            <View style={styles.emojiRow}>
              {emojiOptions.map((e) => (
                <TouchableOpacity key={e} onPress={() => setNewEmoji(e)}>
                  <Text style={{ fontSize: 22 }}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Animated.View style={{ transform: [{ scale: addScale }] }}>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={addContact}
                onPressIn={() => pressIn(addScale)}
                onPressOut={() => pressOut(addScale)}
                activeOpacity={1}
              >
                <Text style={{ fontWeight: "700" }}>+ DODAJ</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>

        {/* WRÓĆ */}
        <Animated.View style={{ transform: [{ scale: backScale }] }}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            onPressIn={() => pressIn(backScale)}
            onPressOut={() => pressOut(backScale)}
            activeOpacity={1}
          >
            <Feather name="arrow-left" size={18} color="black" />
            <Text style={styles.backText}>WRÓĆ</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingTop: 70,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 26,
    fontFamily: "Fredoka_700Bold",
    marginBottom: 20,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.button,
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#000",
    marginBottom: 1,
    marginHorizontal: 0,
    overflow: "visible",
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  emoji: {
    fontSize: 22,
    marginRight: 10,
  },
  emojiPicker: {
    position: "absolute",
    top: 40,
    left: 10,
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000",
    gap: 6,
    zIndex: 999,
  },
  emojiOption: {
    fontSize: 22,
  },
  name: {
    fontWeight: "700",
    fontSize: 16,
  },
  number: {
    fontSize: 15,
  },
  editRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#000",
    padding: 6,
    borderRadius: 6,
    fontSize: 16,
  },
  addCard: {
    marginTop: 20,
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#000",
    backgroundColor: "#fbb752",
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  addTitle: {
    fontWeight: "700",
    marginBottom: 10,
  },
  inputAdd: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#000",
    padding: 8,
    marginBottom: 10,
    borderRadius: 8,
  },
  deleteBtn: {
    marginLeft: 10,
    backgroundColor: theme.button,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000",
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  emojiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  addBtn: {
    backgroundColor: theme.button,
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#000",
  },
  popupOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  popup: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#000",
    alignItems: "center",
  },
  popupBtn: {
    backgroundColor: theme.button,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-end",
    backgroundColor: theme.button,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000",
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
  backText: {
    fontWeight: "700",
  },
});
