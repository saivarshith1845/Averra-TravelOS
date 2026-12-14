import { isLinkAlive } from "./http.mjs";

// Below this, Overture isn't sure the place exists
const MIN_CONFIDENCE = 0.6;

// Words that don't tell one place from another
const GENERIC = new Set(("the a an and of at in on by de del della di da do la le les el los las il lo l d du des san santa saint st " +
  "hotel hotels hostel guest guesthouse house home inn resort spa suites apartments lodge villa boutique " +
  "restaurant restaurante ristorante cafe coffee bar pub bistro kitchen grill food trattoria osteria pizzeria bakery " +
  "museum temple church park garden gardens beach market tower bridge palace square street road city national great old new").split(" "));

// What sort of place a name says it is. "Byculla Restaurant" isn't "Byculla Market"
const SORTS = {
  stay: "hotel hotels hostel guest guesthouse inn resort spa suites apartments lodge villa".split(" "),
  food: "restaurant restaurante ristorante cafe coffee bar pub bistro kitchen grill food trattoria osteria pizzeria bakery".split(" "),
  ...Object.fromEntries("museum temple church park market tower bridge palace square beach station stop".split(" ").map((word) => [word, [word]]))
};
const sortsIn = (name) => Object.keys(SORTS).filter((sort) => name.split(" ").some((word) => SORTS[sort].includes(word)));
const isOtherSort = (a, b) => {
  const [one, other] = [sortsIn(a), sortsIn(b)];
  return one.length > 0 && other.length > 0 && !one.some((sort) => other.includes(sort));
};

const words = (text) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/['’`]/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/**
 * Whether a name on the map means the listed place. Either it starts with the whole listed name, or most of
 * the telling words are shared and none of the shorter name's are missing. The town's name doesn't count.
 */
function isSameName(listed, onMap, town) {
  const [a, b] = [words(listed).join(" "), words(onMap).join(" ")];
  if (a === b) return true;
  if (isOtherSort(a, b) || (!/ (stop|station)\b/.test(a) && / (stop|station|parking)\b/.test(b))) return false;
  if ((a.includes(" ") && b.startsWith(`${a} `))) return true;
  const telling = (text) => [...new Set(text.split(" "))].filter((word) => !GENERIC.has(word) && !town.includes(word));
  const [short, long] = [telling(a), telling(b)].sort((x, y) => x.length - y.length);
  const shared = short.filter((word) => long.includes(word)).length;
  return short.length > 0 && shared === short.length && shared / long.length > 0.5;
}

const SELLS_FOOD = /food|grocer|market|deli|baker|butcher|cheese|chocolat|candy|wine|liquor|tea|coffee/;
// Company offices and car parks carry a place's name without being the place
const IS_NOT_THE_PLACE = /\b(management|corporate|offices?|parking)\b/i;

function isRightType(kind, { group, detail, names }) {
  if (IS_NOT_THE_PLACE.test(names[0])) return false;
  if (kind === "food") return group === "food_and_drink" || (group === "shopping" && SELLS_FOOD.test(detail || ""));
  return kind === "stay" ? group === "lodging" : group !== "lodging";
}

const isExact = (place, entry) => entry.names.some((name) => words(name).join(" ") === words(place.name).join(" "));

const distance = (a, b) => Math.hypot(a.latitude - b.latitude, (a.longitude - b.longitude) * Math.cos((a.latitude * Math.PI) / 180));

/**
 * Finds a listing among the businesses and landmarks around it.
 * Returns null when it isn't there, and { isClosed: true } when it has shut for good.
 */
export function findMatch(place, nearby) {
  const town = place.destination_id.split("-");
  const matches = nearby
    .filter((entry) => isRightType(place.kind, entry) && entry.names.some((name) => isSameName(place.name, name, town)))
    .sort((a, b) => isExact(place, b) - isExact(place, a) || b.confidence - a.confidence || distance(place, a) - distance(place, b));
  const closed = matches.find((entry) => entry.status === "permanently_closed");
  const open = matches.find((entry) => entry.status !== "permanently_closed" && entry.confidence >= MIN_CONFIDENCE);
  if (closed && (!open || closed.confidence >= open.confidence)) return { isClosed: true };
  return open || null;
}

/** Checks every link once, a few at a time. Returns the set of addresses that still work. */
export async function findWorkingLinks(urls) {
  const queue = [...new Set(urls)];
  const working = new Set();
  let done = 0;
  const worker = async () => {
    while (queue.length) {
      const url = queue.pop();
      if (await isLinkAlive(url)) working.add(url);
      done += 1;
      if (done % 200 === 0) console.log(`  ${done} links checked`);
    }
  };
  await Promise.all(Array.from({ length: 12 }, worker));
  return working;
}

const FOUNDED = "built|rebuilt|building|construct\\w*|complet\\w*|open(?:ed|ing)?|founded|foundation|found|establish\\w*|erected|inaugurat\\w*|consecrat\\w*|dedicated|creat\\w*|start\\w*|began|begun|beginning|dates?|dating|commission\\w*|inception|unveiled|formed|laid|designated|declared|proclaimed|launched";
const DESIGNED = "architects?|design\\w*|architecture";

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isNear = (text, value, hints, distance) =>
  new RegExp(`(?:\\b(?:${hints})\\b[^\\n]{0,${distance}}?${value})|(?:${value}[^\\n]{0,${distance}}?\\b(?:${hints})\\b)`, "i").test(text);

/** Keeps the dates, architects and heights that the place's Wikipedia article gives as well. */
export function keepConfirmedFacts(facts, article) {
  const text = (article || "").replace(/<!--[\s\S]*?-->|<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, " ").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/&nbsp;|–/g, " ");
  const isDesigner = (name) => isNear(text, escaped(name.split(" ").pop()), DESIGNED, 160);
  return {
    ...facts,
    since: facts.since && isNear(text, `\\b${escaped(facts.since).replace(/ /g, "[ -]")}\\b`, FOUNDED, 60) ? facts.since : null,
    architects: facts.architects.filter(isDesigner),
    height: facts.height && new RegExp(`\\b(?:${facts.height}|${facts.height - 1}\\.[5-9]\\d*|${facts.height}\\.[0-4]\\d*)(?:\\s|\\|)*(?:m\\b|met(?:re|er)s?\\b)`).test(text) ? facts.height : null
  };
}
