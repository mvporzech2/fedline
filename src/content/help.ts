import type { Locale } from "@/lib/i18n";

/** Lines starting with "• " render as list items. */
export type HelpArticle = { id: string; t: string; body: string[] };
export type HelpCategory = { id: string; t: string; d: string; icon: string; articles: HelpArticle[] };

const ICON = {
  start: "M12 2 4 6v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V6l-8-4Zm-1 14-4-4 1.4-1.4L11 13.2l5.6-5.6L18 9l-7 7Z",
  customize: "M19.4 3.6a2 2 0 0 1 0 2.8L11 14.8 9.2 13l8.4-8.4a2 2 0 0 1 1.8-1Zm-11.6 11c1.4 0 2.6 1.2 2.6 2.6C10.4 19.8 8.3 21 5 21c1-1 1-2.3 1-3.6 0-1.6.8-2.8 1.8-2.8Z",
  discord: "M20 4.6A17 17 0 0 0 15.7 3l-.5 1a15.6 15.6 0 0 0-6.4 0l-.5-1A17 17 0 0 0 4 4.6C1.3 8.6.6 12.5 1 16.4a17 17 0 0 0 5.2 2.6l1.1-1.8c-.6-.2-1.2-.5-1.7-.8l.4-.3a12 12 0 0 0 12 0l.4.3-1.7.8 1.1 1.8a17 17 0 0 0 5.2-2.6c.5-4.5-.8-8.4-3-11.8ZM8.5 14c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z",
  premium: "M5 16 3 5l5.5 4L12 3l3.5 6L21 5l-2 11H5Zm0 2h14v3H5v-3Z",
  account: "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z",
  problems: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5h2v7h-2V7Zm0 9h2v2h-2v-2Z",
};

