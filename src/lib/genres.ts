export const GENRES = [
  {
    key: "portrait",
    label: "Portrait",
    blurb: "Intimate character studies and polished editorial portraits.",
    accent: "from-[#8f5b31] to-[#d9b27f]"
  },
  {
    key: "wedding",
    label: "Wedding",
    blurb: "Formal ceremonies, candid vows, and luminous reception stories.",
    accent: "from-[#6e7b4b] to-[#d7c98f]"
  },
  {
    key: "nature",
    label: "Nature",
    blurb: "Wild light, texture, weather, and stillness in motion.",
    accent: "from-[#355f48] to-[#a7d3bf]"
  },
  {
    key: "fashion",
    label: "Fashion",
    blurb: "Sharp silhouettes, editorial color, and runway energy.",
    accent: "from-[#5d3a6b] to-[#e2b0cf]"
  },
  {
    key: "street",
    label: "Street",
    blurb: "Pulse, geometry, and spontaneous human narrative.",
    accent: "from-[#4f5566] to-[#c8d0df]"
  },
  {
    key: "architecture",
    label: "Architecture",
    blurb: "Structure, symmetry, shadows, and intentional form.",
    accent: "from-[#3f4a58] to-[#bac4cf]"
  },
  {
    key: "events",
    label: "Events",
    blurb: "High-energy moments and timeline-driven coverage.",
    accent: "from-[#754c24] to-[#d7b570]"
  },
  {
    key: "landscapes",
    label: "Landscapes",
    blurb: "Expansive horizons, atmosphere, and cinematic scale.",
    accent: "from-[#274a60] to-[#95b9d4]"
  }
] as const;

export type GenreKey = (typeof GENRES)[number]["key"];

export function isGenreKey(value: string): value is GenreKey {
  return GENRES.some((genre) => genre.key === value);
}
