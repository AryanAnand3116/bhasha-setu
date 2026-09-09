/**
 * Bhasha Setu — offline classroom lexicon.
 *
 * IMPORTANT (and worth saying out loud in the demo):
 * This is a *curated seed corpus* for primary-classroom vocabulary, not a
 * finished dictionary. Every entry carries a `verified` flag. Unverified rows
 * surface in the app with a "needs native-speaker review" badge and teachers
 * can correct them in-product (see the validation queue), which is how the
 * corpus is meant to grow. In production the same interface is served by the
 * Bhashini / IndicTrans2 adapter — see engine.ts `remoteTranslate`.
 */

export type VernCode = "sat" | "hoc" | "unr" | "kru" | "khr" | "nag";

export type Category =
  | "greeting" | "number" | "family" | "body" | "classroom"
  | "nature" | "animal" | "verb" | "adjective" | "food"
  | "time" | "question" | "pronoun" | "color" | "math" | "science";

export interface LexEntry {
  en: string;
  hi: string;
  cat: Category;
  /** Romanised / Devanagari forms per vernacular */
  t: Partial<Record<VernCode, string>>;
  /** Ol Chiki rendering for Santali where available */
  ol?: string;
  verified?: boolean;
}

export const LEXICON: LexEntry[] = [
  // greetings & courtesy
  { en: "hello", hi: "नमस्ते", cat: "greeting", t: { sat: "johar", hoc: "johar", unr: "johar", kru: "jai johar", khr: "जोहार", nag: "जोहार" }, ol: "ᱡᱚᱦᱟᱨ", verified: true },
  { en: "welcome", hi: "स्वागत", cat: "greeting", t: { sat: "johar", hoc: "johar", unr: "johar", khr: "सुआगत", nag: "सुआगत" } },
  { en: "thank you", hi: "धन्यवाद", cat: "greeting", t: { sat: "sarhaw", hoc: "sarhaw", unr: "sarhaw", khr: "धनबाद", nag: "धनबाद" } },
  { en: "yes", hi: "हाँ", cat: "greeting", t: { sat: "hã", hoc: "hõ", unr: "hõ", kru: "hã", khr: "हँ", nag: "हँ" }, verified: true },
  { en: "no", hi: "नहीं", cat: "greeting", t: { sat: "bang", hoc: "ka", unr: "ka", kru: "malā", khr: "नाय", nag: "नाय" }, verified: true },
  { en: "sorry", hi: "क्षमा करें", cat: "greeting", t: { khr: "माफ करा", nag: "माफ करा" } },

  // pronouns
  { en: "I", hi: "मैं", cat: "pronoun", t: { sat: "iny", hoc: "ainy", unr: "ainy", kru: "en", khr: "हम", nag: "हाम" }, ol: "ᱤᱧ", verified: true },
  { en: "you", hi: "तुम", cat: "pronoun", t: { sat: "am", hoc: "am", unr: "am", kru: "nin", khr: "तोंय", nag: "तोर" }, ol: "ᱟᱢ", verified: true },
  { en: "we", hi: "हम", cat: "pronoun", t: { sat: "abo", hoc: "abu", unr: "abu", kru: "nam", khr: "हमनी", nag: "हमनी" } },
  { en: "he", hi: "वह", cat: "pronoun", t: { sat: "uni", hoc: "ini", unr: "ini", khr: "ऊ", nag: "ऊ" } },
  { en: "this", hi: "यह", cat: "pronoun", t: { sat: "nui", hoc: "nia", unr: "nea", khr: "ई", nag: "ई" } },

  // question words
  { en: "what", hi: "क्या", cat: "question", t: { sat: "cet", hoc: "cikan", unr: "cikan", kru: "endr", khr: "का", nag: "का" }, verified: true },
  { en: "who", hi: "कौन", cat: "question", t: { sat: "okoe", hoc: "okoe", unr: "okoe", kru: "ner", khr: "के", nag: "के" } },
  { en: "where", hi: "कहाँ", cat: "question", t: { sat: "okare", hoc: "okare", unr: "okare", kru: "ekase", khr: "कहाँ", nag: "कहाँ" } },
  { en: "how many", hi: "कितने", cat: "question", t: { sat: "tinak", hoc: "tinak", unr: "tinak", khr: "केतना", nag: "केतना" } },
  { en: "why", hi: "क्यों", cat: "question", t: { sat: "cedak", hoc: "cikanate", unr: "cikanate", khr: "काहे", nag: "काहे" } },

  // numbers
  { en: "one", hi: "एक", cat: "number", t: { sat: "mit", hoc: "miad", unr: "miyad", kru: "ort", khr: "एक", nag: "एक" }, ol: "ᱢᱤᱫ", verified: true },
  { en: "two", hi: "दो", cat: "number", t: { sat: "bar", hoc: "bariya", unr: "baria", kru: "end", khr: "दू", nag: "दू" }, ol: "ᱵᱟᱨ", verified: true },
  { en: "three", hi: "तीन", cat: "number", t: { sat: "pe", hoc: "apiya", unr: "apia", kru: "mund", khr: "तीन", nag: "तीन" }, ol: "ᱯᱮ", verified: true },
  { en: "four", hi: "चार", cat: "number", t: { sat: "pon", hoc: "upuniya", unr: "upunia", kru: "nakh", khr: "चार", nag: "चार" }, verified: true },
  { en: "five", hi: "पाँच", cat: "number", t: { sat: "more", hoc: "moreya", unr: "morea", kru: "pance", khr: "पाँच", nag: "पाँच" }, verified: true },
  { en: "six", hi: "छह", cat: "number", t: { sat: "turui", hoc: "turui", unr: "turia", khr: "छो", nag: "छो" } },
  { en: "seven", hi: "सात", cat: "number", t: { sat: "eae", hoc: "eae", unr: "eae", khr: "सात", nag: "सात" } },
  { en: "eight", hi: "आठ", cat: "number", t: { sat: "iral", hoc: "iral", unr: "iralia", khr: "आठ", nag: "आठ" } },
  { en: "nine", hi: "नौ", cat: "number", t: { sat: "are", hoc: "are", unr: "area", khr: "नौ", nag: "नौ" } },
  { en: "ten", hi: "दस", cat: "number", t: { sat: "gel", hoc: "gelea", unr: "gelea", khr: "दस", nag: "दस" }, verified: true },

  // family
  { en: "mother", hi: "माँ", cat: "family", t: { sat: "ayo", hoc: "enga", unr: "enga", kru: "ayo", khr: "माय", nag: "माय" }, ol: "ᱟᱭᱳ", verified: true },
  { en: "father", hi: "पिता", cat: "family", t: { sat: "apa", hoc: "apu", unr: "apu", kru: "abba", khr: "बाप", nag: "बाप" }, verified: true },
  { en: "brother", hi: "भाई", cat: "family", t: { sat: "boeha", hoc: "boeha", unr: "boeha", khr: "भाय", nag: "भाय" } },
  { en: "sister", hi: "बहन", cat: "family", t: { sat: "misi", hoc: "misi", unr: "misi", khr: "बहिन", nag: "बहिन" } },
  { en: "child", hi: "बच्चा", cat: "family", t: { sat: "gidra", hoc: "hon", unr: "hon", khr: "छउवा", nag: "छउवा" }, verified: true },
  { en: "friend", hi: "दोस्त", cat: "family", t: { sat: "gate", hoc: "gati", unr: "gati", khr: "संगी", nag: "संगी" } },
  { en: "village", hi: "गाँव", cat: "family", t: { sat: "ato", hoc: "hatu", unr: "hatu", kru: "barhi", khr: "गाँव", nag: "गाँव" }, verified: true },

  // classroom
  { en: "school", hi: "विद्यालय", cat: "classroom", t: { sat: "askul", hoc: "askul", unr: "askul", kru: "askul", khr: "इसकूल", nag: "इसकूल" } },
  { en: "teacher", hi: "शिक्षक", cat: "classroom", t: { sat: "maset", hoc: "guru", unr: "guru", kru: "guru", khr: "गुरुजी", nag: "गुरुजी" } },
  { en: "student", hi: "छात्र", cat: "classroom", t: { sat: "cetenic", hoc: "itum hon", unr: "itu hon", khr: "छात्र", nag: "छात्र" } },
  { en: "book", hi: "किताब", cat: "classroom", t: { sat: "puthi", hoc: "puthi", unr: "puthi", kru: "puthi", khr: "किताब", nag: "किताब" }, ol: "ᱯᱩᱛᱷᱤ", verified: true },
  { en: "read", hi: "पढ़ना", cat: "verb", t: { sat: "parhaw", hoc: "parhao", unr: "parhao", khr: "पढ़", nag: "पढ़" } },
  { en: "write", hi: "लिखना", cat: "verb", t: { sat: "ol", hoc: "ol", unr: "ol", khr: "लिख", nag: "लिख" }, ol: "ᱳᱞ", verified: true },
  { en: "learn", hi: "सीखना", cat: "verb", t: { sat: "itun", hoc: "itu", unr: "itu", khr: "सीख", nag: "सीख" } },
  { en: "name", hi: "नाम", cat: "classroom", t: { sat: "nyutum", hoc: "nutum", unr: "nutum", kru: "nam", khr: "नाम", nag: "नाम" }, verified: true },
  { en: "class", hi: "कक्षा", cat: "classroom", t: { sat: "kaksa", hoc: "kaksa", unr: "kaksa", khr: "कच्छा", nag: "कच्छा" } },
  { en: "pen", hi: "कलम", cat: "classroom", t: { sat: "kalam", hoc: "kalam", unr: "kalam", khr: "कलम", nag: "कलम" } },
  { en: "question", hi: "प्रश्न", cat: "classroom", t: { sat: "kukli", hoc: "kuli", unr: "kuli", khr: "सवाल", nag: "सवाल" } },
  { en: "answer", hi: "उत्तर", cat: "classroom", t: { sat: "ruar", hoc: "kaji ruar", unr: "kaji ruar", khr: "जवाब", nag: "जवाब" } },
  { en: "story", hi: "कहानी", cat: "classroom", t: { sat: "kahni", hoc: "kahni", unr: "kahni", khr: "कहनी", nag: "कहनी" } },
  { en: "song", hi: "गीत", cat: "classroom", t: { sat: "sereny", hoc: "durang", unr: "durang", khr: "गीत", nag: "गीत" } },

  // body
  { en: "hand", hi: "हाथ", cat: "body", t: { sat: "ti", hoc: "ti", unr: "ti", kru: "khekhel", khr: "हाथ", nag: "हाथ" }, verified: true },
  { en: "eye", hi: "आँख", cat: "body", t: { sat: "met", hoc: "med", unr: "med", kru: "khan", khr: "आँख", nag: "आँख" }, verified: true },
  { en: "head", hi: "सिर", cat: "body", t: { sat: "bohok", hoc: "bo", unr: "bo", khr: "मूड़", nag: "मूड़" } },
  { en: "leg", hi: "पैर", cat: "body", t: { sat: "janga", hoc: "kata", unr: "kata", khr: "गोड़", nag: "गोड़" } },
  { en: "ear", hi: "कान", cat: "body", t: { sat: "lutur", hoc: "lutur", unr: "lutur", khr: "कान", nag: "कान" } },
  { en: "mouth", hi: "मुँह", cat: "body", t: { sat: "moca", hoc: "moca", unr: "moca", khr: "मुँह", nag: "मुँह" } },

  // nature
  { en: "water", hi: "पानी", cat: "nature", t: { sat: "dak", hoc: "da", unr: "da", kru: "ammu", khr: "पानी", nag: "पानी" }, ol: "ᱫᱟᱜ", verified: true },
  { en: "fire", hi: "आग", cat: "nature", t: { sat: "sengel", hoc: "sengel", unr: "sengel", kru: "cicc", khr: "आइग", nag: "आइग" }, verified: true },
  { en: "sun", hi: "सूरज", cat: "nature", t: { sat: "singi", hoc: "singi", unr: "singi", kru: "biri", khr: "सुरुज", nag: "सुरुज" }, ol: "ᱥᱤᱸᱜᱤ", verified: true },
  { en: "moon", hi: "चाँद", cat: "nature", t: { sat: "cando", hoc: "chandu", unr: "chandu", kru: "chando", khr: "चान", nag: "चान" }, verified: true },
  { en: "star", hi: "तारा", cat: "nature", t: { sat: "ipil", hoc: "ipil", unr: "ipil", khr: "तारा", nag: "तारा" }, verified: true },
  { en: "tree", hi: "पेड़", cat: "nature", t: { sat: "daru", hoc: "daru", unr: "daru", kru: "mann", khr: "गाछ", nag: "गाछ" }, ol: "ᱫᱟᱨᱩ", verified: true },
  { en: "forest", hi: "जंगल", cat: "nature", t: { sat: "bir", hoc: "bir", unr: "bir", khr: "जंगल", nag: "जंगल" }, verified: true },
  { en: "flower", hi: "फूल", cat: "nature", t: { sat: "baha", hoc: "baha", unr: "baha", khr: "फूल", nag: "फूल" }, ol: "ᱵᱟᱦᱟ", verified: true },
  { en: "leaf", hi: "पत्ता", cat: "nature", t: { sat: "sakam", hoc: "sakam", unr: "sakam", khr: "पात", nag: "पात" }, verified: true },
  { en: "stone", hi: "पत्थर", cat: "nature", t: { sat: "dhiri", hoc: "diri", unr: "diri", khr: "पाथर", nag: "पाथर" } },
  { en: "soil", hi: "मिट्टी", cat: "nature", t: { sat: "hasa", hoc: "hasa", unr: "hasa", khr: "माटी", nag: "माटी" }, verified: true },
  { en: "rain", hi: "बारिश", cat: "nature", t: { sat: "dak gama", hoc: "gama", unr: "gama", khr: "बरखा", nag: "बरखा" } },
  { en: "wind", hi: "हवा", cat: "nature", t: { sat: "hoe", hoc: "hoyo", unr: "hoyo", khr: "हवा", nag: "हवा" } },
  { en: "river", hi: "नदी", cat: "nature", t: { sat: "gada", hoc: "gada", unr: "gada", khr: "नदी", nag: "नदी" } },
  { en: "hill", hi: "पहाड़", cat: "nature", t: { sat: "buru", hoc: "buru", unr: "buru", khr: "पहाड़", nag: "पहाड़" }, verified: true },

  // animals
  { en: "dog", hi: "कुत्ता", cat: "animal", t: { sat: "seta", hoc: "seta", unr: "seta", kru: "alla", khr: "कुकुर", nag: "कुकुर" }, verified: true },
  { en: "cow", hi: "गाय", cat: "animal", t: { sat: "gai", hoc: "uri", unr: "uri", khr: "गाय", nag: "गाय" } },
  { en: "goat", hi: "बकरी", cat: "animal", t: { sat: "merom", hoc: "merom", unr: "merom", khr: "छगरी", nag: "छगरी" }, verified: true },
  { en: "bird", hi: "पक्षी", cat: "animal", t: { sat: "cere", hoc: "ore", unr: "ore", khr: "चिरई", nag: "चिरई" }, verified: true },
  { en: "fish", hi: "मछली", cat: "animal", t: { sat: "hako", hoc: "hai", unr: "hai", khr: "मछरी", nag: "मछरी" }, verified: true },
  { en: "elephant", hi: "हाथी", cat: "animal", t: { sat: "hati", hoc: "hati", unr: "hati", khr: "हाथी", nag: "हाथी" } },
  { en: "tiger", hi: "बाघ", cat: "animal", t: { sat: "tarup", hoc: "kula", unr: "kula", khr: "बाघ", nag: "बाघ" } },
  { en: "snake", hi: "साँप", cat: "animal", t: { sat: "bing", hoc: "bing", unr: "bing", khr: "साँप", nag: "साँप" }, verified: true },

  // food
  { en: "rice", hi: "चावल", cat: "food", t: { sat: "caole", hoc: "caole", unr: "caole", khr: "चाउर", nag: "चाउर" } },
  { en: "food", hi: "खाना", cat: "food", t: { sat: "jomak", hoc: "jomjom", unr: "jomjom", khr: "खाना", nag: "खाना" } },
  { en: "milk", hi: "दूध", cat: "food", t: { sat: "toa", hoc: "toa", unr: "toa", khr: "दूध", nag: "दूध" } },
  { en: "fruit", hi: "फल", cat: "food", t: { sat: "jo", hoc: "jo", unr: "jo", khr: "फल", nag: "फल" } },
  { en: "salt", hi: "नमक", cat: "food", t: { sat: "bulung", hoc: "bulung", unr: "bulung", khr: "नून", nag: "नून" } },

  // verbs
  { en: "come", hi: "आना", cat: "verb", t: { sat: "hec", hoc: "hiju", unr: "hiju", kru: "barna", khr: "आव", nag: "आव" }, verified: true },
  { en: "go", hi: "जाना", cat: "verb", t: { sat: "calak", hoc: "seno", unr: "seno", kru: "kalna", khr: "जा", nag: "जा" }, verified: true },
  { en: "eat", hi: "खाना", cat: "verb", t: { sat: "jom", hoc: "jom", unr: "jom", kru: "onna", khr: "खा", nag: "खा" }, ol: "ᱡᱚᱢ", verified: true },
  { en: "drink", hi: "पीना", cat: "verb", t: { sat: "nyu", hoc: "nu", unr: "nu", kru: "una", khr: "पी", nag: "पी" }, verified: true },
  { en: "see", hi: "देखना", cat: "verb", t: { sat: "nyel", hoc: "nel", unr: "nel", khr: "देख", nag: "देख" }, verified: true },
  { en: "hear", hi: "सुनना", cat: "verb", t: { sat: "anyjom", hoc: "ayum", unr: "ayum", khr: "सुन", nag: "सुन" } },
  { en: "speak", hi: "बोलना", cat: "verb", t: { sat: "ror", hoc: "kaji", unr: "kaji", khr: "बोल", nag: "बोल" }, verified: true },
  { en: "sit", hi: "बैठना", cat: "verb", t: { sat: "durup", hoc: "dub", unr: "dub", khr: "बैठ", nag: "बैठ" } },
  { en: "stand", hi: "खड़ा होना", cat: "verb", t: { sat: "tingu", hoc: "tingu", unr: "tingu", khr: "ठाढ़ हो", nag: "ठाढ़ हो" } },
  { en: "run", hi: "दौड़ना", cat: "verb", t: { sat: "nyir", hoc: "nir", unr: "nir", khr: "दउड़", nag: "दउड़" } },
  { en: "play", hi: "खेलना", cat: "verb", t: { sat: "enec", hoc: "eluang", unr: "eluang", khr: "खेल", nag: "खेल" } },
  { en: "sleep", hi: "सोना", cat: "verb", t: { sat: "giti", hoc: "giti", unr: "giti", khr: "सूत", nag: "सूत" } },
  { en: "give", hi: "देना", cat: "verb", t: { sat: "em", hoc: "em", unr: "em", khr: "दे", nag: "दे" }, verified: true },
  { en: "count", hi: "गिनना", cat: "math", t: { sat: "lekha", hoc: "lekha", unr: "lekha", khr: "गिन", nag: "गिन" } },
  { en: "understand", hi: "समझना", cat: "verb", t: { sat: "bujhaw", hoc: "atkar", unr: "atkar", khr: "बुझ", nag: "बुझ" } },

  // adjectives & colours
  { en: "big", hi: "बड़ा", cat: "adjective", t: { sat: "marang", hoc: "marang", unr: "marang", khr: "बड़", nag: "बड़" }, verified: true },
  { en: "small", hi: "छोटा", cat: "adjective", t: { sat: "hudiny", hoc: "huring", unr: "huring", khr: "छोट", nag: "छोट" }, verified: true },
  { en: "good", hi: "अच्छा", cat: "adjective", t: { sat: "bes", hoc: "bugin", unr: "bugin", khr: "नीक", nag: "नीक" }, verified: true },
  { en: "bad", hi: "बुरा", cat: "adjective", t: { sat: "banbes", hoc: "etka", unr: "etka", khr: "खराब", nag: "खराब" } },
  { en: "new", hi: "नया", cat: "adjective", t: { sat: "nawa", hoc: "nawa", unr: "nawa", khr: "नया", nag: "नया" } },
  { en: "hot", hi: "गरम", cat: "adjective", t: { sat: "rapa", hoc: "lolo", unr: "lolo", khr: "गरम", nag: "गरम" } },
  { en: "cold", hi: "ठंडा", cat: "adjective", t: { sat: "rabang", hoc: "rabang", unr: "rabang", khr: "ठंढा", nag: "ठंढा" } },
  { en: "red", hi: "लाल", cat: "color", t: { sat: "arak", hoc: "arag", unr: "arag", khr: "लाल", nag: "लाल" }, verified: true },
  { en: "white", hi: "सफ़ेद", cat: "color", t: { sat: "pund", hoc: "pundi", unr: "pundi", khr: "उजर", nag: "उजर" }, verified: true },
  { en: "black", hi: "काला", cat: "color", t: { sat: "hende", hoc: "hende", unr: "hende", khr: "करिया", nag: "करिया" }, verified: true },
  { en: "green", hi: "हरा", cat: "color", t: { sat: "hariar", hoc: "hariar", unr: "hariar", khr: "हरियर", nag: "हरियर" } },
  { en: "yellow", hi: "पीला", cat: "color", t: { sat: "sasang", hoc: "sasang", unr: "sasang", khr: "पीयर", nag: "पीयर" } },

  // time
  { en: "day", hi: "दिन", cat: "time", t: { sat: "maha", hoc: "maha", unr: "maha", khr: "दिन", nag: "दिन" } },
  { en: "night", hi: "रात", cat: "time", t: { sat: "nyida", hoc: "nida", unr: "nida", khr: "रात", nag: "रात" }, verified: true },
  { en: "today", hi: "आज", cat: "time", t: { sat: "tehen", hoc: "tising", unr: "tising", khr: "आइज", nag: "आइज" } },
  { en: "tomorrow", hi: "कल", cat: "time", t: { sat: "gapa", hoc: "gapa", unr: "gapa", khr: "काल", nag: "काल" } },
  { en: "year", hi: "साल", cat: "time", t: { sat: "serma", hoc: "serma", unr: "serma", khr: "साल", nag: "साल" } },

  // maths & science (grade 1-5 curriculum)
  { en: "add", hi: "जोड़", cat: "math", t: { sat: "jorao", hoc: "jorao", unr: "jorao", khr: "जोड़", nag: "जोड़" } },
  { en: "subtract", hi: "घटाव", cat: "math", t: { sat: "ghatao", hoc: "ghatao", unr: "ghatao", khr: "घटाव", nag: "घटाव" } },
  { en: "shape", hi: "आकार", cat: "math", t: { sat: "rup", hoc: "rup", unr: "rup", khr: "रूप", nag: "रूप" } },
  { en: "circle", hi: "वृत्त", cat: "math", t: { sat: "gol", hoc: "gol", unr: "gol", khr: "गोल", nag: "गोल" } },
  { en: "plant", hi: "पौधा", cat: "science", t: { sat: "janum daru", hoc: "daru", unr: "daru", khr: "गाछ", nag: "गाछ" } },
  { en: "seed", hi: "बीज", cat: "science", t: { sat: "jhang", hoc: "jang", unr: "jang", khr: "बीया", nag: "बीया" } },
  { en: "root", hi: "जड़", cat: "science", t: { sat: "rehed", hoc: "rehed", unr: "rehed", khr: "जड़", nag: "जड़" } },
  { en: "air", hi: "हवा", cat: "science", t: { sat: "hoe", hoc: "hoyo", unr: "hoyo", khr: "हवा", nag: "हवा" } },
  { en: "body", hi: "शरीर", cat: "science", t: { sat: "hormo", hoc: "hormo", unr: "hormo", khr: "देह", nag: "देह" }, verified: true },
  { en: "health", hi: "स्वास्थ्य", cat: "science", t: { sat: "bes hormo", hoc: "bugin hormo", unr: "bugin hormo", khr: "सेहत", nag: "सेहत" } },
];

