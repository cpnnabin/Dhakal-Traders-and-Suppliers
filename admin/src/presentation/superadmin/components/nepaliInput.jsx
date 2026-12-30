import React, { useRef, useState } from 'react';
import { handleNepaliInputKeyDown, transliterateText } from '../../../core/utils/nepaliTranslit.js';

const MODES = [
  { id: 'roman', label: 'रो', title: 'Roman → नेपाली (live every keystroke!)' },
  { id: 'preeti', label: 'Preeti', title: 'Preeti keyboard layout → नेपाली' },
  { id: 'en', label: 'EN', title: 'English / raw typing' },
];

/**
 * Drop-in Nepali input supporting instant live `Roman → नेपाली`,
 * traditional `Preeti`, and `EN` typing modes — zero English letters stuck on screen!
 */
export default function NepaliInput({
  value = '',
  onChange,
  placeholder = 'Type Roman or Preeti → नेपाली...',
  className = 'gss-input',
  defaultMode = 'roman',
  ...rest
}) {
  const [mode, setMode] = useState(defaultMode);
  const [converting, setConverting] = useState(false);
  const romanBufRef = useRef(null);

  const cycleMode = () => {
    romanBufRef.current = null;
    const idx = MODES.findIndex((m) => m.id === mode);
    setMode(MODES[(idx + 1) % MODES.length].id);
  };

  const handleConvertAll = async () => {
    if (!value || converting) return;
    romanBufRef.current = null;
    setConverting(true);
    try {
      const next = await transliterateText(value, mode === 'preeti' ? 'preeti' : 'roman');
      onChange(next);
    } finally {
      setConverting(false);
    }
  };

  const active = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div className="adm-ne-input-wrap">
      <input
        {...rest}
        className={className}
        value={value}
        placeholder={
          mode === 'preeti'
            ? 'Preeti typing (g]kfn → नेपाल)...'
            : mode === 'roman'
              ? placeholder
              : 'English / raw typing...'
        }
        onBeforeInput={(e) => {
          // Block raw Latin insertion on browsers/IME/automation that bypass keydown.preventDefault()
          if (mode === 'en') return;
          const data = e.data;
          if (!data || data.length !== 1) return;
          if (mode === 'roman' && /^[a-zA-Z]$/.test(data)) {
            e.preventDefault();
            return;
          }
          if (mode === 'preeti' && data !== ' ' && /[a-zA-Z0-9[\]{};:'"\\|/?.=+\-!@#$%^&*()~`_]/.test(data)) {
            e.preventDefault();
          }
        }}
        onChange={(e) => {
          romanBufRef.current = null;
          onChange(e.target.value);
        }}
        onKeyDown={(e) => handleNepaliInputKeyDown(e, value, onChange, mode, romanBufRef)}
      />
      <div className="adm-ne-input-btns">
        <button
          type="button"
          className={`adm-ne-chip${mode !== 'en' ? ' is-on' : ''}${mode === 'preeti' ? ' is-preeti' : ''}`}
          title={`${active.title} — click to switch EN / रो / Preeti`}
          onClick={cycleMode}
        >
          {active.label}
        </button>
        {/[a-zA-Z]/.test(value || '') && (
          <button
            type="button"
            className="adm-ne-chip adm-ne-chip--act"
            title="Convert all text in this field to Nepali"
            disabled={converting}
            onClick={handleConvertAll}
          >
            {converting ? '…' : '⇄'}
          </button>
        )}
      </div>
    </div>
  );
}
