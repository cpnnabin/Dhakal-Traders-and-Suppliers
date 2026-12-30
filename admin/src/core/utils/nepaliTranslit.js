/**
 * Complete Nepali typing engine supporting BOTH:
 *  1. `roman`  — Instant live Romanized → Unicode Devanagari (every keystroke!)
 *                + smart dictionary & Google Input Tools refinement on Space.
 *  2. `preeti` — Standard traditional Preeti QWERTY keyboard → Unicode Devanagari
 *                (including leading `l`→`ि` reordering, `km`→`फ`, `cf`→`आ`, `pm`→`ऊ`, numbers `०-९`).
 *  3. `en`     — Normal English / raw typing.
 */

const cache = new Map();

// Instant dictionary for common Dhakal Traders / Salyan / Nepal terms
const DICT = {
  namaste: 'नमस्ते', namaskar: 'नमस्कार', nepal: 'नेपाल', nepali: 'नेपाली',
  salyan: 'सल्यान', salyani: 'सल्यानी', bagchaur: 'बागचौर', bathan: 'बथान',
  dhakal: 'ढकाल', traders: 'ट्रेडर्स', suppliers: 'सप्लायर्स',
  dipak: 'दिपक', sharma: 'शर्मा', timur: 'टिमुर', timbur: 'टिमुर',
  aduwa: 'अदुवा', aduha: 'अदुवा', aaduwa: 'अदुवा', lasun: 'लसुन',
  bhango: 'भाङ्गो', kagati: 'कागती', suntala: 'सुन्तला', kiwi: 'किवी',
  aalu: 'आलु', alu: 'आलु', simi: 'सिमी', besar: 'बेसार',
  jadibuti: 'जडीबुटी', kisan: 'किसान', bazar: 'बजार', bajar: 'बजार',
  mulya: 'मूल्य', byapar: 'व्यापार', sewa: 'सेवा', seva: 'सेवा',
  hamro: 'हाम्रो', hamra: 'हाम्रा', taja: 'ताजा', shuddha: 'शुद्ध',
  suddha: 'शुद्ध', thok: 'थोक', khudra: 'खुद्रा', dhwani: 'ढुवानी',
  dhuwani: 'ढुवानी', krishi: 'कृषि', utpadan: 'उत्पादन', gunastar: 'गुणस्तर',
  bishwas: 'विश्वास', sankalan: 'संकलन', kendra: 'केन्द्र', samparka: 'सम्पर्क',
  order: 'अर्डर', price: 'मूल्य', kathmandu: 'काठमाडौं', pokhara: 'पोखरा',
  butwal: 'बुटवल', nepalgunj: 'नेपालगन्ज', dang: 'दाङ', surkhet: 'सुर्खेत',
  karnali: 'कर्णाली', gaun: 'गाउँ', gau: 'गाउँ', pahad: 'पहाड',
  organic: 'अर्गानिक', welcome: 'स्वागतम्', dhanyabad: 'धन्यवाद',
  ramro: 'राम्रो', sathi: 'साथी', ho: 'हो', ra: 'र', ko: 'को',
  ka: 'का', ki: 'की', ma: 'मा', bata: 'बाट', samma: 'सम्म',
  lagi: 'लागि', pani: 'पनि', chha: 'छ', xa: 'छ', hunxa: 'हुन्छ',
  hunchha: 'हुन्छ', garinchha: 'गरिन्छ', garinxa: 'गरिन्छ',
  painchha: 'पाइन्छ', painxa: 'पाइन्छ',
};

const CONSONANTS = [
  ['ksh', 'क्ष'], ['chh', 'छ'], ['gy', 'ज्ञ'], ['tr', 'त्र'],
  ['kh', 'ख'], ['gh', 'घ'], ['ng', 'ङ'], ['ch', 'च'],
  ['jh', 'झ'], ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'],
  ['bh', 'भ'], ['sh', 'श'], ['zh', 'ष'],
  ['k', 'क'], ['g', 'ग'], ['c', 'च'], ['j', 'ज'],
  ['t', 'त'], ['d', 'द'], ['n', 'न'], ['p', 'प'],
  ['f', 'फ'], ['b', 'ब'], ['m', 'म'], ['y', 'य'],
  ['r', 'र'], ['l', 'ल'], ['v', 'व'], ['w', 'व'],
  ['s', 'स'], ['h', 'ह'], ['x', 'क्ष'], ['z', 'ज'],
];

