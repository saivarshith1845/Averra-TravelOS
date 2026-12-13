/**
 * Where each destination's data comes from on Wikivoyage.
 * article: used for coordinates and facts.
 * guides:  articles to read places from. A trailing "/*" also reads the city's district articles.
 */
const row = (id, article, guides = [article]) => ({ id, article, guides });

export const DESTINATIONS = [
  row("goa", "Goa", ["Panaji", "Old Goa", "Bardez", "Palolem", "Anjuna", "Calangute", "Baga", "Candolim", "Dona Paula", "Ponda", "Margao", "Benaulim"]),
  row("mumbai", "Mumbai", ["Mumbai/*"]),
  row("new-delhi", "Delhi", ["Delhi/*"]),
  row("jaipur", "Jaipur"),
  row("agra", "Agra", ["Agra/*"]),
  row("kerala", "Kerala", ["Kochi/*", "Alappuzha", "Munnar", "Thiruvananthapuram", "Varkala", "Kumarakom"]),
  row("new-york", "New York City", [
    "Manhattan's Financial District", "TriBeCa", "SoHo (Manhattan)", "Manhattan Chinatown", "Lower East Side", "Greenwich Village",
    "East Village", "Chelsea (Manhattan)", "Gramercy Flatiron", "New York's Theater District", "Midtown East", "Central Park",
    "Upper East Side", "Upper West Side", "Harlem and Upper Manhattan", "Brooklyn/*"
  ]),
  row("los-angeles", "Los Angeles", ["Los Angeles/*", "Santa Monica", "Beverly Hills"]),
  row("san-francisco", "San Francisco", ["San Francisco/*"]),
  row("miami", "Miami", ["Miami/*", "Miami Beach"]),
  row("paris", "Paris", ["Paris/*"]),
  row("nice", "Nice"),
  row("kyoto", "Kyoto", ["Kyoto/*"]),
  row("tokyo", "Tokyo", ["Tokyo/*"]),
  row("rome", "Rome", ["Rome/*"]),
  row("amalfi", "Amalfi Coast", ["Amalfi Coast", "Amalfi", "Positano", "Ravello", "Sorrento", "Praiano"]),
  row("barcelona", "Barcelona", ["Barcelona/*"]),
  row("london", "London", ["London/*"]),
  row("bangkok", "Bangkok", ["Bangkok/*"]),
  row("bali", "Bali", ["Bali", "Ubud", "Seminyak", "Canggu", "Bukit Peninsula", "Sanur", "Uluwatu", "Denpasar"]),
  row("sydney", "Sydney", ["Sydney/*"]),
  row("swiss-alps", "Swiss Alps", [
    "Zermatt", "Interlaken", "Grindelwald", "Lauterbrunnen", "Wengen", "Mürren", "Brienz", "Meiringen", "Thun", "Spiez",
    "Kandersteg", "Saas-Fee", "Leukerbad", "Brig"
  ]),
  row("santorini", "Santorini", ["Santorini", "Fira", "Oia", "Perissa"]),
  row("marrakech", "Marrakech"),
  row("patagonia", "Patagonia (Argentina)", ["El Calafate", "El Chaltén", "El Chalten", "Bariloche", "Ushuaia", "Los Glaciares National Park", "Puerto Madryn"]),
  row("zanzibar", "Zanzibar", ["Zanzibar", "Stone Town", "Zanzibar City", "Nungwi", "Kendwa", "Paje"]),
  row("oaxaca", "Oaxaca (city)", ["Oaxaca (city)", "Monte Albán", "Monte Alban"])
];

/** Countries whose Wikivoyage article has a different name from ours. */
export const COUNTRY_ARTICLES = {
  "cabo-verde": "Cape Verde",
  "timor-leste": "East Timor",
  georgia: "Georgia (country)",
  palestine: "Palestinian territories",
  congo: "Republic of the Congo",
  micronesia: "Federated States of Micronesia"
};

/** Listed as currencies on Wikidata, but not money a visitor would use there. */
export const IGNORED_CURRENCIES = ["Bitcoin", "SOV", "CFP Franc", "East Timor centavo coins"];
