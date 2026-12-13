// Подвал, модалка и иконки (функции из layout.js)
const footerSlot = document.getElementById('site-footer');
if (footerSlot) footerSlot.outerHTML = renderFooter();

document.querySelectorAll('[data-icon]').forEach((el) => {
  el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 22);
});

const t = I18N.t;

// Поля, которые заполняет скрипт, переводятся через t(), а не обходом страницы
['calcPrice', 'calcTime', 'calcChargeable', 'calcCustomsText', 'calcInsText'].forEach((id) => {
  document.getElementById(id)?.setAttribute('data-no-i18n', '');
});

// Перевод страницы под сохраненный язык
I18N.apply(document.body);

// Переключатель языка UA / EN
document.querySelectorAll('.lang-switch [data-lang]').forEach((btn) => {
  btn.addEventListener('click', () => I18N.setLang(btn.dataset.lang));
});

// Уведомления (Toast)
let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
}

// Заявки: отправка на сервер (POST /api/leads)
const LEAD_ENDPOINT = '/api/leads';

// Скрытое поле-ловушка для ботов. Человек его не видит и не заполняет
function addHoneypot(form) {
  if (!form || form.elements.website) return;
  const trap = document.createElement('div');
  trap.className = 'hp-field';
  trap.setAttribute('aria-hidden', 'true');
  trap.setAttribute('data-no-i18n', '');
  trap.innerHTML = '<label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label>';
  form.appendChild(trap);
}

function clearFieldErrors(form) {
  form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
}

// Отправляет заявку. Возвращает ответ сервера или null (ошибку уже показали пользователю).
// fieldFor(name) — поле формы, соответствующее полю API, для подсветки ошибки.
async function sendLead(form, payload, fieldFor) {
  const submitBtn = form.querySelector('[type="submit"]');
  if (submitBtn?.disabled) return null;
  if (submitBtn) submitBtn.disabled = true;
  form.setAttribute('aria-busy', 'true');
  clearFieldErrors(form);

  const body = {
    ...payload,
    website: form.elements.website?.value || '',
    lang: I18N.lang,
    page_url: location.pathname + location.search
  };

  try {
    const res = await fetch(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) return data;

    if (res.status === 429) {
      showToast(t('Забагато заявок за короткий час. Спробуйте за кілька хвилин.'));
    } else if (res.status === 400 && data.fields) {
      let firstField = null;
      Object.keys(data.fields).forEach((name) => {
        const el = fieldFor(name);
        if (el && el.setAttribute) {
          el.setAttribute('aria-invalid', 'true');
          firstField = firstField || el;
        }
      });
      firstField?.focus();
      showToast(t(data.fields.contact === 'invalid'
        ? 'Вкажіть телефон (від 7 цифр) або @username у Telegram.'
        : 'Перевірте виділені поля форми.'));
    } else {
      showToast(t('Не вдалося надіслати заявку. Спробуйте ще раз або зв’яжіться з нами в Telegram.'));
    }
  } catch (err) {
    showToast(t('Не вдалося надіслати заявку. Перевірте з’єднання та спробуйте ще раз.'));
  } finally {
    if (submitBtn) submitBtn.disabled = false;
    form.removeAttribute('aria-busy');
  }
  return null;
}

// Подсветка ошибки снимается, как только поле исправляют
document.addEventListener('input', (e) => {
  if (e.target.getAttribute?.('aria-invalid') === 'true') e.target.removeAttribute('aria-invalid');
});

// Мобильное меню
const burgerBtn = document.getElementById('burgerBtn');
const mainNav = document.getElementById('mainNav');
if (burgerBtn && mainNav) {
  burgerBtn.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    burgerBtn.setAttribute('aria-expanded', String(open));
  });
}

// Плавное появление блоков при прокрутке
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

// Фильтрация карточек услуг
const tabs = document.querySelectorAll('#serviceTabs .tab');
const serviceCards = document.querySelectorAll('#servicesGrid .service-card');

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');

    const filter = tab.dataset.filter;
    serviceCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !match);
    });
  });
});

