import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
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
    Vibration,
    View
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
// ContactCard Component - Memoized to prevent flicker when editing
// ─────────────────────────────────────────────────────────────────────────────
type ContactCardProps = {
  c: Contact;
  editing: number | null;
  tempName: string;
  tempNumber: string;
  emojiPickerFor: number | null;
  isEditingList: boolean;
  scaleAnim: Animated.Value;
  opacityAnim: Animated.Value;
  onEmojiPress: (id: number) => void;
  onChangeEmoji: (id: number, emoji: string) => void;
  onClosePicker: () => void;
  onCall: (number: string) => void;
  onStartEdit: (contact: Contact) => void;
  onSaveEdit: () => void;
  onTempNameChange: (text: string) => void;
  onTempNumberChange: (text: string) => void;
  onDeletePress: (id: number) => void;
  isDeleting: boolean;
};

const ContactCard = memo(
  ({
    c,
    editing,
    tempName,
    tempNumber,
    emojiPickerFor,
    isEditingList,
    scaleAnim,
    opacityAnim,
    onEmojiPress,
    onChangeEmoji,
    onClosePicker,
    onCall,
    onStartEdit,
    onSaveEdit,
    onTempNameChange,
    onTempNumberChange,
    onDeletePress,
    isDeleting,
  }: ContactCardProps & { isDeleting: boolean }) => {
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
            {editing === c.id && !isDeleting ? (
              <View>
                <View style={styles.editRow}>
                  <TextInput
                    value={tempName}
                    onChangeText={onTempNameChange}
                    style={styles.input}
                    autoFocus
                    placeholder="Imię"
                  />
                </View>
                <View style={styles.editRow}>
                  <TextInput
                    value={tempNumber}
                    onChangeText={(t) =>
                      onTempNumberChange(t.replace(/[^0-9]/g, "").slice(0, 9))
                    }
                    keyboardType="number-pad"
                    style={styles.input}
                    placeholder="Numer"
                  />
                  <TouchableOpacity onPress={onSaveEdit}>
                    <Text style={styles.okButton}>OK</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <>
                <TouchableOpacity 
                  onPress={() => !isDeleting && onStartEdit(c)}
                  disabled={isDeleting}
                >
                  <Text style={styles.name}>{c.name}</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => !isDeleting && onStartEdit(c)}
                  disabled={isDeleting}
                >
                  <Text style={styles.number}>+48 {c.number}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* CALL - With "ZADZWOŃ" text and bigger icon */}
          <TouchableOpacity 
            onPress={() => {
              Vibration.vibrate(10);
              onCall(c.number);
            }}
            style={styles.callButton}
          >
            <Text style={styles.callText}>ZADZWOŃ</Text>
            <Feather name="phone-call" size={24} color="black" />
          </TouchableOpacity>

          {/* 🔥 PICKER */}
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

export default function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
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
        await AsyncStorage.setItem("contacts", JSON.stringify(defaultContacts));
      }
      setLoaded(true);
    };

    loadContacts();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem("contacts", JSON.stringify(contacts));
  }, [contacts, loaded]);
  
  const [editing, setEditing] = useState<number | null>(null);
  const [tempName, setTempName] = useState("");
  const [tempNumber, setTempNumber] = useState("");
  
  const deleteContact = (id: number) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };
  
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("👩");

  const [emojiPickerFor, setEmojiPickerFor] = useState<number | null>(null);
  const [isEditingList, setIsEditingList] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<number | null>(null);
