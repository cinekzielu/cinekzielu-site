# Modele 3D Alp i Tatr

Sekcja `/szczyty/dufourspitze#model-3d` pojawia się po wejściach, przed fotografiami z trzech dni. Przełącznik lat obejmuje też model powiązany z wejściem. Karta pobiera tylko statyczny podgląd z dostarczonego pakietu Cinek_Zielu_3D_React. Po kliknięciu przeglądarka otwiera okno dialogowe z lokalnym dokumentem `/alpy-3d/index.html#dufourspitze`. Zamknięcie usuwa ramkę. Matterhorn jest drugim widokiem terenu w tym samym oknie i pozostaje planem.

## Modele szwajcarskie

- © swisstopo, [swissALTI3D](https://www.swisstopo.admin.ch/en/height-model-swissalti3d). Według opisu paczki źródłem są kafle 2024, raster 2 m, CH1903+ / LV95, EPSG 2056. D.bin zawiera siatkę 601 × 401 na obszarze 6 × 4 km, M.bin 481 × 361 na obszarze 4 × 3 km. Wartości Uint16 są zapisane w decymetrach. Skala pionowa odpowiada poziomej.
- © swisstopo, podkłady z [WMS](https://wms.geo.admin.ch/) przycięte i przeskalowane w paczce. T to zdjęcia SWISSIMAGE, H to relief, N to LK25, S to atlas Siegfrieda z 1900 roku na współczesnej rzeźbie terenu. Zachować podpis źródła zgodnie z [warunkami swisstopo](https://www.swisstopo.admin.ch/en/terms-of-use-free-geodata-and-geoservices). Przeglądarka korzysta z lokalnych plików.
- Ślad w `ascent.json` pochodzi z dostarczonego modelu. Jest to podejście drugiego dnia etapu w `src/data/dufourTrack.json`, od pierwszej próbki w okolicy Monte Rosa Hütte do punktu przy szczycie. Brakującego odcinka od schroniska nie uzupełniano. Cztery wartości to lokalne położenie X i Y w metrach, wysokość terenu w metrach i postęp według odległości poziomej w zakresie 0–10 000. Odtwarzanie nie przedstawia rzeczywistego tempa. Na końcu wyświetlana jest wysokość szczytu 4634 m. Cały trzydniowy zapis i profil GPX pozostają w sekcji tras.
- W oknie wykorzystano logo i krój Cinek Zielu Abstract z projektu. Licencja Inter SIL OFL pozostaje w pliku index.html.

## Triglav, Grossglockner, Gerlach i Rysy

Modele są dostępne w atlasie, przy odpowiednich profilach GPX i na stronach szczytów. Wspólny rejestr w `src/data/summitTerrains.js` wiąże rok, trasę i opcjonalny dzień. Wybór Gerlacha na mapie bez roku domyślnie pokazuje grudzień 2026. Wszystkie trzy wejścia korzystają z tego samego podkładu satelitarnego. Zdjęcia satelitarne przedstawiają dzień przelotu, niezależnie od daty wejścia. W razie braku WebGL wyświetla się zapisany kadr modelu.

Dane źródłowe z [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/), wydanie 2021. Arkusze N46 E013, N47 E012, N49 E020. Model powierzchni ma rozdzielczość około 30 m. Siatki są interpolowane dwuliniowo w lokalnym odwzorowaniu poprzecznym Mercatora o skali 1, co 20 m. Wysokości w decymetrach zapisano jako Uint16 little-endian. Relief pochodzi z gradientu wysokości przy północno-zachodnim oświetleniu. Dwie kolejne warstwy to barwy wysokościowe i nachylenie obliczone z tego samego gradientu. Wygładzenie modelu szczególnie widać na graniach i przy szczytach. Wysokości na kartach i na końcu odtwarzania są wysokościami z rejestru szczytów.

Zdjęcia z [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) pochodzą z kanału TCI przeliczonego na tę samą siatkę w rozdzielczości 10 m. Identyfikatory scen, środek modelu WGS84 i zakresy indeksów w opublikowanych śladach (od zera, włącznie) podano w tabeli.

| Szczyt | Scena | Środek | Ślad GPS |
| --- | --- | --- | --- |
| Triglav | S2A_33TVM_20240825_0_L2A | 46.3945, 13.843 | triglav 0–771 |
| Grossglockner | S2B_32TQT_20240731_0_L2A | 47.048, 12.695 | grossglockner 0–888 |
| Gerlach | S2B_34UDV_20240814_0_L2A | 49.141, 20.125 | gerlach-2024 0–942, gerlach-zima-2025 0–1113 oraz gerlach-zima-2026 0–1224 |
| Rysy | S2B_34UDV_20240814_0_L2A | 49.1743, 20.095 | ganek-wysoka-rysy 1846–2366 |

Na Rysach pokazano część od Ganku przez Wysoką do wierzchołka granicznego. Punkty skrajne wyznaczono według najmniejszej odległości od punktów atlasu. Żaden odcinek nie łączy osobnych segmentów. Próbki zachowują kolejność i dystans z zapisu. Widok służy wyłącznie do oglądania. Dane pobierane są lokalnie po otwarciu widoku.

[Źródło i warunki Copernicus](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

Contains modified Copernicus Sentinel data 2024. Punkty szczytów © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL).

## Kontrole

Po zbudowaniu strony uruchomić `node scripts/check-summit-terrain.mjs`. Sprawdzić otwarcie widoku z mapy, profilu i strony szczytu, wybór roku Gerlacha, powrót do poprzedniego widoku, odtwarzanie śladu i zmianę podkładów. Matterhorn pozostaje planem bez śladu GPS.