const pl: HelpCategory[] = [
  {
    id: "start", t: "Pierwsze kroki", d: "Logowanie, tworzenie strony i link", icon: ICON.start,
    articles: [
      { id: "login", t: "Jak się zalogować", body: [
        "Wejdź na fedline.pl/panel i kliknij „Kontynuuj przez Discorda”. Discord zapyta, czy pozwalasz FedLine odczytać Twój nick i avatar – zatwierdź.",
        "Nie zakładasz osobnego konta i nie ustawiasz hasła. Nie mamy dostępu do Twoich wiadomości ani serwerów.",
      ] },
      { id: "create", t: "Tworzenie strony", body: [
        "Po pierwszym logowaniu kliknij „Stwórz swoje BIO” i wpisz końcówkę linku, np. fedline.pl/nick.",
        "• Do 10 znaków: małe litery a–z, cyfry, kropka, myślnik i podkreślnik.",
        "• Dostępność sprawdzamy na bieżąco – zielona kropka znaczy, że link jest wolny.",
        "• Niektóre końcówki są zarezerwowane, np. panel, admin, help.",
        "Możesz też zająć link prosto ze strony głównej – wpisz go w polu na górze i kliknij „Zajmij link”.",
      ] },
      { id: "change-link", t: "Zmiana linku", body: [
        "Wejdź w Konto → Ustawienia → Link do strony, wpisz nową końcówkę i kliknij „Zmień link”.",
        "Stary link od razu staje się wolny i może go zająć ktoś inny. Pamiętaj, żeby podmienić link wszędzie, gdzie go wkleiłeś.",
      ] },
      { id: "share", t: "Gdzie wkleić link i kod QR", body: [
        "Link najlepiej działa w bio na TikToku, Instagramie, YouTube i w profilu Discorda (sekcja „O mnie”).",
        "W Konto → Przegląd znajdziesz kod QR z logo FedLine. Pobierz go jako PNG i użyj na overlayu streama, naklejce czy plakacie.",
        "Przycisk kopiowania obok linku na górze panelu kopiuje pełny adres.",
      ] },
    ],
  },
  {
    id: "customize", t: "Dostosowywanie", d: "Pliki, muzyka, efekty i wygląd", icon: ICON.customize,
    articles: [
      { id: "files", t: "Tło, baner, avatar i kursor", body: [
        "Wszystkie pliki wgrywasz w Dostosuj → Pliki. Przeciągnij plik na pole albo kliknij, żeby go wybrać.",
        "• Tło: JPG, PNG, GIF, WebP, MP4 lub WebM, do 25 MB.",
        "• Baner: obraz lub GIF, do 8 MB. Możesz też użyć banera z Discorda.",
        "• Avatar: obraz lub GIF, do 5 MB. Bez avatara używamy tego z Discorda.",
        "• Kursor: PNG lub GIF, najlepiej 32×32 px, do 1 MB.",
        "Wymiana pliku usuwa poprzedni z serwera, więc nie zajmujesz miejsca starymi wersjami.",
      ] },
      { id: "music", t: "Muzyka i playlista", body: [
        "W Dostosuj → Pliki → Playlista dodasz do 5 utworów (MP3, OGG, WAV, M4A, do 10 MB każdy). Każdy może mieć własną okładkę i tytuł.",
        "Kolejność zmieniasz strzałkami. Przy kilku utworach wybierzesz odtwarzanie po kolei lub losowo.",
        "W Dostosuj → Efekty możesz włączyć „Reaguj na muzykę” – karta i efekty tła pulsują w rytm – oraz wizualizer.",
        "Domyślną głośność ustawisz w Dodatkach. Odwiedzający może ją zmienić w odtwarzaczu.",
      ] },
      { id: "effects", t: "Efekty tła i nicku", body: [
        "Dostosuj → Efekty: 7 efektów tła (iskry, cząsteczki, śnieg, deszcz, gwiazdy, matrix) i 7 efektów nicku (poświata, glitch, tęcza, połysk, maszyna do pisania, iskierki).",
        "Gradient na nicku ustawisz z 2 lub 3 kolorów. Czcionkę nicku wybierzesz spośród 8 krojów, m.in. Pixel, Odręczna i Glitch.",
        "Przyciemnienie i rozmycie tła pomagają, gdy tekst słabo widać na jasnym obrazie.",
      ] },
      { id: "look", t: "Kolory, układ i motywy", body: [
        "Dostosuj → Kolory: gotowe zestawy albo własny kolor akcentu, tekstu, karty i tła.",
        "Dostosuj → Układ: 4 układy karty (Karta, Minimal, Dzielony, Stos), wyrównanie, czcionka, zaokrąglenie, rozmycie szkła, przechylanie 3D i świecąca ramka.",
        "Dostosuj → Motywy zmienia cały wygląd jednym kliknięciem. Twoje pliki i teksty zostają.",
        "Swój wygląd możesz skopiować jako kod (zaczyna się od FLT1.) i wysłać znajomemu. Wkleja go w „Użyj czyjegoś wyglądu”.",
      ] },
      { id: "extras", t: "Ekran wejścia, tytuł karty i liczniki", body: [
        "Ekran „kliknij, aby wejść” jest potrzebny, żeby muzyka mogła ruszyć – przeglądarki blokują dźwięk przed pierwszym kliknięciem. Możesz zmienić jego tekst.",
        "W Dodatkach ustawisz tytuł karty przeglądarki z animacją (przewijanie, pisanie, mruganie) i avatar jako ikonkę karty.",
        "Licznik wyświetleń, datę utworzenia strony, odznaki i odtwarzacz możesz ukryć przełącznikami.",
      ] },
    ],
  },
  {
    id: "discord", t: "Status z Discorda", d: "Gra, Spotify i status na żywo", icon: ICON.discord,
    articles: [
      { id: "presence", t: "Jak włączyć status z Discorda", body: [
        "Status pobieramy z darmowej usługi Lanyard. Żeby działał, dołącz raz do serwera discord.gg/lanyard – możesz go potem wyciszyć.",
        "Następnie w Dostosuj → Dodatki włącz „Pokazuj status z Discorda”.",
        "Na stronie pojawi się kropka statusu przy avatarze, Twój własny status, aktualna gra albo utwór ze Spotify z paskiem postępu.",
      ] },
      { id: "presence-missing", t: "Status się nie pokazuje", body: [
        "• Sprawdź, czy jesteś na serwerze Lanyard tym samym kontem, którym logujesz się do FedLine.",
        "• Jeśli masz ustawiony status „Niewidoczny”, Discord nie udostępnia aktywności.",
        "• Aktywności muszą być włączone w Discord → Ustawienia → Prywatność aktywności.",
        "Status odświeża się co 20 sekund.",
      ] },
    ],
  },
  {
    id: "premium", t: "Premium", d: "Co daje, płatność i kody", icon: ICON.premium,
    articles: [
      { id: "what", t: "Co daje Premium", body: [
        "Premium kosztuje 19,99 zł jednorazowo i odblokowuje na zawsze:",
        "• ramki i kształty avatara,",
        "• ślad kursora i efekty kliknięcia,",
        "• animacje wejścia i paralaksę 3D,",
        "• widżety: serwer Discord, zegar, odliczanie i zmieniające się cytaty.",
        "Wszystkie opcje Premium możesz wypróbować w podglądzie przed zakupem. Na publicznej stronie pojawią się po zakupie.",
      ] },
      { id: "buy", t: "Jak kupić Premium", body: [
        "Wejdź w zakładkę Premium, zaznacz zgodę i kliknij „Kup Premium”. Płatność obsługuje Stripe: BLIK, Przelewy24, karta, Apple Pay i Google Pay.",
        "Po opłaceniu wrócisz do panelu, a Premium włączy się od razu. Przy Przelewy24 może to potrwać do kilku minut.",
        "Premium jest przypisane do Twojego konta Discord, więc działa też po zmianie linku.",
      ] },
      { id: "codes", t: "Realizacja kodu Premium", body: [
        "Kody rozdajemy w giveawayach. Wpisz kod w zakładce Premium w polu „Masz kod?” i kliknij „Zrealizuj kod”.",
        "Kod ma format FL-XXXX-XXXX-XXXX. Wielkość liter i myślniki nie mają znaczenia.",
        "Jeśli masz już Premium, kod nie zostanie zużyty – możesz go oddać komuś innemu.",
      ] },
      { id: "refund", t: "Zwroty i reklamacje", body: [
        "Premium to treść cyfrowa dostarczana od razu, dlatego przy zakupie zgadzasz się na utratę prawa do odstąpienia od umowy.",
        "Jeśli Premium nie działa albo płatność przeszła, a funkcje się nie włączyły, napisz przez fedline.pl/support. Rozpatrujemy reklamacje w ciągu 14 dni.",
      ] },
    ],
  },
  {
    id: "account", t: "Konto i dane", d: "Statystyki, odznaki, usuwanie", icon: ICON.account,
    articles: [
      { id: "analytics", t: "Jak liczymy wyświetlenia", body: [
        "Liczymy unikalne wizyty: jedna osoba to maksymalnie jedno wyświetlenie dziennie. Boty i podglądy linków (np. na Discordzie) nie są liczone.",
        "W Konto → Analiza zobaczysz wykres z 30 dni, kraje, źródła (skąd ktoś przyszedł) i urządzenia.",
        "Nie zapisujemy adresów IP – tylko jednodniowy, nieodwracalny skrót.",
      ] },
      { id: "badges", t: "Odznaki", body: [
        "• Pierwsi – jedna z pierwszych 100 stron.",
        "• OG – konto Discord starsze niż 5 lat.",
        "• Na fali – 100 unikalnych wyświetleń. Popularny – 1000.",
        "• Premium – zakupione Premium.",
        "• Zweryfikowany i Ekipa – nadaje ekipa FedLine.",
        "W Konto → Odznaki wybierzesz, które zdobyte odznaki widać na Twojej stronie.",
      ] },
      { id: "suspended", t: "Strona została zawieszona", body: [
        "Strony łamiące regulamin mogą zostać zawieszone. Powód widzisz na czerwonym banerze w panelu.",
        "Możesz dalej edytować stronę. Jeśli uważasz, że to pomyłka, odwołaj się przez fedline.pl/support.",
      ] },
      { id: "delete", t: "Usuwanie strony", body: [
        "Konto → Ustawienia → Usuń stronę. Dla potwierdzenia wpisz swój link.",
        "Usuwamy stronę, wgrane pliki i statystyki. Link stanie się wolny. Premium zostaje przypisane do konta.",
      ] },
    ],
  },
  {
    id: "problems", t: "Rozwiązywanie problemów", d: "Gdy coś nie działa", icon: ICON.problems,
    articles: [
      { id: "no-music", t: "Muzyka nie gra", body: [
        "• Włącz ekran „kliknij, aby wejść” w Dodatkach – bez kliknięcia przeglądarki blokują dźwięk.",
        "• Sprawdź głośność w odtwarzaczu i czy karta przeglądarki nie jest wyciszona.",
        "• Wgraj plik jeszcze raz w formacie MP3 – działa we wszystkich przeglądarkach.",
      ] },
      { id: "upload", t: "Plik się nie wgrywa", body: [
        "• Sprawdź limit rozmiaru i format (zobacz „Tło, baner, avatar i kursor”).",
        "• Pliki HEIC z iPhone'a zamień na JPG lub PNG.",
        "• Przy wolnym internecie duże wideo może się wgrywać dłużej – nie zamykaj karty.",
      ] },
      { id: "login-error", t: "Nie mogę się zalogować", body: [
        "Pod komunikatem błędu jest krótki kod. Spróbuj ponownie, a jeśli błąd wraca, wyślij nam ten kod przez fedline.pl/support.",
        "Logowanie zaczynaj zawsze od www.fedline.pl/panel i sprawdź, czy przeglądarka nie blokuje plików cookie.",
      ] },
      { id: "not-updating", t: "Zmiany nie widać na stronie", body: [
        "Panel zapisuje zmiany automatycznie – poczekaj, aż obok linku pojawi się „Zapisano”.",
        "Odśwież swoją stronę. Opcje Premium są widoczne publicznie tylko z aktywnym Premium.",
      ] },
    ],
  },
];

