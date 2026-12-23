// POST /api/save : บันทึกชุดรูปและคำบรรยาย แล้วลบรูปเก่าที่ไม่ได้ใช้แล้ว
import { put, list, del } from "@vercel/blob";
import { SLOTS, CONFIG_PATH, checkAdmin, json, storageReady } from "./_lib.js";

const isBlobUrl = (u) => {
  try { return new URL(u).hostname.endsWith(".blob.vercel-storage.com"); } catch { return false; }
};

export async function POST(request) {
  const denied = checkAdmin(request);
  if (denied) return denied;
  if (!storageReady()) return json({ error: "ยังไม่ได้เชื่อม Vercel Blob" }, 503);

  let input;
  try { input = await request.json(); } catch { return json({ error: "ข้อมูลไม่ถูกต้อง" }, 400); }

  const photos = {}, captions = {};
  for (const k of SLOTS) {
    const u = input?.photos?.[k];
    if (u && !isBlobUrl(u)) return json({ error: `URL ของ ${k} ไม่ถูกต้อง` }, 400);
    photos[k] = u || "";
    const c = input?.captions?.[k];
    if (typeof c === "string" && c.trim()) captions[k] = c.trim().slice(0, 40);
  }
  const config = { version: 1, updated: new Date().toISOString(), photos, captions };

  await put(CONFIG_PATH, JSON.stringify(config, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });

  // ลบรูปใน photos/ ที่ไม่ถูกใช้แล้ว เพื่อไม่ให้พื้นที่เต็ม
  try {
    const used = new Set(Object.values(photos).filter(Boolean));
    let cursor, stale = [];
    do {
      const page = await list({ prefix: "photos/", cursor });
      stale.push(...page.blobs.filter((b) => !used.has(b.url)).map((b) => b.url));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    if (stale.length) await del(stale);
  } catch { /* ลบไม่สำเร็จก็ไม่เป็นไร ข้อมูลหลักบันทึกแล้ว */ }

  return json(config);
}
