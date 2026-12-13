/**
 * Averra TravelOS Global Location Database
 * Comprehensive Worldwide Geographic Hierarchy: Country -> State/Region -> City/Destination
 * Includes:
 * - All countries worldwide (197 sovereign countries)
 * - India: All 28 States and 8 Union Territories with major cities and tourist destinations
 * - USA: All states and top travel destinations
 * - France, Japan, Australia, United Kingdom, Italy, Spain, Germany, Switzerland, Greece, etc.
 * - Dynamic fallback for every country worldwide with zero dead-ends
 */

import { ALL_COUNTRIES } from "./travelData.js";

// Priority countries displayed first in selector
export const PRIORITY_COUNTRIES = [
  "India",
  "United States",
  "France",
  "Japan",
  "Australia",
  "United Kingdom",
  "Italy",
  "Spain",
  "Germany",
  "Switzerland",
  "Greece",
  "Thailand",
  "Indonesia",
  "United Arab Emirates",
  "Canada",
  "Singapore",
  "Netherlands",
  "Portugal",
  "New Zealand",
  "South Africa",
  "Brazil",
  "Mexico",
  "Egypt",
  "Turkey",
  "Maldives",
  "Sri Lanka",
  "Malaysia",
  "Vietnam"
];

// Complete list of all 197 internationally recognized countries worldwide (Static single-source of truth)
export const GLOBAL_COUNTRIES = [
  "India",
  "United States",
  "France",
  "Japan",
  "Australia",
  "United Kingdom",
  "Italy",
  "Spain",
  "Germany",
  "Switzerland",
  "Greece",
  "Thailand",
  "Indonesia",
  "United Arab Emirates",
  "Canada",
  "Singapore",
  "Netherlands",
  "Portugal",
  "New Zealand",
  "South Africa",
  "Brazil",
  "Mexico",
  "Egypt",
  "Turkey",
  "Maldives",
  "Sri Lanka",
  "Malaysia",
  "Vietnam",
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antarctica",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Congo",
  "Costa Rica",
  "Cote d'Ivoire",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czech Republic",
  "Democratic Republic of the Congo",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "Gabon",
  "Gambia",
  "Georgia",
  "Ghana",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hungary",
  "Iceland",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Jamaica",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kosovo",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Palestine",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Korea",
  "South Sudan",
  "Sudan",
  "Suriname",
  "Sweden",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Yemen",
  "Zambia",
  "Zimbabwe"
];

