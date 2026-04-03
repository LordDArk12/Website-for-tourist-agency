const SHEET_ID = '1VOmAKaq-Mcq6KwH2t9BnN1-XYRueVCzLEOuKeCat6N0';
const EMAILJS_SERVICE_ID = 'service_wy4srja';
const EMAILJS_TEMPLATE_ID = 'template_kpjng8w';
const EMAILJS_PUBLIC_KEY = 'NVp3VRKpLIgGgXM97';

// Global application state
window.appData = {
    tours: [],
    reviews: [],
    settings: {}
};

let currentLang = localStorage.getItem('site_lang') || 'ru';

const translations = {
    ru: {
        nav_home: "Главная", nav_about: "О нас", nav_dest: "Направления",
        nav_tours: "Туры", nav_hot: "Горящие туры", nav_reviews: "Отзывы",
        nav_faq: "FAQ", nav_booking: "Бронирование", nav_contacts: "Контакты",
        hero_title: "Открой мир с нами", hero_subtitle: "Лучшие туры по самым выгодным ценам",
        btn_pick: "Подобрать тур", btn_book: "Забронировать",
        stats_happy: "Счастливых клиентов", stats_countries: "Стран мира", stats_years: "Лет опыта",
        tours_title: "Каталог туров", hot_tours_title: "Горящие туры",
        reviews_title: "Отзывы клиентов", faq_title: "Часто задаваемые вопросы",
        booking_title: "Оставить заявку", form_name: "Ваше имя", form_phone: "Телефон",
        form_email: "Email", form_tour: "Тур", form_option: "Ожидание списка туров...",
        form_btn: "Буду ждать звонка", contacts_title: "Контакты", quick_links: "Быстрые ссылки",
        hot_badge: "Горящий", timer_started: "Тур начался!", timer_d: "Дней",
        timer_h: "Часов", timer_m: "Минут", timer_s: "Секунд"
    },
    kk: {
        nav_home: "Басты бет", nav_about: "Біз туралы", nav_dest: "Бағыттар",
        nav_tours: "Турлар", nav_hot: "Ыстық турлар", nav_reviews: "Пікірлер",
        nav_faq: "ЖҚС", nav_booking: "Брондау", nav_contacts: "Байланыс",
        hero_title: "Әлемді бізбен аш", hero_subtitle: "Ең тиімді бағамен үздік турлар",
        btn_pick: "Турды таңдау", btn_book: "Брондау",
        stats_happy: "Бақытты тұтынушылар", stats_countries: "Әлем елдері", stats_years: "Жыл тәжірибесі",
        tours_title: "Турлар каталогі", hot_tours_title: "Ыстық турлар",
        reviews_title: "Клиенттер пікірлері", faq_title: "Жиі қойылатын сұрақтар",
        booking_title: "Өтінім қалдыру", form_name: "Атыңыз", form_phone: "Телефон",
        form_email: "Email", form_tour: "Тур", form_option: "Турлар тізімі күтілуде...",
        form_btn: "Қоңырау күтемін", contacts_title: "Байланыс", quick_links: "Жылдам сілтемелер",
        hot_badge: "Ыстық", timer_started: "Тур басталды!", timer_d: "Күн",
        timer_h: "Сағат", timer_m: "Минут", timer_s: "Секунд"
    },
    en: {
        nav_home: "Home", nav_about: "About", nav_dest: "Destinations",
        nav_tours: "Tours", nav_hot: "Hot Tours", nav_reviews: "Reviews",
        nav_faq: "FAQ", nav_booking: "Booking", nav_contacts: "Contacts",
        hero_title: "Discover the world with us", hero_subtitle: "Best tours at the most affordable prices",
        btn_pick: "Find a tour", btn_book: "Book now",
        stats_happy: "Happy clients", stats_countries: "Countries", stats_years: "Years of experience",
        tours_title: "Tour Catalog", hot_tours_title: "Hot Tours",
        reviews_title: "Customer Reviews", faq_title: "Frequently Asked Questions",
        booking_title: "Leave a request", form_name: "Your name", form_phone: "Phone",
        form_email: "Email", form_tour: "Tour", form_option: "Waiting for tour list...",
        form_btn: "I'll wait for a call", contacts_title: "Contacts", quick_links: "Quick links",
        hot_badge: "Hot", timer_started: "Tour started!", timer_d: "Days",
        timer_h: "Hours", timer_m: "Minutes", timer_s: "Seconds"
    }
};