const en: HelpCategory[] = [
  {
    id: "start", t: "Getting started", d: "Login, creating a page and your link", icon: ICON.start,
    articles: [
      { id: "login", t: "How to log in", body: [
        "Go to fedline.pl/panel and click “Continue with Discord”. Discord asks if FedLine may read your username and avatar – approve it.",
        "There's no separate account or password. We can't see your messages or servers.",
      ] },
      { id: "create", t: "Creating your page", body: [
        "After your first login click “Create your BIO” and type your link ending, e.g. fedline.pl/name.",
        "• Up to 10 characters: a–z, digits, dot, dash and underscore.",
        "• Availability is checked live – a green dot means the link is free.",
        "• Some endings are reserved, e.g. panel, admin, help.",
        "You can also claim a link straight from the home page.",
      ] },
      { id: "change-link", t: "Changing your link", body: [
        "Go to Account → Settings → Page link, type a new ending and click “Change link”.",
        "Your old link becomes free immediately, so update it everywhere you shared it.",
      ] },
      { id: "share", t: "Where to share your link and QR code", body: [
        "The link works best in your TikTok, Instagram and YouTube bio and in your Discord “About me”.",
        "Account → Overview has a QR code with the FedLine logo. Download it as PNG for stream overlays, stickers or posters.",
      ] },
    ],
  },
  {
    id: "customize", t: "Customizing", d: "Files, music, effects and look", icon: ICON.customize,
    articles: [
      { id: "files", t: "Background, banner, avatar and cursor", body: [
        "Upload everything in Customize → Files. Drop a file on the box or click to choose.",
        "• Background: JPG, PNG, GIF, WebP, MP4 or WebM, up to 25 MB.",
        "• Banner: image or GIF, up to 8 MB, or use your Discord banner.",
        "• Avatar: image or GIF, up to 5 MB. Empty uses your Discord avatar.",
        "• Cursor: PNG or GIF, ideally 32×32 px, up to 1 MB.",
        "Replacing a file deletes the old one from our servers.",
      ] },
      { id: "music", t: "Music and playlist", body: [
        "Customize → Files → Playlist holds up to 5 songs (MP3, OGG, WAV, M4A, up to 10 MB each), each with its own cover and title.",
        "Reorder with the arrows. With several songs choose in order or shuffle.",
        "In Customize → Effects turn on “React to the music” and the visualizer.",
        "Set the default volume in Extras; visitors can change it in the player.",
      ] },
      { id: "effects", t: "Background and name effects", body: [
        "Customize → Effects has 7 background effects and 7 name effects.",
        "Add a 2 or 3 color gradient to your name and pick from 8 name fonts, including Pixel, Script and Glitch.",
        "Dimming and blur help when text is hard to read on a bright image.",
      ] },
      { id: "look", t: "Colors, layout and themes", body: [
        "Customize → Colors: presets or your own accent, text, card and background colors.",
        "Customize → Layout: 4 card layouts, alignment, font, roundness, glass blur, 3D tilt and glowing border.",
        "Customize → Themes changes the whole look in one click. Your files and texts stay.",
        "Copy your look as a code (starts with FLT1.) and send it to a friend, who pastes it in “Use someone's look”.",
      ] },
      { id: "extras", t: "Enter screen, tab title and counters", body: [
        "The “click to enter” screen lets music start – browsers block sound before the first click. You can change its text.",
        "In Extras set an animated browser tab title and your avatar as the tab icon.",
        "Hide the view counter, creation date, badges or player with the toggles.",
      ] },
    ],
  },
  {
    id: "discord", t: "Discord status", d: "Game, Spotify and live status", icon: ICON.discord,
    articles: [
      { id: "presence", t: "Turning on Discord status", body: [
        "Status comes from the free Lanyard service. Join discord.gg/lanyard once – you can mute it afterwards.",
        "Then enable “Show Discord status” in Customize → Extras.",
        "Your page shows a status dot, your custom status, the current game or Spotify track with a progress bar.",
      ] },
      { id: "presence-missing", t: "Status doesn't show", body: [
        "• Make sure you joined Lanyard with the same account you use for FedLine.",
        "• “Invisible” status hides activity.",
        "• Activity sharing must be on in Discord → Settings → Activity Privacy.",
        "Status refreshes every 20 seconds.",
      ] },
    ],
  },
  {
    id: "premium", t: "Premium", d: "What you get, payment and codes", icon: ICON.premium,
    articles: [
      { id: "what", t: "What Premium includes", body: [
        "Premium costs 19.99 PLN once and unlocks forever:",
        "• avatar frames and shapes,",
        "• cursor trail and click effects,",
        "• entry animations and 3D parallax,",
        "• widgets: Discord server, clock, countdown and rotating quotes.",
        "Try every Premium option in the preview first. They appear on your public page after purchase.",
      ] },
      { id: "buy", t: "Buying Premium", body: [
        "Open the Premium tab, tick the consent box and click “Buy Premium”. Stripe handles payment: BLIK, Przelewy24, card, Apple Pay, Google Pay.",
        "You return to the panel and Premium turns on right away. Przelewy24 can take a few minutes.",
        "Premium belongs to your Discord account, so it survives link changes.",
      ] },
      { id: "codes", t: "Redeeming a Premium code", body: [
        "Enter the code in the Premium tab under “Have a code?” and click “Redeem code”.",
        "Codes look like FL-XXXX-XXXX-XXXX. Case and dashes don't matter.",
        "If you already have Premium, the code isn't used up – pass it on.",
      ] },
      { id: "refund", t: "Refunds and complaints", body: [
        "Premium is digital content delivered instantly, so you waive the right of withdrawal when buying.",
        "If Premium doesn't work or you paid and features didn't turn on, write via fedline.pl/support. We handle complaints within 14 days.",
      ] },
    ],
  },
  {
    id: "account", t: "Account and data", d: "Stats, badges, deleting", icon: ICON.account,
    articles: [
      { id: "analytics", t: "How views are counted", body: [
        "We count unique visits: one person counts at most once a day. Bots and link previews aren't counted.",
        "Account → Analytics shows 30 days, countries, sources and devices.",
        "We never store IP addresses, only a one-day irreversible hash.",
      ] },
      { id: "badges", t: "Badges", body: [
        "• Early – one of the first 100 pages.",
        "• OG – Discord account older than 5 years.",
        "• Rising – 100 unique views. Popular – 1000.",
        "• Premium – bought Premium.",
        "• Verified and Staff – given by the FedLine team.",
        "Choose which earned badges are visible in Account → Badges.",
      ] },
      { id: "suspended", t: "My page was suspended", body: [
        "Pages breaking the rules can be suspended. The reason is on the red banner in your panel.",
        "You can still edit your page. If you think it's a mistake, appeal via fedline.pl/support.",
      ] },
      { id: "delete", t: "Deleting your page", body: [
        "Account → Settings → Delete page, then type your link to confirm.",
        "We delete the page, files and stats. Your link becomes free. Premium stays on your account.",
      ] },
    ],
  },
  {
    id: "problems", t: "Troubleshooting", d: "When something doesn't work", icon: ICON.problems,
    articles: [
      { id: "no-music", t: "Music doesn't play", body: [
        "• Turn on the “click to enter” screen in Extras – browsers block sound without a click.",
        "• Check the player volume and that the browser tab isn't muted.",
        "• Re-upload the file as MP3 – it works in every browser.",
      ] },
      { id: "upload", t: "Upload fails", body: [
        "• Check the size limit and format.",
        "• Convert iPhone HEIC photos to JPG or PNG.",
        "• Large videos take longer on slow internet – keep the tab open.",
      ] },
      { id: "login-error", t: "I can't log in", body: [
        "There's a short code under the error. Try again; if it keeps happening, send us the code via fedline.pl/support.",
        "Always start at www.fedline.pl/panel and make sure cookies aren't blocked.",
      ] },
      { id: "not-updating", t: "Changes don't show on my page", body: [
        "The panel saves automatically – wait for “Saved” next to your link.",
        "Refresh your page. Premium options appear publicly only with active Premium.",
      ] },
    ],
  },
];

