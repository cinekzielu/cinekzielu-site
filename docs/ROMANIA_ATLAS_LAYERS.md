# Rumunia 2024 i warstwy atlasu

## Relacja

Strona `/wyprawy/rumunia-2024` zachowuje adres i odnośnik `#zdjecia`. Dziewięć rozdziałów ma identyfikatory `#rumunia-<id miejsca>`. Oś czasu korzysta z istniejących 30 zdjęć z telefonu w kolejności wykonania, od 6 do 12 lipca. Zdjęcie z pakowania jest osobno. Cały wyjazd trwał od 5 do 14 lipca 2024.

`romaniaPlaces.js` zawiera publiczne punkty odniesienia z odnośnikami do OpenStreetMap. Zdjęcia i ich daty potwierdzają odwiedziny. Znaczniki dróg wskazują charakterystyczne miejsca w okolicy. Podział na etapy w `romaniaStory.js` grupuje też zdjęcia z drogi tego samego dnia. Nie udostępniamy współrzędnych zdjęć.

Nie ma zapisu przejazdu. Nie łączyć znaczników linią ani nie podawać dystansu i przewyższeń ze szkicu. Po otrzymaniu GPX sprawdzić, czy to zarejestrowane aktywności, ich daty, granice etapów i przerwy w zapisie. Przed wyświetleniem sprawdzić prywatność początku i końca każdego odcinka.

## Atlas

- Bez `warstwy` działa standardowy atlas. Parametr przyjmuje listę oddzieloną przecinkami. Działa na stronie głównej, w pełnym atlasie oraz przy kopiowaniu widoku.
- `szczyty` korzysta z rejestru zdobytych szczytów, `plany` obejmuje Matterhorn, `3d` używa katalogu modeli. Plan nie jest wejściem.
- `rowery` obejmuje dziewięć miejsc z Rumunii. `zdjecia` obejmuje miejsca powiązane z galeriami i fotografiami z wypraw. Same kadry filmowe nie wystarczają.
- `trasy` wczytuje geometrię na żądanie po wejściu na mapę terenu. Atlas zachowuje odrębne odcinki GPX. Liczba powiązanych miejsc nie odpowiada wprost liczbie aktywności. Jeden ślad może dotyczyć kilku szczytów, a niektóre przejścia nie mają szczytu.
- Warstwy łączą się przez sumę zbiorów. Rok ogranicza wyniki. „Wyczyść” wyłącza warstwy, nie usuwa wyboru roku.

## Sprawdzenie

Po `npm run build` uruchomić `node scripts/check-romania-story.mjs`, `node scripts/check-romania-map.mjs`, `node scripts/check-atlas-layers.mjs`, `node scripts/check-sharing.mjs` i `node scripts/check-prerender.mjs`. W przeglądarce sprawdzić oba kierunki przejścia między relacją i atlasem, wybór etapu na telefonie, przełączanie warstw, rok, Wstecz i odtworzenie skopiowanego widoku.
