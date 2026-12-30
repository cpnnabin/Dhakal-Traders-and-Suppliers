import React, { useState } from 'react';

/**
 * Accessible click-to-copy button with inline confirmation badge.
 */
export default function CopyButton({ value, label, copyLabel = 'Copy', copiedLabel = 'Copied' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      className="dt-copy"
      onClick={handleCopy}
      aria-label={`${copyLabel} ${label || value}`}
      title={`${copyLabel} ${value}`}
    >
      <span className="dt-copy-text">{label || value}</span>
      <span className="dt-copy-badge" aria-live="polite">
        {copied ? copiedLabel : copyLabel}
      </span>
    </button>
  );
}
