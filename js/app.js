/* App coordinator for Platen Thai — keyboard, auto-typer, sheet stack, settings */
(function () {
  'use strict';

  const Thai = window.ThaiEngine;
  const STORAGE_KEY = 'platen_thai_state_v7';

  // Ensure Three.js loaded cleanly
  if (typeof THREE === 'undefined') {
    const fb = document.getElementById('fatal-banner');
    if (fb) fb.style.display = 'flex';
    return;
  }

  // Instantiate core modules
  const audio = new window.TypewriterAudio();
  const paper = new window.TypewriterPaper({
    paperStyle: 'cream',
    fontStyle: 'plex',
    spacingMode: 'natural',
    uniformMode: true
  });
  const canvas = document.getElementById('viewport');
  const scene = new window.TypewriterScene(canvas, paper, {
    colorway: 'black',
    onKeyClick: (keyDef) => handle3DKeyClick(keyDef)
  });

  // App state
  const state = {
    autoWrap: true,
    soundEnabled: true,
    soundMode: 'real',
    moveMode: false,
    clickLang: 'th', // language when clicking 3D keycaps directly
    shiftHeld: false,
    typingQueue: [],
    pendingManualQueue: [],
    typingTimer: null,
    timing: {
      charRandom: false,
      charFixed: 12,
      charMin: 6,
      charMax: 18,
      spaceRandom: true,
      spaceFixed: 0.5,
      spaceMin: 1.0,
      spaceMax: 3.0,
      newlineRandom: false,
      newlineFixed: 1.0,
      newlineMin: 0.8,
      newlineMax: 2.0
    },
    sheets: [],
    toastTimer: null,
    isFocused: true,
    settingsLoaded: false
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const hiddenInput = $('hidden-input');
  const statusLine = $('status-line');
  const statusInkDot = $('status-ink-dot');
  const statusInkText = $('status-ink-text');
  const statusLang = $('status-lang');
  const focusDot = $('focus-dot');
  const focusText = $('focus-text');
  const stackCount = $('stack-count');
  const settingsDrawer = $('settings-drawer');
  const pasteModal = $('paste-modal');
  const stackModal = $('stack-modal');
  const pasteTextarea = $('paste-textarea');
  const toastEl = $('toast');

  function showToast(msg, duration = 2200) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
  }

  function focusTyping() {
    if (isModalOpen()) return;
    try {
      hiddenInput.focus({ preventScroll: true });
    } catch (_) {
      hiddenInput.focus();
    }
    state.isFocused = true;
    updateStatus();
  }

  function isModalOpen() {
    return pasteModal.classList.contains('open') || stackModal.classList.contains('open');
  }

  function updateStatus() {
    const lineNum = paper.cursorLine + 1;
    const pct = Math.round(Math.min(100, paper.getCursorRatio() * 100));
    statusLine.textContent = `Line ${lineNum}/${paper.maxLines} • ${pct}%`;

    const inkDef = (window.INK_COLORS && window.INK_COLORS[paper.inkColor]) || { label: 'Black', hex: '#2b2723' };
    statusInkDot.classList.toggle('red', paper.inkColor === 'red');
    statusInkDot.style.background = inkDef.hex;
    statusInkText.textContent = inkDef.label;

    statusLang.textContent = state.clickLang === 'th' ? 'TH' : 'EN';
    stackCount.textContent = state.sheets.length > 0 ? ` (${state.sheets.length})` : '';

    focusDot.classList.toggle('paused', !state.isFocused || state.moveMode);
    focusText.textContent = state.moveMode
      ? 'Move Mode: Drag=Pan • WASD/QE • Click Move to type'
      : (state.isFocused ? 'Ready to type • Right-drag to pan' : 'Click to resume typing');
  }

  // Persistence
  function saveState() {
    try {
      const payload = {
        colorway: scene.colorwayKey,
        paperStyle: paper.paperStyle,
        fontStyle: paper.fontStyle,
        fontScale: paper.fontScale,
        spacingMode: paper.spacingMode,
        inkColor: paper.inkColor,
        boldMode: paper.boldMode,
        overtypeMode: paper.overtypeMode,
        uniformMode: paper.uniformMode,
        autoWrap: state.autoWrap,
        soundEnabled: state.soundEnabled,
        soundMode: state.soundMode,
        timing: Object.assign({}, state.timing),
        volume: audio.volume,
        clickLang: state.clickLang,
        currentDoc: paper.exportDocument(),
        sheets: state.sheets.slice(0, 24)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore quota errors
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (saved.colorway) scene.setColorway(saved.colorway);
      if (saved.paperStyle) paper.setPaperStyle(saved.paperStyle);
      if (saved.fontStyle) paper.setFontStyle(saved.fontStyle);
      if (typeof saved.fontScale === 'number') paper.setFontScale(saved.fontScale);
      if (saved.spacingMode) paper.setSpacingMode(saved.spacingMode);
      if (saved.inkColor) {
        paper.setInkColor(saved.inkColor);
        scene.setInkColor(saved.inkColor);
      }
      if (typeof saved.boldMode === 'boolean') paper.setBoldMode(saved.boldMode);
      if (typeof saved.overtypeMode === 'boolean') paper.setOvertypeMode(saved.overtypeMode);
      if (typeof saved.uniformMode === 'boolean') paper.setUniformMode(saved.uniformMode);
      if (typeof saved.autoWrap === 'boolean') state.autoWrap = saved.autoWrap;
      if (typeof saved.soundEnabled === 'boolean') {
        state.soundEnabled = saved.soundEnabled;
        audio.setEnabled(saved.soundEnabled);
      }
      if (saved.soundMode === 'real' || saved.soundMode === 'synth') {
        state.soundMode = saved.soundMode;
        audio.setMode(saved.soundMode);
      }
      if (saved.timing && typeof saved.timing === 'object') {
        Object.assign(state.timing, saved.timing);
      }
      if (typeof saved.volume === 'number') audio.setVolume(saved.volume);
      if (saved.clickLang === 'en' || saved.clickLang === 'th') state.clickLang = saved.clickLang;
      if (Array.isArray(saved.sheets)) state.sheets = saved.sheets;
      if (saved.currentDoc) {
        paper.loadDocument(saved.currentDoc);
        scene.syncCarriageImmediate();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function drainManualQueue() {
    while (!scene.isReturning() && state.pendingManualQueue.length > 0) {
      const next = state.pendingManualQueue.shift();
      if (next.type === 'return') {
        handleReturn();
      } else {
        handleTypeChar(next.ch, next.code, true);
      }
    }
  }

  // Core typing actions
  function handleTypeChar(ch, code = null, fromQueue = false) {
    // Queue rapid keystrokes while the carriage is physically flying back to the left margin
    if (!fromQueue && scene.isReturning()) {
      state.pendingManualQueue.push({ type: 'char', ch, code });
      return;
    }

    if (Thai.isThaiChar(ch)) {
      state.clickLang = 'th';
    } else if (/^[A-Za-z]$/.test(ch)) {
      state.clickLang = 'en';
    }

    const res = paper.typeChar(ch, { autoWrap: state.autoWrap });
    if (res.ignored) return;

    if (res.blockedByMargin) {
      audio.playMarginLock();
      showToast('Right margin — press Enter to return', 1400);
      return;
    }

    if (res.sheetFull) {
      audio.playMarginLock();
      stopAutoType();
      showToast('Sheet full — save to stack or start a New Sheet', 2500);
      return;
    }

    if (res.returned) {
      audio.playReturn();
      scene.triggerCarriageReturn(() => drainManualQueue());
      updateStatus();
      saveState();
      return;
    }

    // Trigger physical 3D key depression + steel typebar hammer + cloth ribbon!
    scene.triggerKeyStrike(code, ch, {
      isDeadKey: res.isDeadKey,
      isSpace: res.isSpace
    });

    if (res.isSpace) {
      audio.playSpace();
    } else {
      audio.playKey(res.isDeadKey);
    }

    if (res.ringBell) {
      setTimeout(() => audio.playBell(), 35);
    }

    updateStatus();
    saveState();
  }

  function handleReturn(onComplete) {
    if (scene.isReturning()) {
      state.pendingManualQueue.push({ type: 'return' });
      return 0;
    }
    const res = paper.newLine();
    if (res.sheetFull) {
      audio.playMarginLock();
      stopAutoType();
      showToast('End of sheet — click New Sheet to feed fresh paper', 2400);
      return 0;
    }
    scene.triggerKeyStrike('Enter', '\n', { isSpace: true, isReturn: true });
    audio.playReturn();
    const durMs = scene.triggerCarriageReturn(() => {
      if (typeof onComplete === 'function') onComplete();
      drainManualQueue();
    });
    updateStatus();
    saveState();
    return durMs;
  }

  function handleBackspace() {
    const res = paper.backspace();
    if (res.blockedOvertype) {
      audio.playMarginLock();
      showToast('Overtype mode ON (disable in Settings to erase)', 1800);
      return;
    }
    audio.playBackspace();
    scene.triggerKeyStrike(null, ' ', { isSpace: true });
    updateStatus();
    saveState();
  }

  function handle3DKeyClick(keyDef) {
    if (!keyDef) return;
    focusTyping();
    if (keyDef.isLever || keyDef.code === 'Enter') {
      handleReturn();
      return;
    }
    if (keyDef.code === 'Space') {
      handleTypeChar(' ', 'Space');
      return;
    }
    if (keyDef.code === 'ShiftLeft') {
      state.shiftHeld = !state.shiftHeld;
      showToast(state.shiftHeld ? 'Shift ON' : 'Shift OFF', 900);
      return;
    }
    let ch;
    if (state.clickLang === 'th') {
      ch = state.shiftHeld ? (keyDef.thShift || keyDef.th) : keyDef.th;
    } else {
      ch = state.shiftHeld ? (keyDef.enShift || keyDef.en) : (keyDef.en || '').toLowerCase();
    }
    if (ch) handleTypeChar(ch, keyDef.code);
    if (state.shiftHeld) state.shiftHeld = false;
  }

  // Auto-typer (custom text + custom CPS speed + uniform or natural rhythm!)
  function stopAutoType() {
    state.autoTypeRunId = (state.autoTypeRunId || 0) + 1;
    clearTimeout(state.typingTimer);
    state.typingTimer = null;
    state.typingQueue = [];
    const btn = $('btn-autotype');
    if (btn) btn.textContent = 'Demo';
  }

  function pickRange(minVal, maxVal) {
    const lo = Math.min(minVal, maxVal);
    const hi = Math.max(minVal, maxVal);
    return lo + Math.random() * (hi - lo);
  }

  function startAutoType(text, opts = {}) {
    stopAutoType();
    if (opts.clearFirst) {
      paper.clearSheet();
      scene.syncCarriageImmediate();
    }
    const clean = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    state.typingQueue = Array.from(clean);
    const btn = $('btn-autotype');
    if (btn) btn.textContent = 'Stop ■';

    const tCfg = opts.timing || state.timing;

    const charDelayMs = () => {
      if (tCfg.charRandom) {
        const cps = Math.max(0.05, pickRange(tCfg.charMin, tCfg.charMax));
        return 1000 / cps;
      }
      return 1000 / Math.max(0.05, tCfg.charFixed || 12);
    };

    const spaceDelayMs = () => {
      if (tCfg.spaceRandom) {
        return Math.max(0, pickRange(tCfg.spaceMin, tCfg.spaceMax) * 1000);
      }
      return Math.max(0, (tCfg.spaceFixed != null ? tCfg.spaceFixed : 0.5) * 1000);
    };

    const newlineDelayMs = () => {
      if (tCfg.newlineRandom) {
        return Math.max(0, pickRange(tCfg.newlineMin, tCfg.newlineMax) * 1000);
      }
      return Math.max(0, (tCfg.newlineFixed != null ? tCfg.newlineFixed : 1.0) * 1000);
    };

    const step = () => {
      if (!state.typingQueue.length) {
        stopAutoType();
        showToast('Finished typing!');
        return;
      }
      const ch = state.typingQueue.shift();
      let delay;
      if (ch === '\n') {
        const extraPause = newlineDelayMs();
        const myRunId = state.autoTypeRunId;
        const returnDur = handleReturn(() => {
          if (state.autoTypeRunId !== myRunId) return;
          if (!state.typingQueue.length) {
            stopAutoType();
            showToast('Finished typing!');
            return;
          }
          // Wait for user's configured New Line Pause AFTER the physical carriage finishes landing!
          state.typingTimer = setTimeout(step, extraPause);
        });
        if (!returnDur) {
          state.typingTimer = setTimeout(step, extraPause);
        }
        return;
      } else if (ch === ' ') {
        handleTypeChar(ch);
        delay = spaceDelayMs();
      } else {
        handleTypeChar(ch);
        delay = charDelayMs();
      }
      state.typingTimer = setTimeout(step, delay);
    };

    step();
  }

  function stampInstant(text, clearFirst = false, opts = {}) {
    stopAutoType();
    if (clearFirst) {
      paper.clearSheet();
    }
    const chars = Array.from(text.replace(/\r\n/g, '\n').replace(/\r/g, '\n'));
    for (const ch of chars) {
      if (ch === '\n') {
        const res = paper.newLine();
        if (res.sheetFull) break;
      } else {
        const res = paper.typeChar(ch, { autoWrap: true });
        if (res.sheetFull) break;
      }
    }
    scene.syncCarriageImmediate();
    if (!opts.silent) {
      audio.playPaperFeed();
      showToast('Text stamped onto paper!');
    }
    updateStatus();
    saveState();
  }

  // Sheet Stack management
  function archiveCurrentSheet(silent = false) {
    if (!paper.hasContent()) return false;
    state.sheets.unshift(paper.exportDocument());
    if (state.sheets.length > 24) state.sheets.length = 24;
    saveState();
    updateStatus();
    if (!silent) showToast('Saved sheet to stack');
    return true;
  }

  function newSheet() {
    stopAutoType();
    if (paper.hasContent()) {
      archiveCurrentSheet(true);
    }
    paper.clearSheet();
    scene.triggerPaperFeedReset();
    audio.playPaperFeed();
    updateStatus();
    saveState();
    showToast('Fresh sheet loaded (previous saved to stack)');
    focusTyping();
  }

  function renderStackModal() {
    const container = $('stack-list');
    container.innerHTML = '';
    if (!state.sheets.length) {
      container.innerHTML = '<div style="color:var(--text-muted);font-size:13px;padding:18px 0;text-align:center;">No saved sheets yet. Finish a page and click <b>New Sheet</b> or <b>Save</b>!</div>';
      return;
    }

    state.sheets.forEach((doc, idx) => {
      const item = document.createElement('div');
      item.className = 'stack-item';
      const firstLine = (doc.plainText || '').split('\n').find(l => l.trim().length > 0) || '(Empty sheet)';
      const dateStr = doc.savedAt ? new Date(doc.savedAt).toLocaleString() : '';

      const preview = document.createElement('div');
      preview.className = 'stack-preview';
      preview.innerHTML = `<div class="stack-title"></div><div class="stack-meta">${dateStr}</div>`;
      preview.querySelector('.stack-title').textContent = firstLine;

      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '6px';

      const loadBtn = document.createElement('button');
      loadBtn.className = 'btn btn-primary';
      loadBtn.textContent = 'Load';
      loadBtn.onclick = () => {
        stopAutoType();
        paper.loadDocument(doc);
        scene.syncCarriageImmediate();
        syncControlsFromState();
        stackModal.classList.remove('open');
        updateStatus();
        focusTyping();
      };

      const delBtn = document.createElement('button');
      delBtn.className = 'btn';
      delBtn.textContent = '✕';
      delBtn.title = 'Delete sheet';
      delBtn.onclick = () => {
        state.sheets.splice(idx, 1);
        saveState();
        renderStackModal();
        updateStatus();
      };

      actions.appendChild(loadBtn);
      actions.appendChild(delBtn);
      item.appendChild(preview);
      item.appendChild(actions);
      container.appendChild(item);
    });
  }

  function downloadPNG() {
    const url = paper.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `platen-thai-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Downloaded high-res PNG!');
  }

  function copyPlainText() {
    const text = paper.getPlainText();
    if (!text.trim()) {
      showToast('Sheet is empty');
      return;
    }
    navigator.clipboard.writeText(text)
      .then(() => showToast('Copied Thai/English text to clipboard!'))
      .catch(() => showToast('Clipboard unavailable — try Paste modal'));
  }

  function printSheet() {
    const url = paper.toDataURL('image/png');
    const w = window.open('', '_blank');
    if (!w) {
      showToast('Popup blocked — download PNG to print');
      return;
    }
    w.document.write(`<!doctype html><html><head><title>Platen Thai Sheet</title><style>body{margin:0;display:flex;justify-content:center;background:#fff}img{max-width:100%;height:auto}@page{margin:0}</style></head><body><img src="${url}" onload="window.print()"></body></html>`);
    w.document.close();
  }

  // Sync drawer UI controls with current state
  function syncControlsFromState() {
    document.querySelectorAll('.swatch[data-colorway]').forEach(el => {
      el.classList.toggle('active', el.dataset.colorway === scene.colorwayKey);
    });
    document.querySelectorAll('[data-paper]').forEach(el => {
      el.classList.toggle('active', el.dataset.paper === paper.paperStyle);
    });
    document.querySelectorAll('[data-spacing]').forEach(el => {
      el.classList.toggle('active', el.dataset.spacing === paper.spacingMode);
    });
    document.querySelectorAll('[data-ink]').forEach(el => {
      el.classList.toggle('active', el.dataset.ink === paper.inkColor);
    });
    document.querySelectorAll('[data-soundmode]').forEach(el => {
      el.classList.toggle('active', el.dataset.soundmode === state.soundMode);
    });
    const fontSel = $('font-select');
    if (fontSel) fontSel.value = paper.fontStyle;
    const sizeSl = $('size-slider');
    if (sizeSl) sizeSl.value = String(paper.fontScale);
    const sizeLb = $('size-label');
    if (sizeLb) sizeLb.textContent = `${Math.round(paper.fontScale * 100)}%`;
    const tb = $('toggle-bold');
    if (tb) tb.checked = paper.boldMode;
    const db = $('demo-bold-text');
    if (db) db.checked = paper.boldMode;
    const tu = $('toggle-uniform');
    if (tu) tu.checked = paper.uniformMode;
    $('toggle-overtype').checked = paper.overtypeMode;
    $('toggle-autowrap').checked = state.autoWrap;
    $('toggle-sound').checked = state.soundEnabled;
    $('volume-slider').value = String(audio.volume);
    $('btn-sound').textContent = state.soundEnabled ? '🔊' : '🔇';
    $('btn-ink').classList.toggle('active', paper.inkColor !== 'black');
    $('btn-move').classList.toggle('active', state.moveMode);
    // Sync all 3 uncapped timing cards (Character / Spacebar / New Line)
    const t = state.timing;
    ['char', 'space', 'newline'].forEach((prefix) => {
      const randEl = $(`demo-${prefix}-random`);
      const fixedRow = $(`demo-${prefix}-fixed-row`);
      const rangeRow = $(`demo-${prefix}-range-row`);
      const fixedEl = $(`demo-${prefix}-fixed`);
      const minEl = $(`demo-${prefix}-min`);
      const maxEl = $(`demo-${prefix}-max`);
      const isRand = Boolean(t[`${prefix}Random`]);
      if (randEl) randEl.checked = isRand;
      if (fixedRow) fixedRow.style.display = isRand ? 'none' : 'flex';
      if (rangeRow) rangeRow.style.display = isRand ? 'flex' : 'none';
      if (fixedEl) fixedEl.value = String(t[`${prefix}Fixed`]);
      if (minEl) minEl.value = String(t[`${prefix}Min`]);
      if (maxEl) maxEl.value = String(t[`${prefix}Max`]);
    });

    const uText = $('demo-uniform-text');
    if (uText) uText.checked = paper.uniformMode;
  }

  // Keyboard bindings (works cleanly with Thai Kedmanee, Pattachote, English, mobile!)
  window.addEventListener('keydown', (e) => {
    if (isModalOpen()) {
      if (e.key === 'Escape') {
        pasteModal.classList.remove('open');
        stackModal.classList.remove('open');
        focusTyping();
      }
      return;
    }

    if (e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT')) {
      if (e.target.id !== 'hidden-input') return;
    }

    // When Move mode is active or Alt is held, let WASD/QE fly the camera instead of typing!
    if (state.moveMode || e.altKey) {
      if (['w', 'a', 's', 'd', 'q', 'e'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        return;
      }
    }

    // Stop auto-typing if user starts typing manually
    if (state.typingQueue.length > 0 && !e.metaKey && !e.ctrlKey && e.key !== 'Shift') {
      stopAutoType();
    }

    if (e.key === 'Escape') {
      settingsDrawer.classList.remove('open');
      return;
    }

    // Allow Ctrl+V / Cmd+V paste!
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
      return;
    }

    // Shortcut Ctrl/Cmd+C copies full sheet text when nothing selected
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      copyPlainText();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Shift' || e.key === 'CapsLock' || e.key === 'Dead' || e.key === 'Process') {
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      handleReturn();
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      handleTypeChar(' ', 'Space');
      handleTypeChar(' ', 'Space');
      handleTypeChar(' ', 'Space');
      return;
    }

    // Printable single Unicode character (English, Thai consonants, Thai vowels, tone marks!)
    if (Array.from(e.key).length === 1) {
      e.preventDefault();
      handleTypeChar(e.key, e.code);
    }
  });

  // Fallback for IME / mobile / virtual keyboards inserting via hidden textarea
  hiddenInput.addEventListener('compositionend', (e) => {
    const val = e.data || hiddenInput.value;
    hiddenInput.value = '';
    if (!val) return;
    for (const ch of Array.from(val)) {
      handleTypeChar(ch);
    }
  });

  // Support pasting Thai or English text right onto the typewriter!
  window.addEventListener('paste', (e) => {
    if (isModalOpen()) return;
    const text = (e.clipboardData || window.clipboardData).getData('text');
    if (!text) return;
    e.preventDefault();
    if (text.length > 60) {
      pasteTextarea.value = text;
      pasteModal.classList.add('open');
    } else {
      startAutoType(text);
    }
  });

  // Wire Top Bar Controls
  document.querySelectorAll('[data-cam]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cam]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      scene.setCameraPreset(btn.dataset.cam);
      focusTyping();
    });
  });

  $('btn-move').addEventListener('click', () => {
    state.moveMode = !state.moveMode;
    scene.setMoveMode(state.moveMode);
    syncControlsFromState();
    updateStatus();
    showToast(state.moveMode ? 'Move mode ON: Drag=Pan, WASD/QE=Move' : 'Move mode OFF: Ready to type', 1800);
  });

  $('btn-ink').addEventListener('click', () => {
    const keys = Object.keys(window.INK_COLORS || { black: 1, red: 1 });
    const cur = keys.indexOf(paper.inkColor);
    const next = keys[(cur + 1) % keys.length];
    paper.setInkColor(next);
    scene.setInkColor(next);
    syncControlsFromState();
    updateStatus();
    saveState();
    const label = (window.INK_COLORS && window.INK_COLORS[next]) ? window.INK_COLORS[next].label : next;
    showToast(`Ribbon: ${label} ink`, 1100);
    focusTyping();
  });

  $('btn-autotype').addEventListener('click', () => {
    if (state.typingQueue.length > 0) {
      stopAutoType();
      showToast('Auto-type stopped');
      return;
    }
    if (!pasteTextarea.value.trim()) {
      pasteTextarea.value = Thai.SAMPLES[0].text;
    }
    syncControlsFromState();
    pasteModal.classList.add('open');
    pasteTextarea.focus();
  });

  $('btn-new').addEventListener('click', newSheet);

  $('btn-stack').addEventListener('click', () => {
    renderStackModal();
    stackModal.classList.add('open');
  });

  $('btn-sound').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    audio.setEnabled(state.soundEnabled);
    syncControlsFromState();
    saveState();
    showToast(state.soundEnabled ? 'Sound ON' : 'Sound muted', 1000);
    focusTyping();
  });

  $('btn-settings').addEventListener('click', () => {
    settingsDrawer.classList.toggle('open');
  });

  $('btn-lang').addEventListener('click', () => {
    state.clickLang = state.clickLang === 'th' ? 'en' : 'th';
    updateStatus();
    saveState();
    showToast(`3D key-click legend: ${state.clickLang.toUpperCase()}`, 1200);
    focusTyping();
  });

  $('focus-pill').addEventListener('click', focusTyping);

  // Settings Drawer controls
  document.querySelectorAll('.swatch[data-colorway]').forEach(el => {
    el.addEventListener('click', () => {
      scene.setColorway(el.dataset.colorway);
      syncControlsFromState();
      saveState();
    });
  });

  document.querySelectorAll('[data-paper]').forEach(el => {
    el.addEventListener('click', () => {
      paper.setPaperStyle(el.dataset.paper);
      syncControlsFromState();
      saveState();
    });
  });

  document.querySelectorAll('[data-spacing]').forEach(el => {
    el.addEventListener('click', () => {
      paper.setSpacingMode(el.dataset.spacing);
      scene.syncCarriageImmediate();
      syncControlsFromState();
      saveState();
    });
  });

  document.querySelectorAll('[data-ink]').forEach(el => {
    el.addEventListener('click', () => {
      paper.setInkColor(el.dataset.ink);
      scene.setInkColor(el.dataset.ink);
      syncControlsFromState();
      updateStatus();
      saveState();
    });
  });

  $('font-select').addEventListener('change', (e) => {
    paper.setFontStyle(e.target.value);
    scene.syncCarriageImmediate();
    saveState();
    showToast(`Font: ${e.target.options[e.target.selectedIndex].text}`, 1200);
  });

  $('size-slider').addEventListener('input', (e) => {
    const scale = parseFloat(e.target.value);
    paper.setFontScale(scale);
    scene.syncCarriageImmediate();
    const sizeLb = $('size-label');
    if (sizeLb) sizeLb.textContent = `${Math.round(scale * 100)}%`;
    updateStatus();
    saveState();
  });

  $('toggle-overtype').addEventListener('change', (e) => {
    paper.setOvertypeMode(e.target.checked);
    saveState();
  });

  $('toggle-autowrap').addEventListener('change', (e) => {
    state.autoWrap = e.target.checked;
    saveState();
  });

  $('toggle-sound').addEventListener('change', (e) => {
    state.soundEnabled = e.target.checked;
    audio.setEnabled(state.soundEnabled);
    syncControlsFromState();
    saveState();
  });

  $('volume-slider').addEventListener('input', (e) => {
    audio.setVolume(parseFloat(e.target.value));
    saveState();
  });

  $('btn-export-png').addEventListener('click', downloadPNG);
  $('btn-copy-text').addEventListener('click', copyPlainText);
  $('btn-print').addEventListener('click', printSheet);

  // Paste & Samples modal
  const sampleChips = $('sample-chips');
  Thai.SAMPLES.forEach(s => {
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.textContent = s.label;
    chip.onclick = () => { pasteTextarea.value = s.text; };
    sampleChips.appendChild(chip);
  });

  document.querySelectorAll('[data-soundmode]').forEach(el => {
    el.addEventListener('click', () => {
      state.soundMode = el.dataset.soundmode;
      audio.setMode(state.soundMode);
      syncControlsFromState();
      saveState();
      showToast(state.soundMode === 'real' ? 'Sound: Real Recorded' : 'Sound: Synthesized', 1200);
    });
  });

  $('toggle-bold').addEventListener('change', (e) => {
    paper.setBoldMode(e.target.checked);
    syncControlsFromState();
    saveState();
    showToast(e.target.checked ? 'Bold text ON' : 'Bold text OFF', 1000);
  });

  $('toggle-uniform').addEventListener('change', (e) => {
    paper.setUniformMode(e.target.checked);
    syncControlsFromState();
    saveState();
  });

  // Wire all 3 timing controls (Random toggle + uncapped fixed/min/max inputs)
  const bindTiming = (prefix) => {
    $(`demo-${prefix}-random`).addEventListener('change', (e) => {
      state.timing[`${prefix}Random`] = e.target.checked;
      syncControlsFromState();
      saveState();
    });
    ['fixed', 'min', 'max'].forEach((k) => {
      const cap = k[0].toUpperCase() + k.slice(1);
      $(`demo-${prefix}-${k}`).addEventListener('input', (e) => {
        const v = parseFloat(e.target.value);
        if (!Number.isNaN(v)) {
          state.timing[`${prefix}${cap}`] = Math.max(prefix === 'char' ? 0.05 : 0, v);
          saveState();
        }
      });
    });
  };
  ['char', 'space', 'newline'].forEach(bindTiming);

  $('demo-bold-text').addEventListener('change', (e) => {
    paper.setBoldMode(e.target.checked);
    syncControlsFromState();
    saveState();
  });

  $('demo-uniform-text').addEventListener('change', (e) => {
    paper.setUniformMode(e.target.checked);
    syncControlsFromState();
    saveState();
  });

  $('btn-paste-close').addEventListener('click', () => { pasteModal.classList.remove('open'); focusTyping(); });
  $('btn-paste-type').addEventListener('click', () => {
    const text = pasteTextarea.value;
    if (!text) return;
    const clearFirst = $('demo-clear-first').checked;
    pasteModal.classList.remove('open');
    startAutoType(text, {
      clearFirst,
      timing: Object.assign({}, state.timing)
    });
    focusTyping();
  });
  $('btn-paste-instant').addEventListener('click', () => {
    const text = pasteTextarea.value;
    if (!text) return;
    const clearFirst = $('demo-clear-first').checked;
    pasteModal.classList.remove('open');
    stampInstant(text, clearFirst);
    focusTyping();
  });

  // Stack modal
  $('btn-stack-close').addEventListener('click', () => { stackModal.classList.remove('open'); focusTyping(); });
  $('btn-save-now').addEventListener('click', () => {
    if (archiveCurrentSheet(false)) renderStackModal();
    else showToast('Nothing to save yet');
  });

  // Close modals on backdrop click
  [pasteModal, stackModal].forEach(m => {
    m.addEventListener('click', (e) => {
      if (e.target === m) {
        m.classList.remove('open');
        focusTyping();
      }
    });
  });

  // Initialize state + welcome Thai sample on very first visit!
  const hadSaved = loadState();
  syncControlsFromState();
  updateStatus();

  if (!hadSaved || !paper.hasContent()) {
    // Stamp a gorgeous subtle starter Thai greeting showcasing flawless stacked vowels & tones
    stampInstant([
      'สวัสดีครับ — Platen Thai (แท่นพิมพ์)',
      'พิมพ์ภาษาไทยได้ทันที สระ-วรรณยุกต์ไม่เพี้ยน',
      'ทดสอบ: น้ำแข็ง • ปั้นดิน • ฝีมือ • ญี่ปุ่น • ฐิติ',
      ''
    ].join('\n'), true, { silent: true });
  }

  // Re-render cleanly once Google Fonts (IBM Plex Sans Thai / Noto Serif Thai / Sarabun) finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      paper.renderAll();
      scene.syncCarriageImmediate();
    });
  }

  // Allow optional ?cam=overview|write|paper query param
  const urlCam = new URLSearchParams(window.location.search).get('cam');
  if (urlCam && ['write', 'overview', 'paper', 'side'].includes(urlCam)) {
    scene.setCameraPreset(urlCam, true);
    document.querySelectorAll('[data-cam]').forEach(b => b.classList.toggle('active', b.dataset.cam === urlCam));
  }

  focusTyping();
})();
