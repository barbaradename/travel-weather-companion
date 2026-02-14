import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "FAVORITE_CITIES_V1";

export async function getFavorites() {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function saveFavorites(list) {
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
}

export async function addFavorite(city) {
  const trimmed = city.trim();
  if (!trimmed) return [];

  const favorites = await getFavorites();
  const exists = favorites.some(
    (c) => c.toLowerCase() === trimmed.toLowerCase(),
  );

  const updated = exists ? favorites : [trimmed, ...favorites];
  await saveFavorites(updated);
  return updated;
}

export async function removeFavorite(city) {
  const favorites = await getFavorites();
  const updated = favorites.filter(
    (c) => c.toLowerCase() !== city.toLowerCase(),
  );
  await saveFavorites(updated);
  return updated;
}

export async function isFavorite(city) {
  const favorites = await getFavorites();
  return favorites.some((c) => c.toLowerCase() === city.trim().toLowerCase());
}
