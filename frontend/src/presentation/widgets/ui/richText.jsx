import React from 'react';

const ALLOWED_TAGS = new Set([
  'P', 'BR', 'HR', 'H2', 'H3', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'SUP', 'SUB',
  'UL', 'OL', 'LI', 'BLOCKQUOTE', 'SPAN', 'DIV', 'FONT', 'A', 'IMG',
]);

const ALLOWED_STYLES = new Set([
  'text-align', 'color', 'background-color', 'font-size', 'font-family',
  'line-height', 'letter-spacing', 'font-weight', 'font-style', 'text-decoration',
  'max-width', 'border-radius', 'display', 'margin', 'margin-top', 'margin-bottom',
  'margin-left', 'margin-right', 'padding-left', 'padding-right',
]);

export function sanitizeRichHtml(rawHtml) {
  if (typeof document === 'undefined') return '';
  const tpl = document.createElement('template');
  tpl.innerHTML = String(rawHtml || '');

  const cleanNode = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === 1) {
        const tag = child.tagName.toUpperCase();
        if (!ALLOWED_TAGS.has(tag)) {
          child.replaceWith(...Array.from(child.childNodes));
          cleanNode(node);
          continue;
        }
        const safeStyles = [];
        for (const prop of Array.from(child.style)) {
          if (ALLOWED_STYLES.has(prop)) {
            safeStyles.push(`${prop}: ${child.style.getPropertyValue(prop)}`);
          }
        }
        const safeHref = tag === 'A' ? child.getAttribute('href') : null;
        const safeSrc = tag === 'IMG' ? child.getAttribute('src') : null;
        const safeAlt = tag === 'IMG' ? child.getAttribute('alt') : null;
        const safeColor = tag === 'FONT' ? child.getAttribute('color') : null;
        const safeFace = tag === 'FONT' ? child.getAttribute('face') : null;
        for (const attr of Array.from(child.attributes)) {
          child.removeAttribute(attr.name);
        }
        if (safeStyles.length) child.setAttribute('style', safeStyles.join('; '));
        if (safeColor && /^#[0-9a-fA-F]{3,8}$|^rgb\(/i.test(safeColor)) {
          child.setAttribute('color', safeColor);
        }
        if (safeFace) child.setAttribute('face', safeFace);
        if (safeHref && /^https?:\/\/|^\/|^mailto:|^tel:/i.test(safeHref)) {
          child.setAttribute('href', safeHref);
          child.setAttribute('rel', 'noopener noreferrer');
          if (safeHref.startsWith('http')) child.setAttribute('target', '_blank');
        }
        if (safeSrc && /^https?:\/\/|^\/uploads\/|^\/images\//i.test(safeSrc)) {
          child.setAttribute('src', safeSrc);
          if (safeAlt !== null) child.setAttribute('alt', safeAlt);
        } else if (tag === 'IMG') {
          child.remove();
          continue;
        }
        cleanNode(child);
      }
    }
  };

  cleanNode(tpl.content);
  return tpl.innerHTML;
}

export const hasRichHtml = (txt) =>
  /<(p|div|h[1-6]|ul|ol|li|strong|b|em|i|u|s|span|blockquote|br|font|a|hr)\b/i.test(String(txt || ''));

/**
 * Safely renders formatted HTML from the Admin RichTextEditor (bold, font size,
 * letter spacing, color, alignment, margins/indents, lists, quotes).
 * Falls back cleanly to plain text when no HTML tags are present.
 */
export default function RichText({ text, className = '', as = 'div', style }) {
  const raw = String(text || '');
  if (!raw) return null;
  if (!hasRichHtml(raw)) {
    const Tag = as;
    return <Tag className={className} style={style}>{raw}</Tag>;
  }
  const Tag = as;
  return (
    <Tag
      className={`dt-rich-inline ${className}`.trim()}
      style={style}
      dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(raw) }}
    />
  );
}