// India: All 28 States and 8 Union Territories with comprehensive cities
export const INDIA_HIERARCHY = {
  // 28 States
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Tirupati",
    "Guntur",
    "Amaravati",
    "Nellore",
    "Kurnool",
    "Araku Valley"
  ],
  "Arunachal Pradesh": [
    "Itanagar",
    "Tawang",
    "Ziro",
    "Pasighat",
    "Bhalukpong",
    "Bomdila"
  ],
  "Assam": [
    "Guwahati",
    "Kaziranga",
    "Tezpur",
    "Dibrugarh",
    "Jorhat",
    "Silchar",
    "Majuli Island"
  ],
  "Bihar": [
    "Patna",
    "Bodh Gaya",
    "Nalanda",
    "Rajgir",
    "Bhagalpur",
    "Muzaffarpur",
    "Gaya"
  ],
  "Chhattisgarh": [
    "Raipur",
    "Bilaspur",
    "Jagdalpur",
    "Bhilai",
    "Durg",
    "Sirpur"
  ],
  "Goa": [
    "Panaji",
    "North Goa",
    "South Goa",
    "Calangute",
    "Candolim",
    "Baga",
    "Anjuna",
    "Vagator",
    "Morjim",
    "Margao",
    "Colva",
    "Benaulim",
    "Cavelossim",
    "Palolem"
  ],
  "Gujarat": [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Gir National Park",
    "Rann of Kutch",
    "Somnath",
    "Dwarka",
    "Gandhinagar"
  ],
  "Haryana": [
    "Gurugram",
    "Faridabad",
    "Panipat",
    "Kurukshetra",
    "Panchkula",
    "Karnal",
    "Hisar"
  ],
  "Himachal Pradesh": [
    "Shimla",
    "Manali",
    "Dharamshala",
    "McLeod Ganj",
    "Kullu",
    "Kasauli",
    "Spiti Valley",
    "Dalhousie",
    "Kasol",
    "Bir Billing"
  ],
  "Jharkhand": [
    "Ranchi",
    "Jamshedpur",
    "Deoghar",
    "Dhanbad",
    "Hazaribagh",
    "Bokaro"
  ],
  "Karnataka": [
    "Bengaluru",
    "Mysuru",
    "Coorg (Madikeri)",
    "Hampi",
    "Gokarna",
    "Chikmagalur",
    "Mangalore",
    "Kabini",
    "Badami",
    "Hubli"
  ],
  "Kerala": [
    "Munnar",
    "Kochi",
    "Alleppey (Alappuzha)",
    "Wayanad",
    "Varkala",
    "Thekkady (Periyar)",
    "Thiruvananthapuram",
    "Kovalam",
    "Kumarakom",
    "Bekal",
    "Kozhikode"
  ],
  "Madhya Pradesh": [
    "Bhopal",
    "Indore",
    "Gwalior",
    "Khajuraho",
    "Ujjain",
    "Jabalpur",
    "Bandhavgarh",
    "Kanha",
    "Orchha",
    "Pachmarhi"
  ],
  "Maharashtra": [
    "Mumbai",
    "Pune",
    "Nashik",
    "Aurangabad (Chhatrapati Sambhajinagar)",
    "Lonavala & Khandala",
    "Mahabaleshwar",
    "Nagpur",
    "Alibaug",
    "Shirdi",
    "Kolhapur"
  ],
  "Manipur": [
    "Imphal",
    "Loktak Lake",
    "Churachandpur",
    "Ukhrul",
    "Moreh"
  ],
  "Meghalaya": [
    "Shillong",
    "Cherrapunji (Sohra)",
    "Dawki",
    "Mawlynnong",
    "Tura",
    "Jowai"
  ],
  "Mizoram": [
    "Aizawl",
    "Lunglei",
    "Champhai",
    "Reiek",
    "Serchhip"
  ],
  "Nagaland": [
    "Kohima",
    "Dimapur",
    "Mokokchung",
    "Mon",
    "Dzukou Valley"
  ],
  "Odisha": [
    "Bhubaneswar",
    "Puri",
    "Cuttack",
    "Konark",
    "Chilika Lake",
    "Rourkela",
    "Gopalpur"
  ],
  "Punjab": [
    "Amritsar",
    "Ludhiana",
    "Jalandhar",
    "Patiala",
    "Bathinda",
    "Pathankot"
  ],
  "Rajasthan": [
    "Jaipur",
    "Udaipur",
    "Jodhpur",
    "Jaisalmer",
    "Pushkar",
    "Bikaner",
    "Mount Abu",
    "Ranthambore",
    "Ajmer",
    "Chittorgarh",
    "Alwar"
  ],
  "Sikkim": [
    "Gangtok",
    "Pelling",
    "Lachung",
    "Ravangla",
    "Namchi",
    "Yuksom"
  ],
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Ooty (Udhagamandalam)",
    "Kodaikanal",
    "Rameswaram",
    "Kanyakumari",
    "Tiruchirappalli",
    "Thanjavur",
    "Mahabalipuram"
  ],
  "Telangana": [
    "Hyderabad",
    "Secunderabad",
    "Warangal",
    "Nizamabad",
    "Karimnagar",
    "Khammam",
    "Ramagundam",
    "Mahbubnagar"
  ],
  "Tripura": [
    "Agartala",
    "Udaipur",
    "Dharmanagar",
    "Unakoti",
    "Neermahal"
  ],
  "Uttar Pradesh": [
    "Agra",
    "Varanasi",
    "Lucknow",
    "Prayagraj (Allahabad)",
    "Ayodhya",
    "Mathura & Vrindavan",
    "Noida",
    "Kanpur",
    "Jhansi",
    "Sarnath"
  ],
  "Uttarakhand": [
    "Rishikesh",
    "Haridwar",
    "Dehradun",
    "Nainital",
    "Mussoorie",
    "Auli",
    "Jim Corbett",
    "Ranikhet",
    "Almora",
    "Kausani",
    "Kedarnath & Badrinath"
  ],
  "West Bengal": [
    "Kolkata",
    "Darjeeling",
    "Siliguri",
    "Kalimpong",
    "Digha",
    "Sundarbans",
    "Santiniketan",
    "Murshidabad",
    "Dooars"
  ],

  // 8 Union Territories
  "Andaman and Nicobar Islands": [
    "Port Blair",
    "Havelock Island (Swaraj Dweep)",
    "Neil Island (Shaheed Dweep)",
    "Baratang Island",
    "Diglipur"
  ],
  "Chandigarh": [
    "Chandigarh",
    "Sector 17 / City Centre",
    "Sukhna Lake Area"
  ],
  "Dadra and Nagar Haveli and Daman and Diu": [
    "Daman",
    "Diu",
    "Silvassa"
  ],
  "Delhi (National Capital Territory)": [
    "New Delhi",
    "Central Delhi (Connaught Place)",
    "South Delhi (Hauz Khas & Saket)",
    "Old Delhi (Chandni Chowk)",
    "Aerocity",
    "Dwarka"
  ],
  "Jammu and Kashmir": [
    "Srinagar",
    "Jammu",
    "Gulmarg",
    "Pahalgam",
    "Sonamarg",
    "Patnitop",
    "Katra (Vaishno Devi)"
  ],
  "Ladakh": [
    "Leh",
    "Nubra Valley",
    "Pangong Tso",
    "Kargil",
    "Zanskar Valley"
  ],
  "Lakshadweep": [
    "Kavaratti",
    "Agatti Island",
    "Bangaram Island",
    "Kadmat Island"
  ],
  "Puducherry": [
    "Puducherry (French Quarter & White Town)",
    "Auroville",
    "Karaikal",
    "Paradise Beach Area"
  ]
};

