// GET  /api/content : อ่านเนื้อหาเว็บ (ชื่อ วันเวลา สถานที่ กำหนดการ ฯลฯ)
// POST /api/content : บันทึกเนื้อหา (ต้องมี header x-admin-password)
import { get, put } from "@vercel/blob";
import { checkAdmin, json, storageReady } from "./_lib.js";

const PATH = "config/content.json";
const str = (v, max) => String(v ?? "").replace(/\r\n?/g, "\n").trim().slice(0, max);
const rows = (v, max, fn) => (Array.isArray(v) ? v : []).slice(0, max).map(fn);

export function cleanContent(c = {}) {
  const when = new Date(c.when);
  return {
    bride: str(c.bride, 40),
    groom: str(c.groom, 40),
    when: isNaN(when) ? "2027-12-11T07:00:00+07:00" : when.toISOString(),
    venue: str(c.venue, 80),
    areaEn: str(c.areaEn, 60),
    areaTh: str(c.areaTh, 60),
    mapUrl: /^https:\/\//.test(c.mapUrl || "") ? str(c.mapUrl, 300) : "",
    rsvpBy: str(c.rsvpBy, 60),
    schedule: rows(c.schedule, 20, (r) => ({ time: str(r?.time, 30), title: str(r?.title, 120), note: str(r?.note, 160) })),
    parking: str(c.parking, 400),
    dressText: str(c.dressText, 200),
    dressColors: rows(c.dressColors, 8, (r) => ({
      hex: /^#[0-9a-f]{6}$/i.test(r?.hex || "") ? r.hex.toLowerCase() : "#cccccc",
      name: str(r?.name, 30),
    })),
    faq: rows(c.faq, 15, (r) => ({ q: str(r?.q, 160), a: str(r?.a, 600) })),
    registry: str(c.registry, 600),
    storyIntro: str(c.storyIntro, 200),
    timeline: rows(c.timeline, 12, (r) => ({ year: str(r?.year, 20), title: str(r?.title, 120), text: str(r?.text, 400) })),
  };
}

export async function GET() {
  if (!storageReady()) return json({ error: "ยังไม่ได้เชื่อม Vercel Blob" }, 503);
  try {
    const res = await get(PATH, { access: "public", useCache: false });
    if (!res) return json({ content: null });
    return json(JSON.parse(await new Response(res.stream).text()));
  } catch {
    return json({ error: "อ่านเนื้อหาไม่สำเร็จ" }, 500);
  }
}

export async function POST(request) {
  const denied = checkAdmin(request);
  if (denied) return denied;
  if (!storageReady()) return json({ error: "ยังไม่ได้เชื่อม Vercel Blob" }, 503);
  let input;
  try { input = await request.json(); } catch { return json({ error: "ข้อมูลไม่ถูกต้อง" }, 400); }
  const data = { version: 1, updated: new Date().toISOString(), content: cleanContent(input?.content) };
  await put(PATH, JSON.stringify(data, null, 2), {
    access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60,
  });
  return json(data);
}
