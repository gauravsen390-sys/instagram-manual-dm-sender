(function () {
  'use strict';

  const Logic = window.AppLogic;
  const STORAGE_KEY = 'ig_manual_sender_state_v1';

  const DEFAULT_STATE = {
    contacts: [],
    templates: [...Logic.DEFAULT_TEMPLATES],
    settings: {
      cooldownSeconds: 30,
      batchLimit: 10,
      dailyLimit: 30
    },
    batchCount: 0,
    dailyStats: {
      date: Logic.getLocalDateKey(),
      count: 0
    }
  };

  let state = structuredClone(DEFAULT_STATE);
  let activeFilter = 'all';
  let searchQuery = '';
  let cooldownEndTime = 0;
  let cooldownInterval = null;
  let clearConfirmTimeout = null;
  let clearConfirmArmed = false;
  let pendingSendAction = null;
  let toastTimeout = null;

  const el = {
    statTotal: document.getElementById('statTotal'),
    statSent: document.getElementById('statSent'),
    statPending: document.getElementById('statPending'),
    statBatch: document.getElementById('statBatch'),
    statToday: document.getElementById('statToday'),
    todayPill: document.getElementById('todayPill'),
    statCooldown: document.getElementById('statCooldown'),
    cooldownPill: document.getElementById('cooldownPill'),

    cooldownInput: document.getElementById('cooldownInput'),
    batchLimitInput: document.getElementById('batchLimitInput'),
    dailyLimitInput: document.getElementById('dailyLimitInput'),

    contactPasteInput: document.getElementById('contactPasteInput'),
    csvFileInput: document.getElementById('csvFileInput'),
    importContactsBtn: document.getElementById('importContactsBtn'),
    clearPasteBtn: document.getElementById('clearPasteBtn'),
    importStatus: document.getElementById('importStatus'),

    templateTabs: document.getElementById('templateTabs'),
    templateEditors: document.getElementById('templateEditors'),
    templateBoxes: [],
    tabBtns: [],
    resetTemplatesBtn: document.getElementById('resetTemplatesBtn'),

    filterBtns: document.querySelectorAll('.filter-btn'),
    searchInput: document.getElementById('searchInput'),
    sendNextPendingBtn: document.getElementById('sendNextPendingBtn'),
    resetSentBtn: document.getElementById('resetSentBtn'),
    clearAllBtn: document.getElementById('clearAllBtn'),
    contactsTableBody: document.getElementById('contactsTableBody'),

    toastBanner: document.getElementById('toastBanner'),
    batchBreakModal: document.getElementById('batchBreakModal'),
    batchBreakMessage: document.getElementById('batchBreakMessage'),
    ackBreakBtn: document.getElementById('ackBreakBtn'),

    dailyLimitModal: document.getElementById('dailyLimitModal'),
    dailyLimitMessage: document.getElementById('dailyLimitMessage'),
    stopForTodayBtn: document.getElementById('stopForTodayBtn'),
    overrideDailyLimitBtn: document.getElementById('overrideDailyLimitBtn')
  };

  function generateId() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function showToast(msg) {
    el.toastBanner.textContent = msg;
    el.toastBanner.classList.remove('hidden');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.toastBanner.classList.add('hidden');
    }, 3500);
  }

  function copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
        return true;
      }
    } catch (_err) {
      // fallback below
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function ensureTodayStats() {
    const todayKey = Logic.getLocalDateKey();
    if (!state.dailyStats || state.dailyStats.date !== todayKey) {
      state.dailyStats = { date: todayKey, count: 0 };
    }
  }

  async function loadPersistedState() {
    let loaded = null;
    try {
      const resp = await fetch('/api/state', { cache: 'no-store' });
      if (resp.ok) {
        const res = await resp.json();
        if (res && res.ok && res.data) {
          loaded = res.data;
        }
      }
    } catch (_err) {
      // Fallback to localStorage
    }

    if (!loaded) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) loaded = JSON.parse(raw);
      } catch (_err) {
        loaded = null;
      }
    }

    if (loaded && typeof loaded === 'object') {
      const targetCount = Logic.DEFAULT_TEMPLATES.length;
      let mergedTemplates = [...Logic.DEFAULT_TEMPLATES];
      if (Array.isArray(loaded.templates) && loaded.templates.length > 0) {
        mergedTemplates = Logic.DEFAULT_TEMPLATES.map((defTpl, idx) =>
          typeof loaded.templates[idx] === 'string' && loaded.templates[idx].length > 0
            ? loaded.templates[idx]
            : defTpl
        );
      }

      state = {
        contacts: Array.isArray(loaded.contacts) ? loaded.contacts : [],
        templates: mergedTemplates.slice(0, targetCount),
        settings: {
          cooldownSeconds:
            loaded.settings && Number.isFinite(Number(loaded.settings.cooldownSeconds))
              ? Number(loaded.settings.cooldownSeconds)
              : 30,
          batchLimit:
            loaded.settings && Number.isFinite(Number(loaded.settings.batchLimit))
              ? Math.max(1, Number(loaded.settings.batchLimit))
              : 10,
          dailyLimit:
            loaded.settings && Number.isFinite(Number(loaded.settings.dailyLimit))
              ? Math.max(1, Number(loaded.settings.dailyLimit))
              : 30
        },
        batchCount: Number.isFinite(Number(loaded.batchCount)) ? Number(loaded.batchCount) : 0,
        dailyStats:
          loaded.dailyStats && typeof loaded.dailyStats === 'object'
            ? {
                date: String(loaded.dailyStats.date || Logic.getLocalDateKey()),
                count: Number.isFinite(Number(loaded.dailyStats.count)) ? Number(loaded.dailyStats.count) : 0
              }
            : { date: Logic.getLocalDateKey(), count: 0 }
      };
    }
    ensureTodayStats();
  }

  async function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // ignore
    }
    try {
      await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state)
      });
    } catch (_err) {
      // ignore when running offline/static
    }
  }

  function showImportStatus(msg, isError = false) {
    el.importStatus.textContent = msg;
    el.importStatus.className = isError ? 'inline-status error' : 'inline-status';
  }

  function getRemainingCooldown() {
    if (!cooldownEndTime) return 0;
    const diff = Math.ceil((cooldownEndTime - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  }

  function startCooldown() {
    const secs = Math.max(0, Number(state.settings.cooldownSeconds) || 0);
    if (secs <= 0) return;

    cooldownEndTime = Date.now() + secs * 1000;
    updateCooldownUI();

    if (cooldownInterval) clearInterval(cooldownInterval);
    cooldownInterval = setInterval(() => {
      const rem = getRemainingCooldown();
      updateCooldownUI();
      if (rem <= 0) {
        clearInterval(cooldownInterval);
        cooldownInterval = null;
        cooldownEndTime = 0;
        renderTable();
      }
    }, 250);
  }

  function updateCooldownUI() {
    const rem = getRemainingCooldown();
    if (rem > 0) {
      el.statCooldown.textContent = `${rem}s`;
      el.cooldownPill.classList.remove('ready');
      el.cooldownPill.classList.add('waiting');
    } else {
      el.statCooldown.textContent = 'Ready';
      el.cooldownPill.classList.remove('waiting');
      el.cooldownPill.classList.add('ready');
    }

    const openBtns = el.contactsTableBody.querySelectorAll('.btn-open-ig');
    openBtns.forEach((btn) => {
      btn.disabled = rem > 0;
      btn.textContent = rem > 0 ? `Wait ${rem}s...` : 'Copy & Open DM';
    });

    updateSendNextButton(rem);
  }

  function getNextPendingEntry() {
    for (let i = 0; i < state.contacts.length; i++) {
      if (state.contacts[i].status !== 'sent') {
        return { contact: state.contacts[i], index: i };
      }
    }
    return null;
  }

  function updateSendNextButton(rem = getRemainingCooldown()) {
    const next = getNextPendingEntry();
    if (!next) {
      el.sendNextPendingBtn.disabled = true;
      el.sendNextPendingBtn.textContent = 'No Pending Accounts';
      return;
    }
    if (rem > 0) {
      el.sendNextPendingBtn.disabled = true;
      el.sendNextPendingBtn.textContent = `Wait ${rem}s...`;
      return;
    }
    el.sendNextPendingBtn.disabled = false;
    const shortName = next.contact.name.length > 18 ? next.contact.name.slice(0, 18) + '…' : next.contact.name;
    el.sendNextPendingBtn.textContent = `Copy & Open: ${shortName}`;
  }

  function updateSummaryBar() {
    ensureTodayStats();
    const total = state.contacts.length;
    const sent = state.contacts.filter((c) => c.status === 'sent').length;
    const pending = total - sent;
    const todayCount = state.dailyStats.count;
    const dailyLimit = state.settings.dailyLimit;

    el.statTotal.textContent = String(total);
    el.statSent.textContent = String(sent);
    el.statPending.textContent = String(pending);
    el.statBatch.textContent = `${state.batchCount} / ${state.settings.batchLimit}`;
    el.statToday.textContent = `${todayCount} / ${dailyLimit}`;

    el.todayPill.classList.remove('near-limit', 'at-limit');
    if (todayCount >= dailyLimit) {
      el.todayPill.classList.add('at-limit');
    } else if (todayCount >= Math.ceil(dailyLimit * 0.8)) {
      el.todayPill.classList.add('near-limit');
    }

    updateSendNextButton();
  }

  function syncInputsFromState() {
    el.cooldownInput.value = String(state.settings.cooldownSeconds);
    el.batchLimitInput.value = String(state.settings.batchLimit);
    el.dailyLimitInput.value = String(state.settings.dailyLimit);
    state.templates.forEach((tpl, idx) => {
      if (el.templateBoxes[idx]) {
        el.templateBoxes[idx].value = tpl;
      }
    });
  }

  function renderTable() {
    updateSummaryBar();
    const tbody = el.contactsTableBody;
    tbody.innerHTML = '';

    const query = searchQuery.trim().toLowerCase();
    const indexedContacts = state.contacts.map((c, idx) => ({ contact: c, originalIndex: idx }));

    const filtered = indexedContacts.filter(({ contact }) => {
      if (activeFilter === 'pending' && contact.status !== 'pending') return false;
      if (activeFilter === 'sent' && contact.status !== 'sent') return false;
      if (query) {
        const hay = `${contact.name} ${contact.handle}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      tr.className = 'empty-row';
      const td = document.createElement('td');
      td.colSpan = 6;
      td.textContent =
        state.contacts.length === 0
          ? 'No accounts yet. Paste Instagram handles or upload a CSV above to begin.'
          : 'No accounts match the current filter/search.';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    const rem = getRemainingCooldown();

    filtered.forEach(({ contact, originalIndex }) => {
      const tr = document.createElement('tr');
      if (contact.status === 'sent') {
        tr.classList.add('row-sent');
      }

      const tplInfo = Logic.getTemplateForIndex(state.templates, originalIndex);
      const renderedMsg = Logic.renderMessage(tplInfo.text, contact.name);

      const tdNum = document.createElement('td');
      tdNum.className = 'col-num';
      tdNum.textContent = String(originalIndex + 1);
      tr.appendChild(tdNum);

      const tdName = document.createElement('td');
      tdName.className = 'col-name';
      tdName.textContent = contact.name;
      tr.appendChild(tdName);

      const tdHandle = document.createElement('td');
      tdHandle.className = 'col-handle handle-cell';
      tdHandle.textContent = '@' + contact.handle;
      tr.appendChild(tdHandle);

      const tdPreview = document.createElement('td');
      tdPreview.className = 'col-preview';
      const tag = document.createElement('span');
      tag.className = 'template-tag';
      tag.textContent = `Template #${tplInfo.slot}`;
      const previewBox = document.createElement('div');
      previewBox.className = 'preview-box';
      previewBox.textContent = renderedMsg;
      tdPreview.appendChild(tag);
      tdPreview.appendChild(previewBox);
      tr.appendChild(tdPreview);

      const tdStatus = document.createElement('td');
      tdStatus.className = 'col-status';
      const badge = document.createElement('span');
      badge.className = `status-badge ${contact.status === 'sent' ? 'sent' : 'pending'}`;
      badge.textContent = contact.status === 'sent' ? 'Sent' : 'Pending';
      tdStatus.appendChild(badge);
      tr.appendChild(tdStatus);

      const tdActions = document.createElement('td');
      tdActions.className = 'col-actions';
      const actionGroup = document.createElement('div');
      actionGroup.className = 'action-group';

      const openBtn = document.createElement('button');
      openBtn.className = 'btn btn-primary btn-sm btn-open-ig';
      openBtn.disabled = rem > 0;
      openBtn.textContent = rem > 0 ? `Wait ${rem}s...` : 'Copy & Open DM';
      openBtn.addEventListener('click', () => handleOpenInstagram(contact.id, renderedMsg));

      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'btn btn-secondary btn-sm';
      toggleBtn.textContent = contact.status === 'sent' ? 'Mark Pending' : 'Mark Sent';
      toggleBtn.addEventListener('click', () => handleToggleStatus(contact.id));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-ghost btn-sm';
      deleteBtn.title = 'Remove account';
      deleteBtn.textContent = '×';
      deleteBtn.addEventListener('click', () => handleDeleteContact(contact.id));

      actionGroup.appendChild(openBtn);
      actionGroup.appendChild(toggleBtn);
      actionGroup.appendChild(deleteBtn);
      tdActions.appendChild(actionGroup);
      tr.appendChild(tdActions);

      tbody.appendChild(tr);
    });
  }

  async function handleOpenInstagram(contactId, renderedMsg, bypassDailyLimit = false) {
    if (getRemainingCooldown() > 0) return;

    ensureTodayStats();
    if (!bypassDailyLimit && state.dailyStats.count >= state.settings.dailyLimit) {
      pendingSendAction = { contactId, renderedMsg };
      el.dailyLimitMessage.innerHTML =
        `You have already sent <strong>${state.dailyStats.count}</strong> DMs today ` +
        `(Daily Safety Limit: <strong>${state.settings.dailyLimit}</strong>). ` +
        `Stopping for today keeps your Instagram account safe.`;
      el.dailyLimitModal.classList.remove('hidden');
      return;
    }

    const contact = state.contacts.find((c) => c.id === contactId);
    if (!contact) return;

    copyToClipboard(renderedMsg);
    showToast(`Copied message for ${contact.name}! Paste & Send in Instagram.`);

    const url = Logic.buildInstagramDmUrl(contact.handle);
    window.open(url, '_blank', 'noopener,noreferrer');

    if (contact.status !== 'sent') {
      contact.status = 'sent';
    }
    state.batchCount += 1;
    state.dailyStats.count += 1;

    await saveState();
    renderTable();
    startCooldown();

    if (state.batchCount >= state.settings.batchLimit) {
      el.batchBreakMessage.innerHTML =
        `You have sent <strong>${state.batchCount}</strong> DMs in this batch. ` +
        `Please take a <strong>15–20 minute break</strong> before continuing to keep your Instagram account safe.`;
      el.batchBreakModal.classList.remove('hidden');
    }
  }

  async function handleToggleStatus(contactId) {
    const contact = state.contacts.find((c) => c.id === contactId);
    if (!contact) return;
    contact.status = contact.status === 'sent' ? 'pending' : 'sent';
    await saveState();
    renderTable();
  }

  async function handleDeleteContact(contactId) {
    state.contacts = state.contacts.filter((c) => c.id !== contactId);
    await saveState();
    renderTable();
  }

  async function importFromText(text) {
    const { contacts, skipped } = Logic.parseInstagramContactsText(text);
    if (contacts.length === 0) {
      showImportStatus(
        skipped.length > 0
          ? `No valid Instagram handles found (${skipped.length} line(s) skipped).`
          : 'Please paste at least one valid Instagram handle.',
        true
      );
      return;
    }

    const { unique, duplicateCount } = Logic.filterDuplicateHandles(state.contacts, contacts);
    if (unique.length === 0) {
      showImportStatus(
        `All ${duplicateCount} handle(s) are already in your list (duplicates skipped).`,
        true
      );
      return;
    }

    const newRows = unique.map((c) => ({
      id: generateId(),
      name: c.name,
      handle: c.handle,
      status: 'pending'
    }));

    state.contacts.push(...newRows);
    await saveState();
    renderTable();

    const parts = [];
    if (duplicateCount > 0) parts.push(`${duplicateCount} duplicate(s) skipped`);
    if (skipped.length > 0) parts.push(`${skipped.length} invalid skipped`);
    const extra = parts.length > 0 ? ` (${parts.join(', ')})` : '';
    showImportStatus(`Imported ${newRows.length} account(s)${extra}.`);
  }

  function bindEvents() {
    el.cooldownInput.addEventListener('change', async () => {
      const val = Math.max(0, Math.min(600, Number(el.cooldownInput.value) || 0));
      el.cooldownInput.value = String(val);
      state.settings.cooldownSeconds = val;
      await saveState();
    });

    el.batchLimitInput.addEventListener('change', async () => {
      const val = Math.max(1, Math.min(100, Number(el.batchLimitInput.value) || 10));
      el.batchLimitInput.value = String(val);
      state.settings.batchLimit = val;
      updateSummaryBar();
      await saveState();
    });

    el.dailyLimitInput.addEventListener('change', async () => {
      const val = Math.max(1, Math.min(300, Number(el.dailyLimitInput.value) || 30));
      el.dailyLimitInput.value = String(val);
      state.settings.dailyLimit = val;
      updateSummaryBar();
      await saveState();
    });

    el.sendNextPendingBtn.addEventListener('click', () => {
      const next = getNextPendingEntry();
      if (!next) return;
      const tplInfo = Logic.getTemplateForIndex(state.templates, next.index);
      const renderedMsg = Logic.renderMessage(tplInfo.text, next.contact.name);
      handleOpenInstagram(next.contact.id, renderedMsg);
    });

    el.importContactsBtn.addEventListener('click', () => {
      importFromText(el.contactPasteInput.value);
    });

    el.clearPasteBtn.addEventListener('click', () => {
      el.contactPasteInput.value = '';
      showImportStatus('');
    });

    el.csvFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const content = String(ev.target.result || '');
        await importFromText(content);
        el.csvFileInput.value = '';
      };
      reader.readAsText(file, 'utf-8');
    });

    el.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.tab);
        el.tabBtns.forEach((b) => b.classList.remove('active'));
        el.templateBoxes.forEach((box) => box.classList.remove('active'));
        btn.classList.add('active');
        if (el.templateBoxes[idx]) {
          el.templateBoxes[idx].classList.add('active');
        }
      });
    });

    el.templateBoxes.forEach((box, idx) => {
      box.addEventListener('input', async () => {
        state.templates[idx] = box.value;
        await saveState();
        renderTable();
      });
    });

    el.resetTemplatesBtn.addEventListener('click', async () => {
      state.templates = [...Logic.DEFAULT_TEMPLATES];
      syncInputsFromState();
      await saveState();
      renderTable();
    });

    el.filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        el.filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderTable();
      });
    });

    el.searchInput.addEventListener('input', () => {
      searchQuery = el.searchInput.value;
      renderTable();
    });

    el.resetSentBtn.addEventListener('click', async () => {
      state.contacts.forEach((c) => { c.status = 'pending'; });
      state.batchCount = 0;
      await saveState();
      renderTable();
    });

    el.clearAllBtn.addEventListener('click', async () => {
      if (!clearConfirmArmed) {
        clearConfirmArmed = true;
        el.clearAllBtn.textContent = 'Confirm Clear All?';
        clearConfirmTimeout = setTimeout(() => {
          clearConfirmArmed = false;
          el.clearAllBtn.textContent = 'Clear All';
        }, 3000);
        return;
      }

      clearTimeout(clearConfirmTimeout);
      clearConfirmArmed = false;
      el.clearAllBtn.textContent = 'Clear All';
      state.contacts = [];
      state.batchCount = 0;
      await saveState();
      renderTable();
    });

    el.ackBreakBtn.addEventListener('click', async () => {
      state.batchCount = 0;
      el.batchBreakModal.classList.add('hidden');
      await saveState();
      updateSummaryBar();
    });

    el.stopForTodayBtn.addEventListener('click', () => {
      pendingSendAction = null;
      el.dailyLimitModal.classList.add('hidden');
    });

    el.overrideDailyLimitBtn.addEventListener('click', () => {
      const action = pendingSendAction;
      pendingSendAction = null;
      el.dailyLimitModal.classList.add('hidden');
      if (action) {
        handleOpenInstagram(action.contactId, action.renderedMsg, true);
      }
    });
  }

  function buildTemplateUI() {
    el.templateTabs.innerHTML = '';
    el.templateEditors.innerHTML = '';
    el.tabBtns = [];
    el.templateBoxes = [];

    Logic.DEFAULT_TEMPLATES.forEach((_tpl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === 0 ? 'tab-btn active' : 'tab-btn';
      btn.dataset.tab = String(idx);
      btn.textContent = `#${idx + 1}`;
      el.templateTabs.appendChild(btn);
      el.tabBtns.push(btn);

      const box = document.createElement('textarea');
      box.className = idx === 0 ? 'template-box active' : 'template-box';
      box.id = `template${idx}`;
      box.rows = 8;
      el.templateEditors.appendChild(box);
      el.templateBoxes.push(box);
    });
  }

  async function init() {
    buildTemplateUI();
    await loadPersistedState();
    syncInputsFromState();
    bindEvents();
    renderTable();
    updateCooldownUI();
  }

  init();
})();