const VOWELS_INDEP = [
  ['aa', 'आ'], ['ee', 'ई'], ['oo', 'ऊ'], ['ai', 'ऐ'], ['au', 'औ'],
  ['ri', 'ऋ'], ['a', 'अ'], ['i', 'इ'], ['u', 'उ'], ['e', 'ए'], ['o', 'ओ'],
];

const VOWELS_MATRA = [
  ['aa', 'ा'], ['ee', 'ी'], ['oo', 'ू'], ['ai', 'ै'], ['au', 'ौ'],
  ['a', ''], ['i', 'ि'], ['u', 'ु'], ['e', 'े'], ['o', 'ो'],
];

export function phoneticToNepali(word) {
  const lower = String(word || '').toLowerCase();
  if (!lower) return '';
  if (DICT[lower]) return DICT[lower];
  if (/[^\x00-\x7F]/.test(word) || !/[a-z]/i.test(word)) return word;

  let out = '';
  let i = 0;
  let lastWasCons = false;

  while (i < lower.length) {
    let matched = false;
    if (lastWasCons) {
      for (const [rom, matra] of VOWELS_MATRA) {
        if (lower.startsWith(rom, i)) {
          out += matra;
          i += rom.length;
          lastWasCons = false;
          matched = true;
          break;
        }
      }
      if (matched) continue;
    } else {
      for (const [rom, ind] of VOWELS_INDEP) {
        if (lower.startsWith(rom, i)) {
          out += ind;
          i += rom.length;
          lastWasCons = false;
          matched = true;
          break;
        }
      }
      if (matched) continue;
    }

    for (const [rom, dev] of CONSONANTS) {
      if (lower.startsWith(rom, i)) {
        if (lastWasCons) out += '्';
        out += dev;
        i += rom.length;
        lastWasCons = true;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    out += word[i];
    i += 1;
    lastWasCons = false;
  }

  return out;
}

// ─── Standard Preeti QWERTY → Unicode Devanagari Map ─────────────────────────
export const PREETI_SINGLE_MAP = {
  // Lowercase consonants, vowels & matras
  a: 'ब', b: 'द', c: 'अ', d: 'म', e: 'भ', f: 'ा', g: 'न', h: 'ज', i: 'ष',
  j: 'व', k: 'प', l: 'ि', m: 'ः', n: 'ल', o: 'य', p: 'उ', q: 'त्र', r: 'च',
  s: 'क', t: 'त', u: 'ग', v: 'ख', w: 'ध', x: 'ह', y: 'थ', z: 'श',
  // Uppercase (Shift) half-letters, vowels & long matras
  A: 'ब्', B: 'द्य', C: 'ऋ', D: 'म्', E: 'भ्', F: 'ँ', G: 'न्', H: 'ज्', I: 'ष्',
  J: 'व्', K: 'प्', L: 'ी', M: 'ः', N: 'ल्', O: 'इ', P: 'ए', Q: 'त्त', R: 'च्',
  S: 'क्', T: 'त्', U: 'ग्', V: 'ख्', W: 'ध्', X: 'ह्', Y: 'थ्', Z: 'श्',
  // Punctuation / matras / Devanagari digits
  ';': 'स', ':': 'स्', '/': 'र', '?': 'रु', '\\': '्', '|': '्र',
  ']': 'े', '}': 'ै', '[': 'र्', '{': 'र्',
  "'": 'ु', '"': 'ू', '+': 'ं', '=': '.', '.': '।',
  '1': '१', '2': '२', '3': '३', '4': '४', '5': '५', '6': '६', '7': '७', '8': '८', '9': '९', '0': '०',
  // Number-row shifted/special Preeti letters
  '!': '१', '@': '२', '#': 'घ', '$': 'द्ध', '%': 'छ', '^': 'ट', '&': 'ठ', '*': 'ड', '(': 'ढ', ')': 'ण',
  '~': 'ञ', '`': 'ञ्', '_': ')', '-': '(',
};

/**
 * Converts a Preeti single key press (given the character immediately before the caret)
 * into proper Unicode Devanagari, handling classic Preeti combos:
 *  - `c` + `f` → `आ`
 *  - `k` + `m` → `फ`
 *  - `p` + `m` → `ऊ`
 *  - `l` + consonant → consonant + `ि` (leading ikar reordering)
 *  - `a`/`]`/`f` + `{` or `[` + consonant → proper `र्`
 */
export function applyPreetiKey(prevChar, key) {
  // Two-key classic Preeti combos
  if (key === 'f' && prevChar === 'अ') return { replacePrev: 1, text: 'आ' };
  if (key === 'm' && prevChar === 'प') return { replacePrev: 1, text: 'फ' };
  if (key === 'm' && prevChar === 'उ') return { replacePrev: 1, text: 'ऊ' };
  if (key === '}' && prevChar === 'आ') return { replacePrev: 1, text: 'ओ' };
  if (key === ']' && prevChar === 'ए') return { replacePrev: 1, text: 'ऐ' };

  const mapped = PREETI_SINGLE_MAP[key];
  if (mapped === undefined) return null;

  // Classic Preeti leading short-i (`l` typed BEFORE consonant): swap `ि` + consonant → consonant + `ि`
  if (prevChar === 'ि' && /^[क-ह]$/.test(mapped)) {
    return { replacePrev: 1, text: `${mapped}ि` };
  }

  return { replacePrev: 0, text: mapped };
}

/**
 * Converts an entire Preeti string into Unicode Devanagari.
 */
export function preetiToUnicode(input) {
  let out = '';
  for (const ch of String(input || '')) {
    const prev = out.slice(-1);
    const res = applyPreetiKey(prev, ch);
    if (res) {
      out = (res.replacePrev > 0 ? out.slice(0, -res.replacePrev) : out) + res.text;
    } else {
      out += ch;
    }
  }
  return out;
}

export async function transliterateWord(word) {
  const clean = String(word || '').trim();
  if (!clean || !/^[a-zA-Z]+$/.test(clean)) return word;
  const lower = clean.toLowerCase();
  if (DICT[lower]) return DICT[lower];
  if (cache.has(lower)) return cache.get(lower);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1400);
    const url = `https://inputtools.google.com/request?text=${encodeURIComponent(lower)}&itc=ne-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8&app=demopage`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const candidate = json?.[1]?.[0]?.[1]?.[0];
      if (candidate) {
        cache.set(lower, candidate);
        return candidate;
      }
    }
  } catch {
    // Offline fallback
  }

  const fallback = phoneticToNepali(clean);
  cache.set(lower, fallback);
  return fallback;
}

