import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View
} from "react-native";
import * as Location from "expo-location";

function WeatherValue({ label, value, unit }) {
  return (
    <View style={styles.valueCard}>
      <Text style={styles.valueLabel}>{label}</Text>
      <Text style={styles.valueText}>
        {value ?? "brak danych"} {value !== null && value !== undefined ? unit : ""}
      </Text>
    </View>
  );
}

function HourlyForecastItem({ time, temperature, precipitationProbability, precipitation }) {
  const formattedHour = new Date(time).toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <View style={styles.forecastItem}>
      <Text style={styles.forecastHour}>{formattedHour}</Text>
      <Text style={styles.forecastText}>{temperature}°C</Text>
      <Text style={styles.forecastSubText}>Opad: {precipitation} mm</Text>
      <Text style={styles.forecastSubText}>Szansa: {precipitationProbability}%</Text>
    </View>
  );
}

function buildWeatherUrl(latitude, longitude) {
  return (
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    "&current=temperature_2m,wind_speed_10m,precipitation" +
    "&hourly=temperature_2m,precipitation_probability,precipitation" +
    "&forecast_days=2"
  );
}

function getWeatherComment(currentWeather) {
  if (!currentWeather) {
    return "Brak danych do interpretacji pogody.";
  }

  const temperature = currentWeather.temperature_2m;
  const wind = currentWeather.wind_speed_10m;
  const precipitation = currentWeather.precipitation;

  if (precipitation > 0) {
    return "Warto zabrać parasol lub kurtkę przeciwdeszczową.";
  }

  if (wind >= 30) {
    return "Jest dość wietrznie, więc odczuwalna temperatura może być niższa.";
  }

  if (temperature >= 25) {
    return "Warunki są ciepłe — pamiętaj o wodzie i ochronie przed słońcem.";
  }

  return "Warunki wyglądają stabilnie na krótkie wyjście.";
}