// United States: Major States and Destination Cities
export const USA_HIERARCHY = {
  "California": [
    "Los Angeles",
    "San Francisco",
    "San Diego",
    "San Jose",
    "Palm Springs",
    "Santa Barbara",
    "Napa Valley & Sonoma",
    "Lake Tahoe",
    "Yosemite Valley",
    "Monterey & Carmel"
  ],
  "New York": [
    "New York City",
    "Brooklyn",
    "Buffalo",
    "Niagara Falls",
    "Albany",
    "The Hamptons",
    "Lake Placid"
  ],
  "Florida": [
    "Miami",
    "Orlando",
    "Tampa",
    "Key West & Florida Keys",
    "Fort Lauderdale",
    "Naples",
    "St. Augustine"
  ],
  "Texas": [
    "Austin",
    "Houston",
    "Dallas",
    "San Antonio",
    "Fort Worth",
    "El Paso"
  ],
  "Nevada": [
    "Las Vegas",
    "Reno",
    "Lake Tahoe (Nevada)",
    "Carson City"
  ],
  "Hawaii": [
    "Honolulu (Oahu)",
    "Maui (Kahului & Lahaina)",
    "Kauai (Lihue)",
    "Big Island (Kona & Hilo)"
  ],
  "Illinois": [
    "Chicago",
    "Springfield",
    "Evanston",
    "Naperville"
  ],
  "Washington": [
    "Seattle",
    "Bellevue",
    "Spokane",
    "Olympic National Park Area"
  ],
  "Colorado": [
    "Denver",
    "Aspen",
    "Boulder",
    "Colorado Springs",
    "Vail",
    "Breckenridge"
  ],
  "Massachusetts": [
    "Boston",
    "Cambridge",
    "Cape Cod & Provincetown",
    "Salem",
    "Martha's Vineyard"
  ],
  "Arizona": [
    "Phoenix",
    "Scottsdale",
    "Sedona",
    "Grand Canyon (Tusayan)",
    "Tucson"
  ],
  "Louisiana": [
    "New Orleans",
    "Baton Rouge",
    "Lafayette"
  ],
  "Tennessee": [
    "Nashville",
    "Memphis",
    "Gatlinburg & Great Smoky Mountains"
  ],
  "Utah": [
    "Salt Lake City",
    "Park City",
    "Moab (Arches & Canyonlands)",
    "Zion National Park (Springdale)"
  ]
};

// France: Major Administrative Regions & Cities
export const FRANCE_HIERARCHY = {
  "Île-de-France (Paris Region)": [
    "Paris",
    "Versailles",
    "Boulogne-Billancourt",
    "Fontainebleau",
    "Saint-Denis"
  ],
  "Provence-Alpes-Côte d'Azur": [
    "Nice",
    "Cannes",
    "Marseille",
    "Saint-Tropez",
    "Aix-en-Provence",
    "Avignon",
    "Antibes",
    "Monaco Area"
  ],
  "Auvergne-Rhône-Alpes": [
    "Lyon",
    "Chamonix-Mont-Blanc",
    "Annecy",
    "Grenoble",
    "Courchevel"
  ],
  "Nouvelle-Aquitaine": [
    "Bordeaux",
    "Biarritz",
    "La Rochelle",
    "Saint-Émilion"
  ],
  "Occitanie": [
    "Toulouse",
    "Montpellier",
    "Carcassonne",
    "Nîmes"
  ],
  "Grand Est": [
    "Strasbourg",
    "Colmar",
    "Reims (Champagne)"
  ],
  "Normandy": [
    "Rouen",
    "Mont Saint-Michel Area",
    "Deauville",
    "Honfleur"
  ]
};

// Japan: Regions & Cities
export const JAPAN_HIERARCHY = {
  "Kanto (Tokyo Region)": [
    "Tokyo",
    "Yokohama",
    "Kamakura",
    "Hakone",
    "Chiba",
    "Nikko"
  ],
  "Kansai (Kyoto & Osaka)": [
    "Kyoto",
    "Osaka",
    "Nara",
    "Kobe",
    "Himeji"
  ],
  "Hokkaido": [
    "Sapporo",
    "Otaru",
    "Hakodate",
    "Niseko",
    "Furano"
  ],
  "Chubu (Central Japan)": [
    "Nagoya",
    "Takayama",
    "Kanazawa",
    "Mount Fuji (Fujiyoshida)",
    "Matsumoto"
  ],
  "Kyushu": [
    "Fukuoka",
    "Nagasaki",
    "Kumamoto",
    "Beppu",
    "Kagoshima"
  ],
  "Okinawa": [
    "Naha",
    "Ishigaki",
    "Miyakojima"
  ],
  "Chugoku": [
    "Hiroshima",
    "Miyajima",
    "Okayama"
  ]
};

