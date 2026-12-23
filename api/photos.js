// GET /api/photos : อ่านรูปและคำบรรยายปัจจุบัน (เว็บหลักและหน้า admin ใช้)
import { get } from "@vercel/blob";
import { CONFIG_PATH, DEFAULT_CAPTIONS, json, storageReady } from "./_lib.js";

export async function GET() {
  if (!storageReady()) return json({ error: "ยังไม่ได้เชื่อม Vercel Blob" }, 503);
  try {
    const res = await get(CONFIG_PATH, { access: "public", useCache: false });
    if (!res) return json({ version: 1, updated: "", photos: {}, captions: DEFAULT_CAPTIONS });
    const text = await new Response(res.stream).text();
    return json(JSON.parse(text));
  } catch (err) {
    return json({ error: "อ่านข้อมูลรูปไม่สำเร็จ" }, 500);
  }
}