// Документы: если PDF еще не загружен в documents/, кнопка становится «Запросить копию» (письмо в отдел продаж)
document.querySelectorAll('a[data-doc]').forEach((link) => {
  const card = link.closest('.doc-card');
  const toRequest = () => {
    card.classList.add('doc-card--request');
    link.removeAttribute('download');
  };
  fetch(link.getAttribute('href'), { method: 'HEAD' })
    .then((r) => {
      const type = r.headers.get('Content-Type') || '';
      if (!r.ok || type.startsWith('text/html')) toRequest();
    })
    .catch(toRequest);
  link.addEventListener('click', (e) => {
    if (!card.classList.contains('doc-card--request')) return;
    e.preventDefault();
    const title = card.querySelector('h3').textContent.trim();
    const subject = `${t('Запит копії документа')}: ${title}`;
    window.location.href = `mailto:sales@vectra-logistics.example?subject=${encodeURIComponent(subject)}`;
  });
});

// Фотогалерея: пока файла нет, вместо фото остается иконка; клик по фото открывает его крупно
const photos = document.querySelectorAll('.photo');
photos.forEach((fig) => {
  const img = fig.querySelector('img');
  const markEmpty = () => { fig.classList.add('photo--empty'); img.remove(); };
  if (img.complete && !img.naturalWidth) markEmpty();
  else img.addEventListener('error', markEmpty);
});

let lightbox;
function closeLightbox() {
  lightbox?.classList.remove('open');
}
photos.forEach((fig) => {
  fig.addEventListener('click', () => {
    const img = fig.querySelector('img');
    if (!img || fig.classList.contains('photo--empty')) return;
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.className = 'lightbox';
      lightbox.setAttribute('role', 'dialog');
      lightbox.setAttribute('aria-modal', 'true');
      lightbox.innerHTML = '<button class="lightbox__close" type="button">&times;</button><figure><img alt=""><figcaption></figcaption></figure>';
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.closest('.lightbox__close')) closeLightbox();
      });
      document.body.appendChild(lightbox);
    }
    lightbox.querySelector('.lightbox__close').setAttribute('aria-label', t('Закрити'));
    const caption = fig.querySelector('figcaption').textContent.trim();
    const big = lightbox.querySelector('img');
    big.src = img.currentSrc || img.src;
    big.alt = caption;
    lightbox.querySelector('figcaption').textContent = caption;
    lightbox.classList.add('open');
    lightbox.querySelector('.lightbox__close').focus();
  });
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

const photoTabs = document.querySelectorAll('[data-filter-group="photos"] .tab');
photoTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    photoTabs.forEach((x) => x.classList.toggle('active', x === tab));
    const filter = tab.dataset.filter;
    photos.forEach((fig) => fig.classList.toggle('hidden', filter !== 'all' && fig.dataset.category !== filter));
  });
});

// Фильтр кейсов: транспорт и отрасль работают вместе
const caseCards = document.querySelectorAll('#casesGrid .case-card');
if (caseCards.length) {
  const caseFilter = { transport: 'all', industry: 'all' };
  const casesEmpty = document.getElementById('casesEmpty');

  const applyCaseFilter = () => {
    let shown = 0;
    caseCards.forEach((card) => {
      const match = Object.entries(caseFilter).every(([key, val]) => val === 'all' || card.dataset[key] === val);
      card.classList.toggle('hidden', !match);
      if (match) {
        shown += 1;
        card.classList.add('is-visible');
      }
    });
    casesEmpty.hidden = shown > 0;
  };

  const setCaseFilter = (group, value) => {
    caseFilter[group] = value;
    document.querySelectorAll(`[data-case-filter="${group}"] .tab`).forEach((x) => {
      x.classList.toggle('active', x.dataset.filter === value);
    });
  };

  document.querySelectorAll('[data-case-filter]').forEach((group) => {
    group.querySelectorAll('.tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        setCaseFilter(group.dataset.caseFilter, tab.dataset.filter);
        applyCaseFilter();
      });
    });
  });

  document.getElementById('casesReset')?.addEventListener('click', () => {
    Object.keys(caseFilter).forEach((group) => setCaseFilter(group, 'all'));
    applyCaseFilter();
  });
}

