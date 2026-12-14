// A sample day on a real map. River courses are from OpenStreetMap, positions from Wikidata and the
// notes from Wikipedia. x and y are longitude and latitude projected into MAP_SIZE.
export const MAP_SIZE = { width: 782, height: 1000 };

export const RIVERS = [
  { name: "Katsura River", path: "M-329 231L-311 240L-309 271L-296 284L-293 308L-288 321L-277 342L-272 347L-264 351L-215 356L-198 363L-186 382L-169 391L-142 393L-93 389L-83 390L-71 397L-60 409L-45 431L-43 442L-39 508L-33 518L-27 524L-13 531L2 532L21 528L47 518L67 517L80 520L103 540L110 560L109 590L113 613L127 635L149 696L190 735L198 753L204 770L201 787L201 826L208 847L229 883L256 904L269 923L275 940L300 989L310 1014L315 1034L314 1045L321 1066L321 1093L313 1122L271 1171L232 1227L226 1240L216 1246" },
  { name: "Kamo River", path: "M343 -223L337 -213L351 -187L352 -178L350 -176L347 -157L350 -143L359 -123L396 -65L412 -21L420 -7L435 11L454 28L466 43L525 149L565 227L570 251L569 276L572 456L569 480L556 509L540 560L538 614L545 658L540 685L542 711L540 722L490 798L451 850L396 904L364 922L357 928L353 936L351 954L339 992L338 1000L346 1019L348 1037L337 1099L332 1112L323 1125L314 1133L302 1136" },
  { name: "Takano River", path: "M927 -280L916 -278L907 -262L911 -253L916 -248L917 -231L927 -219L927 -215L909 -201L907 -185L897 -184L894 -182L893 -166L886 -163L866 -146L864 -120L861 -115L845 -103L841 -97L841 -91L848 -84L848 -77L842 -72L832 -70L819 -80L785 -68L747 -65L738 -58L731 -47L713 -37L710 -29L714 -17L715 6L704 38L647 93L623 127L605 160L591 200L576 232L570 251" }
];

export const STOPS = [
  {
    time: "8:00 AM",
    name: "Fushimi Inari Taisha",
    note: "Walk up through the Senbon Torii, a tunnel of about 800 vermilion gates. The shrine was founded in 711.",
    x: 579,
    y: 807,
    photo: {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg/960px-Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine%2C_Kyoto%2C_Japan.jpg",
      alt: "Vermilion torii gates lining a path, with a hanging lantern",
      author: "Basile Morin",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      pageUrl: "https://commons.wikimedia.org/wiki/File:Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg"
    }
  },
  {
    time: "12:30 PM",
    name: "Nishiki Market",
    note: "Lunch from the stalls in a market street downtown, one block north of Shijo Street.",
    x: 530,
    y: 463,
    photo: {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Tsukemono_shop_by_collinox_in_Nishiki_Ichiba%2C_Kyoto.jpg/960px-Tsukemono_shop_by_collinox_in_Nishiki_Ichiba%2C_Kyoto.jpg",
      alt: "Barrels of pickled vegetables at a market stall",
      author: "collinox",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      pageUrl: "https://commons.wikimedia.org/wiki/File:Tsukemono_shop_by_collinox_in_Nishiki_Ichiba,_Kyoto.jpg"
    }
  },
  {
    time: "3:00 PM",
    name: "Kinkaku-ji",
    note: "The top two floors are covered in gold leaf. The pavilion was rebuilt in 1955 after a fire.",
    x: 249,
    y: 150,
    photo: {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Water_reflection_of_Kinkaku-ji_Temple_with_a_tree_on_a_rock_in_the_pond%2C_Kyoto%2C_Japan.jpg/960px-Water_reflection_of_Kinkaku-ji_Temple_with_a_tree_on_a_rock_in_the_pond%2C_Kyoto%2C_Japan.jpg",
      alt: "The gold-leafed pavilion reflected in its pond",
      author: "Basile Morin",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      pageUrl: "https://commons.wikimedia.org/wiki/File:Water_reflection_of_Kinkaku-ji_Temple_with_a_tree_on_a_rock_in_the_pond,_Kyoto,_Japan.jpg"
    }
  },
  {
    time: "6:30 PM",
    name: "Gion",
    note: "An evening walk through the district that grew up in front of Yasaka Shrine.",
    x: 596,
    y: 475,
    photo: {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Night_in_Gion%2C_Kyoto_%28Hanamikoji_St.%29_20260922a.jpg/960px-Night_in_Gion%2C_Kyoto_%28Hanamikoji_St.%29_20260922a.jpg",
      alt: "People walking down a lantern-lit street of wooden houses",
      author: "掬茶",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      pageUrl: "https://commons.wikimedia.org/wiki/File:Night_in_Gion,_Kyoto_(Hanamikoji_St.)_20260922a.jpg"
    }
  }
];