/** Whole-sentence classroom phrases - matched before word-by-word. */
export const PHRASES: LexEntry[] = [
  { en: "what is your name", hi: "तुम्हारा नाम क्या है", cat: "question",
    t: { sat: "am nyutum cet kana", hoc: "ama nutum cikan", unr: "ama nutum cikana", kru: "nin nam endr", khr: "तोंहर नाम का हे", nag: "तोर नाम का हे" }, verified: true },
  { en: "my name is", hi: "मेरा नाम है", cat: "classroom",
    t: { sat: "iny nyutum kana", hoc: "ainya nutum", unr: "ainya nutum", khr: "हमर नाम हे", nag: "हामर नाम हे" }, verified: true },
  { en: "how are you", hi: "तुम कैसे हो", cat: "greeting",
    t: { sat: "am cet leka menama", hoc: "am cilka menaam", unr: "am cilka menaam", khr: "तोंय कइसन हो", nag: "तोर कइसन हे" } },
  { en: "sit down", hi: "बैठ जाओ", cat: "classroom",
    t: { sat: "durup me", hoc: "dub me", unr: "dub me", khr: "बैठ जा", nag: "बैठ जा" }, verified: true },
  { en: "open your book", hi: "अपनी किताब खोलो", cat: "classroom",
    t: { sat: "amak puthi jharao me", hoc: "ama puthi nija me", unr: "ama puthi nija me", khr: "अपन किताब खोल", nag: "अपन किताब खोल" } },
  { en: "listen carefully", hi: "ध्यान से सुनो", cat: "classroom",
    t: { sat: "bes lekate anyjom me", hoc: "bugin lekate ayum me", unr: "bugin lekate ayum me", khr: "धियान से सुन", nag: "धियान से सुन" } },
  { en: "very good", hi: "बहुत अच्छा", cat: "classroom",
    t: { sat: "pura bes", hoc: "pura bugin", unr: "pura bugin", khr: "बहुत नीक", nag: "बहुत नीक" }, verified: true },
  { en: "do you understand", hi: "क्या तुम समझ गए", cat: "question",
    t: { sat: "am bujhaw kedam se", hoc: "am atkar keda", unr: "am atkar keda", khr: "तोंय बुझलें का", nag: "तोर बुझले का" } },
  { en: "write in your notebook", hi: "अपनी कॉपी में लिखो", cat: "classroom",
    t: { sat: "amak kapi re ol me", hoc: "ama kapi re ol me", unr: "ama kapi re ol me", khr: "अपन कापी में लिख", nag: "अपन कापी में लिख" } },
  { en: "raise your hand", hi: "हाथ उठाओ", cat: "classroom",
    t: { sat: "ti ratan me", hoc: "ti rakab me", unr: "ti rakab me", khr: "हाथ उठा", nag: "हाथ उठा" } },
  { en: "come to school", hi: "स्कूल आओ", cat: "classroom",
    t: { sat: "askul hec me", hoc: "askul hiju me", unr: "askul hiju me", khr: "इसकूल आव", nag: "इसकूल आव" } },
  { en: "drink water", hi: "पानी पियो", cat: "classroom",
    t: { sat: "dak nyu me", hoc: "da nu me", unr: "da nu me", kru: "ammu una", khr: "पानी पी", nag: "पानी पी" }, verified: true },
];

export const ALL_ENTRIES: LexEntry[] = [...PHRASES, ...LEXICON];
