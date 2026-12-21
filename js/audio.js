/* Real Recorded Mechanical Typewriter Audio Engine (local MP3 pool — zero CORS on file://!)
   Includes procedural Web Audio synthesizer as optional alternative / fallback.
   Audio samples: open-source recordings from orhun/daktilo (MIT / Apache-2.0). */
(function (global) {
  'use strict';

  const SOUND_FILES = {
    key: 'sounds/keystroke.mp3',
    space: 'sounds/keydown.mp3',
    dead: 'sounds/keyup.mp3',
    backspace: 'sounds/derase.mp3',
    ret: 'sounds/newline.mp3',
    bell: 'sounds/ding.mp3'
  };

  class TypewriterAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.enabled = true;
      this.mode = 'real'; // 'real' | 'synth'
      this.volume = 0.80;
      this.noiseBuffer = null;

      // Preloaded HTMLAudioElement pools (polyphonic, instant, works natively on file://)
      this.pools = {};
      this.poolIdx = {};
      this._initRealPools();
    }

    _initRealPools() {
      const sizes = { key: 10, space: 4, dead: 6, backspace: 4, ret: 3, bell: 3 };
      Object.keys(SOUND_FILES).forEach((name) => {
        const count = sizes[name] || 4;
        const arr = [];
        for (let i = 0; i < count; i++) {
          const el = new Audio(SOUND_FILES[name]);
          el.preload = 'auto';
          el.volume = this.volume;
          arr.push(el);
        }
        this.pools[name] = arr;
        this.poolIdx[name] = 0;
      });
    }

    _playReal(name, opts = {}) {
      if (!this.enabled) return false;
      const pool = this.pools[name];
      if (!pool || !pool.length) return false;

      const idx = this.poolIdx[name] % pool.length;
      this.poolIdx[name] = idx + 1;
      const el = pool[idx];

      try {
        el.currentTime = 0;
        const gain = opts.gain != null ? opts.gain : 1.0;
        el.volume = Math.max(0, Math.min(1, this.volume * gain));
        if ('preservesPitch' in el) el.preservesPitch = false;
        el.playbackRate = opts.rate != null ? opts.rate : 1.0;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
        return true;
      } catch (_) {
        return false;
      }
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.ctx.destination);
        this._buildNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
    }

    setMode(mode) {
      this.mode = mode === 'synth' ? 'synth' : 'real';
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
      }
    }

    _buildNoiseBuffer() {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * 0.35);
      const buf = this.ctx.createBuffer(1, len, rate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    _noiseBurst(start, duration, freq, q, gainPeak, filterType = 'bandpass') {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(freq, start);
      filter.Q.setValueAtTime(q, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainPeak, start + 0.0025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);

      src.start(start, Math.random() * 0.15, duration + 0.01);
    }

    _tone(start, duration, freqStart, freqEnd, gainPeak, type = 'triangle') {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, start + duration);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(gainPeak, start + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(this.master);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    /** Real mechanical key strike hitting rubber platen */
    playKey(isDeadKey = false) {
      if (!this.enabled) return;
      if (this.mode === 'real') {
        const rate = isDeadKey
          ? 1.06 + Math.random() * 0.10
          : 0.94 + Math.random() * 0.13;
        const gain = isDeadKey ? 0.68 : 0.96;
        if (this._playReal('key', { rate, gain })) return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const jitter = 0.88 + Math.random() * 0.24;
      if (isDeadKey) {
        this._noiseBurst(now, 0.028, 3200 * jitter, 2.2, 0.42);
        this._tone(now, 0.032, 340 * jitter, 145, 0.26, 'triangle');
      } else {
        this._noiseBurst(now, 0.032, 2400 * jitter, 1.4, 0.52);
        this._tone(now, 0.052, 210 * jitter, 78, 0.44, 'triangle');
        this._noiseBurst(now + 0.012, 0.024, 4800 * jitter, 2.6, 0.22);
      }
    }

    /** Real deep spacebar mechanical thump */
    playSpace() {
      if (!this.enabled) return;
      if (this.mode === 'real') {
        if (this._playReal('space', { rate: 0.94 + Math.random() * 0.10, gain: 0.85 })) return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      this._noiseBurst(now, 0.045, 880, 1.0, 0.44);
      this._tone(now, 0.068, 155, 62, 0.46, 'sine');
    }

    /** Real mechanical backspace pawl */
    playBackspace() {
      if (!this.enabled) return;
      if (this.mode === 'real') {
        if (this._playReal('backspace', { rate: 0.96 + Math.random() * 0.08, gain: 0.82 })) return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      this._noiseBurst(now, 0.026, 1750, 2.8, 0.34);
      this._tone(now, 0.035, 260, 120, 0.2, 'square');
    }

    /** Margin lock stop clunk */
    playMarginLock() {
      if (!this.enabled) return;
      if (this.mode === 'real') {
        if (this._playReal('dead', { rate: 0.72, gain: 0.75 })) return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      this._tone(now, 0.04, 140, 82, 0.36, 'triangle');
    }

    /** Real brass typewriter margin bell ding */
    playBell() {
      if (!this.enabled) return;
      if (this.mode === 'real') {
        if (this._playReal('bell', { rate: 1.0, gain: 0.90 })) return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [[2180, 0.34, 1.15], [4395, 0.14, 0.65], [6120, 0.06, 0.32]].forEach(([f, p, d]) => {
        this._tone(now, d, f, f * 0.996, p, 'sine');
      });
    }

    /** Real mechanical carriage return lever zip + paper feed */
    playReturn() {
      if (!this.enabled) return;
      if (this.mode === 'real') {
        if (this._playReal('ret', { rate: 1.0, gain: 0.92 })) return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      this._noiseBurst(now, 0.032, 3100, 2.4, 0.36);
      this._noiseBurst(now + 0.06, 0.24, 920, 0.85, 0.22, 'bandpass');
      this._tone(now + 0.29, 0.085, 165, 58, 0.42, 'triangle');
    }

    /** Paper feed sound for New Sheet */
    playPaperFeed() {
      if (!this.enabled) return;
      if (this.mode === 'real') {
        if (this._playReal('ret', { rate: 1.18, gain: 0.65 })) return;
      }
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      this._noiseBurst(now, 0.28, 1600, 0.65, 0.26, 'bandpass');
    }
  }

  global.TypewriterAudio = TypewriterAudio;
})(window);
