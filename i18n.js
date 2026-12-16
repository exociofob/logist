// Переводы сайта: украинский (основной, он прописан в HTML) → английский.
// Чтобы добавить перевод: допишите пару ['текст как на странице', 'English text'].
const I18N_DICT = [
  // Шапка, подвал, модалка
  ['Концепт', 'Concept'],
  ['Демонстраційний сайт: компанія, клієнти, відгуки, кейси та цифри вигадані.', 'Demo site: the company, clients, reviews, case studies and figures are fictional.'],
  ['Диспетчерська 24/7 • Працюємо з ПДВ', '24/7 dispatch • VAT invoicing'],
  ['Відстежити вантаж', 'Track shipment'],
  ['Відкрити меню', 'Open menu'],
  ['Розділи сайту', 'Site sections'],
  ['Мова', 'Language'],
  ['Закрити', 'Close'],
  ['Послуги', 'Services'],
  ['Калькулятор', 'Calculator'],
  ['Кейси', 'Case studies'],
  ['Автопарк', 'Fleet'],
  ['Етапи', 'Process'],
  ['Контакти', 'Contacts'],
  ['Міжнародна логістика та ЗЕД', 'International logistics & foreign trade'],
  ['Розрахувати', 'Get a quote'],
  ['Порахуємо ваше перевезення за 15 хвилин', 'We’ll price your shipment in 15 minutes'],
  ['Два варіанти маршруту та фіксована ставка в договорі — без прихованих доплат.', 'Two route options and a fixed rate in the contract — no hidden extras.'],
  ['Відкрити калькулятор', 'Open calculator'],
  ['Написати в Telegram', 'Message us on Telegram'],
  ['Міжнародний логістичний оператор. Власний автопарк, консолідаційні склади в ЄС та митно-брокерський відділ.', 'International logistics operator. Own fleet, consolidation warehouses in the EU and an in-house customs brokerage team.'],
  ['Розділи', 'Sections'],
  ['Відділ продажу:', 'Sales:'],
  ['Диспетчерська 24/7:', '24/7 dispatch:'],
  ['Офіс і термінал', 'Office & terminal'],
  ['м. Одеса, вул. Приморська, 42, БЦ «Портовий»', '42 Prymorska St., Portovyi Business Center, Odesa'],
  ['Склад ЄС: Польща, Прушкув (Варшава), термінал А4', 'EU warehouse: Pruszków (Warsaw), Poland, Terminal A4'],
  ['Пн–Пт 09:00–19:00', 'Mon–Fri 09:00–19:00'],
  ['© 2026 ТОВ «ВЕКТРА ЛОГІСТИКС». Усі права захищено.', '© 2026 VECTRA LOGISTICS LLC. All rights reserved.'],
  ['Ліцензія на міжнародні перевезення • CMR-страхування', 'International carriage licence • CMR insurance'],
  ['Відстеження вантажу за накладною', 'Track a shipment by waybill'],
  ['Введіть номер накладної (для тесту спробуйте', 'Enter a waybill number (for a test, try'],
  ['або', 'or'],
  ['Наприклад: TRK-8842', 'For example: TRK-8842'],
  ['Знайти', 'Find'],

  // Трекинг
  ['Маршрут', 'Route'],
  ['Статус', 'Status'],
  ['Планове прибуття', 'Estimated arrival'],
  ['Накладну {code} не знайдено.', 'Waybill {code} not found.'],
  ['Перевірте номер або скористайтеся тестовими:', 'Check the number or use the test ones:'],
  ['Гамбург (DE) → Одеса (UA)', 'Hamburg (DE) → Odesa (UA)'],
  ['На митному терміналі', 'At the customs terminal'],
  ['Завтра до 16:00', 'Tomorrow by 16:00'],
  ['01.12, 08:40 — Прибув на митний пост, подано декларацію', '01.12, 08:40 — Arrived at the customs post, declaration filed'],
  ['29.11, 19:15 — Перетин кордону Польща / Україна (Ягодин)', '29.11, 19:15 — Crossed the Poland / Ukraine border (Yahodyn)'],
  ['27.11, 11:00 — Виїзд зі складу консолідації в Гамбурзі', '27.11, 11:00 — Departed the consolidation warehouse in Hamburg'],
  ['Нінбо (CN) → Львів (UA)', 'Ningbo (CN) → Lviv (UA)'],
  ['У дорозі (автоплече з порту Гданськ)', 'In transit (road leg from the port of Gdańsk)'],
  ['Через 2 дні', 'In 2 days'],
  ['01.12, 06:20 — Контейнер розформовано в порту Гданськ, вантаж у фурі', '01.12, 06:20 — Container unloaded in Gdańsk, cargo on the truck'],
  ['28.11, 14:10 — Судно прибуло в порт розвантаження Гданськ (PL)', '28.11, 14:10 — Vessel arrived at the port of discharge, Gdańsk (PL)'],
  ['03.11, 09:30 — Вихід судна з порту Нінбо', '03.11, 09:30 — Vessel departed the port of Ningbo'],

  // Главная
  ['VECTRA LOGISTICS — Міжнародні вантажоперевезення та митне оформлення', 'VECTRA LOGISTICS — International freight and customs clearance'],
  ['Працюємо з ПДВ • Відповідальність застрахована на €250 000', 'VAT invoicing • Liability insured up to €250,000'],
  ['Доставка збірних і генеральних вантажів з Європи та Китаю', 'Groupage and full-load delivery from Europe and China'],
  ['під ключ від 7 днів', 'door to door from 7 days'],
  ['Беремо на себе маршрут, консолідацію на європейських складах, митне очищення та доставку до дверей вашого складу з повним пакетом закривальних документів.', 'We handle the route, consolidation at European warehouses, customs clearance and delivery to your warehouse door with a full set of closing documents.'],
  ['Власний автопарк', 'Own fleet'],
  ['48 єврофур і рефрижераторів Євро-6', '48 Euro 6 tilt trailers and reefers'],
  ['Страхування «від усіх ризиків»', 'All-risks insurance'],
  ['Поліс CMR і дод. покриття вантажу', 'CMR policy plus extra cargo cover'],
  ['Персональний логіст 24/7', 'Personal logistician 24/7'],
  ['Щоденний звіт про геолокацію', 'Daily location report'],
  ['Прозора робота з ПДВ', 'Transparent VAT'],
  ['Ставка фіксується в договорі', 'Rate fixed in the contract'],
  ['Написати логісту в Telegram', 'Message a logistician on Telegram'],
  ['Середній час відповіді — 4 хвилини', 'Average response time — 4 minutes'],
  ['Експрес-розрахунок за 15 хвилин', 'Express quote in 15 minutes'],
  ['Підберемо оптимальний маршрут і 2 варіанти ставки', 'We’ll find the best route and 2 rate options'],
  ['Звідки (країна / місто)', 'From (country / city)'],
  ['Куди (місто призначення)', 'To (destination city)'],
  ['Вага (кг)', 'Weight (kg)'],
  ['Об’єм (м³)', 'Volume (m³)'],
  ['Телефон або @Telegram', 'Phone or @Telegram'],
  ['Наприклад: Гамбург, Німеччина', 'For example: Hamburg, Germany'],
  ['Наприклад: Одеса / Київ', 'For example: Odesa / Kyiv'],
  ['+38 (0__) ___-__-__ або @username', '+38 (0__) ___-__-__ or @username'],
  ['Отримати розрахунок вартості', 'Get a price quote'],
  ['Натискаючи кнопку, ви погоджуєтеся з політикою конфіденційності', 'By clicking the button, you agree to the privacy policy'],
  ['Заявку прийнято! Логіст зв’яжеться з вами протягом 15 хвилин.', 'Request received! A logistician will contact you within 15 minutes.'],
  ['11 років', '11 years'],
  ['на ринку міжнародної логістики', 'in international logistics'],
  ['48 одиниць', '48 vehicles'],
  ['власного вантажного транспорту', 'in our own truck fleet'],
  ['64 000+ т', '64,000+ t'],
  ['вантажів перевезено за 2025 рік', 'of cargo moved in 2025'],
  ['98,4%', '98.4%'],
  ['доставок точно в строк (OTD)', 'on-time deliveries (OTD)'],
  ['Навігація', 'Navigation'],
  ['Усе про роботу з нами', 'Everything about working with us'],
  ['Кожен розділ — на окремій сторінці. Оберіть, що хочете дізнатися.', 'Each section has its own page. Choose what you’d like to explore.'],
  ['Авто, море, залізниця та авіа, збірні лінії, рефрижератори, ADR і митне оформлення.', 'Road, sea, rail and air, groupage lines, reefers, ADR and customs clearance.'],
  ['Дивитися послуги', 'View services'],
  ['Орієнтовна вартість перевезення з урахуванням об’ємної ваги, митниці та страхування.', 'Estimated shipping cost including volumetric weight, customs and insurance.'],
  ['Негабарит з Німеччини, охолоджена продукція з Іспанії, мультимодальні контейнери з Китаю.', 'Oversized cargo from Germany, chilled goods from Spain, multimodal containers from China.'],
  ['Читати кейси', 'Read case studies'],
  ['Тенти 92 м³, рефрижератори та зчіпки 120 м³ — уся техніка власна та під GPS.', '92 m³ tilts, reefers and 120 m³ road trains — all vehicles owned and GPS-tracked.'],
  ['Дивитися техніку', 'View fleet'],
  ['Етапи роботи', 'How we work'],
  ['Від заявки та розрахунку до розвантаження і повного пакета закривальних документів.', 'From request and quote to unloading and a full set of closing documents.'],
  ['Як ми працюємо', 'See the process'],
  ['Офіс в Одесі, термінал під Варшавою, диспетчерська 24/7 та месенджери.', 'Office in Odesa, terminal near Warsaw, 24/7 dispatch and messengers.'],
  ['Зв’язатися', 'Get in touch'],

  // Услуги
  ['Послуги — VECTRA LOGISTICS', 'Services — VECTRA LOGISTICS'],
  ['Головна', 'Home'],
  ['Послуги та формати перевезень', 'Services and shipping options'],
  ['Автомобільні, морські, залізничні та авіаперевезення, збірні лінії та митне оформлення — в одному договорі.', 'Road, sea, rail and air freight, groupage lines and customs clearance — all under one contract.'],
  ['Оберіть формат', 'Choose an option'],
  ['Відфільтруйте за категорією, щоб переглянути доступні рішення', 'Filter by category to see the available solutions'],
  ['Усі послуги', 'All services'],
  ['За транспортом', 'By transport'],
  ['За типом вантажу', 'By cargo type'],
  ['ЗЕД і склад', 'Customs & warehousing'],
  ['Автоперевезення', 'Road freight'],
  ['Єврофури 82–120 м³', 'Tilt trailers 82–120 m³'],
  ['Регулярні рейси з Польщі, Німеччини, Італії, країн Балтії та Туреччини.', 'Regular runs from Poland, Germany, Italy, the Baltics and Turkey.'],
  ['Тенти, зчіпки, мега-трейлери', 'Tilts, road trains, mega trailers'],
  ['Верхнє, бічне та заднє завантаження', 'Top, side and rear loading'],
  ['GPS-трекінг у реальному часі', 'Real-time GPS tracking'],
  ['від 5 днів • до 22 т', 'from 5 days • up to 22 t'],
  ['Море і залізниця', 'Sea & rail'],
  ['Контейнерні перевезення (FCL / LCL)', 'Container shipping (FCL / LCL)'],
  ['Доставка 20\' і 40\' HC контейнерів з Китаю, Індії, США та Кореї.', '20\' and 40\' HC containers from China, India, the USA and Korea.'],
  ['Порти Гданськ, Констанца та Одеса', 'Ports of Gdańsk, Constanța and Odesa'],
  ['Залізничний сервіс з Китаю через Польщу', 'Rail service from China via Poland'],
  ['Консолідація від кількох постачальників', 'Consolidation from multiple suppliers'],
  ['від 28 днів • від 1 палети', 'from 28 days • from 1 pallet'],
  ['Авіадоставка', 'Air freight'],
  ['Термінові авіавантажі', 'Urgent air cargo'],
  ['Експрес-доставка з будь-якої точки світу, коли строки важливіші за вартість.', 'Express delivery from anywhere in the world when time matters more than cost.'],
  ['Електроніка та запчастини', 'Electronics and spare parts'],
  ['Зразки та дорогі товари', 'Samples and high-value goods'],
  ['Забір вантажу в постачальника', 'Pickup from the supplier'],
  ['3–6 днів • від 30 кг', '3–6 days • from 30 kg'],
  ['Збірні вантажі', 'Groupage'],
  ['Збірні лінії (LTL)', 'Groupage lines (LTL)'],
  ['Консолідація малих партій на складах у Варшаві та Вільнюсі.', 'Small shipments consolidated at our warehouses in Warsaw and Vilnius.'],
  ['Щотижневий виїзд машин', 'Weekly departures'],
  ['Платите лише за свій обсяг', 'Pay only for your volume'],
  ['Зберігання до відправлення', 'Storage until dispatch'],
  ['від 100 кг • виїзд щоп’ятниці', 'from 100 kg • departs every Friday'],
  ['Спецрежим', 'Special handling'],
  ['Рефрижераторні та ADR вантажі', 'Reefer and ADR cargo'],
  ['Температурні та небезпечні вантажі з повним контролем у дорозі.', 'Temperature-controlled and dangerous goods, fully monitored en route.'],
  ['Від −25°C до +25°C з терморегістраторами', 'From −25°C to +25°C with data loggers'],
  ['Небезпечні вантажі класів 2–9', 'Dangerous goods, classes 2–9'],
  ['GPS-контроль температури', 'GPS temperature monitoring'],
  ['Сертифікат ADR', 'ADR certified'],
  ['Митниця і склад', 'Customs & warehouse'],
  ['Митне оформлення та крос-докінг', 'Customs clearance and cross-docking'],
  ['Брокерський відділ і власні термінали для перевантаження та зберігання.', 'In-house brokerage and our own terminals for transshipment and storage.'],
  ['Підбір кодів УКТЗЕД', 'HS code classification'],
  ['Оформлення EX-1, T1, декларацій', 'EX-1, T1 and customs declarations'],
  ['Перевантаження та зберігання на терміналах', 'Transshipment and storage at terminals'],
  ['Випуск декларації за 4 години', 'Declaration released in 4 hours'],
  ['Обговорити', 'Discuss'],

  // Калькулятор
  ['Калькулятор вартості перевезення — VECTRA LOGISTICS', 'Shipping cost calculator — VECTRA LOGISTICS'],
  ['Калькулятор попередньої вартості', 'Preliminary cost calculator'],
  ['Розрахуйте орієнтовний бюджет перевезення з урахуванням об’ємної ваги та додаткових послуг.', 'Estimate your shipping budget, including volumetric weight and additional services.'],
  ['Напрямок', 'Route'],
  ['Європа → Україна (Авто)', 'Europe → Ukraine (Road)'],
  ['Китай → Україна (Море + Авто)', 'China → Ukraine (Sea + Road)'],
  ['Китай → Україна (Залізниця + Авто)', 'China → Ukraine (Rail + Road)'],
  ['Туреччина → Україна (Авто / Пором)', 'Turkey → Ukraine (Road / Ferry)'],
  ['Світ → Україна (Авіа експрес)', 'Worldwide → Ukraine (Air express)'],
  ['Формат завантаження', 'Load type'],
  ['Збірний вантаж (LTL / LCL)', 'Groupage (LTL / LCL)'],
  ['Окрема фура / Контейнер (FTL / FCL)', 'Full truck / Container (FTL / FCL)'],
  ['Рефрижератор / Температурний режим', 'Reefer / Temperature-controlled'],
  ['Фактична вага (кг)', 'Actual weight (kg)'],
  ['Об’єм вантажу (м³)', 'Cargo volume (m³)'],
  ['Митне оформлення під ключ', 'Full customs clearance'],
  ['Додаткове страхування вантажу', 'Additional cargo insurance'],
  ['Ваш телефон або @Telegram для фіксації ставки', 'Your phone or @Telegram to lock in the rate'],
  ['Зафіксувати розрахунок', 'Lock in this quote'],
  ['Попередній розрахунок', 'Preliminary quote'],
  ['Оплачувана вага', 'Chargeable weight'],
  ['Митниця і брокер', 'Customs & brokerage'],
  ['Страхування вантажу', 'Cargo insurance'],
  ['Підсумкова ставка залежить від точної адреси завантаження та коду УКТЗЕД.', 'The final rate depends on the exact pickup address and the HS code.'],
  ['Орієнтовний строк: {days}', 'Estimated transit: {days}'],
  ['7–9 днів', '7–9 days'],
  ['32–38 днів', '32–38 days'],
  ['20–24 дні', '20–24 days'],
  ['5–7 днів', '5–7 days'],
  ['3–6 днів', '3–6 days'],
  ['кг', 'kg'],
  ['Включено', 'Included'],
  ['Не потрібно', 'Not required'],
  ['Базова CMR', 'Basic CMR'],
  ['Розрахунок ({price}) зафіксовано та надіслано менеджеру.', 'Quote ({price}) locked in and sent to a manager.'],
  ['Що впливає на вартість', 'What affects the price'],
  ['Коротко про те, як ми рахуємо ставку', 'How we calculate the rate, in short'],
  ['Об’ємна вага', 'Volumetric weight'],
  ['1 м³ = 330 кг. Оплачується більше з двох значень — фактична або об’ємна вага.', '1 m³ = 330 kg. You pay for whichever is greater — actual or volumetric weight.'],
  ['Маршрут і формат', 'Route and load type'],
  ['Окрема машина дорожча за збірний вантаж, температурний режим — ще +35% до ставки.', 'A dedicated truck costs more than groupage; temperature control adds another 35%.'],
  ['Дод. послуги', 'Extra services'],
  ['Митне оформлення — €160, розширене страхування — 4% від вартості перевезення.', 'Customs clearance — €160, extended insurance — 4% of the shipping cost.'],

  // Кейсы
  ['Кейси — VECTRA LOGISTICS', 'Case studies — VECTRA LOGISTICS'],
  ['Приклади кейсів', 'Sample case studies'],
  ['Вигадані перевезення, які показують, як виглядатиме розділ зі справжніми кейсами.', 'Fictional shipments that show how a section with real case studies will look.'],
  ['Штутгарт → Київ', 'Stuttgart → Kyiv'],
  ['Промислове обладнання', 'Industrial equipment'],
  ['Доставка виробничої лінії вагою 38 тонн двома тралами', 'Delivering a 38-tonne production line on two low-loaders'],
  ['Оформили спецдозволи на негабарит у 3 країнах, організували завантаження краном і митне очищення одним кодом обладнання.', 'We obtained oversize permits in 3 countries, arranged crane loading and cleared customs under a single equipment code.'],
  ['Строк', 'Transit'],
  ['11 днів', '11 days'],
  ['Вага', 'Weight'],
  ['38 400 кг', '38,400 kg'],
  ['Економія', 'Saved'],
  ['Валенсія → Одеса', 'Valencia → Odesa'],
  ['FMCG і продукти', 'FMCG & food'],
  ['Регулярні поставки охолодженої продукції при +2°C', 'Regular deliveries of chilled products at +2°C'],
  ['Виділили 4 рефрижератори з онлайн-контролем температури. Проходження кордону зеленим коридором без простоїв.', 'We dedicated 4 reefers with online temperature monitoring. Green-lane border crossings with no downtime.'],
  ['6 днів', '6 days'],
  ['Рейсів', 'Trips'],
  ['24 на квартал', '24 per quarter'],
  ['Брак', 'Damage'],
  ['Нінбо → Гданськ → Львів', 'Ningbo → Gdańsk → Lviv'],
  ['E-commerce і рітейл', 'E-commerce & retail'],
  ['Мультимодальна доставка 40\' HC контейнера з електронікою', 'Multimodal delivery of a 40\' HC container of electronics'],
  ['Забрали товар у 3 постачальників у Китаї, консолідували в Нінбо, перевантажили на авто в порту Гданська і привезли на склад клієнта.', 'We collected goods from 3 suppliers in China, consolidated them in Ningbo, transferred them to trucks in Gdańsk and delivered to the client’s warehouse.'],
  ['34 дні', '34 days'],
  ['Об’єм', 'Volume'],
  ['64 м³', '64 m³'],
  ['Вчасно', 'On time'],

  // Автопарк
  ['Автопарк і склади — VECTRA LOGISTICS', 'Fleet & warehouses — VECTRA LOGISTICS'],
  ['Власний автопарк і склади', 'Our own fleet and warehouses'],
  ['Працюємо без ланцюжка посередників — уся техніка власна та на супутниковому моніторингу.', 'No chain of middlemen — every vehicle is ours and satellite-tracked.'],
  ['32 машини', '32 trucks'],
  ['Євротент 92 м³ (Євро-6)', 'Tilt trailer 92 m³ (Euro 6)'],
  ['Усі види завантаження: верхнє, бічне, заднє. Підходить для палетних і промислових вантажів.', 'Top, side and rear loading. Suited to palletised and industrial cargo.'],
  ['Вантажопідйомність', 'Payload'],
  ['до 22 000 кг', 'up to 22,000 kg'],
  ['Габарити (Д×Ш×В)', 'Dimensions (L×W×H)'],
  ['13.6 × 2.48 × 2.75 м', '13.6 × 2.48 × 2.75 m'],
  ['Місткість', 'Capacity'],
  ['33 європалети', '33 euro pallets'],
  ['10 машин', '10 trucks'],
  ['Рефрижератор 86 м³', 'Reefer 86 m³'],
  ['Установки Thermo King з терморегістраторами. Санітарні паспорти та допуск до перевезення фарми та продуктів.', 'Thermo King units with data loggers. Sanitary certificates and clearance for pharma and food.'],
  ['Температурний режим', 'Temperature range'],
  ['від −25°C до +25°C', '−25°C to +25°C'],
  ['13.4 × 2.46 × 2.65 м', '13.4 × 2.46 × 2.65 m'],
  ['6 машин', '6 trucks'],
  ['Автопоїзд (зчіпка) 120 м³', 'Road train 120 m³'],
  ['Для об’ємних і легких вантажів: утеплювачі, пакування, меблі, текстиль, автокомпоненти.', 'For bulky, light cargo: insulation, packaging, furniture, textiles, auto parts.'],
  ['до 20 000 кг', 'up to 20,000 kg'],
  ['7.7 + 7.7 × 2.48 × 3.0 м', '7.7 + 7.7 × 2.48 × 3.0 m'],
  ['38 європалет', '38 euro pallets'],
  ['Склади та термінали', 'Warehouses & terminals'],
  ['Консолідація, зберігання та перевантаження вантажів', 'Consolidation, storage and transshipment'],
  ['Прушкув (Варшава), термінал А4', 'Pruszków (Warsaw), Terminal A4'],
  ['Склад консолідації в ЄС: приймання збірних вантажів, зберігання до відправлення та щотижневий виїзд машин.', 'EU consolidation warehouse: groupage intake, storage until dispatch and weekly departures.'],
  ['Одеса, вул. Приморська, 42', '42 Prymorska St., Odesa'],
  ['Офіс, диспетчерська 24/7 та митно-брокерський відділ поруч із портом.', 'Office, 24/7 dispatch and customs brokerage near the port.'],

  // Этапы
  ['Етапи роботи — VECTRA LOGISTICS', 'How we work — VECTRA LOGISTICS'],
  ['Як побудована робота', 'How the work is organised'],
  ['Зрозумілий процес від першого запиту до закривальних бухгалтерських документів.', 'A clear process from first request to final accounting documents.'],
  ['Заявка і розрахунок', 'Request & quote'],
  ['За 15 хвилин прораховуємо 2–3 варіанти маршруту та фіксуємо підсумкову вартість.', 'Within 15 minutes we price 2–3 route options and lock in the final cost.'],
  ['Договір і подача', 'Contract & pickup'],
  ['Підписуємо заявку через ЕДО, перевіряємо інвойси та подаємо транспорт під завантаження.', 'We sign the order electronically, check the invoices and send a truck for loading.'],
  ['Трекінг у дорозі', 'Tracking en route'],
  ['Ви бачите статус вантажу на сайті та отримуєте щоденні зведення від логіста в месенджер.', 'You see the shipment status on the website and get daily updates from your logistician in a messenger.'],
  ['Митниця і розвантаження', 'Customs & delivery'],
  ['Проводимо митне очищення, доставляємо до дверей і передаємо повний пакет документів.', 'We clear customs, deliver to your door and hand over the full document set.'],
  ['Що ви отримуєте на кожному етапі', 'What you get at every stage'],
  ['Прозорість і контроль без зайвих дзвінків', 'Transparency and control without endless calls'],
  ['Перевірити статус вантажу', 'Check shipment status'],
  ['Фіксована ставка в договорі, робота з ПДВ', 'Fixed rate in the contract, VAT invoicing'],
  ['Заявка та договір через ЕДО', 'Order and contract signed electronically'],
  ['Щоденний звіт про геолокацію в Telegram', 'Daily location report on Telegram'],
  ['Поліс CMR і додаткове страхування', 'CMR policy and additional insurance'],
  ['Повний пакет закривальних документів', 'Full set of closing documents'],

  // Контакты
  ['Контакти — VECTRA LOGISTICS', 'Contacts — VECTRA LOGISTICS'],
  ['Відділи та контакти', 'Departments & contacts'],
  ['Відповідаємо в середньому за 4 хвилини в робочий час. Диспетчерська на зв’язку цілодобово.', 'We reply in about 4 minutes during business hours. Dispatch is available around the clock.'],
  ['Відділ продажу', 'Sales'],
  ['Диспетчерська 24/7', '24/7 dispatch'],
  ['Цілодобово, без вихідних', 'Around the clock, every day'],
  ['Офіс', 'Office'],
  ['м. Одеса, вул. Приморська, 42', '42 Prymorska St., Odesa'],
  ['БЦ «Портовий»', 'Portovyi Business Center'],
  ['Склад ЄС', 'EU warehouse'],
  ['Прушкув (Варшава)', 'Pruszków (Warsaw)'],
  ['Термінал А4, Польща', 'Terminal A4, Poland'],
  ['Месенджери', 'Messengers'],
  ['Залишити заявку', 'Send a request'],
  ['Опишіть задачу — логіст передзвонить і запропонує 2 варіанти маршруту.', 'Describe your task — a logistician will call back with 2 route options.'],
  ['Ім’я', 'Name'],
  ['Як до вас звертатися', 'How should we address you'],
  ['Компанія', 'Company'],
  ['Необов’язково', 'Optional'],
  ['Що потрібно перевезти', 'What needs shipping'],
  ['Маршрут, тип вантажу, вага та об’єм, бажані строки', 'Route, cargo type, weight and volume, preferred dates'],
  ['Відправити заявку', 'Send request'],
  ['Повідомлення надіслано! Логіст зв’яжеться з вами протягом 15 хвилин.', 'Message sent! A logistician will contact you within 15 minutes.'],

  // Главная: логотипы и отзывы
  ['Приклад блоку з логотипами клієнтів — назви вигадані', 'Sample client logo block — the names are fictional'],
  ['Приклади логотипів', 'Sample logos'],
  ['Приклад блоку', 'Sample block'],
  ['Відгуки клієнтів', 'Client reviews'],
  ['Імена, компанії та тексти вигадані: вони показують, як виглядатимуть справжні відгуки.', 'The names, companies and texts are fictional: they show how real reviews will look.'],
  ['Возимо обладнання з Німеччини вже третій рік. Ставка фіксується в договорі й не змінюється в дорозі, а логіст сам пише, де машина. Жодного разу не довелося шукати вантаж.', 'We’ve been shipping equipment from Germany for three years now. The rate is fixed in the contract and never changes en route, and the logistician tells us where the truck is without being asked. We have never had to chase a shipment.'],
  ['ОК', 'OK'], ['ІМ', 'IM'], ['ДС', 'DS'], ['АВ', 'AV'], ['ОЛ', 'OL'], ['МГ', 'MH'], ['ТК', 'TK'], // инициалы в аватарах
  ['Олександр К.', 'Oleksandr K.'],
  ['Директор із закупівель, MetalPro', 'Head of Procurement, MetalPro'],
  ['Нам важлива температура: рефрижератори з онлайн-контролем, звіти після кожного рейсу. За рік — нуль претензій від мережі щодо холодового ланцюга.', 'Temperature matters to us: reefers with live monitoring and a report after every trip. Zero cold-chain complaints from the retail chain in a whole year.'],
  ['Ірина М.', 'Iryna M.'],
  ['Керівник логістики, FreshWay', 'Head of Logistics, FreshWay'],
  ['Консолідували товар від трьох постачальників у Китаї та розмитнили одним пакетом. Порахували швидше, ніж інші перевізники, і привезли на день раніше обіцяного.', 'They consolidated goods from three suppliers in China and cleared them in one package. They quoted faster than other carriers and delivered a day ahead of schedule.'],
  ['Дмитро С.', 'Dmytro S.'],
  ['Засновник, TechStore', 'Founder, TechStore'],

  // О компании
  ['Про нас', 'About'],
  ['Про компанію — VECTRA LOGISTICS', 'About us — VECTRA LOGISTICS'],
  ['Про компанію', 'About us'],
  ['З 2015 року возимо вантажі між Європою, Китаєм і Україною: власний автопарк, склад у Польщі та митні брокери в штаті.', 'Since 2015 we have been moving freight between Europe, China and Ukraine: our own fleet, a warehouse in Poland and in-house customs brokers.'],
  ['Хто ми', 'Who we are'],
  ['Логістичний оператор повного циклу', 'A full-cycle logistics operator'],
  ['VECTRA LOGISTICS починалася з трьох вантажівок і одного маршруту Польща — Одеса. Сьогодні ми самі плануємо маршрут, консолідуємо вантажі на складі під Варшавою, проводимо митне оформлення і доставляємо до дверей клієнта.', 'VECTRA LOGISTICS started with three trucks and a single Poland — Odesa route. Today we plan the route ourselves, consolidate cargo at our warehouse near Warsaw, handle customs clearance and deliver to the client’s door.'],
  ['Ми не перепродаємо заявки іншим перевізникам: 48 машин працюють під нашим керуванням і GPS-контролем, а за кожним клієнтом закріплений персональний логіст.', 'We don’t resell orders to other carriers: 48 trucks run under our own management and GPS control, and every client has a dedicated logistician.'],
  ['70+ людей', '70+ people'],
  ['у команді в Україні та Польщі', 'on our team in Ukraine and Poland'],
  ['2 400 м²', '2,400 m²'],
  ['консолідаційного складу в Прушкуві', 'of consolidation warehouse in Pruszków'],
  ['Історія', 'History'],
  ['Як ми росли', 'How we grew'],
  ['Перший маршрут', 'First route'],
  ['Три тентовані фури та регулярні рейси Польща — Одеса.', 'Three tilt trucks and regular Poland — Odesa runs.'],
  ['Власний митний брокер', 'In-house customs broker'],
  ['Відкрили митно-брокерський відділ і почали оформлювати вантажі під ключ.', 'Opened a customs brokerage team and started offering door-to-door clearance.'],
  ['Склад у Польщі', 'Warehouse in Poland'],
  ['Запустили консолідаційний термінал у Прушкуві під Варшавою.', 'Launched a consolidation terminal in Pruszków near Warsaw.'],
  ['Рефрижератори та ADR', 'Reefers and ADR'],
  ['Додали температурні та небезпечні вантажі, оновили парк до Євро-6.', 'Added temperature-controlled and dangerous goods, upgraded the fleet to Euro 6.'],
  ['Китай і мультимодаль', 'China and multimodal'],
  ['Контейнери з Китаю морем і залізницею з доставкою до складу клієнта.', 'Containers from China by sea and rail, delivered to the client’s warehouse.'],
  ['48 машин', '48 trucks'],
  ['Понад 64 000 тонн вантажів за 2025 рік і 98,4% доставок точно в строк.', 'Over 64,000 tonnes of cargo in 2025 and 98.4% on-time deliveries.'],
  ['Команда', 'Team'],
  ['Люди, які відповідають за ваш вантаж', 'The people responsible for your cargo'],
  ['Логісти, диспетчери та митні брокери з досвідом у міжнародних перевезеннях від 7 років.', 'Logisticians, dispatchers and customs brokers with 7+ years of experience in international freight.'],
  ['Андрій Василенко', 'Andrii Vasylenko'],
  ['Засновник і генеральний директор', 'Founder and CEO'],
  ['18 років у міжнародних автоперевезеннях.', '18 years in international road freight.'],
  ['Олена Литвин', 'Olena Lytvyn'],
  ['Керівник відділу логістики', 'Head of Logistics'],
  ['Відповідає за маршрути ЄС і консолідацію в Польщі.', 'Runs EU routes and consolidation in Poland.'],
  ['Максим Гнатюк', 'Maksym Hnatiuk'],
  ['Головний митний брокер', 'Chief Customs Broker'],
  ['Митне оформлення, коди УКТЗЕД, сертифікати походження.', 'Customs clearance, HS codes, certificates of origin.'],
  ['Тетяна Коваль', 'Tetiana Koval'],
  ['Керівник диспетчерської служби', 'Head of Dispatch'],
  ['Контроль машин 24/7 і щоденні звіти клієнтам.', '24/7 truck monitoring and daily client reports.'],
  ['Реквізити', 'Company details'],
  ['Повна назва', 'Legal name'],
  ['ТОВ «ВЕКТРА ЛОГІСТИКС»', 'VECTRA LOGISTICS LLC'],
  ['Код ЄДРПОУ', 'EDRPOU code'],
  ['ІПН', 'Tax ID'],
  ['Юридична адреса', 'Registered address'],
  ['Платник ПДВ', 'VAT payer'],
  ['Так', 'Yes'],
  ['Ліцензії та страхування', 'Licences and insurance'],
  ['Ліцензія на міжнародні вантажні перевезення', 'International freight carriage licence'],
  ['Поліс CMR, відповідальність до €250 000', 'CMR policy, liability up to €250,000'],
  ['Свідоцтва ADR для водіїв і транспорту', 'ADR certificates for drivers and vehicles'],
  ['Статус митного брокера', 'Licensed customs broker'],

  // Документи, фотогалерея, кейси
  ['Документи', 'Documents'],
  ['Копії ліцензій, полісів і реєстраційних документів для служби безпеки та бухгалтерії', 'Copies of licences, policies and registration documents for your compliance and accounting teams'],
  ['Видана Мінінфраструктури України', 'Issued by the Ministry of Infrastructure of Ukraine'],
  ['Завантажити PDF', 'Download PDF'],
  ['Запросити копію', 'Request a copy'],
  ['Запит копії документа', 'Document copy request'],
  ['Поліс страхування CMR', 'CMR insurance policy'],
  ['Відповідальність перевізника до €250 000', 'Carrier liability up to €250,000'],
  ['Свідоцтва ADR', 'ADR certificates'],
  ['Допуск водіїв і транспорту до небезпечних вантажів', 'Drivers and vehicles approved for dangerous goods'],
  ['Свідоцтво митного брокера', 'Customs broker certificate'],
  ['Право на митне оформлення від імені клієнта', 'Authorised to clear customs on the client’s behalf'],
  ['Виписка з ЄДР', 'Extract from the State Register'],
  ['Реєстраційні дані ТОВ «ВЕКТРА ЛОГІСТИКС»', 'Registration details of VECTRA LOGISTICS LLC'],
  ['Типовий договір-заявка', 'Standard transport order contract'],
  ['Зразок договору на перевезення вантажу', 'Sample contract for the carriage of goods'],
  ['Фото техніки, складу та офісу', 'Photos of our fleet, warehouse and office'],
  ['Так виглядають наші машини, термінал у Прушкуві та офіс в Одесі', 'Our trucks, the Pruszków terminal and the Odesa office'],
  ['Усі', 'All'],
  ['Техніка', 'Fleet'],
  ['Склад', 'Warehouse'],
  ['Євротент Євро-6 на завантаженні', 'Euro-6 curtainsider being loaded'],
  ['Рефрижератор з установкою Thermo King', 'Reefer with a Thermo King unit'],
  ['Автопоїзд 120 м³', '120 m³ road train'],
  ['Термінал А4 у Прушкуві', 'Terminal A4 in Pruszków'],
  ['Стелажне зберігання палет', 'Pallet racking storage'],
  ['Рампи для завантаження фур', 'Truck loading docks'],
  ['Офіс в Одесі, БЦ «Портовий»', 'Odesa office, Portovyi Business Center'],
  ['Митно-брокерський відділ', 'Customs brokerage team'],
  ['Транспорт', 'Transport'],
  ['Авто', 'Road'],
  ['Рефрижератор', 'Reefer'],
  ['Море', 'Sea'],
  ['Залізниця', 'Rail'],
  ['Авіа', 'Air'],
  ['Галузь', 'Industry'],
  ['Фарма і медицина', 'Pharma & healthcare'],
  ['Автокомпоненти', 'Automotive parts'],
  ['Будматеріали і меблі', 'Building materials & furniture'],
  ['Гамбург → Київ', 'Hamburg → Kyiv'],
  ['Щотижневі збірні поставки автокомпонентів через склад у Прушкуві', 'Weekly groupage shipments of automotive parts via the Pruszków warehouse'],
  ['Збираємо партії від 9 постачальників у Німеччині й Чехії, консолідуємо на терміналі А4 і веземо однією машиною з єдиним пакетом документів.', 'We collect consignments from 9 suppliers in Germany and Czechia, consolidate them at Terminal A4 and ship them in one truck with a single set of documents.'],
  ['8 днів', '8 days'],
  ['Партій', 'Shipments'],
  ['52 на рік', '52 a year'],
  ['Сіань → Київ', 'Xi’an → Kyiv'],
  ['Залізничний контейнер замість морського фрахту', 'Rail container instead of ocean freight'],
  ['Перевели поставки побутових товарів із моря на залізницю через Казахстан і Польщу. Товар потрапляє на полиці до сезону.', 'We moved household goods shipments from sea to rail via Kazakhstan and Poland. The goods now reach the shelves before the season starts.'],
  ['22 дні', '22 days'],
  ['67 м³', '67 m³'],
  ['Виграш', 'Time saved'],
  ['12 днів', '12 days'],
  ['Франкфурт → Київ', 'Frankfurt → Kyiv'],
  ['Термочутливі ліки: авіа до Варшави і рефрижератор до складу', 'Temperature-sensitive medicines: air to Warsaw, then reefer to the warehouse'],
  ['Ланцюг холоду +2…+8°C без розривів: термобокси в літаку, передача рефрижератору в аеропорту і терморегістратор на всьому шляху.', 'An unbroken +2…+8°C cold chain: thermal boxes on the plane, handover to a reefer at the airport and a temperature logger all the way.'],
  ['3 дні', '3 days'],
  ['640 кг', '640 kg'],
  ['Режим', 'Temperature'],
  ['Стамбул → Дніпро', 'Istanbul → Dnipro'],
  ['Плитка й сантехніка: 3 фури на тиждень у сезон', 'Tiles and sanitary ware: 3 trucks a week in season'],
  ['Запланували графік завантажень на заводах, підготували документи до прибуття машин на кордон і розмитнили вантаж у Дніпрі.', 'We scheduled loadings at the factories, prepared the documents before the trucks reached the border and cleared the goods in Dnipro.'],
  ['36 за сезон', '36 per season'],
  ['Пошкоджень', 'Damage'],
  ['Мілан → Львів', 'Milan → Lviv'],
  ['Сири та м’ясні делікатеси збірним рефрижератором', 'Cheese and cured meats by groupage reefer'],
  ['Об’єднали вантажі 7 італійських постачальників в одну машину при +4°C. Ветеринарні сертифікати перевірили до виїзду.', 'We combined goods from 7 Italian suppliers in one truck at +4°C. Veterinary certificates were checked before departure.'],
  ['5 днів', '5 days'],
  ['Постачальників', 'Suppliers'],
  ['Шеньчжень → Київ', 'Shenzhen → Kyiv'],
  ['Термінова партія гаджетів до сезону розпродажів', 'An urgent batch of gadgets ahead of the sales season'],
  ['Літак до Варшави, митне очищення в ЄС під T1 і доставка фурою на склад маркетплейсу за 6 днів від забору в Китаї.', 'Air to Warsaw, EU transit under T1 and a truck to the marketplace warehouse, 6 days from pickup in China.'],
  ['1 850 кг', '1,850 kg'],
  ['Формат', 'Service'],
  ['Від дверей', 'Door to door'],
  ['Кейсів за цими фільтрами поки немає. Розкажіть про свою задачу, і ми запропонуємо рішення.', 'No case studies match these filters yet. Tell us about your task and we’ll suggest a solution.'],
  ['Скинути фільтри', 'Reset filters'],

  // Ошибки отправки заявок
  ['Забагато заявок за короткий час. Спробуйте за кілька хвилин.', 'Too many requests in a short time. Please try again in a few minutes.'],
  ['Вкажіть телефон (від 7 цифр) або @username у Telegram.', 'Enter a phone number (at least 7 digits) or a Telegram @username.'],
  ['Перевірте виділені поля форми.', 'Please check the highlighted fields.'],
  ['Не вдалося надіслати заявку. Спробуйте ще раз або зв’яжіться з нами в Telegram.', 'Could not send your request. Please try again or contact us on Telegram.'],
  ['Не вдалося надіслати заявку. Перевірте з’єднання та спробуйте ще раз.', 'Could not send your request. Check your connection and try again.']
];

