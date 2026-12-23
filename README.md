# Pemikar & Arram – Wedding Invitation

เว็บการ์ดเชิญงานแต่งแบบคอลลาจสติกเกอร์ โทนฟ้า–น้ำตาล ดอกไฮเดรนเยีย เป็น HTML ไฟล์เดียว ไม่ต้อง build

วันงาน: วันเสาร์ที่ 11 ธันวาคม 2570 (11 Dec 2027) 07:00 น. · Amore Wedding Hall

## ฟีเจอร์
- ซองจดหมายเปิดแอนิเมชัน: เขียนชื่อแบบลายมือ ช่อดอกไม้หล่นมาที่มุมซอง ตราครั่งแตก ฝาซองเปิด
- หน้าคอลลาจ: สติกเกอร์พุ่งออกจากซอง ชิ้นที่กดได้ขยับเบา ๆ (แผ่นเสียง แมวส้ม RSVP วงรี Details โพลารอยด์)
- หน้าแยกด้วย hash: `#invite` `#rsvp` `#details` `#story` พร้อม fade transition และ scroll reveal
- เพลย์ลิสต์ + ปุ่มเปลี่ยนเพลง, ดอกไม้ปลิวตามลมทุกหน้า, นับถอยหลัง
- ภาพประกอบทั้งหมดวาดด้วย SVG/Canvas ในไฟล์ ไม่มีไฟล์รูปภายนอก

## รันในเครื่อง

```bash
npm start            # เว็บนิ่ง http://localhost:8000 (หน้า admin เป็นโหมดไฟล์ .zip)
npx vercel dev       # รันพร้อม API เหมือนบน Vercel http://localhost:3000 (ต้อง vercel link และ vercel env pull ก่อน)
```

## แก้ข้อมูล

ชื่อบ่าวสาว วันเวลา (`when`) สถานที่ และลิงก์แผนที่ (`mapUrl`) อยู่ในบล็อก `CFG` ใน `<script>` ของ `index.html`
เพลง: แก้ลิสต์ `TR` ในส่วน `Music`

## หน้า admin: `/manage-admin`

บน Vercel หน้า `/manage-admin/` แก้รูปและเนื้อหาแล้ว**เว็บเปลี่ยนทันที** ไม่ต้อง commit หรือ deploy ใหม่ มี 2 แท็บ (บันทึกแยกกัน)

**แท็บเนื้อหา:** ชื่อบ่าวสาว, วันเวลา (นับถอยหลังและวันที่ทุกจุดเปลี่ยนตาม), สถานที่ + ลิงก์แผนที่, กำหนดตอบรับ, กำหนดการ, Dress Code (สี + ชื่อ), ที่จอดรถ, FAQ, Registry, เรื่องราวและไทม์ไลน์ รายการต่าง ๆ เพิ่ม ลบ และเรียงลำดับได้

**แท็บรูปภาพ:**

- ล็อกอินด้วยรหัสผ่าน (`ADMIN_PASSWORD`)
- เลือกหรือลากรูปมาวาง ลากในกรอบเพื่อจัดตำแหน่ง ใช้แถบซูม และแก้คำบรรยายใต้รูปได้
- ระบบย่อรูปเป็นขนาดที่ใช้ (`polaroid` 1080×1200, `s1–s4` 1200×1500) และบีบอัดเป็น JPG ก่อนอัปโหลด
- กด **บันทึก** แล้วรูปจะขึ้นไปที่ Vercel Blob และรูปเก่าที่ไม่ใช้จะถูกลบ

ถ้าไม่มี API (เช่น `npm start`) หน้านี้จะเป็นโหมดไฟล์: กดบันทึกแล้วได้ .zip (`img/` + `photos.json`) ไว้ใส่ใน repo เอง

### ตั้งค่าบน Vercel (ครั้งเดียว)

1. Import repo นี้ใน Vercel (Framework Preset: **Other**, ไม่ต้องมี Build Command)
2. แท็บ **Storage** → Create → **Blob** → Connect เข้ากับโปรเจคนี้ (จะเพิ่ม `BLOB_STORE_ID` หรือ `BLOB_READ_WRITE_TOKEN` ให้อัตโนมัติ)
3. **Settings → Environment Variables** เพิ่ม `ADMIN_PASSWORD` = รหัสผ่านที่ยาวและเดายาก
4. Redeploy แล้วเปิด `https://<โดเมน>/manage-admin/`

### โครงสร้าง API

| Endpoint | หน้าที่ |
|---|---|
| `GET /api/photos` | อ่านรูปและคำบรรยาย (เว็บหลักเรียกทุกครั้งที่เปิด) |
| `POST /api/auth` | ตรวจรหัสผ่าน |
| `POST /api/upload?slot=s1` | อัปโหลดรูป 1 รูป (ต้องมี header `x-admin-password`) |
| `POST /api/save` | บันทึกชุดรูป + คำบรรยาย และลบรูปเก่า |
| `GET/POST /api/content` | อ่าน / บันทึกเนื้อหาเว็บ (POST ต้องมี `x-admin-password`) |

เว็บหลักอ่านจาก `/api/photos` และ `/api/content` ก่อน ถ้าไม่มีจะใช้ `photos.json` และ `content.json` ในโปรเจค (ค่าเริ่มต้นอยู่ใน `DEFAULT_CONTENT` ใน `index.html`)
ถ้าจะเพิ่มช่องรูป ให้เพิ่มใน `SLOTS` ของ `manage-admin/index.html`, `api/_lib.js` และเพิ่ม `data-k` เดียวกันใน `index.html`

## RSVP

โค้ด RSVP ตอนนี้เขียนไว้สำหรับ claude.ai artifact (`claude.use("db")`) เมื่อนำไปโฮสต์ที่อื่น ส่วนนี้จะไม่ทำงาน และคำตอบจะถูกเก็บไว้แค่ใน `localStorage` ของแขก
ก่อนใช้งานจริงควรเปลี่ยนไปส่งเข้า Google Sheets (Apps Script), Firebase, Supabase หรือบริการฟอร์มอื่น

## Deploy

แนะนำ Vercel (รองรับหน้า admin แบบเว็บจริง) ส่วน GitHub Pages, Cloudflare Pages หรือ Netlify ใช้ได้เฉพาะเว็บนิ่ง และหน้า admin จะเป็นโหมดไฟล์
นอก claude.ai จะฝัง Google Maps แบบ iframe ได้ด้วย

## ลิขสิทธิ์เพลง

ไฟล์ใน `music/` เป็นเพลงที่มีลิขสิทธิ์ของศิลปิน ("รักที่ปลอดภัย" และ "A Thousand Years" piano cover)
ถ้า repo เป็น public หรือเว็บเปิดสาธารณะ ควรตรวจสิทธิ์การใช้ก่อน หรือไม่ commit ไฟล์เพลงและใช้เพลงที่มีสิทธิ์แทน
