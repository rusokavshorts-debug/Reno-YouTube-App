// ==UserScript==
// @name         Reno YouTube — Material 3 Expressive v6
// @namespace    reno-ytm-m3
// @version      6.0.0
// @description  Material Design 3 Expressive для мобильного YouTube: единый M3-стиль всех настроек и меню, главный тумблер «Мод» внизу настроек, чистые дефолты (без кнопки Reno в шапке, Shorts включены, Скачанные внизу выключены), Reno Player Pro, SponsorBlock и глубокая кастомизация
// @match        https://*.youtube.com/*
// @run-at       document-end
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_openInTab
// @grant        GM_xmlhttpRequest
// @connect      sponsor.ajay.app
// ==/UserScript==

(function () {
  'use strict';

  const HOST_ID = 'reno-ytm-host';
  const STORAGE_KEY = 'reno_ytm_settings_v6';
  const DL_KEY = 'reno_ytm_downloads_v2';

  const PRESETS = [
    { id: 'violet',  label: 'Material You', hue: 262, hex: '#d0bcff' },
    { id: 'emerald', label: 'Изумруд',      hue: 152, hex: '#8ef5c0' },
    { id: 'ocean',   label: 'Океан',        hue: 210, hex: '#9ecaff' },
    { id: 'coral',   label: 'Коралл',       hue: 12,  hex: '#ffb4a9' },
    { id: 'amber',   label: 'Янтарь',       hue: 42,  hex: '#f5cc6b' },
    { id: 'rose',    label: 'Роза',         hue: 332, hex: '#ffb0d0' },
  ];

  const FONTS = [
    { id: 'system',    label: 'Стандартный (Roboto)',   stack: 'Roboto, system-ui, -apple-system, sans-serif' },
    { id: 'rounded',   label: 'Округлый (Nunito)',      stack: '"Nunito", "Quicksand", ui-rounded, "SF Pro Rounded", sans-serif' },
    { id: 'geometric', label: 'Геометричный (Outfit)',  stack: '"Outfit", "Google Sans", "Montserrat", sans-serif' },
    { id: 'mono',      label: 'Моноширинный (Mono)',    stack: '"JetBrains Mono", ui-monospace, monospace' },
    { id: 'serif',     label: 'Классика (Serif)',       stack: '"Merriweather", Georgia, ui-serif, serif' },
  ];

  const ICON_SHAPES = [
    { id: 'circle',   label: 'Круглые',    radius: '50%' },
    { id: 'squircle', label: 'Сквиркл',    radius: '12px' },
    { id: 'rounded',  label: 'Мягкий кв.', radius: '8px' },
    { id: 'sharp',    label: 'Строгие',    radius: '4px' },
  ];

  const AVATAR_SHAPES = [
    { id: 'circle',   label: 'Круг',      radius: '50%' },
    { id: 'squircle', label: 'Сквиркл',   radius: '30%' },
    { id: 'square',   label: 'Квадрат',   radius: '8px' },
  ];

  const CARD_STYLES = [
    { id: 'elevated', label: 'Приподнятые (тень)' },
    { id: 'outlined', label: 'Контурные (рамка)' },
    { id: 'filled',   label: 'Тональные (M3)' },
    { id: 'flat',     label: 'Плоские (чистые)' },
  ];

  const ANIM_SPEEDS = [
    { id: 'fast',   label: 'Быстрые',     mult: 0.65 },
    { id: 'normal', label: 'Стандарт M3', mult: 1.0 },
    { id: 'smooth', label: 'Плавные',     mult: 1.4 },
    { id: 'off',    label: 'Выключены',   mult: 0 },
  ];

  const DOWNLOADERS = [
    { id: 'savefrom', label: 'SaveFrom' },
    { id: '9xbuddy',  label: '9xbuddy' },
    { id: 'cobalt',   label: 'Cobalt (Web)' },
  ];

  // Дефолты v6:
  // - modEnabled: true (главный тумблер внизу настроек)
  // - headerRenoBtn: false (кнопка Reno вверху убрана по умолчанию)
  // - navDownloadsTab: false (кнопка «Скачанные» в нижней панели выключена по умолчанию)
  // - hideShorts: false (Shorts не скрыты по умолчанию)
  const DEFAULTS = {
    modEnabled: true,
    accent: 262,
    amoled: false,
    floatingNav: true,
    radius: 20,
    ambient: true,
    compactCards: false,
    headerRenoBtn: false,
    font: 'system',
    fontScale: 100,
    iconShape: 'circle',
    avatarShape: 'circle',
    cardStyle: 'elevated',
    animSpeed: 'normal',
    player: true,
    gestures: true,
    hold2x: true,
    seek: 10,
    autoSkipAds: true,
    sponsorBlock: true,
    bgPlay: true,
    audioBoost: 100,
    hideShorts: false,
    hidePromo: true,
    stopWords: '',
    blockedChannels: [],
    downloader: 'savefrom',
    navDownloadsTab: false,
  };

  // Иконки Material Symbols Rounded (viewBox 0 0 24 24)
  const ICONS = {
    download: 'M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z',
    done: 'M5 18h14v2H5v-2zm4.6-2.7L5 10.7l1.4-1.4 3.2 3.2 8-8L19 6l-9.4 9.3z',
    del: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    play: 'M8 5v14l11-7z',
    pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
    tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    chevron: 'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z',
    chevR: 'M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    replay: 'M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z',
    settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
    cc: 'M19 4H5c-1.11 0-2 .9-2 2v12c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h3c.55 0 1 .45 1 1v1zm7 0h-1.5v-.5h-2v3h2V13H18v1c0 .55-.45 1-1 1h-3c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h3c.55 0 1 .45 1 1v1z',
    fullscreen: 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',
    fullscreenExit: 'M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z',
    speed: 'M20.38 8.57l-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zm-9.79 6.84a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z',
    pip: 'M19 11h-8v6h8v-6zm4 8V4.98C23 3.88 22.1 3 21 3H3c-1.1 0-2 .88-2 1.98V19c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18v14.05z',
    repeat: 'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
    youtube: 'M10 15l5.19-3L10 9v6zm11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z',
    timer: 'M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42A8.962 8.962 0 0 0 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9a8.994 8.994 0 0 0 7.03-14.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z',
    camera: 'M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z',
    block: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9A7.902 7.902 0 0 1 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1A7.902 7.902 0 0 1 20 12c0 4.42-3.58 8-8 8z',
    spark: 'M12 2L9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5L12 2z',
    power: 'M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.58-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
    vol: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
    sun: 'M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z',
    ab: 'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z',
  };

  function svgIcon(name, size) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size || 24);
    svg.setAttribute('height', size || 24);
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', ICONS[name] || ICONS.spark);
    svg.appendChild(p);
    return svg;
  }

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, String(v));
    }
    kids.forEach((kid) => { if (kid != null) el.append(kid); });
    return el;
  }

  // ---------- Хранилище ----------
  function loadSettings() {
    try {
      const raw = GM_getValue(STORAGE_KEY, null);
      const parsed = raw ? JSON.parse(raw) : {};
      const merged = Object.assign({}, DEFAULTS, parsed);
      if (!Array.isArray(merged.blockedChannels)) merged.blockedChannels = [];
      if (!DOWNLOADERS.some((d) => d.id === merged.downloader)) merged.downloader = 'savefrom';
      return merged;
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }
  function saveSettings() {
    try { GM_setValue(STORAGE_KEY, JSON.stringify(settings)); } catch (e) {}
  }
  const settings = loadSettings();

  function loadDownloads() {
    try {
      const raw = GM_getValue(DL_KEY, null) || GM_getValue('ytm_mod_downloads', '[]');
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveDownloads() {
    try { GM_setValue(DL_KEY, JSON.stringify(downloads)); } catch (e) {}
  }
  let downloads = loadDownloads();

  const ui = {};
  let dlOpen = false;
  let pending = null;

  // ---------- Google Fonts ----------
  const FONT_URLS = {
    rounded:   'https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700&display=swap',
    geometric: 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap',
    mono:      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap',
    serif:     'https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap',
  };
  const loadedFonts = new Set();
  function ensureWebFont(id) {
    const href = FONT_URLS[id];
    if (!href || loadedFonts.has(id)) return;
    loadedFonts.add(id);
    try {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      (document.head || document.documentElement).appendChild(link);
    } catch (e) {}
  }

  // ---------- Фоновое воспроизведение ----------
  function setupBackgroundPlay() {
    try {
      const origHidden = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden');
      const origVis = Object.getOwnPropertyDescriptor(Document.prototype, 'visibilityState');
      if (origHidden && origHidden.configurable) {
        Object.defineProperty(document, 'hidden', {
          configurable: true,
          get() { return (settings.modEnabled && settings.bgPlay) ? false : origHidden.get.call(this); },
        });
      }
      if (origVis && origVis.configurable) {
        Object.defineProperty(document, 'visibilityState', {
          configurable: true,
          get() { return (settings.modEnabled && settings.bgPlay) ? 'visible' : origVis.get.call(this); },
        });
      }
      window.addEventListener('visibilitychange', (e) => {
        if (settings.modEnabled && settings.bgPlay) e.stopImmediatePropagation();
      }, true);
    } catch (e) {}
  }
  setupBackgroundPlay();

  // ---------- Тосты Material 3 ----------
  let toastTimer = 0;
  function toast(msg, iconName) {
    if (!ui.toast) return;
    ui.toast.replaceChildren();
    if (iconName) ui.toast.append(svgIcon(iconName, 18));
    ui.toast.append(h('span', { text: msg }));
    ui.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast?.classList.remove('show'), 2500);
  }

  // ======================================================
  // ---------- Стили страницы: Material Design 3 Expressive v6 ----------
  // ======================================================
  const PAGE_CSS = `
    /* ===== Фильтрация ===== */
    html[data-mg] [data-ytm-hide] { display: none !important; }
    html[data-mg][data-ytm-noshorts] ytm-reel-shelf-renderer,
    html[data-mg][data-ytm-noshorts] ytm-shorts-shelf-renderer,
    html[data-mg][data-ytm-noshorts] ytm-shorts-lockup-view-model-v2,
    html[data-mg][data-ytm-noshorts] ytm-shorts-lockup-view-model,
    html[data-mg][data-ytm-noshorts] ytm-reel-item-renderer,
    html[data-mg][data-ytm-noshorts] ytm-rich-section-renderer:has(ytm-reel-shelf-renderer),
    html[data-mg][data-ytm-noshorts] ytm-rich-section-renderer:has(ytm-shorts-lockup-view-model-v2),
    html[data-mg][data-ytm-noshorts] grid-shelf-view-model:has(ytm-shorts-lockup-view-model-v2),
    html[data-mg][data-ytm-noshorts] grid-shelf-view-model:has(a[href*="/shorts/"]) {
      display: none !important;
    }
    html[data-mg][data-ytm-nopromo] ytm-promoted-sparkles-web-renderer,
    html[data-mg][data-ytm-nopromo] ytm-promoted-video-renderer,
    html[data-mg][data-ytm-nopromo] ytm-ad-slot-renderer,
    html[data-mg][data-ytm-nopromo] ytm-mealbar-promo-renderer,
    html[data-mg][data-ytm-nopromo] ytm-statement-banner-renderer,
    html[data-mg][data-ytm-nopromo] ytm-merch-shelf-renderer {
      display: none !important;
    }

    /* ===== Переменные и физика M3 ===== */
    html[data-mg] {
      --spring: cubic-bezier(.34, 1.45, .5, 1);
      --emph: cubic-bezier(.05, .7, .1, 1);
      --mg-radius: 20px;
      --reno-font: Roboto, system-ui, -apple-system, sans-serif;
      --reno-icon-r: 50%;
      --reno-avatar-r: 50%;
      --reno-anim: 1;
    }
    @supports (animation-timing-function: linear(0, 1)) {
      html[data-mg] { --spring: linear(0, .25 7%, .7 17%, .98 27%, 1.08 37%, 1.07 46%, 1.02 60%, .995 74%, 1); }
    }

    html[data-mg][data-reno-scaled] { font-size: var(--reno-scale) !important; }
    html[data-mg][data-reno-customfont],
    html[data-mg][data-reno-customfont] body,
    html[data-mg][data-reno-customfont] button,
    html[data-mg][data-reno-customfont] input,
    html[data-mg][data-reno-customfont] select,
    html[data-mg][data-reno-customfont] textarea,
    html[data-mg][data-reno-customfont] h1,
    html[data-mg][data-reno-customfont] h2,
    html[data-mg][data-reno-customfont] h3,
    html[data-mg][data-reno-customfont] .yt-core-attributed-string {
      font-family: var(--reno-font) !important;
    }

    /* ===== Палитры M3 ===== */
    html[data-mg="dark"] {
      --m3-bg: #141218; --m3-bar: #1d1b20; --m3-nav: #211f26; --m3-card: #2b2930;
      --m3-card-low: #1d1b20; --m3-sheet: #26242b; --m3-text: #e6e0e9; --m3-text2: #cac4d0;
      --m3-outline: #938f99; --m3-divider: #36343b; --m3-primary: #d0bcff; --m3-on-primary: #381e72;
      --m3-primary-cont: #4f378b; --m3-on-primary-cont: #eaddff; --m3-indicator: #4a4458;
      --m3-on-indicator: #e8def8; --m3-scrim: rgba(0,0,0,.52);
      color-scheme: dark;
    }
    html[data-mg="light"] {
      --m3-bg: #fef7ff; --m3-bar: #fef7ff; --m3-nav: #f3edf7; --m3-card: #ece6f0;
      --m3-card-low: #f7f2fa; --m3-sheet: #f3edf7; --m3-text: #1d1b20; --m3-text2: #49454f;
      --m3-outline: #79747e; --m3-divider: #cac4d0; --m3-primary: #6750a4; --m3-on-primary: #ffffff;
      --m3-primary-cont: #eaddff; --m3-on-primary-cont: #21005d; --m3-indicator: #e8def8;
      --m3-on-indicator: #1d192b; --m3-scrim: rgba(0,0,0,.32);
      color-scheme: light;
    }

    html[data-mg] {
      scrollbar-color: var(--m3-outline) transparent;
      accent-color: var(--m3-primary);
      --yt-spec-base-background: var(--m3-bg) !important;
      --yt-spec-general-background-a: var(--m3-bg) !important;
      --yt-spec-general-background-b: var(--m3-bg) !important;
      --yt-spec-general-background-c: var(--m3-bg) !important;
      --yt-spec-black-1: var(--m3-bg) !important;
      --yt-spec-black-2: var(--m3-card-low) !important;
      --yt-spec-black-3: var(--m3-card) !important;
      --yt-spec-black-4: var(--m3-card) !important;
      --yt-spec-brand-background-solid: var(--m3-bar) !important;
      --yt-spec-brand-background-primary: var(--m3-bar) !important;
      --yt-spec-raised-background: var(--m3-card) !important;
      --yt-spec-menu-background: var(--m3-sheet) !important;
      --yt-spec-badge-chip-background: var(--m3-card) !important;
      --yt-spec-10-percent-layer: var(--m3-divider) !important;
      --yt-spec-text-primary: var(--m3-text) !important;
      --yt-spec-text-secondary: var(--m3-text2) !important;
      --yt-spec-text-disabled: var(--m3-outline) !important;
      --yt-spec-call-to-action: var(--m3-primary) !important;
      --yt-spec-themed-blue: var(--m3-primary) !important;
      --yt-spec-themed-green: var(--m3-primary) !important;
      --yt-spec-icon-active-other: var(--m3-text) !important;
      --yt-spec-icon-inactive: var(--m3-text2) !important;
      --yt-spec-filled-button-text: var(--m3-on-primary) !important;
      --yt-spec-outline: var(--m3-outline) !important;
      --yt-spec-suggested-action: color-mix(in srgb, var(--m3-primary) 18%, transparent) !important;
      --yt-spec-button-chip-background-hover: var(--m3-indicator) !important;
      --yt-spec-additive-background: color-mix(in srgb, var(--m3-text) 8%, transparent) !important;
      --yt-spec-touch-response: color-mix(in srgb, var(--m3-text) 12%, transparent) !important;
      --yt-spec-inverted-background: var(--m3-text) !important;
      --yt-spec-text-primary-inverse: var(--m3-bg) !important;
      --yt-spec-static-overlay-background-heavy: var(--m3-scrim) !important;
      --yt-sys-color-baseline--base-background: var(--m3-bg) !important;
      --yt-sys-color-baseline--raised-background: var(--m3-card) !important;
      --yt-sys-color-baseline--menu-background: var(--m3-sheet) !important;
      --yt-sys-color-baseline--text-primary: var(--m3-text) !important;
      --yt-sys-color-baseline--text-secondary: var(--m3-text2) !important;
      --yt-sys-color-baseline--call-to-action: var(--m3-primary) !important;
    }

    /* ===== Глобальные поверхности ===== */
    html[data-mg],
    html[data-mg] body,
    html[data-mg] ytm-app,
    html[data-mg] #app,
    html[data-mg] .page-container,
    html[data-mg] ytm-browse,
    html[data-mg] ytm-search,
    html[data-mg] ytm-watch,
    html[data-mg] ytm-single-column-browse-results-renderer,
    html[data-mg] ytm-single-column-watch-next-results-renderer,
    html[data-mg] ytm-section-list-renderer,
    html[data-mg] ytm-item-section-renderer,
    html[data-mg] ytm-rich-grid-renderer,
    html[data-mg] ytm-rich-section-renderer,
    html[data-mg] ytm-feed-filter-chip-bar-renderer,
    html[data-mg] ytm-chip-cloud-renderer,
    html[data-mg] ytm-slim-video-metadata-section-renderer,
    html[data-mg] ytm-slim-video-information-renderer,
    html[data-mg] ytm-slim-owner-renderer,
    html[data-mg] ytm-slim-video-action-bar-renderer,
    html[data-mg] ytm-c4-tabbed-header-renderer,
    html[data-mg] ytm-page-header-renderer,
    html[data-mg] ytm-channel-tabs-renderer,
    html[data-mg] ytm-account-section-list-renderer,
    html[data-mg] ytm-settings-page,
    html[data-mg] ytm-playlist-header-renderer,
    html[data-mg] ytm-history-renderer {
      background: var(--m3-bg) !important;
      color: var(--m3-text);
    }
    html[data-mg] body { background: var(--m3-bg) !important; color: var(--m3-text) !important; }

    /* ===== ВСЕ ОФИЦИАЛЬНЫЕ НАСТРОЙКИ YOUTUBE В СТИЛЕ MATERIAL DESIGN 3 (Фото 2 и 3) ===== */
    html[data-mg][data-reno-settings-page] .page-container,
    html[data-mg][data-reno-settings-page] ytm-settings-page {
      padding-top: 8px !important;
      padding-bottom: 32px !important;
    }
    /* Каждая категория настроек (Сменить аккаунт, Общие, История, Тайм-менеджмент...) — отдельная M3-карточка */
    html[data-mg][data-reno-settings-page] [data-reno-set-list="1"] > :not(#reno-settings-entry):not(#reno-mod-toggle-entry) {
      display: block !important;
      margin: 8px 12px !important;
      padding: 6px 10px !important;
      border-radius: 24px !important;
      background: var(--m3-card-low) !important;
      border: 1px solid color-mix(in srgb, var(--m3-outline) 16%, transparent) !important;
      box-shadow: 0 2px 8px rgba(0,0,0,.18) !important;
      overflow: hidden !important;
      transition: background .2s, border-color .2s;
    }
    /* Убираем грубые белые/серые линии-разделители внутри настроек */
    html[data-mg][data-reno-settings-page] [data-reno-set-list="1"] *,
    html[data-mg][data-reno-settings-page] ytm-setting-category-entry-renderer,
    html[data-mg][data-reno-settings-page] ytm-setting-boolean-renderer,
    html[data-mg][data-reno-settings-page] ytm-setting-single-option-menu-renderer,
    html[data-mg][data-reno-settings-page] ytm-setting-read-only-item-renderer {
      border-color: color-mix(in srgb, var(--m3-divider) 55%, transparent) !important;
    }
    /* Заголовок раскрытой или обычной категории */
    html[data-mg][data-reno-settings-page] [data-reno-set-list="1"] svg {
      color: var(--m3-primary) !important;
      fill: var(--m3-primary) !important;
    }
    /* Подпункты внутри «Общие» (Безопасный режим, Предпросмотр, Язык, Страна, Тема) */
    html[data-mg][data-reno-settings-page] :is(ytm-setting-boolean-renderer, ytm-setting-single-option-menu-renderer, ytm-setting-read-only-item-renderer, .setting-item, .settings-item) {
      background: var(--m3-card) !important;
      border-radius: 18px !important;
      margin: 6px 4px !important;
      padding: 12px 14px !important;
      border: 0 !important;
    }
    /* Перекрашиваем и стилизуем нативные тумблеры YouTube в настройках под Material Design 3 */
    html[data-mg][data-reno-settings-page] :is(ytm-toggle-button-renderer, tp-yt-paper-toggle-button, [role="switch"], .toggle-container) {
      --paper-toggle-button-checked-bar-color: var(--m3-primary) !important;
      --paper-toggle-button-checked-button-color: var(--m3-on-primary) !important;
      --paper-toggle-button-unchecked-bar-color: var(--m3-divider) !important;
      --paper-toggle-button-unchecked-button-color: var(--m3-outline) !important;
    }
    html[data-mg][data-reno-settings-page] [role="switch"] {
      border-radius: 999px !important;
      border: 2px solid var(--m3-outline) !important;
      background: var(--m3-divider) !important;
      transition: background .2s, border-color .2s !important;
    }
    html[data-mg][data-reno-settings-page] [role="switch"][aria-checked="true"] {
      background: var(--m3-primary) !important;
      border-color: var(--m3-primary) !important;
    }
    html[data-mg][data-reno-settings-page] [role="switch"] > * {
      background: var(--m3-outline) !important;
      border-radius: 50% !important;
    }
    html[data-mg][data-reno-settings-page] [role="switch"][aria-checked="true"] > * {
      background: var(--m3-on-primary) !important;
    }
    /* Подписи и описания настроек */
    html[data-mg][data-reno-settings-page] .setting-item-subtitle,
    html[data-mg][data-reno-settings-page] .secondary-text {
      color: var(--m3-text2) !important;
    }

    /* ===== АККУРАТНАЯ АНИМАЦИЯ ЗАГРУЗКИ MATERIAL 3 ===== */
    @keyframes reno-spin {
      0%   { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    html[data-mg] :is(ytm-spinner, c3-spinner, tp-yt-paper-spinner, tp-yt-paper-spinner-lite):not([hidden]):not(.hidden):not([aria-hidden="true"]) {
      position: relative;
      background: transparent !important;
    }
    html[data-mg] :is(ytm-spinner, c3-spinner, tp-yt-paper-spinner, tp-yt-paper-spinner-lite):not([hidden]):not(.hidden):not([aria-hidden="true"]) > * {
      opacity: 0 !important;
    }
    html[data-mg] :is(ytm-spinner, c3-spinner, tp-yt-paper-spinner, tp-yt-paper-spinner-lite):not([hidden]):not(.hidden):not([aria-hidden="true"])::before {
      content: '';
      position: absolute;
      top: 50%; left: 50%;
      width: 30px; height: 30px;
      margin: -15px 0 0 -15px;
      border-radius: 50%;
      border: 3.5px solid color-mix(in srgb, var(--m3-primary) 22%, transparent);
      border-top-color: var(--m3-primary);
      border-right-color: var(--m3-primary);
      box-sizing: border-box;
      animation: reno-spin .75s cubic-bezier(.45, .05, .55, .95) infinite;
      pointer-events: none;
    }

    /* ===== БОКОВОЕ МЕНЮ КОМПАСА (Игротека, Музыка, Видеоигры) ===== */
    html[data-mg] [data-reno-drawer="1"] {
      background: var(--m3-sheet) !important;
      color: var(--m3-text) !important;
      border-radius: 0 28px 28px 0 !important;
      overflow-x: hidden !important;
      box-shadow: 8px 0 36px rgba(0,0,0,.6) !important;
      padding: 8px 10px !important;
      box-sizing: border-box !important;
    }
    html[data-mg] [data-reno-drawer="1"] > *,
    html[data-mg] [data-reno-drawer="1"] div,
    html[data-mg] [data-reno-drawer="1"] ul,
    html[data-mg] [data-reno-drawer="1"] li {
      background-color: transparent !important;
      border-color: var(--m3-divider) !important;
    }
    html[data-mg] [data-reno-drawer="1"] :is(a, button, [role="menuitem"], ytm-compact-link-renderer, ytm-guide-entry-renderer, yt-list-item-view-model) {
      border-radius: 999px !important;
      margin: 2px 2px !important;
      padding-left: 12px !important;
      padding-right: 12px !important;
      color: var(--m3-text) !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      transition: background .18s, scale calc(.3s * var(--reno-anim)) var(--spring);
    }
    html[data-mg] [data-reno-drawer="1"] :is(a, button, [role="menuitem"], ytm-compact-link-renderer, yt-list-item-view-model):active {
      background: var(--m3-indicator) !important;
      color: var(--m3-on-indicator) !important;
      scale: .97;
    }
    html[data-mg] [data-reno-drawer="1"] :is(span, .yt-core-attributed-string) {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    /* ===== ШАПКА И ЧИСТЫЙ ПОИСК ===== */
    html[data-mg] header,
    html[data-mg] header.mobile-topbar-header,
    html[data-mg] .mobile-topbar-header,
    html[data-mg] ytm-mobile-topbar-renderer,
    html[data-mg] .mobile-topbar-header-content,
    html[data-mg] ytm-home-logo,
    html[data-mg] ytm-search-header,
    html[data-mg] .search-header {
      background: var(--m3-bar) !important;
      border: 0 !important;
      box-shadow: none !important;
      color: var(--m3-text) !important;
    }
    html[data-mg]:not([data-reno-results]):not([data-ytm-suggest]) ytm-mobile-topbar-renderer button:has(svg, c3-icon) {
      border-radius: var(--reno-icon-r) !important;
      transition: scale calc(.35s * var(--reno-anim)) var(--spring), background .18s;
    }
    html[data-mg] :is(header, ytm-mobile-topbar-renderer) button:active {
      scale: .9;
      background: var(--m3-indicator) !important;
    }
    html[data-mg][data-reno-results] #reno-brand-badge,
    html[data-mg][data-ytm-suggest] #reno-brand-badge,
    html[data-mg][data-reno-settings-page] #reno-brand-badge {
      display: none !important;
    }
    html[data-mg][data-reno-results] button[aria-label*="голос" i],
    html[data-mg][data-reno-results] button[aria-label*="voice" i],
    html[data-mg][data-reno-results] ytm-voice-search-button-renderer {
      display: none !important;
    }
    html[data-mg] ytm-searchbox input,
    html[data-mg] .search-header input {
      background: var(--m3-card) !important;
      color: var(--m3-text) !important;
      border-radius: 999px !important;
      border: 0 !important;
    }

    #reno-brand-badge {
      display: inline-flex; align-items: center; gap: 4px;
      margin-left: 6px; padding: 4px 9px;
      border-radius: 999px; border: 0; cursor: pointer;
      background: var(--m3-primary-cont); color: var(--m3-on-primary-cont);
      font: 700 10px/1 var(--reno-font); letter-spacing: .5px;
      text-transform: uppercase; flex: none;
      transition: scale calc(.35s * var(--reno-anim)) var(--spring);
      -webkit-tap-highlight-color: transparent;
    }
    #reno-brand-badge:active { scale: .9; }
    #reno-brand-badge svg { width: 12px; height: 12px; fill: currentColor !important; }

    /* ===== Парящая нижняя панель навигации ===== */
    html[data-mg] ytm-pivot-bar-renderer {
      background: var(--m3-nav) !important;
      border: 0 !important;
      box-shadow: 0 -2px 12px rgba(0,0,0,.22) !important;
    }
    html[data-mg][data-reno-floatnav] ytm-pivot-bar-renderer {
      left: 12px !important;
      right: 12px !important;
      bottom: max(10px, env(safe-area-inset-bottom, 10px)) !important;
      width: auto !important;
      border-radius: 999px !important;
      padding: 0 6px !important;
      height: 56px !important;
      box-shadow: 0 8px 26px rgba(0,0,0,.42), 0 0 0 1px color-mix(in srgb, var(--m3-outline) 18%, transparent) !important;
    }
    html[data-mg][data-reno-floatnav] body { padding-bottom: 76px !important; }
    html[data-mg] ytm-pivot-bar-item-renderer,
    html[data-mg] .reno-pivot-dl {
      border-radius: 999px !important;
      margin: 5px 3px !important;
      background: transparent !important;
      position: relative; z-index: 1;
      transition: background .2s, scale calc(.35s * var(--reno-anim)) var(--spring);
      color: var(--m3-text2) !important;
    }
    html[data-mg] ytm-pivot-bar-item-renderer:active,
    html[data-mg] .reno-pivot-dl:active { scale: .92; }
    html[data-mg] .reno-pivot-dl {
      flex: 1 1 0%;
      display: flex !important; flex-direction: column;
      align-items: center; justify-content: center; gap: 2px;
      border: 0; cursor: pointer; padding: 2px;
      font: 500 11px/1.1 var(--reno-font);
      -webkit-tap-highlight-color: transparent;
    }
    html[data-mg] .reno-pivot-dl svg { width: 20px; height: 20px; fill: currentColor !important; }
    html[data-mg] .reno-pivot-dl.active { color: var(--m3-on-indicator) !important; }
    html[data-mg] .pivot-bar-item-title { color: var(--m3-text2) !important; font-weight: 500 !important; }
    html[data-mg] ytm-pivot-bar-item-renderer svg { fill: var(--m3-text2) !important; color: var(--m3-text2) !important; }
    html[data-mg] ytm-pivot-bar-item-renderer:has([aria-selected="true"]) svg,
    html[data-mg] ytm-pivot-bar-item-renderer:has([aria-selected="true"]) .pivot-bar-item-title,
    html[data-mg] ytm-pivot-bar-item-renderer.active svg {
      color: var(--m3-on-indicator) !important;
      fill: var(--m3-on-indicator) !important;
    }
    #ytm-pill {
      position: absolute; left: 0; top: 0; z-index: 0; pointer-events: none;
      border-radius: 999px; background: var(--m3-indicator);
      transition: translate calc(.48s * var(--reno-anim)) var(--spring), width calc(.36s * var(--reno-anim)) var(--emph);
    }

    /* ===== Форма аватарок ===== */
    html[data-mg] ytm-profile-icon img,
    html[data-mg] .channel-thumbnail-icon img,
    html[data-mg] yt-avatar-shape,
    html[data-mg] yt-avatar-shape img,
    html[data-mg] .yt-spec-avatar-shape,
    html[data-mg] .yt-spec-avatar-shape img {
      border-radius: var(--reno-avatar-r) !important;
    }

    /* ===== Стили карточек видео ===== */
    html[data-mg] :is(ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer, yt-lockup-view-model) {
      display: block;
      margin: 8px 10px !important;
      border-radius: var(--mg-radius) !important;
      overflow: hidden;
      padding-bottom: 4px;
      transition: scale calc(.4s * var(--reno-anim)) var(--spring);
    }
    html[data-mg][data-reno-card="elevated"] :is(ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer, yt-lockup-view-model) {
      background: var(--m3-card-low) !important;
      border: 1px solid color-mix(in srgb, var(--m3-outline) 14%, transparent) !important;
      box-shadow: 0 2px 10px rgba(0,0,0,.24);
    }
    html[data-mg][data-reno-card="outlined"] :is(ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer, yt-lockup-view-model) {
      background: var(--m3-bg) !important;
      border: 1.5px solid color-mix(in srgb, var(--m3-outline) 42%, transparent) !important;
      box-shadow: none !important;
    }
    html[data-mg][data-reno-card="filled"] :is(ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer, yt-lockup-view-model) {
      background: var(--m3-card) !important;
      border: 0 !important;
      box-shadow: none !important;
    }
    html[data-mg][data-reno-card="flat"] :is(ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer, yt-lockup-view-model) {
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
      margin: 4px 6px !important;
    }
    html[data-mg][data-reno-compact] :is(ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer) {
      margin: 5px 8px !important;
      padding-bottom: 2px;
    }
    html[data-mg] :is(ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer):active {
      scale: .975; transition-duration: .1s;
    }
    html[data-mg] :is(ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer, yt-lockup-view-model) :is(a[class*="thumbnail"], [class*="thumbnail-container"], [class*="thumbnail-cover"], [class*="thumbnail"] img, ytm-thumbnail-cover, .cbox, yt-thumbnail-view-model, picture, img.video-thumbnail-img) {
      border-radius: var(--mg-radius) !important;
      overflow: hidden;
    }
    html[data-mg] :is(ytm-thumbnail-overlay-time-status-renderer, .badge-shape-wiz, [class*="badge-shape"]) {
      border-radius: 999px !important;
      padding: 2px 7px !important;
      background: color-mix(in srgb, var(--m3-bar) 88%, transparent) !important;
      color: var(--m3-text) !important;
      font-weight: 600 !important;
    }
    html[data-mg] :is(ytm-item-section-renderer, ytm-rich-item-renderer, ytm-shelf-renderer) {
      background: transparent !important;
      border: 0 !important;
    }

    /* ===== Чипы и кнопки ===== */
    html[data-mg] :is(ytm-feed-filter-chip-bar-renderer, ytm-chip-cloud-renderer, chip-bar-view-model, ytm-related-chip-cloud-renderer) {
      background: var(--m3-bg) !important;
    }
    html[data-mg] :is(ytm-chip-cloud-chip-renderer, chip-view-model, yt-chip-cloud-chip-renderer) :is(.chip-container, button, .ytChipShapeInactive, [class*="ChipShape"]),
    html[data-mg] [class*="ChipShape"],
    html[data-mg] .chip-container {
      background: var(--m3-card) !important;
      color: var(--m3-text) !important;
      border-radius: 12px !important;
      border: 1px solid color-mix(in srgb, var(--m3-outline) 16%, transparent) !important;
      box-shadow: none !important;
      transition: scale calc(.35s * var(--reno-anim)) var(--spring), background .2s;
    }
    html[data-mg] ytm-chip-cloud-chip-renderer.iron-selected .chip-container,
    html[data-mg] [class*="ChipShapeActive"],
    html[data-mg] [class*="ChipShape"][aria-selected="true"],
    html[data-mg] [class*="ChipShape"][aria-pressed="true"] {
      background: var(--m3-primary) !important;
      color: var(--m3-on-primary) !important;
      border-color: transparent !important;
    }
    html[data-mg] .yt-spec-button-shape-next {
      border-radius: 999px !important;
      transition: scale calc(.35s * var(--reno-anim)) var(--spring);
    }
    html[data-mg] .yt-spec-button-shape-next--icon-button {
      border-radius: var(--reno-icon-r) !important;
    }
    html[data-mg] .yt-spec-button-shape-next--tonal {
      background: var(--m3-card) !important;
      color: var(--m3-text) !important;
    }
    html[data-mg] .yt-spec-button-shape-next--filled,
    html[data-mg] .yt-spec-button-shape-next--call-to-action.yt-spec-button-shape-next--filled {
      background: var(--m3-primary) !important;
      color: var(--m3-on-primary) !important;
    }
    html[data-mg] :is(.media-item-menu, ytm-menu, ytm-menu-renderer) button {
      background: transparent !important;
      border-radius: var(--reno-icon-r) !important;
      color: var(--m3-text2) !important;
    }

    /* ===== Комментарии, описание и ВСЕ всплывающие меню (три точки, фильтры, шторки) ===== */
    html[data-mg] ytm-comments-entry-point-header-renderer,
    html[data-mg] ytm-comment-thread-renderer,
    html[data-mg] ytm-expandable-video-description-body-renderer,
    html[data-mg] ytm-structured-description-content-renderer,
    html[data-mg] ytm-playlist-panel-renderer {
      background: var(--m3-card-low) !important;
      border-radius: calc(var(--mg-radius) + 2px) !important;
      margin: 8px 10px;
      border: 1px solid color-mix(in srgb, var(--m3-outline) 14%, transparent);
    }
    @keyframes ytm-sheet { from { translate: 0 45%; scale: .96; opacity: 0; } }
    html[data-mg] [data-reno-sheet="1"],
    html[data-mg] ytm-bottom-sheet-renderer,
    html[data-mg] ytm-menu-popup-renderer,
    html[data-mg] .bottom-sheet-renderer,
    html[data-mg] bottom-sheet-layout,
    html[data-mg] yt-contextual-sheet-layout,
    html[data-mg] yt-sheet-view-model,
    html[data-mg] ytm-engagement-panel,
    html[data-mg] ytm-comments-sheet-renderer,
    html[data-mg] .bottom-sheet-media-menu-item-list,
    html[data-mg] tp-yt-paper-listbox {
      background: var(--m3-sheet) !important;
      color: var(--m3-text) !important;
      border-radius: 28px 28px 0 0 !important;
      border: 0 !important;
      box-shadow: 0 -6px 28px rgba(0,0,0,.48) !important;
      animation: ytm-sheet calc(.42s * var(--reno-anim)) var(--spring) backwards;
      transform-origin: bottom center;
    }
    html[data-mg] :is(ytm-bottom-sheet-renderer, bottom-sheet-layout, yt-contextual-sheet-layout, [data-reno-sheet="1"])::before {
      content: '';
      display: block;
      width: 36px; height: 4px;
      margin: 10px auto 6px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--m3-outline) 55%, transparent);
    }
    html[data-mg] :is([data-reno-sheet="1"], ytm-bottom-sheet-renderer, bottom-sheet-layout, yt-contextual-sheet-layout, yt-sheet-view-model, ytm-menu-popup-renderer) :is(ytm-menu-service-item-renderer, ytm-menu-navigation-item-renderer, yt-list-item-view-model, ytm-menu-item, .menu-item-button, button) {
      border-radius: 999px !important;
      background-color: transparent !important;
      color: var(--m3-text) !important;
      transition: background .16s, scale calc(.3s * var(--reno-anim)) var(--spring);
    }
    html[data-mg] :is([data-reno-sheet="1"], ytm-bottom-sheet-renderer, bottom-sheet-layout, yt-contextual-sheet-layout, yt-sheet-view-model, ytm-menu-popup-renderer) :is(ytm-menu-service-item-renderer, ytm-menu-navigation-item-renderer, yt-list-item-view-model, ytm-menu-item, .menu-item-button):active {
      background: var(--m3-indicator) !important;
      color: var(--m3-on-indicator) !important;
      scale: .97;
    }
    html[data-mg] :is([data-reno-sheet="1"], ytm-bottom-sheet-renderer, bottom-sheet-layout, yt-contextual-sheet-layout, yt-sheet-view-model) svg {
      color: var(--m3-primary) !important;
      fill: var(--m3-primary) !important;
    }
    html[data-mg] .bottom-sheet-overlay,
    html[data-mg] .dialog-container,
    html[data-mg] tp-yt-iron-overlay-backdrop,
    html[data-mg] .scrim { background: var(--m3-scrim) !important; }

    /* ===== Чистые подсказки поиска (#search) ===== */
    html[data-mg][data-ytm-suggest] body,
    html[data-mg][data-ytm-suggest] ytm-app { background: var(--m3-bg) !important; }
    html[data-mg][data-ytm-suggest] body :is(ul, li, a, span, [class*="sb"]):not(svg *):not(ytm-searchbox *):not(header *) {
      color: var(--m3-text) !important;
      background-color: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
    }
    html[data-mg][data-ytm-suggest] body [data-ytm-row] {
      display: flex !important; align-items: center; gap: 8px; list-style: none;
      margin: 4px 10px !important; padding: 4px 8px 4px 16px !important;
      min-height: 42px; border-radius: 14px !important;
      background-color: var(--m3-card-low) !important;
    }
    html[data-mg][data-ytm-suggest] body [data-ytm-row] > :not([data-ytm-del]) { flex: 1; min-width: 0; }
    html[data-mg][data-ytm-suggest] body [data-ytm-del] {
      flex: none !important; padding: 5px 10px !important; border-radius: 999px !important;
      background-color: transparent !important; color: var(--m3-primary) !important;
      font: 500 12px/1 var(--reno-font) !important;
    }

    /* ===== Кнопки Reno в шторке трёх точек ===== */
    .reno-sheet-actions { display: flex; gap: 8px; padding: 8px 14px 6px; }
    .reno-sheet-btn {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 14px; border-radius: 999px !important; border: 0;
      font: 500 14px/1.1 var(--reno-font); cursor: pointer;
      transition: scale calc(.32s * var(--reno-anim)) var(--spring);
    }
    .reno-sheet-btn:active { scale: .94; }
    .reno-sheet-btn.primary { background: var(--m3-primary-cont) !important; color: var(--m3-on-primary-cont) !important; }
    .reno-sheet-btn.tonal { background: var(--m3-card) !important; color: var(--m3-text) !important; }
    .reno-sheet-btn svg { width: 19px; height: 19px; fill: currentColor !important; color: currentColor !important; flex: none; }

    /* ===== Анимация открытия видео ===== */
    @keyframes reno-watch-player-in {
      from { opacity: 0; transform: translateY(20px) scale(.93); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes reno-watch-meta-in {
      from { opacity: 0; transform: translateY(24px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    html[data-mg] #player-container-id.reno-enter {
      animation: reno-watch-player-in calc(.48s * var(--reno-anim)) var(--spring) backwards;
    }
    html[data-mg] ytm-slim-video-metadata-section-renderer.reno-enter,
    html[data-mg] ytm-single-column-watch-next-results-renderer.reno-enter {
      animation: reno-watch-meta-in calc(.44s * var(--reno-anim)) var(--emph) calc(.07s * var(--reno-anim)) backwards;
    }

    /* ===== Окно плеера ===== */
    html[data-mg] #player-container-id {
      border-radius: var(--mg-radius) !important;
      overflow: hidden;
      margin: 6px 8px 0 !important;
      width: auto !important;
      transition: box-shadow .75s linear;
    }
    #player-container-id:fullscreen {
      border-radius: 0 !important; margin: 0 !important; box-shadow: none !important;
    }
    html[data-mg][data-ytm-player] #player-control-overlay,
    html[data-mg][data-ytm-player] ytm-custom-control,
    html[data-mg][data-ytm-player] .player-controls-content,
    html[data-mg][data-ytm-player] .player-controls-top,
    html[data-mg][data-ytm-player] .player-controls-middle,
    html[data-mg][data-ytm-player] .player-controls-bottom,
    html[data-mg][data-ytm-player] .ytp-chrome-top,
    html[data-mg][data-ytm-player] .ytp-chrome-bottom {
      opacity: 0 !important; visibility: hidden !important; pointer-events: none !important;
    }

    html[data-reno-noanim] *, html[data-reno-noanim] *::before, html[data-reno-noanim] *::after {
      animation: none !important; transition: none !important;
    }
  `;

  // ======================================================
  // ---------- Стили Shadow DOM (Settings, Downloads, Player Pro, Master Toggle) ----------
  // ======================================================
  const UI_CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; font-family: var(--reno-font, Roboto, Arial, sans-serif); }
    :host(#reno-settings-entry), :host(#reno-dl-entry), :host(#reno-mod-toggle-entry) { display: block; width: 100%; }

    /* Карточка Reno Settings в официальных настройках YouTube */
    .reno-entry {
      display: flex; align-items: center; gap: 14px;
      width: calc(100% - 24px); margin: 12px 12px 6px; padding: 14px 18px;
      border: 0; border-radius: 24px; cursor: pointer; text-align: left;
      background: var(--m3-primary-cont, #4f378b); color: var(--m3-on-primary-cont, #eaddff);
      font-size: 15px; font-weight: 500;
      transition: scale .38s var(--spring, ease), opacity .25s, filter .25s;
    }
    .reno-entry:active { scale: .97; }
    .reno-entry.disabled {
      opacity: .48;
      background: #2b2930;
      color: #cac4d0;
      cursor: not-allowed;
      filter: grayscale(.8);
    }
    .reno-entry.disabled:active { scale: 1; }
    .reno-entry .sub { display: block; font-size: 12px; opacity: .82; margin-top: 2px; font-weight: 400; }
    .reno-entry .txt { flex: 1; }

    /* Главный тумблер «Мод» в самом низу настроек */
    .mod-master {
      display: flex; align-items: center; gap: 14px;
      width: calc(100% - 24px); margin: 14px 12px 18px; padding: 14px 18px;
      border-radius: 24px;
      background: var(--m3-card, #272727); color: var(--m3-text, #f1f1f1);
      border: 1px solid color-mix(in srgb, var(--m3-outline, #888) 25%, transparent);
      font-size: 15px; font-weight: 500;
    }
    .mod-master .txt { flex: 1; }
    .mod-master .sub { display: block; font-size: 12px; color: var(--m3-text2, #aaa); margin-top: 2px; font-weight: 400; }

    .profile-entry {
      display: flex; align-items: center; gap: 22px;
      width: 100%; min-height: 48px; padding: 10px 16px;
      border: 0; background: transparent; cursor: pointer; text-align: left;
      color: var(--m3-text, #e6e0e9); font-size: 15px;
    }
    .profile-entry span { flex: 1; }

    /* ===== Модальные окна ===== */
    .modal {
      position: fixed; inset: 0; z-index: 2147483645;
      display: none; flex-direction: column;
      background: var(--m3-bg, #141218); color: var(--m3-text, #e6e0e9);
      font-size: 14px; line-height: 1.4;
      padding-top: env(safe-area-inset-top, 0px);
    }
    .modal.open { display: flex; animation: rise .4s var(--spring, ease) backwards; }
    @keyframes rise { from { translate: 0 28px; scale: .96; opacity: 0; } }

    .m-bar {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px 8px 16px; background: var(--m3-bar, #1d1b20);
    }
    .m-title { flex: 1; font-size: 20px; font-weight: 500; display: flex; align-items: center; gap: 8px; }
    .m-badge {
      padding: 2px 9px; border-radius: 999px; font-size: 11px; font-weight: 600;
      background: var(--m3-primary-cont, #4f378b); color: var(--m3-on-primary-cont, #eaddff);
    }
    .icon-btn {
      width: 38px; height: 38px; padding: 0; border: 0; border-radius: var(--reno-icon-r, 50%);
      display: flex; align-items: center; justify-content: center; flex: none;
      background: transparent; color: var(--m3-text2, #cac4d0); cursor: pointer;
      transition: scale .32s var(--spring, ease), background .2s;
    }
    .icon-btn.tonal { background: var(--m3-indicator, #4a4458); color: var(--m3-on-indicator, #e8def8); }
    .icon-btn:active { scale: .9; }

    .tabs {
      display: flex; gap: 6px; padding: 6px 12px 10px;
      background: var(--m3-bar, #1d1b20); overflow-x: auto; scrollbar-width: none;
    }
    .tabs::-webkit-scrollbar { display: none; }
    .tab {
      flex: none; padding: 8px 15px; border: 0; border-radius: 999px; cursor: pointer;
      background: var(--m3-card, #2b2930); color: var(--m3-text2, #cac4d0);
      font-size: 13px; font-weight: 500;
      transition: background .2s, color .2s, scale .32s var(--spring, ease);
    }
    .tab:active { scale: .94; }
    .tab.active { background: var(--m3-primary, #d0bcff); color: var(--m3-on-primary, #381e72); }

    .m-body {
      flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch;
      padding: 10px 12px 32px; display: flex; flex-direction: column; gap: 10px;
    }
    .card {
      padding: 16px; border-radius: 24px; background: var(--m3-card, #2b2930);
      box-shadow: 0 2px 10px rgba(0,0,0,.22);
    }
    .card-title {
      font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .7px;
      color: var(--m3-primary, #d0bcff); margin-bottom: 12px;
    }
    .row { margin-bottom: 14px; }
    .row:last-child { margin-bottom: 0; }
    .label { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; font-size: 14px; }
    .val { color: var(--m3-primary, #d0bcff); font-weight: 600; font-variant-numeric: tabular-nums; }
    .hint { margin-top: 4px; font-size: 12px; color: var(--m3-text2, #cac4d0); }

    .swatches { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 12px; }
    .swatch {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 11px; border-radius: 999px; border: 2px solid transparent; cursor: pointer;
      background: var(--m3-card-low, #1d1b20); color: var(--m3-text, #e6e0e9);
      font-size: 12px; font-weight: 500;
      transition: scale .32s var(--spring, ease), border-color .2s;
    }
    .swatch:active { scale: .92; }
    .swatch.sel { border-color: var(--m3-primary, #d0bcff); background: var(--m3-indicator, #4a4458); }
    .dot { width: 13px; height: 13px; border-radius: 50%; flex: none; }

    .seg-grid { display: flex; flex-wrap: wrap; gap: 7px; }
    .seg-btn {
      padding: 8px 12px; border-radius: 12px; border: 1.5px solid transparent; cursor: pointer;
      background: var(--m3-card-low, #1d1b20); color: var(--m3-text2, #cac4d0);
      font-size: 12px; font-weight: 500;
      transition: scale .32s var(--spring, ease), background .2s, border-color .2s;
    }
    .seg-btn:active { scale: .93; }
    .seg-btn.sel {
      background: var(--m3-primary-cont, #4f378b);
      color: var(--m3-on-primary-cont, #eaddff);
      border-color: var(--m3-primary, #d0bcff);
    }

    input[type=range] {
      -webkit-appearance: none; appearance: none;
      width: 100%; height: 26px; margin: 0; background: transparent; outline: none; --p: 0%;
    }
    input[type=range]::-webkit-slider-runnable-track {
      height: 7px; border-radius: 99px;
      background: linear-gradient(to right, var(--m3-primary, #d0bcff) var(--p), var(--m3-divider, #36343b) var(--p));
    }
    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none; appearance: none;
      width: 20px; height: 20px; margin-top: -6.5px;
      border-radius: 50%; border: 2px solid var(--m3-bg, #141218); background: var(--m3-primary, #d0bcff);
    }
    input[type=range]::-moz-range-track { height: 7px; border-radius: 99px; background: var(--m3-divider, #36343b); }
    input[type=range]::-moz-range-progress { height: 7px; border-radius: 99px; background: var(--m3-primary, #d0bcff); }
    input[type=range]::-moz-range-thumb { width: 20px; height: 20px; border: 2px solid var(--m3-bg, #141218); border-radius: 50%; background: var(--m3-primary, #d0bcff); }

    input[type=text], select {
      width: 100%; padding: 10px 14px; border-radius: 14px;
      border: 1px solid var(--m3-outline, #938f99);
      background: var(--m3-card-low, #1d1b20); color: var(--m3-text, #e6e0e9);
      font-size: 14px; outline: none;
    }
    input[type=text]:focus, select:focus { border-color: var(--m3-primary, #d0bcff); }
    select option { color: #000; }

    .switch-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .switch-txt { flex: 1; font-size: 14px; }
    .switch-sub { display: block; font-size: 12px; color: var(--m3-text2, #cac4d0); margin-top: 2px; }
    .switch { position: relative; width: 48px; height: 28px; flex: none; }
    .switch input { opacity: 0; position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; z-index: 2; cursor: pointer; }
    .track {
      position: absolute; inset: 0; border-radius: 999px;
      background: var(--m3-divider, #36343b); border: 2px solid var(--m3-outline, #938f99);
      transition: background .2s, border-color .2s;
    }
    .track::after {
      content: ''; position: absolute; top: 50%; left: 5px;
      width: 14px; height: 14px; border-radius: 50%;
      background: var(--m3-outline, #938f99); transform: translateY(-50%);
      transition: left .2s, width .2s, height .2s, background .2s;
    }
    .switch input:checked + .track { background: var(--m3-primary, #d0bcff); border-color: var(--m3-primary, #d0bcff); }
    .switch input:checked + .track::after { left: 21px; width: 20px; height: 20px; background: var(--m3-on-primary, #381e72); }

    .btn-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .pill-btn {
      flex: 1; min-width: 110px; padding: 11px 14px; border: 0; border-radius: 999px; cursor: pointer;
      background: var(--m3-indicator, #4a4458); color: var(--m3-on-indicator, #e8def8);
      font-size: 13px; font-weight: 500; transition: scale .32s var(--spring, ease);
    }
    .pill-btn:active { scale: .94; }
    .pill-btn.danger { background: #601410; color: #f9dedc; }

    .chips-wrap { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 8px; }
    .blk-chip {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 5px 8px 5px 12px; border-radius: 999px;
      background: var(--m3-card-low, #1d1b20); color: var(--m3-text, #e6e0e9); font-size: 12px;
    }
    .blk-chip button {
      width: 20px; height: 20px; border: 0; border-radius: 50%; cursor: pointer;
      background: var(--m3-divider, #36343b); color: var(--m3-text, #e6e0e9);
      display: flex; align-items: center; justify-content: center; padding: 0;
    }

    /* ===== Карточки «Скачанные» ===== */
    .dl-search { padding: 6px 12px 4px; background: var(--m3-bar, #1d1b20); }
    .dl-card {
      display: flex; align-items: center; gap: 10px; padding: 9px;
      border-radius: 20px; background: var(--m3-card, #2b2930); box-shadow: 0 2px 8px rgba(0,0,0,.22);
    }
    .dl-thumb { width: 104px; height: 60px; border-radius: 12px; object-fit: cover; flex: none; background: var(--m3-card-low); cursor: pointer; }
    .dl-info { flex: 1; min-width: 0; cursor: pointer; }
    .dl-name { font-size: 13px; font-weight: 500; line-height: 1.28; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .dl-author { margin-top: 3px; font-size: 12px; color: var(--m3-text2, #cac4d0); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .dl-acts { display: flex; flex-direction: column; gap: 4px; flex: none; }
    .dl-empty { margin: auto; padding: 28px; text-align: center; color: var(--m3-text2, #cac4d0); font-size: 14px; }
    .dl-empty .ico {
      width: 64px; height: 64px; margin: 0 auto 12px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      background: var(--m3-indicator, #4a4458); color: var(--m3-on-indicator, #e8def8);
    }

    /* ===== Тост Material 3 ===== */
    .toast {
      position: fixed; left: 50%; bottom: 80px; z-index: 2147483647;
      transform: translateX(-50%) translateY(20px);
      display: inline-flex; align-items: center; gap: 8px;
      padding: 10px 16px; border-radius: 999px;
      background: var(--m3-primary-cont, #4f378b); color: var(--m3-on-primary-cont, #eaddff);
      font-size: 13px; font-weight: 500;
      box-shadow: 0 6px 20px rgba(0,0,0,.42);
      opacity: 0; pointer-events: none; white-space: nowrap; max-width: 90vw;
      transition: opacity .22s, transform .38s var(--spring, ease);
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

    /* ===== Reno Player Pro ===== */
    :host(#reno-mod-player) { position: absolute; inset: 0; z-index: 1000; display: block; }
    .pl {
      position: absolute; inset: 0; overflow: hidden;
      touch-action: pan-y; user-select: none; -webkit-user-select: none;
      color: #fff; font-size: 13px; font-weight: 500;
    }
    .dimmer { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; z-index: 1; }
    .scrim {
      position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity .22s; z-index: 2;
      background: linear-gradient(rgba(0,0,0,.68), transparent 36%, transparent 50%, rgba(0,0,0,.82));
    }
    .pl.show .scrim { opacity: 1; }

    .pl button {
      position: relative; border: 0; cursor: pointer; flex: none;
      display: flex; align-items: center; justify-content: center;
      width: 38px; height: 38px; padding: 0; border-radius: var(--reno-icon-r, 50%);
      background: transparent; color: #fff; font: inherit; pointer-events: auto;
      transition: scale .38s var(--spring, ease), background .2s, border-radius .3s;
    }
    .pl button:active { scale: .86; background: rgba(255,255,255,.22); }
    .pl button.main {
      width: 64px; height: 56px; border-radius: 20px;
      background: var(--m3-primary, #d0bcff); color: var(--m3-on-primary, #381e72);
      box-shadow: 0 4px 16px rgba(0,0,0,.35);
    }
    .pl button.main:active { border-radius: 28px; background: var(--m3-primary, #d0bcff); }
    .pl button.skip { width: 46px; height: 46px; background: rgba(0,0,0,.42); }
    .pl button.skip svg { width: 26px; height: 26px; }
    .pl button.fwd svg { transform: scaleX(-1); }
    .pl button .n { position: absolute; left: 50%; top: 50%; translate: -50% -42%; font-size: 10px; font-weight: 700; pointer-events: none; }
    .pl button.chip {
      width: auto; min-width: 44px; height: 28px; padding: 0 11px; border-radius: 999px;
      background: rgba(255,255,255,.2); font-size: 12px; font-weight: 600;
    }
    .pl button.chip.on { background: var(--m3-primary, #d0bcff); color: var(--m3-on-primary, #381e72); }

    .top, .mid, .bot {
      position: absolute; display: flex; opacity: 0; visibility: hidden; translate: 0 6px; z-index: 3;
      transition: opacity .2s, translate .42s var(--spring, ease), visibility .2s;
    }
    .pl.show .top, .pl.show .mid, .pl.show .bot { opacity: 1; visibility: visible; translate: 0 0; }
    .top { top: 4px; left: 10px; right: 6px; align-items: center; gap: 2px; pointer-events: none; }
    .title { flex: 1; min-width: 0; padding: 0 6px; font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mid { top: 50%; left: 0; right: 0; margin-top: -28px; justify-content: center; align-items: center; gap: 24px; pointer-events: none; }
    .bot { left: 12px; right: 8px; bottom: 2px; flex-direction: column; }
    .bot .row2 { display: flex; align-items: center; gap: 4px; margin: -4px 0 4px; }
    .time { margin-right: auto; font-variant-numeric: tabular-nums; white-space: nowrap; font-size: 12px; }

    .pl input.seek[type=range] { height: 26px; --p: 0%; --b: 0%; pointer-events: auto; }
    .pl input.seek[type=range]::-webkit-slider-runnable-track {
      height: 5px; border-radius: 99px;
      background: linear-gradient(to right, var(--m3-primary, #d0bcff) var(--p), rgba(255,255,255,.55) var(--p) var(--b), rgba(255,255,255,.28) var(--b));
    }
    .pl input.seek[type=range]::-webkit-slider-thumb { width: 15px; height: 15px; margin-top: -5px; border: 0; background: var(--m3-primary, #d0bcff); }
    .pl input.seek[type=range]::-moz-range-track { height: 5px; background: rgba(255,255,255,.28); }
    .pl input.seek[type=range]::-moz-range-progress { height: 5px; background: var(--m3-primary, #d0bcff); }
    .pl input.seek[type=range]::-moz-range-thumb { width: 15px; height: 15px; border: 0; background: var(--m3-primary, #d0bcff); }

    .flash {
      position: absolute; top: 0; bottom: 0; width: 34%; opacity: 0; pointer-events: none; z-index: 4;
      display: flex; align-items: center; justify-content: center;
      background: rgba(255,255,255,.22); font-size: 15px; font-weight: 700;
    }
    .flash.l { left: 0; border-radius: 0 999px 999px 0; }
    .flash.r { right: 0; border-radius: 999px 0 0 999px; }

    .hud {
      position: absolute; top: 14px; left: 50%; translate: -50% 0; z-index: 5;
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 999px;
      background: var(--m3-primary-cont, #4f378b); color: var(--m3-on-primary-cont, #eaddff);
      font-size: 13px; font-weight: 600; opacity: 0; pointer-events: none; transition: opacity .18s;
    }
    .hud.show { opacity: 1; }

    .backdrop { position: absolute; inset: 0; z-index: 7; display: none; background: var(--m3-scrim, rgba(0,0,0,.5)); }
    .pl.sheetopen .backdrop { display: block; }
    .sheet {
      position: fixed; left: 0; right: 0; bottom: 0; z-index: 8;
      display: none; flex-direction: column; max-height: 76vh;
      padding: 10px 0 max(14px, env(safe-area-inset-bottom, 0px));
      background: var(--m3-sheet, #26242b); color: var(--m3-text, #e6e0e9);
      border-radius: 28px 28px 0 0; overflow: hidden;
    }
    .sheet.abs { position: absolute; inset: 0; max-height: none; border-radius: 20px; }
    .pl.sheetopen .sheet { display: flex; animation: rise .44s var(--spring, ease) backwards; }
    .sh-head { display: flex; align-items: center; gap: 4px; padding: 0 10px 6px 18px; font-size: 17px; font-weight: 500; }
    .sh-title { flex: 1; }
    .sheet .sh-head button { color: var(--m3-text2, #cac4d0); }
    .sh-body { overflow-y: auto; padding: 0 12px; -webkit-overflow-scrolling: touch; }
    .pl button.sh-row {
      width: 100%; height: auto; min-height: 48px; padding: 8px 16px; gap: 14px;
      justify-content: flex-start; border-radius: 999px;
      color: var(--m3-text, #e6e0e9); font-size: 14px; font-weight: 500; text-align: left;
    }
    .pl button.sh-row:active { background: rgba(127,127,127,.2); }
    .pl button.sh-row.sel { background: var(--m3-indicator, #4a4458); color: var(--m3-on-indicator, #e8def8); }
    .sh-row .lbl { flex: 1; }
    .sh-row .val { margin-left: auto; font-weight: 400; color: var(--m3-text2, #cac4d0); font-size: 13px; }
  `;

  // ---------- Подключение / отключение стилей страницы ----------
  let pageSheet = null;
  let fallbackStyle = null;
  function ensureStyles() {
    if (!settings.modEnabled) {
      if (pageSheet && document.adoptedStyleSheets.includes(pageSheet)) {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== pageSheet);
      }
      if (fallbackStyle && fallbackStyle.isConnected) fallbackStyle.remove();
      return;
    }
    try {
      if (!pageSheet) { pageSheet = new CSSStyleSheet(); pageSheet.replaceSync(PAGE_CSS); }
      if (!document.adoptedStyleSheets.includes(pageSheet)) {
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, pageSheet];
      }
    } catch (e) {
      if (!fallbackStyle || !fallbackStyle.isConnected) {
        fallbackStyle = document.createElement('style');
        fallbackStyle.id = 'reno-ytm-style';
        fallbackStyle.textContent = PAGE_CSS;
        (document.head || document.documentElement).appendChild(fallbackStyle);
      }
    }
  }

  // ---------- Палитра и переменные (с полным выключением при modEnabled = false) ----------
  function setVar(name, value) {
    const st = document.documentElement.style;
    if (st.getPropertyValue(name) !== value) st.setProperty(name, value);
  }

  function palette(dark, hue, amoled) {
    const c = (s, l) => `hsl(${hue} ${s}% ${l}%)`;
    if (dark) {
      return {
        '--m3-bg': amoled ? '#000000' : c(10, 8),
        '--m3-bar': amoled ? '#050507' : c(10, 11),
        '--m3-nav': amoled ? '#0e0d12' : c(12, 14),
        '--m3-card': amoled ? '#15141a' : c(12, 18),
        '--m3-card-low': amoled ? '#0b0a0e' : c(10, 13),
        '--m3-sheet': amoled ? '#121117' : c(12, 16),
        '--m3-text': c(16, 92), '--m3-text2': c(10, 76), '--m3-outline': c(8, 55),
        '--m3-divider': amoled ? '#1f1e26' : c(10, 24),
        '--m3-primary': c(95, 84), '--m3-on-primary': c(62, 22),
        '--m3-primary-cont': c(46, 32), '--m3-on-primary-cont': c(98, 92),
        '--m3-indicator': c(26, 28), '--m3-on-indicator': c(65, 91), '--m3-scrim': 'rgba(0,0,0,.55)',
      };
    }
    return {
      '--m3-bg': c(100, 98), '--m3-bar': c(100, 98), '--m3-nav': c(35, 95),
      '--m3-card': c(35, 93), '--m3-card-low': c(40, 96), '--m3-sheet': c(35, 95),
      '--m3-text': c(15, 12), '--m3-text2': c(10, 32), '--m3-outline': c(8, 48),
      '--m3-divider': c(20, 82), '--m3-primary': c(44, 44), '--m3-on-primary': '#ffffff',
      '--m3-primary-cont': c(95, 91), '--m3-on-primary-cont': c(95, 16),
      '--m3-indicator': c(60, 90), '--m3-on-indicator': c(45, 15), '--m3-scrim': 'rgba(0,0,0,.32)',
    };
  }

  function setThemeColor() {
    if (!settings.modEnabled) return;
    const val = document.documentElement.style.getPropertyValue('--m3-bar').trim();
    if (!val) return;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; (document.head || document.documentElement).appendChild(meta); }
    if (meta.content !== val) meta.content = val;
  }

  let palKey = '';
  function applyVars() {
    const root = document.documentElement;
    if (!settings.modEnabled) {
      ['data-mg', 'data-ytm-noshorts', 'data-ytm-nopromo', 'data-reno-floatnav', 'data-reno-compact',
       'data-reno-customfont', 'data-reno-scaled', 'data-reno-noanim', 'data-reno-card',
       'data-reno-results', 'data-reno-settings-page', 'data-ytm-player', 'data-ytm-suggest'].forEach((a) => root.removeAttribute(a));
      palKey = '';
      document.getElementById('reno-brand-badge')?.remove();
      document.getElementById('ytm-pill')?.remove();
      document.querySelectorAll('.reno-pivot-dl, .reno-sheet-actions').forEach((el) => el.remove());
      document.querySelectorAll('[data-ytm-hide]').forEach((el) => el.removeAttribute('data-ytm-hide'));
      const box = document.querySelector('#player-container-id');
      if (box) box.style.boxShadow = '';
      if (player) player.style.display = 'none';
      if (ui.dlEntry?.isConnected) ui.dlEntry.remove();
      closeDownloads();
      closeRenoModal();
      updateSettingsEntryState();
      return;
    }

    if (!root.hasAttribute('data-mg')) root.setAttribute('data-mg', 'dark');
    setVar('--mg-radius', settings.radius + 'px');

    const fontObj = FONTS.find((f) => f.id === settings.font) || FONTS[0];
    ensureWebFont(fontObj.id);
    setVar('--reno-font', fontObj.stack);
    root.toggleAttribute('data-reno-customfont', fontObj.id !== 'system');

    const scaleNum = Number(settings.fontScale) || 100;
    root.toggleAttribute('data-reno-scaled', scaleNum !== 100);
    if (scaleNum !== 100) setVar('--reno-scale', (10 * (scaleNum / 100)).toFixed(2) + 'px');

    const iconObj = ICON_SHAPES.find((s) => s.id === settings.iconShape) || ICON_SHAPES[0];
    setVar('--reno-icon-r', iconObj.radius);

    const avObj = AVATAR_SHAPES.find((s) => s.id === settings.avatarShape) || AVATAR_SHAPES[0];
    setVar('--reno-avatar-r', avObj.radius);

    const animObj = ANIM_SPEEDS.find((a) => a.id === settings.animSpeed) || ANIM_SPEEDS[1];
    setVar('--reno-anim', String(animObj.mult));
    root.toggleAttribute('data-reno-noanim', animObj.mult === 0);

    root.setAttribute('data-reno-card', settings.cardStyle || 'elevated');
    root.toggleAttribute('data-reno-results', location.pathname === '/results');
    root.toggleAttribute('data-reno-settings-page', location.pathname.startsWith('/select'));

    const hue = Math.max(0, Math.min(360, Number(settings.accent) || 0));
    const key = root.getAttribute('data-mg') + '|' + hue + '|' + (settings.amoled ? 1 : 0);
    if (key !== palKey || !root.style.getPropertyValue('--m3-bg')) {
      palKey = key;
      const pal = palette(root.getAttribute('data-mg') === 'dark', hue, settings.amoled);
      for (const k in pal) setVar(k, pal[k]);
    }
    root.toggleAttribute('data-ytm-noshorts', !!settings.hideShorts);
    root.toggleAttribute('data-ytm-nopromo', !!settings.hidePromo);
    root.toggleAttribute('data-reno-floatnav', !!settings.floatingNav);
    root.toggleAttribute('data-reno-compact', !!settings.compactCards);
    setThemeColor();
    updateSettingsEntryState();
  }

  function detectTheme() {
    if (!settings.modEnabled) return;
    const root = document.documentElement;
    const ytDark = root.hasAttribute('dark') || document.body?.classList.contains('dark-theme');
    const sysDark = matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = ytDark || sysDark ? 'dark' : 'light';
    if (root.getAttribute('data-mg') !== theme) root.setAttribute('data-mg', theme);
    applyVars();
  }

  // ---------- Анимация открытия видео ----------
  let lastWatchId = '';
  function triggerWatchEntrance() {
    if (!settings.modEnabled || location.pathname !== '/watch') { lastWatchId = ''; return; }
    const vid = videoIdFrom(location.pathname + location.search);
    if (!vid || vid === lastWatchId) return;
    lastWatchId = vid;
    const targets = [
      document.querySelector('#player-container-id'),
      document.querySelector('ytm-slim-video-metadata-section-renderer'),
      document.querySelector('ytm-single-column-watch-next-results-renderer'),
    ];
    targets.forEach((el) => {
      if (!el) return;
      el.classList.remove('reno-enter');
      void el.offsetWidth;
      el.classList.add('reno-enter');
    });
  }

  // ======================================================
  // ---------- Фильтрация ленты, Shorts и ЧС каналов ----------
  // ======================================================
  const CARD_SEL = [
    'ytm-media-item', 'ytm-video-with-context-renderer', 'ytm-compact-video-renderer',
    'ytm-rich-item-renderer', 'ytm-playlist-video-renderer', 'yt-lockup-view-model',
    'ytm-shorts-lockup-view-model-v2', 'ytm-shorts-lockup-view-model', 'ytm-reel-item-renderer',
  ].join(',');
  const TITLE_SEL = '.media-item-headline, .compact-media-item-headline, .yt-lockup-metadata-view-model-wiz__title, .video-title, h3';
  const CHANNEL_SEL = '.media-item-byline, .compact-media-item-byline, .ytm-badge-and-byline-item-byline, .yt-content-metadata-view-model-wiz__metadata-text, ytm-channel-name';

  let stopList = [];
  let ver = 1;
  function parseStopWords() {
    stopList = String(settings.stopWords || '').split(',').map((w) => w.trim().toLocaleLowerCase()).filter(Boolean);
  }
  parseStopWords();

  function setHidden(el, hide) {
    if (el && el.hasAttribute('data-ytm-hide') !== hide) el.toggleAttribute('data-ytm-hide', hide);
  }
  function isShortCard(card) {
    if (/^ytm-(reel-item|shorts-lockup)/i.test(card.localName)) return true;
    return !!card.querySelector('a[href*="/shorts/"]');
  }
  function checkCard(card) {
    if (!settings.modEnabled) { setHidden(card, false); return; }
    if (card.__renoV === ver) return;
    if (settings.hideShorts && isShortCard(card)) { setHidden(card, true); card.__renoV = ver; return; }
    const blk = (settings.blockedChannels || []).map((c) => c.toLocaleLowerCase());
    if (!stopList.length && !blk.length) { setHidden(card, false); card.__renoV = ver; return; }
    let titleTxt = '', chanTxt = '';
    card.querySelectorAll(TITLE_SEL).forEach((n) => { titleTxt += ' ' + n.textContent; });
    card.querySelectorAll(CHANNEL_SEL).forEach((n) => { chanTxt += ' ' + n.textContent; });
    const full = (titleTxt + ' ' + chanTxt).trim().toLocaleLowerCase() || (card.textContent || '').toLocaleLowerCase();
    const chanLow = chanTxt.toLocaleLowerCase();
    setHidden(card, stopList.some((w) => full.includes(w)) || blk.some((c) => c && (chanLow.includes(c) || full.includes(c))));
    card.__renoV = ver;
  }
  function checkShelves() {
    if (!settings.modEnabled) return;
    document.querySelectorAll('ytm-reel-shelf-renderer, ytm-shorts-shelf-renderer, grid-shelf-view-model').forEach((shelf) => {
      const isShortsShelf = shelf.localName !== 'grid-shelf-view-model' ||
        !!shelf.querySelector('a[href*="/shorts/"], ytm-shorts-lockup-view-model-v2') ||
        /\bshorts\b/i.test(shelf.querySelector('h2, .shelf-header')?.textContent || '');
      if (!isShortsShelf) return;
      const target = shelf.closest('ytm-rich-section-renderer') || shelf;
      setHidden(target, !!settings.hideShorts);
    });
  }
  function checkPivot() {
    if (!settings.modEnabled) return;
    document.querySelectorAll('ytm-pivot-bar-item-renderer').forEach((item) => {
      const title = (item.querySelector('.pivot-bar-item-title')?.textContent || item.textContent || '').trim().toLocaleLowerCase();
      if (title === 'shorts' || item.querySelector('a[href^="/shorts"]')) setHidden(item, !!settings.hideShorts);
    });
  }
  function runFilter() {
    if (!settings.modEnabled) return;
    document.querySelectorAll(CARD_SEL).forEach(checkCard);
    checkShelves();
    checkPivot();
  }
  let filterTimer = 0;
  function scheduleFilter(delay = 60) {
    if (!settings.modEnabled || filterTimer) return;
    filterTimer = setTimeout(() => { filterTimer = 0; try { runFilter(); } catch (e) {} }, delay);
  }
  function onFilterChanged() { parseStopWords(); ver++; applyVars(); scheduleFilter(0); }

  // ======================================================
  // ---------- Поиск бокового меню Компаса и обычных шторок ----------
  // ======================================================
  const DRAWER_KEYWORDS_RE = /^(игротека|playables|youtube labs|youtube детям|youtube kids|творческая студия youtube)$/i;

  function markDrawersAndSheets() {
    if (!settings.modEnabled) return;
    const scope = document.body;
    if (scope) {
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const txt = walker.currentNode.textContent.trim();
        if (!DRAWER_KEYWORDS_RE.test(txt)) continue;
        let cur = walker.currentNode.parentElement;
        let best = null;
        while (cur && cur !== document.body && cur !== document.documentElement) {
          const cs = getComputedStyle(cur);
          const r = cur.getBoundingClientRect();
          if (r.width > 160 && r.width < window.innerWidth * 0.92 && r.height > window.innerHeight * 0.55 && r.left <= 12) {
            if (cs.position === 'fixed' || cs.position === 'absolute' || cs.overflowY === 'auto' || cs.overflowY === 'scroll') {
              best = cur;
            }
          }
          cur = cur.parentElement;
        }
        if (best && !best.hasAttribute('data-reno-drawer')) best.setAttribute('data-reno-drawer', '1');
        break;
      }
    }

    document.querySelectorAll('c3-overlay > *, [role="dialog"], tp-yt-iron-dropdown').forEach((el) => {
      if (el.id === HOST_ID || el.hasAttribute('data-reno-drawer') || el.hasAttribute('data-reno-sheet')) return;
      const r = el.getBoundingClientRect();
      if (r.width > window.innerWidth * 0.7 && r.height > 80 && r.height < window.innerHeight * 0.88 && Math.abs(r.bottom - window.innerHeight) < 30) {
        el.setAttribute('data-reno-sheet', '1');
      }
    });
  }

  // ======================================================
  // ---------- Скачивание + ЧС каналов ----------
  // ======================================================
  const SHEET_SEL = 'ytm-bottom-sheet-renderer, ytm-menu-popup-renderer, yt-contextual-sheet-layout, bottom-sheet-layout, [data-reno-sheet="1"]';
  const SHEET_ITEM_SEL = 'ytm-menu-service-item-renderer, ytm-menu-navigation-item-renderer, yt-list-item-view-model, ytm-menu-item';
  const EXCLUDE_SEL = 'ytm-comment-thread-renderer, ytm-comment-renderer, ytm-comments-entry-point-header-renderer, ytm-comments-sheet-renderer';
  const MENU_LABEL_RE = /(more actions|action menu|меню действий|другие действия)/i;
  const MORE_LABEL_RE = /^(ещё|еще|more)$/i;

  function videoIdFrom(str) {
    const m = String(str || '').match(/(?:[?&]v=|\/shorts\/)([\w-]{11})/);
    return m ? m[1] : '';
  }
  function finishEntry(id, isShort, title, author) {
    return {
      id, short: isShort,
      title: (title || '').replace(/\s+/g, ' ').trim() || 'Без названия',
      author: (author || '').replace(/\s+/g, ' ').trim(),
      thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      url: isShort ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
      ts: Date.now(),
    };
  }
  function extractFromCard(card) {
    const a = card.querySelector('a[href*="/watch"], a[href*="/shorts/"]') || card.querySelector('a[href]');
    const href = a ? a.getAttribute('href') : '';
    const id = videoIdFrom(href);
    if (!id) return null;
    const isShort = /\/shorts\//.test(href) || isShortCard(card);
    const title = card.querySelector(TITLE_SEL)?.textContent || a?.getAttribute('title') || a?.getAttribute('aria-label') || card.querySelector('img')?.alt || '';
    const cNode = card.querySelector('ytm-channel-name') || card.querySelector(CHANNEL_SEL);
    const author = cNode ? cNode.textContent.split('•')[0] : '';
    return finishEntry(id, isShort, title, author);
  }
  function extractFromPlayer() {
    const id = videoIdFrom(location.pathname + location.search);
    if (!id) return null;
    const isShort = location.pathname.startsWith('/shorts/');
    const title = document.querySelector('ytm-slim-video-metadata-section-renderer .slim-video-information-title, ytm-slim-video-metadata-section-renderer h2')?.textContent ||
      document.querySelector('meta[property="og:title"]')?.content || document.title.replace(/\s*-\s*YouTube$/i, '');
    const author = document.querySelector('ytm-slim-owner-renderer .slim-owner-channel-name, ytm-slim-owner-renderer ytm-channel-name')?.textContent || '';
    return finishEntry(id, isShort, title, author);
  }
  function isMenuBtn(el) {
    if (el.closest(EXCLUDE_SEL)) return false;
    if (el.closest('ytm-menu, ytm-menu-renderer, .media-item-menu')) return true;
    const label = (el.getAttribute('aria-label') || '').trim();
    return MENU_LABEL_RE.test(label) || MORE_LABEL_RE.test(label);
  }
  function rememberFrom(btn) {
    const card = btn.closest(CARD_SEL);
    let entry = card ? extractFromCard(card) : null;
    if (!entry && !card) entry = extractFromPlayer();
    pending = entry ? Object.assign(entry, { ts: Date.now() }) : null;
  }
  function downloaderUrl(url) {
    const u = encodeURIComponent(url);
    if (settings.downloader === '9xbuddy') return 'https://9xbuddy.in/process?url=' + u;
    if (settings.downloader === 'cobalt') return 'https://cobalt.tools/#' + u;
    return 'https://en.savefrom.net/#url=' + u;
  }
  function triggerDownload(entry) {
    if (!entry) return;
    const target = downloaderUrl(entry.url);
    const w = window.open(target, '_blank');
    if (!w && typeof GM_openInTab === 'function') { try { GM_openInTab(target, { active: true }); } catch (e) {} }
    downloads = [entry].concat(downloads.filter((d) => d.id !== entry.id));
    saveDownloads();
    renderDownloads();
    toast('Добавлено в Скачанные', 'download');
  }
  function closeNativeSheet() {
    document.querySelectorAll('.bottom-sheet-overlay, .scrim, tp-yt-iron-overlay-backdrop')
      .forEach((n) => { try { n.click(); } catch (e) {} });
    const ev = { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true };
    document.dispatchEvent(new KeyboardEvent('keydown', ev));
  }
  function injectSheetActions() {
    if (!settings.modEnabled) return;
    const fresh = pending && Date.now() - pending.ts < 8000;
    if (!fresh) { document.querySelectorAll('.reno-sheet-actions').forEach((n) => n.remove()); return; }
    document.querySelectorAll(SHEET_SEL).forEach((sheet) => {
      if (sheet.querySelector('.reno-sheet-actions')) return;
      const first = sheet.querySelector(SHEET_ITEM_SEL);
      if (!first || !first.parentElement) return;
      const wrap = h('div', { class: 'reno-sheet-actions' });
      const dlBtn = h('button', { type: 'button', class: 'reno-sheet-btn primary' }, svgIcon('download', 19), h('span', { text: 'Скачать' }));
      dlBtn.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        const p = pending; pending = null; closeNativeSheet(); triggerDownload(p);
      });
      wrap.append(dlBtn);
      if (pending.author) {
        const blkBtn = h('button', { type: 'button', class: 'reno-sheet-btn tonal' }, svgIcon('block', 19), h('span', { text: 'Скрыть канал' }));
        blkBtn.addEventListener('click', (e) => {
          e.preventDefault(); e.stopPropagation();
          const ch = pending?.author; pending = null; closeNativeSheet();
          if (ch && !settings.blockedChannels.includes(ch)) {
            settings.blockedChannels.push(ch);
            saveSettings(); onFilterChanged(); renderBlockedChannels();
            toast(`Канал скрыт: ${ch}`, 'block');
          }
        });
        wrap.append(blkBtn);
      }
      first.parentElement.insertBefore(wrap, first);
    });
  }

  document.addEventListener('click', (e) => {
    if (!settings.modEnabled) return;
    const t = e.target;
    if (!(t instanceof Element)) return;
    setTimeout(movePill, 50);
    if (dlOpen && t.closest('ytm-pivot-bar-item-renderer')) closeDownloads();
    if (t.closest(SHEET_SEL) || t.closest('.reno-sheet-actions')) return;
    for (const n of e.composedPath()) {
      if (!(n instanceof Element)) continue;
      if (n.matches('button, a, [role="button"]') && isMenuBtn(n)) { rememberFrom(n); return; }
    }
  }, true);

  // ======================================================
  // ---------- Навигация и значок Reno ----------
  // ======================================================
  function ensurePivotDownloadsBtn() {
    const bar = document.querySelector('ytm-pivot-bar-renderer');
    if (!bar) return;
    let btn = bar.querySelector('.reno-pivot-dl');
    if (!settings.modEnabled || !settings.navDownloadsTab) { btn?.remove(); return; }
    if (!btn) {
      btn = h('button', { type: 'button', class: 'reno-pivot-dl', 'aria-label': 'Скачанные' },
        svgIcon('download', 20), h('span', { text: 'Скачанные' }));
      btn.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (dlOpen) closeDownloads(); else openDownloads();
      });
      bar.append(btn);
    }
    btn.classList.toggle('active', dlOpen);
  }

  function ensureHeaderBadge() {
    const existing = document.getElementById('reno-brand-badge');
    if (!settings.modEnabled || !settings.headerRenoBtn || location.pathname === '/results' || location.pathname.startsWith('/select') || /^#sea/i.test(location.hash)) {
      existing?.remove();
      return;
    }
    const logo = document.querySelector('ytm-home-logo, header .mobile-topbar-header-endpoint');
    if (!logo || existing) return;
    const badge = h('button', { id: 'reno-brand-badge', type: 'button', 'aria-label': 'Reno Settings' },
      svgIcon('spark', 12), h('span', { text: 'Reno' }));
    badge.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openRenoModal(); });
    logo.after(badge);
  }

  function movePill() {
    const bar = document.querySelector('ytm-pivot-bar-renderer');
    if (!bar) return;
    if (!settings.modEnabled) { document.getElementById('ytm-pill')?.remove(); bar.removeAttribute('data-ytm-pill'); return; }
    const dlBtn = bar.querySelector('.reno-pivot-dl');
    let active = dlOpen && dlBtn ? dlBtn : null;
    if (!active) {
      const items = [...bar.querySelectorAll('ytm-pivot-bar-item-renderer')];
      active = items.find((i) => i.classList.contains('active') ||
        i.getAttribute('aria-selected') === 'true' ||
        i.querySelector('.pivot-bar-item-tab.active, [aria-selected="true"]'));
    }
    let pill = document.getElementById('ytm-pill');
    if (!active) { pill?.remove(); bar.removeAttribute('data-ytm-pill'); return; }
    if (!pill || pill.parentElement !== bar) {
      pill?.remove();
      pill = h('div', { id: 'ytm-pill' });
      if (getComputedStyle(bar).position === 'static') bar.style.position = 'relative';
      bar.prepend(pill);
    }
    bar.setAttribute('data-ytm-pill', '');
    const a = active.getBoundingClientRect();
    const b = bar.getBoundingClientRect();
    if (!a.width) return;
    pill.style.width = a.width + 'px';
    pill.style.height = a.height + 'px';
    pill.style.translate = (a.left - b.left) + 'px ' + (a.top - b.top) + 'px';
  }

  // ======================================================
  // ---------- Автопропуск рекламы, SponsorBlock, Audio Boost ----------
  // ======================================================
  let sbCache = {}, sbLastSkipped = '';
  function fetchSponsorSegments(vid) {
    if (!settings.modEnabled || !settings.sponsorBlock || !vid || sbCache[vid] !== undefined) return;
    sbCache[vid] = [];
    const url = `https://sponsor.ajay.app/api/skipSegments?videoID=${encodeURIComponent(vid)}&categories=["sponsor","selfpromo","intro","outro","interaction"]`;
    const handle = (txt) => { try { const arr = JSON.parse(txt); if (Array.isArray(arr)) sbCache[vid] = arr; } catch (e) {} };
    if (typeof GM_xmlhttpRequest === 'function') {
      try { GM_xmlhttpRequest({ method: 'GET', url, onload: (r) => { if (r.status === 200) handle(r.responseText); } }); return; } catch (e) {}
    }
    fetch(url).then((r) => (r.ok ? r.text() : '')).then(handle).catch(() => {});
  }

  function handleAdsAndSponsors() {
    if (!settings.modEnabled || location.pathname !== '/watch') return;
    const box = document.querySelector('#player-container-id');
    const v = box?.querySelector('video');
    if (!v) return;
    if (settings.autoSkipAds && box.querySelector('.ad-showing, .ad-interrupting')) {
      const skipBtn = box.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern');
      if (skipBtn) skipBtn.click();
      try { v.muted = true; if (isFinite(v.duration) && v.duration > 0) v.currentTime = v.duration - 0.1; } catch (e) {}
      return;
    }
    if (settings.sponsorBlock && !v.paused) {
      const vid = videoIdFrom(location.pathname + location.search);
      if (!vid) return;
      fetchSponsorSegments(vid);
      const segs = sbCache[vid];
      if (!segs || !segs.length) return;
      const t = v.currentTime;
      for (const s of segs) {
        const [start, end] = s.segment || [];
        if (t >= start && t < end - 0.5) {
          const key = vid + ':' + start;
          if (sbLastSkipped !== key) {
            sbLastSkipped = key;
            v.currentTime = end;
            const labels = { sponsor: 'интеграция', selfpromo: 'самореклама', intro: 'интро', outro: 'концовка', interaction: 'призыв' };
            toast('Пропущено: ' + (labels[s.category] || 'сегмент'), 'spark');
          }
          break;
        }
      }
    }
  }

  let audioCtx = null, gainNode = null, hookedVideo = null;
  function applyAudioBoost(v) {
    if (!v) return;
    const level = settings.modEnabled ? Math.max(100, Math.min(200, Number(settings.audioBoost) || 100)) : 100;
    if (level === 100 && !gainNode) return;
    try {
      if (hookedVideo !== v) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        const src = audioCtx.createMediaElementSource(v);
        gainNode = audioCtx.createGain();
        src.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        hookedVideo = v;
      }
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      if (gainNode) gainNode.gain.value = level / 100;
    } catch (e) {}
  }

  // ======================================================
  // ---------- Интерфейс Reno Settings, Скачанные и Главный тумблер «Мод» ----------
  // ======================================================
  let dlFilterText = '';
  function renderDownloads() {
    if (!ui.dlList) return;
    ui.dlList.replaceChildren();
    ui.dlCount.textContent = String(downloads.length);
    const q = dlFilterText.trim().toLocaleLowerCase();
    const list = q ? downloads.filter((d) => (d.title + ' ' + d.author).toLocaleLowerCase().includes(q)) : downloads;
    if (!list.length) {
      ui.dlList.append(h('div', { class: 'dl-empty' }, h('div', { class: 'ico' }, svgIcon('done', 30)), h('div', { text: q ? 'Ничего не найдено' : 'Список скачанного пока пуст' })));
      return;
    }
    list.forEach((d) => {
      const openVideo = () => { closeDownloads(); location.href = d.url; };
      const thumb = h('img', { class: 'dl-thumb', src: d.thumb || '', alt: '' });
      thumb.addEventListener('click', openVideo);
      const info = h('div', { class: 'dl-info' }, h('div', { class: 'dl-name', text: d.title }), d.author ? h('div', { class: 'dl-author', text: d.author }) : null);
      info.addEventListener('click', openVideo);
      const reDl = h('button', { class: 'icon-btn tonal', type: 'button', 'aria-label': 'Скачать снова' }, svgIcon('download', 18));
      reDl.addEventListener('click', () => triggerDownload(d));
      const del = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Удалить' }, svgIcon('del', 18));
      del.addEventListener('click', () => { downloads = downloads.filter((x) => x.id !== d.id); saveDownloads(); renderDownloads(); });
      ui.dlList.append(h('div', { class: 'dl-card' }, thumb, info, h('div', { class: 'dl-acts' }, reDl, del)));
    });
  }

  function openDownloads() {
    if (!settings.modEnabled || !ui.dlModal) return;
    downloads = loadDownloads(); renderDownloads();
    dlOpen = true; ui.dlModal.classList.add('open');
    ensurePivotDownloadsBtn(); movePill();
  }
  function closeDownloads() {
    dlOpen = false; ui.dlModal?.classList.remove('open');
    ensurePivotDownloadsBtn(); movePill();
  }
  function openRenoModal() {
    if (!settings.modEnabled) return;
    renderBlockedChannels();
    ui.renoModal?.classList.add('open');
  }
  function closeRenoModal() { ui.renoModal?.classList.remove('open'); }

  function updateSettingsEntryState() {
    if (!ui.entryBtn) return;
    const on = !!settings.modEnabled;
    ui.entryBtn.classList.toggle('disabled', !on);
    ui.entryBtn.setAttribute('aria-disabled', String(!on));
    ui.entryIconWrap.replaceChildren(svgIcon(on ? 'spark' : 'lock', 22));
    ui.entrySub.textContent = on
      ? 'Шрифт, иконки, плеер, фильтры и оформление M3'
      : 'Мод выключен — включите тумблер «Мод» внизу настроек';
    if (ui.modMasterInput) ui.modMasterInput.checked = on;
    if (ui.modMasterSub) ui.modMasterSub.textContent = on ? 'Все функции Reno Mod активны' : 'Все функции мода отключены';
  }

  function renderBlockedChannels() {
    if (!ui.blkWrap) return;
    ui.blkWrap.replaceChildren();
    if (!settings.blockedChannels.length) {
      ui.blkWrap.append(h('div', { class: 'hint', text: 'Нет скрытых каналов. Нажми «⋮» на любом видео → «Скрыть канал».' }));
      return;
    }
    settings.blockedChannels.forEach((ch) => {
      const x = h('button', { type: 'button', 'aria-label': 'Убрать' }, svgIcon('close', 13));
      x.addEventListener('click', () => {
        settings.blockedChannels = settings.blockedChannels.filter((c) => c !== ch);
        saveSettings(); onFilterChanged(); renderBlockedChannels();
      });
      ui.blkWrap.append(h('span', { class: 'blk-chip' }, h('span', { text: ch }), x));
    });
  }

  function sliderRow(label, key, min, max, step, unit) {
    return h('div', { class: 'row' },
      h('div', { class: 'label' }, h('span', { text: label }), h('span', { class: 'val', 'data-val': key, 'data-unit': unit || '' })),
      h('input', { type: 'range', 'data-key': key, min: String(min), max: String(max), step: String(step || 1) })
    );
  }
  function switchRow(label, key, sub) {
    return h('div', { class: 'row switch-row' },
      h('div', { class: 'switch-txt' }, h('span', { text: label }), sub ? h('span', { class: 'switch-sub', text: sub }) : null),
      h('label', { class: 'switch' }, h('input', { type: 'checkbox', 'data-key': key }), h('span', { class: 'track' }))
    );
  }
  function segRow(label, key, options, onChange) {
    const grid = h('div', { class: 'seg-grid', 'data-seg': key });
    options.forEach((o) => {
      const b = h('button', { type: 'button', class: 'seg-btn', 'data-val': o.id, text: o.label });
      b.addEventListener('click', () => {
        settings[key] = o.id;
        saveSettings();
        grid.querySelectorAll('.seg-btn').forEach((x) => x.classList.toggle('sel', x.dataset.val === o.id));
        onChange?.();
      });
      grid.append(b);
    });
    return h('div', { class: 'row' }, h('div', { class: 'label' }, h('span', { text: label })), grid);
  }

  function makeShadow(el) {
    const root = el.attachShadow({ mode: 'open' });
    try { const sheet = new CSSStyleSheet(); sheet.replaceSync(UI_CSS); root.adoptedStyleSheets = [sheet]; }
    catch (e) { root.append(h('style', { text: UI_CSS })); }
    return root;
  }

  function buildHost() {
    const host = h('div', { id: HOST_ID });
    const root = makeShadow(host);

    // 1. Окно «Скачанные»
    const dlClose = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Закрыть' }, svgIcon('close', 22));
    dlClose.addEventListener('click', closeDownloads);
    const dlCount = h('span', { class: 'm-badge', text: '0' });
    const dlSearchInput = h('input', { type: 'text', placeholder: 'Поиск по скачанным...' });
    dlSearchInput.addEventListener('input', () => { dlFilterText = dlSearchInput.value; renderDownloads(); });
    const dlList = h('div', { class: 'm-body' });
    const dlModal = h('div', { class: 'modal', role: 'dialog', 'aria-label': 'Скачанные' },
      h('div', { class: 'm-bar' }, h('div', { class: 'm-title' }, svgIcon('download', 22), h('span', { text: 'Скачанные' }), dlCount), dlClose),
      h('div', { class: 'dl-search' }, dlSearchInput), dlList
    );

    // 2. Окно «Reno Settings»
    const renoClose = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Закрыть' }, svgIcon('close', 22));
    renoClose.addEventListener('click', closeRenoModal);

    const swatches = h('div', { class: 'swatches' });
    PRESETS.forEach((p) => {
      const sw = h('button', { type: 'button', class: 'swatch', 'data-hue': String(p.hue) },
        h('span', { class: 'dot', style: `background:${p.hex}` }), h('span', { text: p.label }));
      sw.addEventListener('click', () => {
        settings.accent = p.hue;
        const rng = root.querySelector('input[data-key="accent"]');
        if (rng) { rng.value = String(p.hue); refreshControl(rng, 'accent'); }
        updateSwatches(); applyVars(); saveSettings();
      });
      swatches.append(sw);
    });
    function updateSwatches() {
      swatches.querySelectorAll('.swatch').forEach((s) => s.classList.toggle('sel', Number(s.dataset.hue) === Number(settings.accent)));
    }

    const tabDesign = h('div', { class: 'tab-pane' },
      h('div', { class: 'card' },
        h('div', { class: 'card-title', text: 'Палитра Material You' }),
        swatches,
        sliderRow('Свой оттенок (Hue)', 'accent', 0, 360, 1, '°'),
        switchRow('AMOLED Чёрный', 'amoled', 'Глубокий чёрный фон для экономии батареи')
      ),
      h('div', { class: 'card' },
        h('div', { class: 'card-title', text: 'Шрифт и типографика' }),
        segRow('Шрифт интерфейса', 'font', FONTS, applyVars),
        sliderRow('Масштаб текста', 'fontScale', 85, 115, 5, '%')
      ),
      h('div', { class: 'card' },
        h('div', { class: 'card-title', text: 'Формы и геометрия' }),
        segRow('Форма кнопок и иконок', 'iconShape', ICON_SHAPES, applyVars),
        segRow('Форма аватарок каналов', 'avatarShape', AVATAR_SHAPES, applyVars),
        segRow('Стиль карточек видео', 'cardStyle', CARD_STYLES, applyVars),
        segRow('Скорость анимаций', 'animSpeed', ANIM_SPEEDS, applyVars),
        sliderRow('Скругление карточек', 'radius', 4, 32, 2, ' px'),
        switchRow('Парящая нижняя панель', 'floatingNav', 'Стильный компактный M3-док'),
        switchRow('Компактные карточки', 'compactCards', 'Меньше отступов — больше видео'),
        switchRow('Подсветка вокруг плеера', 'ambient', 'Динамический эмбилайт в цвет кадра'),
        switchRow('Кнопка Reno в шапке', 'headerRenoBtn', 'Быстрый доступ рядом с логотипом (выкл по умолчанию)')
      )
    );

    const tabPlayer = h('div', { class: 'tab-pane', style: 'display:none' },
      h('div', { class: 'card' },
        h('div', { class: 'card-title', text: 'Reno Player Pro' }),
        switchRow('Плеер Material 3', 'player', 'Кастомный оверлей, таймер сна, A-B повтор, скриншоты'),
        switchRow('Жесты яркости и громкости', 'gestures', 'Свайп вверх/вниз слева (яркость) и справа (громкость)'),
        switchRow('Удержание для 2× скорости', 'hold2x', 'Зажми палец на видео — ускорится до 2×'),
        sliderRow('Шаг двойного тапа', 'seek', 5, 30, 5, ' с'),
        sliderRow('Усиление звука', 'audioBoost', 100, 200, 10, '%')
      ),
      h('div', { class: 'card' },
        h('div', { class: 'card-title', text: 'Умное воспроизведение' }),
        switchRow('Автопропуск рекламы', 'autoSkipAds', 'Мгновенно проматывает и нажимает «Пропустить»'),
        switchRow('SponsorBlock', 'sponsorBlock', 'Автопропуск рекламных интеграций и интро'),
        switchRow('Фоновое воспроизведение', 'bgPlay', 'Звук не ставится на паузу при сворачивании')
      )
    );

    const blkWrap = h('div', { class: 'chips-wrap' });
    ui.blkWrap = blkWrap;
    const tabFilters = h('div', { class: 'tab-pane', style: 'display:none' },
      h('div', { class: 'card' },
        h('div', { class: 'card-title', text: 'Чистота ленты' }),
        switchRow('Скрывать Shorts везде', 'hideShorts', 'Убирает полки Shorts и вкладку Shorts'),
        switchRow('Скрывать промо-блоки', 'hidePromo', 'Убирает рекламные карточки, мерч и баннеры')
      ),
      h('div', { class: 'card' },
        h('div', { class: 'card-title', text: 'Стоп-слова и каналы' }),
        h('div', { class: 'row' },
          h('div', { class: 'label' }, h('span', { text: 'Стоп-слова' })),
          h('input', { type: 'text', 'data-key': 'stopWords', placeholder: 'слово1, слово2, слово3', autocomplete: 'off' }),
          h('div', { class: 'hint', text: 'Через запятую, без учёта регистра' })
        ),
        h('div', { class: 'row' }, h('div', { class: 'label' }, h('span', { text: 'Скрытые каналы' })), blkWrap)
      )
    );

    const dlSelect = h('select', { 'data-key': 'downloader' });
    DOWNLOADERS.forEach((d) => dlSelect.append(h('option', { value: d.id, text: d.label })));
    const resetBtn = h('button', { type: 'button', class: 'pill-btn danger', text: 'Сбросить настройки' });
    resetBtn.addEventListener('click', () => {
      Object.assign(settings, DEFAULTS, { blockedChannels: [] });
      saveSettings(); syncAllControls(); onFilterChanged(); ensurePivotDownloadsBtn(); ensureHeaderBadge(); renderBlockedChannels();
      toast('Настройки сброшены', 'spark');
    });
    const clearDlBtn = h('button', { type: 'button', class: 'pill-btn', text: 'Очистить Скачанные' });
    clearDlBtn.addEventListener('click', () => { downloads = []; saveDownloads(); renderDownloads(); toast('Список очищен', 'del'); });

    const tabSystem = h('div', { class: 'tab-pane', style: 'display:none' },
      h('div', { class: 'card' },
        h('div', { class: 'card-title', text: 'Скачивание' }),
        switchRow('Вкладка «Скачанные» внизу', 'navDownloadsTab', 'Добавляет кнопку прямо в нижнюю панель'),
        h('div', { class: 'row' }, h('div', { class: 'label' }, h('span', { text: 'Сервис загрузки' })), dlSelect)
      ),
      h('div', { class: 'card' }, h('div', { class: 'card-title', text: 'Управление данными' }), h('div', { class: 'btn-row' }, clearDlBtn, resetBtn))
    );

    const panes = [tabDesign, tabPlayer, tabFilters, tabSystem];
    const tabsBar = h('div', { class: 'tabs' });
    ['Дизайн', 'Плеер', 'Фильтры', 'Загрузки'].forEach((name, idx) => {
      const tb = h('button', { type: 'button', class: 'tab' + (idx === 0 ? ' active' : ''), text: name });
      tb.addEventListener('click', () => {
        tabsBar.querySelectorAll('.tab').forEach((b, i) => b.classList.toggle('active', i === idx));
        panes.forEach((p, i) => { p.style.display = i === idx ? '' : 'none'; });
      });
      tabsBar.append(tb);
    });

    const renoModal = h('div', { class: 'modal', role: 'dialog', 'aria-label': 'Reno Settings' },
      h('div', { class: 'm-bar' }, h('div', { class: 'm-title' }, svgIcon('spark', 22), h('span', { text: 'Reno Settings' }), h('span', { class: 'm-badge', text: 'v6' })), renoClose),
      tabsBar, h('div', { class: 'm-body' }, ...panes)
    );

    const toastEl = h('div', { class: 'toast' });
    root.append(dlModal, renoModal, toastEl);

    ui.host = host; ui.dlModal = dlModal; ui.dlList = dlList; ui.dlCount = dlCount;
    ui.renoModal = renoModal; ui.toast = toastEl;

    // 3. Пункт «Reno Settings» вверху официальных настроек
    const entryHost = h('div', { id: 'reno-settings-entry' });
    const eRoot = makeShadow(entryHost);
    const entryIconWrap = h('span', {}, svgIcon('spark', 22));
    const entrySub = h('span', { class: 'sub', text: 'Шрифт, иконки, плеер, фильтры и оформление M3' });
    const entryBtn = h('button', { type: 'button', class: 'reno-entry' },
      entryIconWrap,
      h('div', { class: 'txt' }, h('span', { text: 'Reno Settings' }), entrySub),
      svgIcon('chevR', 20)
    );
    entryBtn.addEventListener('click', () => {
      if (!settings.modEnabled) return;
      openRenoModal();
    });
    eRoot.append(entryBtn);
    ui.settingsEntry = entryHost;
    ui.entryBtn = entryBtn;
    ui.entryIconWrap = entryIconWrap;
    ui.entrySub = entrySub;

    // 4. Главный тумблер «Мод» в самом низу официальных настроек
    const modToggleHost = h('div', { id: 'reno-mod-toggle-entry' });
    const mRoot = makeShadow(modToggleHost);
    const modMasterInput = h('input', { type: 'checkbox' });
    modMasterInput.checked = !!settings.modEnabled;
    const modMasterSub = h('span', { class: 'sub' });
    modMasterInput.addEventListener('change', () => {
      settings.modEnabled = modMasterInput.checked;
      saveSettings();
      ensureStyles();
      applyVars();
      if (settings.modEnabled) {
        detectTheme();
        ensureMounted();
        onFilterChanged();
        toast('Мод включён', 'spark');
      } else {
        applyAudioBoost(document.querySelector('#player-container-id video'));
      }
    });
    const modMasterCard = h('div', { class: 'mod-master' },
      svgIcon('power', 22),
      h('div', { class: 'txt' }, h('span', { text: 'Мод' }), modMasterSub),
      h('label', { class: 'switch' }, modMasterInput, h('span', { class: 'track' }))
    );
    mRoot.append(modMasterCard);
    ui.modToggleEntry = modToggleHost;
    ui.modMasterInput = modMasterInput;
    ui.modMasterSub = modMasterSub;

    // 5. Пункт «Скачанные» в профиле
    const dlEntryHost = h('div', { id: 'reno-dl-entry' });
    const dRoot = makeShadow(dlEntryHost);
    const dlEntryBtn = h('button', { type: 'button', class: 'profile-entry' }, svgIcon('done', 22), h('span', { text: 'Скачанные (Reno)' }));
    dlEntryBtn.addEventListener('click', openDownloads);
    dRoot.append(dlEntryBtn);
    ui.dlEntry = dlEntryHost;

    function refreshControl(el, key) {
      const out = root.querySelector(`[data-val="${key}"]`);
      if (out) out.textContent = settings[key] + (out.dataset.unit || '');
      if (el.type === 'range') {
        const p = ((settings[key] - el.min) / (el.max - el.min)) * 100;
        el.style.setProperty('--p', p + '%');
      }
    }
    function syncAllControls() {
      root.querySelectorAll('[data-key]').forEach((el) => {
        const key = el.dataset.key;
        if (el.type === 'checkbox') el.checked = !!settings[key];
        else el.value = settings[key];
        refreshControl(el, key);
      });
      root.querySelectorAll('[data-seg]').forEach((g) => {
        const key = g.dataset.seg;
        g.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('sel', b.dataset.val === settings[key]));
      });
      updateSwatches();
      updateSettingsEntryState();
    }

    root.querySelectorAll('[data-key]').forEach((el) => {
      const key = el.dataset.key;
      const handler = () => {
        if (el.type === 'checkbox') settings[key] = el.checked;
        else if (el.type === 'range') settings[key] = Number(el.value);
        else settings[key] = el.value;
        refreshControl(el, key);
        if (key === 'accent') updateSwatches();
        if (['radius', 'accent', 'amoled', 'floatingNav', 'compactCards', 'fontScale'].includes(key)) { applyVars(); movePill(); }
        if (['hideShorts', 'hidePromo', 'stopWords'].includes(key)) onFilterChanged();
        if (key === 'navDownloadsTab') { ensurePivotDownloadsBtn(); movePill(); }
        if (key === 'headerRenoBtn') ensureHeaderBadge();
        if (key === 'audioBoost') applyAudioBoost(document.querySelector('#player-container-id video'));
        saveSettings();
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    syncAllControls();
    renderDownloads();
    return host;
  }

  // ---------- Встраивание «Reno Settings» (вверху) и тумблера «Мод» (внизу) в Настройки YouTube ----------
  const ACCOUNT_RE = /^(сменить аккаунт|switch account)$/i;
  const GENERAL_RE = /^(общие|general)$/i;
  function ensureSettingsEntries() {
    const topNode = ui.settingsEntry;
    const botNode = ui.modToggleEntry;
    if (!topNode || !botNode) return;
    if (!location.pathname.startsWith('/select')) {
      topNode.remove();
      botNode.remove();
      return;
    }
    updateSettingsEntryState();
    if (topNode.isConnected && botNode.isConnected && topNode.getClientRects().length) return;

    const scope = document.querySelector('ytm-app') || document.body;
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      if (!ACCOUNT_RE.test(walker.currentNode.textContent.trim())) continue;
      let row = walker.currentNode.parentElement;
      while (row && row.parentElement && row !== scope) {
        const parent = row.parentElement;
        const hasGeneral = [...parent.children].some((c) =>
          c !== row && c !== topNode && c !== botNode && [c, ...c.querySelectorAll('*')].some((x) => GENERAL_RE.test(x.textContent.trim())));
        if (hasGeneral) {
          parent.setAttribute('data-reno-set-list', '1');
          if (row.previousElementSibling !== topNode) parent.insertBefore(topNode, row);
          if (parent.lastElementChild !== botNode) parent.appendChild(botNode);
          return;
        }
        row = parent;
      }
    }
  }

  const MY_VIDEOS_RE = /^(ваши видео|your videos)$/i;
  function ensureDownloadsEntry() {
    const node = ui.dlEntry;
    if (!node) return;
    if (!settings.modEnabled || !location.pathname.startsWith('/feed/')) { node.remove(); return; }
    if (node.isConnected && node.getClientRects().length) return;
    const scope = document.querySelector('ytm-app') || document.body;
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent.trim();
      if (!MY_VIDEOS_RE.test(text)) continue;
      let row = walker.currentNode.parentElement;
      while (row.parentElement && row.parentElement.textContent.trim() === text) row = row.parentElement;
      if (!row.getClientRects().length) continue;
      if (row.nextElementSibling !== node) row.after(node);
      return;
    }
  }

  // ---------- Плавное появление карточек ----------
  const revealer = new IntersectionObserver((list) => {
    if (!settings.modEnabled) return;
    let i = 0;
    list.forEach((en) => {
      if (!en.isIntersecting) return;
      revealer.unobserve(en.target);
      if (settings.animSpeed === 'off') return;
      const mult = (ANIM_SPEEDS.find((a) => a.id === settings.animSpeed) || ANIM_SPEEDS[1]).mult;
      en.target.animate(
        [{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }],
        { duration: 380 * mult, delay: Math.min(i++, 3) * 30 * mult, easing: 'cubic-bezier(.05,.7,.1,1)', fill: 'backwards' }
      );
    });
  }, { rootMargin: '40px' });
  const seenCards = new WeakSet();
  function watchCards() {
    if (!settings.modEnabled) return;
    document.querySelectorAll('ytm-media-item, ytm-video-with-context-renderer, ytm-compact-video-renderer')
      .forEach((c) => { if (!seenCards.has(c)) { seenCards.add(c); revealer.observe(c); } });
  }

  // ======================================================
  // ---------- Reno Player Pro (без сломанного embed мини-плеера) ----------
  // ======================================================
  const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];
  const QLABEL = {
    tiny: '144p', small: '240p', medium: '360p', large: '480p',
    hd720: '720p', hd1080: '1080p', hd1440: '1440p', hd2160: '2160p (4K)',
    hd2880: '2880p (5K)', highres: '4320p (8K)', auto: 'Авто',
  };
  let player = null, rate = 1, brightness = 1, sleepAt = 0, sleepEndOfVideo = false, loopA = null, loopB = null;

  function fmt(t) {
    if (!isFinite(t)) return '0:00';
    t = Math.floor(t);
    const hr = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, sec = String(t % 60).padStart(2, '0');
    return hr ? `${hr}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
  }
  function getMP() {
    const el = document.getElementById('movie_player') || document.querySelector('#player-container-id .html5-video-player');
    if (!el) return null;
    for (const c of [el, el.wrappedJSObject]) {
      try { if (c && typeof c.getAvailableQualityLevels === 'function') return c; } catch (e) {}
    }
    return null;
  }
  function nativeBtn(re) {
    const box = document.querySelector('#player-container-id');
    if (!box) return null;
    return [...box.querySelectorAll('button, [role="button"]')].find((b) =>
      re.test((b.getAttribute('aria-label') || '') + ' ' + (b.className || ''))) || null;
  }

  function buildPlayer() {
    const host = h('div', { id: 'reno-mod-player' });
    const root = makeShadow(host);
    const video = () => host.parentElement?.querySelector('video');

    let hideTimer = 0, hudTimer = 0, dragging = false, page = 'main', dblCount = 0, dblDir = 0, dblReset = 0;

    const dimmer = h('div', { class: 'dimmer' });
    const hud = h('div', { class: 'hud' });
    function showHud(icon, text, sticky) {
      hud.replaceChildren();
      if (icon) hud.append(svgIcon(icon, 16));
      hud.append(h('span', { text }));
      hud.classList.add('show');
      clearTimeout(hudTimer);
      if (!sticky) hudTimer = setTimeout(() => hud.classList.remove('show'), 950);
    }
    function hideHud() { clearTimeout(hudTimer); hud.classList.remove('show'); }

    const ibtn = (icon, label, fn, cls) => {
      const b = h('button', { type: 'button', 'aria-label': label, class: cls || '' });
      b.append(svgIcon(icon, cls === 'main' ? 34 : 21));
      b.addEventListener('click', () => { fn(b); if (pl.classList.contains('show')) show(); });
      return b;
    };
    const skip = (d) => { const v = video(); if (v) v.currentTime = Math.max(0, v.currentTime + d); };
    const togglePlay = () => { const v = video(); if (v) v.paused ? v.play() : v.pause(); setTimeout(sync, 60); };

    function revealNative() {
      host.dataset.native = String(Date.now() + 8000);
      host.style.display = 'none';
      document.documentElement.removeAttribute('data-ytm-player');
      setTimeout(() => ensurePlayer(), 8100);
    }
    function nativeMenu(re) { const b = nativeBtn(re || /(settings|настройки)/i); if (b) { b.click(); return; } revealNative(); }

    function takeScreenshot() {
      const v = video();
      if (!v || !v.videoWidth) { toast('Видео ещё не загружено', 'camera'); return; }
      try {
        const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
        c.getContext('2d').drawImage(v, 0, 0);
        const a = document.createElement('a'); a.href = c.toDataURL('image/png');
        a.download = `reno-frame-${Math.floor(v.currentTime)}s.png`; a.click();
        toast('Скриншот кадра сохранён', 'camera');
      } catch (e) { toast('Браузер защитил кадр', 'camera'); }
    }

    function setQuality(q) {
      const mp = getMP(); if (!mp) return;
      try { mp.setPlaybackQualityRange && mp.setPlaybackQualityRange(q, q); } catch (e) {}
      try { mp.setPlaybackQuality && mp.setPlaybackQuality(q); } catch (e) {}
      const v = video(); try { if (v && mp.seekTo) mp.seekTo(v.currentTime, true); } catch (e) {}
    }
    function trackList(mp) { try { mp.loadModule && mp.loadModule('captions'); const t = mp.getOption('captions', 'tracklist'); return Array.isArray(t) ? t : []; } catch (e) { return []; } }
    function currentTrack(mp) { try { return (mp.getOption('captions', 'track') || {}).languageCode || ''; } catch (e) { return ''; } }
    function captionsEntry() {
      const mp = getMP(), tracks = mp ? trackList(mp) : [];
      if (tracks.length) { go('captions'); openSheet(); return; }
      closeSheet2();
      try { if (mp && typeof mp.toggleSubtitles === 'function') { mp.toggleSubtitles(); return; } } catch (e) {}
      nativeMenu(/(subtitle|caption|субтитр)/i);
    }

    const sheetHead = h('div', { class: 'sh-head' });
    const sheetBody = h('div', { class: 'sh-body' });
    const sheet = h('div', { class: 'sheet' }, sheetHead, sheetBody);
    const backdrop = h('div', { class: 'backdrop' });

    function go(p) { page = p; renderSheet(); }
    function openSheet() {
      pl.classList.remove('show'); pl.classList.add('sheetopen'); sheet.classList.remove('abs');
      requestAnimationFrame(() => {
        const r = sheet.getBoundingClientRect();
        if (!document.fullscreenElement && Math.abs(r.bottom - innerHeight) > 60) sheet.classList.add('abs');
      });
    }
    function closeSheet2() { pl.classList.remove('sheetopen'); page = 'main'; }
    backdrop.addEventListener('click', () => { closeSheet2(); show(); });

    function srow(icon, label, value, fn, sel, chev) {
      const b = h('button', { type: 'button', class: 'sh-row' + (sel ? ' sel' : '') });
      if (icon) b.append(svgIcon(icon, 21));
      b.append(h('span', { class: 'lbl', text: label }));
      if (value) b.append(h('span', { class: 'val', text: value }));
      if (sel) b.append(svgIcon('check', 19));
      else if (chev) b.append(svgIcon('chevR', 19));
      b.addEventListener('click', fn);
      return b;
    }

    function renderSheet() {
      const v = video(), mp = getMP();
      sheetHead.replaceChildren(); sheetBody.replaceChildren();
      const titles = { main: 'Reno Player', quality: 'Качество', speed: 'Скорость', captions: 'Субтитры', sleep: 'Таймер сна' };
      if (page !== 'main') {
        const back = h('button', { type: 'button', 'aria-label': 'Назад' }, svgIcon('back', 21));
        back.addEventListener('click', () => go('main')); sheetHead.append(back);
      }
      sheetHead.append(h('div', { class: 'sh-title', text: titles[page] }));
      const x = h('button', { type: 'button', 'aria-label': 'Закрыть' }, svgIcon('close', 21));
      x.addEventListener('click', () => { closeSheet2(); show(); }); sheetHead.append(x);

      if (page === 'main') {
        let q = ''; try { q = mp ? mp.getPlaybackQuality() : ''; } catch (e) {}
        const sleepTxt = sleepEndOfVideo ? 'До конца' : (sleepAt > Date.now() ? Math.ceil((sleepAt - Date.now()) / 60000) + ' мин' : 'Выкл');
        const abTxt = loopA !== null && loopB !== null ? `${fmt(loopA)}–${fmt(loopB)}` : (loopA !== null ? `A: ${fmt(loopA)}` : 'Выкл');
        sheetBody.append(
          srow('tune', 'Качество', mp ? (QLABEL[q] || 'Авто') : '', () => { if (mp) go('quality'); else { closeSheet2(); nativeMenu(); } }, false, true),
          srow('speed', 'Скорость', (v ? v.playbackRate : 1) + '×', () => go('speed'), false, true),
          srow('cc', 'Субтитры', '', captionsEntry, false, true),
          srow('timer', 'Таймер сна', sleepTxt, () => go('sleep'), false, true),
          srow('ab', 'Повтор отрезка A–B', abTxt, () => {
            if (!v) return;
            if (loopA === null) { loopA = v.currentTime; toast('Точка A: ' + fmt(loopA), 'ab'); }
            else if (loopB === null) { loopB = Math.max(loopA + 1, v.currentTime); v.currentTime = loopA; toast(`Повтор ${fmt(loopA)}–${fmt(loopB)}`, 'ab'); }
            else { loopA = loopB = null; toast('Повтор A–B сброшен', 'ab'); }
            renderSheet();
          }),
          srow('repeat', 'Повтор видео', v && v.loop ? 'Вкл' : 'Выкл', () => { if (v) v.loop = !v.loop; renderSheet(); }),
          srow('camera', 'Скриншот кадра', '', () => { closeSheet2(); takeScreenshot(); }),
          srow('download', 'Скачать видео', '', () => { closeSheet2(); triggerDownload(extractFromPlayer()); })
        );
        if (document.pictureInPictureEnabled) {
          sheetBody.append(srow('pip', 'Картинка в картинке', '', () => {
            closeSheet2();
            if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
            else v?.requestPictureInPicture?.().catch(() => {});
          }));
        }
        sheetBody.append(srow('youtube', 'Родное меню YouTube', '', () => { closeSheet2(); nativeMenu(); }, false, true));
      }
      if (page === 'quality' && mp) {
        let cur = '', levels = []; try { cur = mp.getPlaybackQuality(); levels = mp.getAvailableQualityLevels() || []; } catch (e) {}
        ['auto'].concat(levels.filter((l) => l !== 'auto')).forEach((l) =>
          sheetBody.append(srow(null, QLABEL[l] || l, '', () => { setQuality(l); closeSheet2(); show(); }, l === cur)));
      }
      if (page === 'speed') {
        SPEEDS.forEach((r) => sheetBody.append(srow(null, r === 1 ? 'Обычная' : r + '×', '', () => {
          rate = r; if (v) v.playbackRate = r; closeSheet2(); show();
        }, v && v.playbackRate === r)));
      }
      if (page === 'captions' && mp) {
        const tracks = trackList(mp), cur = currentTrack(mp);
        sheetBody.append(srow(null, 'Выключены', '', () => { try { mp.unloadModule && mp.unloadModule('captions'); } catch (e) {} closeSheet2(); show(); }, !cur));
        tracks.forEach((t) => sheetBody.append(srow(null, t.displayName || t.languageCode || 'Дорожка', '', () => {
          try { mp.loadModule && mp.loadModule('captions'); mp.setOption('captions', 'track', t); } catch (e) {}
          closeSheet2(); show();
        }, !!cur && t.languageCode === cur)));
      }
      if (page === 'sleep') {
        [{ label: 'Выключить', mins: 0 }, { label: '15 минут', mins: 15 }, { label: '30 минут', mins: 30 }, { label: '45 минут', mins: 45 }, { label: '60 минут', mins: 60 }, { label: 'До конца видео', mins: -1 }]
          .forEach((o) => sheetBody.append(srow(null, o.label, '', () => {
            if (o.mins === 0) { sleepAt = 0; sleepEndOfVideo = false; toast('Таймер сна выкл', 'timer'); }
            else if (o.mins === -1) { sleepAt = 0; sleepEndOfVideo = true; toast('Пауза в конце видео', 'timer'); }
            else { sleepEndOfVideo = false; sleepAt = Date.now() + o.mins * 60000; toast(`Таймер сна: ${o.mins} мин`, 'timer'); }
            closeSheet2(); show();
          })));
      }
    }

    const title = h('div', { class: 'title' });
    const dlQuick = ibtn('download', 'Скачать', () => triggerDownload(extractFromPlayer()));
    const ccBtn = ibtn('cc', 'Субтитры', () => captionsEntry());
    const setBtn = ibtn('settings', 'Настройки', () => { page = 'main'; renderSheet(); openSheet(); });
    const play = ibtn('pause', 'Пауза', togglePlay, 'main');
    play.dataset.i = 'pause';

    const skipBtn = (dir) => {
      const b = ibtn('replay', dir < 0 ? 'Назад' : 'Вперёд', () => skip(dir * settings.seek), 'skip' + (dir > 0 ? ' fwd' : ''));
      b.append(h('span', { class: 'n', text: String(settings.seek) }));
      return b;
    };
    const skipL = skipBtn(-1), skipR = skipBtn(1);
    const speedChip = h('button', { type: 'button', class: 'chip', 'aria-label': 'Скорость', text: '1×' });
    speedChip.addEventListener('click', () => { page = 'speed'; renderSheet(); openSheet(); });
    const full = ibtn('fullscreen', 'Полный экран', () => {
      const box = host.parentElement, v = video();
      if (document.fullscreenElement) document.exitFullscreen();
      else if (box?.requestFullscreen) box.requestFullscreen().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
      else v?.webkitEnterFullscreen?.();
    });
    document.addEventListener('fullscreenchange', () => {
      full.replaceChildren(svgIcon(document.fullscreenElement ? 'fullscreenExit' : 'fullscreen', 21));
    });

    const seek = h('input', { class: 'seek', type: 'range', min: '0', max: '1000', step: '1', 'aria-label': 'Перемотка' });
    const time = h('span', { class: 'time', text: '0:00' });
    seek.addEventListener('input', () => {
      const v = video(); dragging = true;
      seek.style.setProperty('--p', seek.value / 10 + '%');
      if (v && isFinite(v.duration)) time.textContent = fmt(v.duration * seek.value / 1000) + ' / ' + fmt(v.duration);
      show();
    });
    seek.addEventListener('change', () => {
      const v = video(); if (v && isFinite(v.duration)) v.currentTime = v.duration * seek.value / 1000;
      dragging = false;
    });

    const flashL = h('div', { class: 'flash l' });
    const flashR = h('div', { class: 'flash r' });
    function flash(el, text) { el.textContent = text; el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 650 }); }

    const pl = h('div', { class: 'pl' },
      dimmer, h('div', { class: 'scrim' }), flashL, flashR, hud,
      h('div', { class: 'top' }, title, dlQuick, ccBtn, setBtn),
      h('div', { class: 'mid' }, skipL, play, skipR),
      h('div', { class: 'bot' }, seek, h('div', { class: 'row2' }, time, speedChip, full)),
      backdrop, sheet
    );
    root.append(pl);

    let pStart = null, holdTimer = 0, holding2x = false, prevRate = 1, swiping = null;
    pl.addEventListener('pointerdown', (e) => {
      if (e.composedPath()[0] !== pl) return;
      const rect = pl.getBoundingClientRect();
      pStart = { x: e.clientX, y: e.clientY, rx: (e.clientX - rect.left) / rect.width, vol: video()?.volume ?? 1, br: brightness };
      swiping = null;
      if (settings.hold2x) {
        clearTimeout(holdTimer);
        holdTimer = setTimeout(() => {
          const v = video();
          if (!v || v.paused || swiping) return;
          holding2x = true; prevRate = v.playbackRate; v.playbackRate = 2;
          showHud('speed', '2× Скорость >>', true);
        }, 420);
      }
    });
    pl.addEventListener('pointermove', (e) => {
      if (!pStart || !settings.gestures || holding2x) return;
      const dx = e.clientX - pStart.x, dy = pStart.y - e.clientY;
      if (!swiping && Math.abs(dy) > 18 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        clearTimeout(holdTimer);
        swiping = pStart.rx < 0.5 ? 'bright' : 'vol';
      }
      if (!swiping) return;
      const delta = dy / Math.max(120, pl.clientHeight * 0.75);
      if (swiping === 'bright') {
        brightness = Math.max(0.25, Math.min(1, pStart.br + delta));
        dimmer.style.opacity = String(1 - brightness);
        showHud('sun', `Яркость ${Math.round(brightness * 100)}%`);
      } else {
        const v = video();
        if (v) { v.volume = Math.max(0, Math.min(1, pStart.vol + delta)); showHud('vol', `Громкость ${Math.round(v.volume * 100)}%`); }
      }
    });
    const endGesture = () => {
      clearTimeout(holdTimer);
      if (holding2x) { const v = video(); if (v) v.playbackRate = prevRate; holding2x = false; hideHud(); }
      pStart = null;
    };
    pl.addEventListener('pointerup', endGesture);
    pl.addEventListener('pointercancel', endGesture);

    let lastTap = 0, lastX = 0, tapTimer = 0;
    pl.addEventListener('click', (e) => {
      if (e.composedPath()[0] !== pl) return;
      if (swiping) { swiping = null; return; }
      const rect = pl.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const now = Date.now();
      if (now - lastTap < 310 && Math.abs(e.clientX - lastX) < 80) {
        clearTimeout(tapTimer); lastTap = now;
        const dir = x < 0.35 ? -1 : (x > 0.65 ? 1 : 0);
        if (dir !== 0) {
          dblCount = (dblDir === dir) ? dblCount + 1 : 1; dblDir = dir;
          clearTimeout(dblReset); dblReset = setTimeout(() => { dblCount = 0; dblDir = 0; }, 700);
          skip(dir * settings.seek);
          flash(dir < 0 ? flashL : flashR, (dir < 0 ? '−' : '+') + (dblCount * settings.seek) + ' с');
        } else togglePlay();
        if (pl.classList.contains('show')) show();
        return;
      }
      lastTap = now; lastX = e.clientX;
      tapTimer = setTimeout(() => { pl.classList.contains('show') ? hide() : show(); }, 270);
    });

    ['click', 'touchstart', 'touchend', 'pointerdown', 'pointerup'].forEach((t) =>
      host.addEventListener(t, (e) => e.stopPropagation()));

    let lastTitleId = '';
    function sync() {
      const v = video(); if (!v) return;
      if (loopA !== null && loopB !== null && v.currentTime >= loopB) v.currentTime = loopA;
      if (sleepAt > 0 && Date.now() >= sleepAt) { sleepAt = 0; v.pause(); toast('Таймер сна: пауза', 'timer'); }
      if (sleepEndOfVideo && isFinite(v.duration) && v.duration > 2 && v.currentTime >= v.duration - 0.6) {
        sleepEndOfVideo = false; v.pause(); toast('Конец видео: пауза', 'timer');
      }
      if (!pl.classList.contains('show')) return;
      const want = v.paused ? 'play' : 'pause';
      if (play.dataset.i !== want) { play.dataset.i = want; play.replaceChildren(svgIcon(want, 34)); }
      speedChip.textContent = v.playbackRate + '×';
      speedChip.classList.toggle('on', v.playbackRate !== 1);
      skipL.lastChild.textContent = String(settings.seek);
      skipR.lastChild.textContent = String(settings.seek);
      const cur = videoIdFrom(location.pathname + location.search);
      if (cur !== lastTitleId) {
        lastTitleId = cur; loopA = loopB = null;
        title.textContent = (extractFromPlayer() || {}).title || '';
        applyAudioBoost(v);
      }
      if (dragging) return;
      const d = isFinite(v.duration) ? v.duration : 0;
      const p = d ? v.currentTime / d : 0;
      let be = 0;
      for (let i = 0; i < v.buffered.length; i++) {
        if (v.buffered.start(i) <= v.currentTime + 0.5 && v.buffered.end(i) > be) be = v.buffered.end(i);
      }
      seek.value = String(Math.round(p * 1000));
      seek.style.setProperty('--p', p * 100 + '%');
      seek.style.setProperty('--b', (d ? Math.min(100, be / d * 100) : 0) + '%');
      time.textContent = d ? `${fmt(v.currentTime)} / ${fmt(d)}` : 'LIVE';
    }
    function hide() { pl.classList.remove('show'); }
    function show() {
      if (pl.classList.contains('sheetopen')) return;
      pl.classList.add('show'); lastTitleId = ''; sync();
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { if (video()?.paused || dragging) show(); else hide(); }, 3400);
    }
    host.sync = sync;
    return host;
  }

  function ensurePlayer() {
    const box = location.pathname === '/watch' ? document.querySelector('#player-container-id') : null;
    const ad = !!box?.querySelector('.ad-showing');
    const native = player && Number(player.dataset.native) > Date.now();
    const on = !!(settings.modEnabled && box && settings.player && !ad && !native && box.querySelector('video'));
    document.documentElement.toggleAttribute('data-ytm-player', on);
    if (!on) { if (player) player.style.display = 'none'; return; }
    if (!player) player = buildPlayer();
    if (player.parentElement !== box) {
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      box.append(player);
    }
    player.style.display = '';
  }

  // Эмбилайт
  const ambCanvas = document.createElement('canvas');
  ambCanvas.width = ambCanvas.height = 8;
  const ambCtx = ambCanvas.getContext('2d', { willReadFrequently: true });
  function ambient() {
    const box = document.querySelector('#player-container-id');
    if (!box) return;
    const v = box.querySelector('video');
    if (!settings.modEnabled || !settings.ambient || document.fullscreenElement) { box.style.boxShadow = ''; return; }
    if (!ambCtx || document.hidden || !v || v.paused || v.readyState < 2) return;
    try {
      ambCtx.drawImage(v, 0, 0, 8, 8);
      const d = ambCtx.getImageData(0, 0, 8, 8).data;
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      box.style.boxShadow = `0 8px 42px 8px rgba(${r >> 6},${g >> 6},${b >> 6},.68)`;
    } catch (e) {}
  }

  const DEL_RE = /^(удалить|delete|remove)$/i;
  function markSuggest() {
    if (!settings.modEnabled) return;
    const on = /^#sea/i.test(location.hash);
    document.documentElement.toggleAttribute('data-ytm-suggest', on);
    if (!on) return;
    document.querySelectorAll('body a, body button, body span').forEach((el) => {
      if (el.hasAttribute('data-ytm-del') || el.children.length) return;
      if (!DEL_RE.test((el.textContent || '').trim())) return;
      el.setAttribute('data-ytm-del', '');
      const row = el.closest('li') || el.parentElement;
      if (row) row.setAttribute('data-ytm-row', '');
    });
  }
  window.addEventListener('hashchange', markSuggest);

  let ticks = 0;
  setInterval(() => {
    ensureSettingsEntries();
    if (!settings.modEnabled) return;
    if (document.hidden && !settings.bgPlay) return;
    handleAdsAndSponsors();
    ensurePlayer();
    player?.sync?.();
    ensurePivotDownloadsBtn();
    ensureHeaderBadge();
    movePill();
    setThemeColor();
    markSuggest();
    markDrawersAndSheets();
    triggerWatchEntrance();
    const v = player?.parentElement?.querySelector('video');
    if (v && rate !== 1 && v.playbackRate !== rate && document.documentElement.hasAttribute('data-ytm-player')) v.playbackRate = rate;
    if (++ticks % 2 === 0) ambient();
  }, 400);

  function ensureMounted() {
    ensureStyles();
    applyVars();
    if (!document.getElementById(HOST_ID)) {
      const target = document.body || document.documentElement;
      if (!target) return;
      try { target.appendChild(buildHost()); } catch (e) { console.error('[Reno YT] Ошибка UI', e); }
    }
    try {
      ensureSettingsEntries();
      if (!settings.modEnabled) return;
      ensureDownloadsEntry();
      ensurePivotDownloadsBtn();
      ensureHeaderBadge();
      injectSheetActions();
      watchCards();
      ensurePlayer();
      movePill();
      markDrawersAndSheets();
      triggerWatchEntrance();
    } catch (e) {}
  }

  ensureMounted();
  detectTheme();
  runFilter();
  setTimeout(detectTheme, 1500);

  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => setTimeout(detectTheme, 200));
  new MutationObserver(() => setTimeout(detectTheme, 200))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['dark'] });

  ['yt-navigate-finish', 'yt-page-data-updated', 'state-navigate-end', 'popstate'].forEach((evt) =>
    window.addEventListener(evt, () => {
      if (evt === 'yt-navigate-finish' || evt === 'popstate') closeDownloads();
      ensureMounted();
      setTimeout(detectTheme, 300);
      scheduleFilter(0);
    }, true)
  );

  let scheduled = false;
  new MutationObserver((mutations) => {
    const own = document.getElementById(HOST_ID);
    if (own && mutations.every((m) => own.contains(m.target))) return;
    scheduleFilter(30);
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; ensureMounted(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
