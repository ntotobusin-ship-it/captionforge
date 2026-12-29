import fs from "node:fs/promises";
import path from "node:path";

const ENDPOINT = "https://api.imgflip.com/get_memes";
const OUT_FILE = path.resolve("memes.json");

const res = await fetch(ENDPOINT, { headers: { "User-Agent": "CaptionForge-Cron/1.0" } });
if (!res.ok) throw new Error(`Imgflip HTTP ${res.status}`);

const json = await res.json();
const memes = json?.data?.memes;
if (!json?.success || !Array.isArray(memes) || memes.length === 0) {
  throw new Error("Invalid Imgflip payload");
}

const payload = {
  updatedAt: new Date().toISOString(),
  source: ENDPOINT,
  count: memes.length,
  memes: memes.map((m) => ({
    id: String(m.id),
    name: String(m.name),
    url: String(m.url),
    width: Number(m.width) || 0,
    height: Number(m.height) || 0,
    boxCount: Number(m.box_count) || 2
  }))
};

await fs.writeFile(OUT_FILE, JSON.stringify(payload, null, 2) + "\n", "utf8");
console.log(`Saved ${payload.count} templates to ${OUT_FILE}`);