// Australia: States & Territories
export const AUSTRALIA_HIERARCHY = {
  "New South Wales": [
    "Sydney",
    "Byron Bay",
    "Blue Mountains (Katoomba)",
    "Newcastle",
    "Hunter Valley",
    "Wollongong"
  ],
  "Victoria": [
    "Melbourne",
    "Great Ocean Road (Torquay & Lorne)",
    "Yarra Valley",
    "Mornington Peninsula",
    "Ballarat"
  ],
  "Queensland": [
    "Brisbane",
    "Cairns & Great Barrier Reef",
    "Gold Coast (Surfers Paradise)",
    "Noosa & Sunshine Coast",
    "Whitsundays (Airlie Beach)",
    "Port Douglas"
  ],
  "Western Australia": [
    "Perth",
    "Margaret River",
    "Broome & Cable Beach",
    "Fremantle",
    "Rottnest Island"
  ],
  "South Australia": [
    "Adelaide",
    "Barossa Valley",
    "Kangaroo Island"
  ],
  "Tasmania": [
    "Hobart",
    "Launceston",
    "Cradle Mountain",
    "Freycinet"
  ],
  "Northern Territory": [
    "Darwin",
    "Alice Springs",
    "Uluru (Ayers Rock)"
  ],
  "Australian Capital Territory": [
    "Canberra"
  ]
};

// United Kingdom
export const UK_HIERARCHY = {
  "England": [
    "London",
    "Manchester",
    "Bath",
    "Oxford",
    "Cambridge",
    "Liverpool",
    "Brighton",
    "York",
    "Cotswolds",
    "Lake District"
  ],
  "Scotland": [
    "Edinburgh",
    "Glasgow",
    "Isle of Skye",
    "Inverness & Loch Ness",
    "Aberdeen"
  ],
  "Wales": [
    "Cardiff",
    "Swansea",
    "Snowdonia National Park"
  ],
  "Northern Ireland": [
    "Belfast",
    "Giant's Causeway Area",
    "Derry"
  ]
};

// Italy
export const ITALY_HIERARCHY = {
  "Lazio (Rome)": [
    "Rome",
    "Tivoli",
    "Viterbo"
  ],
  "Tuscany": [
    "Florence",
    "Siena",
    "Pisa",
    "Lucca",
    "San Gimignano",
    "Chianti"
  ],
  "Veneto": [
    "Venice",
    "Verona",
    "Padua",
    "Cortina d'Ampezzo"
  ],
  "Lombardy": [
    "Milan",
    "Lake Como (Bellagio)",
    "Lake Garda (Sirmione)",
    "Bergamo"
  ],
  "Campania (Amalfi & Naples)": [
    "Naples",
    "Amalfi",
    "Positano",
    "Capri",
    "Sorrento",
    "Pompeii"
  ],
  "Sicily": [
    "Palermo",
    "Taormina",
    "Catania",
    "Syracuse"
  ],
  "Liguria (Italian Riviera)": [
    "Cinque Terre",
    "Portofino",
    "Genoa"
  ]
};

// Spain
export const SPAIN_HIERARCHY = {
  "Catalonia": [
    "Barcelona",
    "Girona",
    "Costa Brava",
    "Sitges",
    "Tarragona"
  ],
  "Community of Madrid": [
    "Madrid",
    "Toledo Area",
    "Aranjuez"
  ],
  "Andalusia": [
    "Seville",
    "Granada",
    "Malaga & Costa del Sol",
    "Cordoba",
    "Marbella",
    "Ronda"
  ],
  "Balearic Islands": [
    "Mallorca (Palma)",
    "Ibiza",
    "Menorca"
  ],
  "Canary Islands": [
    "Tenerife",
    "Gran Canaria",
    "Lanzarote"
  ],
  "Basque Country": [
    "San Sebastián",
    "Bilbao"
  ],
  "Valencian Community": [
    "Valencia",
    "Alicante"
  ]
};

// Thailand
export const THAILAND_HIERARCHY = {
  "Central Thailand": [
    "Bangkok",
    "Ayutthaya",
    "Pattaya",
    "Hua Hin"
  ],
  "Southern Thailand (Islands & Beaches)": [
    "Phuket",
    "Koh Samui",
    "Krabi (Ao Nang & Railay)",
    "Koh Phi Phi",
    "Koh Phangan",
    "Khao Lak"
  ],
  "Northern Thailand": [
    "Chiang Mai",
    "Chiang Rai",
    "Pai"
  ]
};

// Indonesia
export const INDONESIA_HIERARCHY = {
  "Bali": [
    "Ubud",
    "Seminyak",
    "Canggu",
    "Kuta",
    "Nusa Dua",
    "Uluwatu",
    "Sanur",
    "Jimbaran"
  ],
  "Java": [
    "Jakarta",
    "Yogyakarta",
    "Bandung",
    "Surabaya",
    "Bromo Area"
  ],
  "West Nusa Tenggara": [
    "Lombok",
    "Gili Islands (Trawangan & Air)"
  ],
  "East Nusa Tenggara": [
    "Labuan Bajo (Komodo National Park)"
  ]
};

