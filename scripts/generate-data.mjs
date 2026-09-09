/**
 * Test-data pipeline for Bhasha Setu.
 *
 *   node scripts/generate-data.mjs
 *
 * Two modes:
 *  1. MOCKAROO_API_KEY set  -> pulls live datasets from Mockaroo using the
 *     schemas in data/mockaroo/*.json (same field spec you can paste into
 *     the Mockaroo web designer).
 *  2. No key -> generates the identical shape locally with a seeded PRNG, so
 *     the build is reproducible and works with no network. Same columns,
 *     same types, same file names.
 *
 * Outputs: data/*.json (consumed by the app) and supabase/seed.sql.
 */
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "data");
mkdirSync(outDir, { recursive: true });
mkdirSync(join(root, "supabase"), { recursive: true });

/* ── seeded PRNG so every run produces the same dataset ───────────────── */
let seed = 26042; // the SIH problem statement number, why not
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (min, max) => Math.floor(rnd() * (max - min + 1)) + min;
const chance = (p) => rnd() < p;

/* ── Jharkhand-real reference values ──────────────────────────────────── */
const DISTRICTS = [
  ["Ranchi", "nag"], ["Dumka", "sat"], ["Khunti", "unr"], ["Gumla", "kru"],
  ["West Singhbhum", "hoc"], ["Simdega", "kru"], ["Sahibganj", "sat"],
  ["Hazaribagh", "khr"], ["Bokaro", "khr"], ["Latehar", "nag"],
  ["Pakur", "sat"], ["Lohardaga", "kru"], ["Saraikela", "hoc"], ["Giridih", "khr"],
];
const BLOCKS = ["Angara", "Bundu", "Silli", "Kanke", "Namkum", "Jarmundi", "Torpa", "Karra", "Basia", "Manoharpur", "Chakradharpur", "Barhi"];
const SCHOOL_KIND = ["Rajkiya Prathmik Vidyalaya", "Utkramit Madhya Vidyalaya", "Govt. Primary School", "Kasturba Gandhi Balika Vidyalaya"];
const VILLAGES = ["Hesag", "Ormanjhi", "Tamar", "Bero", "Sonahatu", "Patratu", "Ichak", "Bishunpur", "Kolebira", "Bandgaon", "Goilkera", "Litipara", "Maheshpur", "Barwadih", "Chandwa", "Rania"];

const FIRST_M = ["Sunil", "Birsa", "Mangal", "Sushil", "Rohit", "Jitu", "Bikash", "Dinesh", "Sanjay", "Ajay", "Karan", "Suraj", "Manoj", "Anil", "Pawan", "Dilip", "Raju", "Vikash"];
const FIRST_F = ["Sita", "Phulmani", "Sunita", "Anita", "Rani", "Kiran", "Mamta", "Jyoti", "Puja", "Rekha", "Sarita", "Basanti", "Chandni", "Nirmala", "Sonu", "Lalita"];
const SURNAMES = ["Murmu", "Hembrom", "Soren", "Marandi", "Tudu", "Kisku", "Munda", "Purty", "Kachhap", "Kandulna", "Oraon", "Toppo", "Minz", "Ekka", "Bhagat", "Lakra", "Mahto", "Kumar", "Bodra", "Barla"];

const TEACHER_FIRST = ["Ramesh", "Sarita", "Alok", "Nutan", "Premchand", "Sabita", "Vinod", "Kalpana", "Ashok", "Meena", "Jagdish", "Renu", "Shyam", "Anjali", "Mohan", "Pushpa", "Naresh", "Geeta", "Sudhir", "Kavita"];

const TARGETS = ["sat", "hoc", "unr", "kru", "khr", "nag", "bn", "or"];

const LESSON_IDS = [
  "ls-jal-jangal", "ls-ginti-1-10", "ls-mera-parivar", "ls-baha-parab",
  "ls-sarir-ke-ang", "ls-akar-aur-rang", "ls-jod-ghatav", "ls-mausam",
  "ls-swachhta", "ls-pashu-pakshi", "ls-kahani-khargosh", "ls-hamara-gaon",
];

/* ── generators (mirror data/mockaroo/*.json field specs) ─────────────── */

