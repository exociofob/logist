// Общая разметка для всех страниц: шапка, подвал, модалка трекинга, уведомления.
// Меню правится здесь в одном месте — изменения сразу появятся на всех страницах.

const ICONS = {
  layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  calculator: '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
  briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  ship: '<path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M12 10v4"/><path d="M12 2v3"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  box: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  snow: '<line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  warehouse: '<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect width="12" height="12" x="6" y="10"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2H4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .01-1 1.03V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2h-4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
  train: '<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="m9 15-1-1"/><path d="m15 15 1-1"/><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"/><path d="m8 19-2 3"/><path d="m16 19 2 3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  menu: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>'
};

function icon(name, size = 18) {
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

const NAV = [
  { key: 'services',   href: 'services.html',   label: 'Послуги',     icon: 'layers' },
  { key: 'calculator', href: 'calculator.html', label: 'Калькулятор', icon: 'calculator' },
  { key: 'cases',      href: 'cases.html',      label: 'Кейси',       icon: 'briefcase' },
  { key: 'fleet',      href: 'fleet.html',      label: 'Автопарк',    icon: 'truck' },
  { key: 'process',    href: 'process.html',    label: 'Етапи',       icon: 'route' },
  { key: 'about',      href: 'about.html',      label: 'Про нас',     icon: 'building' },
  { key: 'contacts',   href: 'contacts.html',   label: 'Контакти',    icon: 'pin' }
];

const PAGE = document.body.dataset.page || 'home';

// Знак «V» со стрелкой. Цвет буквы берется из currentColor, стрелка — фирменный оранжевый.
const MARK = (id) => `
  <svg class="logo__mark" viewBox="0 0 118 72" aria-hidden="true">
    <mask id="${id}" maskUnits="userSpaceOnUse">
      <rect x="-10" y="-10" width="140" height="92" fill="#fff"/>
      <path d="M-4 60 Q42 34 99 12" fill="none" stroke="#000" stroke-width="11" stroke-linecap="round"/>
    </mask>
    <path d="M0 0 H34 L55 42 L80 12 H97 L64 72 H42 Z" fill="currentColor" mask="url(#${id})"/>
    <path d="M0 60 Q42 36 95 13 L97 18 Q46 40 0 60 Z" fill="currentColor"/>
    <path class="logo__arrow" d="M80 2 L118 0 L95 32 L97 15 Z"/>
  </svg>`;

const LOGO = (light = false) => `
  <a href="index.html" class="logo${light ? ' logo--light' : ''}" aria-label="VECTRA LOGISTICS">
    ${MARK(light ? 'logoCutFooter' : 'logoCutHeader')}
    <span class="logo__text">
      <strong>VECTRA</strong>
      <span>LOGISTICS</span>
    </span>
  </a>`;

function renderHeader() {
  const navItems = NAV.map((item) => `
    <a href="${item.href}" class="nav-pill${item.key === PAGE ? ' is-active' : ''}"${item.key === PAGE ? ' aria-current="page"' : ''}>
      ${icon(item.icon, 17)}<span>${item.label}</span>
    </a>`).join('');

  return `
  <div class="demo-bar" role="note">
    <div class="container"><strong>Концепт</strong> <span>Демонстраційний сайт: компанія, клієнти, відгуки, кейси та цифри вигадані.</span></div>
  </div>
  <div class="topbar">
    <div class="container topbar__inner">
      <span class="topbar__note"><span class="dot-live"></span> Диспетчерська 24/7 • Працюємо з ПДВ</span>
      <div class="topbar__actions">
        <button class="topbar__track" id="openTrackingBtn" type="button" title="Відстежити вантаж">${icon('search', 14)} <span class="topbar__label">Відстежити вантаж</span></button>
        <a href="tel:+380487004512" class="topbar__phone">${icon('phone', 14)} +38 (048) 700-45-12</a>
        <span class="topbar__messengers">
          <a href="https://t.me/" target="_blank" rel="noopener" aria-label="Telegram">TG</a>
          <a href="https://wa.me/" target="_blank" rel="noopener" aria-label="WhatsApp">WA</a>
        </span>
        <div class="lang-switch" role="group" aria-label="Мова" style="--i:${I18N.LANGS.indexOf(I18N.lang)}">
          <span class="lang-switch__thumb" aria-hidden="true"></span>
          <button type="button" data-lang="uk" aria-pressed="${I18N.lang === 'uk'}">UA</button>
          <button type="button" data-lang="en" aria-pressed="${I18N.lang === 'en'}">EN</button>
        </div>
      </div>
    </div>
  </div>
  <header class="header">
    <div class="container header__inner">
      ${LOGO()}
      <nav class="nav" id="mainNav" aria-label="Розділи сайту">${navItems}</nav>
      <div class="header__actions">
        <a href="calculator.html" class="btn btn--primary btn--sm header__cta">Розрахувати</a>
        <button class="burger" id="burgerBtn" type="button" aria-label="Відкрити меню" aria-expanded="false">${icon('menu', 22)}</button>
      </div>
    </div>
  </header>`;
}

function renderFooter() {
  const cta = PAGE === 'contacts' ? '' : `
  <section class="cta-band">
    <div class="container cta-band__inner">
      <div>
        <h2>Порахуємо ваше перевезення за 15 хвилин</h2>
        <p>Два варіанти маршруту та фіксована ставка в договорі — без прихованих доплат.</p>
      </div>
      <div class="cta-band__actions">
        <a href="calculator.html" class="btn btn--primary">${icon('calculator', 18)} Відкрити калькулятор</a>
        <a href="https://t.me/" target="_blank" rel="noopener" class="btn btn--ghost">${icon('send', 18)} Написати в Telegram</a>
      </div>
    </div>
  </section>`;

  const links = NAV.map((i) => `<li><a href="${i.href}">${i.label}</a></li>`).join('');

  return `${cta}
  <footer class="footer">
    <div class="container footer__grid">
      <div>
        ${LOGO(true)}
        <p class="footer__about">Міжнародний логістичний оператор. Власний автопарк, консолідаційні склади в ЄС та митно-брокерський відділ.</p>
      </div>
      <div>
        <h4>Розділи</h4>
        <ul class="footer__list">${links}</ul>
      </div>
      <div>
        <h4>Контакти</h4>
        <ul class="footer__list">
          <li>Відділ продажу: <a href="tel:+380487004512">+38 (048) 700-45-12</a></li>
          <li>Диспетчерська 24/7: <a href="tel:+380675551980">+38 (067) 555-19-80</a></li>
          <li><a href="mailto:sales@vectra-logistics.example">sales@vectra-logistics.example</a></li>
        </ul>
      </div>
      <div>
        <h4>Офіс і термінал</h4>
        <ul class="footer__list">
          <li>м. Одеса, вул. Приморська, 42, БЦ «Портовий»</li>
          <li>Склад ЄС: Польща, Прушкув (Варшава), термінал А4</li>
          <li>Пн–Пт 09:00–19:00</li>
        </ul>
      </div>
    </div>
    <div class="container footer__bottom">
      <span>© 2026 ТОВ «ВЕКТРА ЛОГІСТИКС». Усі права захищено.</span>
      <a class="footer__docs" href="about.html#documents">Ліцензія на міжнародні перевезення • CMR-страхування</a>
    </div>
  </footer>

  <div class="modal" id="trackingModal" aria-hidden="true">
    <div class="modal__backdrop" id="closeTrackingBackdrop"></div>
    <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="trackingTitle">
      <button class="modal__close" id="closeTrackingBtn" type="button" aria-label="Закрити">&times;</button>
      <h3 id="trackingTitle">Відстеження вантажу за накладною</h3>
      <p class="modal__desc">Введіть номер накладної (для тесту спробуйте <code>TRK-8842</code> або <code>TRK-1095</code>)</p>
      <form id="trackingForm" class="tracking-form">
        <input type="text" id="trackingInput" placeholder="Наприклад: TRK-8842" value="TRK-8842" required />
        <button type="submit" class="btn btn--primary">Знайти</button>
      </form>
      <div id="trackingResult" class="tracking-result" data-no-i18n></div>
    </div>
  </div>
  <div class="toast" id="toast" role="status" data-no-i18n></div>`;
}

document.getElementById('site-header').outerHTML = renderHeader();
// Переводим шапку сразу, чтобы не мигал украинский текст при выбранном EN
document.querySelectorAll('.demo-bar, .topbar, .header').forEach((el) => I18N.apply(el));
