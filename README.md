# Pogoda „tu i teraz” na podstawie lokalizacji telefonu

## Wybrane ćwiczenie

Projekt rozwija ćwiczenie **4.1 Pogoda „tu i teraz” na podstawie lokalizacji telefonu**.

## Cel aplikacji

Celem aplikacji jest pokazanie aktualnej pogody dla bieżącej lokalizacji użytkownika. Aplikacja pobiera współrzędne GPS telefonu, wysyła je do publicznego API pogodowego Open-Meteo, a następnie prezentuje aktualną temperaturę, prędkość wiatru, opad oraz prognozę godzinową na najbliższe 24 godziny.

## Dane z urządzenia

Aplikacja wykorzystuje lokalizację GPS urządzenia. Dane pobierane są przez bibliotekę `expo-location`.

Wykorzystywane dane:

- szerokość geograficzna,
- długość geograficzna.

Aplikacja najpierw prosi użytkownika o zgodę na lokalizację. Jeśli użytkownik odmówi, wyświetlany jest komunikat o braku uprawnień.

## Wykorzystane biblioteki i API

### Biblioteki

- `react`
- `react-native`
- `expo`
- `expo-location`

### API

Aplikacja korzysta z publicznego API:

- Open-Meteo Forecast API

Przykład zapytania generowanego przez aplikację:

```txt
https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m,wind_speed_10m,precipitation&hourly=temperature_2m,precipitation_probability,precipitation&forecast_days=2
```

## Przepływ danych w aplikacji

1. Po uruchomieniu aplikacja wywołuje funkcję `loadWeather()`.
2. Aplikacja prosi użytkownika o zgodę na dostęp do lokalizacji.
3. Po uzyskaniu zgody pobierane są współrzędne telefonu.
4. Współrzędne są przekazywane do adresu API Open-Meteo.
5. Aplikacja pobiera dane pogodowe z API.
6. Aktualna pogoda zapisywana jest w stanie `weather`.
7. Prognoza godzinowa wyliczana jest z danych `hourly` i ograniczana do 24 rekordów.
8. Dane są prezentowane w interfejsie przez komponenty `WeatherValue` i `HourlyForecastItem`.

## Obsługa błędów

Aplikacja obsługuje:

- odmowę dostępu do lokalizacji,
- problem z pobraniem lokalizacji,
- błąd połączenia z API,
- niekompletne dane zwrócone przez API,
- pustą listę prognozy.

## Własne rozszerzenia

Projekt zawiera rozszerzenia ponad minimum:

- ręczne odświeżanie danych przyciskiem `Odśwież pogodę`,
- prognoza godzinowa na 24 godziny,
- krótka interpretacja pogody, np. komunikat o deszczu, wietrze lub wysokiej temperaturze,
- informacja o godzinie ostatniej aktualizacji.

## Ograniczenia i napotkane problemy

- Aplikacja wymaga zgody użytkownika na lokalizację.
- Na emulatorze lub w przeglądarce lokalizacja może być niedokładna albo niedostępna.
- Dane pogodowe zależą od dostępności zewnętrznego API.
- Aplikacja nie zapisuje jeszcze ostatniego wyniku w pamięci trwałej urządzenia.
- Prognoza jest uproszczona i pokazuje tylko podstawowe parametry.

## Jak uruchomić

```bash
npm install
npm start
```

Projekt można uruchomić w środowisku Expo lub CodeSandbox React Native with Expo.

## Oddanie zadania

Projekt należy wrzucić do publicznego repozytorium GitHub/GitLab i przesłać sam link do repozytorium.