const I18N = (() => {
  const LANGS = ['uk', 'en'];
  const LOCALES = { uk: 'uk-UA', en: 'en-GB' };
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  const norm = (s) => s.replace(/\s+/g, ' ').trim();

  const dict = new Map(I18N_DICT.map(([uk, en]) => [norm(uk), { uk, en }]));
  const textOrig = new WeakMap();
  const attrOrig = new WeakMap();
  const listeners = [];
  let titleOrig = null;

  let lang = 'uk';
  try {
    const saved = localStorage.getItem('vl-lang');
    if (LANGS.includes(saved)) lang = saved;
  } catch (e) { /* localStorage недоступен */ }

  function lookup(text) {
    const entry = dict.get(norm(text));
    return entry ? entry[lang] : null;
  }

  function t(text, vars) {
    let out = lookup(text) || text;
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return out;
  }

  function apply(root = document.body) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || p.closest('script, style, code, [data-no-i18n]')) return NodeFilter.FILTER_REJECT;
        return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    let node;
    while ((node = walker.nextNode())) {
      let orig = textOrig.get(node);
      if (orig === undefined) { orig = node.nodeValue; textOrig.set(node, orig); }
      const tr = lookup(orig);
      if (!tr) continue;
      const lead = orig.match(/^\s*/)[0];
      const trail = orig.match(/\s*$/)[0];
      const next = lead + tr + trail;
      if (node.nodeValue !== next) node.nodeValue = next;
    }

    const scope = root.querySelectorAll ? root : document;
    const els = [...scope.querySelectorAll(ATTRS.map((a) => `[${a}]`).join(','))];
    if (root.matches && root.matches(ATTRS.map((a) => `[${a}]`).join(','))) els.push(root);
    els.forEach((el) => {
      let store = attrOrig.get(el);
      if (!store) { store = {}; attrOrig.set(el, store); }
      ATTRS.forEach((a) => {
        if (!el.hasAttribute(a)) return;
        if (!(a in store)) store[a] = el.getAttribute(a);
        const tr = lookup(store[a]);
        if (tr) el.setAttribute(a, tr);
      });
    });

    if (titleOrig === null) titleOrig = document.title;
    document.title = lookup(titleOrig) || titleOrig;
    document.documentElement.lang = lang;
  }

  function syncSwitch() {
    document.querySelectorAll('.lang-switch').forEach((sw) => {
      sw.style.setProperty('--i', LANGS.indexOf(lang));
      sw.querySelectorAll('[data-lang]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
      });
    });
  }

  function setLang(next, animate = true) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next;
    try { localStorage.setItem('vl-lang', lang); } catch (e) { /* ignore */ }
    syncSwitch(); // ползунок переезжает сразу, текст — после затухания

    const swap = () => {
      apply(document.body);
      listeners.forEach((fn) => fn(lang));
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || reduce) { swap(); return; }

    document.body.classList.add('lang-out');
    setTimeout(() => {
      swap();
      requestAnimationFrame(() => document.body.classList.remove('lang-out'));
    }, 230);
  }

  return {
    t, apply, setLang, syncSwitch,
    onChange: (fn) => listeners.push(fn),
    get lang() { return lang; },
    get locale() { return LOCALES[lang]; },
    LANGS
  };
})();
