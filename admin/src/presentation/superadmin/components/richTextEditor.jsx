import React, { useEffect, useRef, useState } from 'react';
import AppConstants from '../../../core/constants/appConstants.jsx';
import { applyPreetiKey, phoneticToNepali, transliterateText, transliterateWord } from '../../../core/utils/nepaliTranslit.js';

const TEXT_COLORS = [
  { label: 'Dark Slate', hex: '#1e293b' },
  { label: 'Navy', hex: '#003371' },
  { label: 'Crimson', hex: '#e11d48' },
  { label: 'Green', hex: '#15803d' },
  { label: 'Amber', hex: '#b45309' },
  { label: 'Sky Blue', hex: '#0284c7' },
];

const toEditorHtml = (raw) => {
  const s = String(raw || '').trim();
  if (!s) return '<p><br></p>';
  if (/<(p|div|h[1-6]|ul|ol|li|strong|em|u|s|span|blockquote|br|hr|img|font)\b/i.test(s)) {
    return s;
  }
  return s
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const esc = block.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (esc.startsWith('## ')) return `<h2>${esc.slice(3)}</h2>`;
      return `<p>${esc.replace(/\n/g, '<br>')}</p>`;
    })
    .join('');
};

const countStats = (html) => {
  const text = String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text ? text.split(' ').length : 0;
  const chars = text.length;
  const readMins = Math.max(1, Math.ceil(words / 180));
  return { words, chars, readMins };
};

/**
 * Full-featured, dependency-free Rich Text Editor for `/cpanel?tab=blog`:
 * - Undo / Redo
 * - Text Size / Headings (14px, 17px, 20px, 24px, H2, H3, Paragraph)
 * - Font Family (Default Sans/Mukta, Serif Newsreader, Monospace) & Line Spacing
 * - Bold, Italic, Underline, Strikethrough, Superscript, Subscript
 * - Alignment (Left, Center, Right, Justify) + Indent / Outdent
 * - Lists (Bullet, Numbered), Blockquote, Horizontal Divider
 * - Text Color swatches + Custom Color Picker + Yellow/Sky Highlight + Clear Formatting
 * - Insert/Remove Link + Insert Inline Image (upload or URL)
 * - Live Word Count, Character Count & Read Time bar
 */
