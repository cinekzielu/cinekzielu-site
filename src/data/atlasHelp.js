// Examples use existing atlas locations and years; no new journey data.
export const atlasHelpViews = [
  { label: 'Tatry · 2025', href: '/mapa?atlas=tatry&rok=2025' },
  { label: 'Alpy · 2026', href: '/mapa?atlas=alpy&rok=2026' },
  { label: 'Gerlach · 2025', href: '/mapa?atlas=gerlach&rok=2025' },
  { label: 'Rumunia · rower', href: '/mapa?atlas=romania&rok=2024&warstwy=rowery' },
]

export const atlasHelpTopics = [
  {
    title: 'Wybierz miejsce i rok',
    text: 'Wybierz kraj lub pasmo. Możesz też wpisać np. „Alpy Triglav” i wybrać rok wyprawy. W menu „Warstwy” połącz kilka kategorii miejsc. „Wyczyść” wyłącza warstwy, a „Wszystkie lata” usuwa filtr roku.',
  },
  {
    title: 'Otwórz materiały lub trasę',
    text: 'Na mapie terenu włącz „Zdjęcia”. Wybierz miniaturę, żeby obejrzeć zdjęcia z etapu lub całej wyprawy. Liczba oznacza kilka miejsc obok siebie. Kliknij ją, żeby przybliżyć mapę. Możesz też włączyć „Trasy GPX” i z listy tras otworzyć profil wysokości.',
    link: { label: 'Przejdź do katalogu tras', href: '/trasy' },
  },
  {
    title: 'Zachowaj kadr mapy',
    text: 'Na mapie terenu ustaw przybliżenie i podkład, a następnie wybierz „Kopiuj widok”. Link zachowuje miejsce, rok, filtry oraz kadr. Gdy kopiowanie jest niedostępne, skopiuj link z wyświetlonego pola.',
  },
  {
    title: 'Gdy nie widzisz materiałów',
    text: 'Wybierz wszystkie lata lub wyłącz filtr „Z materiałami”, jeśli jest widoczny. Nie każde miejsce ma zapis GPX. Gwiazda z opisem „w planach” oznacza cel, a nie zrealizowane wejście.',
  },
]
