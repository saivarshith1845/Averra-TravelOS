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
  let position = 0;
  for (const part of parts.slice(1)) {
    const split = part.indexOf("=");
    const isNamed = /^\s*[\w -]+=/.test(part);
    if (!isNamed) params[position += 1] = part.trim();
    else params[part.slice(0, split).trim().toLowerCase()] = part.slice(split + 1).trim();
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
  if (name === "UNESCO") return "UNESCO World Heritage Site";
  return "";
}

const ENTITIES = {
  nbsp: " ", thinsp: " ", ndash: "–", mdash: "—", hellip: "…", amp: "&", quot: '"', lt: "<", gt: ">", times: "×", deg: "°", frac12: "½",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", yen: "¥", pound: "£", euro: "€",
  aacute: "á", agrave: "à", acirc: "â", atilde: "ã", auml: "ä", ccedil: "ç", eacute: "é", egrave: "è", ecirc: "ê", euml: "ë",
  iacute: "í", icirc: "î", ntilde: "ñ", oacute: "ó", ocirc: "ô", ouml: "ö", uacute: "ú", ugrave: "ù", uuml: "ü", Eacute: "É"
};

function decodeEntity(entity, name) {
  if (name[0] === "#") return String.fromCodePoint(name[1] === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
  return ENTITIES[name] ?? entity;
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
    .replace(/&(#x?[\da-f]+|[a-z]+\d*);/gi, decodeEntity)
    .replace(/\(\s*[,;]?\s*\)/g, "")
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/(?<!\.)\.\.(?!\.)/g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

const splitSentences = (text) => text.match(/.+?(?:[.!?](?=\s+[A-Z0-9"'“(]|$)|$)/g) || [];

/** Keeps whole sentences up to a length, so shortened text never stops mid-thought. */
export function keepSentences(text, limit) {
  if (text.length <= limit) return text;
  const sentences = splitSentences(text);
  let kept = "";
  for (const sentence of sentences) {
    if ((kept + sentence).length > limit) break;
    kept += sentence;
  }
  return kept.trim();
}

// Prices and dated claims go stale, so sentences with them are dropped
const PRICE = /[€£$¥₹฿₣]\s?\d|\d\s?[€£¥₹฿]|\b(?:USD|EUR|GBP|INR|THB|IDR|Rp|MAD|Dhs?|Rs\.?|Fr\.?|CHF|MXN|AUD)\s?\d|\d[\d,.]*\s?(?:USD|EUR|INR|THB|IDR|MAD|Dhs?|CHF|MXN|AUD|euros?|dollars?|pesos?|rupees?|baht|yen|dirhams?|francs?|pounds?)\b|\bprices?\b|\bper (?:night|person)\b/i;
const DATED = /\b(?:as of|since|until|in|by) (?:\w+ )?20\d\d\b/i;

/** A listing's text as a short, finished description. */
export function readDescription(markup, limit) {
  const sentences = splitSentences(toPlainText(markup).replace(/^[\s.,;:*–-]+/, ""));
  const lasting = sentences.filter((sentence) => !PRICE.test(sentence) && !DATED.test(sentence) && !/:\s*$/.test(sentence));
  const text = keepSentences(lasting.join("").trim(), limit);
  if (!text) return "";
  return text[0].toUpperCase() + text.slice(1) + (/[\p{L}\p{N}]$/u.test(text) ? "." : "");
}

/** The safety notice at the top of an article about a dangerous country, or null. */
export function readWarning(text, limit) {
  const [box] = readTemplates(text.split(/^==/m)[0], ["warningbox"]);
  const warning = toPlainText(box?.params[1]);
  return keepSentences(warning, limit) || warning || null;
}

/** Removes banners, maps and notices that stand on their own lines. */
function removeBlockTemplates(text) {
  let result = text;
  for (let match = /^\{\{/m.exec(result); match;) {
    const end = findClosing(result, match.index);
    const isBlock = end !== -1 && /^\s*(?:\n|$)/.test(result.slice(end));
    if (isBlock) result = result.slice(0, match.index) + result.slice(end);
    const from = isBlock ? match.index : match.index + 2;
    const next = /^\{\{/m.exec(result.slice(from));
    match = next && { index: from + next.index };
  }
  return result;
}

// "(Hindi: दिल्ली Dillī)" and similar, which most visitors can't read
const OTHER_SCRIPT_NAMES = /\s*\([^()]*(?![\p{Script=Latin}])\p{L}[^()]*\)/gu;

/** The article's opening paragraphs, before the first heading. */
export function readLead(text, limit) {
  const paragraphs = removeBlockTemplates(text.split(/^==/m)[0])
    .split(/\n+/)
    .map((paragraph) => toPlainText(paragraph).replace(OTHER_SCRIPT_NAMES, ""))
    .filter((paragraph) => paragraph.length > 60 && !/^[|*#:]/.test(paragraph));
  return keepSentences(paragraphs.slice(0, 2).join(" "), limit);
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Monthly averages from an article's climate box, in °C and mm, or null when it has none. */
export function readClimate(text) {
  const start = text.search(/\{\{\s*climate/i);
  if (start === -1) return null;
  const box = text.slice(start, findClosing(text, start) - 2);
  const isImperial = /units\s*=\s*imperial/i.test(box);
  const toNumber = (value) => {
    const match = /[-−]?\d+(?:\.\d+)?/.exec(String(value ?? "").replace("−", "-"));
    return match ? Number(match[0]) : null;
  };
  const celsius = (value) => (value === null ? null : Math.round(isImperial ? ((value - 32) * 5) / 9 : value));
  const millimeters = (value) => (value === null ? null : Math.round(isImperial ? value * 25.4 : value));

  let rows;
  if (/^\{\{\s*climate chart/i.test(box)) {
    const values = box.split("|").slice(2).map((part) => part.trim()).filter((part) => /^[-−]?\d/.test(part)).map(toNumber);
    if (values.length < 36) return null;
    rows = MONTHS.map((_, i) => values.slice(i * 3, i * 3 + 3));
  } else {
    const params = readParams(box.slice(2));
    rows = MONTHS.map((month) => [params[`${month}low`], params[`${month}high`], params[`${month}precip`]].map(toNumber));
  }
  const climate = rows.map(([low, high, rain]) => ({ low: celsius(low), high: celsius(high), rain: millimeters(rain) }));
  return climate.every(({ low, high }) => low !== null && high !== null) ? climate : null;
}
