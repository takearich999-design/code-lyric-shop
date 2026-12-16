# Code-Lyric 3D Shop (5 Themes · 5 Languages · 39 THB Storefront)

หน้าร้านขาย AI Skill **Code-Lyric 3D (5 ธีม · 5 ภาษา Polyglot)** สร้างด้วย React + Vite + TypeScript + Tailwind CSS v4 พร้อมพรีวิว 3D เคลื่อนไหวจริงในทุกการ์ด, ระบบสร้าง **PromptPay QR แท้ (EMVCo + CRC-16)**, รองรับ **Stripe Payment Links (PromptPay + บัตร + Apple Pay + Google Pay)** และสคริปต์แพ็กไฟล์ ZIP สินค้าดิจิทัลแยกขายครบทั้ง 6 แพ็ก

## ตั้งค่ารับเงินจริงใน 1 นาที (`src/config/store.ts`)

เปิดไฟล์ `src/config/store.ts` แล้วแก้ไข 2 ส่วนตามช่องทางที่คุณต้องการ:

1. **รับเงิน PromptPay ตรง (ค่าธรรมเนียม 0%):**
   - `promptPayId`: ใส่เบอร์มือถือ 10 หลัก (เช่น `'0891234567'`) หรือเลขบัตรประชาชน 13 หลัก
   - `accountName`: ใส่ชื่อบัญชีที่แสดงให้ลูกค้าเห็น
   - `lineOaId` & `lineOaUrl`: ใส่ LINE OA ของร้านสำหรับรับสลิปและส่งไฟล์ ZIP
   - เปลี่ยน `isPlaceholderPayment: false`
2. **รับเงินอัตโนมัติผ่าน Stripe (PromptPay · บัตรเครดิต/เดบิต · Apple Pay · Google Pay):**
   - สมัคร [Stripe Thailand](https://stripe.com/th) → สร้าง **Payment Link** ราคา `39 THB` (5 ธีม) และ `119 THB` (Full Pack) พร้อมตั้งค่า Redirect URL ไปยังลิงก์ดาวน์โหลดไฟล์ ZIP หลังชำระเงินสำเร็จ
   - นำลิงก์ `https://buy.stripe.com/...` มาใส่ในฟิลด์ `stripePaymentLink` ของแต่ละสินค้าใน `src/config/store.ts`

## รันทดสอบและ Build

```bash
npm install
npm run dev       # รันดูหน้าร้านบนเครื่อง
npm run build     # สร้างไฟล์พร้อม Deploy ในโฟลเดอร์ dist/
```

## แพ็กไฟล์ ZIP สินค้าสำหรับส่งให้ลูกค้า (`skill-packs/`)

รันคำสั่งเดียวเพื่อสร้างไฟล์ `.zip` แยกธีมพร้อมคู่มือติดตั้งภาษาไทยครบทั้ง 6 รายการ:

```bash
python3 scripts/build_skill_packs.py
```

จะได้ไฟล์พร้อมส่งให้ลูกค้าในโฟลเดอร์ `skill-packs/`:
- `code-lyric-full-pack.zip` (119 บาท · ครบ 5 ธีม 5 ภาษา)
- `code-lyric-spark.zip` (39 บาท)
- `code-lyric-velvet.zip` (39 บาท)
- `code-lyric-sunset.zip` (39 บาท)
- `code-lyric-sakura.zip` (39 บาท)
- `code-lyric-arctic.zip` (39 บาท)

## Deploy ฟรี (Vercel / Cloudflare Pages / Netlify)

- **Vercel:** เชื่อม GitHub Repo `takearich999-design/code-lyric-shop` → Framework: Vite → กด Deploy (ฟรี)
- **Cloudflare Pages:** Build command `npm run build`, Output directory `dist` (ฟรี)