// Интерактивный калькулятор стоимости
const routeRates = {
  'eu-ua': { ratePerKg: 0.48, minPrice: 350, days: '7–9 днів' },
  'cn-ua-sea': { ratePerKg: 0.62, minPrice: 520, days: '32–38 днів' },
  'cn-ua-rail': { ratePerKg: 0.78, minPrice: 640, days: '20–24 дні' },
  'tr-ua': { ratePerKg: 0.42, minPrice: 320, days: '5–7 днів' },
  'world-air': { ratePerKg: 4.9, minPrice: 290, days: '3–6 днів' }
};

const typeMultipliers = {
  ltl: 1,
  ftl: 1.25,
  ref: 1.35
};

function recalculate() {
  const routeKey = document.getElementById('calcRoute').value;
  const typeKey = document.getElementById('calcType').value;
  const weight = Math.max(1, parseFloat(document.getElementById('calcWeight').value) || 0);
  const volume = Math.max(0.1, parseFloat(document.getElementById('calcVolume').value) || 0);
  const hasCustoms = document.getElementById('calcCustoms').checked;
  const hasInsurance = document.getElementById('calcInsurance').checked;

  const route = routeRates[routeKey];
  // Объемный вес (1 м3 = 330 кг для авто/сборных)
  const volumetricWeight = Math.round(volume * 330);
  const chargeableWeight = Math.max(weight, volumetricWeight);

  let total = Math.max(route.minPrice, chargeableWeight * route.ratePerKg) * typeMultipliers[typeKey];
  if (hasCustoms) total += 160;
  if (hasInsurance) total += Math.round(total * 0.04);

  const locale = I18N.locale;
  document.getElementById('calcPrice').textContent = '€' + Math.round(total).toLocaleString(locale);
  document.getElementById('calcTime').textContent = t('Орієнтовний строк: {days}', { days: t(route.days) });
  document.getElementById('calcChargeable').textContent = chargeableWeight.toLocaleString(locale) + ' ' + t('кг');
  document.getElementById('calcCustomsText').textContent = t(hasCustoms ? 'Включено' : 'Не потрібно');
  document.getElementById('calcInsText').textContent = t(hasInsurance ? 'Включено' : 'Базова CMR');
}

if (document.getElementById('calcForm')) {
  // Направление можно передать ссылкой: calculator.html?route=world-air
  const presetRoute = new URLSearchParams(location.search).get('route');
  if (presetRoute && routeRates[presetRoute]) {
    document.getElementById('calcRoute').value = presetRoute;
  }

  ['calcRoute', 'calcType', 'calcWeight', 'calcVolume', 'calcCustoms', 'calcInsurance'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', recalculate);
      el.addEventListener('change', recalculate);
    }
  });
  recalculate();
  I18N.onChange(recalculate);

  const calcForm = document.getElementById('calcForm');
  addHoneypot(calcForm);
  // Поля API → id полей калькулятора (для подсветки ошибок)
  const calcFields = {
    route: 'calcRoute', load_type: 'calcType', weight_kg: 'calcWeight',
    volume_m3: 'calcVolume', customs: 'calcCustoms', insurance: 'calcInsurance', contact: 'calcContact'
  };
  calcForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = (id) => document.getElementById(id);
    const payload = {
      source: 'calculator',
      route: val('calcRoute').value,
      load_type: val('calcType').value,
      weight_kg: val('calcWeight').value,
      volume_m3: val('calcVolume').value,
      customs: val('calcCustoms').checked,
      insurance: val('calcInsurance').checked,
      contact: val('calcContact').value
    };
    const result = await sendLead(calcForm, payload, (name) => document.getElementById(calcFields[name]));
    if (!result) return;
    // Цена, которую посчитал и сохранил сервер
    const price = '€' + Number(result.price_eur).toLocaleString(I18N.locale);
    showToast(t('Розрахунок ({price}) зафіксовано та надіслано менеджеру.', { price }));
    val('calcContact').value = '';
  });
}

