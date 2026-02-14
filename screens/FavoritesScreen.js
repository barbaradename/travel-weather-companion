import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getFavorites, removeFavorite } from "../storage/favoritesStorage";

export default function FavoritesScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);

  async function load() {
    const list = await getFavorites();
    setFavorites(list);
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  function openCity(city) {
    navigation.navigate("Home", {
      screen: "Weather",
      params: { city },
    });
  }

  async function handleRemove(city) {
    Alert.alert("Remove favorite?", city, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          const updated = await removeFavorite(city);
          setFavorites(updated);
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Favorites</Text>

      {favorites.length === 0 ? (
        <Text style={styles.empty}>
          No favorites yet. Add one from Weather ⭐️
        </Text>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => openCity(item)}>
              <View>
                <Text style={styles.city}>{item}</Text>
                <Text style={styles.hint}>Tap to open weather</Text>
              </View>

              <TouchableOpacity onPress={() => handleRemove(item)}>
                <Text style={styles.remove}>Remove</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 12 },
  empty: { opacity: 0.7 },

  row: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  city: { fontSize: 16, fontWeight: "800" },
  hint: { fontSize: 12, opacity: 0.6, marginTop: 2 },

  remove: { color: "#ef4444", fontWeight: "800" },
  sep: { height: 10 },
});