function getLocalizedValue(item, key) {
    if (!item) return null;
    if (currentLang !== 'ru') {
        const localizedKeyL = `${key} (${currentLang})`;
        const localizedKeyU = `${key} (${currentLang.toUpperCase()})`;
        if (item[localizedKeyL] !== undefined && item[localizedKeyL] !== null && item[localizedKeyL] !== "") return item[localizedKeyL];
        if (item[localizedKeyU] !== undefined && item[localizedKeyU] !== null && item[localizedKeyU] !== "") return item[localizedKeyU];
    }
    return item[key];
}

function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('site_lang', lang);

    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            if (el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'email' || el.type === 'tel')) {
                el.placeholder = translations[lang][key];
            } else {
                el.textContent = translations[lang][key];
            }
        }
    });

    // Re-render UI chunks that contain data dynamically injected
    if (window.appData.tours && window.appData.tours.length > 0) {
        populateToursDropdown(window.appData.tours);
        renderTours(window.appData.tours);
        renderHotTours(window.appData.tours);
    }
    if (window.appData.reviews && window.appData.reviews.length > 0) {
        renderReviews(window.appData.reviews);
    }
    initFAQ();
}

function initLanguageToggle() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setLanguage(e.target.dataset.lang);
        });
    });
    // Set initial text
    setLanguage(currentLang);
}

/**
 * Загружает данные из листа Google Таблицы по имени
 * @param {string} sheetName Имя листа
 * @returns {Promise<Array<Object>>} Массив объектов
 */
