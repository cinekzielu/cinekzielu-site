# Studio fotografii

Pod adresem `/fotografia/sciana` można obejrzeć wystawę lub ułożyć własną ścianę z fotografii Marcina Zielińskiego. Oba tryby są dostępne z menu Fotografia i ze strony portfolio.

## Spacer 3D

Wystawa obejmuje Alpy, Tatry, Sycylię i Hungaroring. Odwiedzający obraca widok między ścianami i może podejść do kolejnych ramek. Kliknięcie zdjęcia otwiera tę samą przeglądarkę, która działa w galeriach. Perspektywę i ruch kamery obsługuje CSS. Wybór ścian i zbliżeń działa także przy ograniczonym ruchu.

„Ułóż ramki” otwiera edytor. „Zobacz w 3D” pokazuje wynik na dodatkowej ścianie „Mój układ”. Dotychczasowy parametr `?uklad=` zachowuje format. Bezpośrednie przejście do edytora jest dostępne przez `#kompozycja`.

## Tapety

Na `/fotografia#tapety` każdy z pięciu motywów ma osobne zdjęcia na telefon (1080 × 1920) i komputer (1920 × 1080). Przeglądarka przygotowuje JPG po wybraniu pobierania. Logo jest opcjonalne. Zegar jest częścią podglądu telefonu i nie trafia do pliku.

Dobór zdjęć i zgodność układów można sprawdzić poleceniami `node scripts/check-photo-exhibition.mjs`, `node scripts/check-photo-wall.mjs` i `node scripts/check-wallpapers.mjs`.

## Edytor

- Biblioteka korzysta z rzeczywistych, już opublikowanych fotografii portfolio; nie dodaje nowych zdjęć ani nie zmienia ich tożsamości w galeriach.
- Gotowe kompozycje oraz ręczne rozmieszczanie ramek pomagają dobrać zestaw. Kolor ściany, kolor ram i passe-partout zmieniają podgląd.
- Formaty oznaczają preferowane wymiary fotografii. Wizualizacja ma charakter poglądowy; nie potwierdza dostępności odbitek ani dopuszczalnego rozmiaru druku dla konkretnego pliku.
- Zapis układu jest lokalny dla przeglądarki. Nie ma kont, serwera zamówień ani synchronizacji między urządzeniami.
- Link odtwarza wyłącznie ustawienia konfiguratora. Identyfikatory fotografii, formaty, kolory, liczba ramek i położenia przechodzą walidację; adresy obrazów i kod HTML z linku nie są przyjmowane.
- Zapytanie przygotowuje wiadomość do rzeczywistego kontaktu autora. Użytkownik sam ją wysyła; kliknięcie nie składa zamówienia.

Nie wprowadzono cen, płatności, koszyka, stanów magazynowych ani obietnic dostępności wydruków. Warunki sprzedaży i przygotowanie plików do druku wymagają osobnego etapu.

## Archiwalne testy pierwszej wersji edytora

Przeprowadzone kontrole (5 listopada 2026): `npm run build`, `check-photo-wall.mjs`, `check-photography-refresh.mjs`, `check-browse-memory.mjs`, `check-prerender.mjs`, `check-release.mjs`, `check-photo-film-separation.mjs` oraz `git diff --check` — PASS. Prerender obejmuje 57 stron i 404 widoki udostępniania.

W przeglądarce sprawdzono wybór kolekcji i podmianę fotografii, presety, kolory, format pionowy, dodanie szóstej ramki i limit, blokadę usunięcia ostatniej ramki, przesuwanie wskaźnikiem i strzałkami, odtworzenie zapisu i linku, fallback po błędnym linku, ręczne kopiowanie przy niedostępnym schowku oraz treść zapytania (bez wysyłania wiadomości). Mobilny skrót do podglądu zachowuje ręczne zmiany także po zdarzeniu `popstate` wywołanym przez kotwicę.

Sprawdzono szerokości kontenera 320/390/768/1280 px: brak poziomego przepełnienia dokumentu. Wąskie widoki badano w iframe, a przeciąganie wskaźnikiem myszy; nie wykonano testu na fizycznym ekranie dotykowym ani z czytnikiem ekranu. Odmowę dostępu do localStorage obsługuje `try/catch`; nie wymuszano jej w przeglądarce.

Podgląd HTTP ujawnił istniejące wywołanie `crypto.randomUUID()` zatrzymujące start całej strony poza bezpiecznym kontekstem. Identyfikatory historii otrzymały fallback oraz test regresji. Vite dopuszcza wyłącznie dodatkowy host deweloperski `terminal.local`; konfiguracja hostingu produkcyjnego nie uległa zmianie. Build zgłasza ostrzeżenie o rozmiarze głównego pakietu JavaScript (około 517 kB przed gzip).

Zmiana jest przygotowana do przeglądu na osobnej gałęzi. Publikacja na produkcyjnej domenie pozostaje do zatwierdzenia przez użytkownika zgodnie z wcześniejszym ustaleniem.
