import type { Lesson } from "@/lib/types";

/**
 * Mother-tongue-first lesson pack, grades 1-5, mapped to NIPUN Bharat
 * foundational-literacy / numeracy competencies. Each paragraph is stored as a
 * pair: the mother-tongue text the child reads first, and the Hindi bridge the
 * same idea is later carried into (NEP 2020's L1 -> L2 transition).
 */
export const LESSONS: Lesson[] = [
  {
    id: "ls-jal-jangal",
    title: "Water, Forest, Land",
    title_hi: "जल, जंगल, ज़मीन",
    grade: 3,
    subject: "EVS",
    language: "sat",
    duration_min: 20,
    emoji: "🌳",
    competency: "EVS-3.2 — Identifies local natural resources and their uses",
    summary: "Children name the water bodies, trees and soil around their own village before meeting the Hindi terms.",
    body: [
      {
        vern: "Abo ato re dak, bir ar hasa menaka. Nui pe hatinge abo jiwi reak mul kana.",
        hi: "हमारे गाँव में पानी, जंगल और मिट्टी है। ये तीनों हमारे जीवन का आधार हैं।",
      },
      {
        vern: "Bir re daru, baha ar sakam menaka. Daru abo tala hoe emakoa.",
        hi: "जंगल में पेड़, फूल और पत्ते होते हैं। पेड़ हमें हवा देते हैं।",
      },
      {
        vern: "Hasa re abo caole ar jo janumakoa. Dak bagi te janum ban janumoka.",
        hi: "मिट्टी में हम चावल और फल उगाते हैं। पानी के बिना पौधे नहीं उगते।",
      },
    ],
    vocab: [
      { en: "water", hi: "पानी", vern: "dak", emoji: "💧" },
      { en: "forest", hi: "जंगल", vern: "bir", emoji: "🌲" },
      { en: "soil", hi: "मिट्टी", vern: "hasa", emoji: "🟤" },
      { en: "tree", hi: "पेड़", vern: "daru", emoji: "🌳" },
      { en: "flower", hi: "फूल", vern: "baha", emoji: "🌸" },
    ],
    quiz: [
      { q: "Which one do plants need to grow?", q_hi: "पौधों को उगने के लिए क्या चाहिए?", options: ["dak (पानी)", "sengel (आग)", "dhiri (पत्थर)"], answer: 0 },
      { q: "What do we find in the bir?", q_hi: "जंगल में क्या मिलता है?", options: ["daru (पेड़)", "askul (स्कूल)", "puthi (किताब)"], answer: 0 },
      { q: "Where do we grow rice?", q_hi: "हम चावल कहाँ उगाते हैं?", options: ["hasa (मिट्टी)", "buru (पहाड़)", "hoe (हवा)"], answer: 0 },
    ],
  },
  {
    id: "ls-ginti-1-10",
    title: "Counting 1 to 10",
    title_hi: "गिनती एक से दस",
    grade: 1,
    subject: "Maths",
    language: "sat",
    duration_min: 15,
    emoji: "🔢",
    competency: "Numeracy-1.1 — Counts objects up to 10 and recognises numerals",
    summary: "Number names in the child's own tongue, matched one-to-one with objects, then to the Hindi numerals.",
    body: [
      {
        vern: "Mit, bar, pe, pon, more. Nui do mit khon more habic lekha kana.",
        hi: "एक, दो, तीन, चार, पाँच। यह एक से पाँच तक की गिनती है।",
      },
      {
        vern: "Turui, eae, iral, are, gel. Ti reak katub gel gotang menaka.",
        hi: "छह, सात, आठ, नौ, दस। हमारी उँगलियाँ दस होती हैं।",
      },
      {
        vern: "Amak ti re tinak katub menaka? Lekha me ar ror me.",
        hi: "तुम्हारे हाथ में कितनी उँगलियाँ हैं? गिनो और बोलो।",
      },
    ],
    vocab: [
      { en: "one", hi: "एक", vern: "mit", emoji: "1️⃣" },
      { en: "two", hi: "दो", vern: "bar", emoji: "2️⃣" },
      { en: "three", hi: "तीन", vern: "pe", emoji: "3️⃣" },
      { en: "five", hi: "पाँच", vern: "more", emoji: "5️⃣" },
      { en: "ten", hi: "दस", vern: "gel", emoji: "🔟" },
    ],
    quiz: [
      { q: "How many fingers on two hands?", q_hi: "दो हाथों में कितनी उँगलियाँ?", options: ["gel (दस)", "more (पाँच)", "pe (तीन)"], answer: 0 },
      { q: "Which comes after 'pe'?", q_hi: "'तीन' के बाद क्या आता है?", options: ["pon (चार)", "bar (दो)", "gel (दस)"], answer: 0 },
      { q: "'bar' means", q_hi: "'बार' का अर्थ है", options: ["two / दो", "four / चार", "nine / नौ"], answer: 0 },
    ],
  },
  {
    id: "ls-mera-parivar",
    title: "My Family",
    title_hi: "मेरा परिवार",
    grade: 1,
    subject: "Language",
    language: "unr",
    duration_min: 18,
    emoji: "👨‍👩‍👧",
    competency: "Literacy-1.3 — Uses familiar words to talk about self and family",
    summary: "The first words every child already owns — mother, father, sister — become their first written words.",
    body: [
      {
        vern: "Ainya oraa re enga, apu, boeha ar misi menakoa. Nea ainya parivar.",
        hi: "मेरे घर में माँ, पिता, भाई और बहन हैं। यह मेरा परिवार है।",
      },
      {
        vern: "Enga jomjom baiyoa. Apu piri re kami ea.",
        hi: "माँ खाना बनाती हैं। पिता खेत में काम करते हैं।",
      },
      {
        vern: "Abu sanam mid oraa re tainaa. Nea buginaa.",
        hi: "हम सब एक घर में रहते हैं। यह अच्छा लगता है।",
      },
    ],
    vocab: [
      { en: "mother", hi: "माँ", vern: "enga", emoji: "👩" },
      { en: "father", hi: "पिता", vern: "apu", emoji: "👨" },
      { en: "brother", hi: "भाई", vern: "boeha", emoji: "👦" },
      { en: "sister", hi: "बहन", vern: "misi", emoji: "👧" },
      { en: "child", hi: "बच्चा", vern: "hon", emoji: "🧒" },
    ],
    quiz: [
      { q: "Who cooks the food in the lesson?", q_hi: "पाठ में खाना कौन बनाता है?", options: ["enga (माँ)", "apu (पिता)", "misi (बहन)"], answer: 0 },
      { q: "'boeha' means", q_hi: "'बोएहा' का अर्थ है", options: ["brother / भाई", "sister / बहन", "friend / दोस्त"], answer: 0 },
      { q: "Where does the family live?", q_hi: "परिवार कहाँ रहता है?", options: ["one house / एक घर", "school / स्कूल", "forest / जंगल"], answer: 0 },
    ],
  },
  {
    id: "ls-baha-parab",
    title: "The Baha Festival",
    title_hi: "बाहा परब",
    grade: 4,
    subject: "Language",
    language: "sat",
    duration_min: 25,
    emoji: "🌺",
    competency: "Literacy-4.2 — Reads a short cultural text and retells it",
    summary: "A reading passage drawn from the child's own calendar, not a borrowed one.",
    body: [
      {
        vern: "Baha parab do sal reak marang parab kana. Sarjom baha jotoge baha oka.",
        hi: "बाहा साल का बड़ा त्योहार है। साल के पेड़ पर फूल खिलते हैं।",
      },
      {
        vern: "Hor ko sereny ko ar enec ko. Gidra ko baha ko idi ea.",
        hi: "लोग गीत गाते हैं और नाचते हैं। बच्चे फूल ले जाते हैं।",
      },
      {
        vern: "Nui parab te abo bir ar hasa reak sarhaw abo emaka.",
        hi: "इस त्योहार से हम जंगल और धरती को धन्यवाद देते हैं।",
      },
    ],
    vocab: [
      { en: "festival", hi: "त्योहार", vern: "parab", emoji: "🎉" },
      { en: "flower", hi: "फूल", vern: "baha", emoji: "🌺" },
      { en: "song", hi: "गीत", vern: "sereny", emoji: "🎵" },
      { en: "forest", hi: "जंगल", vern: "bir", emoji: "🌳" },
      { en: "thanks", hi: "धन्यवाद", vern: "sarhaw", emoji: "🙏" },
    ],
    quiz: [
      { q: "What blooms during Baha?", q_hi: "बाहा में क्या खिलता है?", options: ["baha (फूल)", "hasa (मिट्टी)", "dak (पानी)"], answer: 0 },
      { q: "What do people do at the festival?", q_hi: "त्योहार में लोग क्या करते हैं?", options: ["sing and dance / गाते-नाचते हैं", "sleep / सोते हैं", "read / पढ़ते हैं"], answer: 0 },
      { q: "Baha thanks the", q_hi: "बाहा किसे धन्यवाद देता है?", options: ["forest and earth / जंगल और धरती", "school / स्कूल", "market / बाज़ार"], answer: 0 },
    ],
  },
  {
    id: "ls-sarir-ke-ang",
    title: "Parts of the Body",
    title_hi: "शरीर के अंग",
    grade: 2,
    subject: "EVS",
    language: "hoc",
    duration_min: 16,
    emoji: "🖐️",
    competency: "EVS-2.1 — Names body parts and their functions",
    summary: "Point, say, write — body vocabulary anchored to the child's own body.",
    body: [
      {
        vern: "Ainya hormo re bo, med, lutur, moca ar ti menaka.",
        hi: "मेरे शरीर में सिर, आँख, कान, मुँह और हाथ हैं।",
      },
      {
        vern: "Med te nel, lutur te ayum, moca te kaji.",
        hi: "आँख से देखते हैं, कान से सुनते हैं, मुँह से बोलते हैं।",
      },
      {
        vern: "Ti te ol, kata te seno. Hormo bugin dohoye.",
        hi: "हाथ से लिखते हैं, पैर से चलते हैं। शरीर को स्वस्थ रखें।",
      },
    ],
    vocab: [
      { en: "eye", hi: "आँख", vern: "med", emoji: "👁️" },
      { en: "ear", hi: "कान", vern: "lutur", emoji: "👂" },
      { en: "hand", hi: "हाथ", vern: "ti", emoji: "✋" },
      { en: "leg", hi: "पैर", vern: "kata", emoji: "🦵" },
      { en: "body", hi: "शरीर", vern: "hormo", emoji: "🧍" },
    ],
    quiz: [
      { q: "We hear with our", q_hi: "हम किससे सुनते हैं?", options: ["lutur (कान)", "med (आँख)", "ti (हाथ)"], answer: 0 },
      { q: "We write with our", q_hi: "हम किससे लिखते हैं?", options: ["ti (हाथ)", "kata (पैर)", "bo (सिर)"], answer: 0 },
      { q: "'med' means", q_hi: "'मेद' का अर्थ है", options: ["eye / आँख", "ear / कान", "mouth / मुँह"], answer: 0 },
    ],
  },
  {
    id: "ls-akar-aur-rang",
    title: "Shapes and Colours",
    title_hi: "आकार और रंग",
    grade: 1,
    subject: "Maths",
    language: "kru",
    duration_min: 14,
    emoji: "🔺",
    competency: "Numeracy-1.4 — Sorts objects by shape and colour",
    summary: "Sorting stones, leaves and seeds by shape and colour — with the words the child already uses at home.",
    body: [
      {
        vern: "Gol, cauka, tinkona — nea rup kae. Barhi re nea sabhi nel do.",
        hi: "गोल, चौकोर, तिकोना — ये आकार हैं। गाँव में ये सब दिखते हैं।",
      },
      {
        vern: "Lal, harra, karia, ujjar — nea rang kae.",
        hi: "लाल, हरा, काला, सफ़ेद — ये रंग हैं।",
      },
      {
        vern: "Sakam harra rae. Biri lal rae.",
        hi: "पत्ता हरा है। सूरज लाल है।",
      },
    ],
    vocab: [
      { en: "circle", hi: "गोल", vern: "gol", emoji: "⭕" },
      { en: "red", hi: "लाल", vern: "lal", emoji: "🔴" },
      { en: "green", hi: "हरा", vern: "harra", emoji: "🟢" },
      { en: "black", hi: "काला", vern: "karia", emoji: "⚫" },
      { en: "white", hi: "सफ़ेद", vern: "ujjar", emoji: "⚪" },
    ],
    quiz: [
      { q: "A leaf is usually", q_hi: "पत्ता आमतौर पर होता है", options: ["green / हरा", "black / काला", "white / सफ़ेद"], answer: 0 },
      { q: "Which is a shape?", q_hi: "इनमें आकार कौन है?", options: ["gol (गोल)", "lal (लाल)", "ammu (पानी)"], answer: 0 },
      { q: "'ammu' in Kurukh means", q_hi: "कुड़ुख़ में 'अम्मू' का अर्थ", options: ["water / पानी", "fire / आग", "tree / पेड़"], answer: 0 },
    ],
  },
  {
    id: "ls-jod-ghatav",
    title: "Adding and Taking Away",
    title_hi: "जोड़ और घटाव",
    grade: 2,
    subject: "Maths",
    language: "khr",
    duration_min: 22,
    emoji: "➕",
    competency: "Numeracy-2.2 — Adds and subtracts within 20 using objects",
    summary: "Addition taught with goats, mangoes and marbles from the child's own courtyard.",
    body: [
      {
        vern: "दू छगरी आउ तीन छगरी मिला के पाँच छगरी होल।",
        hi: "दो बकरियाँ और तीन बकरियाँ मिलकर पाँच बकरियाँ हुईं।",
      },
      {
        vern: "पाँच में से दू घटैला त तीन बचल।",
        hi: "पाँच में से दो घटाने पर तीन बचे।",
      },
      {
        vern: "जोड़ मतलब बढ़ब, घटाव मतलब कमब।",
        hi: "जोड़ का अर्थ है बढ़ना, घटाव का अर्थ है कम होना।",
      },
    ],
    vocab: [
      { en: "add", hi: "जोड़", vern: "जोड़", emoji: "➕" },
      { en: "subtract", hi: "घटाव", vern: "घटाव", emoji: "➖" },
      { en: "goat", hi: "बकरी", vern: "छगरी", emoji: "🐐" },
      { en: "five", hi: "पाँच", vern: "पाँच", emoji: "5️⃣" },
      { en: "count", hi: "गिनना", vern: "गिन", emoji: "🧮" },
    ],
    quiz: [
      { q: "2 + 3 = ?", q_hi: "२ + ३ = ?", options: ["5 / पाँच", "4 / चार", "6 / छो"], answer: 0 },
      { q: "5 - 2 = ?", q_hi: "५ - २ = ?", options: ["3 / तीन", "2 / दू", "7 / सात"], answer: 0 },
      { q: "'छगरी' means", q_hi: "'छगरी' का अर्थ", options: ["goat / बकरी", "cow / गाय", "dog / कुत्ता"], answer: 0 },
    ],
  },
  {
    id: "ls-mausam",
    title: "The Seasons",
    title_hi: "मौसम",
    grade: 3,
    subject: "EVS",
    language: "nag",
    duration_min: 20,
    emoji: "🌧️",
    competency: "EVS-3.4 — Describes seasons and their effect on daily life",
    summary: "Rain, heat and cold described through sowing, harvest and the school day.",
    body: [
      {
        vern: "बरखा में पानी गिरे ला। खेत में धान रोपल जाहे।",
        hi: "बरसात में पानी गिरता है। खेत में धान रोपा जाता है।",
      },
      {
        vern: "गरमी में सुरुज बड़ तेज रहे ला। पानी बहुत पीयब चाही।",
        hi: "गर्मी में सूरज तेज़ रहता है। पानी अधिक पीना चाहिए।",
      },
      {
        vern: "जाड़ा में ठंढा हवा चले ला। गरम कपड़ा पिन्हब चाही।",
        hi: "ठंड में ठंडी हवा चलती है। गरम कपड़े पहनने चाहिए।",
      },
    ],
    vocab: [
      { en: "rain", hi: "बारिश", vern: "बरखा", emoji: "🌧️" },
      { en: "sun", hi: "सूरज", vern: "सुरुज", emoji: "☀️" },
      { en: "cold", hi: "ठंडा", vern: "ठंढा", emoji: "❄️" },
      { en: "wind", hi: "हवा", vern: "हवा", emoji: "💨" },
      { en: "water", hi: "पानी", vern: "पानी", emoji: "💧" },
    ],
    quiz: [
      { q: "When is paddy sown?", q_hi: "धान कब रोपा जाता है?", options: ["rainy season / बरखा", "winter / जाड़ा", "summer / गरमी"], answer: 0 },
      { q: "In summer we should", q_hi: "गर्मी में हमें क्या करना चाहिए?", options: ["drink more water / अधिक पानी पीना", "wear woollens / ऊनी कपड़े", "stay wet / भीगे रहना"], answer: 0 },
      { q: "'ठंढा' means", q_hi: "'ठंढा' का अर्थ", options: ["cold / ठंडा", "hot / गरम", "wet / गीला"], answer: 0 },
    ],
  },
  {
    id: "ls-swachhta",
    title: "Keeping Clean",
    title_hi: "साफ़-सफ़ाई",
    grade: 2,
    subject: "Life Skills",
    language: "sat",
    duration_min: 15,
    emoji: "🧼",
    competency: "LS-2.1 — Practises daily hygiene routines",
    summary: "Handwashing, clean water and clean surroundings, in the language spoken at home.",
    body: [
      {
        vern: "Jomak jom lahare ti abua me. Nui te ruga ban hijuka.",
        hi: "खाना खाने से पहले हाथ धोओ। इससे बीमारी नहीं आती।",
      },
      {
        vern: "Dak bes doho me. Merhet dak alo nyu me.",
        hi: "पानी साफ़ रखो। गंदा पानी मत पियो।",
      },
      {
        vern: "Ato ar askul bes dohoye. Kachra thik jaega re gudra me.",
        hi: "गाँव और स्कूल साफ़ रखो। कचरा सही जगह डालो।",
      },
    ],
    vocab: [
      { en: "hand", hi: "हाथ", vern: "ti", emoji: "✋" },
      { en: "water", hi: "पानी", vern: "dak", emoji: "💧" },
      { en: "food", hi: "खाना", vern: "jomak", emoji: "🍚" },
      { en: "clean/good", hi: "साफ़/अच्छा", vern: "bes", emoji: "✨" },
      { en: "school", hi: "स्कूल", vern: "askul", emoji: "🏫" },
    ],
    quiz: [
      { q: "When should you wash hands?", q_hi: "हाथ कब धोने चाहिए?", options: ["before eating / खाने से पहले", "after sleeping / सोने के बाद", "never / कभी नहीं"], answer: 0 },
      { q: "Which water should you drink?", q_hi: "कैसा पानी पीना चाहिए?", options: ["clean / साफ़", "dirty / गंदा", "hot only / सिर्फ़ गरम"], answer: 0 },
      { q: "'bes' means", q_hi: "'बेस' का अर्थ", options: ["good / अच्छा", "bad / बुरा", "big / बड़ा"], answer: 0 },
    ],
  },
  {
    id: "ls-pashu-pakshi",
    title: "Animals and Birds",
    title_hi: "पशु और पक्षी",
    grade: 2,
    subject: "EVS",
    language: "hoc",
    duration_min: 18,
    emoji: "🐐",
    competency: "EVS-2.3 — Groups animals by habitat and use",
    summary: "Village animals first, zoo animals later — the order children actually learn in.",
    body: [
      {
        vern: "Hatu re seta, uri, merom ar ore menakoa.",
        hi: "गाँव में कुत्ता, गाय, बकरी और चिड़िया हैं।",
      },
      {
        vern: "Uri toa emaa. Merom sakam joma.",
        hi: "गाय दूध देती है। बकरी पत्ते खाती है।",
      },
      {
        vern: "Bir re kula ar hati taina. Ini maranga.",
        hi: "जंगल में बाघ और हाथी रहते हैं। वे बड़े होते हैं।",
      },
    ],
    vocab: [
      { en: "dog", hi: "कुत्ता", vern: "seta", emoji: "🐕" },
      { en: "cow", hi: "गाय", vern: "uri", emoji: "🐄" },
      { en: "goat", hi: "बकरी", vern: "merom", emoji: "🐐" },
      { en: "bird", hi: "चिड़िया", vern: "ore", emoji: "🐦" },
      { en: "elephant", hi: "हाथी", vern: "hati", emoji: "🐘" },
    ],
    quiz: [
      { q: "Which animal gives milk?", q_hi: "कौन सा जानवर दूध देता है?", options: ["uri (गाय)", "seta (कुत्ता)", "ore (चिड़िया)"], answer: 0 },
      { q: "Where does the tiger live?", q_hi: "बाघ कहाँ रहता है?", options: ["bir (जंगल)", "hatu (गाँव)", "askul (स्कूल)"], answer: 0 },
      { q: "'merom' means", q_hi: "'मेरोम' का अर्थ", options: ["goat / बकरी", "cow / गाय", "dog / कुत्ता"], answer: 0 },
    ],
  },
  {
    id: "ls-kahani-khargosh",
    title: "The Clever Rabbit",
    title_hi: "चतुर खरगोश",
    grade: 4,
    subject: "Language",
    language: "unr",
    duration_min: 24,
    emoji: "🐇",
    competency: "Literacy-4.1 — Listens to a story and answers inferential questions",
    summary: "A folk story children already know at home, now on the page as their first long reading passage.",
    body: [
      {
        vern: "Mid bir re huring kulai tainkena. Ini pura cotur tainkena.",
        hi: "एक जंगल में एक छोटा खरगोश रहता था। वह बहुत चतुर था।",
      },
      {
        vern: "Mid maha kula ini sab keda. Kulai kaji keda — 'gada re eta kula menaia.'",
        hi: "एक दिन बाघ ने उसे पकड़ लिया। खरगोश बोला — 'नदी में दूसरा बाघ है।'",
      },
      {
        vern: "Kula gada re nel kedae ar ayaa cayaa nel keda. Ini uyuḍ keda. Kulai baṛai yana.",
        hi: "बाघ ने नदी में देखा और अपनी परछाईं देखी। वह कूद गया। खरगोश बच गया।",
      },
    ],
    vocab: [
      { en: "rabbit", hi: "खरगोश", vern: "kulai", emoji: "🐇" },
      { en: "tiger", hi: "बाघ", vern: "kula", emoji: "🐅" },
      { en: "river", hi: "नदी", vern: "gada", emoji: "🏞️" },
      { en: "small", hi: "छोटा", vern: "huring", emoji: "🤏" },
      { en: "forest", hi: "जंगल", vern: "bir", emoji: "🌳" },
    ],
    quiz: [
      { q: "What did the tiger see in the river?", q_hi: "बाघ ने नदी में क्या देखा?", options: ["its own reflection / अपनी परछाईं", "a fish / मछली", "the rabbit / खरगोश"], answer: 0 },
      { q: "The rabbit was", q_hi: "खरगोश कैसा था?", options: ["clever / चतुर", "big / बड़ा", "slow / धीमा"], answer: 0 },
      { q: "'huring' means", q_hi: "'हुरिंग' का अर्थ", options: ["small / छोटा", "big / बड़ा", "clever / चतुर"], answer: 0 },
    ],
  },
  {
    id: "ls-hamara-gaon",
    title: "Our Village",
    title_hi: "हमारा गाँव",
    grade: 5,
    subject: "EVS",
    language: "kru",
    duration_min: 26,
    emoji: "🏘️",
    competency: "EVS-5.1 — Maps local institutions and community roles",
    summary: "Children map their own village — school, well, health centre, weekly market — then label it in Hindi.",
    body: [
      {
        vern: "Emhai barhi re askul, kuan, hat aur aspatal raa.",
        hi: "हमारे गाँव में स्कूल, कुआँ, हाट और अस्पताल है।",
      },
      {
        vern: "Hat mankhaa din raa. Onta din sabhi barhi menkha bara.",
        hi: "हाट सप्ताह में एक दिन लगता है। उस दिन सब लोग आते हैं।",
      },
      {
        vern: "Askul re guru padhchas. Ammu kuan khon lachas.",
        hi: "स्कूल में गुरुजी पढ़ाते हैं। पानी कुएँ से लाते हैं।",
      },
    ],
    vocab: [
      { en: "village", hi: "गाँव", vern: "barhi", emoji: "🏘️" },
      { en: "school", hi: "स्कूल", vern: "askul", emoji: "🏫" },
      { en: "water", hi: "पानी", vern: "ammu", emoji: "💧" },
      { en: "market", hi: "हाट", vern: "hat", emoji: "🛒" },
      { en: "teacher", hi: "गुरुजी", vern: "guru", emoji: "👩‍🏫" },
    ],
    quiz: [
      { q: "How often is the weekly market held?", q_hi: "हाट कितनी बार लगता है?", options: ["once a week / हफ़्ते में एक बार", "daily / रोज़", "yearly / साल में एक बार"], answer: 0 },
      { q: "Where does the village get water?", q_hi: "गाँव पानी कहाँ से लाता है?", options: ["the well / कुआँ", "the market / हाट", "the school / स्कूल"], answer: 0 },
      { q: "'ammu' means", q_hi: "'अम्मू' का अर्थ", options: ["water / पानी", "village / गाँव", "market / हाट"], answer: 0 },
    ],
  },
];

export const LESSON_MAP = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
