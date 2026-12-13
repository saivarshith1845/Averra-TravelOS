const CURRENCY_SIGNS = { EUR: "€", GBP: "£", USD: "US$", JPY: "¥", INR: "₹", KRW: "₩" };

/** Returns every top-level {{name|...}} in a page as { name, params }. */
export function readTemplates(text, names) {
  const wanted = new Set(names);
  const templates = [];
  for (let start = text.indexOf("{{"); start !== -1; start = text.indexOf("{{", start + 2)) {
    const name = /^\{\{\s*([a-z]+)\s*(?=[|\n}])/i.exec(text.slice(start, start + 40))?.[1]?.toLowerCase();
    if (!wanted.has(name)) continue;
    const end = findClosing(text, start);
    if (end === -1) continue;
    templates.push({ name, params: readParams(text.slice(start + 2, end - 2)) });
    start = end - 2;
  }
  return templates;
}

function findClosing(text, start) {
  let depth = 0;
  for (let i = start; i < text.length - 1; i += 1) {
    const pair = text[i] + text[i + 1];
    if (pair === "{{") { depth += 1; i += 1; }
    else if (pair === "}}") { depth -= 1; i += 1; if (depth === 0) return i + 1; }
  }
  return -1;
}

function readParams(body) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (let i = 0; i < body.length; i += 1) {
    const pair = body.slice(i, i + 2);
    if (pair === "{{" || pair === "[[") { depth += 1; current += pair; i += 1; }
    else if (pair === "}}" || pair === "]]") { depth -= 1; current += pair; i += 1; }
    else if (body[i] === "|" && depth === 0) { parts.push(current); current = ""; }
    else current += body[i];
  }
  parts.push(current);
  const params = {};
  for (const part of parts.slice(1)) {
    const split = part.indexOf("=");
    if (split > 0) params[part.slice(0, split).trim().toLowerCase()] = part.slice(split + 1).trim();
  }
  return params;
}

function replaceTemplate(body) {
  const [rawName, ...rest] = body.split("|").map((part) => part.trim());
  const name = rawName.toUpperCase();
  const values = rest.filter((part) => !/^[a-z_]+\s*=/i.test(part));
  if (CURRENCY_SIGNS[name]) return `${CURRENCY_SIGNS[name]}${values[0] || ""}`;
  if (/^[A-Z]{3}$/.test(name) && /\d/.test(values[0] || "")) return `${name} ${values[0]}`;
  if (["CONVERT", "KM", "M", "FT", "MI", "MILE", "MILES", "MIN", "FOOT", "METER", "KG", "SQUARE METER", "HA"].includes(name)) {
    const unit = name === "CONVERT" ? values[1] : { FOOT: "ft", METER: "m", MILE: "mi", MILES: "mi", HA: "ha" }[name] || name.toLowerCase();
    return values[0] ? `${values[0]} ${unit || ""}`.trim() : "";
  }
  if (["LANG", "TRANSL"].includes(name)) return values.at(-1) || "";
  if (["NOWRAP", "SMALL", "ABBR", "FORMATNUM", "IAST", "STATION"].includes(name)) return values[0] || "";
  return "";
}

/** Turns wiki markup into plain sentences. */
export function toPlainText(markup = "") {
  let text = markup
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/gi, "")
    .replace(/<br\s*\/?>/gi, " ");
  for (let previous = ""; previous !== text;) {
    previous = text;
    text = text.replace(/\{\{([^{}]*)\}\}/g, (_, body) => replaceTemplate(body));
  }
  for (let previous = ""; previous !== text;) {
    previous = text;
    text = text.replace(/\[\[(?:File|Image):(?:[^[\]]|\[\[[^\]]*\]\])*\]\]/gi, "");
  }
  return text
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/\[(?:https?:)?\/\/\S+\s+([^\]]+)\]/g, "$1")
    .replace(/\[?(?:https?:)?\/\/\S+\]?/g, "")
    .replace(/'{2,}/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;|&#160;/g, " ").replace(/&ndash;/g, "–").replace(/&mdash;/g, "—").replace(/&amp;/g, "&")
    .replace(/\(\s*[,;]?\s*\)/g, "")
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** Keeps whole sentences up to a length, so shortened text never stops mid-thought. */
export function keepSentences(text, limit) {
  if (text.length <= limit) return text;
  const sentences = text.match(/.+?(?:[.!?](?=\s+[A-Z0-9"'“(]|$)|$)/g) || [];
  let kept = "";
  for (const sentence of sentences) {
    if ((kept + sentence).length > limit) break;
    kept += sentence;
  }
  return kept.trim();
}

/** The article's opening paragraphs, before the first heading. */
export function readLead(text, limit) {
  const intro = text.split(/^==/m)[0];
  const paragraphs = intro.split(/\n{2,}|\n/).map(toPlainText).filter((p) => p.length > 60 && !/^[|*#:]/.test(p));
  return keepSentences(paragraphs.slice(0, 2).join(" "), limit);
}