// Отправка простых форм заявок
document.querySelectorAll('form[data-lead]').forEach((form) => {
  addHoneypot(form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = { source: form.dataset.leadSource };
    new FormData(form).forEach((value, key) => { payload[key] = value; });
    const result = await sendLead(form, payload, (name) => form.elements[name]);
    if (!result) return;
    showToast(t(form.dataset.lead || 'Заявку прийнято! Логіст зв’яжеться з вами протягом 15 хвилин.'));
    form.reset();
  });
});

// Трекинг грузов
const trackingData = {
  'TRK-8842': {
    route: 'Гамбург (DE) → Одеса (UA)',
    status: 'На митному терміналі',
    eta: 'Завтра до 16:00',
    events: [
      '01.12, 08:40 — Прибув на митний пост, подано декларацію',
      '29.11, 19:15 — Перетин кордону Польща / Україна (Ягодин)',
      '27.11, 11:00 — Виїзд зі складу консолідації в Гамбурзі'
    ]
  },
  'TRK-1095': {
    route: 'Нінбо (CN) → Львів (UA)',
    status: 'У дорозі (автоплече з порту Гданськ)',
    eta: 'Через 2 дні',
    events: [
      '01.12, 06:20 — Контейнер розформовано в порту Гданськ, вантаж у фурі',
      '28.11, 14:10 — Судно прибуло в порт розвантаження Гданськ (PL)',
      '03.11, 09:30 — Вихід судна з порту Нінбо'
    ]
  }
};

const trackingModal = document.getElementById('trackingModal');
const trackingResult = document.getElementById('trackingResult');
const trackingInput = document.getElementById('trackingInput');

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderTracking(code) {
  const normalized = code.trim().toUpperCase();
  const item = trackingData[normalized];
  if (!item) {
    trackingResult.innerHTML = `<strong>${escapeHtml(t('Накладну {code} не знайдено.', { code: normalized }))}</strong><br>${t('Перевірте номер або скористайтеся тестовими:')} <code>TRK-8842</code>, <code>TRK-1095</code>.`;
    return;
  }
  trackingResult.innerHTML = `
    <div class="tracking-row"><span>${t('Маршрут')}</span><strong>${t(item.route)}</strong></div>
    <div class="tracking-row"><span>${t('Статус')}</span><strong class="tracking-status">${t(item.status)}</strong></div>
    <div class="tracking-row"><span>${t('Планове прибуття')}</span><strong>${t(item.eta)}</strong></div>
    <ul class="timeline">${item.events.map((ev) => `<li>${t(ev)}</li>`).join('')}</ul>
  `;
}

function openTracking() {
  trackingModal.classList.add('open');
  trackingModal.setAttribute('aria-hidden', 'false');
  renderTracking(trackingInput.value);
}

function closeTracking() {
  trackingModal.classList.remove('open');
  trackingModal.setAttribute('aria-hidden', 'true');
}

I18N.onChange(() => {
  if (trackingModal.classList.contains('open')) renderTracking(trackingInput.value);
});

document.querySelectorAll('#openTrackingBtn, [data-open-tracking]').forEach((btn) => {
  btn.addEventListener('click', openTracking);
});
document.getElementById('closeTrackingBtn')?.addEventListener('click', closeTracking);
document.getElementById('closeTrackingBackdrop')?.addEventListener('click', closeTracking);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeTracking();
});

document.getElementById('trackingForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  renderTracking(trackingInput.value);
});