async function fetchSheet(sheetName) {
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(sheetName)}`;
    try {
        const response = await fetch(url);
        const text = await response.text();

        // Ищем начало JSON независимо от префикса /*O_o*/
        const startMarker = "google.visualization.Query.setResponse(";
        const startIndex = text.indexOf(startMarker);
        if (startIndex === -1) {
            console.error(`Маркер не найден в ответе для листа "${sheetName}":`, text.slice(0, 200));
            return [];
        }

        // Вырезаем JSON между маркером и последней ")"
        const jsonString = text.substring(startIndex + startMarker.length, text.lastIndexOf(')'));
        const json = JSON.parse(jsonString);

        if (json.status === "error") {
            console.error(`API вернул ошибку для листа "${sheetName}":`, json.errors);
            return [];
        }

        const cols = json.table.cols.map(col => col.label);

        return json.table.rows.map(row => {
            const rowObj = {};
            row.c.forEach((cell, i) => {
                rowObj[cols[i]] = cell ? cell.v : null;
            });
            return rowObj;
        });
    } catch (error) {
        console.error(`Ошибка при загрузке листа "${sheetName}":`, error);
        return [];
    }
}

/**
 * Инициализация данных при старте
 */
async function initData() {
    try {
        // Загрузить все три листа
        const [toursData, reviewsData, settingsData] = await Promise.all([
            fetchSheet('Туры'),
            fetchSheet('Отзывы'),
            fetchSheet('Настройки')
        ]);
        
        console.log('Загруженные данные (Туры):', toursData);
        console.log('Загруженные данные (Отзывы):', reviewsData);
        console.log('Загруженные данные (Настройки):', settingsData);

        window.appData.tours = toursData;
        window.appData.reviews = reviewsData;

        // Преобразуем настройки в удобный объект. 
        // Предполагаем, что Настройки либо в формате 1 строка со всеми колонками,
        // либо ключ-значение. Ниже проверяем формат.
        let settingsObj = {};
        if (settingsData.length > 0) {
            // Если есть колонки 'Ключ' и 'Значение', преобразуем в объект
            if (settingsData[0].hasOwnProperty('Ключ') && settingsData[0].hasOwnProperty('Значение')) {
                settingsData.forEach(row => {
                    if (row['Ключ']) {
                        settingsObj[row['Ключ']] = row['Значение'];
                    }
                });
            } else {
                // Иначе просто берем первую строку (Название, Телефон, Email, и т.д.)
                settingsObj = settingsData[0];
            }
        }
        window.appData.settings = settingsObj;

        // Применить конфигурацию
        applySettings(settingsObj);

        // Заполнить список туров в форме бронирования
        populateToursDropdown(toursData);

        // Инициализация глобуса и других секций
        renderTours(toursData);
        renderHotTours(toursData);
        renderReviews(reviewsData);
        setTimeout(() => initGlobe(toursData), 100);
        initFAQ();
        initBookingForm();
        initAnimations();
        initMobileMenu();
        initCounters();
        
        // Setup Language
        initLanguageToggle();

    } catch (error) {
        console.error('Ошибка инициализации данных:', error);
    }
}

/**
 * Применяет загруженные настройки к DOM
 */
function applySettings(settings) {
    if (!settings) {
        console.warn('Настройки не загружены или пусты, используются значения по умолчанию.');
        settings = {};
    }
    
    // Вставить название агентства и логотип
    const agencyName = settings['Название'] || settings['Agency'] || 'Travel Tours';
    const logoUrl = settings['Логотип'] || settings['Logo'] || 'logo.png'; // Ищем логотип в таблице или локальный
    
    document.querySelectorAll('.logo').forEach(el => {
        // Если хотим использовать картинку логотипа (PEGAS travel)
        if (logoUrl) {
            el.innerHTML = `
                <img src="${logoUrl}" alt="${agencyName}" class="agency-logo-img" 
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                <span style="display: none;">${agencyName}</span>
            `;
        } else {
            el.textContent = agencyName;
        }
    });

    document.querySelectorAll('.agency-name').forEach(el => {
        el.textContent = agencyName;
    });

    // Вставить телефон
    const phone = String(settings['Телефон'] || settings['Phone'] || '');
    if (phone) {
        document.querySelectorAll('.agency-phone').forEach(el => {
            el.textContent = phone;
            if (el.tagName.toLowerCase() === 'a') {
                el.href = `tel:${phone.replace(/[^0-9+]/g, '')}`; // Очищаем от мусора для ссылки
            }
        });
    }

    // Вставить email
    const email = String(settings['Email'] || '');
    if (email) {
        document.querySelectorAll('.agency-email').forEach(el => {
            el.textContent = email;
            if (el.tagName.toLowerCase() === 'a') {
                el.href = `mailto:${email}`;
            }
        });
    }

    // Вставить адрес
    const address = String(settings['Адрес'] || settings['Address'] || '');
    if (address) {
        document.querySelectorAll('.agency-address').forEach(el => {
            el.textContent = address;
        });
    }

    // Настроить плавающую кнопку WhatsApp
    const waButton = document.querySelector('.floating-whatsapp');
    if (waButton && phone) {
        // Очищаем телефон для WhatsApp API 
        // (убираем все кроме цифр, удаляем начальный + если есть, но обычно wa.me ожидает номер с кодом страны)
        const cleanPhone = phone.replace(/[^0-9]/g, '');
        waButton.href = `https://wa.me/${cleanPhone}?text=Здравствуйте, хочу узнать о туре`;
        waButton.style.display = 'flex';
    }
}

/**
 * Заполняет выпадающий список туров в форме бронирования
 */
function populateToursDropdown(tours) {
    // Ищем select формы бронирования по возможным name, id или классам
    const selects = document.querySelectorAll('select[name="tour"], #tour-select, .tour-dropdown');

    selects.forEach(select => {
        select.innerHTML = ''; // Очищаем перед заполнением

        // Создаем пункт по умолчанию
        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = (translations[currentLang] && translations[currentLang].form_option) || 'Выберите тур...';
        defaultOption.setAttribute('data-i18n', 'form_option');
        defaultOption.disabled = true;
        defaultOption.selected = true;
        select.appendChild(defaultOption);

        // Добавляем туры из таблицы
        tours.forEach(tour => {
            // Определяем колонку, где лежит название тура
            const tourName = getLocalizedValue(tour, 'Название') || getLocalizedValue(tour, 'Название тура') || getLocalizedValue(tour, 'Name') || getLocalizedValue(tour, 'Тур');
            if (tourName) {
                const option = document.createElement('option');
                option.value = tourName;
                option.textContent = tourName;
                select.appendChild(option);
            }
        });
    });
}

