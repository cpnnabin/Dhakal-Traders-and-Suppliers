import React from 'react';

/**
 * Reusable section header primitive with eyebrow, title, and optional subtitle.
 */
export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  theme = 'light',
}) {
  const isDark = theme === 'dark';

  return (
    <div
      className={`dt-sec-head${align === 'center' ? ' dt-sec-head--center' : ''}`}
    >
      {eyebrow && (
        <span className={`dt-eyebrow${isDark ? ' dt-eyebrow--light' : ''}`}>
          {eyebrow}
        </span>
      )}
      <h2 className={`dt-sec-title${isDark ? ' dt-sec-title--light' : ''}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`dt-sec-subtitle${isDark ? ' dt-sec-subtitle--light' : ''}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
