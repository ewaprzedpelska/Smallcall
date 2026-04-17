import {
  Fredoka_400Regular,
  Fredoka_500Medium,
  Fredoka_700Bold,
} from "@expo-google-fonts/fredoka";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { PressStart2P_400Regular } from "@expo-google-fonts/press-start-2p";

import { Feather } from "@expo/vector-icons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { ImageBackground, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

const theme = {
  bg: "#FFECE8",
  button: "#f47356",
  accent: "#fbb752",
  text: "#1a1a1a",
  shadow: "#000",
};

export default function Index() {
const [number, setNumber] = useState("");
const [showExitBlock, setShowExitBlock] = useState(false);
const [num1, setNum1] = useState(0);
const [num2, setNum2] = useState(0);
const [answer, setAnswer] = useState("");
const [showSuccess, setShowSuccess] = useState(false);
const [error, setError] = useState(false);
  const deleteInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const startDeleting = () => {
    if (deleteInterval.current) clearInterval(deleteInterval.current);

    deleteInterval.current = setInterval(() => {
      setNumber((prev) => prev.slice(0, -1));
    }, 100);
  };

  const stopDeleting = () => {
    if (deleteInterval.current) clearInterval(deleteInterval.current);
    deleteInterval.current = null;
  };

  const handleCall = () => {
    if (!number) return;
    Linking.openURL(`tel:+48${number}`);
  };

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
    PressStart2P_400Regular,
    Fredoka_400Regular,
    Fredoka_500Medium,
    Fredoka_700Bold,
  });

  if (!fontsLoaded) return null;

  const keypad = [
    "1", "2", "3",
    "4", "5", "6",
    "7", "8", "9",
    "*", "0", "#",
  ];

  const rows: string[][] = [];
  keypad.forEach((key, i) => {
    const rowIndex = Math.floor(i / 3);
    if (!rows[rowIndex]) rows[rowIndex] = [];
    rows[rowIndex].push(key);
  });


const generateTask = () => {
  const a = Math.floor(Math.random() * 90) + 10;
  const b = Math.floor(Math.random() * 90) + 10;

  setNum1(a);
  setNum2(b);
  setAnswer("");
  setError(false);
};

const checkAnswer = () => {
  const correct = num1 + num2;

  if (parseInt(answer) === correct) {
    setShowExitBlock(false);
    setShowSuccess(true); // 👈 zamiast wychodzić
  } else {
    setError(true);
  }
};


    
 if (showSuccess) {
  return (
    <View style={styles.successContainer}>
      <Text style={styles.successText}>
        Piękny umysł! 🧠
      </Text>

      <Text style={styles.successSubtext}>
        Zamknij aplikację tak jak zawsze (•‿•)
      </Text>

      <TouchableOpacity
        onPress={() => setShowSuccess(false)}
        style={[styles.contactsBtn, styles.shadow, { marginTop: 30 }]}
      >
        <Text style={styles.contactsText}>← Chcę jeszcze podzwonić</Text>
      </TouchableOpacity>
    </View>
  );
}

