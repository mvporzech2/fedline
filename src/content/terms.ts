import type { Locale } from "@/lib/i18n";
import { OPERATOR } from "./site";

export type TermsDoc = { title: string; intro: string; sections: { h: string; p: string[] }[] };

const pl: TermsDoc = {
  title: "Regulamin i polityka prywatności",
  intro:
    "Ten dokument opisuje zasady korzystania z FedLine oraz to, jakie dane zbieramy i po co. Korzystając z serwisu, akceptujesz poniższe zasady.",
  sections: [
    {
      h: "Postanowienia ogólne",
      p: [
        `Serwis FedLine, dostępny pod adresem fedline.pl, prowadzi ${OPERATOR.name}, ${OPERATOR.address}, ${OPERATOR.taxId} (dalej: „Operator”).`,
        `Kontakt z Operatorem: ${OPERATOR.email} albo formularz na stronie fedline.pl/support.`,
        "Do korzystania z serwisu potrzebujesz aktualnej przeglądarki internetowej i konta Discord.",
      ],
    },
    {
      h: "Definicje",
      p: [
        "Serwis – strona fedline.pl wraz z panelem użytkownika.",
        "Użytkownik – osoba, która zalogowała się do Serwisu przez Discorda.",
        "Strona – publiczna wizytówka Użytkownika pod adresem fedline.pl/[końcówka].",
        "Premium – płatny, jednorazowy dostęp do dodatkowych funkcji Strony.",
        "Kod Premium – jednorazowy kod, który aktywuje Premium bez płatności.",
      ],
    },
    {
      h: "Konto",
      p: [
        "Logowanie odbywa się wyłącznie przez Discorda. Serwis otrzymuje od Discorda tylko identyfikator, nazwę użytkownika, avatar i baner. Nie mamy dostępu do Twojego hasła, wiadomości ani serwerów.",
        "Korzystając z Serwisu, oświadczasz, że masz co najmniej 16 lat albo zgodę rodzica lub opiekuna prawnego.",
        "Jedno konto Discord może mieć jedną Stronę. Końcówkę linku można zmienić w ustawieniach, jeśli nowa jest wolna.",
      ],
    },
    {
      h: "Treści na Stronie",
      p: [
        "Za treści umieszczone na Stronie (teksty, obrazy, filmy, muzykę, kursory) odpowiada Użytkownik. Wgrywając je, potwierdzasz, że masz do nich prawa.",
        "Zabronione są w szczególności: treści pornograficzne i seksualizujące osoby niepełnoletnie, przemoc i jej gloryfikacja, mowa nienawiści, nękanie, podszywanie się pod inne osoby lub marki, oszustwa, phishing, malware, spam oraz naruszanie praw autorskich i prywatności innych osób.",
        "Udzielasz Operatorowi niewyłącznej, nieodpłatnej licencji na przechowywanie i wyświetlanie tych treści w zakresie potrzebnym do działania Strony. Licencja wygasa po usunięciu treści lub Strony.",
      ],
    },
    {
      h: "Moderacja",
      p: [
        "Operator może zawiesić lub usunąć Stronę, która narusza Regulamin lub prawo. Przy zawieszeniu powód widać w panelu użytkownika.",
        "Od decyzji możesz się odwołać przez fedline.pl/support. Odpowiadamy w ciągu 14 dni.",
        "Treści naruszające prawo możesz zgłosić przez fedline.pl/support, podając link do Strony.",
      ],
    },
    {
      h: "Premium",
      p: [
        "Premium kosztuje 19,99 zł brutto i jest płatne jednorazowo. Daje dożywotni dostęp do funkcji opisanych w zakładce Premium, przypisany do konta Discord, którym kupujesz.",
        "Płatności obsługuje Stripe Payments Europe Ltd. Dostępne metody to m.in. BLIK, Przelewy24 i karty płatnicze. Operator nie przechowuje danych kart.",
        "Premium jest treścią cyfrową, która nie jest zapisana na nośniku materialnym. Włączamy je od razu po zaksięgowaniu płatności.",
        "Przed zakupem wyrażasz zgodę na rozpoczęcie świadczenia przed upływem terminu do odstąpienia od umowy i przyjmujesz do wiadomości, że tracisz prawo odstąpienia od umowy (art. 38 ust. 1 pkt 13 ustawy o prawach konsumenta).",
        "Usunięcie lub zawieszenie Strony nie odbiera Premium przypisanego do konta.",
      ],
    },
    {
      h: "Kody Premium",
      p: [
        "Kod Premium można wykorzystać tylko zgodnie z liczbą użyć i terminem ważności ustalonymi przez Operatora.",
        "Kod nie ma wartości pieniężnej i nie podlega wymianie na gotówkę.",
        "Kod wykorzystany przez konto, które ma już Premium, pozostaje niewykorzystany.",
      ],
    },
    {
      h: "Reklamacje",
      p: [
        "Reklamacje dotyczące działania Serwisu lub Premium zgłaszaj przez fedline.pl/support. Opisz problem i podaj swój link FedLine.",
        "Odpowiadamy w ciągu 14 dni od otrzymania reklamacji, na adres e-mail podany w zgłoszeniu.",
      ],
    },
    {
      h: "Dane osobowe i pliki cookie",
      p: [
        "Administratorem danych jest Operator. Przetwarzamy: identyfikator, nazwę użytkownika, avatar i baner z Discorda; pliki i ustawienia Twojej Strony; datę zakupu Premium i identyfikator płatności Stripe; treść wiadomości wysłanych do supportu.",
        "Ekipy i dane z zakładki Gaming są publiczne: nazwa, tag, logo, opis i lista członków ekipy oraz adres serwera gry i opis postaci są widoczne dla każdego. Żeby pokazać liczbę graczy, nasz serwer łączy się z adresem serwera gry, który podajesz.",
        "Statystyki odwiedzin są zbierane bez identyfikacji osób: zapisujemy jednokierunkowy skrót (hash) adresu IP i przeglądarki ważny jeden dzień, kraj, domenę, z której ktoś przyszedł, i typ urządzenia.",
        "Cele przetwarzania: świadczenie usługi (art. 6 ust. 1 lit. b RODO), rozliczenia i obowiązki podatkowe (lit. c), bezpieczeństwo, statystyki i obsługa zgłoszeń (lit. f).",
        "Dane powierzamy podmiotom, które pomagają prowadzić Serwis: Vercel (hosting i pliki), Neon (baza danych), Stripe (płatności), Resend (e-mail), Discord (logowanie). Status z Discorda jest pobierany z publicznego API Lanyard bezpośrednio przez przeglądarkę odwiedzającego.",
        "Dane przechowujemy, dopóki masz Stronę lub konto. Dane rozliczeniowe przechowujemy tak długo, jak wymaga tego prawo.",
        "Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia, sprzeciwu oraz skargi do Prezesa UODO. Napisz na support@fedline.pl.",
        "Używamy tylko niezbędnych plików cookie: sesji logowania i wybranego języka. Nie używamy cookies reklamowych ani śledzących.",
      ],
    },
    {
      h: "Odpowiedzialność",
      p: [
        "Dokładamy starań, żeby Serwis działał bez przerw, ale mogą zdarzyć się prace techniczne lub awarie.",
        "Operator nie odpowiada za treści publikowane przez Użytkowników ani za działanie usług zewnętrznych (Discord, Lanyard, Stripe). Nie ogranicza to uprawnień konsumentów wynikających z przepisów prawa.",
      ],
    },
    {
      h: "Zmiany Regulaminu i postanowienia końcowe",
      p: [
        "Operator może zmienić Regulamin z ważnych przyczyn, np. zmiany przepisów lub funkcji Serwisu. Zmiany ogłaszamy w Serwisie z co najmniej 7-dniowym wyprzedzeniem. Zakupione Premium pozostaje aktywne.",
        "W sprawach nieuregulowanych stosuje się prawo polskie. Konsument może skorzystać z pozasądowych sposobów rozwiązywania sporów, np. rzecznika konsumentów.",
        "Wersja polska Regulaminu jest wiążąca. Wersje w innych językach są tłumaczeniem.",
      ],
    },
  ],
};