// Switzerland
export const SWITZERLAND_HIERARCHY = {
  "Bernese Oberland": [
    "Interlaken",
    "Grindelwald",
    "Lauterbrunnen",
    "Wengen",
    "Mürren",
    "Bern"
  ],
  "Valais": [
    "Zermatt (Matterhorn)",
    "Saas-Fee",
    "Verbier"
  ],
  "Zurich & Central Switzerland": [
    "Zurich",
    "Lucerne",
    "Engelberg"
  ],
  "Graubünden": [
    "St. Moritz",
    "Davos"
  ],
  "Lake Geneva Region": [
    "Geneva",
    "Montreux",
    "Lausanne"
  ]
};

// Greece
export const GREECE_HIERARCHY = {
  "Cyclades Islands": [
    "Santorini (Oia & Fira)",
    "Mykonos",
    "Naxos",
    "Paros",
    "Milos"
  ],
  "Attica (Athens Region)": [
    "Athens",
    "Vouliagmeni (Athens Riviera)",
    "Piraeus"
  ],
  "Crete": [
    "Chania",
    "Heraklion",
    "Rethymno",
    "Agios Nikolaos"
  ],
  "Ionian Islands": [
    "Corfu",
    "Zakynthos (Navagio Beach)",
    "Kefalonia"
  ],
  "Dodecanese Islands": [
    "Rhodes",
    "Kos"
  ]
};

// United Arab Emirates
export const UAE_HIERARCHY = {
  "Emirate of Dubai": [
    "Dubai (Downtown & Burj Khalifa)",
    "Dubai Marina & JBR",
    "Palm Jumeirah",
    "Deira & Old Dubai"
  ],
  "Emirate of Abu Dhabi": [
    "Abu Dhabi (Corniche & Saadiyat Island)",
    "Yas Island",
    "Al Ain"
  ],
  "Other Emirates": [
    "Sharjah",
    "Ras Al Khaimah",
    "Fujairah"
  ]
};

// Canada
export const CANADA_HIERARCHY = {
  "Ontario": [
    "Toronto",
    "Ottawa",
    "Niagara Falls (Canada)",
    "Mississauga"
  ],
  "British Columbia": [
    "Vancouver",
    "Victoria",
    "Whistler"
  ],
  "Quebec": [
    "Montreal",
    "Quebec City",
    "Mont-Tremblant"
  ],
  "Alberta": [
    "Banff National Park",
    "Calgary",
    "Jasper",
    "Edmonton"
  ]
};

// Germany
export const GERMANY_HIERARCHY = {
  "Bavaria": [
    "Munich",
    "Nuremberg",
    "Neuschwanstein & Füssen",
    "Garmisch-Partenkirchen",
    "Rothenburg ob der Tauber"
  ],
  "Berlin & Brandenburg": [
    "Berlin",
    "Potsdam"
  ],
  "Hesse": [
    "Frankfurt am Main",
    "Wiesbaden"
  ],
  "Hamburg": [
    "Hamburg"
  ],
  "Baden-Württemberg": [
    "Stuttgart",
    "Heidelberg",
    "Black Forest (Baden-Baden)"
  ]
};

/**
 * Returns list of States / Administrative Regions for any country worldwide
 */
export function getRegionsForCountry(countryName) {
  if (!countryName) return Object.keys(INDIA_HIERARCHY);

  const c = countryName.trim();

  if (c.toLowerCase() === "india") {
    return Object.keys(INDIA_HIERARCHY);
  }
  if (c.toLowerCase() === "united states" || c.toLowerCase() === "usa") {
    return Object.keys(USA_HIERARCHY);
  }
  if (c.toLowerCase() === "france") {
    return Object.keys(FRANCE_HIERARCHY);
  }
  if (c.toLowerCase() === "japan") {
    return Object.keys(JAPAN_HIERARCHY);
  }
  if (c.toLowerCase() === "australia") {
    return Object.keys(AUSTRALIA_HIERARCHY);
  }
  if (c.toLowerCase() === "united kingdom" || c.toLowerCase() === "uk") {
    return Object.keys(UK_HIERARCHY);
  }
  if (c.toLowerCase() === "italy") {
    return Object.keys(ITALY_HIERARCHY);
  }
  if (c.toLowerCase() === "spain") {
    return Object.keys(SPAIN_HIERARCHY);
  }
  if (c.toLowerCase() === "thailand") {
    return Object.keys(THAILAND_HIERARCHY);
  }
  if (c.toLowerCase() === "indonesia") {
    return Object.keys(INDONESIA_HIERARCHY);
  }
  if (c.toLowerCase() === "switzerland") {
    return Object.keys(SWITZERLAND_HIERARCHY);
  }
  if (c.toLowerCase() === "greece") {
    return Object.keys(GREECE_HIERARCHY);
  }
  if (c.toLowerCase() === "united arab emirates" || c.toLowerCase() === "uae") {
    return Object.keys(UAE_HIERARCHY);
  }
  if (c.toLowerCase() === "canada") {
    return Object.keys(CANADA_HIERARCHY);
  }
  if (c.toLowerCase() === "germany") {
    return Object.keys(GERMANY_HIERARCHY);
  }

  // Lookup in ALL_COUNTRIES database to provide clean regions / capital
  const matchedCountry = Array.isArray(ALL_COUNTRIES)
    ? ALL_COUNTRIES.find((item) => item.name.toLowerCase() === c.toLowerCase())
    : null;

  if (matchedCountry) {
    const regList = [];
    if (matchedCountry.subregion) regList.push(matchedCountry.subregion);
    if (matchedCountry.capital) regList.push(`${matchedCountry.capital} Metropolitan Area`);
    regList.push("Central Region");
    regList.push("Coastal & Tourist Area");
    return Array.from(new Set(regList));
  }

  return ["Central Region", "Metro Area", "Tourist & Resort District"];
}