/**
 * Рендер каталога туров
 */
function renderTours(tours) {
    const container = document.getElementById('tours-container');
    if (!container) return;
    container.innerHTML = '';

    tours.forEach((tour, index) => {
        const name = getLocalizedValue(tour, 'Название') || getLocalizedValue(tour, 'Название тура') || getLocalizedValue(tour, 'Name') || 'Без названия';
        const price = getLocalizedValue(tour, 'Цена') || getLocalizedValue(tour, 'Price') || '';
        const oldPrice = getLocalizedValue(tour, 'Старая цена') || getLocalizedValue(tour, 'Old price') || '';
        const photo = tour['Фото'] || tour['Photo'] || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80';
        const isHot = (tour['Горящий'] || '').toString().toLowerCase() === 'да';

        const card = document.createElement('div');
        card.className = 'tour-card'; // Removed 'reveal' to fix disappearing on language switch
        card.id = `tour-card-${index}`;

        // Translated texts
        const badgeLabel = (translations[currentLang] && translations[currentLang].hot_badge) || 'Горящий';
        const btnLabel = (translations[currentLang] && translations[currentLang].btn_book) || 'Забронировать';

        let badgeHtml = isHot ? `<div class="tour-badge" data-i18n="hot_badge">${badgeLabel}</div>` : '';
        let oldPriceHtml = oldPrice ? `<div class="tour-price-old">${oldPrice}</div>` : '';

        card.innerHTML = `
            ${badgeHtml}
            <img src="${photo}" alt="${name}" class="tour-image">
            <div class="tour-content">
                <h3 class="tour-title">${name}</h3>
                <div>
                    ${oldPriceHtml}
                    <div class="tour-price-new">${price}</div>
                </div>
                <button class="btn-book" data-i18n="btn_book" onclick="scrollToBooking('${name.replace(/'/g, "\\'")}')">${btnLabel}</button>
            </div>
        `;
        container.appendChild(card);
    });
}

/**
 * Рендер горящих туров и таймера
 */
function renderHotTours(tours) {
    const container = document.getElementById('hot-tours-container');
    const timerContainer = document.getElementById('hot-tour-timer');
    if (!container || !timerContainer) return;

    const hotTours = tours.filter(t => (t['Горящий'] || '').toString().toLowerCase() === 'да');
    container.innerHTML = '';

    if (hotTours.length === 0) {
        container.innerHTML = '<p style="color: white;">Пока нет горящих туров.</p>';
        timerContainer.style.display = 'none';
        return;
    }

    let upcomingTour = hotTours.find(t => t['Дата начала тура'] && new Date(t['Дата начала тура']).getTime() > Date.now());
    if (!upcomingTour) upcomingTour = hotTours[0];

    hotTours.slice(0, 3).forEach((tour, index) => {
        const name = getLocalizedValue(tour, 'Название') || getLocalizedValue(tour, 'Название тура') || 'Без названия';
        const price = getLocalizedValue(tour, 'Цена') || '';
        const oldPrice = getLocalizedValue(tour, 'Старая цена') || '';
        const photo = tour['Фото'] || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&q=80';

        const card = document.createElement('div');
        card.className = 'tour-card';
        
        const badgeLabel = (translations[currentLang] && translations[currentLang].hot_badge) || 'Горящий';
        const btnLabel = (translations[currentLang] && translations[currentLang].btn_book) || 'Забронировать';

        card.innerHTML = `
            <div class="tour-badge" data-i18n="hot_badge">${badgeLabel}</div>
            <img src="${photo}" alt="${name}" class="tour-image">
            <div class="tour-content">
                <h3 class="tour-title">${name}</h3>
                <div>
                    ${oldPrice ? `<div class="tour-price-old">${oldPrice}</div>` : ''}
                    <div class="tour-price-new">${price}</div>
                </div>
                <button class="btn-book" data-i18n="btn_book" onclick="scrollToBooking('${name.replace(/'/g, "\\'")}')">${btnLabel}</button>
            </div>
        `;
        container.appendChild(card);
    });

    const targetDateStr = upcomingTour['Дата начала тура'];
    if (targetDateStr) {
        initTimer(targetDateStr, timerContainer);
    } else {
        timerContainer.style.display = 'none';
    }
}

