(function () {
  'use strict';

  const DATA = window.NN3_DATA || { meta: {}, sections: [], questions: [], readings: [] };
  const QUESTIONS = DATA.questions || [];
  const SECTIONS = DATA.sections || [];
  const READINGS = DATA.readings || [];
  const TOTAL_PAGES = (DATA.meta && DATA.meta.totalPages) || 34;

  const STORAGE_ANSWERS = 'nn3_answers_v1';
  const STORAGE_FLAGS = 'nn3_flagged_v1';
  const STORAGE_THEME = 'nn3_theme_v2';
  const STORAGE_UI_STATE = 'nn3_ui_state_v1';

  const ICONS = {
    flag: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    flagFilled: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    cross: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    image: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    prev: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    next: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    grid: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>',
    reset: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    tick: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    layers: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
  };

  const DEFAULT_ORDER_IDS = QUESTIONS.map((q) => q.id);
  const VALID_MODES = ['practice', 'bank', 'reading'];
  const savedUi = loadJson(STORAGE_UI_STATE, {});
  const hashMode = (window.location.hash || '').replace('#', '');
  const initialMode = VALID_MODES.includes(hashMode)
    ? hashMode
    : VALID_MODES.includes(savedUi.mode)
      ? savedUi.mode
      : 'practice';
  const savedPractice = savedUi.practice && typeof savedUi.practice === 'object' ? savedUi.practice : {};
  const savedBank = savedUi.bank && typeof savedUi.bank === 'object' ? savedUi.bank : {};
  const savedReading = savedUi.reading && typeof savedUi.reading === 'object' ? savedUi.reading : {};

  const validOrderIds =
    Array.isArray(savedPractice.orderIds) && savedPractice.orderIds.length === DEFAULT_ORDER_IDS.length
      ? savedPractice.orderIds
      : DEFAULT_ORDER_IDS;

  const state = {
    mode: initialMode,
    theme: loadTheme(),
    answers: loadJson(STORAGE_ANSWERS, {}),
    flaggedIds: loadJson(STORAGE_FLAGS, []),
    practice: {
      sectionId: typeof savedPractice.sectionId === 'string' ? savedPractice.sectionId : 'all',
      smart: typeof savedPractice.smart === 'string' ? savedPractice.smart : 'all',
      instantFeedback:
        typeof savedPractice.instantFeedback === 'boolean' ? savedPractice.instantFeedback : true,
      shuffleQuestions: Boolean(savedPractice.shuffleQuestions),
      shuffleOptions: Boolean(savedPractice.shuffleOptions),
      orderIds: validOrderIds,
      shuffledOptionsCache:
        savedPractice.shuffledOptionsCache && typeof savedPractice.shuffledOptionsCache === 'object'
          ? savedPractice.shuffledOptionsCache
          : {},
      shuffledTokensCache:
        savedPractice.shuffledTokensCache && typeof savedPractice.shuffledTokensCache === 'object'
          ? savedPractice.shuffledTokensCache
          : {},
      currentIndex: Number.isInteger(savedPractice.currentIndex) ? savedPractice.currentIndex : 0,
      revealedIds:
        savedPractice.revealedIds && typeof savedPractice.revealedIds === 'object'
          ? savedPractice.revealedIds
          : {},
      reorderSelection:
        savedPractice.reorderSelection && typeof savedPractice.reorderSelection === 'object'
          ? savedPractice.reorderSelection
          : {},
      confirmReset: false
    },
    bank: {
      query: typeof savedBank.query === 'string' ? savedBank.query : '',
      sectionId: typeof savedBank.sectionId === 'string' ? savedBank.sectionId : 'all',
      subset: typeof savedBank.subset === 'string' ? savedBank.subset : 'all',
      showAllAnswers:
        typeof savedBank.showAllAnswers === 'boolean' ? savedBank.showAllAnswers : true,
      revealedSingle:
        savedBank.revealedSingle && typeof savedBank.revealedSingle === 'object'
          ? savedBank.revealedSingle
          : {}
    },
    reading: {
      selectedId:
        typeof savedReading.selectedId === 'string' &&
        READINGS.some((r) => r.id === savedReading.selectedId)
          ? savedReading.selectedId
          : READINGS[0]
            ? READINGS[0].id
            : '',
      fontSize:
        savedReading.fontSize === 'sm' ||
        savedReading.fontSize === 'md' ||
        savedReading.fontSize === 'lg'
          ? savedReading.fontSize
          : 'md'
    },
    modal: {
      pageNumber: null,
      contextLabel: '',
      zoom: 1
    }
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function saveAnswers() {
    try {
      localStorage.setItem(STORAGE_ANSWERS, JSON.stringify(state.answers));
    } catch {}
    updateMasteryPill();
  }

  function saveFlags() {
    try {
      localStorage.setItem(STORAGE_FLAGS, JSON.stringify(state.flaggedIds));
    } catch {}
  }

  function saveUiState() {
    try {
      const payload = {
        mode: state.mode,
        practice: {
          sectionId: state.practice.sectionId,
          smart: state.practice.smart,
          instantFeedback: state.practice.instantFeedback,
          shuffleQuestions: state.practice.shuffleQuestions,
          shuffleOptions: state.practice.shuffleOptions,
          orderIds: state.practice.orderIds,
          shuffledOptionsCache: state.practice.shuffledOptionsCache,
          shuffledTokensCache: state.practice.shuffledTokensCache,
          currentIndex: state.practice.currentIndex,
          revealedIds: state.practice.revealedIds,
          reorderSelection: state.practice.reorderSelection
        },
        bank: state.bank,
        reading: state.reading
      };
      localStorage.setItem(STORAGE_UI_STATE, JSON.stringify(payload));
    } catch {}
  }

  function loadTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'dark';
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
      localStorage.setItem(STORAGE_THEME, state.theme);
    } catch {}
    const moon = document.getElementById('themeIconMoon');
    const sun = document.getElementById('themeIconSun');
    if (moon && sun) {
      moon.classList.toggle('hidden', state.theme === 'dark');
      sun.classList.toggle('hidden', state.theme !== 'dark');
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    const q = (query || '').trim();
    if (!q) return safe;
    const escapedRe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escapedRe})`, 'gi'), '<mark class="search-hit">$1</mark>');
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getSourcePageSrc(pageNumber) {
    const padded = String(pageNumber).padStart(2, '0');
    return `assets/source-pages/page-${padded}.png`;
  }

  function getSection(sectionId) {
    return SECTIONS.find((s) => s.id === sectionId) || null;
  }

  function getSectionCount(sectionId) {
    if (sectionId === 'all') return QUESTIONS.length;
    return QUESTIONS.filter((q) => q.sectionId === sectionId).length;
  }

  function renderSectionDropdownHtml(dropdownId, selectedId, isTall) {
    const selectedLabel = selectedId === 'all' ? 'Tất cả 7 phần' : (getSection(selectedId)?.title || '');
    const selectedCount = getSectionCount(selectedId);

    const items = [
      { id: 'all', title: 'Tất cả 7 phần', count: QUESTIONS.length },
      ...SECTIONS.map((s) => ({
        id: s.id,
        title: s.title,
        count: getSectionCount(s.id)
      }))
    ];

    const menuItemsHtml = items
      .map((item) => {
        const isSel = item.id === selectedId;
        return `
          <button type="button" class="dropdown-item ${isSel ? 'is-selected' : ''}" role="option" aria-selected="${isSel}" data-dd-value="${item.id}">
            <span class="dropdown-item-left">
              <span class="dropdown-item-check">${ICONS.tick}</span>
              <span class="dropdown-item-label">${escapeHtml(item.title)}</span>
            </span>
            <span class="dropdown-item-count tabular-nums">${item.count} câu</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="dropdown-wrap ${isTall ? 'is-tall' : ''}" id="${dropdownId}">
        <button type="button" class="dropdown-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="Lọc theo phần">
          <span class="dropdown-trigger-main">
            <span class="dropdown-trigger-icon">${ICONS.layers}</span>
            <span class="dropdown-trigger-label">${escapeHtml(selectedLabel)}</span>
          </span>
          <span class="dropdown-trigger-right">
            <span class="dropdown-count-tag tabular-nums">${selectedCount} câu</span>
            <span class="dropdown-chevron">${ICONS.chevron}</span>
          </span>
        </button>
        <div class="dropdown-menu hidden" role="listbox">
          ${menuItemsHtml}
        </div>
      </div>
    `;
  }

  function closeAllDropdowns(exceptId) {
    document.querySelectorAll('.dropdown-wrap').forEach((wrap) => {
      if (exceptId && wrap.id === exceptId) return;
      const trigger = wrap.querySelector('.dropdown-trigger');
      const menu = wrap.querySelector('.dropdown-menu');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (menu) menu.classList.add('hidden');
    });
  }

  function bindSectionDropdown(dropdownId, onSelect) {
    const wrap = document.getElementById(dropdownId);
    if (!wrap) return;
    const trigger = wrap.querySelector('.dropdown-trigger');
    const menu = wrap.querySelector('.dropdown-menu');
    if (!trigger || !menu) return;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.classList.contains('hidden');
      closeAllDropdowns(dropdownId);
      menu.classList.toggle('hidden', !willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });

    wrap.querySelectorAll('[data-dd-value]').forEach((itemBtn) => {
      itemBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const val = itemBtn.getAttribute('data-dd-value');
        closeAllDropdowns();
        onSelect(val);
      });
    });
  }

  function getQuestionById(id) {
    return QUESTIONS.find((q) => q.id === id);
  }

  function getRenderedOptions(q, useShuffle, cacheObj) {
    if (!useShuffle) {
      return q.options.map((opt) => ({
        displayKey: opt.label,
        originalKey: opt.label,
        text: opt.text
      }));
    }
    if (!cacheObj[q.id]) {
      const baseKeys = q.options.map((o) => o.label);
      const shuffled = shuffleArray(q.options);
      cacheObj[q.id] = shuffled.map((opt, idx) => ({
        displayKey: baseKeys[idx],
        originalKey: opt.label,
        text: opt.text
      }));
    }
    return cacheObj[q.id];
  }

  function getRenderedTokenIndices(q, useShuffle, cacheObj) {
    const indices = q.tokens.map((_, i) => i);
    if (!useShuffle) return indices;
    if (!cacheObj[q.id]) {
      cacheObj[q.id] = shuffleArray(indices);
    }
    return cacheObj[q.id];
  }

  function updateMasteryPill() {
    const el = document.getElementById('masteryText');
    if (!el) return;
    const mcqs = QUESTIONS.filter((q) => q.type === 'mcq');
    const correctCount = mcqs.filter((q) => state.answers[q.id] === q.correctOption).length;
    el.textContent = `${correctCount}/${mcqs.length} đã thuộc`;
  }

  function filterQuestions({ sectionId, smart, query }) {
    const qLower = (query || '').trim().toLowerCase();
    const flagSet = new Set(state.flaggedIds);
    const ordered =
      state.mode === 'practice' && state.practice.shuffleQuestions
        ? state.practice.orderIds.map(getQuestionById).filter(Boolean)
        : QUESTIONS;

    return ordered.filter((q) => {
      if (sectionId !== 'all' && q.sectionId !== sectionId) return false;

      if (smart === 'unanswered') {
        if (state.answers[q.id]) return false;
      } else if (smart === 'wrong') {
        if (q.type !== 'mcq') return false;
        const chosen = state.answers[q.id];
        if (!chosen || chosen === q.correctOption) return false;
      } else if (smart === 'flagged') {
        if (!flagSet.has(q.id)) return false;
      }

      if (qLower) {
        const inNumber = String(q.number) === qLower || `câu ${q.number}`.includes(qLower);
        const inPrompt = q.prompt.toLowerCase().includes(qLower);
        const inOptions =
          q.type === 'mcq' && q.options.some((opt) => opt.text.toLowerCase().includes(qLower));
        if (!inNumber && !inPrompt && !inOptions) return false;
      }
      return true;
    });
  }

  // =========================================================================
  // SOURCE IMAGE MODAL (Strict: NEVER auto-shown, only loads when clicked)
  // =========================================================================
  function openSourceModal(pageNumber, contextLabel) {
    state.modal.pageNumber = pageNumber;
    state.modal.contextLabel = contextLabel || '';
    state.modal.zoom = 1;
    renderSourceModal();
    document.getElementById('imageModal').classList.remove('hidden');
  }

  function renderSourceModal() {
    const page = state.modal.pageNumber;
    if (!page) return;

    const titleEl = document.getElementById('imageModalTitle');
    const subEl = document.getElementById('imageModalSubtitle');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    const zoomLabel = document.getElementById('zoomLabel');
    const img = document.getElementById('imageModalImg');
    const skel = document.getElementById('imageLoadingBox');
    const errBox = document.getElementById('imageErrorBox');

    titleEl.textContent = `Ảnh chụp từ tài liệu gốc (.docx) — Trang ${page} / ${TOTAL_PAGES}`;
    subEl.textContent = state.modal.contextLabel;
    prevBtn.disabled = page <= 1;
    nextBtn.disabled = page >= TOTAL_PAGES;
    zoomLabel.textContent = `${Math.round(state.modal.zoom * 100)}%`;

    errBox.classList.add('hidden');
    img.classList.add('hidden');
    skel.classList.remove('hidden');
    img.style.width = `${Math.round(state.modal.zoom * 720)}px`;

    const targetSrc = getSourcePageSrc(page);
    if (img.getAttribute('data-current-src') !== targetSrc) {
      img.setAttribute('data-current-src', targetSrc);
      img.src = targetSrc;
    } else if (img.complete && img.naturalWidth > 0) {
      skel.classList.add('hidden');
      img.classList.remove('hidden');
    }
  }

  function closeModals() {
    const imgModal = document.getElementById('imageModal');
    const img = document.getElementById('imageModalImg');
    imgModal.classList.add('hidden');
    img.removeAttribute('src');
    img.removeAttribute('data-current-src');
    state.modal.pageNumber = null;
    document.getElementById('navModal').classList.add('hidden');
  }

  // =========================================================================
  // PRACTICE MODE
  // =========================================================================
  function renderNavGridHtml(list, safeIdx) {
    const p = state.practice;
    const cells = list
      .map((item, idx) => {
        const rec = state.answers[item.id];
        const cls = ['nav-cell'];
        if (rec) {
          if (item.type === 'mcq' && (p.instantFeedback || p.revealedIds[item.id])) {
            cls.push(rec === item.correctOption ? 'is-correct' : 'is-wrong');
          } else {
            cls.push('is-answered');
          }
        }
        if (idx === safeIdx) cls.push('is-current');
        const flagDot = state.flaggedIds.includes(item.id)
          ? '<span class="nav-flag-dot" aria-hidden="true"></span>'
          : '';
        return `<button type="button" class="${cls.join(' ')} tabular-nums" data-nav-idx="${idx}" aria-label="Câu ${item.number}">${item.number}${flagDot}</button>`;
      })
      .join('');

    const resetHtml = !p.confirmReset
      ? `<button type="button" class="btn-outline btn-sm reset-ask-btn" style="width:100%">${ICONS.reset}<span>Đặt lại tiến độ ôn tập</span></button>`
      : `
        <div class="reset-confirm-box">
          <p>Xóa toàn bộ tiến độ &amp; câu sai?</p>
          <div class="reset-confirm-actions">
            <button type="button" class="btn-primary btn-sm reset-confirm-btn" style="flex:1;background:var(--state-wrong);color:#fff">Xóa hết</button>
            <button type="button" class="btn-outline btn-sm reset-cancel-btn" style="flex:1">Hủy</button>
          </div>
        </div>
      `;

    return `
      <div class="nav-head">
        <h2 class="nav-title">Bản đồ câu hỏi</h2>
        <span class="tabular-nums" style="font-size:12px;color:var(--text-muted)">${list.length} câu</span>
      </div>
      <div class="nav-grid">${cells}</div>
      <div class="nav-legend">
        <span class="legend-item"><span class="legend-box" style="background:var(--state-correct)"></span>Đúng</span>
        <span class="legend-item"><span class="legend-box" style="background:var(--state-wrong)"></span>Sai</span>
        <span class="legend-item"><span class="legend-box" style="background:var(--state-warn)"></span>Gắn cờ</span>
      </div>
      <div class="reset-box">${resetHtml}</div>
    `;
  }

  function renderPractice() {
    const root = document.getElementById('appRoot');
    const p = state.practice;
    const list = filterQuestions({ sectionId: p.sectionId, smart: p.smart, query: '' });
    const safeIdx = list.length > 0 ? Math.min(p.currentIndex, list.length - 1) : 0;
    p.currentIndex = safeIdx;
    const q = list[safeIdx] || null;

    const wrongCount = QUESTIONS.filter(
      (it) => it.type === 'mcq' && state.answers[it.id] && state.answers[it.id] !== it.correctOption
    ).length;
    const smartCounts = {
      all: QUESTIONS.length,
      unanswered: QUESTIONS.filter((it) => !state.answers[it.id]).length,
      wrong: wrongCount,
      flagged: state.flaggedIds.length
    };

    const smartButtons = [
      { id: 'all', label: 'Tất cả', count: smartCounts.all },
      { id: 'unanswered', label: 'Chưa làm', count: smartCounts.unanswered },
      { id: 'wrong', label: 'Câu làm sai', count: smartCounts.wrong },
      { id: 'flagged', label: 'Đã gắn cờ', count: smartCounts.flagged }
    ]
      .map(
        (f) => `
        <button type="button" class="pill-btn ${p.smart === f.id ? 'is-active' : ''}" data-smart="${f.id}">
          <span>${f.label}</span>
          <span class="pill-count tabular-nums">${f.count}</span>
        </button>`
      )
      .join('');

    let mainCardHtml = '';
    if (!q) {
      let emptyTitle = 'Không có câu hỏi nào phù hợp bộ lọc';
      let emptyDesc = `Hãy chuyển lại bộ lọc Tất cả để ôn tập tiếp toàn bộ ${QUESTIONS.length} câu.`;
      if (p.smart === 'wrong') {
        emptyTitle = 'Chưa có câu nào trong mục Câu làm sai';
        emptyDesc = 'Khi bạn chọn sai một câu trong lúc ôn luyện, câu đó sẽ tự động lưu tại đây để luyện lại.';
      } else if (p.smart === 'flagged') {
        emptyTitle = 'Chưa có câu nào được gắn cờ';
        emptyDesc = 'Bấm nút Gắn cờ (hoặc phím F) ở góc trên mỗi câu để đánh dấu các câu cần xem lại.';
      } else if (p.smart === 'unanswered') {
        emptyTitle = 'Bạn đã hoàn thành hết các câu trong bộ lọc này';
        emptyDesc = 'Tuyệt vời! Bạn có thể đặt lại tiến độ hoặc chuyển mục để ôn tiếp.';
      }
      mainCardHtml = `
        <div class="card empty-box">
          <div style="color:var(--state-correct);margin-bottom:10px">${ICONS.check}</div>
          <h2 style="margin:0 0 6px;font-size:16px">${emptyTitle}</h2>
          <p style="margin:0 auto 18px;max-width:440px;font-size:14px;color:var(--text-secondary)">${emptyDesc}</p>
          <button type="button" class="btn-primary" id="resetFilterBtn">Quay lại tất cả ${QUESTIONS.length} câu</button>
        </div>
      `;
    } else {
      const sec = getSection(q.sectionId);
      const isFlagged = state.flaggedIds.includes(q.id);
      const chosen = state.answers[q.id];
      const isRevealed = q.type === 'mcq' && (Boolean(p.revealedIds[q.id]) || (p.instantFeedback && Boolean(chosen)));

      let bodyHtml = '';
      let feedbackHtml = '';

      if (q.type === 'mcq') {
        const renderedOpts = getRenderedOptions(q, p.shuffleOptions, p.shuffledOptionsCache);
        const optsHtml = renderedOpts
          .map((opt, idx) => {
            const isSelected = chosen === opt.originalKey;
            const isTrue = opt.originalKey === q.correctOption;
            const cls = ['opt-btn'];
            let trailing = `<span class="opt-hint">${idx + 1}</span>`;

            if (isRevealed) {
              if (isTrue) {
                cls.push('is-correct');
                trailing = `<span style="color:var(--state-correct)">${ICONS.check}</span>`;
              } else if (isSelected) {
                cls.push('is-wrong');
                trailing = `<span style="color:var(--state-wrong)">${ICONS.cross}</span>`;
              } else {
                trailing = '';
              }
            } else if (isSelected) {
              cls.push('is-selected');
            }

            return `
              <button type="button" class="${cls.join(' ')}" data-orig-key="${opt.originalKey}" role="radio" aria-checked="${Boolean(isSelected)}">
                <span class="opt-key">${escapeHtml(opt.displayKey)}</span>
                <span class="opt-text">${escapeHtml(opt.text)}</span>
                ${trailing}
              </button>
            `;
          })
          .join('');

        bodyHtml = `<div class="options-list" role="radiogroup" aria-label="Các phương án trả lời">${optsHtml}</div>`;

        if (isRevealed) {
          const correctDisp = (renderedOpts.find((o) => o.originalKey === q.correctOption) || { displayKey: q.correctOption }).displayKey;
          const bannerCls = chosen ? (chosen === q.correctOption ? 'is-correct' : 'is-wrong') : '';
          const statusBadge = chosen
            ? chosen === q.correctOption
              ? '<span class="status-pill is-correct">Chính xác</span>'
              : '<span class="status-pill is-wrong">Chưa đúng</span>'
            : '<span class="status-pill is-info">Đáp án gốc</span>';
          const answerSummary = p.shuffleOptions
            ? `Đáp án đúng: <strong>${escapeHtml(correctDisp)}</strong> (tô đậm gốc: <strong>${escapeHtml(q.correctOption)}</strong>)`
            : `Đáp án tô đậm: <strong>${escapeHtml(q.correctOption)}</strong>`;

          feedbackHtml = `
            <div class="feedback-banner ${bannerCls}">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                ${statusBadge}
                <span>${answerSummary}</span>
              </div>
              <button type="button" class="link-btn open-proof-btn" data-page="${q.pageNumber}" data-label="Câu ${q.number}">
                ${ICONS.image}<span>Đối chiếu ảnh gốc (Trang ${q.pageNumber})</span>
              </button>
            </div>
          `;
        }
      } else {
        const picked = p.reorderSelection[q.id] || [];
        const tokenIndices = getRenderedTokenIndices(q, p.shuffleOptions, p.shuffledTokensCache);
        const pickedHtml =
          picked.length === 0
            ? '<p class="reorder-placeholder">Bấm vào các mảnh từ bên dưới theo thứ tự để tự ghép câu (giữ nguyên dữ liệu gốc, không tự sinh đáp án).</p>'
            : picked
                .map(
                  (tokIdx) =>
                    `<button type="button" class="token-chip is-picked" data-tok-idx="${tokIdx}">${escapeHtml(q.tokens[tokIdx])}</button>`
                )
                .join('');

        const poolHtml = tokenIndices
          .map(
            (origIdx) =>
              `<button type="button" class="token-chip ${picked.includes(origIdx) ? 'is-used' : ''}" data-tok-idx="${origIdx}">${escapeHtml(q.tokens[origIdx])}</button>`
          )
          .join('');

        const clearReorderBtn =
          picked.length > 0
            ? `<button type="button" class="link-btn" id="clearReorderBtn" style="align-self:flex-start;text-decoration:none;color:var(--text-secondary)">${ICONS.reset}<span>Xóa thứ tự đã ghép</span></button>`
            : '';

        bodyHtml = `
          <div class="reorder-wrap">
            <div class="reorder-dropzone">${pickedHtml}</div>
            <div class="reorder-pool">${poolHtml}</div>
            ${clearReorderBtn}
          </div>
        `;
      }

      const sectionNoteHtml =
        sec && sec.note ? `<div class="section-note">${escapeHtml(sec.note)}</div>` : '';

      const revealBtn =
        q.type === 'mcq' && !isRevealed
          ? `<button type="button" class="btn-subtle" id="revealAnswerBtn">${ICONS.eye}<span>Hiện đáp án</span></button>`
          : '';
      const redoBtn =
        q.type === 'mcq' && (chosen || p.revealedIds[q.id])
          ? `<button type="button" class="btn-subtle" id="redoQuestionBtn">${ICONS.reset}<span>Làm lại câu</span></button>`
          : '';

      mainCardHtml = `
        <div class="card question-card">
          <div class="q-header">
            <div class="q-badges">
              <span class="q-num-badge tabular-nums">Câu ${q.number}</span>
              ${sec ? `<span class="q-topic-badge">${escapeHtml(sec.title)}</span>` : ''}
              <span class="q-pos tabular-nums">${safeIdx + 1} / ${list.length}</span>
            </div>
            <div class="q-actions">
              <button type="button" class="btn-outline btn-sm btn-flag ${isFlagged ? 'is-flagged' : ''}" id="toggleFlagBtn" aria-pressed="${isFlagged}">
                ${isFlagged ? ICONS.flagFilled : ICONS.flag}
                <span>${isFlagged ? 'Đã gắn cờ' : 'Gắn cờ'}</span>
              </button>
              <button type="button" class="btn-outline btn-sm open-proof-btn" data-page="${q.pageNumber}" data-label="Câu ${q.number}${sec ? ' — ' + escapeHtml(sec.title) : ''}">
                ${ICONS.image}
                <span>Xem ảnh gốc (Trang ${q.pageNumber})</span>
              </button>
            </div>
          </div>

          ${sectionNoteHtml}

          <p class="q-stem">${escapeHtml(q.prompt)}</p>

          ${bodyHtml}
          ${feedbackHtml}

          <div class="q-footer">
            <button type="button" class="btn-outline" id="prevQuestionBtn" ${safeIdx === 0 ? 'disabled' : ''}>
              ${ICONS.prev}<span>Câu trước</span>
            </button>
            <div class="q-footer-right">
              ${revealBtn}
              ${redoBtn}
              <button type="button" class="btn-primary" id="nextQuestionBtn" ${safeIdx >= list.length - 1 ? 'disabled' : ''}>
                <span>Câu tiếp</span>${ICONS.next}
              </button>
            </div>
          </div>

          <p class="shortcut-note">Phím tắt: 1–4 chọn đáp án · ← / → chuyển câu · F gắn cờ</p>
        </div>
      `;
    }

    const navHtml = renderNavGridHtml(list, safeIdx);

    root.innerHTML = `
      <div class="card filter-strip">
        <div class="filter-top">
          <div class="pill-group">${smartButtons}</div>
          ${renderSectionDropdownHtml('practiceSectionDropdown', p.sectionId, false)}
        </div>
        <div class="filter-bottom">
          <div class="check-group">
            <label class="check-label">
              <input type="checkbox" id="instantFeedbackChk" ${p.instantFeedback ? 'checked' : ''} />
              <span>Chấm ngay khi chọn</span>
            </label>
            <label class="check-label">
              <input type="checkbox" id="shuffleQuestionsChk" ${p.shuffleQuestions ? 'checked' : ''} />
              <span>Trộn thứ tự câu</span>
            </label>
            <label class="check-label">
              <input type="checkbox" id="shuffleOptionsChk" ${p.shuffleOptions ? 'checked' : ''} />
              <span>Đảo đáp án</span>
            </label>
          </div>
          <button type="button" class="btn-outline btn-sm mobile-map-btn" id="openMobileNavBtn">
            ${ICONS.grid}<span>Bản đồ (${list.length})</span>
          </button>
        </div>
      </div>

      <div class="workspace-grid">
        <div>${mainCardHtml}</div>
        <aside class="sidebar-desktop">
          <div class="card sidebar-card">${navHtml}</div>
        </aside>
      </div>
    `;

    // Bind events
    root.querySelectorAll('[data-smart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        p.smart = btn.getAttribute('data-smart');
        p.currentIndex = 0;
        renderPractice();
      });
    });

    bindSectionDropdown('practiceSectionDropdown', (val) => {
      p.sectionId = val;
      p.currentIndex = 0;
      renderPractice();
    });

    const instChk = document.getElementById('instantFeedbackChk');
    if (instChk) {
      instChk.addEventListener('change', () => {
        p.instantFeedback = instChk.checked;
        renderPractice();
      });
    }

    const shufChk = document.getElementById('shuffleQuestionsChk');
    if (shufChk) {
      shufChk.addEventListener('change', () => {
        p.shuffleQuestions = shufChk.checked;
        if (p.shuffleQuestions) {
          p.orderIds = shuffleArray(QUESTIONS.map((it) => it.id));
        }
        p.currentIndex = 0;
        renderPractice();
      });
    }

    const shufOptChk = document.getElementById('shuffleOptionsChk');
    if (shufOptChk) {
      shufOptChk.addEventListener('change', () => {
        p.shuffleOptions = shufOptChk.checked;
        p.shuffledOptionsCache = {};
        p.shuffledTokensCache = {};
        renderPractice();
      });
    }

    const resetFilterBtn = document.getElementById('resetFilterBtn');
    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', () => {
        p.smart = 'all';
        p.sectionId = 'all';
        p.currentIndex = 0;
        renderPractice();
      });
    }

    if (q) {
      root.querySelectorAll('[data-orig-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.answers[q.id] = btn.getAttribute('data-orig-key');
          saveAnswers();
          renderPractice();
        });
      });

      root.querySelectorAll('[data-tok-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-tok-idx'));
          const cur = p.reorderSelection[q.id] || [];
          p.reorderSelection[q.id] = cur.includes(idx)
            ? cur.filter((x) => x !== idx)
            : [...cur, idx];
          renderPractice();
        });
      });

      const clearReorderBtn = document.getElementById('clearReorderBtn');
      if (clearReorderBtn) {
        clearReorderBtn.addEventListener('click', () => {
          p.reorderSelection[q.id] = [];
          renderPractice();
        });
      }

      const flagBtn = document.getElementById('toggleFlagBtn');
      if (flagBtn) {
        flagBtn.addEventListener('click', () => {
          if (state.flaggedIds.includes(q.id)) {
            state.flaggedIds = state.flaggedIds.filter((id) => id !== q.id);
          } else {
            state.flaggedIds.push(q.id);
          }
          saveFlags();
          renderPractice();
        });
      }

      const revealBtn = document.getElementById('revealAnswerBtn');
      if (revealBtn) {
        revealBtn.addEventListener('click', () => {
          p.revealedIds[q.id] = true;
          renderPractice();
        });
      }

      const redoBtn = document.getElementById('redoQuestionBtn');
      if (redoBtn) {
        redoBtn.addEventListener('click', () => {
          delete state.answers[q.id];
          delete p.revealedIds[q.id];
          saveAnswers();
          renderPractice();
        });
      }

      const prevBtn = document.getElementById('prevQuestionBtn');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (safeIdx > 0) {
            p.currentIndex = safeIdx - 1;
            renderPractice();
          }
        });
      }

      const nextBtn = document.getElementById('nextQuestionBtn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (safeIdx < list.length - 1) {
            p.currentIndex = safeIdx + 1;
            renderPractice();
          }
        });
      }
    }

    bindNavigatorActions(root, list, safeIdx, false);
    bindProofButtons(root);

    const openMobileNavBtn = document.getElementById('openMobileNavBtn');
    if (openMobileNavBtn) {
      openMobileNavBtn.addEventListener('click', () => {
        const body = document.getElementById('navModalBody');
        body.innerHTML = renderNavGridHtml(list, safeIdx);
        bindNavigatorActions(body, list, safeIdx, true);
        document.getElementById('navModal').classList.remove('hidden');
      });
    }

    saveUiState();
  }

  function bindNavigatorActions(container, list, safeIdx, isMobileModal) {
    container.querySelectorAll('[data-nav-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.practice.currentIndex = Number(btn.getAttribute('data-nav-idx'));
        if (isMobileModal) {
          document.getElementById('navModal').classList.add('hidden');
        }
        renderPractice();
      });
    });

    const askBtn = container.querySelector('.reset-ask-btn');
    if (askBtn) {
      askBtn.addEventListener('click', () => {
        state.practice.confirmReset = true;
        renderPractice();
        if (isMobileModal) {
          const body = document.getElementById('navModalBody');
          body.innerHTML = renderNavGridHtml(list, safeIdx);
          bindNavigatorActions(body, list, safeIdx, true);
        }
      });
    }

    const cancelBtn = container.querySelector('.reset-cancel-btn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        state.practice.confirmReset = false;
        renderPractice();
        if (isMobileModal) {
          const body = document.getElementById('navModalBody');
          body.innerHTML = renderNavGridHtml(list, safeIdx);
          bindNavigatorActions(body, list, safeIdx, true);
        }
      });
    }

    const confirmBtn = container.querySelector('.reset-confirm-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        state.answers = {};
        state.flaggedIds = [];
        state.practice.revealedIds = {};
        state.practice.reorderSelection = {};
        state.practice.confirmReset = false;
        state.practice.currentIndex = 0;
        saveAnswers();
        saveFlags();
        if (isMobileModal) {
          document.getElementById('navModal').classList.add('hidden');
        }
        renderPractice();
      });
    }
  }

  // =========================================================================
  // BANK MODE (Ngân hàng 300 câu)
  // =========================================================================
  function renderBank() {
    const root = document.getElementById('appRoot');
    const b = state.bank;
    const list = filterQuestions({ sectionId: b.sectionId, smart: b.subset, query: b.query });

    const subsetPills = [
      { id: 'all', label: 'Tất cả' },
      { id: 'wrong', label: 'Câu làm sai' },
      { id: 'flagged', label: 'Đã gắn cờ' }
    ]
      .map(
        (item) => `
        <button type="button" class="pill-btn ${b.subset === item.id ? 'is-active' : ''}" data-bank-subset="${item.id}">
          ${item.label}
        </button>`
      )
      .join('');

    const cardsHtml =
      list.length === 0
        ? '<div class="card empty-box"><p style="margin:0;color:var(--text-secondary)">Không tìm thấy câu hỏi nào phù hợp với bộ lọc hiện tại.</p></div>'
        : `<div class="bank-list">${list
            .map((q) => {
              const sec = getSection(q.sectionId);
              const isFlagged = state.flaggedIds.includes(q.id);
              const revealThis = b.showAllAnswers || Boolean(b.revealedSingle[q.id]);

              const optsHtml =
                q.type === 'mcq'
                  ? `<div class="review-opts">${q.options
                      .map((opt) => {
                        const isRight = revealThis && opt.label === q.correctOption;
                        return `
                          <div class="review-opt ${isRight ? 'is-right' : ''}">
                            <span class="opt-letter">${escapeHtml(opt.label)}.</span>
                            <span class="font-jp">${highlightMatch(opt.text, b.query)}</span>
                          </div>
                        `;
                      })
                      .join('')}</div>`
                  : '';

              const singleRevealBtn =
                !b.showAllAnswers && q.type === 'mcq'
                  ? `<button type="button" class="btn-subtle btn-sm" data-bank-reveal="${q.id}" style="height:28px;padding:0 8px">${ICONS.eye}<span>${revealThis ? 'Ẩn' : 'Đáp án'}</span></button>`
                  : '';

              return `
                <article class="card review-card">
                  <div class="q-header" style="margin-bottom:10px">
                    <div class="q-badges">
                      <span class="q-num-badge tabular-nums">Câu ${q.number}</span>
                      ${sec ? `<span class="q-topic-badge">${escapeHtml(sec.title)}</span>` : ''}
                    </div>
                    <div class="q-actions">
                      <button type="button" class="icon-btn icon-btn-sm ${isFlagged ? 'is-flagged' : ''}" data-bank-flag="${q.id}" aria-label="Gắn cờ câu ${q.number}">
                        ${isFlagged ? ICONS.flagFilled : ICONS.flag}
                      </button>
                      ${singleRevealBtn}
                      <button type="button" class="btn-outline btn-sm open-proof-btn" data-page="${q.pageNumber}" data-label="Câu ${q.number}" style="height:30px">
                        ${ICONS.image}<span>Ảnh gốc (Tr.${q.pageNumber})</span>
                      </button>
                    </div>
                  </div>
                  <p class="q-stem" style="margin-bottom:0;font-size:15.5px">${highlightMatch(q.prompt, b.query)}</p>
                  ${optsHtml}
                </article>
              `;
            })
            .join('')}</div>`;

    root.innerHTML = `
      <div class="bank-wrap">
        <div class="card filter-strip">
          <div class="search-row">
            <div class="search-box">
              <span class="search-icon">${ICONS.search}</span>
              <input type="search" id="bankSearchInput" class="search-input" value="${escapeHtml(b.query)}" placeholder="Tìm số câu hoặc từ khóa tiếng Nhật..." aria-label="Tìm trong ngân hàng 300 câu" />
              ${b.query ? `<button type="button" id="clearBankSearch" class="search-clear" aria-label="Xóa tìm kiếm">${ICONS.close}</button>` : ''}
            </div>
            ${renderSectionDropdownHtml('bankSectionDropdown', b.sectionId, true)}
          </div>
          <div class="filter-bottom">
            <div class="pill-group">${subsetPills}</div>
            <div style="display:flex;align-items:center;gap:10px">
              <button type="button" id="toggleAllBankAnswers" class="${b.showAllAnswers ? 'btn-primary' : 'btn-outline'} btn-sm">
                ${b.showAllAnswers ? ICONS.eye : ICONS.eyeOff}
                <span>${b.showAllAnswers ? 'Đang hiện đáp án' : 'Đang ẩn đáp án'}</span>
              </button>
              <span class="font-mono tabular-nums" style="color:var(--text-muted)">${list.length} câu</span>
            </div>
          </div>
        </div>
        ${cardsHtml}
      </div>
    `;

    const searchInput = document.getElementById('bankSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const pos = searchInput.selectionStart;
        b.query = searchInput.value;
        renderBank();
        const nextInput = document.getElementById('bankSearchInput');
        if (nextInput) {
          nextInput.focus();
          if (pos !== null) nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    const clearBtn = document.getElementById('clearBankSearch');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        b.query = '';
        renderBank();
      });
    }

    bindSectionDropdown('bankSectionDropdown', (val) => {
      b.sectionId = val;
      renderBank();
    });

    root.querySelectorAll('[data-bank-subset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        b.subset = btn.getAttribute('data-bank-subset');
        renderBank();
      });
    });

    const toggleAllBtn = document.getElementById('toggleAllBankAnswers');
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        b.showAllAnswers = !b.showAllAnswers;
        renderBank();
      });
    }

    root.querySelectorAll('[data-bank-reveal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-bank-reveal');
        b.revealedSingle[id] = !b.revealedSingle[id];
        renderBank();
      });
    });

    root.querySelectorAll('[data-bank-flag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-bank-flag');
        if (state.flaggedIds.includes(id)) {
          state.flaggedIds = state.flaggedIds.filter((x) => x !== id);
        } else {
          state.flaggedIds.push(id);
        }
        saveFlags();
        renderBank();
      });
    });

    bindProofButtons(root);
    saveUiState();
  }

  // =========================================================================
  // READING MODE (10 Bài đọc hiểu)
  // =========================================================================
  function renderReading() {
    const root = document.getElementById('appRoot');
    const rState = state.reading;
    const active = READINGS.find((r) => r.id === rState.selectedId) || READINGS[0];

    const navHtml = READINGS.map(
      (r) => `
      <button type="button" class="reading-nav-btn ${active && active.id === r.id ? 'is-active' : ''}" data-reading-id="${r.id}">
        <span>${escapeHtml(r.title)}</span>
        <span class="reading-nav-page tabular-nums">Tr.${r.pageNumber}</span>
      </button>`
    ).join('');

    const sizeBtns = [
      { id: 'sm', label: 'Nhỏ' },
      { id: 'md', label: 'Vừa' },
      { id: 'lg', label: 'Lớn' }
    ]
      .map(
        (s) =>
          `<button type="button" class="size-btn ${rState.fontSize === s.id ? 'is-active' : ''}" data-font-size="${s.id}">${s.label}</button>`
      )
      .join('');

    const contentHtml = active
      ? `
        <section class="card reading-card">
          <div class="reading-head">
            <h2 class="reading-title">${escapeHtml(active.title)}</h2>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
              <div class="size-switch">${sizeBtns}</div>
              <button type="button" class="btn-outline btn-sm open-proof-btn" data-page="${active.pageNumber}" data-label="${escapeHtml(active.title)}">
                ${ICONS.image}<span>Xem ảnh gốc (Trang ${active.pageNumber})</span>
              </button>
            </div>
          </div>
          <p class="reading-body size-${rState.fontSize}">${escapeHtml(active.content)}</p>
        </section>
      `
      : '';

    root.innerHTML = `
      <div class="reading-layout">
        <aside class="card reading-sidebar">
          <div class="nav-head" style="margin-bottom:8px;padding:0 4px">
            <h2 class="nav-title">10 Bài đọc hiểu</h2>
          </div>
          <div class="reading-nav-list">${navHtml}</div>
        </aside>
        <div>${contentHtml}</div>
      </div>
    `;

    root.querySelectorAll('[data-reading-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rState.selectedId = btn.getAttribute('data-reading-id');
        renderReading();
      });
    });

    root.querySelectorAll('[data-font-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rState.fontSize = btn.getAttribute('data-font-size');
        renderReading();
      });
    });

    bindProofButtons(root);
    saveUiState();
  }

  function bindProofButtons(container) {
    container.querySelectorAll('.open-proof-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const page = Number(btn.getAttribute('data-page'));
        const label = btn.getAttribute('data-label') || '';
        openSourceModal(page, label);
      });
    });
  }

  function renderCurrentMode() {
    if (!VALID_MODES.includes(state.mode)) state.mode = 'practice';
    try {
      if (window.location.hash !== '#' + state.mode) {
        history.replaceState(null, '', '#' + state.mode);
      }
    } catch {}

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const isAct = btn.getAttribute('data-mode') === state.mode;
      btn.classList.toggle('is-active', isAct);
      if (isAct) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (state.mode === 'practice') renderPractice();
    else if (state.mode === 'bank') renderBank();
    else renderReading();
  }

  window.addEventListener('hashchange', () => {
    const nextMode = (window.location.hash || '').replace('#', '');
    if (VALID_MODES.includes(nextMode) && nextMode !== state.mode) {
      state.mode = nextMode;
      renderCurrentMode();
    }
  });

  // =========================================================================
  // GLOBAL LISTENERS & BOOT
  // =========================================================================
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.getAttribute('data-mode');
      renderCurrentMode();
    });
  });

  document.getElementById('themeToggle').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme();
  });

  // Modal controls
  const modalImg = document.getElementById('imageModalImg');
  modalImg.addEventListener('load', () => {
    if (!modalImg.getAttribute('src')) return;
    document.getElementById('imageLoadingBox').classList.add('hidden');
    document.getElementById('imageErrorBox').classList.add('hidden');
    modalImg.classList.remove('hidden');
  });
  modalImg.addEventListener('error', () => {
    if (!modalImg.getAttribute('src')) return;
    document.getElementById('imageLoadingBox').classList.add('hidden');
    modalImg.classList.add('hidden');
    document.getElementById('imageErrorText').textContent =
      `Không thể tải ảnh trang ${state.modal.pageNumber}.`;
    document.getElementById('imageErrorBox').classList.remove('hidden');
  });

  document.getElementById('prevPageBtn').addEventListener('click', () => {
    if (state.modal.pageNumber > 1) {
      state.modal.pageNumber -= 1;
      renderSourceModal();
    }
  });
  document.getElementById('nextPageBtn').addEventListener('click', () => {
    if (state.modal.pageNumber < TOTAL_PAGES) {
      state.modal.pageNumber += 1;
      renderSourceModal();
    }
  });
  document.getElementById('zoomOutBtn').addEventListener('click', () => {
    state.modal.zoom = Math.max(0.75, Number((state.modal.zoom - 0.25).toFixed(2)));
    renderSourceModal();
  });
  document.getElementById('zoomInBtn').addEventListener('click', () => {
    state.modal.zoom = Math.min(2, Number((state.modal.zoom + 0.25).toFixed(2)));
    renderSourceModal();
  });
  document.getElementById('retryImageBtn').addEventListener('click', () => {
    modalImg.removeAttribute('data-current-src');
    renderSourceModal();
  });

  document.getElementById('closeImageModal').addEventListener('click', closeModals);
  document.getElementById('closeNavModal').addEventListener('click', closeModals);
  document.getElementById('imageModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModals();
  });
  document.getElementById('navModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModals();
  });

  document.addEventListener('click', () => closeAllDropdowns());

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllDropdowns();
      closeModals();
      return;
    }
    if (state.mode !== 'practice') return;
    if (!document.getElementById('imageModal').classList.contains('hidden')) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

    const p = state.practice;
    const list = filterQuestions({ sectionId: p.sectionId, smart: p.smart, query: '' });
    const q = list[p.currentIndex];
    if (!q) return;

    if (e.key === 'ArrowLeft' && p.currentIndex > 0) {
      p.currentIndex -= 1;
      renderPractice();
    } else if (e.key === 'ArrowRight' && p.currentIndex < list.length - 1) {
      p.currentIndex += 1;
      renderPractice();
    } else if (e.key.toLowerCase() === 'f') {
      if (state.flaggedIds.includes(q.id)) {
        state.flaggedIds = state.flaggedIds.filter((x) => x !== q.id);
      } else {
        state.flaggedIds.push(q.id);
      }
      saveFlags();
      renderPractice();
    } else if (q.type === 'mcq' && ['1', '2', '3', '4'].includes(e.key)) {
      const renderedOpts = getRenderedOptions(q, p.shuffleOptions, p.shuffledOptionsCache);
      const opt = renderedOpts[Number(e.key) - 1];
      if (opt) {
        state.answers[q.id] = opt.originalKey;
        saveAnswers();
        renderPractice();
      }
    }
  });

  applyTheme();
  updateMasteryPill();
  renderCurrentMode();
})();
