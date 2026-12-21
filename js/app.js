/* App coordinator for Platen Thai — keyboard, auto-typer, sheet stack, settings */
(function () {
  'use strict';

  const Thai = window.ThaiEngine;
  const STORAGE_KEY = 'platen_thai_state_v4';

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
    typingTimer: null,
    demoCPS: 12,
    demoSpaceSec: 0.5,
    demoRandomSpace: true,
    demoNewlineSec: 1.0,
    demoUniformRhythm: true,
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

    statusInkDot.classList.toggle('red', paper.inkColor === 'red');
    statusInkText.textContent = paper.inkColor === 'red' ? 'Red' : 'Black';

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
        spacingMode: paper.spacingMode,
        inkColor: paper.inkColor,
        overtypeMode: paper.overtypeMode,
        uniformMode: paper.uniformMode,
        autoWrap: state.autoWrap,
        soundEnabled: state.soundEnabled,
        soundMode: state.soundMode,
        demoCPS: state.demoCPS,
        demoSpaceSec: state.demoSpaceSec,
        demoRandomSpace: state.demoRandomSpace,
        demoNewlineSec: state.demoNewlineSec,
        demoUniformRhythm: state.demoUniformRhythm,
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
      if (saved.spacingMode) paper.setSpacingMode(saved.spacingMode);
      if (saved.inkColor) {
        paper.setInkColor(saved.inkColor);
        scene.setInkColor(saved.inkColor);
      }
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
      if (typeof saved.demoCPS === 'number') state.demoCPS = saved.demoCPS;
      if (typeof saved.demoSpaceSec === 'number') state.demoSpaceSec = saved.demoSpaceSec;
      if (typeof saved.demoRandomSpace === 'boolean') state.demoRandomSpace = saved.demoRandomSpace;
      if (typeof saved.demoNewlineSec === 'number') state.demoNewlineSec = saved.demoNewlineSec;
      if (typeof saved.demoUniformRhythm === 'boolean') state.demoUniformRhythm = saved.demoUniformRhythm;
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

  // Core typing actions
  function handleTypeChar(ch, code = null) {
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
      scene.triggerCarriageReturn();
      audio.playReturn();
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

  function handleReturn() {
    const res = paper.newLine();
    if (res.sheetFull) {
      audio.playMarginLock();
      stopAutoType();
      showToast('End of sheet — click New Sheet to feed fresh paper', 2400);
      return;
    }
    scene.triggerKeyStrike('Enter', '\n', { isSpace: true });
    scene.triggerCarriageReturn();
    audio.playReturn();
    updateStatus();
    saveState();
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
    clearTimeout(state.typingTimer);
    state.typingTimer = null;
    state.typingQueue = [];
    const btn = $('btn-autotype');
    if (btn) btn.textContent = 'Demo';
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

    const cps = Math.max(2, Math.min(35, opts.cps || state.demoCPS || 12));
    const baseDelay = 1000 / cps;
    const uniformRhythm = opts.uniformRhythm !== undefined ? opts.uniformRhythm : state.demoUniformRhythm;
    const spaceSec = opts.spaceSec !== undefined ? opts.spaceSec : state.demoSpaceSec;
    const randomSpace = opts.randomSpace !== undefined ? opts.randomSpace : state.demoRandomSpace;
    const newlineSec = opts.newlineSec !== undefined ? opts.newlineSec : state.demoNewlineSec;

    const step = () => {
      if (!state.typingQueue.length) {
        stopAutoType();
        showToast('Finished typing!');
        return;
      }
      const ch = state.typingQueue.shift();
      let delay = baseDelay;
      if (ch === '\n') {
        handleReturn();
        delay = Math.max(150, newlineSec * 1000);
      } else if (ch === ' ') {
        handleTypeChar(ch);
        if (randomSpace) {
          // Fresh random pause between 1.0s and 3.0s EVERY single spacebar!
          delay = 1000 + Math.random() * 2000;
        } else {
          delay = Math.max(baseDelay, spaceSec * 1000);
        }
      } else {
        handleTypeChar(ch);
        if (!uniformRhythm) {
          if (Thai.isCombiningMark(ch)) {
            delay = baseDelay * 0.65;
          } else if (/[.,!?—]/.test(ch)) {
            delay = baseDelay * (1.8 + Math.random() * 0.7);
          } else {
            delay = baseDelay * (0.78 + Math.random() * 0.55);
          }
        }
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
    $('toggle-uniform').checked = paper.uniformMode;
    $('toggle-overtype').checked = paper.overtypeMode;
    $('toggle-autowrap').checked = state.autoWrap;
    $('toggle-sound').checked = state.soundEnabled;
    $('volume-slider').value = String(audio.volume);
    $('btn-sound').textContent = state.soundEnabled ? '🔊' : '🔇';
    $('btn-ink').classList.toggle('active', paper.inkColor === 'red');
    $('btn-move').classList.toggle('active', state.moveMode);
    $('demo-speed-slider').value = String(state.demoCPS);
    $('demo-speed-label').textContent = `${state.demoCPS} chars/sec`;
    $('demo-space-slider').value = String(state.demoSpaceSec);
    $('demo-space-slider').disabled = state.demoRandomSpace;
    $('demo-space-label').textContent = state.demoRandomSpace
      ? '1.0–3.0s random'
      : `${state.demoSpaceSec.toFixed(1)}s`;
    $('demo-newline-slider').value = String(state.demoNewlineSec);
    $('demo-newline-label').textContent = `${state.demoNewlineSec.toFixed(1)}s`;
    $('demo-random-space').checked = state.demoRandomSpace;
    $('demo-uniform-rhythm').checked = state.demoUniformRhythm;
    $('demo-uniform-text').checked = paper.uniformMode;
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
    const next = paper.inkColor === 'red' ? 'black' : 'red';
    paper.setInkColor(next);
    scene.setInkColor(next);
    syncControlsFromState();
    updateStatus();
    saveState();
    showToast(next === 'red' ? 'Ribbon: Red ink' : 'Ribbon: Black ink', 1100);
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

  $('toggle-uniform').addEventListener('change', (e) => {
    paper.setUniformMode(e.target.checked);
    syncControlsFromState();
    saveState();
  });

  $('demo-speed-slider').addEventListener('input', (e) => {
    state.demoCPS = parseInt(e.target.value, 10);
    $('demo-speed-label').textContent = `${state.demoCPS} chars/sec`;
    saveState();
  });

  $('demo-space-slider').addEventListener('input', (e) => {
    state.demoSpaceSec = parseFloat(e.target.value);
    if (!state.demoRandomSpace) {
      $('demo-space-label').textContent = `${state.demoSpaceSec.toFixed(1)}s`;
    }
    saveState();
  });

  $('demo-newline-slider').addEventListener('input', (e) => {
    state.demoNewlineSec = parseFloat(e.target.value);
    $('demo-newline-label').textContent = `${state.demoNewlineSec.toFixed(1)}s`;
    saveState();
  });

  $('demo-random-space').addEventListener('change', (e) => {
    state.demoRandomSpace = e.target.checked;
    syncControlsFromState();
    saveState();
  });

  $('demo-uniform-rhythm').addEventListener('change', (e) => {
    state.demoUniformRhythm = e.target.checked;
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
      cps: state.demoCPS,
      spaceSec: state.demoSpaceSec,
      randomSpace: state.demoRandomSpace,
      newlineSec: state.demoNewlineSec,
      uniformRhythm: state.demoUniformRhythm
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
