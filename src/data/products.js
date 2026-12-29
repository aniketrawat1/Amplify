// IDs 1–3 belonged to discontinued electronics. Never reuse them for records.
const records = [
  {
    id: 101,
    title: "Amber Hours",
    artist: "The Arden Trio",
    genre: "Soul",
    price: 1999,
    finish: "Black vinyl",
    colour: "#181717",
    year: 2026,
    format: "12″ LP",
    rpm: "33⅓",
    description:
      "Loose guitar chords, a round bass line and an unhurried backbeat. A warm set for the last stretch of daylight.",
    preview: "/audio/amber-hours.mp3",
    tint: "#f4bc72",
    seconds: 14,
  },
  {
    id: 102,
    title: "Blue Room",
    preview: "/audio/blue-room.mp3",
    tint: "#83b7ff",
    seconds: 13,
    artist: "Eli Mercer Quartet",
    genre: "Jazz",
    price: 2499,
    finish: "Cobalt blue",
    colour: "#173778",
    year: 2024,
    format: "12″ LP",
    rpm: "33⅓",
    description:
      "Tenor saxophone takes the lead in a small room. The quartet leaves space for the brushwork and upright bass to come through.",
  },
  {
    id: 103,
    title: "Soft Static",
    preview: "/audio/soft-static.mp3",
    tint: "#ff9287",
    seconds: 11,
    artist: "Phase Garden",
    genre: "Electronic",
    price: 1499,
    finish: "Black vinyl",
    colour: "#191719",
    year: 2025,
    format: "12″ EP",
    rpm: "45",
    description:
      "A short set of rippling synth lines and clipped drum patterns. Flip the record for a slower, dub-influenced second side.",
  },
  {
    id: 104,
    title: "Wildflower",
    artist: "Mae & The Pines",
    genre: "Indie",
    price: 1799,
    finish: "Honey gold",
    colour: "#b76914",
    year: 2023,
    format: "12″ LP",
    rpm: "33⅓",
    description:
      "Fingerpicked acoustic guitar and close harmonies open into a full band on the second side of this folk record.",
  },
  {
    id: 105,
    title: "Night Drive",
    artist: "Signal Avenue",
    genre: "Electronic",
    price: 2999,
    finish: "Black vinyl",
    colour: "#17171b",
    year: 2026,
    format: "12″ double LP",
    rpm: "33⅓",
    description:
      "Four sides of pulsing bass, tape echoes and arpeggiated synths, arranged like a drive through a city after midnight.",
  },
  {
    id: 106,
    title: "Still Water",
    artist: "Ira Vale",
    genre: "Jazz",
    price: 2199,
    finish: "Sea green",
    colour: "#116360",
    year: 2025,
    format: "12″ LP",
    rpm: "33⅓",
    description:
      "A quiet piano trio recording. Slow melodies drift over soft brush strokes and the occasional swell of bowed bass.",
  },
  {
    id: 107,
    title: "Side Street",
    artist: "Brick Lane Sessions",
    genre: "Hip-hop",
    price: 1299,
    finish: "Black vinyl",
    colour: "#161616",
    year: 2024,
    format: "7″ single",
    rpm: "45",
    description:
      "A dusty breakbeat and upright bass lead the A-side. Turn it over for a stripped instrumental cut.",
  },
  {
    id: 108,
    title: "Velvet Sun",
    artist: "Nila West",
    genre: "Soul",
    price: 2299,
    finish: "Burgundy",
    colour: "#7b1e36",
    year: 2025,
    format: "12″ LP",
    rpm: "33⅓",
    description:
      "A collection of soul ballads built around electric piano, close vocal harmonies and a small brass section.",
  },
  {
    id: 109,
    title: "Northbound",
    artist: "Hollow Pass",
    genre: "Indie",
    price: 1899,
    finish: "Black vinyl",
    colour: "#181918",
    year: 2026,
    format: "12″ LP",
    rpm: "33⅓",
    description:
      "Bright electric guitars open into wide, layered choruses. The closing track brings the band down to a single acoustic guitar.",
  },
];

const products = records.map((record) => {
  const slug = record.title.toLowerCase().replaceAll(" ", "-");
  return { ...record, slug, image: "/images/" + slug + ".webp" };
});

export function linkedRecord(search) {
  const slug = new URLSearchParams(search).get("record");
  return products.find((product) => product.slug === slug);
}

export default products;
export const genres = ["All", ...new Set(products.map((p) => p.genre))];
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
export const money = (value) => rupees.format(value);

export function selectRecords({
  genre = "All",
  query = "",
  sort = "featured",
  saved = [],
  cart = [],
  savedOnly = false,
}) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  const matches = products.filter((record) => {
    if (savedOnly && !saved.includes(record.id)) return false;
    if (genre !== "All" && genre !== record.genre) return false;
    const fields = [
      record.title,
      record.artist,
      record.genre,
      record.format,
      record.finish,
      record.year,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((term) => fields.includes(term));
  });
  if (sort === "low") matches.sort((a, b) => a.price - b.price);
  if (sort === "high") matches.sort((a, b) => b.price - a.price);
  if (sort === "new") matches.sort((a, b) => b.year - a.year);
  if (sort === "personal") {
    const picks = new Set([...saved, ...cart.map((row) => row.id)]);
    const likedGenres = products
      .filter((p) => picks.has(p.id))
      .map((p) => p.genre);
    const score = (p) =>
      picks.has(p.id) ? -1 : likedGenres.filter((g) => g === p.genre).length;
    matches.sort((a, b) => score(b) - score(a));
  }
  return matches;
}
