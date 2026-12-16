---
name: code-lyric-3d
description: >-
  สร้างและเรนเดอร์คลิปเนื้อเพลงสไตล์พิมพ์โค้ด 3D (Code-Lyric 3D MV) แนวตั้ง 9:16 และแนวนอน 16:9 ภาพลื่น 60fps พร้อมเสียงคีย์บอร์ดเมคานิคอล รองรับการผสม 5 ภาษาแบบ Polyglot ทั้ง 5 ภาษาพูด (ไทย · อังกฤษ · ญี่ปุ่น · เกาหลี · จีน) และ 5 ภาษาโค้ด (TypeScript · Python · Rust · Go · C++) ครบ 3 สไตล์: Spark (พื้นดำเรืองแสง เงาสะท้อนพื้น กล้องกระตุก ประกายไฟพุ่ง), Velvet (กระจกรถกลางสายฝน โบเก้ f/1.4 คุมโทนหรู 3 สี ฉากจบ Crane Pull-Back), และ Sunset (โทน Sunset x Teal-Crimson มุมกล้อง Macro โบเก้จัด) ใช้เมื่อผู้ใช้ส่งไฟล์เพลง เนื้อเพลง หรือขอทำคลิปเนื้อเพลงแบบพิมพ์โค้ด 3D ลง TikTok, Reels, Shorts หรือ YouTube
---

# Code-Lyric 3D Video Studio Skill (5-Language Polyglot Edition)

สกิลสำหรับผลิตและเรนเดอร์วิดีโอเนื้อเพลงสไตล์พิมพ์โค้ด 3 มิติระดับไวรัล (`1080x1920` 9:16 หรือ `1920x1080` 16:9 ที่ 60fps) พร้อมเอฟเฟกต์แสงเรืองแสง 3D, เสียงคีย์บอร์ดเมคานิคอลซิงก์เป๊ะทุกตัวอักษร, การตัดคำระดับ Grapheme Cluster และ **โหมดผสม 5 ภาษาแบบ Polyglot**:
- **5 ภาษาพูด/ตัวอักษร (พร้อมฟอนต์และสีเรืองแสงแยกชัด):** ไทย (`TH`) · อังกฤษ (`EN`) · ญี่ปุ่น (`JP`) · เกาหลี (`KR`) · จีน (`ZH`)
- **5 ภาษาเขียนโปรแกรม (Syntax Highlighting ครบ):** TypeScript/JS · Python · Rust · Go · C++

## 1. เลือกสไตล์ Preset ให้ตรงอารมณ์เพลง

อ่านรายละเอียดสีและมุมกล้องเต็มได้ใน [presets.md](./references/presets.md):

| Preset | อารมณ์และเอกลักษณ์ | เหมาะกับเพลง |
| :--- | :--- | :--- |
| **`spark`** | พื้นดำสนิท ฟอนต์หนาเรืองแสงฟุ้ง + **เงาสะท้อนพื้นคมชัด** + **กล้องกระตุกตามจังหวะพิมพ์** + **ประกายไฟพุ่ง** | Pop, Hip-Hop, EDM, ท่อนฮุกมันส์ๆ |
| **`velvet`** | ฟีลกระจกรถกลางสายฝน + **โบเก้ไฟเมือง f/1.4** + โทนหรู 3 สี (`Velvet Rose` · `Rain-Ice` · `Warm Champagne`) + **ฉากจบ Crane Pull-Back** + เสียงฝนพรำ | R&B, Lo-Fi, เพลงเศร้า/คิดถึง, ขับรถกลางคืน |
| **`sunset`** | โทน **Sunset × Teal-Crimson** + **มุมกล้อง Macro เอียงจัด โบเก้ตื้นลึกชัด** + แสงแฟลร์ส้มทอง Anamorphic | เพลงรักอบอุ่น, City Pop, J-Pop, K-Pop, C-Pop |
| **`sakura`** | **Tri-Color OLED** โทนชมพูโรส × ทองแชมเปญ × ฟ้ามิ้นต์ บนพื้นดำสนิท + เงาสะท้อนพื้นคมชัด + Crane Pull-Back | เพลงโรแมนติก, อนิเมะ, J-Pop, K-Pop |
| **`arctic`** | **Tri-Color OLED** โทนฟ้าไอซ์ × ทอง × ม่วง บนพื้นดำสนิท + เงาสะท้อนพื้นคมชัด + Crane Pull-Back | Chill, Electronic, เพลงกลางคืนสไตล์คลีนล้ำ |

หากผู้ใช้ไม่ได้ระบุสไตล์ ให้เลือก Preset ที่เข้ากับอารมณ์เพลงโดยอัตโนมัติ (หรือถามสั้นๆ หากเพลงก้ำกึ่ง)

---

## 2. ขั้นตอนการทำงาน (End-to-End Workflow)

### ขั้นที่ 1: ตรวจสอบเครื่องมือและฟอนต์ครบ 5 ภาษา (TH / EN / JP / KR / ZH)
ก่อนเรนเดอร์ครั้งแรกในเครื่อง/VM ให้ตรวจสอบว่ามี `ffmpeg`, ฟอนต์ไทย/โค้ด/CJK (ญี่ปุ่น-เกาหลี-จีน) และ Playwright พร้อมใช้งาน:

```bash
which ffmpeg || (sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg fonts-thai-tlwg fonts-jetbrains-mono fonts-noto-core fonts-noto-cjk)
python3 -c "import playwright" 2>/dev/null || pip install -q playwright
```

