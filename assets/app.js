/* ============================================================
   Amana Al Khair Car Workshop — app.js
   Language toggle (AR/EN) · live open/closed status · nav · reveal
   ============================================================ */
(function () {
  'use strict';

  var WA_NUMBER = '966562434403';
  var WA_TEXT = {
    ar: 'السلام عليكم، أرغب في الاستفسار عن خدمات ورشة أمانة الخير لصيانة السيارات',
    en: 'Hello, I would like to ask about your services at Amana Al Khair Car Workshop'
  };

  /* ---------- Language ---------- */
  var html = document.documentElement;
  var langBtn = document.getElementById('langBtn');
  var i18nNodes = document.querySelectorAll('[data-en]');
  var current = 'ar';

  // Cache the Arabic copy that ships in the HTML.
  i18nNodes.forEach(function (el) {
    el.setAttribute('data-ar', el.textContent.trim());
  });

  var META = {
    ar: {
      title: 'أمانة الخير لصيانة السيارات | الخبر',
      desc: 'ورشة أمانة الخير لصيانة السيارات في صناعية الثقبة بالخبر — فحص كمبيوتر، زبط زوايا، ميكانيكا عامة، كهرباء سيارات، ومخرطة.'
    },
    en: {
      title: 'Amana Al Khair Car Workshop | Al Khobar',
      desc: 'Auto repair in Sinayiat Al Thuqba, Al Khobar — computer diagnostics, wheel alignment, general mechanics, auto electrical and lathe work.'
    }
  };

  function setLang(lang) {
    current = lang === 'en' ? 'en' : 'ar';
    var isEn = current === 'en';

    html.setAttribute('lang', current);
    html.setAttribute('dir', isEn ? 'ltr' : 'rtl');

    i18nNodes.forEach(function (el) {
      var next = isEn ? el.getAttribute('data-en') : el.getAttribute('data-ar');
      if (next !== null) el.textContent = next;
    });

    langBtn.textContent = isEn ? 'العربية' : 'EN';
    langBtn.setAttribute('aria-label', isEn ? 'التبديل إلى العربية' : 'Switch to English');

    document.title = META[current].title;
    var meta = document.getElementById('metaDesc');
    if (meta) meta.setAttribute('content', META[current].desc);

    // Keep the WhatsApp greeting in the visitor's language.
    var wa = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(WA_TEXT[current]);
    document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = wa; });

    try { localStorage.setItem('aak-lang', current); } catch (e) {}

    renderStatus();
  }

  langBtn.addEventListener('click', function () {
    setLang(current === 'ar' ? 'en' : 'ar');
  });

  /* ---------- Opening hours (always evaluated in Saudi time) ---------- */
  // minutes from midnight, indexed by JS day number (0 = Sunday)
  var SCHEDULE = {
    0: [480, 1260], 1: [480, 1260], 2: [480, 1260], 3: [480, 1260],
    4: [480, 1260], 5: [900, 1230], 6: [480, 1260]
  };
  var DAY_NAMES = {
    ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  };
  var WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function riyadhNow() {
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Riyadh', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date());
    var get = function (type) {
      var p = parts.find(function (x) { return x.type === type; });
      return p ? p.value : '0';
    };
    var hour = parseInt(get('hour'), 10) % 24; // some engines report 24 at midnight
    return { day: WEEKDAY_INDEX[get('weekday')], minutes: hour * 60 + parseInt(get('minute'), 10) };
  }

  function fmtTime(mins, lang) {
    var h24 = Math.floor(mins / 60), m = mins % 60;
    var h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    var mm = m < 10 ? '0' + m : String(m);
    if (lang === 'en') return h12 + ':' + mm + ' ' + (h24 < 12 ? 'AM' : 'PM');
    return h12 + ':' + mm + ' ' + (h24 < 12 ? 'ص' : 'م');
  }

  var statusBox = document.getElementById('statusBox');
  var statusText = document.getElementById('statusText');

  function renderStatus() {
    var now = riyadhNow();
    var lang = current;

    // highlight today's row
    document.querySelectorAll('#hoursTable tr').forEach(function (tr) {
      tr.classList.toggle('today', Number(tr.getAttribute('data-day')) === now.day);
    });

    var today = SCHEDULE[now.day];
    var open = now.minutes >= today[0] && now.minutes < today[1];
    var msg;

    statusBox.classList.remove('is-open', 'is-closed');

    if (open) {
      statusBox.classList.add('is-open');
      var left = today[1] - now.minutes;
      if (left <= 60) {
        msg = lang === 'en'
          ? 'Closing soon — at ' + fmtTime(today[1], 'en')
          : 'يغلق قريباً — الساعة ' + fmtTime(today[1], 'ar');
      } else {
        msg = lang === 'en'
          ? 'Open now — until ' + fmtTime(today[1], 'en')
          : 'مفتوح الآن — حتى ' + fmtTime(today[1], 'ar');
      }
    } else {
      statusBox.classList.add('is-closed');
      if (now.minutes < today[0]) {
        msg = lang === 'en'
          ? 'Closed — opens today at ' + fmtTime(today[0], 'en')
          : 'مغلق — يفتح اليوم الساعة ' + fmtTime(today[0], 'ar');
      } else {
        var next = (now.day + 1) % 7;
        msg = lang === 'en'
          ? 'Closed — opens ' + DAY_NAMES.en[next] + ' at ' + fmtTime(SCHEDULE[next][0], 'en')
          : 'مغلق — يفتح ' + DAY_NAMES.ar[next] + ' الساعة ' + fmtTime(SCHEDULE[next][0], 'ar');
      }
    }
    statusText.textContent = msg;
  }

  setInterval(renderStatus, 60000);

  /* ---------- Mobile nav ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');

  function closeNav() {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  menuBtn.addEventListener('click', function () {
    var isOpen = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') closeNav();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  /* ---------- Header shadow on scroll ---------- */
  var header = document.getElementById('siteHeader');
  var onScroll = function () {
    header.classList.toggle('scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
      // expand downward so items start animating just before they scroll into view
    }, { rootMargin: '0px 0px 140px 0px', threshold: 0 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Init ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  var saved = null;
  try { saved = localStorage.getItem('aak-lang'); } catch (e) {}
  setLang(saved || 'ar');
})();