function genSchools(n) {
  const rows = [];
  for (let i = 0; i < n; i++) {
    const [district, lang] = DISTRICTS[i % DISTRICTS.length];
    rows.push({
      id: `sch-${String(i + 1).padStart(3, "0")}`,
      name: `${pick(SCHOOL_KIND)}, ${pick(VILLAGES)}`,
      block: pick(BLOCKS),
      district,
      dominant_language: lang,
      students: int(48, 260),
      teachers: int(2, 9),
      connectivity: pick(["offline", "intermittent", "intermittent", "online"]),
    });
  }
  return rows;
}

function genTeachers(n, schools) {
  const rows = [];
  for (let i = 0; i < n; i++) {
    const school = schools[i % schools.length];
    const name = `${TEACHER_FIRST[i % TEACHER_FIRST.length]} ${pick(SURNAMES)}`;
    rows.push({
      id: `tch-${String(i + 1).padStart(3, "0")}`,
      full_name: name,
      email: `${name.toLowerCase().replace(/[^a-z]/g, ".")}@jharkhand.gov.in`,
      role: "teacher",
      school_id: school.id,
      district: school.district,
      mother_tongue: chance(0.5) ? school.dominant_language : "hi",
      speaks: [school.dominant_language, "hi"],
      years_experience: int(1, 28),
      trained_in_mt: chance(0.42),
      phone: `+91 ${int(70, 99)}${int(10000000, 99999999)}`,
    });
  }
  return rows;
}

function genStudents(n, schools) {
  const rows = [];
  for (let i = 0; i < n; i++) {
    const school = schools[i % schools.length];
    const gender = chance(0.48) ? "F" : "M";
    const grade = int(1, 5);
    // Comprehension in the mother tongue is high; Hindi readiness lags and
    // climbs with grade - this is the exact gap the product is about.
    const comp = Math.min(99, int(55, 92) + grade * 2);
    const hindi = Math.max(12, comp - int(14, 45) + grade * 3);
    rows.push({
      id: `stu-${String(i + 1).padStart(4, "0")}`,
      full_name: `${gender === "F" ? pick(FIRST_F) : pick(FIRST_M)} ${pick(SURNAMES)}`,
      gender,
      grade,
      school_id: school.id,
      mother_tongue: chance(0.82) ? school.dominant_language : pick(["sat", "hoc", "unr", "kru", "khr", "nag"]),
      attendance_pct: int(52, 99),
      comprehension_score: comp,
      hindi_readiness: Math.min(97, hindi),
      lessons_completed: int(0, 12),
      last_active: isoDaysAgo(int(0, 21)),
      guardian_phone: `+91 ${int(70, 99)}${int(10000000, 99999999)}`,
    });
  }
  return rows;
}

function genProgress(students) {
  const rows = [];
  let n = 1;
  for (const s of students) {
    const count = Math.min(s.lessons_completed, LESSON_IDS.length);
    const shuffled = [...LESSON_IDS].sort(() => rnd() - 0.5).slice(0, count);
    for (const lesson of shuffled) {
      rows.push({
        id: `prg-${String(n++).padStart(5, "0")}`,
        student_id: s.id,
        lesson_id: lesson,
        score: Math.max(20, Math.min(100, s.comprehension_score + int(-18, 12))),
        time_spent_min: int(4, 32),
        completed_at: isoDaysAgo(int(0, 60)),
        offline_sync: chance(0.35),
      });
    }
  }
  return rows;
}

/**
 * Usage logs are drawn from the *real* corpus, not from invented strings, so
 * the analytics reflect phrases the tool can actually be asked for. Mockaroo
 * randomises who/when/which; it never produces a translation.
 */
function genTranslationLogs(m, teachers) {
  const phrases = JSON.parse(
    readFileSync(join(outDir, "corpus", "phrases.json"), "utf8")
  ).entries;
  const rows = [];
  for (let i = 0; i < m; i++) {
    const t = teachers[i % teachers.length];
    const p = pick(phrases);
    const src = chance(0.7) ? "hi" : "en";
    const target = chance(0.75) ? t.speaks[0] : pick(TARGETS);
    // Confidence mirrors the engine's real behaviour: high when the language
    // has a form for this phrase, low when it does not.
    const covered = !!p.t[target];
    const verified = (p.v ?? []).includes(target);
    const confidence = covered
      ? Number((verified ? 0.9 + rnd() * 0.1 : 0.7 + rnd() * 0.2).toFixed(2))
      : Number((rnd() * 0.35).toFixed(2));
    rows.push({
      id: `trl-${String(i + 1).padStart(5, "0")}`,
      user_id: t.id,
      source_lang: src,
      target_lang: target,
      source_text: src === "hi" ? p.hi : p.en,
      output_text: p.t[target] ?? null,
      confidence,
      engine: "lexicon",
      offline: chance(0.4),
      created_at: isoDaysAgo(int(0, 30)),
    });
  }
  return rows;
}

