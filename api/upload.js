// POST /api/upload?slot=s1 : อัปโหลดรูป 1 รูป (body เป็นไฟล์ภาพ) คืน URL
import { put } from "@vercel/blob";
import { SLOTS, checkAdmin, json, storageReady } from "./_lib.js";

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 4 * 1024 * 1024; // Vercel Functions รับ body ได้ไม่เกิน ~4.5 MB

export async function POST(request) {
  const denied = checkAdmin(request);
  if (denied) return denied;
  if (!storageReady()) return json({ error: "ยังไม่ได้เชื่อม Vercel Blob" }, 503);

  const slot = new URL(request.url).searchParams.get("slot");
  if (!SLOTS.includes(slot)) return json({ error: "ช่องรูปไม่ถูกต้อง" }, 400);
  const type = (request.headers.get("content-type") || "").split(";")[0].trim();
  if (!TYPES[type]) return json({ error: "รองรับเฉพาะ JPG, PNG, WebP" }, 415);

  const body = Buffer.from(await request.arrayBuffer());
  if (!body.length) return json({ error: "ไฟล์ว่าง" }, 400);
  if (body.length > MAX_BYTES) return json({ error: "ไฟล์ใหญ่เกิน 4 MB" }, 413);

  const blob = await put(`photos/${slot}.${TYPES[type]}`, body, {
    access: "public",
    contentType: type,
    addRandomSuffix: true, // ชื่อไฟล์ไม่ซ้ำ เบราว์เซอร์จะไม่ติดแคชรูปเก่า
  });
  return json({ url: blob.url });
}
