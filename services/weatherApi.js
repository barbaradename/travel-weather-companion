const API_KEY = "8a66ae8da68292c0cbc1696b7813a9fb";
export async function getCurrentWeather(city) {
  const q = encodeURIComponent(city.trim());

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${q}&units=metric&appid=${API_KEY}`,
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

export async function getFiveDayForecast(city) {
  const q = encodeURIComponent(city.trim());

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${q}&units=metric&appid=${API_KEY}`,
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}