const en: TermsDoc = {
  title: "Terms of Service and Privacy Policy",
  intro: "This document explains the rules for using FedLine and what data we collect and why. By using the service you accept these rules.",
  sections: [
    {
      h: "General",
      p: [
        `FedLine, available at fedline.pl, is operated by ${OPERATOR.name}, ${OPERATOR.address}, ${OPERATOR.taxId} (the “Operator”).`,
        `Contact: ${OPERATOR.email} or the form at fedline.pl/support.`,
        "You need an up-to-date web browser and a Discord account to use the service.",
      ],
    },
    {
      h: "Definitions",
      p: [
        "Service – the fedline.pl website and user panel.",
        "User – a person who logged in to the Service with Discord.",
        "Page – a User's public profile at fedline.pl/[ending].",
        "Premium – paid, one-time access to extra Page features.",
        "Premium code – a code that activates Premium without payment.",
      ],
    },
    {
      h: "Account",
      p: [
        "You log in only with Discord. The Service receives only your ID, username, avatar and banner. We have no access to your password, messages or servers.",
        "By using the Service you confirm you are at least 16 years old or have a parent's or guardian's consent.",
        "One Discord account can have one Page. You can change the link ending in Settings if the new one is free.",
      ],
    },
    {
      h: "Content on your Page",
      p: [
        "You are responsible for everything you put on your Page (texts, images, videos, music, cursors) and confirm you have the rights to it.",
        "Prohibited content includes: pornography and any sexualisation of minors, violence and its glorification, hate speech, harassment, impersonating people or brands, scams, phishing, malware, spam, and infringing other people's copyright or privacy.",
        "You grant the Operator a non-exclusive, free licence to store and display this content as needed to run your Page. It ends when the content or Page is deleted.",
      ],
    },
    {
      h: "Moderation",
      p: [
        "The Operator may suspend or delete a Page that breaks these Terms or the law. For suspensions, the reason is shown in your panel.",
        "You can appeal via fedline.pl/support. We reply within 14 days.",
        "Report illegal content via fedline.pl/support, including the link to the Page.",
      ],
    },
    {
      h: "Premium",
      p: [
        "Premium costs 19.99 PLN including VAT, paid once. It gives lifetime access to the features listed in the Premium tab, tied to the Discord account you buy with.",
        "Payments are handled by Stripe Payments Europe Ltd. Methods include BLIK, Przelewy24 and cards. The Operator does not store card data.",
        "Premium is digital content not supplied on a tangible medium. It is activated immediately after payment.",
        "Before buying you agree that delivery starts before the withdrawal period ends and acknowledge that you lose the right to withdraw (Art. 38(1)(13) of the Polish Consumer Rights Act).",
        "Deleting or suspending a Page does not remove Premium from the account.",
      ],
    },
    {
      h: "Premium codes",
      p: [
        "A code can be used only within the number of uses and validity period set by the Operator.",
        "Codes have no cash value and cannot be exchanged for money.",
        "A code entered by an account that already has Premium stays unused.",
      ],
    },
    {
      h: "Complaints",
      p: [
        "Send complaints about the Service or Premium via fedline.pl/support. Describe the problem and include your FedLine link.",
        "We reply within 14 days to the email address you provide.",
      ],
    },
    {
      h: "Personal data and cookies",
      p: [
        "The Operator is the data controller. We process: your Discord ID, username, avatar and banner; your Page's files and settings; Premium purchase date and Stripe payment ID; messages you send to support.",
        "Crews and Gaming data are public: a crew's name, tag, logo, description and member list, as well as game server addresses and character descriptions, are visible to everyone. To show player counts, our server contacts the game server address you enter.",
        "Visit statistics don't identify people: we store a one-way hash of IP and browser valid for one day, country, referring domain and device type.",
        "Purposes: providing the service (Art. 6(1)(b) GDPR), accounting and tax duties (c), security, statistics and support (f).",
        "Processors that help run the Service: Vercel (hosting, files), Neon (database), Stripe (payments), Resend (email), Discord (login). Discord status is fetched from the public Lanyard API directly by the visitor's browser.",
        "We keep data while you have a Page or account; billing data as long as the law requires.",
        "You have the right to access, correct, delete, restrict, port your data, to object, and to complain to the Polish supervisory authority (UODO). Write to support@fedline.pl.",
        "We use only essential cookies: login session and chosen language. No advertising or tracking cookies.",
      ],
    },
    {
      h: "Liability",
      p: [
        "We work to keep the Service running, but maintenance or outages can happen.",
        "The Operator is not responsible for content published by Users or for third-party services (Discord, Lanyard, Stripe). This does not limit consumer rights under the law.",
      ],
    },
    {
      h: "Changes and final provisions",
      p: [
        "The Operator may change these Terms for important reasons, such as new laws or features, announced in the Service at least 7 days in advance. Purchased Premium stays active.",
        "Polish law applies. Consumers may use out-of-court dispute resolution, e.g. a consumer ombudsman.",
        "The Polish version is binding; other languages are translations.",
      ],
    },
  ],
};