const uk: HelpCategory[] = [
  {
    id: "start", t: "Перші кроки", d: "Вхід, створення сторінки та посилання", icon: ICON.start,
    articles: [
      { id: "login", t: "Як увійти", body: [
        "Зайди на fedline.pl/panel і натисни «Продовжити через Discord». Discord спитає, чи дозволяєш FedLine читати нік і аватар – підтверди.",
        "Окремого акаунта й пароля немає. Ми не бачимо твоїх повідомлень і серверів.",
      ] },
      { id: "create", t: "Створення сторінки", body: [
        "Після першого входу натисни «Створи своє BIO» і введи закінчення посилання, напр. fedline.pl/nik.",
        "• До 10 символів: a–z, цифри, крапка, дефіс і підкреслення.",
        "• Доступність перевіряємо одразу – зелена крапка означає, що посилання вільне.",
        "• Деякі закінчення зарезервовані, напр. panel, admin, help.",
        "Посилання можна зайняти й прямо з головної сторінки.",
      ] },
      { id: "change-link", t: "Зміна посилання", body: [
        "Акаунт → Налаштування → Посилання на сторінку, введи нове закінчення й натисни «Змінити посилання».",
        "Старе посилання одразу стає вільним – онови його всюди, де ділився.",
      ] },
      { id: "share", t: "Де ділитися посиланням і QR-кодом", body: [
        "Посилання найкраще працює в біо TikTok, Instagram, YouTube і в розділі «Про мене» в Discord.",
        "В Акаунт → Огляд є QR-код з логотипом FedLine. Завантаж PNG для оверлею стріму, наліпок чи плакатів.",
      ] },
    ],
  },
  {
    id: "customize", t: "Налаштування", d: "Файли, музика, ефекти й вигляд", icon: ICON.customize,
    articles: [
      { id: "files", t: "Фон, банер, аватар і курсор", body: [
        "Усе завантажуєш у Налаштувати → Файли. Перетягни файл або натисни, щоб обрати.",
        "• Фон: JPG, PNG, GIF, WebP, MP4 або WebM, до 25 МБ.",
        "• Банер: зображення або GIF, до 8 МБ, або банер з Discord.",
        "• Аватар: зображення або GIF, до 5 МБ. Порожньо = аватар Discord.",
        "• Курсор: PNG або GIF, бажано 32×32 пікс., до 1 МБ.",
        "Заміна файлу видаляє старий із сервера.",
      ] },
      { id: "music", t: "Музика й плейлист", body: [
        "Налаштувати → Файли → Плейлист: до 5 треків (MP3, OGG, WAV, M4A, до 10 МБ кожен), кожен зі своєю обкладинкою й назвою.",
        "Порядок змінюєш стрілками. Для кількох треків – по черзі або випадково.",
        "У Налаштувати → Ефекти увімкни «Реагувати на музику» і візуалізатор.",
        "Гучність за замовчуванням – у Додатково; гість може змінити її в плеєрі.",
      ] },
      { id: "effects", t: "Ефекти фону й ніку", body: [
        "Налаштувати → Ефекти: 7 ефектів фону й 7 ефектів ніку.",
        "Градієнт на ніку з 2 або 3 кольорів і 8 шрифтів ніку, зокрема Піксель, Рукописний і Глітч.",
        "Затемнення й розмиття допомагають, коли текст погано видно на яскравому фоні.",
      ] },
      { id: "look", t: "Кольори, макет і теми", body: [
        "Налаштувати → Кольори: готові набори або власні кольори.",
        "Налаштувати → Макет: 4 макети картки, вирівнювання, шрифт, заокруглення, розмиття скла, 3D-нахил і сяюча рамка.",
        "Налаштувати → Теми змінюють увесь вигляд одним кліком. Файли й тексти залишаються.",
        "Свій вигляд можна скопіювати як код (починається з FLT1.) і надіслати другові.",
      ] },
      { id: "extras", t: "Екран входу, назва вкладки й лічильники", body: [
        "Екран «натисни, щоб увійти» дозволяє музиці заграти – браузери блокують звук до першого кліку.",
        "У Додатково налаштуєш анімовану назву вкладки й аватар як іконку.",
        "Лічильник переглядів, дату, значки й плеєр можна сховати перемикачами.",
      ] },
    ],
  },
  {
    id: "discord", t: "Статус Discord", d: "Гра, Spotify і статус наживо", icon: ICON.discord,
    articles: [
      { id: "presence", t: "Як увімкнути статус Discord", body: [
        "Статус береться з безкоштовного сервісу Lanyard. Приєднайся один раз до discord.gg/lanyard – потім можна вимкнути сповіщення.",
        "Далі увімкни «Показувати статус Discord» у Налаштувати → Додатково.",
        "На сторінці з’явиться крапка статусу, твій статус, поточна гра або трек Spotify.",
      ] },
      { id: "presence-missing", t: "Статус не показується", body: [
        "• Перевір, що ти на сервері Lanyard тим самим акаунтом, що й у FedLine.",
        "• Статус «Невидимий» приховує активність.",
        "• Активність має бути увімкнена в Discord → Налаштування → Приватність активності.",
        "Статус оновлюється кожні 20 секунд.",
      ] },
    ],
  },
  {
    id: "premium", t: "Premium", d: "Що дає, оплата й коди", icon: ICON.premium,
    articles: [
      { id: "what", t: "Що дає Premium", body: [
        "Premium коштує 19,99 zł одноразово й назавжди відкриває:",
        "• рамки й форми аватара,",
        "• слід курсора та ефекти кліку,",
        "• анімації входу й 3D-паралакс,",
        "• віджети: сервер Discord, годинник, відлік і цитати.",
        "Усе можна спробувати в попередньому перегляді до покупки.",
      ] },
      { id: "buy", t: "Як купити Premium", body: [
        "Відкрий вкладку Premium, постав згоду й натисни «Купити Premium». Оплата через Stripe: BLIK, Przelewy24, картка, Apple Pay, Google Pay.",
        "Після оплати Premium вмикається одразу. З Przelewy24 – до кількох хвилин.",
        "Premium прив’язане до акаунта Discord і працює після зміни посилання.",
      ] },
      { id: "codes", t: "Активація коду Premium", body: [
        "Введи код у вкладці Premium у полі «Маєш код?» і натисни «Активувати код».",
        "Формат коду – FL-XXXX-XXXX-XXXX. Регістр і дефіси не важливі.",
        "Якщо Premium вже є, код не витрачається.",
      ] },
      { id: "refund", t: "Повернення й скарги", body: [
        "Premium – цифровий вміст, що надається одразу, тому при покупці ти відмовляєшся від права на відмову від договору.",
        "Якщо Premium не працює, пиши через fedline.pl/support. Скарги розглядаємо протягом 14 днів.",
      ] },
    ],
  },
  {
    id: "account", t: "Акаунт і дані", d: "Статистика, значки, видалення", icon: ICON.account,
    articles: [
      { id: "analytics", t: "Як рахуємо перегляди", body: [
        "Рахуємо унікальні відвідування: одна людина – максимум один перегляд на день. Боти й прев’ю посилань не враховуються.",
        "Акаунт → Аналітика: 30 днів, країни, джерела й пристрої.",
        "IP-адрес не зберігаємо – лише одноденний незворотний хеш.",
      ] },
      { id: "badges", t: "Значки", body: [
        "• Перші – одна з перших 100 сторінок.",
        "• OG – акаунту Discord понад 5 років.",
        "• На хвилі – 100 унікальних переглядів. Популярний – 1000.",
        "• Premium – придбано Premium.",
        "• Перевірений і Команда – видає команда FedLine.",
      ] },
      { id: "suspended", t: "Сторінку призупинено", body: [
        "Сторінки, що порушують правила, можуть бути призупинені. Причина – на червоному банері в панелі.",
        "Якщо це помилка, оскарж через fedline.pl/support.",
      ] },
      { id: "delete", t: "Видалення сторінки", body: [
        "Акаунт → Налаштування → Видалити сторінку, введи своє посилання для підтвердження.",
        "Видаляємо сторінку, файли й статистику. Premium залишається на акаунті.",
      ] },
    ],
  },
  {
    id: "problems", t: "Вирішення проблем", d: "Коли щось не працює", icon: ICON.problems,
    articles: [
      { id: "no-music", t: "Музика не грає", body: [
        "• Увімкни екран «натисни, щоб увійти» – без кліку браузери блокують звук.",
        "• Перевір гучність плеєра й чи не вимкнено звук вкладки.",
        "• Завантаж файл у форматі MP3.",
      ] },
      { id: "upload", t: "Файл не завантажується", body: [
        "• Перевір ліміт розміру й формат.",
        "• Фото HEIC з iPhone конвертуй у JPG або PNG.",
        "• Великі відео довше вантажаться при повільному інтернеті.",
      ] },
      { id: "login-error", t: "Не можу увійти", body: [
        "Під повідомленням про помилку є короткий код. Якщо помилка повторюється, надішли його через fedline.pl/support.",
        "Починай вхід з www.fedline.pl/panel і перевір, чи браузер не блокує cookie.",
      ] },
      { id: "not-updating", t: "Зміни не видно на сторінці", body: [
        "Панель зберігає автоматично – дочекайся «Збережено».",
        "Онови сторінку. Опції Premium видно публічно лише з активним Premium.",
      ] },
    ],
  },
];

export const HELP: Record<Locale, HelpCategory[]> = { pl, en, uk };