function initTimer(targetDateStr, container) {
    // DD-MM-YYYY -> MM/DD/YYYY parsing for Safari compatibility
    let parsedParts = targetDateStr.split(/[-.]/);
    let targetDate;
    if (parsedParts.length === 3 && parsedParts[0].length <= 2) {
        targetDate = new Date(`${parsedParts[1]}/${parsedParts[0]}/${parsedParts[2]}`).getTime();
    } else {
        targetDate = new Date(targetDateStr).getTime();
    }

    if (isNaN(targetDate)) {
        container.style.display = 'none';
        return;
    }

    container.innerHTML = `
        <div class="timer-item"><span class="timer-value" id="timer-d">00</span><span class="timer-label" data-i18n="timer_d">${translations[currentLang].timer_d || 'Дней'}</span></div>
        <div class="timer-item"><span class="timer-value" id="timer-h">00</span><span class="timer-label" data-i18n="timer_h">${translations[currentLang].timer_h || 'Часов'}</span></div>
        <div class="timer-item"><span class="timer-value" id="timer-m">00</span><span class="timer-label" data-i18n="timer_m">${translations[currentLang].timer_m || 'Минут'}</span></div>
        <div class="timer-item"><span class="timer-value" id="timer-s">00</span><span class="timer-label" data-i18n="timer_s">${translations[currentLang].timer_s || 'Секунд'}</span></div>
    `;

    const dEl = document.getElementById('timer-d');
    const hEl = document.getElementById('timer-h');
    const mEl = document.getElementById('timer-m');
    const sEl = document.getElementById('timer-s');

    const interval = setInterval(() => {
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) {
            clearInterval(interval);
            container.innerHTML = `<h3 style="color:#fff;" data-i18n="timer_started">${translations[currentLang].timer_started || 'Тур начался!'}</h3>`;
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        dEl.innerText = days.toString().padStart(2, '0');
        hEl.innerText = hours.toString().padStart(2, '0');
        mEl.innerText = minutes.toString().padStart(2, '0');
        sEl.innerText = seconds.toString().padStart(2, '0');
    }, 1000);
}

function scrollToBooking(tourName) {
    const section = document.getElementById('booking');
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
    const select = document.querySelector('.tour-dropdown');
    if (select && tourName) {
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value === tourName) {
                select.options[i].selected = true;
                break;
            }
        }
    }
}

/**
 * Рендер отзывов
 */
function renderReviews(reviews) {
    const container = document.getElementById('reviews-container');
    if (!container) return;
    container.innerHTML = '';

    reviews.forEach(review => {
        const name = getLocalizedValue(review, 'Имя') || getLocalizedValue(review, 'Name') || 'Гость';
        const text = getLocalizedValue(review, 'Текст') || getLocalizedValue(review, 'Отзыв') || getLocalizedValue(review, 'Text') || '';
        const rating = parseInt(review['Оценка'] || review['Rating'] || '5');

        if (!text) return;

        const starsHtml = Array(5).fill(0).map((_, i) =>
            `<i data-lucide="star" fill="${i < rating ? '#FBBF24' : 'none'}" color="${i < rating ? '#FBBF24' : '#E5E7EB'}"></i>`
        ).join('');

        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `
            <div class="review-stars">${starsHtml}</div>
            <p class="review-text">"${text}"</p>
            <div class="review-author">${name}</div>
        `;
        container.appendChild(card);
    });

    if (window.lucide) {
        window.lucide.createIcons();
    }

    const prevBtn = document.getElementById('review-prev');
    const nextBtn = document.getElementById('review-next');
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            container.scrollBy({ left: -320, behavior: 'smooth' });
        });
        nextBtn.addEventListener('click', () => {
            container.scrollBy({ left: 320, behavior: 'smooth' });
        });
    }
}

