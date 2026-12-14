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

// Opinions, slang and advice addressed to the reader, which don't belong in a reference text
const INFORMAL = /!|\b(?:I|I'm|we|our|my|you|your|you'll|you're|guys?|locals?|awesome|yummy|delicious|tasty|cheap\w*|crappy|amazing\w*|super|tons|kinda|lovely|nice\w*|great|best|good|excellent|fantastic|fabulous|wonderful|incredibl[ey]|stunning|gorgeous|cute|cool|cozy|cosy|chic|hip|trendy|funky|friendly|helpful|decent|worth|must|don't|can't|isn't|won't|try|ask|beware|avoid|unfortunately|touristy|overpriced|expensive|pricey|affordable|reasonabl[ey]|value|budget|perfect\w*|pleasant|charming|beautiful\w*|pretty|very|really|quite|bit|lots?|fun|recommended|popular|famous|renowned|reputed)\b/i;

/** Keeps the plain, factual sentences of a listing. */
export function readFactualText(markup, limit) {
  const text = readDescription(markup, 2000);
  const factual = splitSentences(text).filter((sentence) => !INFORMAL.test(sentence) && /^\s*["'“‘]?[A-Z0-9]/.test(sentence));
  // Without the sentence before it, "It also has..." makes no sense
  while (factual.length && /^\s*(?:it|its|they|their|this|these|there|he|she|also|another|here|but|and|however)\b/i.test(factual[0])) factual.shift();
  return keepSentences(factual.join("").trim(), limit);
}

// Praise and guesses that the list above lets through
const SUBJECTIVE = /\b(?:hopefully|easily|probably|maybe|perhaps|seems?|feels?|somewhat|slightly|fairly|especially|ideal\w*|convenient\w*|competent|interesting|colou?rful|personable|extravagant\w*|flashy|quality|luxur\w*|elegan\w*|relax\w*|authentic|delightful|impressive|intimate|unique|picturesque|exotic|particular\w*|special|refined|contemporary|modern|stylish|noteworthy|exclusive|finest|fine|fresh|simple|spacious|comfortable|clean|quiet|busy|small|tiny|huge|little|only|considered|said|legendary|iconic|notable|known|well|better|bad|worse|worst|poor|rude|dents?|prefer\w*|enjoy|perhaps|however|but|though|although|should|could|may|might|can|see|check|just|all|every\w*|any|many|most|plenty|etc|low|high|rates?)\b/i;
// Details that change without anyone updating the article
const SHORT_LIVED = /%|www\.|\.com\b|\b(?:wi-?fi|wireless|internet|cards?|cash|discounts?|offers?|members?|website|online|book\w*|reserv\w*|menus?|daily|weekdays?|weekends?|week|open\w*|clos\w*|hours?|tickets?|admission|entry|entrance|fees?|free|price\w*|pay|staff|personnel|service|owners?|chef|manag\w*|breakfast|renovat\w*|refurbish\w*|recent\w*|current\w*|now|today|soon|newly|newest|latest|former\w*|used to|branch\w*|pick-?up|shuttle|airport|lockers?|towels?|TVs?|air-?condition\w*|a\/c|minutes?|min)\b/i;

/** The sentences of a listing that are still likely to be true, without opinions or details that go out of date. */
export function readLastingText(text, limit) {
  const kept = [];
  let wasDropped = true;
  for (const sentence of splitSentences(text)) {
    // "It also has..." makes no sense without the sentence before it
    const needsContext = /^\s*(?:it|its|they|their|this|these|those|there|he|she|his|her|also|another|here|and|has|have|both|other|a second)\b/i.test(sentence);
    const isKept = !SUBJECTIVE.test(sentence) && !SHORT_LIVED.test(sentence) && !(needsContext && wasDropped);
    if (isKept) kept.push(sentence);
    wasDropped = !isKept;
  }
  return keepSentences(kept.join("").trim(), limit);
}

const PRONUNCIATION = /\s*\((?=[^()]*(?:[^\p{Script=Latin}\p{N}\p{P}\p{S}\s]|\blit\.|\b(?:Japanese|French|Italian|Spanish|Catalan|German|Hindi|Arabic|Thai|Greek|Latin|Dutch|Portuguese|Konkani|Marathi|Malayalam|Turkish|Persian|Urdu|Sanskrit|Swahili|Indonesian|Balinese|Chinese|Romanian|Russian|Polish|Hebrew|Swiss German|Romansh)\b|pronounced|IPA|[ˈˌːəɪʊɔɛɑʒʃθŋɡ]|-[A-Z]{2,}|[A-Z]{2,}-))(?:[^()]|\([^()]*\))*\)/gu;

/** The first sentences of a Wikipedia article, without its notes on pronunciation. */
export function readIntro(text, limit) {
  const clean = text.split(/\n+/)[0]
    .replace(/\s*[[(]\s*[a-z]?\s*[\])]/g, "")
    .replace(/\s*\(\s*\[[^\]]*\]\s*\)/g, "")
    .replace(/\(\s*[A-Z-]{3,}\s*;\s*/g, "(")
    .replace(PRONUNCIATION, "")
    .replace(/\s*\((?:r|b|d|c|ca|fl)\.[^()]*\)/g, "")
    .replace(/\s*\([^()]*:[^()]*\)/g, "")
    .replace(/\(\s*[;,]\s*/g, "(")
    .replace(/\s*\(\s*\)/g, "")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/,\s*,/g, ",")
    .replace(/\s+/g, " ")
    .trim();
  const sentences = [];
  // "St. Peter" and "J. Smith" don't end a sentence
  for (const part of splitSentences(clean)) {
    if (/(?:\b(?:St|Mt|Dr|Mr|Mrs|Jr|Sr|No|Ft|vs|approx|ca?|lit|Sts|Ste|Ave|Blvd|U\.S|U\.K)|\b[A-Z])\.$/.test(sentences.at(-1) || "")) sentences[sentences.length - 1] += part;
    else sentences.push(part);
  }
  let kept = sentences[0] || "";
  for (const sentence of sentences.slice(1)) {
    if ((kept + sentence).length > limit || DATED.test(sentence) || !/[.!?]["'”’)]?$/.test(sentence)) break;
    kept += sentence;
  }
  return kept.trim();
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
