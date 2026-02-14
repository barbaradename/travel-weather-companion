import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Keyboard,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const SUGGESTIONS = [
  "Barcelona",
  "London",
  "São Paulo",
  "Paris",
  "Tokyo",
  "Rio",
];

export default function HomeScreen({ navigation }) {
  const [city, setCity] = useState("");

  function goToWeather(name) {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert("Type a city", "Please enter a city name.");
      return;
    }
    Keyboard.dismiss();
    navigation.navigate("Weather", { city: trimmed });
  }

  return (
    <LinearGradient
      colors={["#FF4D6D", "#5B8CFF", "#2DE2E6"]}
      start={{ x: 0.1, y: 0.1 }}
      end={{ x: 0.9, y: 0.9 }}
      style={styles.gradient}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Travel Weather</Text>
        <Text style={styles.subtitle}>
          Search a city to see current weather + forecast ✨
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Search</Text>

          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="e.g. Barcelona"
            placeholderTextColor="rgba(255,255,255,0.7)"
            autoCapitalize="words"
            style={styles.input}
            returnKeyType="search"
            onSubmitEditing={() => goToWeather(city)}
          />

          <TouchableOpacity
            onPress={() => goToWeather(city)}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={["#FFD166", "#FF7A00"]}
              start={{ x: 0.1, y: 0.2 }}
              end={{ x: 0.9, y: 0.8 }}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Search</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <Text style={styles.section}>Quick picks</Text>

        <View style={styles.chips}>
          {SUGGESTIONS.map((c) => (
            <TouchableOpacity
              key={c}
              style={styles.chip}
              onPress={() => goToWeather(c)}
            >
              <Text style={styles.chipText}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.footer}>
          Tip: save cities as Favorites on the Weather screen ⭐️
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1, padding: 20, paddingTop: 40 },
  title: { fontSize: 34, fontWeight: "900", color: "white" },
  subtitle: { marginTop: 6, opacity: 0.9, color: "white", marginBottom: 16 },

  card: {
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    marginBottom: 18,
  },
  cardTitle: {
    color: "white",
    fontWeight: "900",
    fontSize: 16,
    marginBottom: 10,
  },

  input: {
    backgroundColor: "rgba(0,0,0,0.18)",
    color: "white",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    fontSize: 16,
    marginBottom: 12,
  },

  button: {
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: "center",
  },
  buttonText: { color: "#111827", fontWeight: "900", fontSize: 16 },

  section: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "900",
    color: "white",
    marginBottom: 10,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10 },

  chip: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  chipText: { color: "white", fontWeight: "800" },

  footer: {
    marginTop: "auto",
    color: "rgba(255,255,255,0.9)",
    paddingVertical: 14,
  },
});
