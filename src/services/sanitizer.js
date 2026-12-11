// HTML sanitization and plain-text extraction for rich diary entries

const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'B',
  'STRONG',
  'I',
  'EM',
  'U',
  'UL',
  'OL',
  'LI',
  'DIV',
  'SPAN',
]);

const ALLOWED_ALIGNMENTS = new Set(['left', 'center', 'right', 'justify']);

function sanitizeNode(node, doc) {
  if (node.nodeType === Node.TEXT_NODE) {
    return doc.createTextNode(node.textContent || '');
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const tagName = node.tagName.toUpperCase();
  if (!ALLOWED_TAGS.has(tagName)) {
    // Unwrap disallowed tags by preserving safe children text/formatting, dropping scripts/styles completely
    if (tagName === 'SCRIPT' || tagName === 'STYLE' || tagName === 'IFRAME' || tagName === 'OBJECT') {
      return null;
    }
    const fragment = doc.createDocumentFragment();
    for (const child of node.childNodes) {
      const cleanChild = sanitizeNode(child, doc);
      if (cleanChild) fragment.appendChild(cleanChild);
    }
    return fragment;
  }

  const cleanEl = doc.createElement(tagName.toLowerCase());

  // Preserve safe text-align style or align attribute
  const alignAttr = node.getAttribute('align');
  const styleAlign = node.style?.textAlign;
  const chosenAlign = styleAlign || alignAttr;
  if (chosenAlign && ALLOWED_ALIGNMENTS.has(chosenAlign.toLowerCase())) {
    cleanEl.style.textAlign = chosenAlign.toLowerCase();
  }

  for (const child of node.childNodes) {
    const cleanChild = sanitizeNode(child, doc);
    if (cleanChild) cleanEl.appendChild(cleanChild);
  }

  return cleanEl;
}

export function sanitizeDiaryHtml(rawHtml) {
  if (!rawHtml || typeof rawHtml !== 'string') return '';
  const parser = new DOMParser();
  const parsed = parser.parseFromString(`<div>${rawHtml}</div>`, 'text/html');
  const container = parsed.body.firstElementChild;
  if (!container) return '';

  const outDoc = document.implementation.createHTMLDocument('');
  const wrapper = outDoc.createElement('div');

  for (const child of container.childNodes) {
    const cleanChild = sanitizeNode(child, outDoc);
    if (cleanChild) wrapper.appendChild(cleanChild);
  }

  return wrapper.innerHTML;
}

export function htmlToPlainText(html) {
  if (!html || typeof html !== 'string') return '';
  const parser = new DOMParser();
  const parsed = parser.parseFromString(html, 'text/html');
  return (parsed.body.textContent || '').replace(/\s+/g, ' ').trim();
}