const [isDeleting, setIsDeleting] = useState(false);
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
    Animated.spring(anim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const pressOut = (anim: Animated.Value) => {
    Animated.spring(anim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const openPicker = (id: number) => {
    setEmojiPickerFor(id);

    scaleAnim.setValue(0.8);
    opacityAnim.setValue(0);

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closePicker = () => {
    setEmojiPickerFor(null);
  };

  const changeEmoji = (id: number, emoji: string) => {
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, emoji } : c))
    );
  };

  const toggleEditMode = () => {
    setIsEditingList((prev) => !prev);
  };

  const handleEmojiPress = (id: number) => {
    if (emojiPickerFor === id) {
      setEmojiPickerFor(null);
    } else {
      openPicker(id);
    }
  };

  const startEdit = (contact: Contact) => {
    setEditing(contact.id);
    setTempName(contact.name);
    setTempNumber(contact.number);
  };

  const saveEdit = () => {
    setContacts((prev) =>
      prev.map((c) =>
        c.id === editing ? { ...c, name: tempName, number: tempNumber.slice(0, 9) } : c
      )
    );
    setEditing(null);
    setTempName("");
    setTempNumber("");
  };

  const call = async (number: string) => {
    if (!number) return;
    const url = `tel:+48${number}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) await Linking.openURL(url);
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

  return (
    <View style={{ flex: 1 }}>
        {contactToDelete !== null && (
  <View style={styles.popupOverlay}>
    <Animated.View
  style={[
    styles.popup,
    { transform: [{ scale: popupScale }] }
  ]}
>
      <Text style={{ fontWeight: "700", marginBottom: 10 }}>
        Usunąć kontakt?
      </Text>

      <View style={{ flexDirection: "row", gap: 10 }}>
        
        {/* TAK */}
        <TouchableOpacity
          onPress={() => {
            deleteContact(contactToDelete);
            setContactToDelete(null);
            setIsDeleting(false);
          }}
          style={styles.popupBtn}
        >
          <Text>TAK</Text>
        </TouchableOpacity>

        {/* NIE */}
        <TouchableOpacity
          onPress={() => {
            setContactToDelete(null);
            setIsDeleting(false);
          }}
          style={styles.popupBtn}
        >
          <Text>NIE</Text>
        </TouchableOpacity>

      </View>
    </Animated.View>
  </View>
)}
        {emojiPickerFor !== null && (
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={closePicker}
      />
    )}
      <View style={styles.container}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
  <Text style={styles.title}>KONTAKTY</Text>

  <TouchableOpacity onPress={toggleEditMode}>
    <Text style={{ fontWeight: "700", fontSize: 14 }}>
      {isEditingList ? "GOTOWE" : "EDYTUJ"}
    </Text>
  </TouchableOpacity>
</View>

        <ScrollView contentContainerStyle={{ paddingBottom: 120, paddingHorizontal: 6 }}>
          {contacts.map((c) => (
            <ContactCard
              key={c.id}
              c={c}
              editing={editing}
              tempName={tempName}
              tempNumber={tempNumber}
              emojiPickerFor={emojiPickerFor}
              isEditingList={isEditingList}
              scaleAnim={scaleAnim}
              opacityAnim={opacityAnim}
              onEmojiPress={handleEmojiPress}
              onChangeEmoji={changeEmoji}
              onClosePicker={closePicker}
              onCall={call}
              onStartEdit={startEdit}
              onSaveEdit={saveEdit}
              onTempNameChange={setTempName}
              onTempNumberChange={setTempNumber}
              onDeletePress={(id) => {
                setContactToDelete(id);
                setIsDeleting(true);
              }}
              isDeleting={isDeleting}
            />
          ))}

          {/* ADD */}
          <View style={styles.addCard}>
            <Text style={styles.addTitle}>Dodaj kontakt</Text>

            <TextInput
              placeholder="Imię"
              placeholderTextColor="#999"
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
    onPress={() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      addContact();
    }}
    onPressIn={() => pressIn(addScale)}
    onPressOut={() => pressOut(addScale)}
    activeOpacity={1}
  >
              <Text style={{ fontWeight: "700" }}>+ DODAJ</Text>
            </TouchableOpacity></Animated.View>
          </View>
        </ScrollView>

        {/* BACK */}
        <Animated.View style={{ transform: [{ scale: backScale }] }}>
  <TouchableOpacity
    style={styles.backBtn}
    onPress={() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    }}
    onPressIn={() => pressIn(backScale)}
    onPressOut={() => pressOut(backScale)}
    activeOpacity={1}
  >
          <Feather name="arrow-left" size={18} color="black" />
          <Text style={styles.backText}>WRÓĆ</Text>
        </TouchableOpacity></Animated.View>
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

  elevation: 6, // Android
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

  callButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },

  callText: {
    fontSize: 13,
    fontWeight: "600",
    color: "black",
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
  okButton: {
    fontWeight: "700",
    fontSize: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#fff",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#000",
    overflow: "hidden",
  },
});