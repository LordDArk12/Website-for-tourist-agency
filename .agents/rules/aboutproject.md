---
trigger: always_on
---

🏗️ Stack
LayerToolMarkupSemantic HTML5 (single index.html)StylesVanilla CSS (один style.css) — никаких фреймворковScriptsVanilla JS ES6+ (один main.js)DataGoogle Sheets JSON API (публичная таблица, без бэкенда)GlobeGlobe.gl CDNEmailEmailJS CDN (без сервера)FontsGoogle Fonts — только Poppins (400, 600, 700)IconsLucide Icons CDN или SVG инлайн

🎨 Design System
Цвета
css--color-primary:    #1A73E8;   /* синий — CTA, ссылки, активные состояния */
--color-accent:     #00BCD4;   /* бирюзовый — маркеры глобуса, хайлайты */
--color-hot:        #FF5722;   /* оранжевый — горящие туры, таймер */
--color-bg:         #FFFFFF;
--color-bg-dark:    #0A1628;   /* фон секции глобуса */
--color-text:       #1C1C1E;
--color-text-muted: #6B7280;
--color-border:     #E5E7EB;
--color-success:    #22C55E;
Типографика
cssfont-family: 'Poppins', sans-serif;

--text-xs:   12px;
--text-sm:   14px;
--text-base: 16px;
--text-lg:   20px;
--text-xl:   28px;
--text-2xl:  40px;
--text-hero: clamp(36px, 6vw, 72px);
Отступы (8px grid)
css--space-1: 8px;
--space-2: 16px;
--space-3: 24px;
--space-4: 32px;
--space-5: 48px;
--space-6: 64px;
--space-7: 96px;
Скругления и тени
css--radius-sm:  8px;
--radius-md:  16px;
--radius-lg:  24px;
--radius-pill: 999px;

--shadow-card: 0 4px 20px rgba(0,0,0,0.08);
--shadow-hover: 0 12px 40px rgba(26,115,232,0.18);

🗂️ Структура файлов
/
├── index.html
├── style.css
└── main.js
Всё в трёх файлах. Никаких папок, сборщиков, node_modules.

⚙️ Конфигурационные переменные (верх main.js)
jsconst SHEET_ID             = 'YOUR_GOOGLE_SHEET_ID';
const EMAILJS_SERVICE_ID   = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID  = 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY   = 'YOUR_PUBLIC_KEY';

📊 Google Sheets — правила чтения

Таблица открыта публично (просмотр по ссылке)
URL запроса:

  https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:json&sheet={ИМЯ_ЛИСТА}

Ответ парсится через JSON.parse(text.substring(47).slice(0, -2))
Листы: Туры, Отзывы, Настройки
Никаких хардкод-данных — все тексты, цены, фото только из таблицы
Фото — прямые ссылки (Google Фото direct link / Unsplash / любой CDN)


🗺️ Разделы и якоря
#Разделid якорь1Hero#home2Счётчики#stats3Глобус#destinations4Каталог туров#tours5Горящие туры#hot6Отзывы#reviews7FAQ#faq8Бронирование#booking9Контакты#contacts

🧩 Правила компонентов
Карточка тура

Фото: aspect-ratio: 4/3, object-fit: cover
Hover: transform: translateY(-6px) + --shadow-hover
Бейдж "Горящий": красный пилл поверх фото
Старая цена: text-decoration: line-through, цвет --color-text-muted
Кнопка "Забронировать": цвет --color-primary, pill-форма

Глобус (Globe.gl)

Фон секции: --color-bg-dark
Маркеры: цвет --color-accent, анимация пульса через pointAltitude
Tooltip при hover: карточка с именем тура + ценой
Клик по маркеру: scrollIntoView к карточке тура в каталоге

Таймер горящих туров

Считает до Дата начала тура
Формат: ДД : ЧЧ : ММ : СС
Цвет: --color-hot
Обновление каждую секунду через setInterval

Анимации

Reveal-on-scroll: IntersectionObserver, класс .visible добавляется при попадании в viewport
Стартовое состояние: opacity: 0; transform: translateY(30px)
Финальное: opacity: 1; transform: translateY(0); transition: 0.5s ease

FAQ — аккордеон

Только CSS + минимальный JS (toggle класса .open)
Один открытый элемент одновременно


📱 Адаптивность
БрейкпоинтПоведение> 1024pxДесктоп — 3 колонки карточек768–1024pxПланшет — 2 колонки< 768pxМобайл — 1 колонка, бургер-меню

Навигация на мобайле: бургер → выдвижное меню
Глобус на мобайле: уменьшить до 90vw, отключить авторотацию при тапе


💬 Floating WhatsApp кнопка

Позиция: fixed, правый нижний угол, z-index: 9999
Номер из листа "Настройки"
Ссылка: https://wa.me/{PHONE}?text=Здравствуйте, хочу узнать о туре
Анимация: лёгкий bounce при появлении


✅ Чеклист перед финалом

 Все данные читаются из Google Sheets, ничего не захардкожено
 SHEET_ID и EmailJS ключи вынесены в переменные вверху main.js
 Форма бронирования отправляет письмо через EmailJS
 После отправки формы — сообщение "Спасибо! Мы свяжемся с вами в течение часа"
 Глобус отображает маркеры из колонок Широта/Долгота
 Горящие туры фильтруются по колонке "Горящий = да"
 Все фото — из ссылок в таблице (не placeholder)
 Сайт работает на мобильном
 WhatsApp кнопка ведёт на номер из настроек