### ขั้นที่ 2: เตรียมเนื้อเพลงแบบ Code-Metaphor ผสม 5 ภาษา และซิงก์เวลา (`timeline.json`)
1. อ่านคู่มือการแต่งโค้ด-เนื้อเพลงใน [code_metaphors.md](./references/code_metaphors.md) แล้วแปลงเนื้อเพลงแต่ละท่อนให้เป็นบรรทัดโค้ดสั้นๆ (ยาว 18–34 ตัวอักษร/บรรทัด)
   - **โหมดผสม 5 ภาษา (Default Signature):** สลับไวยากรณ์โค้ดระหว่าง **TypeScript · Python · Rust · Go · C++** ตามอารมณ์แต่ละท่อน และสามารถผสานคำร้อง/อารมณ์ได้ครบทั้ง **ไทย · อังกฤษ · ญี่ปุ่น · เกาหลี · จีน** (ถ้าผู้ใช้ระบุว่าต้องการภาษาเดียว ให้ใช้ตามที่ผู้ใช้ขอ)
2. กรณีผู้ใช้ส่งไฟล์ `.lrc` หรือ `.srt` มา สามารถปรับข้อความเป็นสไตล์โค้ดแล้วคง timestamp เดิม หรือส่ง `.lrc`/`.srt` เข้าสคริปต์โดยตรงก็ได้
3. กรณีผู้ใช้ส่งไฟล์เสียง (`.mp3`/`.wav`/`.m4a`) โดยไม่มีเวลา:
   - หากต้องการซิงก์คำร้องอัตโนมัติ ให้ใช้ Whisper (`faster-whisper` / `whisper` ถ้าติดตั้งได้) หรือวัดความยาวคลิปด้วย `ffprobe` แล้วจัดจังหวะ `start`/`end` ให้สอดคล้องกับช่วงท่อนร้องที่ผู้ใช้ระบุ (`--audio-offset` สำหรับตัดเริ่มที่ท่อนฮุก)
4. บันทึกไฟล์ `timeline.json` (รูปแบบตาม [code_metaphors.md](./references/code_metaphors.md))

### ขั้นที่ 3: เรนเดอร์วิดีโอด้วยเอนจิน 3D (`render_code_lyric.py`)
เรียก `get_skill_resources` สำหรับสกิล `code-lyric-3d` เพื่อดึงไฟล์ `["scripts/engine.html", "scripts/generate_sfx.py", "scripts/render_code_lyric.py"]` แล้วบันทึกทั้ง 3 ไฟล์ลงในโฟลเดอร์เดียวกัน (เช่น `scratch/code_lyric_engine/`) จากนั้นรันคำสั่ง:

- **โหมดเรนเดอร์จริง (Final 60fps Full HD 9:16):**
```bash
python3 scratch/code_lyric_engine/render_code_lyric.py \
  --timeline timeline.json \
  --audio song.mp3 \
  --audio-offset 0 \
  --preset spark \
  --aspect 9:16 \
  --resolution 1080p \
  --fps 60 \
  --sfx thock \
  --sfx-volume 0.38 \
  --preview-frames ./qa_frames \
  --out ./output_code_lyric.mp4
```

- **โหมดเช็กงานด่วน (Draft 30fps 720p — เร็วกว่า ~4 เท่า):**
เปลี่ยนเป็น `--resolution 720p --fps 30` เพื่อตรวจสอบจังหวะและฟอนต์ก่อนเรนเดอร์จริง 60fps

- **ตัวเลือกเสริมสำคัญ:**
  - `--preset`: `spark` | `velvet` | `sunset`
  - `--aspect`: `9:16` (TikTok/Reels/Shorts) | `16:9` (YouTube/Desktop)
  - `--sfx`: `thock` (ทุ้มแน่น) | `creamy` (นุ่มละมุน) | `clicky` (คมชัด) | `none`
  - `--title` / `--subtitle`: แสดงชื่อไฟล์โค้ดเล็กๆ ด้านบนใน Safe Zone (เว้นว่างได้หากต้องการจอคลีนสุดๆ)
  - `--font-size`: ปรับขนาดฟอนต์พื้นฐานหากบรรทัดยาวเป็นพิเศษ

### ขั้นที่ 4: ตรวจสอบคุณภาพภาพและเสียง (Visual & Audio QA)
1. **ตรวจภาพนิ่ง:** เปิดดูภาพใน `--preview-frames` (`frame_25pct.png`, `frame_55pct.png`, `frame_88pct.png`) ด้วย `view_file` เพื่อเช็กว่า:
   - สระและวรรณยุกต์ภาษาไทยแสดงครบ ไม่เป็นกล่องสี่เหลี่ยม ไม่ซ้อนทับผิดตำแหน่ง
   - ตัวอักษรไม่ล้นออกนอกเฟรม และอยู่ใน Safe Zone (ไม่โดน UI TikTok/Reels บัง)
   - เอฟเฟกต์ประจำ Preset ทำงานชัด (เงาสะท้อน+ประกายไฟใน `spark`, ฝน+โบเก้+Crane Pull-Back ใน `velvet`, โบเก้มาโคร+แฟลร์ใน `sunset`)
2. **ตรวจไฟล์วิดีโอ:** ยืนยันด้วย `ffprobe` ว่าไฟล์ `.mp4` มีทั้ง video stream (`h264`, `yuv420p`) และ audio stream (`aac`) และขนาดไฟล์ปกติ

```bash
ffprobe -v error -show_entries format=duration,size -show_streams -of compact ./output_code_lyric.mp4
```

## 3. สิ่งที่ต้องส่งมอบให้ผู้ใช้
เมื่อเรนเดอร์เสร็จ ให้สรุปสั้นกระชับพร้อมลิงก์ไฟล์วิดีโอ `.mp4` (ระบุความละเอียด, FPS, Preset ที่ใช้, ความยาว และตัวอย่างเฟรมสำคัญหากช่วยยืนยันคุณภาพได้)
