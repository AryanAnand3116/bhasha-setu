export type LangCode =
  | "en" | "hi" | "sat" | "hoc" | "unr" | "kru" | "khr" | "nag" | "bn" | "or";

export interface Language {
  code: LangCode;
  name: string;          // English name
  native: string;        // Endonym
  script: string;
  family: string;
  speakersJharkhand: string;
  /** Tribal / regional mother tongues that the NEP mandate targets */
  vernacular: boolean;
  color: string;
  /** BCP-47 tag used for browser speech synthesis fallback */
  speechTag: string;
}

export const LANGUAGES: Language[] = [
  { code: "hi",  name: "Hindi",    native: "हिन्दी",     script: "Devanagari", family: "Indo-Aryan",  speakersJharkhand: "1.3 Cr", vernacular: false, color: "#2563eb", speechTag: "hi-IN" },
  { code: "en",  name: "English",  native: "English",   script: "Latin",      family: "Indo-European", speakersJharkhand: "—",   vernacular: false, color: "#475569", speechTag: "en-IN" },
  { code: "sat", name: "Santali",  native: "ᱥᱟᱱᱛᱟᱲᱤ",   script: "Ol Chiki",   family: "Munda",       speakersJharkhand: "27.5 L", vernacular: true,  color: "#dc2626", speechTag: "hi-IN" },
  { code: "hoc", name: "Ho",       native: "𑢹𑣉𑣉",       script: "Warang Citi", family: "Munda",      speakersJharkhand: "10.4 L", vernacular: true,  color: "#ea580c", speechTag: "hi-IN" },
  { code: "unr", name: "Mundari",  native: "मुंडारी",     script: "Devanagari", family: "Munda",       speakersJharkhand: "8.6 L",  vernacular: true,  color: "#d97706", speechTag: "hi-IN" },
  { code: "kru", name: "Kurukh",   native: "कुड़ुख़",      script: "Devanagari", family: "Dravidian",   speakersJharkhand: "9.8 L",  vernacular: true,  color: "#16a34a", speechTag: "hi-IN" },
  { code: "khr", name: "Khortha",  native: "खोरठा",      script: "Devanagari", family: "Indo-Aryan",  speakersJharkhand: "80 L",   vernacular: true,  color: "#0d9488", speechTag: "hi-IN" },
  { code: "nag", name: "Nagpuri",  native: "नागपुरी",     script: "Devanagari", family: "Indo-Aryan",  speakersJharkhand: "50 L",   vernacular: true,  color: "#7c3aed", speechTag: "hi-IN" },
  { code: "bn",  name: "Bengali",  native: "বাংলা",       script: "Bengali",    family: "Indo-Aryan",  speakersJharkhand: "32 L",   vernacular: true,  color: "#be185d", speechTag: "bn-IN" },
  { code: "or",  name: "Odia",     native: "ଓଡ଼ିଆ",       script: "Odia",       family: "Indo-Aryan",  speakersJharkhand: "10 L",   vernacular: true,  color: "#0891b2", speechTag: "or-IN" },
];

export const LANG_MAP: Record<string, Language> = Object.fromEntries(
  LANGUAGES.map((l) => [l.code, l])
) as Record<string, Language>;

export const VERNACULARS = LANGUAGES.filter((l) => l.vernacular);

export function langName(code: string) {
  return LANG_MAP[code]?.name ?? code;
}
export function langNative(code: string) {
  return LANG_MAP[code]?.native ?? code;
}
export function langColor(code: string) {
  return LANG_MAP[code]?.color ?? "#64748b";
}
