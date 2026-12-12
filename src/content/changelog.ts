import type { Locale } from "@/lib/i18n";

export type ChangeType = "new" | "improved" | "fixed";
export type Release = { version: string; date: string; title: string; items: { type: ChangeType; text: string }[] };

/** Newest first. Add a new entry at the top for every update (in all three languages). */
const pl: Release[] = [
  {
    version: "1.8.2",
    date: "2026-12-12",
    title: "Poprawki na laptopach i telefonach",
    items: [
      { type: "fixed", text: "Ślad kursora, pulsowanie karty w rytm muzyki, ramki avatara i efekty tła działają też na komputerach z wyłączonymi animacjami w systemie (częste na laptopach z Windowsem). Są wtedy tylko łagodniejsze." },
      { type: "fixed", text: "Muzyka i jej analiza wznawiają się przy pierwszym kliknięciu, jeśli przeglądarka zatrzymała je przy wejściu na stronę." },
      { type: "fixed", text: "Gdy karta profilu jest wyższa niż ekran, podpowiedź o kolejnym ekranie stoi pod kartą, a nie na niej." },
      { type: "fixed", text: "Na telefonie napis „zrobione w FedLine” pokazuje się tylko na ostatnim ekranie, więc nie zasłania treści." },
      { type: "improved", text: "Panel na telefonie: wszystkie zakładki w jednym przewijanym pasku, nic już nie wychodzi poza ekran w Dostosuj i Premium, a ukrywanie utworów działa też na telefonie." },
      { type: "improved", text: "Na mniejszych laptopach podgląd w panelu jest niższy, więc ustawienia są bliżej." },
    ],
  },
  {
    version: "1.8.1",
    date: "2026-12-10",
    title: "Playlista gra sama",
    items: [
      { type: "fixed", text: "Po zakończeniu utworu od razu zaczyna się następny, a po ostatnim playlista wraca na początek." },
      { type: "new", text: "Utwór możesz ukryć na stronie bez usuwania go z playlisty: kliknij oko przy utworze w Dostosuj → Pliki." },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-12-10",
    title: "Nowe ekrany muzyki i ekipy",
    items: [
      { type: "new", text: "Mały odtwarzacz w lewym górnym rogu profilu: okładka, tytuł i paski, które ruszają się w rytm muzyki. Chowa się na ekranie z muzyką. Możesz go wyłączyć w Dostosuj → Dodatki." },
      { type: "improved", text: "Nowy ekran muzyki: duża płyta winylowa, która kręci się podczas grania, ramię gramofonu, czas utworu i wygodniejsza playlista." },
      { type: "improved", text: "Nowy ekran ekipy: duże logo na tle banera, nazwa na cały ekran, członkowie z avatarami i linkami do profili oraz przycisk Discorda ekipy." },
      { type: "new", text: "Obramowanie widżetów: delikatne, brak, pełne, poświata, gradient lub przerywane, do tego własny kolor, grubość i zaokrąglenie (Dostosuj → Widżety)." },
      { type: "fixed", text: "Wysoka karta profilu na telefonie nie jest już ucięta u góry." },
    ],
  },
  {
    version: "1.7.1",
    date: "2026-12-10",
    title: "Kadrowanie avatara i logo",
    items: [
      { type: "new", text: "Po wybraniu avatara lub logo ekipy otwiera się okno kadru: przesuwasz obraz, przybliżasz i oddalasz, a potem wgrywasz." },
      { type: "new", text: "GIF-y możesz wgrać bez kadrowania, żeby zachować animację." },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-12-10",
    title: "Nowy magazyn plików",
    items: [
      { type: "improved", text: "Pliki (avatar, baner, tło, muzyka, logo ekipy) trafiają do nowego, szybszego magazynu. Wgrywanie trwa sekundy i nie wisi." },
      { type: "improved", text: "Wcześniej wgrane pliki działają bez zmian." },
      { type: "improved", text: "Odznaka „Kupione FedLine Premium” nazywa się teraz po prostu „Premium”." },
      { type: "fixed", text: "Usunięte i podmienione pliki znikają też z magazynu." },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-12-09",
    title: "Ekran „O mnie” i przewijanie ekranami",
    items: [
      { type: "new", text: "Nowy ekran „O mnie”: nagłówek, punkty z pogrubieniem i linkami oraz zegar z Twoją strefą czasową (Inne → O mnie)." },
      { type: "new", text: "Profil przewija się ekranami: jedno przewinięcie, przesunięcie palcem albo strzałka przenosi na następny ekran." },
      { type: "new", text: "Kropki nawigacji z boku profilu." },
    ],
  },
  {
    version: "1.5.1",
    date: "2026-12-09",
    title: "Poprawki wgrywania plików",
    items: [
      { type: "fixed", text: "Wgrywanie avatara, banera, muzyki i logo ekipy nie wisi już w nieskończoności: po 20 s bez postępu pokazuje błąd." },
      { type: "fixed", text: "Jeśli bezpośrednie wgrywanie zawiedzie, plik do 4 MB idzie zapasową drogą przez serwer FedLine." },
      { type: "fixed", text: "Przycisk „Anuluj” podczas wgrywania i konkretne komunikaty o błędach." },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-12-09",
    title: "Linki i przewijany profil",
    items: [
      { type: "new", text: "Zakładka Linki: ponad 50 serwisów z ich ikonami, okno dodawania na środku ekranu, przeciąganie kolejności." },
      { type: "new", text: "Cztery pozycje ikon (w karcie, lewa krawędź, prawa krawędź, góra strony), trzy kolory i suwak widoczności." },
      { type: "new", text: "Profil ma teraz trzy ekrany: karta, odtwarzacz z playlistą i karta ekipy." },
      { type: "new", text: "Podpisy po najechaniu na odznaki, wyświetlenia, datę dołączenia i ikony linków." },
      { type: "improved", text: "Odtwarzacz pokazuje okładkę, postęp utworu i całą playlistę z możliwością wyboru utworu." },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-12-09",
    title: "Ekipy, Gaming i podgląd linku",
    items: [
      { type: "new", text: "Ekipy: wspólna strona pod fedline.pl/e/nazwa z logo, banerem, opisem i listą członków. Zakładanie z Premium, dołączanie za darmo." },
      { type: "new", text: "Zaproszenia po nicku i link z zaproszeniem, role lidera i zastępcy, funkcje członków." },
      { type: "new", text: "Tag ekipy pod nickiem na profilu każdego członka." },
      { type: "new", text: "Inne → Gaming: FiveM, RedM, Minecraft, CS2, Rust i Garry's Mod z liczbą graczy na żywo i przyciskiem „Połącz”." },
      { type: "new", text: "Karta postaci RP dla FiveM i RedM: imię, frakcja, ranga, status i historia." },
      { type: "new", text: "Własny obrazek podglądu linku dla każdego profilu i ekipy na Discordzie, Messengerze i X." },
      { type: "improved", text: "Ekran ładowania z logo przy wejściu na każdą stronę." },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-12-09",
    title: "Nowe logo, centrum pomocy i support",
    items: [
      { type: "new", text: "Nowe logo FedLine w całym serwisie, w ikonie karty i na środku kodu QR." },
      { type: "new", text: "Centrum pomocy z dokumentacją wszystkich funkcji i wyszukiwarką." },
      { type: "new", text: "Formularz kontaktu z supportem, regulamin i ten changelog." },
      { type: "new", text: "Własna strona 404 oraz ekran „ten link jest wolny” z przyciskiem do zajęcia linku." },
      { type: "fixed", text: "Panel admina nie ładował się w nieskończoność przy obciążonej bazie." },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-12-09",
    title: "Kody Premium i moderacja",
    items: [
      { type: "new", text: "Kody Premium – wpiszesz je w zakładce Premium w polu „Masz kod?”." },
      { type: "new", text: "Zakładka Premium pokazuje efekty na żywo, na Twoim avatarze." },
      { type: "improved", text: "Panel lepiej wykorzystuje szerokie ekrany; Ustawienia mają dwie kolumny." },
      { type: "new", text: "Zawieszone strony pokazują właścicielowi powód w panelu." },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-12-09",
    title: "Premium, playlista i motywy",
    items: [
      { type: "new", text: "FedLine Premium za 19,99 zł jednorazowo: ramki avatara, efekty kursora, animacje wejścia i widżety." },
      { type: "new", text: "Playlista do 5 utworów z okładkami, po kolei lub losowo." },
      { type: "new", text: "Efekty reagujące na muzykę i wizualizer." },
      { type: "new", text: "Baner profilu, także prosto z Discorda." },
      { type: "new", text: "Gradient i 8 czcionek nicku, animowany tytuł karty przeglądarki." },
      { type: "new", text: "7 gotowych motywów oraz eksport i import wyglądu kodem." },
      { type: "improved", text: "Usunięto odznaki DJ i Stylista." },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-12-09",
    title: "Start FedLine",
    items: [
      { type: "new", text: "Strony bio pod fedline.pl/nick z tłem, muzyką, kursorem i efektami." },
      { type: "new", text: "Logowanie przez Discorda i panel z podglądem na żywo." },
      { type: "new", text: "Status z Discorda, statystyki odwiedzin, odznaki i kod QR." },
      { type: "new", text: "Strona dostępna po polsku, angielsku i ukraińsku." },
    ],
  },
];

const en: Release[] = [
  {
    version: "1.8.2",
    date: "2026-12-12",
    title: "Laptop and phone fixes",
    items: [
      { type: "fixed", text: "Cursor trail, the card pulsing to the music, avatar frames and background effects now also work on computers with animations turned off in the system (common on Windows laptops). They are just softer there." },
      { type: "fixed", text: "Music and its analysis resume on the first click if the browser paused them when the page opened." },
      { type: "fixed", text: "When the profile card is taller than the screen, the next-screen hint sits under the card instead of on it." },
      { type: "fixed", text: "On phones the “made with FedLine” badge shows only on the last screen, so it no longer covers content." },
      { type: "improved", text: "Panel on phones: all tabs in one scrollable bar, nothing spills off the screen in Customize and Premium, and hiding songs works on phones too." },
      { type: "improved", text: "On smaller laptops the panel preview is shorter, so the settings are closer." },
    ],
  },
  {
    version: "1.8.1",
    date: "2026-12-10",
    title: "The playlist plays on its own",
    items: [
      { type: "fixed", text: "When a song ends, the next one starts right away, and after the last one the playlist starts over." },
      { type: "new", text: "You can hide a song on your page without removing it from the playlist: click the eye next to it in Customize → Files." },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-12-10",
    title: "New music and crew screens",
    items: [
      { type: "new", text: "A mini player in the top-left corner of the profile: cover, title and bars that move to the music. It hides on the music screen and can be turned off in Customize → Extras." },
      { type: "improved", text: "New music screen: a big vinyl record that spins while playing, a tone arm, track time and a cleaner playlist." },
      { type: "improved", text: "New crew screen: a large logo over the banner, a full-width name, members with avatars and profile links, and the crew Discord button." },
      { type: "new", text: "Widget borders: subtle, none, solid, glow, gradient or dashed, with your own colour, thickness and rounding (Customize → Widgets)." },
      { type: "fixed", text: "A tall profile card on phones is no longer cut off at the top." },
    ],
  },
  {
    version: "1.7.1",
    date: "2026-12-10",
    title: "Avatar and logo cropping",
    items: [
      { type: "new", text: "After choosing an avatar or crew logo, a crop window opens: move the image, zoom in or out, then upload." },
      { type: "new", text: "GIFs can be uploaded without cropping to keep the animation." },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-12-10",
    title: "New file storage",
    items: [
      { type: "improved", text: "Files (avatar, banner, background, music, crew logo) now go to a new, faster storage. Uploads take seconds and no longer hang." },
      { type: "improved", text: "Files you uploaded earlier keep working." },
      { type: "improved", text: "The “Bought FedLine Premium” badge is now simply “Premium”." },
      { type: "fixed", text: "Removed and replaced files are deleted from storage too." },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-12-09",
    title: "“About me” screen and screen-by-screen scrolling",
    items: [
      { type: "new", text: "New “About me” screen: a heading, points with bold text and links, and a clock in your time zone (More → About)." },
      { type: "new", text: "Profiles scroll screen by screen: one scroll, swipe or arrow key moves to the next screen." },
      { type: "new", text: "Navigation dots on the side of the profile." },
    ],
  },
  {
    version: "1.5.1",
    date: "2026-12-09",
    title: "File upload fixes",
    items: [
      { type: "fixed", text: "Avatar, banner, music and crew logo uploads no longer hang forever: after 20 s without progress you get an error." },
      { type: "fixed", text: "If the direct upload fails, files up to 4 MB take a backup route through the FedLine server." },
      { type: "fixed", text: "A Cancel button while uploading and clear error messages." },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-12-09",
    title: "Links and a scrolling profile",
    items: [
      { type: "new", text: "Links tab: over 50 sites with their icons, an add window in the middle of the screen and drag-to-reorder." },
      { type: "new", text: "Four icon positions (in the card, left edge, right edge, top of page), three colors and a visibility slider." },
      { type: "new", text: "Profiles now have three screens: the card, the player with playlist and the crew card." },
      { type: "new", text: "Hover labels on badges, views, join date and link icons." },
      { type: "improved", text: "The player shows the cover, song progress and the whole playlist, and you can pick a song." },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-12-09",
    title: "Crews, Gaming and link previews",
    items: [
      { type: "new", text: "Crews: a shared page at fedline.pl/e/name with a logo, banner, description and member list. Starting one needs Premium, joining is free." },
      { type: "new", text: "Invites by nick and invite links, leader and deputy roles, member titles." },
      { type: "new", text: "The crew tag shows under every member's name." },
      { type: "new", text: "More → Gaming: FiveM, RedM, Minecraft, CS2, Rust and Garry's Mod with live player counts and a Connect button." },
      { type: "new", text: "RP character card for FiveM and RedM: name, faction, rank, status and backstory." },
      { type: "new", text: "Every profile and crew gets its own link preview image on Discord, Messenger and X." },
      { type: "improved", text: "Loading screen with the logo on every page." },
    ],
  },
  {
    version: "1.3.0", date: "2026-12-09", title: "New logo, help center and support",
    items: [
      { type: "new", text: "The new FedLine logo across the site, in the browser tab icon and in the middle of your QR code." },
      { type: "new", text: "A help center documenting every feature, with search." },
      { type: "new", text: "Support contact form, terms of service and this changelog." },
      { type: "new", text: "A custom 404 page and a “this link is free” screen with a claim button." },
      { type: "fixed", text: "The admin panel no longer loads forever when the database is busy." },
    ],
  },
  {
    version: "1.2.0", date: "2026-12-09", title: "Premium codes and moderation",
    items: [
      { type: "new", text: "Premium codes – enter them in the Premium tab under “Have a code?”." },
      { type: "new", text: "The Premium tab shows effects live, on your own avatar." },
      { type: "improved", text: "The panel uses wide screens better; Settings has two columns." },
      { type: "new", text: "Suspended pages show the owner the reason in the panel." },
    ],
  },
  {
    version: "1.1.0", date: "2026-12-09", title: "Premium, playlist and themes",
    items: [
      { type: "new", text: "FedLine Premium for 19.99 PLN once: avatar frames, cursor effects, entry animations and widgets." },
      { type: "new", text: "Playlist of up to 5 songs with covers, in order or shuffled." },
      { type: "new", text: "Music-reactive effects and a visualizer." },
      { type: "new", text: "Profile banner, also straight from Discord." },
      { type: "new", text: "Name gradient, 8 name fonts and an animated browser tab title." },
      { type: "new", text: "7 ready-made themes plus look export and import via code." },
      { type: "improved", text: "Removed the DJ and Customizer badges." },
    ],
  },
  {
    version: "1.0.0", date: "2026-12-09", title: "FedLine launch",
    items: [
      { type: "new", text: "Bio pages at fedline.pl/name with background, music, cursor and effects." },
      { type: "new", text: "Discord login and a panel with live preview." },
      { type: "new", text: "Discord status, visit analytics, badges and a QR code." },
      { type: "new", text: "Available in Polish, English and Ukrainian." },
    ],
  },
];

const uk: Release[] = [
  {
    version: "1.8.2",
    date: "2026-12-12",
    title: "Виправлення для ноутбуків і телефонів",
    items: [
      { type: "fixed", text: "Слід курсора, пульсація картки в ритм музики, рамки аватара й ефекти тла тепер працюють і на комп’ютерах із вимкненими анімаціями в системі (часто на ноутбуках з Windows). Там вони просто м’якші." },
      { type: "fixed", text: "Музика та її аналіз відновлюються після першого кліку, якщо браузер призупинив їх під час відкриття сторінки." },
      { type: "fixed", text: "Коли картка профілю вища за екран, підказка про наступний екран стоїть під карткою, а не на ній." },
      { type: "fixed", text: "На телефоні напис «зроблено у FedLine» показується лише на останньому екрані й більше не закриває вміст." },
      { type: "improved", text: "Панель на телефоні: усі вкладки в одній смузі з прокручуванням, у Налаштувати й Premium нічого не виходить за екран, а приховування треків працює й на телефоні." },
      { type: "improved", text: "На менших ноутбуках попередній перегляд у панелі нижчий, тож налаштування ближче." },
    ],
  },
  {
    version: "1.8.1",
    date: "2026-12-10",
    title: "Плейлист грає сам",
    items: [
      { type: "fixed", text: "Коли трек закінчується, одразу починається наступний, а після останнього плейлист починається спочатку." },
      { type: "new", text: "Трек можна сховати на сторінці, не видаляючи його з плейлиста: натисни на око біля треку в Налаштувати → Файли." },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-12-10",
    title: "Нові екрани музики й команди",
    items: [
      { type: "new", text: "Міні-плеєр у лівому верхньому куті профілю: обкладинка, назва й смужки, що рухаються в ритм музики. Ховається на екрані з музикою, вимикається в Налаштуваннях → Додатково." },
      { type: "improved", text: "Новий екран музики: велика вінілова платівка, що крутиться під час відтворення, тонарм, час треку й зручніший плейлист." },
      { type: "improved", text: "Новий екран команди: велике лого на тлі банера, назва на весь екран, учасники з аватарами й посиланнями на профілі та кнопка Discord команди." },
      { type: "new", text: "Рамки віджетів: делікатна, без рамки, суцільна, сяйво, градієнт або пунктир, зі своїм кольором, товщиною й заокругленням (Налаштування → Віджети)." },
      { type: "fixed", text: "Висока картка профілю на телефоні більше не обрізається зверху." },
    ],
  },
  {
    version: "1.7.1",
    date: "2026-12-10",
    title: "Обрізання аватара й логотипа",
    items: [
      { type: "new", text: "Після вибору аватара або логотипа команди відкривається вікно кадру: посунь зображення, наблизь чи віддали й завантаж." },
      { type: "new", text: "GIF можна завантажити без обрізання, щоб зберегти анімацію." },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-12-10",
    title: "Нове сховище файлів",
    items: [
      { type: "improved", text: "Файли (аватар, банер, фон, музика, логотип команди) тепер потрапляють до нового, швидшого сховища. Завантаження триває секунди й не зависає." },
      { type: "improved", text: "Раніше завантажені файли працюють як і раніше." },
      { type: "improved", text: "Значок «Придбано FedLine Premium» тепер називається просто «Premium»." },
      { type: "fixed", text: "Видалені й замінені файли також зникають зі сховища." },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-12-09",
    title: "Екран «Про мене» і прокручування екранами",
    items: [
      { type: "new", text: "Новий екран «Про мене»: заголовок, пункти з жирним текстом і посиланнями та годинник у твоєму часовому поясі (Інше → Про мене)." },
      { type: "new", text: "Профіль прокручується екранами: одне прокручування, свайп або стрілка переносить на наступний екран." },
      { type: "new", text: "Крапки навігації збоку профілю." },
    ],
  },
  {
    version: "1.5.1",
    date: "2026-12-09",
    title: "Виправлення завантаження файлів",
    items: [
      { type: "fixed", text: "Завантаження аватара, банера, музики і логотипу команди більше не зависає: після 20 с без прогресу показується помилка." },
      { type: "fixed", text: "Якщо пряме завантаження не вдалося, файли до 4 МБ йдуть запасним шляхом через сервер FedLine." },
      { type: "fixed", text: "Кнопка «Скасувати» під час завантаження і зрозумілі повідомлення про помилки." },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-12-09",
    title: "Посилання і прокручуваний профіль",
    items: [
      { type: "new", text: "Вкладка «Посилання»: понад 50 сервісів з їхніми іконками, вікно додавання посередині екрана і перетягування порядку." },
      { type: "new", text: "Чотири розташування іконок (у картці, лівий край, правий край, верх сторінки), три кольори і повзунок видимості." },
      { type: "new", text: "Профіль тепер має три екрани: картка, плеєр із плейлистом і картка команди." },
      { type: "new", text: "Підписи при наведенні на значки, перегляди, дату приєднання та іконки посилань." },
      { type: "improved", text: "Плеєр показує обкладинку, прогрес треку і весь плейлист з вибором треку." },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-12-09",
    title: "Команди, ігри та прев'ю посилань",
    items: [
      { type: "new", text: "Команди: спільна сторінка fedline.pl/e/назва з логотипом, банером, описом і списком учасників. Створення з Premium, приєднання безкоштовне." },
      { type: "new", text: "Запрошення за ніком і посилання-запрошення, ролі лідера й заступника, ролі учасників." },
      { type: "new", text: "Тег команди під ніком у профілі кожного учасника." },
      { type: "new", text: "Інше → Ігри: FiveM, RedM, Minecraft, CS2, Rust і Garry's Mod з кількістю гравців наживо та кнопкою «Підключитися»." },
      { type: "new", text: "Картка RP-персонажа для FiveM і RedM: ім'я, фракція, ранг, статус і історія." },
      { type: "new", text: "Власне зображення прев'ю посилання для кожного профілю та команди в Discord, Messenger і X." },
      { type: "improved", text: "Екран завантаження з логотипом на кожній сторінці." },
    ],
  },
  {
    version: "1.3.0", date: "2026-12-09", title: "Новий логотип, центр допомоги й підтримка",
    items: [
      { type: "new", text: "Новий логотип FedLine на всьому сайті, в іконці вкладки й посередині QR-коду." },
      { type: "new", text: "Центр допомоги з документацією всіх функцій і пошуком." },
      { type: "new", text: "Форма зв’язку з підтримкою, правила й цей changelog." },
      { type: "new", text: "Власна сторінка 404 і екран «посилання вільне» з кнопкою, щоб його зайняти." },
      { type: "fixed", text: "Панель адміна більше не вантажиться безкінечно при навантаженій базі." },
    ],
  },
  {
    version: "1.2.0", date: "2026-12-09", title: "Коди Premium і модерація",
    items: [
      { type: "new", text: "Коди Premium – вводь їх у вкладці Premium у полі «Маєш код?»." },
      { type: "new", text: "Вкладка Premium показує ефекти наживо на твоєму аватарі." },
      { type: "improved", text: "Панель краще використовує широкі екрани." },
      { type: "new", text: "Власник призупиненої сторінки бачить причину в панелі." },
    ],
  },
  {
    version: "1.1.0", date: "2026-12-09", title: "Premium, плейлист і теми",
    items: [
      { type: "new", text: "FedLine Premium за 19,99 zł одноразово: рамки аватара, ефекти курсора, анімації входу й віджети." },
      { type: "new", text: "Плейлист до 5 треків з обкладинками." },
      { type: "new", text: "Ефекти, що реагують на музику, і візуалізатор." },
      { type: "new", text: "Банер профілю, також з Discord." },
      { type: "new", text: "Градієнт і 8 шрифтів ніку, анімована назва вкладки." },
      { type: "new", text: "7 готових тем і експорт/імпорт вигляду кодом." },
      { type: "improved", text: "Прибрано значки DJ і Стиліст." },
    ],
  },
  {
    version: "1.0.0", date: "2026-12-09", title: "Запуск FedLine",
    items: [
      { type: "new", text: "Біо-сторінки fedline.pl/nik з фоном, музикою, курсором і ефектами." },
      { type: "new", text: "Вхід через Discord і панель з живим переглядом." },
      { type: "new", text: "Статус Discord, статистика відвідувань, значки й QR-код." },
      { type: "new", text: "Польська, англійська та українська мови." },
    ],
  },
];

export const CHANGELOG: Record<Locale, Release[]> = { pl, en, uk };
