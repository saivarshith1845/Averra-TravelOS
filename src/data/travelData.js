/** Countries and destinations, with lookup and search helpers. */

// 1. ALL INTERNATIONALLY RECOGNIZED COUNTRIES AND TERRITORIES (197 COUNTRIES)
export const ALL_COUNTRIES = [
  {
    "id": "algeria",
    "code": "DZ",
    "name": "Algeria",
    "slug": "algeria",
    "region": "Africa",
    "subregion": "North Africa",
    "continent": "Africa",
    "capital": "Algiers",
    "currency": "DZD",
    "language": "Arabic, Berber",
    "bestTime": "Oct – Apr",
    "description": "Vast Sahara dunes, Roman ruins at Timgad, and Mediterranean coastlines.",
    "aliases": [
      "algeria",
      "dz",
      "algiers",
      "north africa",
      "africa"
    ]
  },
  {
    "id": "angola",
    "code": "AO",
    "name": "Angola",
    "slug": "angola",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "Luanda",
    "currency": "AOA",
    "language": "Portuguese",
    "bestTime": "Jun – Sep",
    "description": "Kalandula Falls, dramatic Atlantic coast, and wild national parks.",
    "aliases": [
      "angola",
      "ao",
      "luanda",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "benin",
    "code": "BJ",
    "name": "Benin",
    "slug": "benin",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Porto-Novo",
    "currency": "XOF",
    "language": "French",
    "bestTime": "Nov – Feb",
    "description": "Birthplace of Voodoo culture, Ouidah historical trails, and Pendjari safaris.",
    "aliases": [
      "benin",
      "bj",
      "porto-novo",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "botswana",
    "code": "BW",
    "name": "Botswana",
    "slug": "botswana",
    "region": "Africa",
    "subregion": "Southern Africa",
    "continent": "Africa",
    "capital": "Gaborone",
    "currency": "BWP",
    "language": "English, Setswana",
    "bestTime": "May – Oct",
    "description": "Okavango Delta water safaris, Chobe elephant herds, and Kalahari Desert.",
    "aliases": [
      "botswana",
      "bw",
      "gaborone",
      "southern africa",
      "africa"
    ]
  },
  {
    "id": "burkina-faso",
    "code": "BF",
    "name": "Burkina Faso",
    "slug": "burkina-faso",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Ouagadougou",
    "currency": "XOF",
    "language": "French",
    "bestTime": "Nov – Feb",
    "description": "Artisan markets, Sindou Peaks rock formations, and Sahelian music.",
    "aliases": [
      "burkina faso",
      "bf",
      "ouagadougou",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "burundi",
    "code": "BI",
    "name": "Burundi",
    "slug": "burundi",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Gitega",
    "currency": "BIF",
    "language": "Kirundi, French",
    "bestTime": "Jun – Aug",
    "description": "Lake Tanganyika white beaches, Rusizi National Park, and sacred drum sanctuaries.",
    "aliases": [
      "burundi",
      "bi",
      "gitega",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "cabo-verde",
    "code": "CV",
    "name": "Cabo Verde",
    "slug": "cabo-verde",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Praia",
    "currency": "CVE",
    "language": "Portuguese",
    "bestTime": "Nov – Jun",
    "description": "Volcano peaks on Fogo, Morna music culture, and turquoise island beaches.",
    "aliases": [
      "cabo verde",
      "cv",
      "praia",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "cameroon",
    "code": "CM",
    "name": "Cameroon",
    "slug": "cameroon",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "Yaounde",
    "currency": "XAF",
    "language": "French, English",
    "bestTime": "Nov – Feb",
    "description": "Mount Cameroon crater climbs, Kribi beach waterfalls, and Waza National Park.",
    "aliases": [
      "cameroon",
      "cm",
      "yaounde",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "central-african-republic",
    "code": "CF",
    "name": "Central African Republic",
    "slug": "central-african-republic",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "Bangui",
    "currency": "XAF",
    "language": "French",
    "bestTime": "Nov – Feb",
    "description": "Dzanga-Sangha rainforest, lowland gorillas, and Congo basin wilderness.",
    "aliases": [
      "central african republic",
      "cf",
      "bangui",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "chad",
    "code": "TD",
    "name": "Chad",
    "slug": "chad",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "N'Djamena",
    "currency": "XAF",
    "language": "French, Arabic",
    "bestTime": "Nov – Feb",
    "description": "Ennedi Plateau arches, Ounianga lakes in the Sahara, and Zakouma wildlife.",
    "aliases": [
      "chad",
      "td",
      "n'djamena",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "comoros",
    "code": "KM",
    "name": "Comoros",
    "slug": "comoros",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Moroni",
    "currency": "KMF",
    "language": "Comorian, French",
    "bestTime": "May – Nov",
    "description": "Perfume islands of Ylang-Ylang, Mount Karthala volcano, and coral lagoons.",
    "aliases": [
      "comoros",
      "km",
      "moroni",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "congo",
    "code": "CG",
    "name": "Congo",
    "slug": "congo",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "Brazzaville",
    "currency": "XAF",
    "language": "French",
    "bestTime": "Jun – Sep",
    "description": "Odzala-Kokoua National Park gorillas, Congo River bends, and arts.",
    "aliases": [
      "congo",
      "cg",
      "brazzaville",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "democratic-republic-of-the-congo",
    "code": "CD",
    "name": "Democratic Republic of the Congo",
    "slug": "democratic-republic-of-the-congo",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "Kinshasa",
    "currency": "CDF",
    "language": "French",
    "bestTime": "Jun – Aug",
    "description": "Virunga active lava lakes, mountain gorillas, and deep tropical rainforests.",
    "aliases": [
      "democratic republic of the congo",
      "cd",
      "kinshasa",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "cote-d-ivoire",
    "code": "CI",
    "name": "Cote d'Ivoire",
    "slug": "cote-d-ivoire",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Yamoussoukro",
    "currency": "XOF",
    "language": "French",
    "bestTime": "Nov – Mar",
    "description": "Yamoussoukro Basilica, Grand-Bassam beach resort heritage, and cocoa estates.",
    "aliases": [
      "cote d'ivoire",
      "ci",
      "yamoussoukro",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "djibouti",
    "code": "DJ",
    "name": "Djibouti",
    "slug": "djibouti",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Djibouti City",
    "currency": "DJF",
    "language": "French, Arabic",
    "bestTime": "Nov – Apr",
    "description": "Lake Assal salt craters, whale shark diving in Gulf of Tadjoura, and chimneys of Lake Abbe.",
    "aliases": [
      "djibouti",
      "dj",
      "djibouti city",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "egypt",
    "code": "EG",
    "name": "Egypt",
    "slug": "egypt",
    "region": "Africa",
    "subregion": "North Africa",
    "continent": "Africa",
    "capital": "Cairo",
    "currency": "EGP",
    "language": "Arabic",
    "bestTime": "Oct – Apr",
    "description": "Giza Pyramids, Nile River cruises, Luxor tombs, and Red Sea coral reefs.",
    "aliases": [
      "egypt",
      "eg",
      "cairo",
      "north africa",
      "africa"
    ]
  },
  {
    "id": "equatorial-guinea",
    "code": "GQ",
    "name": "Equatorial Guinea",
    "slug": "equatorial-guinea",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "Malabo",
    "currency": "XAF",
    "language": "Spanish, French",
    "bestTime": "Dec – Feb",
    "description": "Bioko Island volcanic peaks, black sand beaches, and Monte Alen National Park.",
    "aliases": [
      "equatorial guinea",
      "gq",
      "malabo",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "eritrea",
    "code": "ER",
    "name": "Eritrea",
    "slug": "eritrea",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Asmara",
    "currency": "ERN",
    "language": "Tigrinya, Arabic",
    "bestTime": "Oct – Mar",
    "description": "Art Deco architecture in Asmara, Dahlak Archipelago reefs, and Red Sea coast.",
    "aliases": [
      "eritrea",
      "er",
      "asmara",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "eswatini",
    "code": "SZ",
    "name": "Eswatini",
    "slug": "eswatini",
    "region": "Africa",
    "subregion": "Southern Africa",
    "continent": "Africa",
    "capital": "Mbabane",
    "currency": "SZL",
    "language": "English, Swati",
    "bestTime": "May – Sep",
    "description": "Ezwinin Valley nature reserves, Mlilwane wildlife, and traditional Swazi ceremonies.",
    "aliases": [
      "eswatini",
      "sz",
      "mbabane",
      "southern africa",
      "africa"
    ]
  },
  {
    "id": "ethiopia",
    "code": "ET",
    "name": "Ethiopia",
    "slug": "ethiopia",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Addis Ababa",
    "currency": "ETB",
    "language": "Amharic",
    "bestTime": "Oct – Mar",
    "description": "Lalibela rock-hewn churches, Simien Mountains, and Danakil Depression geothermal marvels.",
    "aliases": [
      "ethiopia",
      "et",
      "addis ababa",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "gabon",
    "code": "GA",
    "name": "Gabon",
    "slug": "gabon",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "Libreville",
    "currency": "XAF",
    "language": "French",
    "bestTime": "Jun – Aug",
    "description": "Loango National Park surfing hippos, Atlantic jungle, and whale watching.",
    "aliases": [
      "gabon",
      "ga",
      "libreville",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "gambia",
    "code": "GM",
    "name": "Gambia",
    "slug": "gambia",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Banjul",
    "currency": "GMD",
    "language": "English",
    "bestTime": "Nov – May",
    "description": "Gambia River birdwatching, Kololi golden beaches, and rich West African music.",
    "aliases": [
      "gambia",
      "gm",
      "banjul",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "ghana",
    "code": "GH",
    "name": "Ghana",
    "slug": "ghana",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Accra",
    "currency": "GHS",
    "language": "English",
    "bestTime": "Nov – Mar",
    "description": "Cape Coast historic castles, Kakum canopy walk, and Ashanti culture.",
    "aliases": [
      "ghana",
      "gh",
      "accra",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "guinea",
    "code": "GN",
    "name": "Guinea",
    "slug": "guinea",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Conakry",
    "currency": "GNF",
    "language": "French",
    "bestTime": "Nov – Mar",
    "description": "Fouta Djallon waterfalls, Mount Nimba highlands, and traditional drumming.",
    "aliases": [
      "guinea",
      "gn",
      "conakry",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "guinea-bissau",
    "code": "GW",
    "name": "Guinea-Bissau",
    "slug": "guinea-bissau",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Bissau",
    "currency": "XOF",
    "language": "Portuguese",
    "bestTime": "Nov – Apr",
    "description": "Bijagós Archipelago UNESCO biosphere, saltwater hippos, and colonial ruins.",
    "aliases": [
      "guinea-bissau",
      "gw",
      "bissau",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "kenya",
    "code": "KE",
    "name": "Kenya",
    "slug": "kenya",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Nairobi",
    "currency": "KES",
    "language": "Swahili, English",
    "bestTime": "Jul – Oct & Jan – Feb",
    "description": "Maasai Mara Great Migration, Mount Kenya climbs, and Diani Beach ocean front.",
    "aliases": [
      "kenya",
      "ke",
      "nairobi",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "lesotho",
    "code": "LS",
    "name": "Lesotho",
    "slug": "lesotho",
    "region": "Africa",
    "subregion": "Southern Africa",
    "continent": "Africa",
    "capital": "Maseru",
    "currency": "LSL",
    "language": "Sesotho, English",
    "bestTime": "Oct – Apr",
    "description": "Kingdom in the sky, Sani Pass mountain road, pony trekking, and Maletsunyane Falls.",
    "aliases": [
      "lesotho",
      "ls",
      "maseru",
      "southern africa",
      "africa"
    ]
  },
  {
    "id": "liberia",
    "code": "LR",
    "name": "Liberia",
    "slug": "liberia",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Monrovia",
    "currency": "LRD",
    "language": "English",
    "bestTime": "Nov – Apr",
    "description": "Robertsport surf breaks, Sapo National Park rainforest, and Monrovia art.",
    "aliases": [
      "liberia",
      "lr",
      "monrovia",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "libya",
    "code": "LY",
    "name": "Libya",
    "slug": "libya",
    "region": "Africa",
    "subregion": "North Africa",
    "continent": "Africa",
    "capital": "Tripoli",
    "currency": "LYD",
    "language": "Arabic",
    "bestTime": "Nov – Mar",
    "description": "Leptis Magna magnificent Roman ruins, Akakus desert petroglyphs, and Sahara oases.",
    "aliases": [
      "libya",
      "ly",
      "tripoli",
      "north africa",
      "africa"
    ]
  },
  {
    "id": "madagascar",
    "code": "MG",
    "name": "Madagascar",
    "slug": "madagascar",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Antananarivo",
    "currency": "MGA",
    "language": "Malagasy, French",
    "bestTime": "May – Oct",
    "description": "Avenue of the Baobabs, Tsingy de Bemaraha limestone pinnacles, and endemic lemurs.",
    "aliases": [
      "madagascar",
      "mg",
      "antananarivo",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "malawi",
    "code": "MW",
    "name": "Malawi",
    "slug": "malawi",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Lilongwe",
    "currency": "MWK",
    "language": "English, Chewa",
    "bestTime": "May – Oct",
    "description": "Lake Malawi freshwater snorkeling, Mulanje mountain peak, and warm hospital culture.",
    "aliases": [
      "malawi",
      "mw",
      "lilongwe",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "mali",
    "code": "ML",
    "name": "Mali",
    "slug": "mali",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Bamako",
    "currency": "XOF",
    "language": "French, Bambara",
    "bestTime": "Nov – Feb",
    "description": "Great Mosque of Djenne mud architecture, Timbuktu manuscripts, and Dogon cliff villages.",
    "aliases": [
      "mali",
      "ml",
      "bamako",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "mauritania",
    "code": "MR",
    "name": "Mauritania",
    "slug": "mauritania",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Nouakchott",
    "currency": "MRU",
    "language": "Arabic",
    "bestTime": "Nov – Mar",
    "description": "Iron Ore Train across Sahara, Chinguetti ancient library oasis, and Banc d'Arguin.",
    "aliases": [
      "mauritania",
      "mr",
      "nouakchott",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "mauritius",
    "code": "MU",
    "name": "Mauritius",
    "slug": "mauritius",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Port Louis",
    "currency": "MUR",
    "language": "English, French",
    "bestTime": "May – Dec",
    "description": "Underwater waterfall illusion, Chamarel Seven Colored Earths, and luxury resorts.",
    "aliases": [
      "mauritius",
      "mu",
      "port louis",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "morocco",
    "code": "MA",
    "name": "Morocco",
    "slug": "morocco",
    "region": "Africa",
    "subregion": "North Africa",
    "continent": "Africa",
    "capital": "Rabat",
    "currency": "MAD",
    "language": "Arabic, Berber",
    "bestTime": "Oct – May",
    "description": "Marrakech medinas, Chefchaouen blue alleys, Sahara dunes, and Atlas Mountains.",
    "aliases": [
      "morocco",
      "ma",
      "rabat",
      "north africa",
      "africa"
    ]
  },
  {
    "id": "mozambique",
    "code": "MZ",
    "name": "Mozambique",
    "slug": "mozambique",
    "region": "Africa",
    "subregion": "Southern Africa",
    "continent": "Africa",
    "capital": "Maputo",
    "currency": "MZN",
    "language": "Portuguese",
    "bestTime": "May – Nov",
    "description": "Bazaruto Archipelago coral reefs, Tofo Beach whale sharks, and Mozambique Island history.",
    "aliases": [
      "mozambique",
      "mz",
      "maputo",
      "southern africa",
      "africa"
    ]
  },
  {
    "id": "namibia",
    "code": "NA",
    "name": "Namibia",
    "slug": "namibia",
    "region": "Africa",
    "subregion": "Southern Africa",
    "continent": "Africa",
    "capital": "Windhoek",
    "currency": "NAD",
    "language": "English",
    "bestTime": "May – Oct",
    "description": "Deadvlei red sand dunes, Etosha pan game viewing, and Skeleton Coast shipwrecks.",
    "aliases": [
      "namibia",
      "na",
      "windhoek",
      "southern africa",
      "africa"
    ]
  },
  {
    "id": "niger",
    "code": "NE",
    "name": "Niger",
    "slug": "niger",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Niamey",
    "currency": "XOF",
    "language": "French",
    "bestTime": "Nov – Feb",
    "description": "Air Mountains desert oases, Agadez mud-brick minaret, and last West African giraffes.",
    "aliases": [
      "niger",
      "ne",
      "niamey",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "nigeria",
    "code": "NG",
    "name": "Nigeria",
    "slug": "nigeria",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Abuja",
    "currency": "NGN",
    "language": "English",
    "bestTime": "Nov – Feb",
    "description": "Lagos nightlife & Afrobeats scene, Olumo Rock heritage, and Yankari National Park.",
    "aliases": [
      "nigeria",
      "ng",
      "abuja",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "rwanda",
    "code": "RW",
    "name": "Rwanda",
    "slug": "rwanda",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Kigali",
    "currency": "RWF",
    "language": "Kinyarwanda, English, French",
    "bestTime": "Jun – Sep & Dec – Feb",
    "description": "Volcanoes National Park gorilla tracking, Kigali eco-city, and Lake Kivu shores.",
    "aliases": [
      "rwanda",
      "rw",
      "kigali",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "sao-tome-and-principe",
    "code": "ST",
    "name": "Sao Tome and Principe",
    "slug": "sao-tome-and-principe",
    "region": "Africa",
    "subregion": "Central Africa",
    "continent": "Africa",
    "capital": "Sao Tome",
    "currency": "STN",
    "language": "Portuguese",
    "bestTime": "Jun – Sep",
    "description": "Pico Cão Grande volcanic needle, chocolate cocoa plantations, and emerald coves.",
    "aliases": [
      "sao tome and principe",
      "st",
      "sao tome",
      "central africa",
      "africa"
    ]
  },
  {
    "id": "senegal",
    "code": "SN",
    "name": "Senegal",
    "slug": "senegal",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Dakar",
    "currency": "XOF",
    "language": "French, Wolof",
    "bestTime": "Nov – May",
    "description": "Goree Island historical heritage, Lake Retba pink lagoon, and Dakar art scene.",
    "aliases": [
      "senegal",
      "sn",
      "dakar",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "seychelles",
    "code": "SC",
    "name": "Seychelles",
    "slug": "seychelles",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Victoria",
    "currency": "SCR",
    "language": "Creole, English, French",
    "bestTime": "Apr – May & Oct – Nov",
    "description": "Anse Source d'Argent granite boulder beaches, Valle de Mai Coco de Mer palms.",
    "aliases": [
      "seychelles",
      "sc",
      "victoria",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "sierra-leone",
    "code": "SL",
    "name": "Sierra Leone",
    "slug": "sierra-leone",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Freetown",
    "currency": "SLE",
    "language": "English",
    "bestTime": "Nov – Apr",
    "description": "River Number Two beach, Tacugama Chimpanzee Sanctuary, and Banana Islands.",
    "aliases": [
      "sierra leone",
      "sl",
      "freetown",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "somalia",
    "code": "SO",
    "name": "Somalia",
    "slug": "somalia",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Mogadishu",
    "currency": "SOS",
    "language": "Somali, Arabic",
    "bestTime": "Nov – Mar",
    "description": "Laas Geel prehistoric cave paintings, Puntland frankincense coast, and Liido Beach.",
    "aliases": [
      "somalia",
      "so",
      "mogadishu",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "south-africa",
    "code": "ZA",
    "name": "South Africa",
    "slug": "south-africa",
    "region": "Africa",
    "subregion": "Southern Africa",
    "continent": "Africa",
    "capital": "Pretoria / Cape Town",
    "currency": "ZAR",
    "language": "English, Zulu",
    "bestTime": "May – Sep",
    "description": "Table Mountain in Cape Town, Kruger National Park Big Five safaris, and Winelands.",
    "aliases": [
      "south africa",
      "za",
      "pretoria / cape town",
      "southern africa",
      "africa",
      "rsa"
    ]
  },
  {
    "id": "south-sudan",
    "code": "SS",
    "name": "South Sudan",
    "slug": "south-sudan",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Juba",
    "currency": "SSP",
    "language": "English",
    "bestTime": "Nov – Feb",
    "description": "The Sudd vast wetland migration, White Nile, and Boma National Park wilderness.",
    "aliases": [
      "south sudan",
      "ss",
      "juba",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "sudan",
    "code": "SD",
    "name": "Sudan",
    "slug": "sudan",
    "region": "Africa",
    "subregion": "North Africa",
    "continent": "Africa",
    "capital": "Khartoum",
    "currency": "SDG",
    "language": "Arabic, English",
    "bestTime": "Nov – Feb",
    "description": "Meroe Nubian Pyramids, confluence of the Blue & White Nile, and Sanganeb reef.",
    "aliases": [
      "sudan",
      "sd",
      "khartoum",
      "north africa",
      "africa"
    ]
  },
  {
    "id": "tanzania",
    "code": "TZ",
    "name": "Tanzania",
    "slug": "tanzania",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Dodoma",
    "currency": "TZS",
    "language": "Swahili, English",
    "bestTime": "Jun – Oct",
    "description": "Serengeti National Park, Ngorongoro Crater, Mount Kilimanjaro, and Zanzibar beaches.",
    "aliases": [
      "tanzania",
      "tz",
      "dodoma",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "togo",
    "code": "TG",
    "name": "Togo",
    "slug": "togo",
    "region": "Africa",
    "subregion": "West Africa",
    "continent": "Africa",
    "capital": "Lome",
    "currency": "XOF",
    "language": "French",
    "bestTime": "Nov – Feb",
    "description": "Koutammakou mud tower-houses, Lome fetish market, and Mount Agou hiking.",
    "aliases": [
      "togo",
      "tg",
      "lome",
      "west africa",
      "africa"
    ]
  },
  {
    "id": "tunisia",
    "code": "TN",
    "name": "Tunisia",
    "slug": "tunisia",
    "region": "Africa",
    "subregion": "North Africa",
    "continent": "Africa",
    "capital": "Tunis",
    "currency": "TND",
    "language": "Arabic, French",
    "bestTime": "May – Oct",
    "description": "Carthage ancient ruins, Sidi Bou Said blue-white village, and Sahara film sets.",
    "aliases": [
      "tunisia",
      "tn",
      "tunis",
      "north africa",
      "africa"
    ]
  },
  {
    "id": "uganda",
    "code": "UG",
    "name": "Uganda",
    "slug": "uganda",
    "region": "Africa",
    "subregion": "East Africa",
    "continent": "Africa",
    "capital": "Kampala",
    "currency": "UGX",
    "language": "English, Swahili",
    "bestTime": "Dec – Feb",
    "description": "Bwindi Impenetrable gorilla safaris, Murchison Falls, and Source of the Nile.",
    "aliases": [
      "uganda",
      "ug",
      "kampala",
      "east africa",
      "africa"
    ]
  },
  {
    "id": "zambia",
    "code": "ZM",
    "name": "Zambia",
    "slug": "zambia",
    "region": "Africa",
    "subregion": "Southern Africa",
    "continent": "Africa",
    "capital": "Lusaka",
    "currency": "ZMW",
    "language": "English",
    "bestTime": "May – Oct",
    "description": "Victoria Falls (Mosi-oa-Tunya), South Luangwa walking safaris, and Lower Zambezi.",
    "aliases": [
      "zambia",
      "zm",
      "lusaka",
      "southern africa",
      "africa"
    ]
  },
  {
    "id": "zimbabwe",
    "code": "ZW",
    "name": "Zimbabwe",
    "slug": "zimbabwe",
    "region": "Africa",
    "subregion": "Southern Africa",
    "continent": "Africa",
    "capital": "Harare",
    "currency": "ZWG",
    "language": "English, Shona",
    "bestTime": "May – Oct",
    "description": "Victoria Falls Devil's Pool, Great Zimbabwe stone ruins, and Mana Pools wildlife.",
    "aliases": [
      "zimbabwe",
      "zw",
      "harare",
      "southern africa",
      "africa"
    ]
  },
  {
    "id": "afghanistan",
    "code": "AF",
    "name": "Afghanistan",
    "slug": "afghanistan",
    "region": "Asia",
    "subregion": "South Asia",
    "continent": "Asia",
    "capital": "Kabul",
    "currency": "AFN",
    "language": "Pashto, Dari",
    "bestTime": "Apr – May",
    "description": "Band-e Amir cobalt blue lakes, Wakhan Corridor Pamir peaks, and Bamiyan Valley.",
    "aliases": [
      "afghanistan",
      "af",
      "kabul",
      "south asia",
      "asia"
    ]
  },
  {
    "id": "armenia",
    "code": "AM",
    "name": "Armenia",
    "slug": "armenia",
    "region": "Asia",
    "subregion": "Caucasus",
    "continent": "Asia",
    "capital": "Yerevan",
    "currency": "AMD",
    "language": "Armenian",
    "bestTime": "May – Jun",
    "description": "Khor Virap monastery facing Mount Ararat, Lake Sevan, and ancient silk road heritage.",
    "aliases": [
      "armenia",
      "am",
      "yerevan",
      "caucasus",
      "asia"
    ]
  },
  {
    "id": "azerbaijan",
    "code": "AZ",
    "name": "Azerbaijan",
    "slug": "azerbaijan",
    "region": "Asia",
    "subregion": "Caucasus",
    "continent": "Asia",
    "capital": "Baku",
    "currency": "AZN",
    "language": "Azerbaijani",
    "bestTime": "Apr – Jun",
    "description": "Flame Towers of Baku, Gobustan mud volcanoes, and Sheki Khan's Palace.",
    "aliases": [
      "azerbaijan",
      "az",
      "baku",
      "caucasus",
      "asia"
    ]
  },
  {
    "id": "bahrain",
    "code": "BH",
    "name": "Bahrain",
    "slug": "bahrain",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Manama",
    "currency": "BHD",
    "language": "Arabic",
    "bestTime": "Nov – Mar",
    "description": "Tree of Life in the desert, Bab Al Bahrain souks, and Qal'at al-Bahrain fort.",
    "aliases": [
      "bahrain",
      "bh",
      "manama",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "bangladesh",
    "code": "BD",
    "name": "Bangladesh",
    "slug": "bangladesh",
    "region": "Asia",
    "subregion": "South Asia",
    "continent": "Asia",
    "capital": "Dhaka",
    "currency": "BDT",
    "language": "Bengali",
    "bestTime": "Nov – Feb",
    "description": "Sundarbans mangrove tiger reserve, Cox's Bazar longest sea beach, and Sreemangal tea.",
    "aliases": [
      "bangladesh",
      "bd",
      "dhaka",
      "south asia",
      "asia"
    ]
  },
  {
    "id": "bhutan",
    "code": "BT",
    "name": "Bhutan",
    "slug": "bhutan",
    "region": "Asia",
    "subregion": "South Asia",
    "continent": "Asia",
    "capital": "Thimphu",
    "currency": "BTN",
    "language": "Dzongkha",
    "bestTime": "Mar – May",
    "description": "Paro Taktsang (Tiger's Nest) cliffside monastery, Punakha Dzong, and Himalayan valleys.",
    "aliases": [
      "bhutan",
      "bt",
      "thimphu",
      "south asia",
      "asia"
    ]
  },
  {
    "id": "brunei",
    "code": "BN",
    "name": "Brunei",
    "slug": "brunei",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Bandar Seri Begawan",
    "currency": "BND",
    "language": "Malay",
    "bestTime": "Jan – May",
    "description": "Sultan Omar Ali Saifuddien Mosque, Kampong Ayer stilt village, and Ulu Temburong jungle.",
    "aliases": [
      "brunei",
      "bn",
      "bandar seri begawan",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "cambodia",
    "code": "KH",
    "name": "Cambodia",
    "slug": "cambodia",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Phnom Penh",
    "currency": "KHR",
    "language": "Khmer",
    "bestTime": "Nov – Feb",
    "description": "Angkor Wat temple complex, Tonle Sap floating villages, and Koh Rong islands.",
    "aliases": [
      "cambodia",
      "kh",
      "phnom penh",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "china",
    "code": "CN",
    "name": "China",
    "slug": "china",
    "region": "Asia",
    "subregion": "East Asia",
    "continent": "Asia",
    "capital": "Beijing",
    "currency": "CNY",
    "language": "Mandarin",
    "bestTime": "Apr – May",
    "description": "Great Wall of China, Forbidden City, Zhangjiajie Avatar mountains, and Xi'an Terracotta Army.",
    "aliases": [
      "china",
      "cn",
      "beijing",
      "east asia",
      "asia",
      "prc"
    ]
  },
  {
    "id": "cyprus",
    "code": "CY",
    "name": "Cyprus",
    "slug": "cyprus",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Nicosia",
    "currency": "EUR",
    "language": "Greek, Turkish",
    "bestTime": "May – Jun",
    "description": "Aphrodite's Rock, Troodos mountain monasteries, and Paphos Greco-Roman mosaics.",
    "aliases": [
      "cyprus",
      "cy",
      "nicosia",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "georgia",
    "code": "GE",
    "name": "Georgia",
    "slug": "georgia",
    "region": "Asia",
    "subregion": "Caucasus",
    "continent": "Asia",
    "capital": "Tbilisi",
    "currency": "GEL",
    "language": "Georgian",
    "bestTime": "May – Jun",
    "description": "Gergeti Trinity Church in Kazbegi, Tbilisi thermal baths, and ancient winemaking.",
    "aliases": [
      "georgia",
      "ge",
      "tbilisi",
      "caucasus",
      "asia"
    ]
  },
  {
    "id": "india",
    "code": "IN",
    "name": "India",
    "slug": "india",
    "region": "Asia",
    "subregion": "South Asia",
    "continent": "Asia",
    "capital": "New Delhi",
    "currency": "INR",
    "language": "Hindi, English",
    "bestTime": "Oct – Mar",
    "description": "Taj Mahal in Agra, Rajasthan palaces, Goa beaches, Kerala backwaters, and Varanasi Ghats.",
    "aliases": [
      "india",
      "in",
      "new delhi",
      "south asia",
      "asia",
      "bharat",
      "hindustan"
    ]
  },
  {
    "id": "indonesia",
    "code": "ID",
    "name": "Indonesia",
    "slug": "indonesia",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Jakarta",
    "currency": "IDR",
    "language": "Indonesian",
    "bestTime": "May – Sep",
    "description": "Bali beaches & temples, Borobudur, Komodo dragons, Raja Ampat diving, and Mount Bromo.",
    "aliases": [
      "indonesia",
      "id",
      "jakarta",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "iran",
    "code": "IR",
    "name": "Iran",
    "slug": "iran",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Tehran",
    "currency": "IRR",
    "language": "Persian",
    "bestTime": "Mar – May",
    "description": "Persepolis ancient capital, Esfahan Naqsh-e Jahan Square, and Shiraz Pink Mosque.",
    "aliases": [
      "iran",
      "ir",
      "tehran",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "iraq",
    "code": "IQ",
    "name": "Iraq",
    "slug": "iraq",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Baghdad",
    "currency": "IQD",
    "language": "Arabic, Kurdish",
    "bestTime": "Oct – Apr",
    "description": "Babylon ancient ruins, Erbil Citadel, Mesopotamian Marshes, and Ziggurat of Ur.",
    "aliases": [
      "iraq",
      "iq",
      "baghdad",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "israel",
    "code": "IL",
    "name": "Israel",
    "slug": "israel",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Jerusalem",
    "currency": "ILS",
    "language": "Hebrew, Arabic",
    "bestTime": "Apr – May",
    "description": "Old City of Jerusalem, Dead Sea floating, Tel Aviv Mediterranean beaches, and Masada.",
    "aliases": [
      "israel",
      "il",
      "jerusalem",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "japan",
    "code": "JP",
    "name": "Japan",
    "slug": "japan",
    "region": "Asia",
    "subregion": "East Asia",
    "continent": "Asia",
    "capital": "Tokyo",
    "currency": "JPY",
    "language": "Japanese",
    "bestTime": "Mar – May",
    "description": "Kyoto shrines, Tokyo skyscrapers, Mount Fuji, Osaka street food, and Hokkaido snow.",
    "aliases": [
      "japan",
      "jp",
      "tokyo",
      "east asia",
      "asia",
      "nippon",
      "nihon"
    ]
  },
  {
    "id": "jordan",
    "code": "JO",
    "name": "Jordan",
    "slug": "jordan",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Amman",
    "currency": "JOD",
    "language": "Arabic",
    "bestTime": "Mar – May",
    "description": "Petra rose city, Wadi Rum desert camps, Dead Sea floating, and Jerash Roman ruins.",
    "aliases": [
      "jordan",
      "jo",
      "amman",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "kazakhstan",
    "code": "KZ",
    "name": "Kazakhstan",
    "slug": "kazakhstan",
    "region": "Asia",
    "subregion": "Central Asia",
    "continent": "Asia",
    "capital": "Astana",
    "currency": "KZT",
    "language": "Kazakh, Russian",
    "bestTime": "May – Sep",
    "description": "Charyn Canyon, Big Almaty Lake, Altai Mountains, and futuristic Astana skyline.",
    "aliases": [
      "kazakhstan",
      "kz",
      "astana",
      "central asia",
      "asia"
    ]
  },
  {
    "id": "kuwait",
    "code": "KW",
    "name": "Kuwait",
    "slug": "kuwait",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Kuwait City",
    "currency": "KWD",
    "language": "Arabic",
    "bestTime": "Nov – Mar",
    "description": "Kuwait Towers, Grand Mosque, Tareq Rajab Museum, and Persian Gulf corniche.",
    "aliases": [
      "kuwait",
      "kw",
      "kuwait city",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "kyrgyzstan",
    "code": "KG",
    "name": "Kyrgyzstan",
    "slug": "kyrgyzstan",
    "region": "Asia",
    "subregion": "Central Asia",
    "continent": "Asia",
    "capital": "Bishkek",
    "currency": "KGS",
    "language": "Kyrgyz, Russian",
    "bestTime": "Jun – Sep",
    "description": "Issyk-Kul alpine lake, Tian Shan nomadic yurts, Ala Archa gorge, and Song-Kol.",
    "aliases": [
      "kyrgyzstan",
      "kg",
      "bishkek",
      "central asia",
      "asia"
    ]
  },
  {
    "id": "laos",
    "code": "LA",
    "name": "Laos",
    "slug": "laos",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Vientiane",
    "currency": "LAK",
    "language": "Lao",
    "bestTime": "Nov – Feb",
    "description": "Luang Prabang UNESCO town, Kuang Si Waterfalls, Vang Vieng karst hills, and Plain of Jars.",
    "aliases": [
      "laos",
      "la",
      "vientiane",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "lebanon",
    "code": "LB",
    "name": "Lebanon",
    "slug": "lebanon",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Beirut",
    "currency": "LBP",
    "language": "Arabic, French",
    "bestTime": "Apr – Jun",
    "description": "Baalbek Roman temples, Jeita Grotto, Cedars of God, and Beirut nightlife & dining.",
    "aliases": [
      "lebanon",
      "lb",
      "beirut",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "malaysia",
    "code": "MY",
    "name": "Malaysia",
    "slug": "malaysia",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Kuala Lumpur",
    "currency": "MYR",
    "language": "Malay",
    "bestTime": "Dec – Apr",
    "description": "Petronas Towers in KL, Langkawi beaches, Penang street food, and Borneo orangutans.",
    "aliases": [
      "malaysia",
      "my",
      "kuala lumpur",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "maldives",
    "code": "MV",
    "name": "Maldives",
    "slug": "maldives",
    "region": "Asia",
    "subregion": "South Asia",
    "continent": "Asia",
    "capital": "Male",
    "currency": "MVR",
    "language": "Dhivehi",
    "bestTime": "Nov – Apr",
    "description": "Overwater bungalows, crystal clear coral lagoons, mantas & whale shark diving.",
    "aliases": [
      "maldives",
      "mv",
      "male",
      "south asia",
      "asia"
    ]
  },
  {
    "id": "mongolia",
    "code": "MN",
    "name": "Mongolia",
    "slug": "mongolia",
    "region": "Asia",
    "subregion": "East Asia",
    "continent": "Asia",
    "capital": "Ulaanbaatar",
    "currency": "MNT",
    "language": "Mongolian",
    "bestTime": "Jun – Aug",
    "description": "Gobi Desert flaming cliffs, Naadam Festival, Genghis Khan Statue, and steppe horse trekking.",
    "aliases": [
      "mongolia",
      "mn",
      "ulaanbaatar",
      "east asia",
      "asia"
    ]
  },
  {
    "id": "myanmar",
    "code": "MM",
    "name": "Myanmar",
    "slug": "myanmar",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Naypyidaw",
    "currency": "MMK",
    "language": "Burmese",
    "bestTime": "Nov – Feb",
    "description": "Bagan thousand pagodas, Inle Lake leg-rowers, Shwedagon Pagoda in Yangon, and Ngapali.",
    "aliases": [
      "myanmar",
      "mm",
      "naypyidaw",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "nepal",
    "code": "NP",
    "name": "Nepal",
    "slug": "nepal",
    "region": "Asia",
    "subregion": "South Asia",
    "continent": "Asia",
    "capital": "Kathmandu",
    "currency": "NPR",
    "language": "Nepali",
    "bestTime": "Oct – Nov",
    "description": "Mount Everest Base Camp, Annapurna Circuit, Kathmandu Valley temples, and Pokhara lakes.",
    "aliases": [
      "nepal",
      "np",
      "kathmandu",
      "south asia",
      "asia"
    ]
  },
  {
    "id": "oman",
    "code": "OM",
    "name": "Oman",
    "slug": "oman",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Muscat",
    "currency": "OMR",
    "language": "Arabic",
    "bestTime": "Oct – Apr",
    "description": "Sultan Qaboos Grand Mosque, Wahiba Sands desert, Jebel Akhdar mountains, and Bimmah Sinkhole.",
    "aliases": [
      "oman",
      "om",
      "muscat",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "pakistan",
    "code": "PK",
    "name": "Pakistan",
    "slug": "pakistan",
    "region": "Asia",
    "subregion": "South Asia",
    "continent": "Asia",
    "capital": "Islamabad",
    "currency": "PKR",
    "language": "Urdu, English",
    "bestTime": "May – Oct",
    "description": "Hunza Valley, K2 Karakoram Highway, Badshahi Mosque in Lahore, and Fairy Meadows.",
    "aliases": [
      "pakistan",
      "pk",
      "islamabad",
      "south asia",
      "asia"
    ]
  },
  {
    "id": "palestine",
    "code": "PS",
    "name": "Palestine",
    "slug": "palestine",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Ramallah",
    "currency": "ILS",
    "language": "Arabic",
    "bestTime": "Mar – May",
    "description": "Church of the Nativity in Bethlehem, Jericho ancient oasis, and Hebron glass blowers.",
    "aliases": [
      "palestine",
      "ps",
      "ramallah",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "philippines",
    "code": "PH",
    "name": "Philippines",
    "slug": "philippines",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Manila",
    "currency": "PHP",
    "language": "Filipino, English",
    "bestTime": "Nov – Apr",
    "description": "El Nido & Coron in Palawan, Boracay white beach, Chocolate Hills in Bohol, and Siargao surf.",
    "aliases": [
      "philippines",
      "ph",
      "manila",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "qatar",
    "code": "QA",
    "name": "Qatar",
    "slug": "qatar",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Doha",
    "currency": "QAR",
    "language": "Arabic",
    "bestTime": "Nov – Mar",
    "description": "Museum of Islamic Art, Souq Waqif, Inland Sea desert dune bashing, and Katara Cultural Village.",
    "aliases": [
      "qatar",
      "qa",
      "doha",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "saudi-arabia",
    "code": "SA",
    "name": "Saudi Arabia",
    "slug": "saudi-arabia",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Riyadh",
    "currency": "SAR",
    "language": "Arabic",
    "bestTime": "Nov – Mar",
    "description": "AlUla Hegra tombs, Edge of the World cliffs, Diriyah heritage, and Red Sea project.",
    "aliases": [
      "saudi arabia",
      "sa",
      "riyadh",
      "middle east",
      "asia",
      "ksa"
    ]
  },
  {
    "id": "singapore",
    "code": "SG",
    "name": "Singapore",
    "slug": "singapore",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Singapore",
    "currency": "SGD",
    "language": "English, Malay",
    "bestTime": "Year-round",
    "description": "Marina Bay Sands, Gardens by the Bay Supertrees, Jewel Changi waterfall, and street hawkers.",
    "aliases": [
      "singapore",
      "sg",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "south-korea",
    "code": "KR",
    "name": "South Korea",
    "slug": "south-korea",
    "region": "Asia",
    "subregion": "East Asia",
    "continent": "Asia",
    "capital": "Seoul",
    "currency": "KRW",
    "language": "Korean",
    "bestTime": "Sep – Nov",
    "description": "Gyeongbokgung Palace in Seoul, Busan coastal temples, Jeju volcanic island, and K-pop culture.",
    "aliases": [
      "south korea",
      "kr",
      "seoul",
      "east asia",
      "asia",
      "korea"
    ]
  },
  {
    "id": "sri-lanka",
    "code": "LK",
    "name": "Sri Lanka",
    "slug": "sri-lanka",
    "region": "Asia",
    "subregion": "South Asia",
    "continent": "Asia",
    "capital": "Colombo",
    "currency": "LKR",
    "language": "Sinhala, Tamil",
    "bestTime": "Dec – Apr",
    "description": "Sigiriya Lion Rock fortress, Ella scenic train rides, Yala leopard safaris, and Mirissa beaches.",
    "aliases": [
      "sri lanka",
      "lk",
      "colombo",
      "south asia",
      "asia"
    ]
  },
  {
    "id": "syria",
    "code": "SY",
    "name": "Syria",
    "slug": "syria",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Damascus",
    "currency": "SYP",
    "language": "Arabic",
    "bestTime": "Mar – May",
    "description": "Ancient Damascus Old City, Krak des Chevaliers crusader castle, and Palmyra historical site.",
    "aliases": [
      "syria",
      "sy",
      "damascus",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "taiwan",
    "code": "TW",
    "name": "Taiwan",
    "slug": "taiwan",
    "region": "Asia",
    "subregion": "East Asia",
    "continent": "Asia",
    "capital": "Taipei",
    "currency": "TWD",
    "language": "Mandarin",
    "bestTime": "Oct – Dec",
    "description": "Taipei 101, Taroko Gorge marble canyon, Jiufen old street lantern village, and night markets.",
    "aliases": [
      "taiwan",
      "tw",
      "taipei",
      "east asia",
      "asia"
    ]
  },
  {
    "id": "tajikistan",
    "code": "TJ",
    "name": "Tajikistan",
    "slug": "tajikistan",
    "region": "Asia",
    "subregion": "Central Asia",
    "continent": "Asia",
    "capital": "Dushanbe",
    "currency": "TJS",
    "language": "Tajik",
    "bestTime": "Jun – Sep",
    "description": "Pamir Highway high altitude road trip, Fann Mountains Iskanderkul lake, and Wakhan Valley.",
    "aliases": [
      "tajikistan",
      "tj",
      "dushanbe",
      "central asia",
      "asia"
    ]
  },
  {
    "id": "thailand",
    "code": "TH",
    "name": "Thailand",
    "slug": "thailand",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Bangkok",
    "currency": "THB",
    "language": "Thai",
    "bestTime": "Nov – Apr",
    "description": "Bangkok Grand Palace, Phuket islands, Chiang Mai night markets, Krabi cliffs, and Koh Samui.",
    "aliases": [
      "thailand",
      "th",
      "bangkok",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "timor-leste",
    "code": "TL",
    "name": "Timor-Leste",
    "slug": "timor-leste",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Dili",
    "currency": "USD",
    "language": "Tetum, Portuguese",
    "bestTime": "May – Nov",
    "description": "Atauro Island coral reef diving, Jaco Island uninhabited beach, and Mount Ramelau.",
    "aliases": [
      "timor-leste",
      "tl",
      "dili",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "turkey",
    "code": "TR",
    "name": "Turkey",
    "slug": "turkey",
    "region": "Asia",
    "subregion": "Middle East / Europe",
    "continent": "Asia",
    "capital": "Ankara",
    "currency": "TRY",
    "language": "Turkish",
    "bestTime": "Apr – May",
    "description": "Istanbul Hagia Sophia & Grand Bazaar, Cappadocia hot air balloons, Pamukkale, and Antalya coast.",
    "aliases": [
      "turkey",
      "tr",
      "ankara",
      "middle east / europe",
      "asia",
      "turkiye"
    ]
  },
  {
    "id": "turkmenistan",
    "code": "TM",
    "name": "Turkmenistan",
    "slug": "turkmenistan",
    "region": "Asia",
    "subregion": "Central Asia",
    "continent": "Asia",
    "capital": "Ashgabat",
    "currency": "TMT",
    "language": "Turkmen",
    "bestTime": "Apr – May",
    "description": "Darvaza Gas Crater (Door to Hell), Ashgabat marble city, and Merv Silk Road ancient ruins.",
    "aliases": [
      "turkmenistan",
      "tm",
      "ashgabat",
      "central asia",
      "asia"
    ]
  },
  {
    "id": "united-arab-emirates",
    "code": "AE",
    "name": "United Arab Emirates",
    "slug": "united-arab-emirates",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Abu Dhabi",
    "currency": "AED",
    "language": "Arabic, English",
    "bestTime": "Nov – Mar",
    "description": "Burj Khalifa & Dubai Mall, Sheikh Zayed Grand Mosque in Abu Dhabi, and desert resorts.",
    "aliases": [
      "united arab emirates",
      "ae",
      "abu dhabi",
      "middle east",
      "asia",
      "uae",
      "dubai",
      "emirates"
    ]
  },
  {
    "id": "uzbekistan",
    "code": "UZ",
    "name": "Uzbekistan",
    "slug": "uzbekistan",
    "region": "Asia",
    "subregion": "Central Asia",
    "continent": "Asia",
    "capital": "Tashkent",
    "currency": "UZS",
    "language": "Uzbek",
    "bestTime": "Apr – May",
    "description": "Samarkand Registan tiled madrasahs, Bukhara historic center, and Khiva walled oasis city.",
    "aliases": [
      "uzbekistan",
      "uz",
      "tashkent",
      "central asia",
      "asia"
    ]
  },
  {
    "id": "vietnam",
    "code": "VN",
    "name": "Vietnam",
    "slug": "vietnam",
    "region": "Asia",
    "subregion": "Southeast Asia",
    "continent": "Asia",
    "capital": "Hanoi",
    "currency": "VND",
    "language": "Vietnamese",
    "bestTime": "Nov – Apr",
    "description": "Ha Long Bay limestone islets, Hoi An lantern town, Hanoi street food, and Ho Chi Minh City.",
    "aliases": [
      "vietnam",
      "vn",
      "hanoi",
      "southeast asia",
      "asia"
    ]
  },
  {
    "id": "yemen",
    "code": "YE",
    "name": "Yemen",
    "slug": "yemen",
    "region": "Asia",
    "subregion": "Middle East",
    "continent": "Asia",
    "capital": "Sana'a",
    "currency": "YER",
    "language": "Arabic",
    "bestTime": "Oct – Mar",
    "description": "Socotra Island alien Dragon Blood trees, Old Sana'a gingerbread tower-houses, and Shibam.",
    "aliases": [
      "yemen",
      "ye",
      "sana'a",
      "middle east",
      "asia"
    ]
  },
  {
    "id": "albania",
    "code": "AL",
    "name": "Albania",
    "slug": "albania",
    "region": "Europe",
    "subregion": "Balkans",
    "continent": "Europe",
    "capital": "Tirana",
    "currency": "ALL",
    "language": "Albanian",
    "bestTime": "May – Sep",
    "description": "Albanian Riviera beaches, Ksamil, Theth Balkan Alps, and Berat thousand-window town.",
    "aliases": [
      "albania",
      "al",
      "tirana",
      "balkans",
      "europe"
    ]
  },
  {
    "id": "andorra",
    "code": "AD",
    "name": "Andorra",
    "slug": "andorra",
    "region": "Europe",
    "subregion": "Southern Europe",
    "continent": "Europe",
    "capital": "Andorra la Vella",
    "currency": "EUR",
    "language": "Catalan",
    "bestTime": "Dec – Apr",
    "description": "Pyrenees ski resorts, Grandvalira slopes, duty-free shopping, and mountain hiking trails.",
    "aliases": [
      "andorra",
      "ad",
      "andorra la vella",
      "southern europe",
      "europe"
    ]
  },
  {
    "id": "austria",
    "code": "AT",
    "name": "Austria",
    "slug": "austria",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Vienna",
    "currency": "EUR",
    "language": "German",
    "bestTime": "May – Sep",
    "description": "Vienna palaces & classical music, Salzburg Mozart heritage, Hallstatt lake, and Tyrolean Alps.",
    "aliases": [
      "austria",
      "at",
      "vienna",
      "central europe",
      "europe"
    ]
  },
  {
    "id": "belarus",
    "code": "BY",
    "name": "Belarus",
    "slug": "belarus",
    "region": "Europe",
    "subregion": "Eastern Europe",
    "continent": "Europe",
    "capital": "Minsk",
    "currency": "BYN",
    "language": "Belarusian, Russian",
    "bestTime": "May – Aug",
    "description": "Mir Castle UNESCO fortress, Belovezhskaya Pushcha primeval forest, and Minsk architecture.",
    "aliases": [
      "belarus",
      "by",
      "minsk",
      "eastern europe",
      "europe"
    ]
  },
  {
    "id": "belgium",
    "code": "BE",
    "name": "Belgium",
    "slug": "belgium",
    "region": "Europe",
    "subregion": "Western Europe",
    "continent": "Europe",
    "capital": "Brussels",
    "currency": "EUR",
    "language": "Dutch, French",
    "bestTime": "May – Sep",
    "description": "Bruges fairytale canals, Brussels Grand Place, Ghent medieval towers, and chocolate.",
    "aliases": [
      "belgium",
      "be",
      "brussels",
      "western europe",
      "europe"
    ]
  },
  {
    "id": "bosnia-and-herzegovina",
    "code": "BA",
    "name": "Bosnia and Herzegovina",
    "slug": "bosnia-and-herzegovina",
    "region": "Europe",
    "subregion": "Balkans",
    "continent": "Europe",
    "capital": "Sarajevo",
    "currency": "BAM",
    "language": "Bosnian",
    "bestTime": "May – Oct",
    "description": "Mostar Stari Most bridge jumping, Sarajevo Ottoman bazaar, Kravica waterfalls, and Blagaj.",
    "aliases": [
      "bosnia and herzegovina",
      "ba",
      "sarajevo",
      "balkans",
      "europe"
    ]
  },
  {
    "id": "bulgaria",
    "code": "BG",
    "name": "Bulgaria",
    "slug": "bulgaria",
    "region": "Europe",
    "subregion": "Balkans",
    "continent": "Europe",
    "capital": "Sofia",
    "currency": "BGN",
    "language": "Bulgarian",
    "bestTime": "May – Sep",
    "description": "Rila Monastery, Alexander Nevsky Cathedral in Sofia, Plovdiv Old Town, and Black Sea.",
    "aliases": [
      "bulgaria",
      "bg",
      "sofia",
      "balkans",
      "europe"
    ]
  },
  {
    "id": "croatia",
    "code": "HR",
    "name": "Croatia",
    "slug": "croatia",
    "region": "Europe",
    "subregion": "Balkans",
    "continent": "Europe",
    "capital": "Zagreb",
    "currency": "EUR",
    "language": "Croatian",
    "bestTime": "May – Sep",
    "description": "Dubrovnik Game of Thrones city walls, Plitvice Lakes, Split Diocletian Palace, and Hvar.",
    "aliases": [
      "croatia",
      "hr",
      "zagreb",
      "balkans",
      "europe"
    ]
  },
  {
    "id": "czech-republic",
    "code": "CZ",
    "name": "Czech Republic",
    "slug": "czech-republic",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Prague",
    "currency": "CZK",
    "language": "Czech",
    "bestTime": "May – Sep",
    "description": "Prague Charles Bridge & Castle, Cesky Krumlov fairytale bend, Karlovy Vary hot springs.",
    "aliases": [
      "czech republic",
      "cz",
      "prague",
      "central europe",
      "europe",
      "czechia"
    ]
  },
  {
    "id": "denmark",
    "code": "DK",
    "name": "Denmark",
    "slug": "denmark",
    "region": "Europe",
    "subregion": "Scandinavia",
    "continent": "Europe",
    "capital": "Copenhagen",
    "currency": "DKK",
    "language": "Danish",
    "bestTime": "May – Aug",
    "description": "Copenhagen Nyhavn colorful harbor, Tivoli Gardens, Little Mermaid, and hygge cafe culture.",
    "aliases": [
      "denmark",
      "dk",
      "copenhagen",
      "scandinavia",
      "europe"
    ]
  },
  {
    "id": "estonia",
    "code": "EE",
    "name": "Estonia",
    "slug": "estonia",
    "region": "Europe",
    "subregion": "Baltics",
    "continent": "Europe",
    "capital": "Tallinn",
    "currency": "EUR",
    "language": "Estonian",
    "bestTime": "May – Sep",
    "description": "Tallinn Old Town medieval walls, Lahemaa National Park, Saaremaa island, and digital tech.",
    "aliases": [
      "estonia",
      "ee",
      "tallinn",
      "baltics",
      "europe"
    ]
  },
  {
    "id": "finland",
    "code": "FI",
    "name": "Finland",
    "slug": "finland",
    "region": "Europe",
    "subregion": "Scandinavia",
    "continent": "Europe",
    "capital": "Helsinki",
    "currency": "EUR",
    "language": "Finnish",
    "bestTime": "Jun – Aug / Dec – Mar",
    "description": "Rovaniemi Santa Claus village, Lapland Northern Lights, Helsinki design district, and lakes.",
    "aliases": [
      "finland",
      "fi",
      "helsinki",
      "scandinavia",
      "europe"
    ]
  },
  {
    "id": "france",
    "code": "FR",
    "name": "France",
    "slug": "france",
    "region": "Europe",
    "subregion": "Western Europe",
    "continent": "Europe",
    "capital": "Paris",
    "currency": "EUR",
    "language": "French",
    "bestTime": "Apr – Oct",
    "description": "Eiffel Tower in Paris, French Riviera, Mont Saint-Michel, Bordeaux wine, and Chamonix.",
    "aliases": [
      "france",
      "fr",
      "paris",
      "western europe",
      "europe",
      "french"
    ]
  },
  {
    "id": "germany",
    "code": "DE",
    "name": "Germany",
    "slug": "germany",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Berlin",
    "currency": "EUR",
    "language": "German",
    "bestTime": "May – Sep",
    "description": "Neuschwanstein Castle, Berlin Wall, Munich Oktoberfest, Black Forest, and Cologne.",
    "aliases": [
      "germany",
      "de",
      "berlin",
      "central europe",
      "europe",
      "deutschland"
    ]
  },
  {
    "id": "greece",
    "code": "GR",
    "name": "Greece",
    "slug": "greece",
    "region": "Europe",
    "subregion": "Southern Europe",
    "continent": "Europe",
    "capital": "Athens",
    "currency": "EUR",
    "language": "Greek",
    "bestTime": "Apr – Oct",
    "description": "Athens Acropolis, Santorini caldera sunsets, Mykonos windmills, Crete beaches, and Meteora.",
    "aliases": [
      "greece",
      "gr",
      "athens",
      "southern europe",
      "europe"
    ]
  },
  {
    "id": "hungary",
    "code": "HU",
    "name": "Hungary",
    "slug": "hungary",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Budapest",
    "currency": "HUF",
    "language": "Hungarian",
    "bestTime": "May – Sep",
    "description": "Budapest Parliament on Danube, Szechenyi Thermal Baths, Fisherman's Bastion, and Tokaj.",
    "aliases": [
      "hungary",
      "hu",
      "budapest",
      "central europe",
      "europe"
    ]
  },
  {
    "id": "iceland",
    "code": "IS",
    "name": "Iceland",
    "slug": "iceland",
    "region": "Europe",
    "subregion": "Nordic",
    "continent": "Europe",
    "capital": "Reykjavik",
    "currency": "ISK",
    "language": "Icelandic",
    "bestTime": "Jun – Aug / Sep – Mar",
    "description": "Blue Lagoon geothermal spa, Golden Circle geysers, Black Sand Beach in Vik, and glaciers.",
    "aliases": [
      "iceland",
      "is",
      "reykjavik",
      "nordic",
      "europe"
    ]
  },
  {
    "id": "ireland",
    "code": "IE",
    "name": "Ireland",
    "slug": "ireland",
    "region": "Europe",
    "subregion": "Western Europe",
    "continent": "Europe",
    "capital": "Dublin",
    "currency": "EUR",
    "language": "English, Irish",
    "bestTime": "May – Sep",
    "description": "Cliffs of Moher, Dublin Temple Bar pubs, Ring of Kerry coastal drive, and Galway live music.",
    "aliases": [
      "ireland",
      "ie",
      "dublin",
      "western europe",
      "europe"
    ]
  },
  {
    "id": "italy",
    "code": "IT",
    "name": "Italy",
    "slug": "italy",
    "region": "Europe",
    "subregion": "Southern Europe",
    "continent": "Europe",
    "capital": "Rome",
    "currency": "EUR",
    "language": "Italian",
    "bestTime": "Apr – Oct",
    "description": "Rome Colosseum, Venice Grand Canal, Florence Uffizi, Amalfi Coast, Milan fashion, and Tuscany.",
    "aliases": [
      "italy",
      "it",
      "rome",
      "southern europe",
      "europe",
      "italia"
    ]
  },
  {
    "id": "kosovo",
    "code": "XK",
    "name": "Kosovo",
    "slug": "kosovo",
    "region": "Europe",
    "subregion": "Balkans",
    "continent": "Europe",
    "capital": "Pristina",
    "currency": "EUR",
    "language": "Albanian, Serbian",
    "bestTime": "May – Sep",
    "description": "Prizren Ottoman bridges, Rugova Canyon hiking, Gracanica Monastery, and cafes.",
    "aliases": [
      "kosovo",
      "xk",
      "pristina",
      "balkans",
      "europe"
    ]
  },
  {
    "id": "latvia",
    "code": "LV",
    "name": "Latvia",
    "slug": "latvia",
    "region": "Europe",
    "subregion": "Baltics",
    "continent": "Europe",
    "capital": "Riga",
    "currency": "EUR",
    "language": "Latvian",
    "bestTime": "May – Sep",
    "description": "Riga Art Nouveau district, Rundale Palace, Jurmala sandy beach resorts, and Gauja.",
    "aliases": [
      "latvia",
      "lv",
      "riga",
      "baltics",
      "europe"
    ]
  },
  {
    "id": "liechtenstein",
    "code": "LI",
    "name": "Liechtenstein",
    "slug": "liechtenstein",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Vaduz",
    "currency": "CHF",
    "language": "German",
    "bestTime": "May – Oct",
    "description": "Vaduz Castle perched on Alpine peaks, Malbun ski area, and Rhine river valley hiking.",
    "aliases": [
      "liechtenstein",
      "li",
      "vaduz",
      "central europe",
      "europe"
    ]
  },
  {
    "id": "lithuania",
    "code": "LT",
    "name": "Lithuania",
    "slug": "lithuania",
    "region": "Europe",
    "subregion": "Baltics",
    "continent": "Europe",
    "capital": "Vilnius",
    "currency": "EUR",
    "language": "Lithuanian",
    "bestTime": "May – Sep",
    "description": "Vilnius Baroque Old Town, Trakai Island Castle, Curonian Spit sand dunes, and Hill of Crosses.",
    "aliases": [
      "lithuania",
      "lt",
      "vilnius",
      "baltics",
      "europe"
    ]
  },
  {
    "id": "luxembourg",
    "code": "LU",
    "name": "Luxembourg",
    "slug": "luxembourg",
    "region": "Europe",
    "subregion": "Western Europe",
    "continent": "Europe",
    "capital": "Luxembourg City",
    "currency": "EUR",
    "language": "Luxembourgish, French",
    "bestTime": "May – Sep",
    "description": "Luxembourg City Bock Casemates fortress, Vianden Castle, and Mullerthal Little Switzerland.",
    "aliases": [
      "luxembourg",
      "lu",
      "luxembourg city",
      "western europe",
      "europe"
    ]
  },
  {
    "id": "malta",
    "code": "MT",
    "name": "Malta",
    "slug": "malta",
    "region": "Europe",
    "subregion": "Southern Europe",
    "continent": "Europe",
    "capital": "Valletta",
    "currency": "EUR",
    "language": "Maltese, English",
    "bestTime": "Apr – Jun",
    "description": "Valletta UNESCO fortifications, Blue Lagoon on Comino, Mdina silent city, and St John's.",
    "aliases": [
      "malta",
      "mt",
      "valletta",
      "southern europe",
      "europe"
    ]
  },
  {
    "id": "moldova",
    "code": "MD",
    "name": "Moldova",
    "slug": "moldova",
    "region": "Europe",
    "subregion": "Eastern Europe",
    "continent": "Europe",
    "capital": "Chisinau",
    "currency": "MDL",
    "language": "Romanian",
    "bestTime": "May – Oct",
    "description": "Mileștii Mici world's largest underground wine cellar, Orheiul Vechi cave monastery.",
    "aliases": [
      "moldova",
      "md",
      "chisinau",
      "eastern europe",
      "europe"
    ]
  },
  {
    "id": "monaco",
    "code": "MC",
    "name": "Monaco",
    "slug": "monaco",
    "region": "Europe",
    "subregion": "Western Europe",
    "continent": "Europe",
    "capital": "Monaco",
    "currency": "EUR",
    "language": "French",
    "bestTime": "May – Oct",
    "description": "Monte Carlo Casino, Formula 1 Grand Prix circuit, luxury mega-yachts, and Prince's Palace.",
    "aliases": [
      "monaco",
      "mc",
      "western europe",
      "europe"
    ]
  },
  {
    "id": "montenegro",
    "code": "ME",
    "name": "Montenegro",
    "slug": "montenegro",
    "region": "Europe",
    "subregion": "Balkans",
    "continent": "Europe",
    "capital": "Podgorica",
    "currency": "EUR",
    "language": "Montenegrin",
    "bestTime": "May – Oct",
    "description": "Bay of Kotor fjord, Budva Riviera beaches, Durmitor National Park, and Tara River Canyon.",
    "aliases": [
      "montenegro",
      "me",
      "podgorica",
      "balkans",
      "europe"
    ]
  },
  {
    "id": "netherlands",
    "code": "NL",
    "name": "Netherlands",
    "slug": "netherlands",
    "region": "Europe",
    "subregion": "Western Europe",
    "continent": "Europe",
    "capital": "Amsterdam",
    "currency": "EUR",
    "language": "Dutch",
    "bestTime": "Apr – May",
    "description": "Amsterdam canals & Rijksmuseum, Keukenhof tulip gardens, Zaanse Schans windmills.",
    "aliases": [
      "netherlands",
      "nl",
      "amsterdam",
      "western europe",
      "europe",
      "holland"
    ]
  },
  {
    "id": "north-macedonia",
    "code": "MK",
    "name": "North Macedonia",
    "slug": "north-macedonia",
    "region": "Europe",
    "subregion": "Balkans",
    "continent": "Europe",
    "capital": "Skopje",
    "currency": "MKD",
    "language": "Macedonian",
    "bestTime": "May – Oct",
    "description": "Lake Ohrid ancient churches, Skopje statue architecture, Matka Canyon, and Bitola bazaar.",
    "aliases": [
      "north macedonia",
      "mk",
      "skopje",
      "balkans",
      "europe"
    ]
  },
  {
    "id": "norway",
    "code": "NO",
    "name": "Norway",
    "slug": "norway",
    "region": "Europe",
    "subregion": "Scandinavia",
    "continent": "Europe",
    "capital": "Oslo",
    "currency": "NOK",
    "language": "Norwegian",
    "bestTime": "Jun – Aug",
    "description": "Geirangerfjord & Nærøyfjord cruises, Lofoten Islands granite peaks, Tromsø Lights.",
    "aliases": [
      "norway",
      "no",
      "oslo",
      "scandinavia",
      "europe"
    ]
  },
  {
    "id": "poland",
    "code": "PL",
    "name": "Poland",
    "slug": "poland",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Warsaw",
    "currency": "PLN",
    "language": "Polish",
    "bestTime": "May – Sep",
    "description": "Krakow Main Market Square, Wawel Castle, Warsaw Royal Route, Gdansk Baltic coast.",
    "aliases": [
      "poland",
      "pl",
      "warsaw",
      "central europe",
      "europe"
    ]
  },
  {
    "id": "portugal",
    "code": "PT",
    "name": "Portugal",
    "slug": "portugal",
    "region": "Europe",
    "subregion": "Southern Europe",
    "continent": "Europe",
    "capital": "Lisbon",
    "currency": "EUR",
    "language": "Portuguese",
    "bestTime": "Apr – Oct",
    "description": "Lisbon yellow trams & Belem Tower, Porto Douro river wine, Algarve golden cliffs, Sintra.",
    "aliases": [
      "portugal",
      "pt",
      "lisbon",
      "southern europe",
      "europe"
    ]
  },
  {
    "id": "romania",
    "code": "RO",
    "name": "Romania",
    "slug": "romania",
    "region": "Europe",
    "subregion": "Eastern Europe",
    "continent": "Europe",
    "capital": "Bucharest",
    "currency": "RON",
    "language": "Romanian",
    "bestTime": "May – Oct",
    "description": "Transylvania Bran (Dracula's) Castle, Sighisoara medieval town, Transfagarasan highway.",
    "aliases": [
      "romania",
      "ro",
      "bucharest",
      "eastern europe",
      "europe"
    ]
  },
  {
    "id": "russia",
    "code": "RU",
    "name": "Russia",
    "slug": "russia",
    "region": "Europe / Asia",
    "subregion": "Eastern Europe",
    "continent": "Europe / Asia",
    "capital": "Moscow",
    "currency": "RUB",
    "language": "Russian",
    "bestTime": "May – Sep",
    "description": "Red Square & Kremlin in Moscow, Saint Petersburg Hermitage Palace, Trans-Siberian.",
    "aliases": [
      "russia",
      "ru",
      "moscow",
      "eastern europe",
      "europe / asia"
    ]
  },
  {
    "id": "san-marino",
    "code": "SM",
    "name": "San Marino",
    "slug": "san-marino",
    "region": "Europe",
    "subregion": "Southern Europe",
    "continent": "Europe",
    "capital": "San Marino",
    "currency": "EUR",
    "language": "Italian",
    "bestTime": "May – Oct",
    "description": "Three Towers of Mount Titano, cliffside fortress views, and microstate medieval history.",
    "aliases": [
      "san marino",
      "sm",
      "southern europe",
      "europe"
    ]
  },
  {
    "id": "serbia",
    "code": "RS",
    "name": "Serbia",
    "slug": "serbia",
    "region": "Europe",
    "subregion": "Balkans",
    "continent": "Europe",
    "capital": "Belgrade",
    "currency": "RSD",
    "language": "Serbian",
    "bestTime": "May – Oct",
    "description": "Belgrade Kalemegdan Fortress & floating river clubs, Novi Sad EXIT festival, and Tara.",
    "aliases": [
      "serbia",
      "rs",
      "belgrade",
      "balkans",
      "europe"
    ]
  },
  {
    "id": "slovakia",
    "code": "SK",
    "name": "Slovakia",
    "slug": "slovakia",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Bratislava",
    "currency": "EUR",
    "language": "Slovak",
    "bestTime": "May – Sep",
    "description": "High Tatras alpine peaks, Bratislava Castle over Danube, Spis Castle ruins, and caves.",
    "aliases": [
      "slovakia",
      "sk",
      "bratislava",
      "central europe",
      "europe"
    ]
  },
  {
    "id": "slovenia",
    "code": "SI",
    "name": "Slovenia",
    "slug": "slovenia",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Ljubljana",
    "currency": "EUR",
    "language": "Slovenian",
    "bestTime": "May – Sep",
    "description": "Lake Bled island church & castle, Postojna Cave, Ljubljana triple bridge, and Soča River.",
    "aliases": [
      "slovenia",
      "si",
      "ljubljana",
      "central europe",
      "europe"
    ]
  },
  {
    "id": "spain",
    "code": "ES",
    "name": "Spain",
    "slug": "spain",
    "region": "Europe",
    "subregion": "Southern Europe",
    "continent": "Europe",
    "capital": "Madrid",
    "currency": "EUR",
    "language": "Spanish",
    "bestTime": "Apr – Oct",
    "description": "Barcelona Sagrada Familia, Madrid Prado Museum, Seville Alhambra in Granada, Ibiza.",
    "aliases": [
      "spain",
      "es",
      "madrid",
      "southern europe",
      "europe",
      "espana"
    ]
  },
  {
    "id": "sweden",
    "code": "SE",
    "name": "Sweden",
    "slug": "sweden",
    "region": "Europe",
    "subregion": "Scandinavia",
    "continent": "Europe",
    "capital": "Stockholm",
    "currency": "SEK",
    "language": "Swedish",
    "bestTime": "Jun – Aug",
    "description": "Stockholm Gamla Stan island city, Vasa Museum, Gothenburg archipelago, and Abisko.",
    "aliases": [
      "sweden",
      "se",
      "stockholm",
      "scandinavia",
      "europe"
    ]
  },
  {
    "id": "switzerland",
    "code": "CH",
    "name": "Switzerland",
    "slug": "switzerland",
    "region": "Europe",
    "subregion": "Central Europe",
    "continent": "Europe",
    "capital": "Bern",
    "currency": "CHF",
    "language": "German, French",
    "bestTime": "Jun – Sep / Dec – Mar",
    "description": "Zermatt Matterhorn peak, Interlaken adventure sports, Lucerne Chapel Bridge, and Alps.",
    "aliases": [
      "switzerland",
      "ch",
      "bern",
      "central europe",
      "europe"
    ]
  },
  {
    "id": "ukraine",
    "code": "UA",
    "name": "Ukraine",
    "slug": "ukraine",
    "region": "Europe",
    "subregion": "Eastern Europe",
    "continent": "Europe",
    "capital": "Kyiv",
    "currency": "UAH",
    "language": "Ukrainian",
    "bestTime": "May – Sep",
    "description": "Kyiv Pechersk Lavra gold domes, Lviv Old Town coffee culture, Odesa Black Sea opera house.",
    "aliases": [
      "ukraine",
      "ua",
      "kyiv",
      "eastern europe",
      "europe"
    ]
  },
  {
    "id": "united-kingdom",
    "code": "GB",
    "name": "United Kingdom",
    "slug": "united-kingdom",
    "region": "Europe",
    "subregion": "Western Europe",
    "continent": "Europe",
    "capital": "London",
    "currency": "GBP",
    "language": "English",
    "bestTime": "May – Sep",
    "description": "London Big Ben & Eye, Edinburgh Castle, Stonehenge, Scottish Highlands, Cotswolds.",
    "aliases": [
      "united kingdom",
      "gb",
      "london",
      "western europe",
      "europe",
      "uk",
      "britain",
      "england",
      "scotland",
      "wales",
      "great britain"
    ]
  },
  {
    "id": "vatican-city",
    "code": "VA",
    "name": "Vatican City",
    "slug": "vatican-city",
    "region": "Europe",
    "subregion": "Southern Europe",
    "continent": "Europe",
    "capital": "Vatican City",
    "currency": "EUR",
    "language": "Italian",
    "bestTime": "Apr – Oct",
    "description": "St. Peter's Basilica, Sistine Chapel Michelangelo ceiling, and Vatican Museums.",
    "aliases": [
      "vatican city",
      "va",
      "southern europe",
      "europe"
    ]
  },
  {
    "id": "antigua-and-barbuda",
    "code": "AG",
    "name": "Antigua and Barbuda",
    "slug": "antigua-and-barbuda",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "St. John's",
    "currency": "XCD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "365 pink and white sand beaches, Shirley Heights sunset steel drums, and Nelson's Dockyard.",
    "aliases": [
      "antigua and barbuda",
      "ag",
      "st. john's",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "bahamas",
    "code": "BS",
    "name": "Bahamas",
    "slug": "bahamas",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Nassau",
    "currency": "BSD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "Exuma swimming pigs, Atlantis Paradise Island, Pink Sands Beach Harbour Island.",
    "aliases": [
      "bahamas",
      "bs",
      "nassau",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "barbados",
    "code": "BB",
    "name": "Barbados",
    "slug": "barbados",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Bridgetown",
    "currency": "BBD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "Bathsheba surf breaks, Mount Gay rum distilleries, Carlisle Bay turtles, and Harrison's Cave.",
    "aliases": [
      "barbados",
      "bb",
      "bridgetown",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "belize",
    "code": "BZ",
    "name": "Belize",
    "slug": "belize",
    "region": "North America",
    "subregion": "Central America",
    "continent": "North America",
    "capital": "Belmopan",
    "currency": "BZD",
    "language": "English",
    "bestTime": "Nov – Apr",
    "description": "Great Blue Hole diving reef, Ambergris Caye, Xunantunich Mayan ruins, and ATM cave.",
    "aliases": [
      "belize",
      "bz",
      "belmopan",
      "central america",
      "north america"
    ]
  },
  {
    "id": "canada",
    "code": "CA",
    "name": "Canada",
    "slug": "canada",
    "region": "North America",
    "subregion": "North America",
    "continent": "North America",
    "capital": "Ottawa",
    "currency": "CAD",
    "language": "English, French",
    "bestTime": "Jun – Sep",
    "description": "Banff & Jasper Rocky Mountains, Toronto CN Tower, Vancouver waterfront, Montreal.",
    "aliases": [
      "canada",
      "ca",
      "ottawa",
      "north america"
    ]
  },
  {
    "id": "costa-rica",
    "code": "CR",
    "name": "Costa Rica",
    "slug": "costa-rica",
    "region": "North America",
    "subregion": "Central America",
    "continent": "North America",
    "capital": "San Jose",
    "currency": "CRC",
    "language": "Spanish",
    "bestTime": "Dec – Apr",
    "description": "Arenal Volcano hot springs, Manuel Antonio rainforest beaches, Monteverde cloud forest.",
    "aliases": [
      "costa rica",
      "cr",
      "san jose",
      "central america",
      "north america"
    ]
  },
  {
    "id": "cuba",
    "code": "CU",
    "name": "Cuba",
    "slug": "cuba",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Havana",
    "currency": "CUP",
    "language": "Spanish",
    "bestTime": "Dec – Apr",
    "description": "Classic cars in Havana, Viñales tobacco valleys, Trinidad colonial cobblestones, Varadero.",
    "aliases": [
      "cuba",
      "cu",
      "havana",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "dominica",
    "code": "DM",
    "name": "Dominica",
    "slug": "dominica",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Roseau",
    "currency": "XCD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "Nature Island boiling lake, Trafalgar Falls, Champagne Reef thermal bubbles, and hiking.",
    "aliases": [
      "dominica",
      "dm",
      "roseau",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "dominican-republic",
    "code": "DO",
    "name": "Dominican Republic",
    "slug": "dominican-republic",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Santo Domingo",
    "currency": "DOP",
    "language": "Spanish",
    "bestTime": "Dec – Apr",
    "description": "Punta Cana luxury white resorts, Santo Domingo Colonial Zone, Samana whale watching.",
    "aliases": [
      "dominican republic",
      "do",
      "santo domingo",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "el-salvador",
    "code": "SV",
    "name": "El Salvador",
    "slug": "el-salvador",
    "region": "North America",
    "subregion": "Central America",
    "continent": "North America",
    "capital": "San Salvador",
    "currency": "USD",
    "language": "Spanish",
    "bestTime": "Nov – Apr",
    "description": "El Tunco surf, Santa Ana volcano hike, Ruta de las Flores coffee towns.",
    "aliases": [
      "el salvador",
      "sv",
      "san salvador",
      "central america",
      "north america"
    ]
  },
  {
    "id": "grenada",
    "code": "GD",
    "name": "Grenada",
    "slug": "grenada",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "St. George's",
    "currency": "XCD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "Spice Isle nutmeg plantations, Grand Anse Beach, and Underwater Sculpture Park.",
    "aliases": [
      "grenada",
      "gd",
      "st. george's",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "guatemala",
    "code": "GT",
    "name": "Guatemala",
    "slug": "guatemala",
    "region": "North America",
    "subregion": "Central America",
    "continent": "North America",
    "capital": "Guatemala City",
    "currency": "GTQ",
    "language": "Spanish",
    "bestTime": "Nov – Apr",
    "description": "Tikal Mayan pyramids in jungle, Lake Atitlan volcano views, Antigua cobblestones.",
    "aliases": [
      "guatemala",
      "gt",
      "guatemala city",
      "central america",
      "north america"
    ]
  },
  {
    "id": "haiti",
    "code": "HT",
    "name": "Haiti",
    "slug": "haiti",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Port-au-Prince",
    "currency": "HTG",
    "language": "French",
    "bestTime": "Nov – Mar",
    "description": "Citadelle Laferriere mountain fortress, Labadee beaches, Jacmel carnival art.",
    "aliases": [
      "haiti",
      "ht",
      "port-au-prince",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "honduras",
    "code": "HN",
    "name": "Honduras",
    "slug": "honduras",
    "region": "North America",
    "subregion": "Central America",
    "continent": "North America",
    "capital": "Tegucigalpa",
    "currency": "HNL",
    "language": "Spanish",
    "bestTime": "Dec – Apr",
    "description": "Roatan Bay Islands barrier reef diving, Copan Mayan hieroglyphic stairways.",
    "aliases": [
      "honduras",
      "hn",
      "tegucigalpa",
      "central america",
      "north america"
    ]
  },
  {
    "id": "jamaica",
    "code": "JM",
    "name": "Jamaica",
    "slug": "jamaica",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Kingston",
    "currency": "JMD",
    "language": "English",
    "bestTime": "Nov – Dec",
    "description": "Dunn's River Falls in Ocho Rios, Negril 7-Mile Beach, Bob Marley Museum in Kingston.",
    "aliases": [
      "jamaica",
      "jm",
      "kingston",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "mexico",
    "code": "MX",
    "name": "Mexico",
    "slug": "mexico",
    "region": "North America",
    "subregion": "North America",
    "continent": "North America",
    "capital": "Mexico City",
    "currency": "MXN",
    "language": "Spanish",
    "bestTime": "Nov – Apr",
    "description": "Chichen Itza Mayan pyramid, Cancun & Tulum Caribbean coast, Mexico City culinary scene.",
    "aliases": [
      "mexico",
      "mx",
      "mexico city",
      "north america"
    ]
  },
  {
    "id": "nicaragua",
    "code": "NI",
    "name": "Nicaragua",
    "slug": "nicaragua",
    "region": "North America",
    "subregion": "Central America",
    "continent": "North America",
    "capital": "Managua",
    "currency": "NIO",
    "language": "Spanish",
    "bestTime": "Nov – Apr",
    "description": "Granada colonial squares, Cerro Negro volcano ash boarding, Ometepe twin volcanoes.",
    "aliases": [
      "nicaragua",
      "ni",
      "managua",
      "central america",
      "north america"
    ]
  },
  {
    "id": "panama",
    "code": "PA",
    "name": "Panama",
    "slug": "panama",
    "region": "North America",
    "subregion": "Central America",
    "continent": "North America",
    "capital": "Panama City",
    "currency": "PAB",
    "language": "Spanish",
    "bestTime": "Dec – Apr",
    "description": "Panama Canal engineering marvel, San Blas Guna Yala islands, Bocas del Toro surfing.",
    "aliases": [
      "panama",
      "pa",
      "panama city",
      "central america",
      "north america"
    ]
  },
  {
    "id": "saint-kitts-and-nevis",
    "code": "KN",
    "name": "Saint Kitts and Nevis",
    "slug": "saint-kitts-and-nevis",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Basseterre",
    "currency": "XCD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "Brimstone Hill Fortress, St Kitts Scenic Railway, Nevis Peak volcano trail.",
    "aliases": [
      "saint kitts and nevis",
      "kn",
      "basseterre",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "saint-lucia",
    "code": "LC",
    "name": "Saint Lucia",
    "slug": "saint-lucia",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Castries",
    "currency": "XCD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "Pitons twin volcanic spires, Sulphur Springs drive-in volcano, Marigot Bay.",
    "aliases": [
      "saint lucia",
      "lc",
      "castries",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "saint-vincent-and-the-grenadines",
    "code": "VC",
    "name": "Saint Vincent and the Grenadines",
    "slug": "saint-vincent-and-the-grenadines",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Kingstown",
    "currency": "XCD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "Tobago Cays Marine Park sea turtles, Bequia sailing harbour, Mustique island.",
    "aliases": [
      "saint vincent and the grenadines",
      "vc",
      "kingstown",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "trinidad-and-tobago",
    "code": "TT",
    "name": "Trinidad and Tobago",
    "slug": "trinidad-and-tobago",
    "region": "North America",
    "subregion": "Caribbean",
    "continent": "North America",
    "capital": "Port of Spain",
    "currency": "TTD",
    "language": "English",
    "bestTime": "Jan – May",
    "description": "Trinidad world-famous Carnival & steelpan, Pigeon Point in Tobago, Asa Wright Centre.",
    "aliases": [
      "trinidad and tobago",
      "tt",
      "port of spain",
      "caribbean",
      "north america"
    ]
  },
  {
    "id": "united-states",
    "code": "US",
    "name": "United States",
    "slug": "united-states",
    "region": "North America",
    "subregion": "North America",
    "continent": "North America",
    "capital": "Washington D.C.",
    "currency": "USD",
    "language": "English",
    "bestTime": "Year-round",
    "description": "New York City Times Square, Grand Canyon, Las Vegas strip, Miami South Beach, Hawaii.",
    "aliases": [
      "united states",
      "us",
      "washington d.c.",
      "north america",
      "usa",
      "america",
      "united states of america",
      "nyc",
      "states"
    ]
  },
  {
    "id": "argentina",
    "code": "AR",
    "name": "Argentina",
    "slug": "argentina",
    "region": "South America",
    "subregion": "Southern Cone",
    "continent": "South America",
    "capital": "Buenos Aires",
    "currency": "ARS",
    "language": "Spanish",
    "bestTime": "Oct – Apr",
    "description": "Buenos Aires tango & steak, Iguazu Falls, Patagonia Perito Moreno glacier, Mendoza wine.",
    "aliases": [
      "argentina",
      "ar",
      "buenos aires",
      "southern cone",
      "south america"
    ]
  },
  {
    "id": "bolivia",
    "code": "BO",
    "name": "Bolivia",
    "slug": "bolivia",
    "region": "South America",
    "subregion": "Andean",
    "continent": "South America",
    "capital": "Sucre / La Paz",
    "currency": "BOB",
    "language": "Spanish",
    "bestTime": "May – Oct",
    "description": "Salar de Uyuni world's largest salt flats, Lake Titicaca, Death Road mountain biking.",
    "aliases": [
      "bolivia",
      "bo",
      "sucre / la paz",
      "andean",
      "south america"
    ]
  },
  {
    "id": "brazil",
    "code": "BR",
    "name": "Brazil",
    "slug": "brazil",
    "region": "South America",
    "subregion": "South America",
    "continent": "South America",
    "capital": "Brasilia",
    "currency": "BRL",
    "language": "Portuguese",
    "bestTime": "Dec – Mar",
    "description": "Rio Christ the Redeemer & Copacabana, Amazon Rainforest, Iguazu Falls, Salvador.",
    "aliases": [
      "brazil",
      "br",
      "brasilia",
      "south america",
      "brasil"
    ]
  },
  {
    "id": "chile",
    "code": "CL",
    "name": "Chile",
    "slug": "chile",
    "region": "South America",
    "subregion": "Southern Cone",
    "continent": "South America",
    "capital": "Santiago",
    "currency": "CLP",
    "language": "Spanish",
    "bestTime": "Nov – Mar",
    "description": "Torres del Paine in Patagonia, Atacama Desert salt lagoons, Easter Island Moai statues.",
    "aliases": [
      "chile",
      "cl",
      "santiago",
      "southern cone",
      "south america"
    ]
  },
  {
    "id": "colombia",
    "code": "CO",
    "name": "Colombia",
    "slug": "colombia",
    "region": "South America",
    "subregion": "Northern South America",
    "continent": "South America",
    "capital": "Bogota",
    "currency": "COP",
    "language": "Spanish",
    "bestTime": "Dec – Mar",
    "description": "Cartagena walled Caribbean city, Medellin Eternal Spring, Tayrona, Coffee Triangle.",
    "aliases": [
      "colombia",
      "co",
      "bogota",
      "northern south america",
      "south america"
    ]
  },
  {
    "id": "ecuador",
    "code": "EC",
    "name": "Ecuador",
    "slug": "ecuador",
    "region": "South America",
    "subregion": "Andean",
    "continent": "South America",
    "capital": "Quito",
    "currency": "USD",
    "language": "Spanish",
    "bestTime": "Jun – Sep",
    "description": "Galapagos Islands wildlife, Quito UNESCO Old Town, Cotopaxi volcano, and Baños.",
    "aliases": [
      "ecuador",
      "ec",
      "quito",
      "andean",
      "south america"
    ]
  },
  {
    "id": "guyana",
    "code": "GY",
    "name": "Guyana",
    "slug": "guyana",
    "region": "South America",
    "subregion": "Amazon",
    "continent": "South America",
    "capital": "Georgetown",
    "currency": "GYD",
    "language": "English",
    "bestTime": "Oct – Mar",
    "description": "Kaieteur Falls world's highest single-drop waterfall, Rupununi savanna, Amazon jungle.",
    "aliases": [
      "guyana",
      "gy",
      "georgetown",
      "amazon",
      "south america"
    ]
  },
  {
    "id": "paraguay",
    "code": "PY",
    "name": "Paraguay",
    "slug": "paraguay",
    "region": "South America",
    "subregion": "Southern Cone",
    "continent": "South America",
    "capital": "Asuncion",
    "currency": "PYG",
    "language": "Spanish",
    "bestTime": "May – Sep",
    "description": "Jesuit Missions of Trinidad & Jesus ruins, Chaco wilderness, Asuncion riverfront.",
    "aliases": [
      "paraguay",
      "py",
      "asuncion",
      "southern cone",
      "south america"
    ]
  },
  {
    "id": "peru",
    "code": "PE",
    "name": "Peru",
    "slug": "peru",
    "region": "South America",
    "subregion": "Andean",
    "continent": "South America",
    "capital": "Lima",
    "currency": "PEN",
    "language": "Spanish",
    "bestTime": "May – Oct",
    "description": "Machu Picchu ancient Inca citadel, Cusco, Sacred Valley, Rainbow Mountain, Titicaca.",
    "aliases": [
      "peru",
      "pe",
      "lima",
      "andean",
      "south america"
    ]
  },
  {
    "id": "suriname",
    "code": "SR",
    "name": "Suriname",
    "slug": "suriname",
    "region": "South America",
    "subregion": "Amazon",
    "continent": "South America",
    "capital": "Paramaribo",
    "currency": "SRD",
    "language": "Dutch",
    "bestTime": "Feb – Apr",
    "description": "Paramaribo wooden Dutch colonial architecture, Central Suriname Nature Reserve.",
    "aliases": [
      "suriname",
      "sr",
      "paramaribo",
      "amazon",
      "south america"
    ]
  },
  {
    "id": "uruguay",
    "code": "UY",
    "name": "Uruguay",
    "slug": "uruguay",
    "region": "South America",
    "subregion": "Southern Cone",
    "continent": "South America",
    "capital": "Montevideo",
    "currency": "UYU",
    "language": "Spanish",
    "bestTime": "Dec – Mar",
    "description": "Punta del Este beach resort, Colonia del Sacramento cobblestones, Montevideo Rambla.",
    "aliases": [
      "uruguay",
      "uy",
      "montevideo",
      "southern cone",
      "south america"
    ]
  },
  {
    "id": "venezuela",
    "code": "VE",
    "name": "Venezuela",
    "slug": "venezuela",
    "region": "South America",
    "subregion": "Northern South America",
    "continent": "South America",
    "capital": "Caracas",
    "currency": "VES",
    "language": "Spanish",
    "bestTime": "Dec – Apr",
    "description": "Angel Falls world's tallest waterfall, Los Roques coral archipelago, Roraima Tepui.",
    "aliases": [
      "venezuela",
      "ve",
      "caracas",
      "northern south america",
      "south america"
    ]
  },
  {
    "id": "australia",
    "code": "AU",
    "name": "Australia",
    "slug": "australia",
    "region": "Oceania",
    "subregion": "Australasia",
    "continent": "Oceania",
    "capital": "Canberra",
    "currency": "AUD",
    "language": "English",
    "bestTime": "Sep – Nov",
    "description": "Sydney Opera House & Harbour, Great Barrier Reef, Melbourne arts & coffee, Uluru.",
    "aliases": [
      "australia",
      "au",
      "canberra",
      "australasia",
      "oceania",
      "oz",
      "aussie"
    ]
  },
  {
    "id": "fiji",
    "code": "FJ",
    "name": "Fiji",
    "slug": "fiji",
    "region": "Oceania",
    "subregion": "Melanesia",
    "continent": "Oceania",
    "capital": "Suva",
    "currency": "FJD",
    "language": "English",
    "bestTime": "May – Oct",
    "description": "Mamanuca & Yasawa island lagoons, Bula spirit hospitality, coral reefs, beaches.",
    "aliases": [
      "fiji",
      "fj",
      "suva",
      "melanesia",
      "oceania"
    ]
  },
  {
    "id": "kiribati",
    "code": "KI",
    "name": "Kiribati",
    "slug": "kiribati",
    "region": "Oceania",
    "subregion": "Micronesia",
    "continent": "Oceania",
    "capital": "Tarawa",
    "currency": "AUD",
    "language": "English",
    "bestTime": "May – Oct",
    "description": "Kiritimati (Christmas Island) bonefishing, Tarawa lagoon, marine reserve.",
    "aliases": [
      "kiribati",
      "ki",
      "tarawa",
      "micronesia",
      "oceania"
    ]
  },
  {
    "id": "marshall-islands",
    "code": "MH",
    "name": "Marshall Islands",
    "slug": "marshall-islands",
    "region": "Oceania",
    "subregion": "Micronesia",
    "continent": "Oceania",
    "capital": "Majuro",
    "currency": "USD",
    "language": "Marshallese",
    "bestTime": "May – Oct",
    "description": "Majuro coral atoll lagoon, Bikini Atoll WWII wreck diving, Pacific coconut islands.",
    "aliases": [
      "marshall islands",
      "mh",
      "majuro",
      "micronesia",
      "oceania"
    ]
  },
  {
    "id": "micronesia",
    "code": "FM",
    "name": "Micronesia",
    "slug": "micronesia",
    "region": "Oceania",
    "subregion": "Micronesia",
    "continent": "Oceania",
    "capital": "Palikir",
    "currency": "USD",
    "language": "English",
    "bestTime": "Dec – Apr",
    "description": "Nan Madol ancient stone city built over ocean canals, Chuuk Lagoon WWII wreck diving.",
    "aliases": [
      "micronesia",
      "fm",
      "palikir",
      "oceania"
    ]
  },
  {
    "id": "nauru",
    "code": "NR",
    "name": "Nauru",
    "slug": "nauru",
    "region": "Oceania",
    "subregion": "Micronesia",
    "continent": "Oceania",
    "capital": "Yaren",
    "currency": "AUD",
    "language": "Nauruan",
    "bestTime": "May – Oct",
    "description": "World's smallest island nation, Anibare Bay turquoise ocean, pinnacle limestone rocks.",
    "aliases": [
      "nauru",
      "nr",
      "yaren",
      "micronesia",
      "oceania"
    ]
  },
  {
    "id": "new-zealand",
    "code": "NZ",
    "name": "New Zealand",
    "slug": "new-zealand",
    "region": "Oceania",
    "subregion": "Australasia",
    "continent": "Oceania",
    "capital": "Wellington",
    "currency": "NZD",
    "language": "English, Maori",
    "bestTime": "Nov – Apr",
    "description": "Queenstown adventure capital, Milford Sound fjords, Rotorua geothermal Maori heritage.",
    "aliases": [
      "new zealand",
      "nz",
      "wellington",
      "australasia",
      "oceania",
      "kiwi"
    ]
  },
  {
    "id": "palau",
    "code": "PW",
    "name": "Palau",
    "slug": "palau",
    "region": "Oceania",
    "subregion": "Micronesia",
    "continent": "Oceania",
    "capital": "Ngerulmud",
    "currency": "USD",
    "language": "Palauan",
    "bestTime": "Nov – Apr",
    "description": "Rock Islands emerald mushroom islets, Jellyfish Lake swimming, Blue Corner diving.",
    "aliases": [
      "palau",
      "pw",
      "ngerulmud",
      "micronesia",
      "oceania"
    ]
  },
  {
    "id": "papua-new-guinea",
    "code": "PG",
    "name": "Papua New Guinea",
    "slug": "papua-new-guinea",
    "region": "Oceania",
    "subregion": "Melanesia",
    "continent": "Oceania",
    "capital": "Port Moresby",
    "currency": "PGK",
    "language": "Tok Pisin",
    "bestTime": "May – Oct",
    "description": "Kokoda Track mountain trek, Sepik River tribal art & spirit houses, Rabaul volcano.",
    "aliases": [
      "papua new guinea",
      "pg",
      "port moresby",
      "melanesia",
      "oceania"
    ]
  },
  {
    "id": "samoa",
    "code": "WS",
    "name": "Samoa",
    "slug": "samoa",
    "region": "Oceania",
    "subregion": "Polynesia",
    "continent": "Oceania",
    "capital": "Apia",
    "currency": "WST",
    "language": "Samoan",
    "bestTime": "May – Oct",
    "description": "To Sua Ocean Trench emerald swimming hole, Lalomanu Beach, Alofaaga Blowholes.",
    "aliases": [
      "samoa",
      "ws",
      "apia",
      "polynesia",
      "oceania"
    ]
  },
  {
    "id": "solomon-islands",
    "code": "SB",
    "name": "Solomon Islands",
    "slug": "solomon-islands",
    "region": "Oceania",
    "subregion": "Melanesia",
    "continent": "Oceania",
    "capital": "Honiara",
    "currency": "SBD",
    "language": "English",
    "bestTime": "May – Oct",
    "description": "Marovo Lagoon world's largest saltwater lagoon, WWII Guadalcanal war relics.",
    "aliases": [
      "solomon islands",
      "sb",
      "honiara",
      "melanesia",
      "oceania"
    ]
  },
  {
    "id": "tonga",
    "code": "TO",
    "name": "Tonga",
    "slug": "tonga",
    "region": "Oceania",
    "subregion": "Polynesia",
    "continent": "Oceania",
    "capital": "Nuku'alofa",
    "currency": "TOP",
    "language": "Tongan",
    "bestTime": "May – Oct",
    "description": "Swimming with humpback whales in Vava'u, Mapu'a 'a Vaea blowholes, Ha'amonga.",
    "aliases": [
      "tonga",
      "to",
      "nuku'alofa",
      "polynesia",
      "oceania"
    ]
  },
  {
    "id": "tuvalu",
    "code": "TV",
    "name": "Tuvalu",
    "slug": "tuvalu",
    "region": "Oceania",
    "subregion": "Polynesia",
    "continent": "Oceania",
    "capital": "Funafuti",
    "currency": "AUD",
    "language": "Tuvaluan",
    "bestTime": "May – Oct",
    "description": "Funafuti Conservation Area coral lagoon, uncrowded Pacific tranquility.",
    "aliases": [
      "tuvalu",
      "tv",
      "funafuti",
      "polynesia",
      "oceania"
    ]
  },
  {
    "id": "vanuatu",
    "code": "VU",
    "name": "Vanuatu",
    "slug": "vanuatu",
    "region": "Oceania",
    "subregion": "Melanesia",
    "continent": "Oceania",
    "capital": "Port Vila",
    "currency": "VUV",
    "language": "Bislama",
    "bestTime": "May – Oct",
    "description": "Mount Yasur active volcano edge on Tanna, Champagne Beach on Espiritu Santo.",
    "aliases": [
      "vanuatu",
      "vu",
      "port vila",
      "melanesia",
      "oceania"
    ]
  },
  {
    "id": "antarctica",
    "code": "AQ",
    "name": "Antarctica",
    "slug": "antarctica",
    "region": "Antarctica",
    "subregion": "Polar Region",
    "continent": "Antarctica",
    "capital": "McMurdo Station",
    "currency": "USD",
    "language": "English",
    "bestTime": "Nov – Mar",
    "description": "Expedition cruises to South Shetland Islands, Emperor penguin colonies, colossal icebergs.",
    "aliases": [
      "antarctica",
      "aq",
      "mcmurdo station",
      "polar region"
    ]
  }
];

// 2. BROAD STARTER CATALOG OF FAMOUS DESTINATIONS
export const ALL_DESTINATIONS = [
  // --- INDIA ---
  {
    id: "goa",
    name: "Goa",
    country: "India",
    countryCode: "IN",
    region: "West Coast",
    category: "Beach",
    categories: ["Beach", "Nature", "Culture", "Food"],
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85",
    description: "A small state on India's west coast with long beaches, old Portuguese churches and spice farms inland. The north is busier; the south is quieter.",
    bestTime: "Nov – Feb",
    recommendedStay: "4 – 6 Days",
    highlights: [
      { title: "Palolem Beach", desc: "A crescent of sand in the south, backed by palms." },
      { title: "Basilica of Bom Jesus", desc: "A church in Old Goa that holds the remains of St. Francis Xavier." },
      { title: "Fontainhas", desc: "Panaji's old Latin Quarter, with narrow streets of painted houses." }
    ],
    aliases: ["goa", "goa india", "india"]
  },
  {
    id: "mumbai",
    name: "Mumbai",
    country: "India",
    countryCode: "IN",
    region: "Maharashtra",
    category: "Cities",
    categories: ["Cities", "Culture", "Food", "History"],
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=85",
    description: "India's largest city, on the Arabian Sea. It's home to the Hindi film industry, Victorian and Art Deco streets, and a lot of good street food.",
    bestTime: "Nov – Feb",
    recommendedStay: "3 – 5 Days",
    highlights: [
      { title: "Gateway of India", desc: "A stone arch on the harbor. Ferries to Elephanta Island leave from beside it." },
      { title: "Marine Drive", desc: "A seafront promenade that follows the curve of Back Bay." },
      { title: "Kala Ghoda", desc: "An arts district with galleries, museums and cafes." }
    ],
    aliases: ["mumbai", "bombay", "india"]
  },
  {
    id: "new-delhi",
    name: "New Delhi",
    country: "India",
    countryCode: "IN",
    region: "Capital Territory",
    category: "Culture",
    categories: ["Culture", "History", "Cities", "Food"],
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=85",
    description: "India's capital. Mughal tombs and mosques stand alongside the wide avenues laid out in the early 1900s.",
    bestTime: "Oct – Mar",
    recommendedStay: "3 – 4 Days",
    highlights: [
      { title: "Humayun's Tomb", desc: "A 16th-century garden tomb that came before the Taj Mahal." },
      { title: "Chandni Chowk", desc: "Old Delhi's main market street, known for its food stalls." }
    ],
    aliases: ["delhi", "new delhi", "india"]
  },
  {
    id: "jaipur",
    name: "Jaipur",
    country: "India",
    countryCode: "IN",
    region: "Rajasthan",
    category: "History",
    categories: ["History", "Culture", "Architecture"],
    image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=85",
    description: "The capital of Rajasthan, known as the Pink City for the color of its old center. Forts and palaces are the main draw.",
    bestTime: "Oct – Mar",
    recommendedStay: "3 – 4 Days",
    highlights: [
      { title: "Amber Fort", desc: "A hilltop fort and palace outside the city, with a hall of mirrors inside." },
      { title: "Hawa Mahal", desc: "A palace front with 953 small windows, built so royal women could watch the street." }
    ],
    aliases: ["jaipur", "pink city", "rajasthan", "india"]
  },
  {
    id: "agra",
    name: "Agra",
    country: "India",
    countryCode: "IN",
    region: "Uttar Pradesh",
    category: "History",
    categories: ["History", "Culture", "Architecture"],
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=85",
    description: "A city on the Yamuna River, best known for the Taj Mahal. Fatehpur Sikri, a former Mughal capital, is a short trip away.",
    bestTime: "Oct – Mar",
    recommendedStay: "2 – 3 Days",
    highlights: [
      { title: "Taj Mahal", desc: "Shah Jahan's white marble tomb for Mumtaz Mahal. Closed on Fridays." },
      { title: "Agra Fort", desc: "A walled red sandstone fort used by the Mughal emperors." }
    ],
    aliases: ["agra", "taj mahal", "india"]
  },
  {
    id: "kerala",
    name: "Kerala",
    country: "India",
    countryCode: "IN",
    region: "South Coast",
    category: "Nature",
    categories: ["Nature", "Beach", "Culture"],
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85",
    description: "A green strip of southern India between the sea and the Western Ghats, with canals, tea hills and beaches.",
    bestTime: "Oct – Mar",
    recommendedStay: "5 – 7 Days",
    highlights: [
      { title: "Alappuzha backwaters", desc: "Canals and lagoons you can cross by houseboat or public ferry." },
      { title: "Munnar", desc: "A hill town surrounded by tea plantations." }
    ],
    aliases: ["kerala", "alleppey", "munnar", "india"]
  },

  // --- UNITED STATES ---
  {
    id: "new-york",
    name: "New York City",
    country: "United States",
    countryCode: "US",
    region: "New York",
    category: "Cities",
    categories: ["Cities", "Culture", "Food", "Shopping"],
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=85",
    description: "Five boroughs of museums, theaters, parks and food from everywhere. Most first visits stay in Manhattan and cross into Brooklyn.",
    bestTime: "Apr – Jun & Sep – Nov",
    recommendedStay: "4 – 6 Days",
    highlights: [
      { title: "Statue of Liberty", desc: "Reached by ferry, usually together with the Ellis Island museum." },
      { title: "Central Park", desc: "843 acres of lawns, lakes and paths in the middle of Manhattan." },
      { title: "Broadway", desc: "The theater district around Times Square." }
    ],
    aliases: ["new york", "nyc", "new york city", "manhattan", "usa", "america"]
  },
  {
    id: "los-angeles",
    name: "Los Angeles",
    country: "United States",
    countryCode: "US",
    region: "California",
    category: "Cities",
    categories: ["Cities", "Beach", "Culture", "Food"],
    image: "https://images.unsplash.com/photo-1580655653885-65763b2597d0?auto=format&fit=crop&w=1200&q=85",
    description: "A spread-out city of beaches, hills and film studios. Distances are long, so plan each day around one area.",
    bestTime: "Mar – May & Sep – Nov",
    recommendedStay: "4 – 5 Days",
    highlights: [
      { title: "Griffith Observatory", desc: "Views over the city and the Hollywood Sign, with free entry." },
      { title: "Santa Monica Pier", desc: "An old pier with a Ferris wheel, next to the path to Venice Beach." }
    ],
    aliases: ["los angeles", "la", "hollywood", "california", "usa"]
  },
  {
    id: "san-francisco",
    name: "San Francisco",
    country: "United States",
    countryCode: "US",
    region: "California",
    category: "Cities",
    categories: ["Cities", "Nature", "Food", "Culture"],
    image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=85",
    description: "A compact, hilly city on a bay, with cable cars, distinct neighborhoods and summer fog.",
    bestTime: "Sep – Nov",
    recommendedStay: "3 – 5 Days",
    highlights: [
      { title: "Golden Gate Bridge", desc: "You can walk or cycle across to the Marin side." },
      { title: "Alcatraz Island", desc: "The former federal prison, reached by ferry. Tickets often sell out ahead." }
    ],
    aliases: ["san francisco", "sf", "california", "usa"]
  },
  {
    id: "miami",
    name: "Miami",
    country: "United States",
    countryCode: "US",
    region: "Florida",
    category: "Beach",
    categories: ["Beach", "Cities", "Culture", "Food"],
    description: "A subtropical city with Art Deco hotels on the beach and Cuban food in Little Havana.",
    bestTime: "Nov – Apr",
    recommendedStay: "3 – 5 Days",
    highlights: [
      { title: "Ocean Drive", desc: "The seafront street at the center of the Art Deco district." },
      { title: "Wynwood Walls", desc: "An outdoor collection of murals in a former warehouse area." }
    ],
    aliases: ["miami", "florida", "south beach", "usa"]
  },

  // --- FRANCE ---
  {
    id: "paris",
    name: "Paris",
    country: "France",
    countryCode: "FR",
    region: "Île-de-France",
    category: "Culture",
    categories: ["Culture", "History", "Food", "Cities"],
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=85",
    description: "France's capital, split by the Seine. It's easy to fill days with museums, markets and long walks between them.",
    bestTime: "Apr – Jun & Sep – Oct",
    recommendedStay: "4 – 6 Days",
    highlights: [
      { title: "Eiffel Tower", desc: "Stairs and lifts go up to viewing floors over the city." },
      { title: "Louvre", desc: "One of the world's largest museums, and home of the Mona Lisa." }
    ],
    aliases: ["paris", "france", "paris france"]
  },
  {
    id: "nice",
    name: "Nice",
    country: "France",
    countryCode: "FR",
    region: "French Riviera",
    category: "Beach",
    categories: ["Beach", "Culture", "Food"],
    description: "A city on the French Riviera with a pebble beach, an old town and easy train trips along the coast.",
    bestTime: "May – Oct",
    recommendedStay: "3 – 5 Days",
    highlights: [
      { title: "Promenade des Anglais", desc: "A walkway along the bay, lined with palms and blue chairs." },
      { title: "Cours Saleya", desc: "The flower and food market in the old town." }
    ],
    aliases: ["nice", "french riviera", "cote d azur", "france"]
  },

  // --- JAPAN ---
  {
    id: "kyoto",
    name: "Kyoto",
    country: "Japan",
    countryCode: "JP",
    region: "Kansai",
    category: "Culture",
    categories: ["Culture", "History", "Nature", "Food"],
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85",
    description: "Japan's capital for more than a thousand years, with many of the country's best-known temples, shrines and gardens.",
    bestTime: "Oct – Nov & Apr – May",
    recommendedStay: "4 – 6 Days",
    highlights: [
      { title: "Fushimi Inari Taisha", desc: "A Shinto shrine with thousands of vermilion gates up the mountainside." },
      { title: "Arashiyama Bamboo Grove", desc: "A path through tall bamboo on the western edge of the city." }
    ],
    aliases: ["kyoto", "japan", "kyoto japan"]
  },
  {
    id: "tokyo",
    name: "Tokyo",
    country: "Japan",
    countryCode: "JP",
    region: "Kanto",
    category: "Cities",
    categories: ["Cities", "Culture", "Food", "Shopping"],
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=85",
    description: "Japan's capital is a patchwork of districts, each with its own character, linked by one of the world's busiest rail networks.",
    bestTime: "Mar – May & Sep – Nov",
    recommendedStay: "5 – 7 Days",
    highlights: [
      { title: "Shibuya Crossing", desc: "A wide crossing outside Shibuya Station where people walk in every direction at once." },
      { title: "Senso-ji", desc: "Tokyo's oldest temple, in Asakusa, reached along a street of small shops." }
    ],
    aliases: ["tokyo", "japan", "tokyo japan"]
  },

  // --- ITALY ---
  {
    id: "rome",
    name: "Rome",
    country: "Italy",
    countryCode: "IT",
    region: "Lazio",
    category: "History",
    categories: ["History", "Culture", "Food", "Cities"],
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=85",
    description: "Ancient ruins, baroque squares and the Vatican, all close enough to see mostly on foot.",
    bestTime: "Apr – Jun & Sep – Oct",
    recommendedStay: "4 – 5 Days",
    highlights: [
      { title: "Colosseum", desc: "The largest ancient amphitheater. The Roman Forum is next door." },
      { title: "Trevi Fountain", desc: "An 18th-century baroque fountain. Early morning is the quietest time." }
    ],
    aliases: ["rome", "roma", "italy"]
  },
  {
    id: "amalfi",
    name: "Amalfi Coast",
    country: "Italy",
    countryCode: "IT",
    region: "Campania",
    category: "Nature",
    categories: ["Nature", "Beach", "Culture", "Food"],
    image: "https://images.unsplash.com/photo-1612698093158-e07ac200d44e?auto=format&fit=crop&w=1200&q=85",
    description: "A steep stretch of coast south of Naples, with towns stacked above the sea and lemon terraces between them.",
    bestTime: "May – Oct",
    recommendedStay: "4 – 6 Days",
    highlights: [
      { title: "Positano", desc: "A village of pastel houses that drops down to a beach." },
      { title: "Ravello", desc: "A hill town above the coast with two villa gardens open to visitors." }
    ],
    aliases: ["amalfi", "amalfi coast", "positano", "italy"]
  },

  // --- SPAIN ---
  {
    id: "barcelona",
    name: "Barcelona",
    country: "Spain",
    countryCode: "ES",
    region: "Catalonia",
    category: "Cities",
    categories: ["Cities", "Culture", "Beach", "Food"],
    description: "Catalonia's capital, where Gaudí's buildings, a medieval quarter and city beaches are all within reach of each other.",
    bestTime: "May – Jun & Sep – Oct",
    recommendedStay: "4 – 5 Days",
    highlights: [
      { title: "Sagrada Família", desc: "Gaudí's basilica, under construction since 1882." },
      { title: "La Boqueria", desc: "A covered food market off La Rambla." }
    ],
    aliases: ["barcelona", "spain", "catalonia"]
  },

  // --- UNITED KINGDOM ---
  {
    id: "london",
    name: "London",
    country: "United Kingdom",
    countryCode: "GB",
    region: "England",
    category: "Cities",
    categories: ["Cities", "Culture", "History", "Food"],
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=85",
    description: "A very large city that works best one neighborhood at a time. Many of the big museums are free.",
    bestTime: "May – Sep",
    recommendedStay: "4 – 6 Days",
    highlights: [
      { title: "Tower of London", desc: "A fortress begun in the 11th century, where the Crown Jewels are kept." },
      { title: "British Museum", desc: "A free museum whose collection includes the Rosetta Stone." }
    ],
    aliases: ["london", "uk", "england", "london uk"]
  },

  // --- THAILAND ---
  {
    id: "bangkok",
    name: "Bangkok",
    country: "Thailand",
    countryCode: "TH",
    region: "Central Thailand",
    category: "Cities",
    categories: ["Cities", "Culture", "Food", "Shopping"],
    image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1200&q=85",
    description: "Thailand's capital, on the Chao Phraya River, with temples, markets and street food at all hours.",
    bestTime: "Nov – Feb",
    recommendedStay: "3 – 5 Days",
    highlights: [
      { title: "Grand Palace", desc: "The former royal residence, and home of the Temple of the Emerald Buddha." },
      { title: "Yaowarat", desc: "Chinatown's main street, busiest with food stalls after dark." }
    ],
    aliases: ["bangkok", "thailand"]
  },

  // --- INDONESIA ---
  {
    id: "bali",
    name: "Bali",
    country: "Indonesia",
    countryCode: "ID",
    region: "Lesser Sunda",
    category: "Beach",
    categories: ["Beach", "Nature", "Culture"],
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=85",
    description: "An Indonesian island of Hindu temples, rice terraces and surf beaches. Ubud is inland; most beach towns are in the south.",
    bestTime: "Apr – Oct",
    recommendedStay: "5 – 8 Days",
    highlights: [
      { title: "Uluwatu Temple", desc: "A clifftop sea temple with kecak dance performances at sunset." },
      { title: "Tegallalang Rice Terraces", desc: "Stepped rice fields north of Ubud." }
    ],
    aliases: ["bali", "ubud", "indonesia"]
  },

  // --- AUSTRALIA ---
  {
    id: "sydney",
    name: "Sydney",
    country: "Australia",
    countryCode: "AU",
    region: "New South Wales",
    category: "Cities",
    categories: ["Cities", "Beach", "Culture", "Nature"],
    image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1200&q=85",
    description: "Australia's largest city, built around a harbor, with ocean beaches a bus or ferry ride away.",
    bestTime: "Sep – Nov & Feb – Apr",
    recommendedStay: "4 – 6 Days",
    highlights: [
      { title: "Sydney Opera House", desc: "The sail-roofed concert halls on Bennelong Point. Tours run daily." },
      { title: "Bondi to Coogee walk", desc: "A 6 km clifftop path past beaches and rock pools." }
    ],
    aliases: ["sydney", "australia"]
  },

  // --- SWITZERLAND ---
  {
    id: "swiss-alps",
    name: "Swiss Alps",
    country: "Switzerland",
    countryCode: "CH",
    region: "Bernese Oberland / Valais",
    category: "Mountains",
    categories: ["Mountains", "Nature", "Adventure"],
    image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=85",
    description: "High peaks, lakes and villages joined up by trains and cable cars. Good for walking in summer and skiing in winter.",
    bestTime: "Jun – Sep & Dec – Mar",
    recommendedStay: "5 – 7 Days",
    highlights: [
      { title: "Jungfraujoch", desc: "Europe's highest railway station, at 3,454 meters." },
      { title: "Zermatt", desc: "A car-free town below the Matterhorn." }
    ],
    aliases: ["swiss alps", "switzerland", "zermatt", "interlaken", "swiss"]
  },

  // --- GREECE ---
  {
    id: "santorini",
    name: "Santorini",
    country: "Greece",
    countryCode: "GR",
    region: "Cyclades",
    category: "Beach",
    categories: ["Beach", "Culture", "Nature"],
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=85",
    description: "A Greek island on the rim of a flooded volcano, with white villages along the cliffs and dark sand beaches below.",
    bestTime: "May – Oct",
    recommendedStay: "3 – 5 Days",
    highlights: [
      { title: "Oia", desc: "A village at the northern tip, known for its sunsets." },
      { title: "Akrotiri", desc: "A Bronze Age town buried by the volcano and now under cover." }
    ],
    aliases: ["santorini", "oia", "greece"]
  },
  {
    id: "marrakech",
    name: "Marrakech",
    country: "Morocco",
    countryCode: "MA",
    region: "North Africa",
    category: "Culture",
    categories: ["Culture", "History", "Food"],
    image: "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1200&q=85",
    description: "A Moroccan city with a walled old town of markets and courtyard houses, close to the Atlas Mountains.",
    bestTime: "Mar – May",
    recommendedStay: "4 – 5 Days",
    highlights: [
      { title: "Jemaa el-Fnaa", desc: "The main square, which fills with food stalls in the evening." },
      { title: "Jardin Majorelle", desc: "A garden and bright blue villa once owned by Yves Saint Laurent." },
      { title: "Bahia Palace", desc: "A 19th-century palace with carved ceilings and tiled courtyards." }
    ],
    aliases: ["marrakech", "marrakesh", "morocco"]
  },
  {
    id: "patagonia",
    name: "Patagonia",
    country: "Argentina",
    countryCode: "AR",
    region: "South America",
    category: "Nature",
    categories: ["Nature", "Adventure", "Wilderness"],
    description: "The far south of Argentina and Chile: granite peaks, glaciers, and wind all year round.",
    bestTime: "Nov – Mar",
    recommendedStay: "6 – 8 Days",
    highlights: [
      { title: "Mount Fitz Roy", desc: "A granite peak above the hiking town of El Chaltén." },
      { title: "Perito Moreno Glacier", desc: "A glacier near El Calafate, with walkways facing the ice." },
      { title: "Laguna de los Tres", desc: "A steep day hike to the lake below Fitz Roy." }
    ],
    aliases: ["patagonia", "argentina", "chile", "los glaciares"]
  },
  {
    id: "zanzibar",
    name: "Zanzibar",
    country: "Tanzania",
    countryCode: "TZ",
    region: "East Africa",
    category: "Beach",
    categories: ["Beach", "Culture", "History", "Nature"],
    image: "https://images.unsplash.com/photo-1575999502951-4ab25b5ca889?auto=format&fit=crop&w=1200&q=85",
    description: "Islands off Tanzania with a Swahili trading town, spice farms and beaches on the Indian Ocean.",
    bestTime: "Jun – Oct",
    recommendedStay: "5 – 7 Days",
    highlights: [
      { title: "Stone Town", desc: "The old quarter, with coral stone houses and carved wooden doors." },
      { title: "Nungwi", desc: "A beach village at the northern end of the main island." },
      { title: "Jozani Forest", desc: "A reserve where you can see red colobus monkeys." }
    ],
    aliases: ["zanzibar", "tanzania", "stone town", "nungwi"]
  },
  {
    id: "oaxaca",
    name: "Oaxaca",
    country: "Mexico",
    countryCode: "MX",
    region: "North America",
    category: "Culture",
    categories: ["Culture", "Food", "History"],
    image: "https://images.unsplash.com/photo-1512813195386-6cf811ad3542?auto=format&fit=crop&w=1200&q=85",
    description: "A city in southern Mexico known for its mole, mezcal, crafts and the Zapotec ruins in the hills around it.",
    bestTime: "Oct – Apr",
    recommendedStay: "4 – 6 Days",
    highlights: [
      { title: "Monte Albán", desc: "The ruins of a Zapotec city on a leveled hilltop." },
      { title: "Mercado 20 de Noviembre", desc: "A food market with a hall of charcoal meat grills." },
      { title: "Hierve el Agua", desc: "Mineral springs and rock formations that look like frozen waterfalls." }
    ],
    aliases: ["oaxaca", "mexico", "oaxaca city"]
  }
];

function findCountry(value) {
  const q = String(value || "").toLowerCase().trim();
  return (
    ALL_COUNTRIES.find((c) => [c.name, c.code, c.id].some((key) => key?.toLowerCase() === q)) ||
    ALL_COUNTRIES.find((c) => c.aliases?.includes(q)) ||
    null
  );
}

export function getDestinationsByCountry(country) {
  const name = findCountry(country)?.name || country;
  return ALL_DESTINATIONS.filter((dest) => dest.country === name);
}

const includesText = (values, query) =>
  values.some((value) => typeof value === "string" && value.toLowerCase().includes(query));

/** Searches destinations and countries by name, region, category or alias. */
export function searchGlobal(query) {
  const q = String(query || "").toLowerCase().trim();
  if (!q) return { matchedCountries: [], matchedDestinations: ALL_DESTINATIONS };

  const matchedCountries = ALL_COUNTRIES.filter(
    (c) => c.code?.toLowerCase() === q || includesText([c.name, c.region, c.subregion], q)
  );
  const countryNames = new Set(matchedCountries.map((c) => c.name));
  const matchedDestinations = ALL_DESTINATIONS.filter(
    (d) =>
      countryNames.has(d.country) ||
      includesText([d.name, d.region, ...(d.categories || []), ...(d.aliases || [])], q)
  );
  return { matchedCountries, matchedDestinations };
}

/** Finds a destination, or a country presented as one. Returns null when nothing matches. */
export function getDestinationById(id) {
  if (!id) return null;
  const q = String(id).toLowerCase().split(",")[0].trim();

  const exact = ALL_DESTINATIONS.find((d) => d.id === q || d.name.toLowerCase() === q);
  if (exact) return exact;

  const country = ALL_COUNTRIES.find((c) => [c.name, c.code, c.id].some((key) => key?.toLowerCase() === q));
  if (country) return countryAsDestination(country);

  const byAlias = ALL_DESTINATIONS.find((d) => d.aliases?.some((alias) => alias.toLowerCase() === q));
  if (byAlias) return byAlias;

  const aliasCountry = findCountry(q);
  return aliasCountry ? countryAsDestination(aliasCountry) : null;
}

function countryAsDestination(country) {
  return {
    id: country.id,
    name: country.name,
    country: country.name,
    countryCode: country.code,
    region: country.region,
    category: "Country",
    categories: [],
    description: country.description,
    bestTime: country.bestTime,
    capital: country.capital,
    currency: country.currency,
    language: country.language,
    isCountryView: true,
    highlights: []
  };
}
