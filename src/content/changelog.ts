import type { Locale } from "@/lib/i18n";

export type ChangeType = "new" | "improved" | "fixed";
export type Release = { version: string; date: string; title: string; items: { type: ChangeType; text: string }[] };

/** Newest first. Add a new entry at the top for every update (in all three languages). */
const pl: Release[] = [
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