function isoDaysAgo(d) {
  const t = new Date("2026-09-09T09:00:00Z");
  t.setDate(t.getDate() - d);
  t.setHours(int(7, 18), int(0, 59), 0, 0);
  return t.toISOString();
}

/* ── Mockaroo remote mode ─────────────────────────────────────────────── */

async function fromMockaroo(name, count) {
  const key = process.env.MOCKAROO_API_KEY;
  const schemaPath = join(outDir, "mockaroo", `${name}.json`);
  const fields = JSON.parse(readFileSync(schemaPath, "utf8")).fields;
  const res = await fetch(
    `https://api.mockaroo.com/api/generate.json?key=${key}&count=${count}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields) }
  );
  if (!res.ok) throw new Error(`Mockaroo ${name}: ${res.status} ${await res.text()}`);
  return res.json();
}

/* ── run ──────────────────────────────────────────────────────────────── */

const useMockaroo = !!process.env.MOCKAROO_API_KEY;
const mode = useMockaroo ? "Mockaroo API" : "local generator (Mockaroo-compatible shape)";

const schools = genSchools(14);
const teachers = genTeachers(20, schools);
let students = genStudents(240, schools);

if (useMockaroo) {
  try {
    // Names/phones/emails come from Mockaroo; the pedagogy columns stay
    // locally derived so the score relationships remain meaningful.
    const remote = await fromMockaroo("students", students.length);
    students = students.map((s, i) => ({
      ...s,
      full_name: remote[i]?.full_name ?? s.full_name,
      guardian_phone: remote[i]?.guardian_phone ?? s.guardian_phone,
    }));
    console.log("Mockaroo: merged", remote.length, "student rows");
  } catch (e) {
    console.warn("Mockaroo call failed, using local generator:", e.message);
  }
}

const progress = genProgress(students);
const logs = genTranslationLogs(900, teachers);

const write = (f, d) => {
  writeFileSync(join(outDir, f), JSON.stringify(d, null, 2));
  console.log(`  data/${f}  (${Array.isArray(d) ? d.length : "-"} rows)`);
};

console.log(`Generating test data via ${mode}...`);
write("schools.json", schools);
write("teachers.json", teachers);
write("students.json", students);
write("progress.json", progress);
write("translation_logs.json", logs);

/* ── supabase/seed.sql ────────────────────────────────────────────────── */

const q = (v) => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "true" : "false";
  if (Array.isArray(v)) return `'{${v.join(",")}}'`;
  return `'${String(v).replace(/'/g, "''")}'`;
};

function insert(table, rows, cols) {
  if (!rows.length) return "";
  const values = rows.map((r) => `  (${cols.map((c) => q(r[c])).join(", ")})`).join(",\n");
  return `insert into public.${table} (${cols.join(", ")}) values\n${values}\non conflict (id) do nothing;\n\n`;
}

const sql =
  `-- Bhasha Setu seed data\n-- Generated by scripts/generate-data.mjs (${mode})\n-- Run AFTER supabase/schema.sql\n\n` +
  insert("schools", schools, ["id", "name", "block", "district", "dominant_language", "students", "teachers", "connectivity"]) +
  insert("students", students, ["id", "full_name", "gender", "grade", "school_id", "mother_tongue", "attendance_pct", "comprehension_score", "hindi_readiness", "lessons_completed", "last_active", "guardian_phone"]) +
  insert("progress", progress, ["id", "student_id", "lesson_id", "score", "time_spent_min", "completed_at", "offline_sync"]);

writeFileSync(join(root, "supabase", "seed.sql"), sql);
console.log("  supabase/seed.sql");
console.log("Done.");