export default function App() {
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState("unknown");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  async function loadWeather() {
    try {
      setLoading(true);
      setError("");

      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        setPermissionStatus("denied");
        setError("Nie udzielono zgody na dostęp do lokalizacji.");
        setLoading(false);
        return;
      }

      setPermissionStatus("granted");

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });

      const { latitude, longitude } = currentLocation.coords;
      setLocation({ latitude, longitude });

      const response = await fetch(buildWeatherUrl(latitude, longitude));

      if (!response.ok) {
        throw new Error(`Błąd połączenia z API pogody: ${response.status}`);
      }

      const data = await response.json();

      if (!data.current || !data.hourly) {
        throw new Error("API nie zwróciło kompletnych danych pogodowych.");
      }

      setWeather(data);
      setLastUpdated(new Date());
    } catch (caughtError) {
      setError(caughtError.message || "Wystąpił nieznany błąd.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWeather();
  }, []);

  const next24Hours = useMemo(() => {
    if (!weather?.hourly?.time) {
      return [];
    }

    return weather.hourly.time.slice(0, 24).map((time, index) => ({
      id: `${time}-${index}`,
      time,
      temperature: weather.hourly.temperature_2m[index],
      precipitationProbability: weather.hourly.precipitation_probability[index],
      precipitation: weather.hourly.precipitation[index]
    }));
  }, [weather]);

  const current = weather?.current;
  const comment = getWeatherComment(current);

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        data={next24Hours}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.title}>Pogoda tu i teraz</Text>
              <Text style={styles.subtitle}>
                Aplikacja pobiera lokalizację telefonu i pokazuje aktualną pogodę oraz prognozę godzinową.
              </Text>
            </View>

            {loading && (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" />
                <Text style={styles.loadingText}>Pobieranie lokalizacji i pogody...</Text>
              </View>
            )}

            {error.length > 0 && (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>Wystąpił problem</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {permissionStatus === "denied" && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                  Aby aplikacja mogła działać, włącz dostęp do lokalizacji w ustawieniach urządzenia.
                </Text>
              </View>
            )}

            {location && (
              <View style={styles.locationBox}>
                <Text style={styles.sectionTitle}>Lokalizacja</Text>
                <Text style={styles.locationText}>
                  Szerokość: {location.latitude.toFixed(4)}
                </Text>
                <Text style={styles.locationText}>
                  Długość: {location.longitude.toFixed(4)}
                </Text>
              </View>
            )}

            {current && (
              <View style={styles.currentWeatherBox}>
                <Text style={styles.sectionTitle}>Aktualna pogoda</Text>

                <View style={styles.valuesGrid}>
                  <WeatherValue
                    label="Temperatura"
                    value={current.temperature_2m}
                    unit="°C"
                  />
                  <WeatherValue
                    label="Wiatr"
                    value={current.wind_speed_10m}
                    unit="km/h"
                  />
                  <WeatherValue
                    label="Opad"
                    value={current.precipitation}
                    unit="mm"
                  />
                </View>

                <View style={styles.commentBox}>
                  <Text style={styles.commentTitle}>Interpretacja</Text>
                  <Text style={styles.commentText}>{comment}</Text>
                </View>

                {lastUpdated && (
                  <Text style={styles.updatedText}>
                    Ostatnia aktualizacja:{" "}
                    {lastUpdated.toLocaleTimeString("pl-PL", {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </Text>
                )}
              </View>
            )}

            <Pressable
              onPress={loadWeather}
              style={({ pressed }) => [
                styles.refreshButton,
                pressed && styles.refreshButtonPressed
              ]}
              disabled={loading}
            >
              <Text style={styles.refreshButtonText}>
                {loading ? "Odświeżanie..." : "Odśwież pogodę"}
              </Text>
            </Pressable>

            <Text style={styles.sectionTitle}>Prognoza na najbliższe 24 godziny</Text>
          </View>
        }
        renderItem={({ item }) => (
          <HourlyForecastItem
            time={item.time}
            temperature={item.temperature}
            precipitationProbability={item.precipitationProbability}
            precipitation={item.precipitation}
          />
        )}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.emptyText}>
              Brak prognozy do wyświetlenia. Spróbuj odświeżyć dane.
            </Text>
          ) : null
        }
        contentContainerStyle={styles.content}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f4f6fb"
  },
  content: {
    padding: 20,
    paddingBottom: 36
  },
  header: {
    marginBottom: 18
  },
  title: {
    fontSize: 31,
    fontWeight: "800",
    color: "#101828"
  },
  subtitle: {
    marginTop: 8,
    color: "#667085",
    fontSize: 15,
    lineHeight: 22
  },
  loadingBox: {
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e4e7ec"
  },
  loadingText: {
    marginTop: 10,
    color: "#475467",
    fontWeight: "600"
  },
  errorBox: {
    backgroundColor: "#fee2e2",
    padding: 16,
    borderRadius: 16,
    marginBottom: 14
  },
  errorTitle: {
    color: "#991b1b",
    fontWeight: "800",
    marginBottom: 4
  },
  errorText: {
    color: "#991b1b",
    lineHeight: 20
  },
  warningBox: {
    backgroundColor: "#fff7ed",
    padding: 16,
    borderRadius: 16,
    marginBottom: 14
  },
  warningText: {
    color: "#9a3412",
    lineHeight: 20,
    fontWeight: "600"
  },
  locationBox: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e4e7ec"
  },
  locationText: {
    color: "#475467",
    fontWeight: "600",
    marginTop: 3
  },
  currentWeatherBox: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e4e7ec"
  },
  sectionTitle: {
    fontSize: 20,
    color: "#101828",
    fontWeight: "800",
    marginBottom: 12,
    marginTop: 4
  },
  valuesGrid: {
    gap: 10
  },
  valueCard: {
    backgroundColor: "#f9fafb",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e4e7ec"
  },
  valueLabel: {
    color: "#667085",
    fontWeight: "700",
    marginBottom: 4
  },
  valueText: {
    color: "#101828",
    fontSize: 23,
    fontWeight: "800"
  },
  commentBox: {
    marginTop: 14,
    padding: 14,
    backgroundColor: "#eef4ff",
    borderRadius: 14
  },
  commentTitle: {
    color: "#3538cd",
    fontWeight: "800",
    marginBottom: 4
  },
  commentText: {
    color: "#3538cd",
    lineHeight: 20
  },
  updatedText: {
    marginTop: 12,
    color: "#667085",
    fontWeight: "600"
  },
  refreshButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 18
  },
  refreshButtonPressed: {
    opacity: 0.8
  },
  refreshButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "800"
  },
  forecastItem: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e4e7ec"
  },
  forecastHour: {
    fontSize: 18,
    color: "#101828",
    fontWeight: "800"
  },
  forecastText: {
    marginTop: 5,
    fontSize: 20,
    color: "#2563eb",
    fontWeight: "800"
  },
  forecastSubText: {
    marginTop: 3,
    color: "#667085",
    fontWeight: "600"
  },
  emptyText: {
    color: "#667085",
    textAlign: "center",
    marginTop: 20,
    lineHeight: 22
  }
});
