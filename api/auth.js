// POST /api/auth : ตรวจรหัสผ่าน admin
import { checkAdmin, json, storageReady } from "./_lib.js";

export async function POST(request) {
  const denied = checkAdmin(request);
  if (denied) return denied;
  return json({ ok: true, storage: storageReady() });
}