return (
  <ImageBackground
    source={require("../../assets/callme17.jpg")}
    style={{ flex: 1 }}
    resizeMode="cover"
  >
    <View style={styles.container}>
      <Text style={styles.logo}></Text>

      <View style={{ height: 20 }} />

      <Text style={styles.screen}>
        +48 {number || "___ ___ ___"}
      </Text>
{showExitBlock && (
  <View style={styles.overlay}>
    <View style={styles.popup}>
      <Text style={{ fontSize: 18, marginBottom: 10 }}>
        Rozwiąż działanie:
      </Text>

      <Text style={{ fontSize: 24, marginBottom: 10 }}>
        {num1} + {num2} =
      </Text>

      <TextInput
        value={answer}
        onChangeText={setAnswer}
        keyboardType="number-pad"
        style={styles.input}
      />

      {error && (
        <Text style={{ color: "black", marginTop: 8 }}>
          Spróbuj jeszcze raz 🙂
        </Text>
      )}

      <View style={{ flexDirection: "row", gap: 10, marginTop: 15 }}>
  
  {/* OK */}
  <TouchableOpacity
    onPress={checkAnswer}
    style={[styles.popupBtn, { flex: 1 }]}
  >
    <Text>OK</Text>
  </TouchableOpacity>

  {/* X */}
  <TouchableOpacity
    onPress={() => {
      setShowExitBlock(false);
      setAnswer("");
      setError(false);
    }}
    style={[styles.popupBtn, { flex: 1 }]}
  >
    <Text>X</Text>
  </TouchableOpacity>

</View>
    </View>
  </View>
)}



      <View style={{ height: 20 }} />

      {/* KEYPAD */}
      <View style={styles.keypad}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.keyRow}>
            {row.map((n) => (
              <TouchableOpacity
                key={n}
                style={[styles.key, styles.shadow]}
                activeOpacity={0.7}
                onPress={() => {
                  Haptics.selectionAsync();
                  setNumber((prev) => {
                    if (prev.length >= 9) return prev;
                    return prev + n;
                  });
                }}
              >
                <Text style={styles.keyText}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>

      <View style={{ height: 25 }} />

      {/* BOTTOM ROW */}
      <View style={styles.bottomRow}>
        <TouchableOpacity
          style={[styles.callBtn, styles.shadow]}
          onPress={handleCall}
        >
          <Feather name="phone-call" size={18} color="black" />
          <Text style={styles.callText}>DZWOŃ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.backBtn, styles.shadow]}
          onPress={() => {
            Haptics.selectionAsync();
            setNumber((prev) => prev.slice(0, -1));
          }}
          onLongPress={startDeleting}
          onPressOut={stopDeleting}
        >
          <Text style={{ fontSize: 18 }}>⌫</Text>
        </TouchableOpacity>
      </View>

      {/* CONTACTS */}
      <TouchableOpacity
        onPress={() => {
          Haptics.selectionAsync();
          router.push("/contacts");
        }}
        style={[styles.contactsBtn, styles.shadow]}
      >
        <MaterialIcons name="emoji-people" size={22} color="black" />
        <Text style={styles.contactsText}>KONTAKTY</Text>
      </TouchableOpacity>
      {/* EXIT - pod kontaktami */}
<TouchableOpacity
  onPress={() => {
    generateTask();
    setShowExitBlock(true);
  }}
  style={[styles.exitBtn, styles.shadow]}
>
  <Text style={styles.exitText}>WYJDŹ</Text>
</TouchableOpacity>
    </View>
    </ImageBackground>
    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
    paddingHorizontal: 30,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: "center",
  },

  logo: {
    color: "#1a1a1a",
    fontSize: 25,
    textAlign: "center",
    fontFamily: "Fredoka_400Regular",
    marginBottom: 10,
    marginTop: 30,
  },

  screen: {
    color: "#1a1a1a",
    fontSize: 30,
    textAlign: "center",
    fontFamily: "Inter_500Medium",
    marginTop: 20,
  },

  keypad: {
    width: "100%",
    alignItems: "center",
    marginTop: 20,
  },

  keyRow: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    gap: 12,
    marginBottom: 12,
  },

  key: {
    width: 70,
    height: 70,
    backgroundColor: "#f47356",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#000",
  },

  keyText: {
    color: "#1a1a1a",
    fontSize: 22,
    fontFamily: "Fredoka_400Regular",
  },

  callBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: 60,
    backgroundColor: "#fbb752",
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000",
  },

  callText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#1a1a1a",
    marginLeft: 8,
  },

  contactsBtn: {
  flexDirection: "row",
  gap: 10,
  marginTop: 15,
  marginBottom: 10,
  padding: 15,
  width: "85%",
  backgroundColor: "#f47356",
  justifyContent: "center",
  alignItems: "center",
  borderRadius: 10,
  borderWidth: 2,
  borderColor: "#000",
},

  backBtn: {
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f47356",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000",
  },

  bottomRow: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 3,
    width: "85%",
  },

  contactsText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#1a1a1a",
  },
overlay: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.3)",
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
  width: "80%",
},
popupBtn: {
  backgroundColor: theme.button,
  paddingHorizontal: 12,
  paddingVertical: 10,
  borderRadius: 10,
  borderWidth: 2,
  borderColor: "#000",
  alignItems: "center",

  shadowColor: "#000",
  shadowOffset: { width: 4, height: 4 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 6,
},
input: {
  backgroundColor: "#fff",
  borderWidth: 2,
  borderColor: "#000",
  padding: 10,
  borderRadius: 8,
  width: "100%",
  textAlign: "center",
  fontSize: 20,
},
successContainer: {
  flex: 1,
  backgroundColor: "#43a26c",
  justifyContent: "center",
  alignItems: "center",
  padding: 30,
},

successText: {
  fontSize: 26,
  fontFamily: "Inter_700Bold",
  color: "white",
  textAlign: "center",
  marginBottom: 15,
},
exitBtn: {
  alignSelf: "flex-end",
  marginRight: 30,
  marginTop: 10,
  paddingVertical: 6,
  paddingHorizontal: 10,
  backgroundColor: "#fbb752",
  borderRadius: 10,
  borderWidth: 2,
  borderColor: "#000",
  flexDirection: "row",
  alignItems: "center",
},

exitText: {
  fontFamily: "Inter_700Bold",
  fontSize: 11,
  color: "#1a1a1a",
},
successSubtext: {
  fontSize: 16,
  fontFamily: "Inter_500Medium",
  color: "white",
  textAlign: "center",
},
  shadow: {
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
});