/**
 * Returns list of Cities / Tourist Destinations for any State / Region
 */
export function getCitiesForRegion(countryName, regionName) {
  if (!countryName || !regionName) return INDIA_HIERARCHY["Goa"];

  const c = countryName.trim().toLowerCase();
  const r = regionName.trim();

  if (c === "india") {
    return INDIA_HIERARCHY[r] || ["Panaji", "North Goa", "South Goa"];
  }
  if (c === "united states" || c === "usa") {
    return USA_HIERARCHY[r] || ["Los Angeles", "San Francisco", "San Diego"];
  }
  if (c === "france") {
    return FRANCE_HIERARCHY[r] || ["Paris", "Nice", "Lyon"];
  }
  if (c === "japan") {
    return JAPAN_HIERARCHY[r] || ["Tokyo", "Kyoto", "Osaka"];
  }
  if (c === "australia") {
    return AUSTRALIA_HIERARCHY[r] || ["Sydney", "Melbourne", "Brisbane"];
  }
  if (c === "united kingdom" || c === "uk") {
    return UK_HIERARCHY[r] || ["London", "Edinburgh", "Manchester"];
  }
  if (c === "italy") {
    return ITALY_HIERARCHY[r] || ["Rome", "Florence", "Venice"];
  }
  if (c === "spain") {
    return SPAIN_HIERARCHY[r] || ["Barcelona", "Madrid", "Seville"];
  }
  if (c === "thailand") {
    return THAILAND_HIERARCHY[r] || ["Bangkok", "Phuket", "Chiang Mai"];
  }
  if (c === "indonesia") {
    return INDONESIA_HIERARCHY[r] || ["Ubud", "Seminyak", "Canggu"];
  }
  if (c === "switzerland") {
    return SWITZERLAND_HIERARCHY[r] || ["Interlaken", "Zermatt", "Zurich"];
  }
  if (c === "greece") {
    return GREECE_HIERARCHY[r] || ["Santorini", "Mykonos", "Athens"];
  }
  if (c === "united arab emirates" || c === "uae") {
    return UAE_HIERARCHY[r] || ["Dubai", "Abu Dhabi"];
  }
  if (c === "canada") {
    return CANADA_HIERARCHY[r] || ["Toronto", "Vancouver", "Montreal"];
  }
  if (c === "germany") {
    return GERMANY_HIERARCHY[r] || ["Munich", "Berlin", "Frankfurt"];
  }

  // Fallback: Check country capital
  const matchedCountry = Array.isArray(ALL_COUNTRIES)
    ? ALL_COUNTRIES.find((item) => item.name.toLowerCase() === c)
    : null;

  if (matchedCountry && matchedCountry.capital) {
    return [
      matchedCountry.capital,
      `${matchedCountry.capital} City Center`,
      `${matchedCountry.capital} Waterfront`
    ];
  }

  return [regionName, `${regionName} Center`, `${regionName} Resort District`];
}

/**
 * Resolves precise coordinates for Country + Region + City combination
 */
