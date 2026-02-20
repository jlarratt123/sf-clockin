export interface ClockIn {
  id: string;
  userId: string;
  userName: string;
  barId: string;
  barName: string;
  dgenIds: string[];
  dgenNames: string[];
  drinks: number;
  caption: string;
  timestamp: number;
  tags: string[];
}

const now = Date.now();
const hour = 3600000;
const day = 86400000;

export const seedClockIns: ClockIn[] = [
  { id: "c1", userId: "u1", userName: "John", barId: "31", barName: "Shanghai Kelly's", dgenIds: ["u3", "u2"], dgenNames: ["Jack", "Ryan"], drinks: 3, caption: "Tuesday tradition", timestamp: now - 2 * hour, tags: ["sports", "dive", "late-night"] },
  { id: "c2", userId: "u4", userName: "Sofia", barId: "6", barName: "Smuggler's Cove", dgenIds: ["u6"], dgenNames: ["Priya"], drinks: 2, caption: "Tiki time 🌴", timestamp: now - 5 * hour, tags: ["tiki", "cocktail", "speakeasy"] },
  { id: "c3", userId: "u2", userName: "Ryan", barId: "1", barName: "Zeitgeist", dgenIds: ["u1", "u3", "u5"], dgenNames: ["John", "Jack", "Marcus"], drinks: 4, caption: "Pitchers in the garden", timestamp: now - 8 * hour, tags: ["dive", "beer-garden", "cash-only"] },
  { id: "c4", userId: "u7", userName: "Alex", barId: "2", barName: "Trick Dog", dgenIds: ["u8"], dgenNames: ["Nina"], drinks: 2, caption: "New menu dropped", timestamp: now - 12 * hour, tags: ["cocktail", "trendy"] },
  { id: "c5", userId: "u5", userName: "Marcus", barId: "5", barName: "Toronado", dgenIds: ["u9"], dgenNames: ["Trev"], drinks: 3, caption: "Pliny on tap!", timestamp: now - 1 * day, tags: ["beer", "dive", "craft-beer"] },
  { id: "c6", userId: "u3", userName: "Jack", barId: "8", barName: "Vesuvio Cafe", dgenIds: ["u1", "u2"], dgenNames: ["John", "Ryan"], drinks: 2, caption: "Kerouac vibes", timestamp: now - 1 * day - 3 * hour, tags: ["historic", "dive", "literary"] },
  { id: "c7", userId: "u9", userName: "Trev", barId: "13", barName: "Madrone Art Bar", dgenIds: ["u10", "u4"], dgenNames: ["Mel", "Sofia"], drinks: 4, caption: "Prince vs MJ night", timestamp: now - 1 * day - 6 * hour, tags: ["dance", "art", "dj"] },
  { id: "c8", userId: "u6", userName: "Priya", barId: "28", barName: "Rickhouse", dgenIds: ["u7"], dgenNames: ["Alex"], drinks: 2, caption: "Whiskey flight 🥃", timestamp: now - 1 * day - 9 * hour, tags: ["cocktail", "whiskey", "speakeasy"] },
  { id: "c9", userId: "u10", userName: "Mel", barId: "37", barName: "DNA Lounge", dgenIds: ["u4", "u12"], dgenNames: ["Sofia", "Kira"], drinks: 5, caption: "Death Guild Monday", timestamp: now - 2 * day, tags: ["club", "dance", "late-night"] },
  { id: "c10", userId: "u11", userName: "Diego", barId: "25", barName: "21st Amendment", dgenIds: ["u5", "u9"], dgenNames: ["Marcus", "Trev"], drinks: 3, caption: "Pre-game beers", timestamp: now - 2 * day - 2 * hour, tags: ["brewery", "sports", "craft-beer"] },
  { id: "c11", userId: "u1", userName: "John", barId: "7", barName: "Bourbon & Branch", dgenIds: ["u4"], dgenNames: ["Sofia"], drinks: 2, caption: "Password is...", timestamp: now - 2 * day - 5 * hour, tags: ["speakeasy", "cocktail"] },
  { id: "c12", userId: "u8", userName: "Nina", barId: "11", barName: "Li Po Cocktail Lounge", dgenIds: ["u12", "u7"], dgenNames: ["Kira", "Alex"], drinks: 3, caption: "Chinese mai tais hit different", timestamp: now - 2 * day - 8 * hour, tags: ["dive", "historic", "late-night"] },
  { id: "c13", userId: "u12", userName: "Kira", barId: "16", barName: "The Knockout", dgenIds: ["u10"], dgenNames: ["Mel"], drinks: 4, caption: "Bingo night chaos", timestamp: now - 3 * day, tags: ["dive", "dance", "punk"] },
  { id: "c14", userId: "u2", userName: "Ryan", barId: "30", barName: "The Buena Vista", dgenIds: ["u1", "u3"], dgenNames: ["John", "Jack"], drinks: 2, caption: "Irish coffees mandatory", timestamp: now - 3 * day - 4 * hour, tags: ["classic", "irish-coffee", "tourist"] },
  { id: "c15", userId: "u5", userName: "Marcus", barId: "24", barName: "Tempest", dgenIds: ["u11"], dgenNames: ["Diego"], drinks: 3, caption: "Cheap shots", timestamp: now - 3 * day - 7 * hour, tags: ["dive", "cheap", "sports"] },
  { id: "c16", userId: "u3", userName: "Jack", barId: "21", barName: "Dalva", dgenIds: ["u1", "u7"], dgenNames: ["John", "Alex"], drinks: 3, caption: "Back bar is secret weapon", timestamp: now - 4 * day, tags: ["cocktail", "speakeasy", "late-night"] },
  { id: "c17", userId: "u4", userName: "Sofia", barId: "34", barName: "Palm House", dgenIds: ["u6", "u8"], dgenNames: ["Priya", "Nina"], drinks: 2, caption: "Frozen drinks season", timestamp: now - 4 * day - 3 * hour, tags: ["tropical", "brunch", "trendy"] },
  { id: "c18", userId: "u9", userName: "Trev", barId: "14", barName: "The Page", dgenIds: ["u5"], dgenNames: ["Marcus"], drinks: 4, caption: "Best jukebox in SF", timestamp: now - 4 * day - 6 * hour, tags: ["dive", "chill", "cheap"] },
  { id: "c19", userId: "u7", userName: "Alex", barId: "27", barName: "Whitechapel", dgenIds: ["u6"], dgenNames: ["Priya"], drinks: 2, caption: "Gin palace vibes", timestamp: now - 5 * day, tags: ["cocktail", "gin", "upscale"] },
  { id: "c20", userId: "u11", userName: "Diego", barId: "4", barName: "El Rio", dgenIds: ["u12", "u10"], dgenNames: ["Kira", "Mel"], drinks: 3, caption: "Salsa Sunday", timestamp: now - 5 * day - 4 * hour, tags: ["dive", "dance", "lgbtq"] },
  { id: "c21", userId: "u1", userName: "John", barId: "20", barName: "The Monk's Kettle", dgenIds: ["u2"], dgenNames: ["Ryan"], drinks: 2, caption: "Belgian sours only", timestamp: now - 5 * day - 8 * hour, tags: ["beer", "gastropub", "craft-beer"] },
  { id: "c22", userId: "u6", userName: "Priya", barId: "40", barName: "The Interval at Long Now", dgenIds: ["u7", "u4"], dgenNames: ["Alex", "Sofia"], drinks: 2, caption: "10,000 year clock talk", timestamp: now - 6 * day, tags: ["cocktail", "unique", "upscale"] },
  { id: "c23", userId: "u10", userName: "Mel", barId: "15", barName: "Noc Noc", dgenIds: ["u9"], dgenNames: ["Trev"], drinks: 3, caption: "Weirdest bar in the city", timestamp: now - 6 * day - 5 * hour, tags: ["dive", "weird", "cash-only"] },
  { id: "c24", userId: "u8", userName: "Nina", barId: "33", barName: "The Snug", dgenIds: ["u6"], dgenNames: ["Priya"], drinks: 2, caption: "Wine night", timestamp: now - 6 * day - 8 * hour, tags: ["wine", "cozy", "neighborhood"] },
  { id: "c25", userId: "u12", userName: "Kira", barId: "36", barName: "Bender's Bar & Grill", dgenIds: ["u11", "u5"], dgenNames: ["Diego", "Marcus"], drinks: 4, caption: "Punk's not dead", timestamp: now - 7 * day, tags: ["dive", "punk", "cheap"] },
];
