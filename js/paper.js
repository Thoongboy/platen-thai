/* High-DPI Vintage Paper Canvas & Bug-Free Thai Ink Renderer */
(function (global) {
  'use strict';

  const Thai = global.ThaiEngine;

  const PAPER_STYLES = {
    cream: {
      name: 'Cream Cotton',
      base: '#f6efe0',
      grain: '#c9b898',
      edge: '#e3d5ba',
      rule: null,
      marginLine: null,
      inkBlack: '#221e1a',
      inkRed: '#9d2420'
    },
    aged: {
      name: 'Aged Parchment',
      base: '#ead8b8',
      grain: '#a78c62',
      edge: '#ceb389',
      rule: null,
      marginLine: null,
      inkBlack: '#2d2219',
      inkRed: '#8b1f1b'
    },
    ruled: {
      name: 'Ruled Ledger',
      base: '#f8f2e6',
      grain: '#cbbfa7',
      edge: '#e5dac4',
      rule: 'rgba(110, 146, 178, 0.30)',
      marginLine: 'rgba(186, 82, 72, 0.32)',
      inkBlack: '#1f1d1a',
      inkRed: '#9f2622'
    },
    white: {
      name: 'Bond White',
      base: '#faf9f6',
      grain: '#d2cfc7',
      edge: '#e8e5dc',
      rule: null,
      marginLine: null,
      inkBlack: '#1b1b1d',
      inkRed: '#a8221e'
    }
  };

  const INK_COLORS = {
    black: { label: 'Black', hex: '#1d1a17', ribbon: 0x151314 },
    red: { label: 'Crimson Red', hex: '#9d2420', ribbon: 0x8f1f1c },
    blue: { label: 'Royal Blue', hex: '#1c3f73', ribbon: 0x1a3763 },
    green: { label: 'Forest Green', hex: '#1e523a', ribbon: 0x1c4532 },
    purple: { label: 'Plum Purple', hex: '#542a63', ribbon: 0x452252 },
    sepia: { label: 'Sepia Brown', hex: '#5c3a21', ribbon: 0x4e311c }
  };

  const FONT_STYLES = {
    plex: {
      label: 'IBM Plex Sans Thai',
      family: "'IBM Plex Sans Thai', 'Tahoma', 'Leelawadee UI', sans-serif",
      size: 38,
      tracking: 1.0,
      baselineOffset: 0.72,
      weight: '400',
      boldWeight: '700'
    },
    serif: {
      label: 'Noto Serif Thai',
      family: "'Noto Serif Thai', 'Angsana New', 'Tahoma', serif",
      size: 40,
      tracking: 0.9,
      baselineOffset: 0.72,
      weight: '400',
      boldWeight: '700'
    },
    sarabun: {
      label: 'Sarabun',
      family: "'Sarabun', 'TH Sarabun New', 'Tahoma', sans-serif",
      size: 40,
      tracking: 1.0,
      baselineOffset: 0.72,
      weight: '400',
      boldWeight: '700'
    },
    mali: {
      label: 'Mali (Handwritten)',
      family: "'Mali', 'IBM Plex Sans Thai', 'Tahoma', cursive",
      size: 36,
      tracking: 1.1,
      baselineOffset: 0.72,
      weight: '400',
      boldWeight: '700'
    }
  };

  class TypewriterPaper {
    constructor(opts = {}) {
      this.width = opts.width || 1600;
      this.height = opts.height || 2160;
      this.marginLeft = 148;
      this.marginRight = 148;
      this.marginTop = 160;
      this.lineHeight = 82; // Generous 2.1x height so Thai vowels & stacked tones NEVER clip!
      this.maxLines = 22;
      this.printableWidth = this.width - this.marginLeft - this.marginRight;
      this.bellThreshold = 0.85; // Ring brass bell at 85% of printable width

      this.paperStyle = opts.paperStyle || 'cream';
      this.fontStyle = opts.fontStyle || 'plex';
      this.fontScale = opts.fontScale || 1.0; // 0.60 to 1.80
      this.spacingMode = opts.spacingMode || 'natural'; // 'natural' | 'grid'
      this.uniformMode = opts.uniformMode !== undefined ? Boolean(opts.uniformMode) : true; // crisp uniform text overall!
      this.boldMode = Boolean(opts.boldMode);
      this.inkColor = 'black'; // any key of INK_COLORS
      this.overtypeMode = false;
      this._recomputeLineMetrics();

      // Primary displayed canvas (bound to Three.js CanvasTexture)
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.width;
      this.canvas.height = this.height;
      this.ctx = this.canvas.getContext('2d');

      // Pre-rendered clean background paper texture buffer
      this.bgCanvas = document.createElement('canvas');
      this.bgCanvas.width = this.width;
      this.bgCanvas.height = this.height;
      this.bgCtx = this.bgCanvas.getContext('2d');

      // Document state: array of lines, each line is an array of ThaiEngine cells
      this.lines = [[]];
      this.cursorLine = 0;
      this.bellRungOnLine = false;
      this.seedCounter = 1001;
      this.dirty = true;
      this.onTextureUpdate = null;

      // Cached layout metrics for cursor positioning
      this.cursorX = this.marginLeft;
      this.lastGlyphCenterX = this.marginLeft;
      this.lastGlyphWidth = 24;

      this.rebuildBackground();
      this.renderAll();
    }

    _recomputeLineMetrics() {
      this.lineHeight = Math.max(48, Math.round(82 * this.fontScale));
      this.maxLines = Math.max(8, Math.floor((this.height - this.marginTop - 140) / this.lineHeight));
    }

    getFontSize() {
      const f = FONT_STYLES[this.fontStyle] || FONT_STYLES.plex;
      return Math.round(f.size * this.fontScale);
    }

    getFontString() {
      const f = FONT_STYLES[this.fontStyle] || FONT_STYLES.plex;
      const w = this.boldMode ? (f.boldWeight || '700') : f.weight;
      return `${w} ${this.getFontSize()}px ${f.family}`;
    }

    getFontDef() {
      return FONT_STYLES[this.fontStyle] || FONT_STYLES.plex;
    }

    getPaperDef() {
      return PAPER_STYLES[this.paperStyle] || PAPER_STYLES.cream;
    }

    setPaperStyle(style) {
      if (!PAPER_STYLES[style]) return;
      this.paperStyle = style;
      this.rebuildBackground();
      this.renderAll();
    }

    setFontStyle(style) {
      if (!FONT_STYLES[style]) return;
      this.fontStyle = style;
      this.renderAll();
    }

    setFontScale(scale) {
      const s = Math.max(0.6, Math.min(1.8, Number(scale) || 1.0));
      this.fontScale = s;
      this._recomputeLineMetrics();
      this.cursorLine = Math.min(this.cursorLine, this.maxLines - 1);
      this.rebuildBackground();
      this.renderAll();
    }

    setSpacingMode(mode) {
      this.spacingMode = mode === 'grid' ? 'grid' : 'natural';
      this.renderAll();
    }

    setInkColor(color) {
      this.inkColor = INK_COLORS[color] ? color : 'black';
    }

    setBoldMode(val) {
      this.boldMode = Boolean(val);
      this.renderAll();
    }

    setOvertypeMode(val) {
      this.overtypeMode = Boolean(val);
    }

    setUniformMode(val) {
      this.uniformMode = Boolean(val);
      this.renderAll();
    }

    /** Generate authentic cotton-rag paper texture once per style change */
    rebuildBackground() {
      const ctx = this.bgCtx;
      const p = this.getPaperDef();
      const w = this.width;
      const h = this.height;

      // Base sheet color
      ctx.fillStyle = p.base;
      ctx.fillRect(0, 0, w, h);

      // Subtle warm top-to-bottom & edge vignette
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.25, w * 0.5, h * 0.5, w * 0.85);
      grad.addColorStop(0, 'rgba(255,255,255,0.08)');
      grad.addColorStop(1, 'rgba(130, 100, 62, 0.14)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Fine organic cotton paper grain (fast deterministic speckles & tiny fibers)
      let s = Thai.hashSeed(this.paperStyle + '_grain_v1');
      ctx.fillStyle = p.grain;
      for (let i = 0; i < 6500; i++) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const x = (s & 0x7fff) / 0x7fff * w;
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const y = (s & 0x7fff) / 0x7fff * h;
        const a = ((s >>> 16) & 0xff) / 255 * 0.11;
        const r = 0.7 + (((s >>> 24) & 0x7f) / 127) * 1.6;
        ctx.globalAlpha = a;
        ctx.fillRect(x, y, r, r * 0.8);
      }

      // Faint paper fibers
      ctx.strokeStyle = p.grain;
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 420; i++) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const x = (s & 0x7fff) / 0x7fff * w;
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const y = (s & 0x7fff) / 0x7fff * h;
        const ang = (((s >>> 16) & 0xff) / 255) * Math.PI * 2;
        const len = 5 + (((s >>> 24) & 0xff) / 255) * 16;
        ctx.globalAlpha = 0.05;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Subtle ruled ledger lines if selected
      if (p.rule) {
        const f = this.getFontDef();
        ctx.strokeStyle = p.rule;
        ctx.lineWidth = 1.6;
        for (let row = 0; row < this.maxLines; row++) {
          const baselineY = this.marginTop + row * this.lineHeight + this.lineHeight * f.baselineOffset + 8;
          ctx.beginPath();
          ctx.moveTo(56, baselineY);
          ctx.lineTo(w - 56, baselineY);
          ctx.stroke();
        }
      }

      if (p.marginLine) {
        ctx.strokeStyle = p.marginLine;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(this.marginLeft - 24, 0);
        ctx.lineTo(this.marginLeft - 24, h);
        ctx.stroke();
      }

      // Soft embossed paper side edges
      ctx.fillStyle = p.edge;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(0, 0, 5, h);
      ctx.fillRect(w - 5, 0, 5, h);
      ctx.globalAlpha = 1;
    }

    /** Measure horizontal cell layout for an entire line cleanly */
    layoutLine(line) {
      const ctx = this.ctx;
      const f = this.getFontDef();
      const fSize = this.getFontSize();
      ctx.font = this.getFontString();
      const gridStep = fSize * 0.62;
      const items = [];
      let x = this.marginLeft;

      for (let i = 0; i < line.length; i++) {
        const cell = line[i];
        const text = Thai.safeClusterForDisplay(cell);
        const measured = ctx.measureText(text).width;

        let advance;
        if (this.spacingMode === 'grid') {
          if (cell.base === ' ') {
            advance = gridStep;
          } else if (cell.base && Thai.isThaiChar(cell.base)) {
            // Never allow wide Thai glyphs (ฒ ณ ญ ฬ) to overlap in grid mode!
            advance = Math.max(gridStep * 1.05, measured + 1.5);
          } else if (!cell.base && cell.marks.length > 0) {
            advance = 0;
          } else {
            advance = Math.max(gridStep, measured + 0.5);
          }
        } else {
          if (cell.base === ' ') {
            advance = Math.max(fSize * 0.32, measured);
          } else if (!cell.base && cell.marks.length > 0) {
            advance = 0;
          } else {
            advance = measured + f.tracking * this.fontScale;
          }
        }

        items.push({ cell, text, x, width: measured, advance });
        x += advance;
      }

      return { items, endX: x };
    }

    /** Render a single line onto the paper canvas cleanly from the background buffer */
    renderLine(lineIdx) {
      if (lineIdx < 0 || lineIdx >= this.maxLines) return;
      const ctx = this.ctx;
      const f = this.getFontDef();
      const p = this.getPaperDef();

      const stripTop = Math.max(0, this.marginTop + lineIdx * this.lineHeight - 24);
      const stripBottom = Math.min(this.height, this.marginTop + (lineIdx + 1) * this.lineHeight + 24);
      const stripH = stripBottom - stripTop;

      // Clear just this line strip from clean paper background (zero ghosting when Thai marks stack!)
      ctx.drawImage(this.bgCanvas, 0, stripTop, this.width, stripH, 0, stripTop, this.width, stripH);

      const line = this.lines[lineIdx] || [];
      const baselineY = this.marginTop + lineIdx * this.lineHeight + this.lineHeight * f.baselineOffset;
      const layout = this.layoutLine(line);

      ctx.save();
      ctx.font = this.getFontString();
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';

      for (let i = 0; i < layout.items.length; i++) {
        const item = layout.items[i];
        const { cell, text, x, width } = item;
        if (!text || text === ' ') continue;

        const inkDef = INK_COLORS[cell.ink] || INK_COLORS.black;
        const color = cell.ink === 'black' ? p.inkBlack : (cell.ink === 'red' ? p.inkRed : inkDef.hex);

        if (this.uniformMode) {
          // Crisp, even, uniform typography across the entire sheet (zero jitter/wobble!)
          ctx.fillStyle = color;
          ctx.globalAlpha = this.boldMode ? 0.98 : 0.94;
          ctx.fillText(text, x, baselineY);
          if (this.boldMode) {
            // Subtle heavy-ribbon double strike for authentic crisp bold impression
            ctx.globalAlpha = 0.45;
            ctx.fillText(text, x + 0.45, baselineY);
          }
        } else {
          const r1 = Thai.seededRand(cell.seed);
          const r2 = Thai.seededRand(cell.seed + 17);
          const r3 = Thai.seededRand(cell.seed + 53);
          const r4 = Thai.seededRand(cell.seed + 97);

          // Authentic tiny typewriter mechanical imperfections —
          // applied to the ENTIRE shaped Thai cluster as one atomic transform
          // so combining marks NEVER detach, drift, or collide!
          const jitterY = (r1 - 0.5) * 1.15;
          const jitterX = (r2 - 0.5) * 0.65;
          const angle = (r3 - 0.5) * 0.014;
          const alpha = 0.85 + r4 * 0.14;

          const fSize = this.getFontSize();
          const pivotX = x + width * 0.5;
          const pivotY = baselineY - fSize * 0.3;

          ctx.save();
          ctx.translate(pivotX + jitterX, pivotY + jitterY);
          ctx.rotate(angle);
          ctx.fillStyle = color;

          // Pass 1: Subtle fabric ribbon bleed ghost (feels stamped through woven ink ribbon!)
          ctx.globalAlpha = alpha * 0.18;
          ctx.fillText(text, -width * 0.5 + 0.55, fSize * 0.3 + 0.35);

          // Pass 2: Crisp primary hammer strike impression
          ctx.globalAlpha = this.boldMode ? 1.0 : alpha;
          ctx.fillText(text, -width * 0.5, fSize * 0.3);
          if (this.boldMode) {
            ctx.globalAlpha = 0.55;
            ctx.fillText(text, -width * 0.5 + 0.45, fSize * 0.3);
          }

          ctx.restore();
        }
      }

      ctx.restore();

      if (lineIdx === this.cursorLine) {
        this.cursorX = layout.endX;
        if (layout.items.length > 0) {
          const last = layout.items[layout.items.length - 1];
          const w = last.cell.base === ' ' ? last.advance : last.width;
          this.lastGlyphCenterX = last.x + Math.max(4, w * 0.5);
          this.lastGlyphWidth = w;
        } else {
          this.lastGlyphCenterX = this.marginLeft;
          this.lastGlyphWidth = 24;
        }
      }

      this.dirty = true;
      if (this.onTextureUpdate) this.onTextureUpdate();
    }

    /** Full sheet redraw (used on font change, paper change, new sheet, font load) */
    renderAll() {
      this.ctx.drawImage(this.bgCanvas, 0, 0);
      for (let i = 0; i < this.lines.length; i++) {
        this.renderLine(i);
      }
      if (this.cursorLine < this.lines.length) {
        const layout = this.layoutLine(this.lines[this.cursorLine]);
        this.cursorX = layout.endX;
      }
      this.dirty = true;
      if (this.onTextureUpdate) this.onTextureUpdate();
    }

    /** Normalized horizontal cursor position (0 = left margin, 1 = right margin) */
    getCursorRatio() {
      return Math.max(0, Math.min(1.06, (this.cursorX - this.marginLeft) / this.printableWidth));
    }

    /** Normalized line progress for platen paper feed */
    getCursorLineIndex() {
      return this.cursorLine;
    }

    /** Check if adding a non-dead-key character would exceed right margin */
    isAtRightMargin() {
      return this.cursorX >= this.marginLeft + this.printableWidth - 18;
    }

    isAtLastLine() {
      return this.cursorLine >= this.maxLines - 1;
    }

    /**
     * Type one Unicode character onto the active line.
     * Returns metadata for triggering 3D hammer strike, carriage motion, & sound!
     */
    typeChar(ch, opts = {}) {
      if (ch === '\r') return { ignored: true };
      if (ch === '\n') return this.newLine();

      const isDead = Thai.isCombiningMark(ch);

      // Right margin lock (unless combining mark attaching to current last consonant!)
      if (!isDead && this.isAtRightMargin()) {
        if (opts.autoWrap) {
          this.newLine();
        } else {
          return { blockedByMargin: true };
        }
      }

      if (!this.lines[this.cursorLine]) this.lines[this.cursorLine] = [];
      const line = this.lines[this.cursorLine];

      const prevRatio = this.getCursorRatio();
      const result = Thai.insertCharIntoLine(line, ch, this.inkColor, this.seedCounter++);

      this.renderLine(this.cursorLine);
      const nextRatio = this.getCursorRatio();

      let ringBell = false;
      if (!this.bellRungOnLine && prevRatio < this.bellThreshold && nextRatio >= this.bellThreshold) {
        this.bellRungOnLine = true;
        ringBell = true;
      }

      return {
        ok: true,
        ch,
        isDeadKey: result.isDeadKey,
        isSaraAmJoin: Boolean(result.isSaraAmJoin),
        advanced: result.advanced,
        isSpace: ch === ' ',
        ringBell,
        lineFull: this.isAtRightMargin()
      };
    }

    /** Advance to next line (carriage return / paper line feed) */
    newLine() {
      if (this.cursorLine >= this.maxLines - 1) {
        return { sheetFull: true };
      }
      this.cursorLine += 1;
      if (!this.lines[this.cursorLine]) {
        this.lines[this.cursorLine] = [];
      }
      this.bellRungOnLine = false;
      this.cursorX = this.marginLeft;
      this.lastGlyphCenterX = this.marginLeft;
      this.dirty = true;
      if (this.onTextureUpdate) this.onTextureUpdate();
      return { ok: true, returned: true, line: this.cursorLine };
    }

    /** Remove last typed keystroke (removes tone mark -> vowel -> base smoothly!) */
    backspace() {
      if (this.overtypeMode) {
        // Authentic mechanical machine: Backspace steps carriage back visually without erasing ink
        return { blockedOvertype: true };
      }
      const line = this.lines[this.cursorLine] || [];
      if (line.length > 0) {
        const res = Thai.backspaceLine(line);
        this.renderLine(this.cursorLine);
        if (this.getCursorRatio() < this.bellThreshold - 0.04) {
          this.bellRungOnLine = false;
        }
        return { ok: true, removed: res ? res.removed : '' };
      }
      if (this.cursorLine > 0) {
        this.lines.pop();
        this.cursorLine -= 1;
        this.renderLine(this.cursorLine);
        return { ok: true, movedUpLine: true };
      }
      return { empty: true };
    }

    /** Reset sheet completely */
    clearSheet() {
      this.lines = [[]];
      this.cursorLine = 0;
      this.bellRungOnLine = false;
      this.cursorX = this.marginLeft;
      this.lastGlyphCenterX = this.marginLeft;
      this.renderAll();
    }

    /** Load a serialized sheet object back onto the platen */
    loadDocument(doc) {
      if (!doc || !Array.isArray(doc.lines)) return;
      this.lines = doc.lines.map(l => l.map(c => Object.assign({}, c, {
        marks: (c.marks || []).slice(),
        history: (c.history || []).slice()
      })));
      if (!this.lines.length) this.lines = [[]];
      this.cursorLine = Math.min(doc.cursorLine || 0, this.lines.length - 1);
      this.bellRungOnLine = this.getCursorRatio() >= this.bellThreshold;
      this.renderAll();
    }

    exportDocument() {
      return {
        lines: this.lines.map(l => l.map(c => Object.assign({}, c, {
          marks: (c.marks || []).slice(),
          history: (c.history || []).slice()
        }))),
        cursorLine: this.cursorLine,
        paperStyle: this.paperStyle,
        fontStyle: this.fontStyle,
        spacingMode: this.spacingMode,
        plainText: this.getPlainText(),
        savedAt: Date.now()
      };
    }

    getPlainText() {
      return this.lines.map(Thai.lineToPlainText).join('\n');
    }

    hasContent() {
      return this.lines.some(l => l.length > 0);
    }

    /** Export high-resolution PNG of the current sheet */
    toDataURL(type = 'image/png') {
      return this.canvas.toDataURL(type, 0.96);
    }
  }

  global.TypewriterPaper = TypewriterPaper;
  global.PAPER_STYLES = PAPER_STYLES;
  global.FONT_STYLES = FONT_STYLES;
  global.INK_COLORS = INK_COLORS;
})(window);