export default function RichTextEditor({
  value,
  onChange,
  minHeight = 240,
  placeholder = 'Write article text...',
  nepali = false,
}) {
  const editorRef = useRef(null);
  const [customColor, setCustomColor] = useState('#003371');
  const [sizeVal, setSizeVal] = useState('17px');
  const [fontVal, setFontVal] = useState('default');
  const [lineVal, setLineVal] = useState('1.82');
  const [spacingVal, setSpacingVal] = useState('0');
  const [marginVal, setMarginVal] = useState('0');
  const [neMode, setNeMode] = useState(nepali ? 'roman' : 'en'); // 'en' | 'roman' | 'preeti'
  const [convertingNe, setConvertingNe] = useState(false);
  const romanBufRef = useRef(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [stats, setStats] = useState(() => countStats(value));
  const initializedRef = useRef(false);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (!initializedRef.current) {
      const initial = toEditorHtml(value);
      el.innerHTML = initial;
      setStats(countStats(initial));
      initializedRef.current = true;
    }
  }, [value]);

  const emitChange = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      setStats(countStats(html));
      if (onChange) onChange(html);
    }
  };

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const getActiveBlock = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0) return null;
    const node = sel.anchorNode;
    const block = node ? (node.nodeType === 1 ? node : node.parentElement)?.closest('p,div,h2,h3,li,blockquote') : null;
    return block && el.contains(block) ? block : null;
  };

  const applyFontSize = (val) => {
    setSizeVal(val);
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    if (val === 'h2' || val === 'h3' || val === 'p' || val === 'blockquote') {
      document.execCommand('formatBlock', false, `<${val}>`);
      emitChange();
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      const block = getActiveBlock();
      if (block) {
        block.style.fontSize = val;
        emitChange();
      }
      return;
    }
    const range = sel.getRangeAt(0);
    const span = document.createElement('span');
    span.style.fontSize = val;
    try {
      range.surroundContents(span);
    } catch {
      const frag = range.extractContents();
      span.appendChild(frag);
      range.insertNode(span);
    }
    sel.removeAllRanges();
    const nr = document.createRange();
    nr.selectNodeContents(span);
    sel.addRange(nr);
    emitChange();
  };

  const applyFontFamily = (val) => {
    setFontVal(val);
    const familyMap = {
      default: "'Public Sans', 'Mukta', sans-serif",
      serif: "'Newsreader', 'Mukta', Georgia, serif",
      mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
    };
    const family = familyMap[val] || familyMap.default;
    const sel = window.getSelection();
    const el = editorRef.current;
    if (!el || !sel) return;
    el.focus();
    if (sel.isCollapsed) {
      const block = getActiveBlock();
      if (block) {
        block.style.fontFamily = family;
        emitChange();
      }
      return;
    }
    document.execCommand('fontName', false, family);
    emitChange();
  };

  const applyLineHeight = (lh) => {
    setLineVal(lh);
    const block = getActiveBlock();
    if (block) {
      block.style.lineHeight = lh;
      emitChange();
    } else if (editorRef.current) {
      editorRef.current.style.lineHeight = lh;
    }
  };

  const applyLetterSpacing = (ls) => {
    setSpacingVal(ls);
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const span = document.createElement('span');
      span.style.letterSpacing = ls;
      try {
        range.surroundContents(span);
      } catch {
        const frag = range.extractContents();
        span.appendChild(frag);
        range.insertNode(span);
      }
      emitChange();
      return;
    }
    const block = getActiveBlock();
    if (block) {
      block.style.letterSpacing = ls;
      emitChange();
    }
  };

  const applyMargin = (mg) => {
    setMarginVal(mg);
    const block = getActiveBlock();
    if (block) {
      block.style.margin = mg === '0' ? '0px' : `${mg}px 0px`;
      emitChange();
    } else if (editorRef.current) {
      const first = editorRef.current.firstElementChild;
      if (first) {
        first.style.margin = mg === '0' ? '0px' : `${mg}px 0px`;
        emitChange();
      }
    }
  };

  const replaceCaretText = (node, startOffset, endOffset, replacement) => {
    const text = node.textContent;
    node.textContent = `${text.slice(0, startOffset)}${replacement}${text.slice(endOffset)}`;
    const sel = window.getSelection();
    if (sel) {
      const nr = document.createRange();
      const nextPos = Math.min(startOffset + replacement.length, node.textContent.length);
      nr.setStart(node, nextPos);
      nr.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nr);
    }
    emitChange();
  };

  const handleEditorKeyDown = (e) => {
    if (neMode === 'en' || e.ctrlKey || e.metaKey || e.altKey) {
      romanBufRef.current = null;
      return;
    }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return;
    const node = sel.anchorNode;
    if (!node) return;

    let tNode = node;
    let offset = sel.anchorOffset;
    if (tNode.nodeType !== 3) {
      if (e.key && e.key.length === 1 && (/[a-zA-Z]/.test(e.key) || neMode === 'preeti')) {
        tNode = document.createTextNode('');
        const r = sel.getRangeAt(0);
        r.insertNode(tNode);
        offset = 0;
      } else {
        return;
      }
    }

    // ── PREETI MODE: instant traditional Nepali keyboard ─────────────────────
    if (neMode === 'preeti') {
      if (e.key && e.key.length === 1 && e.key !== ' ') {
        const prevChar = tNode.textContent.slice(Math.max(0, offset - 1), offset);
        const mapped = applyPreetiKey(prevChar, e.key);
        if (mapped) {
          e.preventDefault();
          e.stopPropagation();
          const start = Math.max(0, offset - mapped.replacePrev);
          replaceCaretText(tNode, start, offset, mapped.text);
        }
      }
      return;
    }

    // ── ROMAN → NEPALI MODE: instant live keystroke conversion ───────────────
    if (neMode === 'roman') {
      const before = tNode.textContent.slice(0, offset);

      if (e.key === 'Backspace' && romanBufRef.current?.roman?.length > 0) {
        const buf = romanBufRef.current;
        if (buf.node === tNode && before.endsWith(buf.out)) {
          e.preventDefault();
          e.stopPropagation();
          const newRoman = buf.roman.slice(0, -1);
          const newOut = newRoman ? phoneticToNepali(newRoman) : '';
          const start = offset - buf.out.length;
          romanBufRef.current = newRoman ? { node: tNode, roman: newRoman, out: newOut } : null;
          replaceCaretText(tNode, start, offset, newOut);
          return;
        }
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        const buf = romanBufRef.current;
        const canContinue = buf && buf.node === tNode && before.endsWith(buf.out);
        const newRoman = canContinue ? buf.roman + e.key : e.key;
        const newOut = phoneticToNepali(newRoman);
        const start = canContinue ? offset - buf.out.length : offset;
        romanBufRef.current = { node: tNode, roman: newRoman, out: newOut };
        replaceCaretText(tNode, start, offset, newOut);
        return;
      }

      if (e.key === ' ' || e.key === 'Enter') {
        const buf = romanBufRef.current;
        if (buf && buf.node === tNode && buf.roman && before.endsWith(buf.out)) {
          const savedRoman = buf.roman;
          const savedOut = buf.out;
          const start = offset - savedOut.length;
          romanBufRef.current = null;
          if (e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            replaceCaretText(tNode, start, offset, `${savedOut} `);
            transliterateWord(savedRoman).then((refined) => {
              if (refined && refined !== savedOut && tNode.textContent.slice(start, start + savedOut.length) === savedOut) {
                replaceCaretText(tNode, start, start + savedOut.length, refined);
              }
            });
          }
          return;
        }
        romanBufRef.current = null;
        if (e.key === ' ') {
          const match = before.match(/([a-zA-Z]+)$/);
          if (match) {
            e.preventDefault();
            e.stopPropagation();
            const word = match[1];
            const immediate = phoneticToNepali(word);
            const start = offset - word.length;
            replaceCaretText(tNode, start, offset, `${immediate} `);
            transliterateWord(word).then((refined) => {
              if (refined && refined !== immediate && tNode.textContent.slice(start, start + immediate.length) === immediate) {
                replaceCaretText(tNode, start, start + immediate.length, refined);
              }
            });
          }
        }
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Escape') {
        romanBufRef.current = null;
      }
    }
  };

  // Second line of defense: block raw Latin text insertion in `beforeinput`
  const handleEditorBeforeInput = (e) => {
    if (neMode === 'en') return;
    const data = e.data;
    if (!data || data.length !== 1) return;
    if (neMode === 'roman' && /^[a-zA-Z]$/.test(data)) {
      e.preventDefault();
      return;
    }
    if (neMode === 'preeti' && data !== ' ' && /[a-zA-Z0-9[\]{};:'"\\|/?.=+\-!@#$%^&*()~`_]/.test(data)) {
      e.preventDefault();
    }
  };

  const convertAllToNepali = async () => {
    const el = editorRef.current;
    if (!el || convertingNe) return;
    romanBufRef.current = null;
    setConvertingNe(true);
    try {
      const targetMode = neMode === 'preeti' ? 'preeti' : 'roman';
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (/[a-zA-Z]/.test(n.textContent || '')) nodes.push(n);
      }
      for (const tNode of nodes) {
        tNode.textContent = await transliterateText(tNode.textContent, targetMode);
      }
      emitChange();
    } finally {
      setConvertingNe(false);
    }
  };

  const applyColor = (hex) => {
    setCustomColor(hex);
    exec('foreColor', hex);
  };

  const applyHighlight = (hex) => {
    exec('hiliteColor', hex || 'transparent');
  };

  const insertLink = () => {
    const url = window.prompt('Enter link URL (https://..., /shop, mailto:, tel:):', 'https://');
    if (!url || !url.trim()) return;
    if (!/^https?:\/\/|^\/|^mailto:|^tel:/i.test(url.trim())) {
      window.alert('Please enter a valid http(s)://, /, mailto:, or tel: link.');
      return;
    }
    exec('createLink', url.trim());
  };

  const insertInlineImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const token = localStorage.getItem(AppConstants.tokenKey) || localStorage.getItem('token') || '';
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${AppConstants.baseUrl}/api/website/upload-image`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || `Upload failed (${res.status})`);
      const rawUrl = String(data.url || '');
      const idx = rawUrl.indexOf('/uploads/');
      const imgUrl = idx >= 0 ? rawUrl.slice(idx) : rawUrl;
      exec('insertHTML', `<p><img src="${imgUrl}" alt="" style="max-width:100%;border-radius:10px;display:block;margin:12px auto;" /></p>`);
    } catch (err) {
      window.alert(err.message || 'Image upload failed');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rte-wrap">
      <div className="rte-toolbar" role="toolbar" aria-label="Rich text formatting toolbar">
        {/* 3-Mode Keyboard Switcher: EN / Roman→ने / Preeti */}
        <div className="adm-ne-seg" role="group" aria-label="Typing keyboard mode">
          <button
            type="button"
            className={neMode === 'en' ? 'is-active' : ''}
            title="Normal English typing"
            onClick={() => { romanBufRef.current = null; setNeMode('en'); }}
          >
            EN
          </button>
          <button
            type="button"
            className={neMode === 'roman' ? 'is-active' : ''}
            title="Live Roman → नेपाली typing (every keystroke converts!)"
            onClick={() => { romanBufRef.current = null; setNeMode('roman'); }}
          >
            Roman→ने
          </button>
          <button
            type="button"
            className={neMode === 'preeti' ? 'is-active is-preeti' : ''}
            title="Traditional Preeti keyboard layout → Unicode नेपाली (e.g. g]kfn → नेपाल)"
            onClick={() => { romanBufRef.current = null; setNeMode('preeti'); }}
          >
            Preeti
          </button>
        </div>
        {neMode !== 'en' && (
          <button
            type="button"
            className="rte-btn"
            style={{ fontSize: 11.5, paddingInline: 8, width: 'auto' }}
            title={neMode === 'preeti' ? 'Convert any pasted Preeti text to Unicode नेपाली' : 'Convert any English/Roman text to नेपाली'}
            disabled={convertingNe}
            onClick={convertAllToNepali}
          >
            {convertingNe ? '…' : '⇄ ने'}
          </button>
        )}
        <span className="rte-sep" />

        {/* Undo / Redo */}
        <button type="button" className="rte-btn" title="Undo" onClick={() => exec('undo')}>↶</button>
        <button type="button" className="rte-btn" title="Redo" onClick={() => exec('redo')}>↷</button>

        <span className="rte-sep" />

        {/* Size / Heading */}
        <select className="rte-select" aria-label="Text size" value={sizeVal} onChange={(e) => applyFontSize(e.target.value)}>
          <option value="14px">Small (14px)</option>
          <option value="17px">Normal (17px)</option>
          <option value="20px">Large (20px)</option>
          <option value="24px">XL (24px)</option>
          <option value="h2">Heading (H2)</option>
          <option value="h3">Subheading (H3)</option>
          <option value="blockquote">Quote Block</option>
          <option value="p">Paragraph</option>
        </select>

        {/* Font Family */}
        <select className="rte-select" aria-label="Font family" value={fontVal} onChange={(e) => applyFontFamily(e.target.value)}>
          <option value="default">Sans / Mukta</option>
          <option value="serif">Serif (News)</option>
          <option value="mono">Monospace</option>
        </select>

        {/* Line Spacing */}
        <select className="rte-select" aria-label="Line spacing" value={lineVal} onChange={(e) => applyLineHeight(e.target.value)}>
          <option value="1.4">Tight 1.4</option>
          <option value="1.82">Normal 1.8</option>
          <option value="2.15">Loose 2.15</option>
        </select>

        {/* Letter Spacing */}
        <select className="rte-select" aria-label="Letter spacing" title="Letter spacing" value={spacingVal} onChange={(e) => applyLetterSpacing(e.target.value)}>
          <option value="0">Spacing: 0</option>
          <option value="-0.02em">Tight −</option>
          <option value="0.04em">Wide +</option>
          <option value="0.1em">X-Wide ++</option>
        </select>

        {/* Margin (Vertical) */}
        <select className="rte-select" aria-label="Paragraph margin" title="Top & bottom margin" value={marginVal} onChange={(e) => applyMargin(e.target.value)}>
          <option value="0">Margin: 0</option>
          <option value="8">Margin 8px</option>
          <option value="16">Margin 16px</option>
          <option value="24">Margin 24px</option>
          <option value="36">Margin 36px</option>
          <option value="48">Margin 48px</option>
        </select>

        <span className="rte-sep" />

        {/* Basic Inline Styles */}
        <button type="button" className="rte-btn" title="Bold" onClick={() => exec('bold')}><strong>B</strong></button>
        <button type="button" className="rte-btn" title="Italic" onClick={() => exec('italic')}><em>I</em></button>
        <button type="button" className="rte-btn" title="Underline" onClick={() => exec('underline')}><u>U</u></button>
        <button type="button" className="rte-btn" title="Strikethrough" onClick={() => exec('strikeThrough')}><s>S</s></button>
        <button type="button" className="rte-btn" title="Superscript" onClick={() => exec('superscript')}>x<sup>2</sup></button>
        <button type="button" className="rte-btn" title="Subscript" onClick={() => exec('subscript')}>x<sub>2</sub></button>

        <span className="rte-sep" />

        {/* Alignment & Indent */}
        <button type="button" className="rte-btn" title="Align Left" onClick={() => exec('justifyLeft')}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M1 2h14v1.8H1zm0 4h9v1.8H1zm0 4h14v1.8H1zm0 4h10v1.8H1z" /></svg>
        </button>
        <button type="button" className="rte-btn" title="Align Center" onClick={() => exec('justifyCenter')}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M1 2h14v1.8H1zm2.5 4h9v1.8h-9zM1 10h14v1.8H1zm2 4h10v1.8H3z" /></svg>
        </button>
        <button type="button" className="rte-btn" title="Align Right" onClick={() => exec('justifyRight')}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M1 2h14v1.8H1zm5 4h9v1.8H6zm-5 4h14v1.8H1zm4 4h10v1.8H5z" /></svg>
        </button>
        <button type="button" className="rte-btn" title="Justify" onClick={() => exec('justifyFull')}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M1 2h14v1.8H1zm0 4h14v1.8H1zm0 4h14v1.8H1zm0 4h14v1.8H1z" /></svg>
        </button>
        <button type="button" className="rte-btn" title="Indent" onClick={() => exec('indent')}>→|</button>
        <button type="button" className="rte-btn" title="Outdent" onClick={() => exec('outdent')}>|←</button>

        <span className="rte-sep" />

        {/* Lists & Blocks */}
        <button type="button" className="rte-btn" title="Bullet List" onClick={() => exec('insertUnorderedList')}>• List</button>
        <button type="button" className="rte-btn" title="Numbered List" onClick={() => exec('insertOrderedList')}>1. List</button>
        <button type="button" className="rte-btn" title="Quote Block" onClick={() => applyFontSize('blockquote')}>❝ Quote</button>
        <button type="button" className="rte-btn" title="Insert Horizontal Divider" onClick={() => exec('insertHorizontalRule')}>— Line</button>

        <span className="rte-sep" />

        {/* Colors */}
        <div className="rte-colors" aria-label="Text color">
          {TEXT_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              className="rte-swatch"
              style={{ background: c.hex }}
              title={`Text color: ${c.label}`}
              onClick={() => applyColor(c.hex)}
            />
          ))}
          <label className="rte-color-pick" title="Custom text color">
            <span style={{ borderBottom: `3px solid ${customColor}` }}>A</span>
            <input type="color" value={customColor} onChange={(e) => applyColor(e.target.value)} />
          </label>
        </div>

        <span className="rte-sep" />

        {/* Highlight, Link, Inline Image, Clear */}
        <button type="button" className="rte-btn" style={{ background: '#fef08a' }} title="Yellow Highlight" onClick={() => applyHighlight('#fef08a')}>H</button>
        <button type="button" className="rte-btn" style={{ background: '#e0f2fe' }} title="Sky Highlight" onClick={() => applyHighlight('#e0f2fe')}>H</button>
        <button type="button" className="rte-btn" title="Insert Link" onClick={insertLink}>🔗</button>
        <button type="button" className="rte-btn" title="Remove Link" onClick={() => exec('unlink')}>⛓</button>
        <label className="rte-btn" title="Insert Inline Photo" style={{ cursor: 'pointer' }}>
          {uploadingImg ? '…' : '🖼'}
          <input type="file" accept="image/*" hidden onChange={insertInlineImageFile} disabled={uploadingImg} />
        </label>
        <button type="button" className="rte-btn" title="Clear Formatting" onClick={() => { exec('removeFormat'); applyHighlight(''); }}>✕</button>
      </div>

      <div
        ref={editorRef}
        className="rte-surface"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={
          neMode === 'preeti'
            ? `${placeholder} (Preeti mode: g]kfn → नेपाल)`
            : neMode === 'roman'
              ? `${placeholder} (Live Roman → नेपाली)`
              : placeholder
        }
        style={{ minHeight }}
        onKeyDown={handleEditorKeyDown}
        onBeforeInput={handleEditorBeforeInput}
        onInput={emitChange}
        onBlur={emitChange}
      />

      <div className="rte-status-bar">
        <span>{stats.words} words · {stats.chars} chars</span>
        <span>~{stats.readMins} min read</span>
      </div>
    </div>
  );
}
