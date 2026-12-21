/* Thai Unicode cluster engine & Kedmanee keymap for Platen Thai */
(function (global) {
  'use strict';

  // Non-spacing Thai combining marks (dead keys: carriage does NOT advance)
  const BELOW_VOWELS = new Set(['\u0E38', '\u0E39', '\u0E3A']); // ุ ู ฺ
  const ABOVE_VOWELS = new Set(['\u0E31', '\u0E34', '\u0E35', '\u0E36', '\u0E37', '\u0E47']); // ั ิ ี ึ ื ็
  const TONE_MARKS = new Set(['\u0E48', '\u0E49', '\u0E4A', '\u0E4B']); // ่ ้ ๊ ๋
  const OTHER_MARKS = new Set(['\u0E4C', '\u0E4D', '\u0E4E']); // ์ ํ ๎
  const SARA_AM = '\u0E33'; // ำ

  const COMBINING_MARKS = new Set([
    ...BELOW_VOWELS,
    ...ABOVE_VOWELS,
    ...TONE_MARKS,
    ...OTHER_MARKS
  ]);

  // Thai combining marks + Unicode combining diacritics (U+0300-U+036F)
  function isCombiningMark(ch) {
    if (!ch || ch.length !== 1) return false;
    if (COMBINING_MARKS.has(ch)) return true;
    const code = ch.charCodeAt(0);
    return code >= 0x0300 && code <= 0x036F;
  }

  function isThaiConsonant(ch) {
    if (!ch || ch.length !== 1) return false;
    const code = ch.charCodeAt(0);
    return code >= 0x0E01 && code <= 0x0E2E;
  }

  function isThaiChar(ch) {
    if (!ch || ch.length !== 1) return false;
    const code = ch.charCodeAt(0);
    return code >= 0x0E00 && code <= 0x0E7F;
  }

  function isThaiVowelFollow(ch) {
    return ch === SARA_AM;
  }

  function markRank(ch) {
    if (BELOW_VOWELS.has(ch)) return 1;
    if (ABOVE_VOWELS.has(ch)) return 2;
    if (TONE_MARKS.has(ch)) return 3;
    if (ch === '\u0E4D') return 2; // nikhahit ํ
    if (ch === '\u0E4C' || ch === '\u0E4E') return 4; // thanthakhat ์ / yamakkan ๎
    return 5;
  }

  /**
   * Build the canonically ordered string for Canvas 2D / OpenType shaping
   * so DirectWrite / CoreText / HarfBuzz NEVER render dotted circles (◌)
   * or collide stacked vowels & tone marks.
   *
   * Key rules handled:
   * 1. Below vowels (ุ ู) and above vowels (ั ิ ี ึ ื ็) always precede tone marks (่ ้ ๊ ๋)
   * 2. Tone marks precede ำ (SARA AM) so `น้ำ` renders with ้ cleanly above ํ over น
   * 3. ์ (thanthakhat) stays last so `การ์ตูน` / `พันธ์` shape accurately
   */
  function canonicalRenderText(cell) {
    const base = cell.base || '';
    const marks = cell.marks ? cell.marks.slice() : [];
    const hasSaraAm = Boolean(cell.hasSaraAm);

    marks.sort((a, b) => markRank(a) - markRank(b));

    if (hasSaraAm) {
      // Split marks: vowels/tones go before ำ, canceller/other rare marks stay after
      const before = [];
      const after = [];
      for (const m of marks) {
        if (m === '\u0E4C' || m === '\u0E4E') {
          after.push(m);
        } else {
          before.push(m);
        }
      }
      return base + before.join('') + SARA_AM + after.join('');
    }

    return base + marks.join('');
  }

  /**
   * Build raw logical text (preserving natural typing sequence, or canonical order
   * for clean Copy/Export compatibility across all apps).
   */
  function cellToText(cell) {
    return canonicalRenderText(cell);
  }

  /**
   * Check whether a combining mark belongs to a consonant/base that can receive it.
   * For standalone dead-key presses (empty line or after a space), we render it
   * attached to a subtle non-breaking space so the glyph appears without error boxes.
   */
  function safeClusterForDisplay(cell) {
    const text = canonicalRenderText(cell);
    if (!text) return '';
    // If a cell somehow begins with a bare combining mark or bare ำ, prefix a space/NBSP
    // so fonts draw cleanly rather than overflowing negatively.
    if (isCombiningMark(text[0]) || text[0] === SARA_AM) {
      return '\u00A0' + text;
    }
    return text;
  }

  // Deterministic pseudo-random helper for stable per-cell ink jitter
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRand(seed) {
    let x = seed >>> 0;
    if (x === 0) x = 123456789;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  }

  // Create a fresh cell object
  function createCell(base, inkColor, seedNum) {
    return {
      base: base,
      marks: [],
      hasSaraAm: false,
      history: [],
      ink: inkColor || 'black',
      seed: seedNum != null ? seedNum : Math.floor(Math.random() * 1e9)
    };
  }

  /**
   * Append a single Unicode character into a line's array of cells.
   * Returns { advanced: boolean, cellIndex: number, isDeadKey: boolean, cell: object }
   *
   * Note: `line` is an array of cell objects.
   * When typing in Thai, combining marks attach directly to the preceding base cell
   * (zero carriage advance — just like a real Thai mechanical typewriter!).
   * When typing `ำ` (U+0E33) right after a Thai consonant (even with a tone mark!),
   * it welds onto that consonant cell so `น + ้ + ำ` becomes ONE shaped unit `น้ำ`.
   */
  function insertCharIntoLine(line, ch, inkColor, nextSeed) {
    // Normalizing Thai decomposed `ํ` + `า` sequences isn't needed for normal input,
    // because `ำ` arrives directly as U+0E33.
    const lastIdx = line.length - 1;
    const lastCell = lastIdx >= 0 ? line[lastIdx] : null;

    if (isCombiningMark(ch)) {
      if (lastCell && lastCell.base && lastCell.base !== ' ' && !lastCell.isOvertypeSpace) {
        // Attach mark to existing cell (avoid duplicate identical mark back-to-back)
        if (!lastCell.marks.includes(ch) || ch === '\u0E4D') {
          lastCell.marks.push(ch);
          if (!lastCell.history) lastCell.history = [];
          lastCell.history.push(ch);
        }
        return {
          advanced: false,
          isDeadKey: true,
          cellIndex: lastIdx,
          cell: lastCell
        };
      }
      // Stray combining mark on empty line or after space: create an orphan dead-key cell
      const orphan = createCell('', inkColor, nextSeed);
      orphan.marks.push(ch);
      orphan.history.push(ch);
      line.push(orphan);
      return {
        advanced: false,
        isDeadKey: true,
        cellIndex: line.length - 1,
        cell: orphan
      };
    }

    if (ch === SARA_AM && lastCell && isThaiConsonant(lastCell.base) && !lastCell.hasSaraAm) {
      // Weld ำ onto the preceding Thai consonant so the ring sits directly over it!
      lastCell.hasSaraAm = true;
      if (!lastCell.history) lastCell.history = [];
      lastCell.history.push(SARA_AM);
      return {
        advanced: true, // visually advances by the width of the trailing า
        isDeadKey: false,
        isSaraAmJoin: true,
        cellIndex: lastIdx,
        cell: lastCell
      };
    }

    const cell = createCell(ch, inkColor, nextSeed);
    line.push(cell);
    return {
      advanced: true,
      isDeadKey: false,
      cellIndex: line.length - 1,
      cell: cell
    };
  }

  /**
   * Pop one logical keystroke from the end of a line (for Backspace).
   * Respects exact LIFO typing order so `น้ำ` backspaces to `น้` -> `น` -> ``!
   */
  function backspaceLine(line) {
    if (!line.length) return null;
    const last = line[line.length - 1];
    if (last.history && last.history.length > 0) {
      const removed = last.history.pop();
      if (removed === SARA_AM) {
        last.hasSaraAm = false;
      } else {
        const idx = last.marks.lastIndexOf(removed);
        if (idx !== -1) last.marks.splice(idx, 1);
      }
      if (!last.base && !last.hasSaraAm && last.marks.length === 0) {
        line.pop();
      }
      return { removed, cellRemoved: false };
    }
    if (last.marks.length > 0) {
      const removed = last.marks.pop();
      if (!last.base && !last.hasSaraAm && last.marks.length === 0) {
        line.pop();
      }
      return { removed, cellRemoved: false };
    }
    if (last.hasSaraAm) {
      last.hasSaraAm = false;
      return { removed: SARA_AM, cellRemoved: false };
    }
    line.pop();
    return { removed: last.base, cellRemoved: true };
  }

  function lineToPlainText(line) {
    return line.map(cellToText).join('');
  }

  /**
   * Standard Thai Kedmanee 4-row keyboard layout for the 3D keycaps & animation mapping.
   * Each entry maps physical KeyboardEvent.code -> { en, th, thShift, enShift, width }.
   */
  const KEYBOARD_ROWS = [
    [
      { code: 'Digit1', en: '1', enShift: '!', th: 'ๅ', thShift: '+' },
      { code: 'Digit2', en: '2', enShift: '@', th: '/', thShift: '๑' },
      { code: 'Digit3', en: '3', enShift: '#', th: '-', thShift: '๒' },
      { code: 'Digit4', en: '4', enShift: '$', th: 'ภ', thShift: '๓' },
      { code: 'Digit5', en: '5', enShift: '%', th: 'ถ', thShift: '๔' },
      { code: 'Digit6', en: '6', enShift: '^', th: 'ุ', thShift: 'ู' },
      { code: 'Digit7', en: '7', enShift: '&', th: 'ึ', thShift: '฿' },
      { code: 'Digit8', en: '8', enShift: '*', th: 'ค', thShift: '๕' },
      { code: 'Digit9', en: '9', enShift: '(', th: 'ต', thShift: '๖' },
      { code: 'Digit0', en: '0', enShift: ')', th: 'จ', thShift: '๗' },
      { code: 'Minus', en: '-', enShift: '_', th: 'ข', thShift: '๘' },
      { code: 'Equal', en: '=', enShift: '+', th: 'ช', thShift: '๙' }
    ],
    [
      { code: 'KeyQ', en: 'Q', enShift: 'Q', th: 'ๆ', thShift: '๐' },
      { code: 'KeyW', en: 'W', enShift: 'W', th: 'ไ', thShift: '"' },
      { code: 'KeyE', en: 'E', enShift: 'E', th: 'ำ', thShift: 'ฎ' },
      { code: 'KeyR', en: 'R', enShift: 'R', th: 'พ', thShift: 'ฑ' },
      { code: 'KeyT', en: 'T', enShift: 'T', th: 'ะ', thShift: 'ธ' },
      { code: 'KeyY', en: 'Y', enShift: 'Y', th: 'ั', thShift: 'ํ' },
      { code: 'KeyU', en: 'U', enShift: 'U', th: 'ี', thShift: '๊' },
      { code: 'KeyI', en: 'I', enShift: 'I', th: 'ร', thShift: 'ณ' },
      { code: 'KeyO', en: 'O', enShift: 'O', th: 'น', thShift: 'ฯ' },
      { code: 'KeyP', en: 'P', enShift: 'P', th: 'ย', thShift: 'ญ' },
      { code: 'BracketLeft', en: '[', enShift: '{', th: 'บ', thShift: 'ฐ' },
      { code: 'BracketRight', en: ']', enShift: '}', th: 'ล', thShift: ',' }
    ],
    [
      { code: 'KeyA', en: 'A', enShift: 'A', th: 'ฟ', thShift: 'ฤ' },
      { code: 'KeyS', en: 'S', enShift: 'S', th: 'ห', thShift: 'ฆ' },
      { code: 'KeyD', en: 'D', enShift: 'D', th: 'ก', thShift: 'ฏ' },
      { code: 'KeyF', en: 'F', enShift: 'F', th: 'ด', thShift: 'โ' },
      { code: 'KeyG', en: 'G', enShift: 'G', th: 'เ', thShift: 'ฌ' },
      { code: 'KeyH', en: 'H', enShift: 'H', th: '้', thShift: '็' },
      { code: 'KeyJ', en: 'J', enShift: 'J', th: '่', thShift: '๋' },
      { code: 'KeyK', en: 'K', enShift: 'K', th: 'า', thShift: 'ษ' },
      { code: 'KeyL', en: 'L', enShift: 'L', th: 'ส', thShift: 'ศ' },
      { code: 'Semicolon', en: ';', enShift: ':', th: 'ว', thShift: 'ซ' },
      { code: 'Quote', en: "'", enShift: '"', th: 'ง', thShift: '.' }
    ],
    [
      { code: 'ShiftLeft', en: '⇧', th: '⇧', isSpecial: true, width: 1.35 },
      { code: 'KeyZ', en: 'Z', enShift: 'Z', th: 'ผ', thShift: '(' },
      { code: 'KeyX', en: 'X', enShift: 'X', th: 'ป', thShift: ')' },
      { code: 'KeyC', en: 'C', enShift: 'C', th: 'แ', thShift: 'ฉ' },
      { code: 'KeyV', en: 'V', enShift: 'V', th: 'อ', thShift: 'ฮ' },
      { code: 'KeyB', en: 'B', enShift: 'B', th: 'ิ', thShift: 'ฺ' },
      { code: 'KeyN', en: 'N', enShift: 'N', th: 'ื', thShift: '์' },
      { code: 'KeyM', en: 'M', enShift: 'M', th: 'ท', thShift: '?' },
      { code: 'Comma', en: ',', enShift: '<', th: 'ม', thShift: 'ฒ' },
      { code: 'Period', en: '.', enShift: '>', th: 'ใ', thShift: 'ฬ' },
      { code: 'Slash', en: '/', enShift: '?', th: 'ฝ', thShift: 'ฦ' },
      { code: 'Enter', en: '⏎', th: '⏎', isSpecial: true, width: 1.35 }
    ]
  ];

  // Build reverse lookup: character -> keyDef.code (so auto-typing presses the exact 3D key!)
  const CHAR_TO_CODE = {};
  const CODE_META = {};
  KEYBOARD_ROWS.forEach((row, rIdx) => {
    row.forEach((k, cIdx) => {
      CODE_META[k.code] = Object.assign({ row: rIdx, col: cIdx, colCount: row.length }, k);
      if (k.en && !k.isSpecial) {
        CHAR_TO_CODE[k.en] = k.code;
        CHAR_TO_CODE[k.en.toLowerCase()] = k.code;
      }
      if (k.enShift) CHAR_TO_CODE[k.enShift] = k.code;
      if (k.th && !k.isSpecial) CHAR_TO_CODE[k.th] = k.code;
      if (k.thShift) CHAR_TO_CODE[k.thShift] = k.code;
    });
  });

  function findKeyCodeForChar(ch) {
    if (!ch) return null;
    if (ch === ' ') return 'Space';
    if (ch === '\n' || ch === '\r') return 'Enter';
    if (CHAR_TO_CODE[ch]) return CHAR_TO_CODE[ch];
    const upper = ch.toUpperCase();
    if (CHAR_TO_CODE[upper]) return CHAR_TO_CODE[upper];
    return null;
  }

  // Rich Thai sample texts showcasing every tricky Thai combination:
  // tall consonants (ป ฝ ฟ ฬ) + tone marks, stacked vowels (กี้ ปั้น ฝีมือ ญี่ปุ่น),
  // SARA AM with tones (น้ำ แข็ง ล้ำ), base-less consonants (ญุ ฐู), and classic English!
  const SAMPLES = [
    {
      label: 'ทดสอบสระ-วรรณยุกต์ไทย (Thai Stress Test)',
      text: [
        'สวัสดีครับ ยินดีต้อนรับสู่ "แท่นพิมพ์"',
        '',
        'ทดสอบคำไทยที่มักพิมพ์แล้วเพี้ยน:',
        '• น้ำแข็ง น้ำใจ ล้ำค่า ย้ำคิดย้ำทำ',
        '• ปั้นดิน ฝีมือดี ฟื้นฟู พี่น้อง ก๋วยเตี๋ยว',
        '• ญี่ปุ่น ญัตติ ฐานข้อมูล ฐิติ มกุฎราชกุมาร',
        '• เด็กน้อยเดี๋ยวนี้เก่งกาจ ปรารถนาอย่างยิ่ง',
        '',
        'เป็นมนุษย์สุดประเสริฐเลิศคุณค่า',
        'กว่าบรรดาฝูงสัตว์เดรัจฉาน',
        'จงฝ่าฟันพัฒนาวิชาการ',
        'อย่าล้างผลาญฤๅเข่นฆ่าบีฑาใคร',
        '',
        'Typed live with zero dotted circles.'
      ].join('\n')
    },
    {
      label: 'จดหมายยามค่ำคืน (Cozy Night Letter)',
      text: [
        'กรุงเทพมหานคร, 22 ธันวาคม 2569',
        '',
        'ถึงตัวฉันในอนาคต,',
        '',
        'เสียงแป้นพิมพ์ดีดดัง "ก๊อก แก๊ก" ท่ามกลาง',
        'แสงไฟสีส้มอุ่น ๆ บนโต๊ะไม้เก่า ทุกตัวอักษร',
        'ที่ถูกตอกลงบนกระดาษครีมใบนี้ ให้ความรู้สึก',
        'ช้าลงและมีชีวิตชีวากว่าหน้าจอทั่วไปมากนัก',
        '',
        'ขอให้ปีข้างหน้าเต็มไปด้วยความสุขสงบ',
        'กาแฟร้อน ๆ กลิ่นกระดาษ และแรงบันดาลใจใหม่',
        '',
        'ด้วยรักและคิดถึง,',
        '— ผู้เขียน'
      ].join('\n')
    },
    {
      label: 'English Classic Test',
      text: [
        'PLATEN THAI — MECHANICAL TYPEWRITER',
        '',
        'The quick brown fox jumps over the lazy dog.',
        'Pack my box with five dozen liquor jugs.',
        '',
        'Every key strikes through the fabric ribbon',
        'while Thai tone marks stay welded cleanly',
        'above their consonants — น้ำ, ปั้น, ฝีมือ, ญี่ปุ่น.'
      ].join('\n')
    }
  ];

  global.ThaiEngine = {
    SARA_AM,
    isCombiningMark,
    isThaiConsonant,
    isThaiChar,
    isThaiVowelFollow,
    canonicalRenderText,
    cellToText,
    safeClusterForDisplay,
    hashSeed,
    seededRand,
    createCell,
    insertCharIntoLine,
    backspaceLine,
    lineToPlainText,
    KEYBOARD_ROWS,
    CODE_META,
    findKeyCodeForChar,
    SAMPLES
  };
})(window);