const uk: TermsDoc = {
  title: "Правила користування та політика конфіденційності",
  intro: "Цей документ описує правила користування FedLine і те, які дані ми збираємо та навіщо. Користуючись сервісом, ти приймаєш ці правила.",
  sections: [
    {
      h: "Загальні положення",
      p: [
        `Сервіс FedLine за адресою fedline.pl веде ${OPERATOR.name}, ${OPERATOR.address}, ${OPERATOR.taxId} (далі – «Оператор»).`,
        `Контакт: ${OPERATOR.email} або форма на fedline.pl/support.`,
        "Для користування потрібні сучасний браузер і акаунт Discord.",
      ],
    },
    {
      h: "Визначення",
      p: [
        "Сервіс – сайт fedline.pl разом із панеллю користувача.",
        "Користувач – особа, яка увійшла в Сервіс через Discord.",
        "Сторінка – публічна візитка Користувача за адресою fedline.pl/[закінчення].",
        "Premium – платний одноразовий доступ до додаткових функцій Сторінки.",
        "Код Premium – код, що активує Premium без оплати.",
      ],
    },
    {
      h: "Акаунт",
      p: [
        "Вхід відбувається лише через Discord. Сервіс отримує тільки ID, нік, аватар і банер. Ми не маємо доступу до твого пароля, повідомлень чи серверів.",
        "Користуючись Сервісом, ти підтверджуєш, що тобі щонайменше 16 років або маєш згоду батьків чи опікуна.",
        "Один акаунт Discord може мати одну Сторінку. Закінчення посилання можна змінити в налаштуваннях, якщо нове вільне.",
      ],
    },
    {
      h: "Вміст Сторінки",
      p: [
        "За вміст Сторінки (тексти, зображення, відео, музику, курсори) відповідає Користувач і підтверджує, що має на нього права.",
        "Заборонено, зокрема: порнографію та будь-яку сексуалізацію неповнолітніх, насильство та його прославлення, мову ворожнечі, цькування, видавання себе за інших людей чи бренди, шахрайство, фішинг, шкідливе ПЗ, спам, порушення авторських прав і приватності.",
        "Ти надаєш Оператору невиключну безоплатну ліцензію на зберігання та показ цього вмісту в межах, потрібних для роботи Сторінки. Вона припиняється після видалення вмісту чи Сторінки.",
      ],
    },
    {
      h: "Модерація",
      p: [
        "Оператор може призупинити або видалити Сторінку, що порушує Правила чи закон. Причину призупинення видно в панелі.",
        "Оскаржити рішення можна через fedline.pl/support. Відповідаємо протягом 14 днів.",
        "Про незаконний вміст повідомляй через fedline.pl/support із посиланням на Сторінку.",
      ],
    },
    {
      h: "Premium",
      p: [
        "Premium коштує 19,99 zł з ПДВ, оплачується одноразово й дає довічний доступ до функцій із вкладки Premium, прив’язаний до акаунта Discord, яким ти купуєш.",
        "Платежі обробляє Stripe Payments Europe Ltd. Доступні BLIK, Przelewy24 і картки. Оператор не зберігає дані карток.",
        "Premium – цифровий вміст без матеріального носія. Вмикається одразу після оплати.",
        "Перед покупкою ти погоджуєшся на початок надання послуги до завершення строку відмови й визнаєш, що втрачаєш право на відмову від договору (ст. 38 ч. 1 п. 13 польського закону про права споживачів).",
        "Видалення або призупинення Сторінки не забирає Premium з акаунта.",
      ],
    },
    {
      h: "Коди Premium",
      p: [
        "Код можна використати лише в межах кількості використань і строку дії, встановлених Оператором.",
        "Код не має грошової вартості й не обмінюється на гроші.",
        "Код, введений акаунтом, що вже має Premium, залишається невикористаним.",
      ],
    },
    {
      h: "Скарги",
      p: [
        "Скарги щодо Сервісу чи Premium надсилай через fedline.pl/support. Опиши проблему й додай своє посилання FedLine.",
        "Відповідаємо протягом 14 днів на вказану e-mail адресу.",
      ],
    },
    {
      h: "Персональні дані та cookie",
      p: [
        "Адміністратор даних – Оператор. Ми обробляємо: ID, нік, аватар і банер з Discord; файли й налаштування Сторінки; дату покупки Premium та ID платежу Stripe; повідомлення в підтримку.",
        "Команди та дані з вкладки «Ігри» публічні: назва, тег, логотип, опис і список учасників команди, а також адреса ігрового сервера й опис персонажа видно всім. Щоб показати кількість гравців, наш сервер звертається до адреси ігрового сервера, яку ти вказуєш.",
        "Статистика відвідувань не ідентифікує людей: зберігаємо односторонній хеш IP і браузера на один день, країну, домен-джерело й тип пристрою.",
        "Цілі: надання послуги (ст. 6 ч. 1 п. b GDPR), облік і податкові обов’язки (c), безпека, статистика та підтримка (f).",
        "Обробники: Vercel (хостинг, файли), Neon (база даних), Stripe (платежі), Resend (e-mail), Discord (вхід). Статус Discord завантажується з публічного API Lanyard напряму браузером відвідувача.",
        "Дані зберігаємо, доки в тебе є Сторінка чи акаунт; платіжні дані – стільки, скільки вимагає закон.",
        "Ти маєш право на доступ, виправлення, видалення, обмеження, перенесення даних, заперечення та скаргу до польського наглядового органу (UODO). Пиши на support@fedline.pl.",
        "Використовуємо лише необхідні cookie: сесію входу та обрану мову. Без рекламних і стежувальних cookie.",
      ],
    },
    {
      h: "Відповідальність",
      p: [
        "Ми дбаємо про безперебійну роботу, але можливі технічні роботи чи збої.",
        "Оператор не відповідає за вміст Користувачів і роботу сторонніх сервісів (Discord, Lanyard, Stripe). Це не обмежує прав споживачів за законом.",
      ],
    },
    {
      h: "Зміни та прикінцеві положення",
      p: [
        "Оператор може змінити Правила з важливих причин, наприклад через нові закони чи функції. Зміни оголошуємо щонайменше за 7 днів. Куплене Premium залишається активним.",
        "Застосовується право Польщі. Споживач може скористатися позасудовим вирішенням спорів.",
        "Обов’язковою є польська версія, інші мови – переклад.",
      ],
    },
  ],
};

export const TERMS: Record<Locale, TermsDoc> = { pl, en, uk };