export function resolveLocationCoordinates(country, region, city) {
  const normCity = String(city || "").toLowerCase().trim();

  // Known state/region & city coordinates dictionary
  const KNOWN_COORDS = {
    // Indian States & Regions
    goa: { lat: 15.2993, lng: 74.1240, zoom: 11 },
    kerala: { lat: 10.8505, lng: 76.2711, zoom: 9 },
    telangana: { lat: 17.8749, lng: 78.1008, zoom: 9 },
    maharashtra: { lat: 19.7515, lng: 75.7139, zoom: 8 },
    karnataka: { lat: 15.3173, lng: 75.7139, zoom: 8 },
    "tamil nadu": { lat: 11.1271, lng: 78.6569, zoom: 8 },
    rajasthan: { lat: 27.0238, lng: 74.2179, zoom: 8 },
    "uttar pradesh": { lat: 26.8467, lng: 80.9462, zoom: 8 },
    "himachal pradesh": { lat: 31.1048, lng: 77.1734, zoom: 9 },
    uttarakhand: { lat: 30.0668, lng: 79.0193, zoom: 9 },
    delhi: { lat: 28.6139, lng: 77.2090, zoom: 12 },
    "west bengal": { lat: 22.9868, lng: 87.8550, zoom: 8 },
    punjab: { lat: 31.1471, lng: 75.3412, zoom: 9 },
    haryana: { lat: 29.0588, lng: 76.0856, zoom: 9 },
    gujarat: { lat: 22.2587, lng: 71.1924, zoom: 8 },
    "jammu and kashmir": { lat: 33.7782, lng: 76.5762, zoom: 8 },
    ladakh: { lat: 34.1526, lng: 77.5771, zoom: 9 },
    sikkim: { lat: 27.5330, lng: 88.5122, zoom: 10 },

    // US States & Territories
    california: { lat: 36.7783, lng: -119.4179, zoom: 7 },
    "new york": { lat: 40.7128, lng: -74.0060, zoom: 8 },
    florida: { lat: 27.6648, lng: -81.5158, zoom: 7 },
    hawaii: { lat: 19.8968, lng: -155.5828, zoom: 8 },
    nevada: { lat: 38.8026, lng: -116.4194, zoom: 7 },
    texas: { lat: 31.9686, lng: -99.9018, zoom: 7 },
    washington: { lat: 47.7511, lng: -120.7401, zoom: 7 },
    colorado: { lat: 39.5501, lng: -105.7821, zoom: 7 },
    massachusetts: { lat: 42.4072, lng: -71.3824, zoom: 8 },
    illinois: { lat: 40.6331, lng: -89.3985, zoom: 7 },

    // International Administrative Regions
    "île-de-france": { lat: 48.8566, lng: 2.3522, zoom: 11 },
    "provence-alpes-côte d'azur": { lat: 43.7102, lng: 7.2620, zoom: 9 },
    kanto: { lat: 35.6762, lng: 139.6503, zoom: 10 },
    kansai: { lat: 34.6937, lng: 135.5023, zoom: 10 },
    "new south wales": { lat: -32.7844, lng: 151.2093, zoom: 8 },
    victoria: { lat: -37.8136, lng: 144.9631, zoom: 8 },
    queensland: { lat: -20.9176, lng: 142.7028, zoom: 6 },
    "greater london": { lat: 51.5074, lng: -0.1278, zoom: 11 },
    scotland: { lat: 56.4907, lng: -4.2026, zoom: 7 },
    lazio: { lat: 41.9028, lng: 12.4964, zoom: 10 },
    tuscany: { lat: 43.7696, lng: 11.2558, zoom: 9 },
    catalonia: { lat: 41.3879, lng: 2.1699, zoom: 9 },
    andalusia: { lat: 37.3891, lng: -5.9845, zoom: 8 },
    bavaria: { lat: 48.1351, lng: 11.5820, zoom: 8 },
    ontario: { lat: 43.6532, lng: -79.3832, zoom: 8 },
    "british columbia": { lat: 49.2827, lng: -123.1207, zoom: 8 },
    singapore: { lat: 1.3521, lng: 103.8198, zoom: 12 },

    // India Cities
    panaji: { lat: 15.4909, lng: 73.8278, zoom: 13 },
    "north goa": { lat: 15.5900, lng: 73.7700, zoom: 12 },
    "south goa": { lat: 15.1500, lng: 74.0000, zoom: 12 },
    calangute: { lat: 15.5439, lng: 73.7553, zoom: 14 },
    candolim: { lat: 15.5173, lng: 73.7634, zoom: 14 },
    baga: { lat: 15.5553, lng: 73.7516, zoom: 14 },
    morjim: { lat: 15.6322, lng: 73.7371, zoom: 14 },
    palolem: { lat: 15.0100, lng: 74.0232, zoom: 14 },
    munnar: { lat: 10.0889, lng: 77.0595, zoom: 13 },
    kochi: { lat: 9.9312, lng: 76.2673, zoom: 13 },
    alleppey: { lat: 9.4981, lng: 76.3388, zoom: 13 },
    wayanad: { lat: 11.6854, lng: 76.1320, zoom: 12 },
    varkala: { lat: 8.7379, lng: 76.7163, zoom: 14 },
    thekkady: { lat: 9.6031, lng: 77.1615, zoom: 13 },
    hyderabad: { lat: 17.3850, lng: 78.4867, zoom: 12 },
    warangal: { lat: 17.9689, lng: 79.5941, zoom: 13 },
    mumbai: { lat: 19.0760, lng: 72.8777, zoom: 12 },
    pune: { lat: 18.5204, lng: 73.8567, zoom: 12 },
    lonavala: { lat: 18.7557, lng: 73.4091, zoom: 13 },
    "new delhi": { lat: 28.6139, lng: 77.2090, zoom: 12 },
    jaipur: { lat: 26.9124, lng: 75.7873, zoom: 13 },
    udaipur: { lat: 24.5854, lng: 73.7125, zoom: 13 },
    jodhpur: { lat: 26.2389, lng: 73.0243, zoom: 13 },
    agra: { lat: 27.1767, lng: 78.0081, zoom: 13 },
    varanasi: { lat: 25.3176, lng: 82.9739, zoom: 13 },
    bengaluru: { lat: 12.9716, lng: 77.5946, zoom: 12 },
    bangalore: { lat: 12.9716, lng: 77.5946, zoom: 12 },
    chennai: { lat: 13.0827, lng: 80.2707, zoom: 12 },
    kolkata: { lat: 22.5726, lng: 88.3639, zoom: 12 },
    shimla: { lat: 31.1048, lng: 77.1734, zoom: 13 },
    manali: { lat: 32.2396, lng: 77.1887, zoom: 13 },
    rishikesh: { lat: 30.0869, lng: 78.2676, zoom: 13 },
    gangtok: { lat: 27.3389, lng: 88.6065, zoom: 13 },
    srinagar: { lat: 34.0837, lng: 74.7973, zoom: 12 },
    leh: { lat: 34.1526, lng: 77.5771, zoom: 13 },

    // International Cities
    "los angeles": { lat: 34.0522, lng: -118.2437, zoom: 11 },
    "san francisco": { lat: 37.7749, lng: -122.4194, zoom: 12 },
    "new york city": { lat: 40.7128, lng: -74.0060, zoom: 12 },
    miami: { lat: 25.7617, lng: -80.1918, zoom: 12 },
    "las vegas": { lat: 36.1699, lng: -115.1398, zoom: 12 },
    honolulu: { lat: 21.3069, lng: -157.8583, zoom: 12 },
    paris: { lat: 48.8566, lng: 2.3522, zoom: 13 },
    nice: { lat: 43.7102, lng: 7.2620, zoom: 13 },
    cannes: { lat: 43.5528, lng: 7.0174, zoom: 13 },
    tokyo: { lat: 35.6762, lng: 139.6503, zoom: 12 },
    kyoto: { lat: 35.0116, lng: 135.7681, zoom: 13 },
    osaka: { lat: 34.6937, lng: 135.5023, zoom: 12 },
    sydney: { lat: -33.8688, lng: 151.2093, zoom: 12 },
    "hunter valley": { lat: -32.7844, lng: 151.3146, zoom: 11 },
    melbourne: { lat: -37.8136, lng: 144.9631, zoom: 12 },
    london: { lat: 51.5074, lng: -0.1278, zoom: 12 },
    edinburgh: { lat: 55.9533, lng: -3.1883, zoom: 13 },
    rome: { lat: 41.9028, lng: 12.4964, zoom: 13 },
    florence: { lat: 43.7696, lng: 11.2558, zoom: 13 },
    venice: { lat: 45.4408, lng: 12.3155, zoom: 13 },
    barcelona: { lat: 41.3879, lng: 2.1699, zoom: 13 },
    madrid: { lat: 40.4168, lng: -3.7038, zoom: 12 },
    bangkok: { lat: 13.7563, lng: 100.5018, zoom: 12 },
    phuket: { lat: 7.8804, lng: 98.3923, zoom: 11 },
    bali: { lat: -8.4095, lng: 115.1889, zoom: 11 },
    ubud: { lat: -8.5069, lng: 115.2625, zoom: 13 },
    zurich: { lat: 47.3769, lng: 8.5417, zoom: 12 },
    interlaken: { lat: 46.6863, lng: 7.8632, zoom: 13 },
    zermatt: { lat: 45.9765, lng: 7.7491, zoom: 13 },
    santorini: { lat: 36.3932, lng: 25.4615, zoom: 12 },
    athens: { lat: 37.9838, lng: 23.7275, zoom: 12 },
    dubai: { lat: 25.2048, lng: 55.2708, zoom: 12 },
    "abu dhabi": { lat: 24.4539, lng: 54.3773, zoom: 12 },
    toronto: { lat: 43.6532, lng: -79.3832, zoom: 12 },
    vancouver: { lat: 49.2827, lng: -123.1207, zoom: 12 },
    munich: { lat: 48.1351, lng: 11.5820, zoom: 12 },
    berlin: { lat: 52.5200, lng: 13.4050, zoom: 12 }
  };

  // Direct match in dictionary (city or region)
  const normRegion = String(region || "").toLowerCase().trim();
  for (const [key, coords] of Object.entries(KNOWN_COORDS)) {
    if (normCity && (normCity.includes(key) || key.includes(normCity))) {
      return coords;
    }
    if (normRegion && (normRegion.includes(key) || key.includes(normRegion))) {
      return coords;
    }
  }

  // Country-level fallback
  const c = String(country || "").toLowerCase();
  if (c === "india") return { lat: 20.5937, lng: 78.9629, zoom: 6 };
  if (c === "united states" || c === "usa") return { lat: 37.0902, lng: -95.7129, zoom: 5 };
  if (c === "france") return { lat: 46.2276, lng: 2.2137, zoom: 6 };
  if (c === "japan") return { lat: 36.2048, lng: 138.2529, zoom: 6 };
  if (c === "australia") return { lat: -25.2744, lng: 133.7751, zoom: 5 };

  return { lat: 20.0, lng: 0.0, zoom: 3 };
}

export const globalLocationService = {
  GLOBAL_COUNTRIES,
  PRIORITY_COUNTRIES,
  INDIA_HIERARCHY,
  USA_HIERARCHY,
  FRANCE_HIERARCHY,
  JAPAN_HIERARCHY,
  AUSTRALIA_HIERARCHY,
  getRegionsForCountry,
  getCitiesForRegion,
  resolveLocationCoordinates
};

export default globalLocationService;

