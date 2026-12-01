export interface MemoLinkPart {
  text: string;
  href?: string;
}

const memoLinkPattern = /(?:https?:\/\/|www\.)[^\s<>"'、。！？；：）】」』〉》]+|mailto:[^\s<>"']+|tel:\+?[\d\s().-]{6,}\d|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+81[\s-]?\d{1,4}[\s-]?\d{2,4}[\s-]?\d{3,4}|0\d{1,4}[\s-]\d{2,4}[\s-]\d{3,4})/gi;

function trimTrailingPunctuation(value: string): [string, string] {
  let end = value.length;
  while (end > 0 && /[.,!?;:、。！？）】」』〉》]/u.test(value[end - 1])) end -= 1;
  let core = value.slice(0, end);
  while (core.endsWith(")")) {
    const opens = (core.match(/\(/g) ?? []).length;
    const closes = (core.match(/\)/g) ?? []).length;
    if (closes <= opens) break;
    core = core.slice(0, -1);
    end -= 1;
  }
  return [core, value.slice(end)];
}

function safeHref(value: string): string | undefined {
  if (/^(?:https?:\/\/|www\.)/i.test(value)) {
    const href = /^www\./i.test(value) ? `https://${value}` : value;
    try {
      const parsed = new URL(href);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? href : undefined;
    } catch {
      return undefined;
    }
  }
  if (/^mailto:/i.test(value)) {
    return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+(?:\?[^\s]*)?$/i.test(value) ? value : undefined;
  }
  if (/^tel:/i.test(value)) {
    const number = value.slice(4);
    const normalized = number.replace(/[^\d+]/g, "");
    return /^\+?\d{8,15}$/.test(normalized) ? `tel:${normalized}` : undefined;
  }
  if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) return `mailto:${value}`;
  if (/^(?:\+81[\s-]?\d{1,4}[\s-]?\d{2,4}[\s-]?\d{3,4}|0\d{1,4}[\s-]\d{2,4}[\s-]\d{3,4})$/.test(value)) {
    const normalized = value.replace(/[^\d+]/g, "").replace(/^0/, "+81");
    return `tel:${normalized}`;
  }
  return undefined;
}

export function splitMemoLinks(memo: string): MemoLinkPart[] {
  const parts: MemoLinkPart[] = [];
  const matcher = new RegExp(memoLinkPattern.source, memoLinkPattern.flags);
  let cursor = 0;
  for (const match of memo.matchAll(matcher)) {
    const raw = match[0];
    const index = match.index ?? 0;
    if (index > cursor) parts.push({ text: memo.slice(cursor, index) });
    const [token, trailing] = trimTrailingPunctuation(raw);
    if (token) {
      const href = safeHref(token);
      parts.push(href ? { text: token, href } : { text: token });
    }
    if (trailing) parts.push({ text: trailing });
    cursor = index + raw.length;
  }
  if (cursor < memo.length) parts.push({ text: memo.slice(cursor) });
  return parts.length ? parts : [{ text: memo }];
}