/**
 * Инициализация глобуса
 */
function initGlobe(tours) {
    const container = document.getElementById('globe-container');
    if (!container || !window.Globe) return;

    const globe = Globe()(container)
        .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
        .backgroundColor('rgba(0,0,0,0)')
        .pointAltitude(d => d.baseAlt + Math.sin(Date.now() / 500 + d.lat) * 0.05)
        .pointColor(() => '#FFB300') // Яркий акцент для синего глобуса
        .pointLabel(d => {
            return `<div class="globe-tooltip">
                <strong>${d.name}</strong>
                <span>${d.price}</span>
            </div>`;
        })
        .onPointClick(d => {
            const card = document.getElementById(`tour-card-${d.index}`);
            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });

    const gData = tours.filter(t => t['Широта'] && t['Долгота']).map((t, i) => ({
        lat: parseFloat(t['Широта'].toString().replace(',', '.')),
        lng: parseFloat(t['Долгота'].toString().replace(',', '.')),
        baseAlt: 0.1,
        name: t['Название'] || 'Тур',
        price: t['Цена'] || '',
        index: i
    }));

    globe.pointsData(gData);

    // Animation
    let animationFrame;
    const animate = () => {
        const currentData = globe.pointsData();
        if (currentData.length > 0) {
            globe.pointsData(currentData.map(d => ({ ...d, baseAlt: 0.05 })));
        }
        animationFrame = requestAnimationFrame(animate);
    };

    globe.controls().autoRotate = true;
    globe.controls().autoRotateSpeed = 1;

    const resizeGlobe = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        globe.width(width).height(height);

        if (window.innerWidth < 768) {
            globe.controls().autoRotateSpeed = 0.2;
        }
    };
    window.addEventListener('resize', resizeGlobe);
    resizeGlobe();
}

/**
 * Инициализация FAQ аккордеона
 */
