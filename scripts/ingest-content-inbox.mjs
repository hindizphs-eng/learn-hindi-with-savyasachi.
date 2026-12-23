import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const SUPABASE_URL = (process.env.SUPABASE_URL || "").trim();
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const INBOX_ROOT = path.resolve("content-inbox");
const ALLOWED_TAGS = new Set([
  "ts_second_lang",
  "ts_first_lang",
  "ap_second_lang",
  "ap_first_lang",
  "cbse_hindi",
  "icse_hindi"
]);

const ALLOWED_SKILL_DOMAINS = new Set([
  "matra",
  "vocab",
  "grammar",
  "listening",
  "reading",
  "writing",
  "speaking",
  "literature"
]);

const SKILL_DOMAIN_MAP = new Map([
  ["matra", "matra"],
  ["matras", "matra"],
  ["matra_mission", "matra"],
  ["matras and spelling", "matra"],
  ["spelling", "matra"],
  ["vocab", "vocab"],
  ["vocabulary", "vocab"],
  ["vocab_challenge", "vocab"],
  ["word_building", "vocab"],
  ["grammar", "grammar"],
  ["vyakaran", "grammar"],
  ["listening", "listening"],
  ["audio", "listening"],
  ["reading", "reading"],
  ["comprehension", "reading"],
  ["writing", "writing"],
  ["dictation", "writing"],
  ["speaking", "speaking"],
  ["pronunciation", "speaking"],
  ["literature", "literature"],
  ["sahitya", "literature"]
]);

function normalizeSkillDomain(raw) {
  const key = String(raw || "reading").trim().toLowerCase();
  if (ALLOWED_SKILL_DOMAINS.has(key)) return key;
  return SKILL_DOMAIN_MAP.get(key) || "reading";
}

function sha256(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

function collectJsonFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsonFiles(full));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".json")) {
      results.push(full);
    }
  }
  return results;
}

async function upsertBatch(rows) {
  const baseUrl = SUPABASE_URL
    .replace(/\/+$/, "")
    .replace(/\/rest\/v1$/i, "");
  const endpoint = `${baseUrl}/rest/v1/dhm_content_bank?on_conflict=content_hash`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      Prefer: "resolution=ignore-duplicates,return=minimal"
    },
    body: JSON.stringify(rows)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase upsert failed (${res.status}): ${text}`);
  }
}

async function main() {
  const parsedHost = new URL(SUPABASE_URL).hostname;
  console.log("Target host:", JSON.stringify(parsedHost));

  const files = collectJsonFiles(INBOX_ROOT);
  if (files.length === 0) {
    console.log("No JSON files found in content-inbox/. Nothing to import.");
    return;
  }

  let totalQueued = 0;

  for (const file of files) {
    const rel = path.relative(INBOX_ROOT, file);
    const folderTag = rel.split(path.sep)[0];

    if (!ALLOWED_TAGS.has(folderTag)) {
      console.warn(`Skipping ${rel}: unknown folder tag "${folderTag}"`);
      continue;
    }

    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (err) {
      console.error(`Invalid JSON in ${rel}: ${err.message}`);
      continue;
    }

    const items = Array.isArray(parsed) ? parsed : parsed.items;
    if (!Array.isArray(items) || items.length === 0) {
      console.warn(`Skipping ${rel}: no items array found`);
      continue;
    }

    const rows = items
      .filter((item) => item && item.title_hi && item.activity_type && item.class_level)
      .map((item) => {
        const classLevel = Number(item.class_level);
        const difficulty = Number(item.difficulty || 1);
        const payload = item.payload || {};
        const answerKey = item.answer_key || {};
        const syllabusTag = folderTag;

        const hashSource = {
          syllabus_tag: syllabusTag,
          class_level: classLevel,
          activity_type: item.activity_type,
          title_hi: item.title_hi,
          payload
        };

        return {
          class_level: classLevel,
          activity_type: String(item.activity_type),
          skill_domain: normalizeSkillDomain(item.skill_domain),
          difficulty,
          title_hi: String(item.title_hi),
          instruction_te: String(item.instruction_te || ""),
          payload,
          answer_key: answerKey,
          content_hash: sha256(hashSource),
          is_backup: Boolean(item.is_backup || false),
          status: item.status === "draft" ? "draft" : "published",
          syllabus_tag: syllabusTag
        };
      });

    if (rows.length === 0) {
      console.warn(`Skipping ${rel}: no valid rows after validation`);
      continue;
    }

    await upsertBatch(rows);
    totalQueued += rows.length;
    console.log(`Imported ${rows.length} rows from ${rel} (syllabus_tag=${folderTag})`);
  }

  console.log(`Done. Total rows processed: ${totalQueued}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
