import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { getCurrentWeather, getFiveDayForecast } from "../services/weatherApi";
import {
  addFavorite,
  removeFavorite,
  isFavorite,
} from "../storage/favoritesStorage";

function pickOnePerDay(list) {
  const byDate = {};
  for (const item of list) {
    const [date, time] = item.dt_txt.split(" ");
    if (!byDate[date]) byDate[date] = [];
    byDate[date].push({ ...item, time });
  }
  const dates = Object.keys(byDate).slice(0, 5);

  return dates.map((date) => {
    const candidates = byDate[date];
    let best = candidates[0];
    let bestDiff = Infinity;

    for (const c of candidates) {
      const hour = Number(c.time.split(":")[0]);
      const diff = Math.abs(hour - 12);
      if (diff < bestDiff) {
        best = c;
        bestDiff = diff;
      }
    }
    return { date, item: best };
  });
}

function getWeatherEmoji(main) {
  switch (main) {
    case "Clear":
      return "☀️";
    case "Clouds":
      return "☁️";
    case "Rain":
    case "Drizzle":
      return "🌧️";
    case "Thunderstorm":
      return "⛈️";
    case "Snow":
      return "❄️";
    default:
      return "🌤️";
  }
}

function getGradient(main) {
  switch (main) {
    case "Clear":
      return ["#FFB703", "#FB8500", "#FF006E"];
    case "Clouds":
      return ["#6D83F2", "#8EC5FC", "#E0C3FC"];
    case "Rain":
    case "Drizzle":
      return ["#00B4D8", "#0077B6", "#03045E"];
    case "Thunderstorm":
      return ["#111827", "#4C1D95", "#0F172A"];
    case "Snow":
      return ["#E2E8F0", "#CBD5E1", "#94A3B8"];
    default:
      return ["#5B8CFF", "#2DE2E6", "#FF4D6D"];
  }
}

function getVisitSuggestion(forecastDays) {
  if (!forecastDays?.length) return null;

  const scored = forecastDays.map(({ date, item }) => {
    const temp = item.main.temp;
    const main = item.weather[0].main;

    const isBadWeather = main === "Thunderstorm" || main === "Snow";
    const isRainy = main === "Rain" || main === "Drizzle";

    let score = 0;
    if (temp >= 15 && temp <= 28) score += 2;
    if (!isBadWeather) score += 1;
    if (!isRainy) score += 1;

    return { date, temp, main, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];

  let vibe = "Not ideal—pack accordingly ☔️";
  if (best.score >= 4) vibe = "Great conditions ✅";
  else if (best.score >= 3) vibe = "Decent conditions 🙂";

  return {
    title: `Best day: ${best.date}`,
    subtitle: `${getWeatherEmoji(best.main)} ${Math.round(best.temp)}°C • ${best.main}`,
    vibe,
  };
}

export default function WeatherScreen({ route }) {
  const { city } = route.params;

  const [current, setCurrent] = useState(null);
  const [forecastDays, setForecastDays] = useState([]);
  const [suggestion, setSuggestion] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favorite, setFavorite] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const [currentData, forecastData] = await Promise.all([
          getCurrentWeather(city),
          getFiveDayForecast(city),
        ]);

        const days = pickOnePerDay(forecastData.list);
        const fav = await isFavorite(currentData.name);
        const sug = getVisitSuggestion(days);

        if (isMounted) {
          setCurrent(currentData);
          setForecastDays(days);
          setFavorite(fav);
          setSuggestion(sug);

          Animated.parallel([
            Animated.timing(fade, {
              toValue: 1,
              duration: 350,
              useNativeDriver: true,
            }),
            Animated.timing(slide, {
              toValue: 0,
              duration: 350,
              useNativeDriver: true,
            }),
          ]).start();
        }
      } catch (e) {
        if (isMounted) setError(e.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fade.setValue(0);
    slide.setValue(10);
    setError("");
    setLoading(true);

    load();
    return () => {
      isMounted = false;
    };
  }, [city]);

  async function toggleFavorite() {
    if (!current?.name) return;

    try {
      if (favorite) {
        await removeFavorite(current.name);
        setFavorite(false);
        Alert.alert("Removed from favorites");
      } else {
        await addFavorite(current.name);
        setFavorite(true);
        Alert.alert("Added to favorites ⭐️");
      }
    } catch {
      Alert.alert("Error", "Could not update favorites.");
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading weather...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red", textAlign: "center" }}>{error}</Text>
      </View>
    );
  }

  const main = current.weather[0].main;
  const colors = getGradient(main);

  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0.1, y: 0.1 }}
      end={{ x: 0.9, y: 0.9 }}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Animated.View
          style={{ opacity: fade, transform: [{ translateY: slide }] }}
        >
          <Text style={styles.city}>{current.name}</Text>

          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={toggleFavorite}
          >
            <Text style={styles.favoriteText}>
              {favorite ? "★ Saved" : "☆ Add to Favorites"}
            </Text>
          </TouchableOpacity>

          <View style={styles.glassCard}>
            <Text style={styles.emoji}>{getWeatherEmoji(main)}</Text>
            <Text style={styles.temp}>{Math.round(current.main.temp)}°C</Text>
            <Text style={styles.description}>
              {current.weather[0].description}
            </Text>
            <Text style={styles.details}>
              Feels like {Math.round(current.main.feels_like)}°C • Humidity{" "}
              {current.main.humidity}%
            </Text>
          </View>

          {suggestion ? (
            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>Best time to visit</Text>
              <Text style={styles.tipMain}>{suggestion.title}</Text>
              <Text style={styles.tipSub}>{suggestion.subtitle}</Text>
              <Text style={styles.tipVibe}>{suggestion.vibe}</Text>
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>Next 5 Days</Text>

          {forecastDays.map(({ date, item }) => (
            <View key={date} style={styles.forecastRow}>
              <Text style={styles.date}>{date}</Text>
              <Text style={styles.rowTemp}>{Math.round(item.main.temp)}°C</Text>
              <Text style={styles.rowEmoji}>
                {getWeatherEmoji(item.weather[0].main)}
              </Text>
            </View>
          ))}
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 30 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  city: {
    fontSize: 30,
    fontWeight: "900",
    color: "white",
    textAlign: "center",
    marginTop: 10,
  },
  favoriteButton: { alignSelf: "center", marginBottom: 14 },
  favoriteText: { color: "white", fontWeight: "900" },

  glassCard: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 22,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    marginBottom: 14,
  },
  emoji: { fontSize: 52, marginBottom: 8 },
  temp: { fontSize: 48, fontWeight: "900", color: "white" },
  description: {
    fontSize: 16,
    textTransform: "capitalize",
    marginTop: 6,
    color: "white",
  },
  details: {
    fontSize: 13,
    opacity: 0.9,
    marginTop: 8,
    color: "white",
    textAlign: "center",
  },

  tipCard: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    marginBottom: 18,
  },
  tipTitle: { color: "white", fontWeight: "900", marginBottom: 8 },
  tipMain: { color: "white", fontSize: 16, fontWeight: "900", marginBottom: 4 },
  tipSub: { color: "white", opacity: 0.9, marginBottom: 6 },
  tipVibe: { color: "white", fontWeight: "800" },

  sectionTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 10,
  },

  forecastRow: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    marginBottom: 10,
  },
  date: { color: "white", fontWeight: "800" },
  rowTemp: { color: "white", fontWeight: "900" },
  rowEmoji: { fontSize: 18 },
});