export async function transliterateText(text, mode = 'roman') {
  const str = String(text || '');
  if (mode === 'preeti') return preetiToUnicode(str);
  const parts = str.split(/(\s+|[.,!?;:()\-/]+)/);
  const converted = await Promise.all(
    parts.map((part) => (/^[a-zA-Z]+$/.test(part) ? transliterateWord(part) : part)),
  );
  return converted.join('');
}

/**
 * 100% SYNCHRONOUS keydown handler for plain Nepali <input> fields.
 * Supports live `roman` (every keystroke!), `preeti` (every keystroke!), and `en`.
 * Returns `true` when it handled & prevented the keystroke.
 */
export function handleNepaliInputKeyDown(e, currentValue, onChange, mode, romanBufRef) {
  if (mode === 'en' || e.ctrlKey || e.metaKey || e.altKey) {
    if (romanBufRef) romanBufRef.current = null;
    return false;
  }

  const el = e.target;
  const start = el.selectionStart ?? currentValue.length;
  const end = el.selectionEnd ?? start;
  const before = currentValue.slice(0, start);
  const after = currentValue.slice(end);

  // ── PREETI MODE: instant keystroke mapping ────────────────────────────────
  if (mode === 'preeti') {
    if (e.key && e.key.length === 1 && e.key !== ' ') {
      const prevChar = before.slice(-1);
      const mapped = applyPreetiKey(prevChar, e.key);
      if (mapped) {
        e.preventDefault();
        e.stopPropagation();
        const prefix = mapped.replacePrev > 0 ? before.slice(0, -mapped.replacePrev) : before;
        const nextVal = `${prefix}${mapped.text}${after}`;
        onChange(nextVal);
        requestAnimationFrame(() => {
          try {
            const p = prefix.length + mapped.text.length;
            el.setSelectionRange(p, p);
          } catch { /* ignore */ }
        });
        return true;
      }
    }
    return false;
  }

  // ── ROMAN → NEPALI MODE: instant keystroke conversion! ────────────────────
  if (mode === 'roman') {
    if (e.key === 'Backspace' && romanBufRef?.current?.roman?.length > 0 && start === end) {
      e.preventDefault();
      e.stopPropagation();
      const buf = romanBufRef.current;
      const newRoman = buf.roman.slice(0, -1);
      const prevOut = buf.out;
      const newOut = newRoman ? phoneticToNepali(newRoman) : '';
      const prefix = before.endsWith(prevOut) ? before.slice(0, -prevOut.length) : before;
      const nextVal = `${prefix}${newOut}${after}`;
      romanBufRef.current = newRoman ? { roman: newRoman, out: newOut } : null;
      onChange(nextVal);
      requestAnimationFrame(() => {
        try {
          const p = prefix.length + newOut.length;
          el.setSelectionRange(p, p);
        } catch { /* ignore */ }
      });
      return true;
    }

    if (/^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      const buf = romanBufRef?.current;
      const canContinue = buf && start === end && before.endsWith(buf.out);
      const newRoman = canContinue ? buf.roman + e.key : e.key;
      const newOut = phoneticToNepali(newRoman);
      const prefix = canContinue ? before.slice(0, -buf.out.length) : before;
      const nextVal = `${prefix}${newOut}${after}`;
      if (romanBufRef) romanBufRef.current = { roman: newRoman, out: newOut };
      onChange(nextVal);
      requestAnimationFrame(() => {
        try {
          const p = prefix.length + newOut.length;
          el.setSelectionRange(p, p);
        } catch { /* ignore */ }
      });
      return true;
    }

    if (e.key === ' ' || e.key === 'Enter') {
      const buf = romanBufRef?.current;
      if (buf && buf.roman && before.endsWith(buf.out)) {
        const savedRoman = buf.roman;
        const savedOut = buf.out;
        const prefix = before.slice(0, -savedOut.length);
        romanBufRef.current = null;
        if (e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          const immediate = DICT[savedRoman.toLowerCase()] || savedOut;
          onChange(`${prefix}${immediate} ${after}`);
          requestAnimationFrame(() => {
            try {
              const p = prefix.length + immediate.length + 1;
              el.setSelectionRange(p, p);
            } catch { /* ignore */ }
          });
          // Refine asynchronously if not already in exact dictionary
          if (!DICT[savedRoman.toLowerCase()]) {
            transliterateWord(savedRoman).then((refined) => {
              if (refined && refined !== immediate) {
                const cur = el.value;
                const target = `${prefix}${immediate} `;
                if (cur.startsWith(target)) {
                  onChange(`${prefix}${refined} ${cur.slice(target.length)}`);
                }
              }
            });
          }
          return true;
        }
      } else if (romanBufRef) {
        romanBufRef.current = null;
      }
      return false;
    }

    if (romanBufRef && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Escape')) {
      romanBufRef.current = null;
    }
  }
  return false;
}
