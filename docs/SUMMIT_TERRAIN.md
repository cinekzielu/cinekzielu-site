# Dufourspitze w 3D

Sekcja `/szczyty/dufourspitze#model-3d` pojawia się po wejściach, przed fotografiami z trzech dni. Przełącznik lat obejmuje też model powiązany z wejściem. Karta pobiera tylko statyczny podgląd z dostarczonego pakietu Cinek_Zielu_3D_React. Po kliknięciu przeglądarka otwiera okno dialogowe z lokalnym dokumentem `/alpy-3d/index.html#dufourspitze`. Zamknięcie usuwa ramkę. Matterhorn jest drugim widokiem terenu w tym samym oknie i pozostaje planem.

## Pochodzenie danych

- © swisstopo, [swissALTI3D](https://www.swisstopo.admin.ch/en/height-model-swissalti3d). Według opisu paczki źródłem są kafle 2024, raster 2 m, CH1903+ / LV95, EPSG 2056. D.bin zawiera siatkę 601 × 401 na obszarze 6 × 4 km, M.bin 481 × 361 na obszarze 4 × 3 km. Wartości Uint16 są zapisane w decymetrach. Skala pionowa odpowiada poziomej.
- © swisstopo, podkłady z [WMS](https://wms.geo.admin.ch/) przycięte i przeskalowane w paczce. T to zdjęcia SWISSIMAGE, H to relief, N to LK25, S to atlas Siegfrieda z 1900 roku na współczesnej rzeźbie terenu. Zachować podpis źródła zgodnie z [warunkami swisstopo](https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices). Przeglądarka korzysta z lokalnych plików.
- Ślad w `ascent.json` pochodzi z dostarczonego modelu. Jest to podejście drugiego dnia etapu w `src/data/dufourTrack.json`, od pierwszej próbki w okolicy Monte Rosa Hütte do punktu przy szczycie. Brakującego odcinka od schroniska nie uzupełniano. Cztery wartości to lokalne położenie X i Y w metrach, wysokość terenu w metrach i postęp według odległości poziomej w zakresie 0–10 000. Odtwarzanie nie przedstawia rzeczywistego tempa. Na końcu wyświetlana jest wysokość szczytu 4634 m. Cały trzydniowy zapis i profil GPX pozostają w sekcji tras.
- W oknie wykorzystano logo i krój Cinek Zielu Abstract z projektu. Licencja Inter SIL OFL pozostaje w pliku index.html.

## Rozszerzenie

Nowe pasmo może korzystać z własnego dokumentu modelu. W `summitTerrains` w komponencie SummitTerrain należy wskazać rok potwierdzonego wejścia, krótki opis, podgląd i adres dokumentu. Dodając szczyt do wspólnego widoku Alp, trzeba również przygotować jego siatkę, tekstury, źródła i punkty orientacyjne w układzie modelu. Ślad musi odpowiadać konkretnemu przejściu. Po dodaniu modelu zaktualizować dozwolone strony w teście.

## Kontrole

Po `npm run build` uruchomić `node scripts/check-summit-terrain.mjs`. W przeglądarce sprawdzić otwarcie i zamknięcie okna, powrót fokusu, odtwarzanie i suwak, wszystkie podkłady, warstwice, obrót, powiększenie, widok pełnoekranowy i zmianę szczytu. Przeglądarka bez WebGL 2 pokazuje dostarczoną ilustrację zastępczą.