function initFAQ() {
    const container = document.getElementById('faq-container');
    if (!container) return;

    const faqsAll = {
        ru: [
            { q: 'Что включено в стоимость туров?', a: 'Большинство наших туров включают перелёт, проживание в отеле выбранной категории, трансфер от аэропорта и базовую медицинскую страховку. Подробную информацию по каждому туру вы можете узнать у менеджера.' },
            { q: 'Нужна ли виза и помогаете ли вы с оформлением?', a: 'Это зависит от страны назначения. Для визовых стран мы оказываем полную визовую поддержку: собираем документы, записываем на подачу и сопровождаем процесс до получения визы.' },
            { q: 'Можно ли отменить бронь, если планы изменятся?', a: 'Да, условия отмены прописаны в договоре. При ранней отмене (более чем за 30 дней) возможен полный возврат средств. Ближе к дате вылета возвращается сумма за вычетом фактически понесенных расходов.' },
            { q: 'Работаете ли вы с корпоративными клиентами?', a: 'Да, мы организуем корпоративные туры, тимбилдинги и конференции за рубежом для групп любого размера по специальным тарифам.' }
        ],
        kk: [
            { q: 'Турдың құнына не кіреді?', a: 'Біздің турлардың көпшілігіне ұшу, таңдалған санаттағы қонақүйде тұру, әуежайдан трансфер және негізгі медициналық сақтандыру кіреді. Әрбір тур туралы толық ақпаратты менеджерден біле аласыз.' },
            { q: 'Виза керек пе және рәсімдеуге көмектесесіздер ме?', a: 'Бұл баратын елге байланысты. Виза талап ететін елдер үшін біз толық қолдау көрсетеміз: құжаттарды жинаймыз, кезекке қоямыз және виза алғанша процесті қадағалаймыз.' },
            { q: 'Жоспар өзгерген жағдайда броньды болдырмай тастауға бола ма?', a: 'Иә, бас тарту шарттары келісімшартта көрсетілген. Ерте бас тартқан жағдайда (30 күннен бұрын) ақшаңызды толығымен қайтарып алуға болады.' },
            { q: 'Корпоративтік клиенттермен жұмыс істейсіздер ме?', a: 'Иә, біз шетелде ұжымдық турлар, тимбилдингтер және конференциялар ұйымдастырамыз.' }
        ],
        en: [
            { q: 'What is included in the tour price?', a: 'Most of our tours include flights, accommodation in a selected category hotel, airport transfers, and basic medical insurance. You can get detailed information about each tour from our managers.' },
            { q: 'Do I need a visa and do you help with the process?', a: 'This depends on the destination. For visa-requiring countries, we provide full visa support: gathering documents, scheduling appointments, and guiding you through the whole process.' },
            { q: 'Can I cancel my booking if my plans change?', a: 'Yes, the cancellation policy is strictly outlined in the contract. With early cancellation (over 30 days prior), a full refund may be possible.' },
            { q: 'Do you work with corporate clients?', a: 'Yes, we organize corporate tours, team-building events, and international conferences for groups of any size.' }
        ]
    };
    const faqs = faqsAll[currentLang] || faqsAll['ru'];

    container.innerHTML = faqs.map((faq, i) => `
        <div class="faq-item">
            <button class="faq-question">${faq.q} <i data-lucide="chevron-down"></i></button>
            <div class="faq-answer"><p style="padding-top: 10px;">${faq.a}</p></div>
        </div>
    `).join('');

    if (window.lucide) window.lucide.createIcons();

    const items = container.querySelectorAll('.faq-item');
    items.forEach(item => {
        const btn = item.querySelector('.faq-question');
        btn.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            items.forEach(i => i.classList.remove('open'));
            if (!isOpen) {
                item.classList.add('open');
            }
        });
    });
}

/**
 * Форма бронирования с EmailJS
 */
function initBookingForm() {
    if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
        emailjs.init(EMAILJS_PUBLIC_KEY);
    }

    const form = document.getElementById('booking-form');
    const msg = document.getElementById('form-msg');

    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        if (typeof emailjs === 'undefined' || EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
            msg.textContent = 'Спасибо! Мы свяжемся с вами в течение часа.';
            msg.className = 'form-message success';
            form.reset();
            return;
        }

        const btn = form.querySelector('button[type="submit"]');
        btn.textContent = 'Отправка...';
        btn.disabled = true;

        emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
            .then(() => {
                msg.textContent = 'Спасибо! Мы свяжемся с вами в течение часа';
                msg.className = 'form-message success';
                form.reset();
            }, (error) => {
                console.error('Email error:', error);
                msg.textContent = 'Произошла ошибка при отправке заявки.';
                msg.className = 'form-message error';
            })
            .finally(() => {
                btn.textContent = 'Буду ждать звонка';
                btn.disabled = false;
            });
    });
}

/**
 * Инициализация IntersectionObserver для Reveal анимаций
 */
function initAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/**
 * Инициализация мобильного бургер-меню
 */
function initMobileMenu() {
    const burger = document.querySelector('.burger-menu');
    const nav = document.querySelector('.nav-links');

    if (burger && nav) {
        burger.addEventListener('click', () => {
            nav.classList.toggle('active');
        });

        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('active');
            });
        });
    }
}

/**
 * Анимация счётчиков (если есть)
 */
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = +entry.target.getAttribute('data-target');
                const duration = 2000;
                let startTime = null;

                const update = (currentTime) => {
                    if (!startTime) startTime = currentTime;
                    const progress = Math.min((currentTime - startTime) / duration, 1);

                    entry.target.innerText = Math.floor(progress * target);

                    if (progress < 1) {
                        requestAnimationFrame(update);
                    } else {
                        entry.target.innerText = target;
                    }
                };
                requestAnimationFrame(update);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

// Старт инициализации после загрузки DOM
document.addEventListener('DOMContentLoaded', initData);
