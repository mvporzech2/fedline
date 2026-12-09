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
  links: "M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0Zm-3.9 5.3a4 4 0 0 1 0-5.7l2.1-2.1 1.4 1.4-2.1 2.1a2 2 0 1 0 2.8 2.8l2.1-2.1 1.4 1.4-2.1 2.1a4 4 0 0 1-5.6 0Zm8.5-5.6-1.4-1.4 2.1-2.1a2 2 0 1 0-2.8-2.8l-2.1 2.1-1.4-1.4 2.1-2.1a4 4 0 1 1 5.6 5.6l-2.1 2.1Z",
  crew: "M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z",
  gaming: "M7 7h10a5 5 0 0 1 0 10c-1.4 0-2.2-.7-3-1.5h-4C9.2 16.3 8.4 17 7 17A5 5 0 0 1 7 7Zm0 3v1.2H5.8v1.6H7V14h1.6v-1.2h1.2v-1.6H8.6V10H7Zm9 .5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm1.5 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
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
    id: "links", t: "Linki", d: "Ikony serwisów i ich wygląd", icon: ICON.links,
    articles: [
      { id: "links-add", t: "Dodawanie linków", body: [
        "W zakładce Linki kliknij ikonę serwisu (ponad 50 do wyboru: TikTok, Discord, YouTube, Spotify, Steam i inne). Na środku ekranu otworzy się okno.",
        "Wpisz nazwę użytkownika albo wklej cały link. Od razu pokażemy, dokąd poprowadzi ikona. Link musi pasować do serwisu, np. dla TikToka tylko tiktok.com.",
        "Możesz mieć do 20 linków. Kolejność zmienisz, przeciągając za uchwyt po lewej. Kliknij link na liście, żeby go zmienić albo usunąć.",
      ] },
      { id: "links-copy", t: "Discord, Epic, PlayStation i Riot", body: [
        "Te serwisy nie mają publicznych stron profilu. Wpisz swoją nazwę (np. Nick#1234 dla Battle.net), a kliknięcie ikony skopiuje ją do schowka odwiedzającego.",
        "Przy Discordzie możesz też wkleić link z zaproszeniem na serwer albo swoje ID. Wtedy ikona otworzy serwer albo profil.",
      ] },
      { id: "links-look", t: "Gdzie są ikony i jak wyglądają", body: [
        "Pod listą linków wybierzesz pozycję ikon:",
        "• W karcie: rząd ikon pod opisem.",
        "• Lewa albo prawa krawędź: pionowy pasek przy krawędzi ekranu.",
        "• Góra strony: poziomy pasek na samej górze.",
        "Na telefonach ikony z krawędzi i z góry pokazują się nad kartą, żeby nie zasłaniały profilu.",
        "Kolor ikon: kolory marek, kolor akcentu albo białe. Suwak „Widoczność ikon” przyciemnia je, a po najechaniu zapalają się w pełni.",
      ] },
      { id: "page-screens", t: "Ekrany profilu: O mnie, muzyka i ekipa", body: [
        "Profil ma do czterech ekranów: karta, „O mnie”, odtwarzacz z playlistą i karta ekipy. Pokazujemy tylko te, które masz uzupełnione.",
        "Strona nie przewija się płynnie: jedno przewinięcie kółkiem, przesunięcie palcem albo strzałka na klawiaturze przenosi od razu na następny ekran. Kropki z boku pokazują, gdzie jesteś, i można je klikać.",
        "Ekran „O mnie” ustawisz w Inne → O mnie: nagłówek, do 8 punktów (pogrubienie **tak**, linki same stają się klikalne) i zegar z Twoją strefą czasową.",
        "Kliknięcie tagu ekipy pod nickiem przenosi od razu do karty ekipy.",
        "Po najechaniu na odznaki, wyświetlenia, datę dołączenia czy ikony linków pojawia się podpis, np. „Zweryfikowany” albo „Wyświetlenia profilu”.",
      ] },
    ],
  },
  {
    id: "crew", t: "Ekipy", d: "Zakładanie, zaproszenia i role", icon: ICON.crew,
    articles: [
      { id: "crew-what", t: "Czym jest ekipa", body: [
        "Ekipa to wspólna strona dla Twojej paczki znajomych, klanu albo frakcji z serwera. Ma adres fedline.pl/e/nazwa, logo, baner, opis, kolor i listę członków.",
        "Każdy członek ma pod nickiem na swoim profilu tag ekipy, który prowadzi na stronę ekipy. Można go ukryć w Ekipa → Na Twoim profilu.",
        "Jedno konto może być naraz tylko w jednej ekipie. Ekipa mieści do 50 osób.",
      ] },
      { id: "crew-create", t: "Jak założyć ekipę", body: [
        "Załóż ją w panelu w zakładce Ekipa. Do założenia potrzebne jest Premium, dołączyć może każdy.",
        "• Nazwa: 2–32 znaki.",
        "• Tag: 2–5 liter lub cyfr, np. FED. Pokazuje się na profilach członków.",
        "• Adres: 2–16 znaków (a–z, 0–9, myślnik, podkreślnik). Sprawdzamy na bieżąco, czy jest wolny.",
        "Logo, baner, opis, kolor i link do serwera Discord ustawisz po założeniu w sekcji „Wygląd ekipy”.",
      ] },
      { id: "crew-invite", t: "Zapraszanie ludzi", body: [
        "Są dwa sposoby:",
        "• Zaproszenie po nicku: wpisz końcówkę linku FedLine danej osoby (np. dla fedline.pl/nyx wpisz nyx). Zaproszenie pojawi się w jej panelu w zakładce Ekipa.",
        "• Link z zaproszeniem: skopiuj go i wyślij, np. na Discordzie. Każdy, kto go otworzy i zaloguje się przez Discorda, może od razu dołączyć.",
        "Link możesz w każdej chwili wyłączyć albo utworzyć nowy. Stary przestaje wtedy działać.",
      ] },
      { id: "crew-roles", t: "Role: lider, zastępca, członek", body: [
        "• Lider: może wszystko, także zmienić adres ekipy, przekazać lidera i usunąć ekipę.",
        "• Zastępca: zaprasza ludzi, zarządza linkiem, edytuje wygląd ekipy, wyrzuca zwykłych członków i nadaje im funkcje.",
        "• Członek: jest na liście i ma tag na profilu.",
        "Funkcja to krótki podpis pod nickiem na stronie ekipy, np. „Kierowca”. Wpisz ją w polu obok członka.",
      ] },
      { id: "crew-leave", t: "Opuszczanie i usuwanie ekipy", body: [
        "Członek i zastępca mogą opuścić ekipę w zakładce Ekipa na dole strony.",
        "Lider nie może po prostu wyjść. Najpierw przekazuje lidera innej osobie (menu ⋮ przy członku) albo usuwa ekipę.",
        "Usunięcie ekipy kasuje jej stronę, listę członków, zaproszenia i wgrane obrazki. Tego nie da się cofnąć.",
      ] },
    ],
  },
  {
    id: "gaming", t: "Gaming", d: "Serwery, liczba graczy i postać RP", icon: ICON.gaming,
    articles: [
      { id: "gaming-add", t: "Dodawanie gry", body: [
        "Wejdź w Inne → Gaming, wybierz grę i wpisz adres serwera. Na profilu możesz mieć do 3 gier.",
        "Obsługujemy FiveM, RedM, Minecraft (Java), Counter-Strike 2, Rust i Garry's Mod.",
        "Przy każdej grze możesz ustawić własną nazwę serwera. Gdy pole jest puste, pokazujemy nazwę, którą podaje sam serwer.",
      ] },
      { id: "gaming-address", t: "Jaki adres wpisać", body: [
        "• FiveM i RedM: kod z cfx.re/join (np. cfx.re/join/abc123) albo IP z portem, np. 51.38.1.2:30120. Możesz wkleić całe „connect …” z konsoli F8.",
        "• Minecraft: IP albo domena serwera. Port dopisz tylko, gdy jest inny niż 25565.",
        "• CS2, Rust i Garry's Mod: IP z portem zapytań serwera.",
        "Przycisk „Sprawdź” od razu łączy się z serwerem i pokazuje, czy odpowiada.",
      ] },
      { id: "gaming-players", t: "Liczba graczy na żywo", body: [
        "Gdy włączysz „Pokazuj liczbę graczy na żywo”, na profilu pojawi się licznik i pasek zapełnienia serwera. Odświeżamy go co minutę.",
        "Przycisk „Połącz” otwiera grę i łączy z serwerem (FiveM, RedM i gry na Steamie). Przy Minecrafcie przycisk kopiuje IP.",
        "Jeśli serwer jest wyłączony albo nie odpowiada na zapytania, pokażemy „Serwer offline”.",
        "Ze względów bezpieczeństwa nie łączymy się z adresami w sieciach prywatnych (np. 192.168.x.x, 10.x.x.x). Podaj publiczny adres serwera.",
      ] },
      { id: "gaming-character", t: "Postać RP", body: [
        "Przy FiveM i RedM możesz opisać swoją postać: imię i nazwisko, frakcję albo pracę, rangę, status i krótką historię.",
        "Status to kolorowa plakietka na karcie postaci: Obywatel, Na służbie, Poszukiwany, W areszcie, W szpitalu albo Zaginiony.",
        "Wszystkie pola są opcjonalne. Pusta postać nie pokazuje się na profilu.",
      ] },
      { id: "share-preview", t: "Podgląd linku na Discordzie", body: [
        "Gdy ktoś wklei Twój link na Discordzie, Messengerze czy X, pokaże się obrazek z Twoim avatarem, nickiem, tłem, odznakami i tagiem ekipy. Strony ekip mają własny obrazek z logo i członkami.",
        "Kolor paska w osadzeniu na Discordzie to kolor akcentu Twojej strony.",
        "Discord zapamiętuje podgląd na jakiś czas. Jeśli po zmianach widzisz stary obrazek, dopisz do linku np. ?v=2.",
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
    id: "links", t: "Links", d: "Site icons and how they look", icon: ICON.links,
    articles: [
      { id: "links-add", t: "Adding links", body: [
        "In the Links tab click a site's icon (over 50 to choose from: TikTok, Discord, YouTube, Spotify, Steam and more). A window opens in the middle of the screen.",
        "Type your username or paste the whole link. We show right away where the icon will lead. The link has to match the site, e.g. only tiktok.com for TikTok.",
        "You can have up to 20 links. Drag the handle on the left to reorder them. Click a link in the list to change or remove it.",
      ] },
      { id: "links-copy", t: "Discord, Epic, PlayStation and Riot", body: [
        "These sites have no public profile pages. Type your name (e.g. Nick#1234 for Battle.net) and clicking the icon copies it for the visitor.",
        "For Discord you can also paste a server invite link or your user ID. The icon then opens the server or your profile.",
      ] },
      { id: "links-look", t: "Where the icons sit and how they look", body: [
        "Below your links, pick where the icons go:",
        "• In the card: a row under your description.",
        "• Left or right edge: a vertical bar at the edge of the screen.",
        "• Top of page: a horizontal bar at the very top.",
        "On phones, edge and top icons show above the card so they don't cover your profile.",
        "Icon color: brand colors, your accent color or white. The “Icon visibility” slider dims them; they light up fully on hover.",
      ] },
      { id: "page-screens", t: "Profile screens: About, music and crew", body: [
        "Your page has up to four screens: the card, “About me”, the player with playlist and the crew card. Only the ones you've filled in are shown.",
        "The page doesn't scroll freely: one wheel scroll, swipe or arrow key takes you straight to the next screen. The dots on the side show where you are and can be clicked.",
        "Set up the About screen in More → About: a heading, up to 8 points (bold **like this**, links become clickable on their own) and a clock in your time zone.",
        "Clicking the crew tag under your name jumps straight to the crew card.",
        "Hovering badges, views, join date or link icons shows a label, e.g. “Verified” or “Profile views”.",
      ] },
    ],
  },
  {
    id: "crew", t: "Crews", d: "Starting, invitations and roles", icon: ICON.crew,
    articles: [
      { id: "crew-what", t: "What a crew is", body: [
        "A crew is a shared page for your friends, clan or server faction. It lives at fedline.pl/e/name and has a logo, banner, description, color and member list.",
        "Every member shows the crew tag under their name, linking to the crew page. Hide it in Crew → On your profile.",
        "An account can be in one crew at a time. A crew holds up to 50 people.",
      ] },
      { id: "crew-create", t: "How to start a crew", body: [
        "Start one in the panel's Crew tab. Starting a crew needs Premium; anyone can join.",
        "• Name: 2–32 characters.",
        "• Tag: 2–5 letters or digits, e.g. FED. Shown on members' profiles.",
        "• Address: 2–16 characters (a–z, 0–9, dash, underscore). We check live whether it's free.",
        "Set the logo, banner, description, color and Discord link afterwards in “Crew look”.",
      ] },
      { id: "crew-invite", t: "Inviting people", body: [
        "There are two ways:",
        "• Invite by nick: type the ending of their FedLine link (for fedline.pl/nyx type nyx). The invitation shows up in their panel's Crew tab.",
        "• Invite link: copy it and share it, e.g. on Discord. Anyone who opens it and logs in with Discord can join right away.",
        "You can turn the link off or create a new one at any time. The old link stops working.",
      ] },
      { id: "crew-roles", t: "Roles: leader, deputy, member", body: [
        "• Leader: can do everything, including changing the crew address, handing over leadership and deleting the crew.",
        "• Deputy: invites people, manages the link, edits the crew look, removes regular members and sets their titles.",
        "• Member: listed on the crew page with the tag on their profile.",
        "A title is a short label under the name on the crew page, e.g. “Driver”. Type it in the field next to the member.",
      ] },
      { id: "crew-leave", t: "Leaving or deleting a crew", body: [
        "Members and deputies can leave at the bottom of the Crew tab.",
        "The leader can't just leave. Hand over leadership first (⋮ menu next to a member) or delete the crew.",
        "Deleting a crew removes its page, members, invitations and uploaded images. This can't be undone.",
      ] },
    ],
  },
  {
    id: "gaming", t: "Gaming", d: "Servers, player counts and RP characters", icon: ICON.gaming,
    articles: [
      { id: "gaming-add", t: "Adding a game", body: [
        "Go to More → Gaming, pick a game and type the server address. Your profile can show up to 3 games.",
        "Supported: FiveM, RedM, Minecraft (Java), Counter-Strike 2, Rust and Garry's Mod.",
        "Each game can have its own server name. When it's empty, we show the name the server reports.",
      ] },
      { id: "gaming-address", t: "Which address to type", body: [
        "• FiveM and RedM: a cfx.re/join code (e.g. cfx.re/join/abc123) or IP with port, e.g. 51.38.1.2:30120. You can paste the whole “connect …” from the F8 console.",
        "• Minecraft: the server IP or domain. Add the port only if it isn't 25565.",
        "• CS2, Rust and Garry's Mod: IP with the server's query port.",
        "The “Check” button contacts the server right away and tells you if it answers.",
      ] },
      { id: "gaming-players", t: "Live player count", body: [
        "With “Show live player count” on, your profile shows a counter and how full the server is. It refreshes every minute.",
        "The “Connect” button opens the game and joins the server (FiveM, RedM and Steam games). For Minecraft it copies the IP.",
        "If the server is off or doesn't answer queries, we show “Server offline”.",
        "For security we never contact private network addresses (e.g. 192.168.x.x, 10.x.x.x). Use the server's public address.",
      ] },
      { id: "gaming-character", t: "RP character", body: [
        "For FiveM and RedM you can describe your character: name, faction or job, rank, status and a short backstory.",
        "Status is a colored label on the character card: Citizen, On duty, Wanted, In jail, In hospital or Missing.",
        "Every field is optional. An empty character isn't shown.",
      ] },
      { id: "share-preview", t: "Link preview on Discord", body: [
        "When someone pastes your link on Discord, Messenger or X, it shows an image with your avatar, name, background, badges and crew tag. Crew pages get their own image with the logo and members.",
        "The color bar in Discord embeds is your page's accent color.",
        "Discord caches previews for a while. If you still see the old image after changes, add something like ?v=2 to the link.",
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
    id: "links", t: "Посилання", d: "Іконки сервісів і їхній вигляд", icon: ICON.links,
    articles: [
      { id: "links-add", t: "Додавання посилань", body: [
        "На вкладці «Посилання» натисни іконку сервісу (понад 50: TikTok, Discord, YouTube, Spotify, Steam та інші). Посередині екрана відкриється вікно.",
        "Введи ім'я користувача або встав повне посилання. Ми одразу покажемо, куди вестиме іконка. Посилання має відповідати сервісу, напр. для TikTok лише tiktok.com.",
        "Можна мати до 20 посилань. Порядок змінюєш, перетягуючи за ручку зліва. Натисни посилання у списку, щоб змінити або видалити його.",
      ] },
      { id: "links-copy", t: "Discord, Epic, PlayStation і Riot", body: [
        "Ці сервіси не мають публічних сторінок профілю. Введи своє ім'я (напр. Nick#1234 для Battle.net), і натискання іконки скопіює його відвідувачу.",
        "Для Discord можна також вставити посилання-запрошення на сервер або свій ID. Тоді іконка відкриє сервер або профіль.",
      ] },
      { id: "links-look", t: "Де стоять іконки і як виглядають", body: [
        "Під списком посилань обери розташування іконок:",
        "• У картці: ряд іконок під описом.",
        "• Лівий або правий край: вертикальна смуга біля краю екрана.",
        "• Верх сторінки: горизонтальна смуга на самому верху.",
        "На телефонах іконки з країв і згори показуються над карткою, щоб не закривати профіль.",
        "Колір іконок: кольори брендів, акцентний колір або білі. Повзунок «Видимість іконок» приглушує їх, а при наведенні вони світяться повністю.",
      ] },
      { id: "page-screens", t: "Екрани профілю: про мене, музика і команда", body: [
        "Профіль має до чотирьох екранів: картка, «Про мене», плеєр із плейлистом і картка команди. Показуємо лише заповнені.",
        "Сторінка не прокручується плавно: одне прокручування коліщатком, свайп або стрілка на клавіатурі одразу переносить на наступний екран. Крапки збоку показують, де ти, і їх можна натискати.",
        "Екран «Про мене» налаштуєш в Інше → Про мене: заголовок, до 8 пунктів (жирний **так**, посилання самі стають клікабельними) і годинник у твоєму часовому поясі.",
        "Натискання тегу команди під ніком одразу переносить до картки команди.",
        "При наведенні на значки, перегляди, дату приєднання чи іконки посилань з'являється підпис, напр. «Верифікований» або «Перегляди профілю».",
      ] },
    ],
  },
  {
    id: "crew", t: "Команди", d: "Створення, запрошення і ролі", icon: ICON.crew,
    articles: [
      { id: "crew-what", t: "Що таке команда", body: [
        "Команда – це спільна сторінка для твоїх друзів, клану чи фракції з сервера. Вона має адресу fedline.pl/e/назва, логотип, банер, опис, колір і список учасників.",
        "Кожен учасник має під ніком у профілі тег команди, що веде на її сторінку. Сховати його можна в Команда → У твоєму профілі.",
        "Один акаунт може бути лише в одній команді. У команді до 50 людей.",
      ] },
      { id: "crew-create", t: "Як створити команду", body: [
        "Створи її в панелі на вкладці Команда. Для створення потрібен Premium, приєднатися може кожен.",
        "• Назва: 2–32 символи.",
        "• Тег: 2–5 літер або цифр, напр. FED. Видно в профілях учасників.",
        "• Адреса: 2–16 символів (a–z, 0–9, дефіс, підкреслення). Перевіряємо наживо, чи вона вільна.",
        "Логотип, банер, опис, колір і посилання на Discord налаштуєш потім у розділі «Вигляд команди».",
      ] },
      { id: "crew-invite", t: "Запрошення людей", body: [
        "Є два способи:",
        "• Запрошення за ніком: введи закінчення посилання FedLine людини (для fedline.pl/nyx введи nyx). Запрошення з'явиться в її панелі на вкладці Команда.",
        "• Посилання-запрошення: скопіюй і надішли, напр. у Discord. Кожен, хто відкриє його й увійде через Discord, одразу приєднається.",
        "Посилання можна будь-коли вимкнути або створити нове. Старе тоді перестає працювати.",
      ] },
      { id: "crew-roles", t: "Ролі: лідер, заступник, учасник", body: [
        "• Лідер: може все, зокрема змінити адресу, передати лідерство й видалити команду.",
        "• Заступник: запрошує людей, керує посиланням, змінює вигляд команди, вилучає звичайних учасників і задає їм ролі.",
        "• Учасник: у списку команди і з тегом у профілі.",
        "Роль – це короткий підпис під ніком на сторінці команди, напр. «Водій». Введи її в полі біля учасника.",
      ] },
      { id: "crew-leave", t: "Вихід і видалення команди", body: [
        "Учасники й заступники можуть вийти внизу вкладки Команда.",
        "Лідер не може просто вийти. Спершу передай лідерство (меню ⋮ біля учасника) або видали команду.",
        "Видалення команди стирає її сторінку, учасників, запрошення та завантажені зображення. Це не можна скасувати.",
      ] },
    ],
  },
  {
    id: "gaming", t: "Ігри", d: "Сервери, кількість гравців і RP-персонаж", icon: ICON.gaming,
    articles: [
      { id: "gaming-add", t: "Додавання гри", body: [
        "Відкрий Інше → Ігри, обери гру і введи адресу сервера. У профілі може бути до 3 ігор.",
        "Підтримуємо FiveM, RedM, Minecraft (Java), Counter-Strike 2, Rust і Garry's Mod.",
        "Для кожної гри можна задати свою назву сервера. Якщо поле порожнє, показуємо назву, яку повідомляє сервер.",
      ] },
      { id: "gaming-address", t: "Яку адресу вводити", body: [
        "• FiveM і RedM: код cfx.re/join (напр. cfx.re/join/abc123) або IP з портом, напр. 51.38.1.2:30120. Можна вставити весь «connect …» з консолі F8.",
        "• Minecraft: IP або домен сервера. Порт додай лише якщо він не 25565.",
        "• CS2, Rust і Garry's Mod: IP з портом запитів сервера.",
        "Кнопка «Перевірити» одразу звертається до сервера і показує, чи він відповідає.",
      ] },
      { id: "gaming-players", t: "Кількість гравців наживо", body: [
        "Якщо ввімкнути «Показувати кількість гравців наживо», у профілі з'явиться лічильник і заповненість сервера. Оновлюємо щохвилини.",
        "Кнопка «Підключитися» відкриває гру і з'єднує з сервером (FiveM, RedM та ігри Steam). Для Minecraft вона копіює IP.",
        "Якщо сервер вимкнений або не відповідає на запити, покажемо «Сервер офлайн».",
        "З міркувань безпеки ми не звертаємося до адрес приватних мереж (напр. 192.168.x.x, 10.x.x.x). Вкажи публічну адресу сервера.",
      ] },
      { id: "gaming-character", t: "RP-персонаж", body: [
        "Для FiveM і RedM можна описати персонажа: ім'я та прізвище, фракцію чи роботу, ранг, статус і коротку історію.",
        "Статус – кольорова мітка на картці персонажа: Громадянин, На службі, У розшуку, Під арештом, У лікарні або Зниклий.",
        "Усі поля необов'язкові. Порожній персонаж не показується.",
      ] },
      { id: "share-preview", t: "Прев'ю посилання в Discord", body: [
        "Коли хтось вставить твоє посилання в Discord, Messenger чи X, з'явиться зображення з твоїм аватаром, ніком, фоном, значками і тегом команди. Сторінки команд мають власне зображення з логотипом і учасниками.",
        "Кольорова смужка в Discord – це акцентний колір твоєї сторінки.",
        "Discord якийсь час пам'ятає прев'ю. Якщо після змін видно старе зображення, додай до посилання, напр., ?v=2.",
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
