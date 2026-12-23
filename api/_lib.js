// ฟังก์ชันใช้ร่วมของ API (ไฟล์ที่ขึ้นต้นด้วย _ จะไม่ถูกเปิดเป็น endpoint บน Vercel)
import { createHash, timingSafeEqual } from "node:crypto";

export const SLOTS = ["polaroid", "s1", "s2", "s3", "s4"];
export const CONFIG_PATH = "config/photos.json";
export const DEFAULT_CAPTIONS = { s1: "First met", s2: "Together", s3: "Adventures", s4: "The proposal" };

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

// Vercel รุ่นใหม่เชื่อม Blob ผ่าน OIDC (ใช้ BLOB_STORE_ID) ส่วนแบบเดิมใช้ BLOB_READ_WRITE_TOKEN
export function storageReady() {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

// ตรวจรหัสผ่านจาก header x-admin-password เทียบกับ env ADMIN_PASSWORD
export function checkAdmin(request) {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return json({ error: "ADMIN_PASSWORD ยังไม่ได้ตั้งค่าใน Vercel" }, 503);
  const given = request.headers.get("x-admin-password") || "";
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(secret).digest();
  if (!timingSafeEqual(a, b)) return json({ error: "รหัสผ่านไม่ถูกต้อง" }, 401);
  return null;
}
