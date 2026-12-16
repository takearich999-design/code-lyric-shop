export type ThemeId = 'spark' | 'velvet' | 'sunset' | 'sakura' | 'arctic';

export interface Product {
  id: string;
  slug: string;
  isBundle?: boolean;
  themeId: ThemeId | 'full-pack';
  name: { th: string; en: string };
  tagline: { th: string; en: string };
  description: { th: string; en: string };
  price: number;
  compareAtPrice?: number;
  badge?: { th: string; en: string };
  swatches: string[];
  supportedApps: string[];
  features: { th: string[]; en: string[] };
  zipFileName: string;
  /** แปะลิงก์ Stripe Payment Link (เช่น https://buy.stripe.com/...) เพื่อเปิดรับ PromptPay + บัตร + Apple Pay + Google Pay อัตโนมัติ */
  stripePaymentLink?: string;
}

/**
 * =========================================================================
 * ตั้งค่าร้านค้าของคุณที่นี่จุดเดียว (Single-File Store Config)
 * =========================================================================
 * 1) โหมด PromptPay ตรง (ค่าธรรมเนียม 0%): แก้ promptPayId, accountName, lineOaId
 * 2) โหมด Stripe (PromptPay + บัตร + Apple Pay + Google Pay แบบในรูป):
 *    สร้าง Payment Link ใน Stripe Dashboard แล้วแปะใน stripePaymentLink ของแต่ละสินค้า
 */
export const STORE_CONFIG = {
  brandName: 'CodeLyric.',
  // 'hybrid' = แสดงทั้ง PromptPay QR ตรง และปุ่ม Stripe (ถ้าใส่ลิงก์ไว้) | 'stripe' = เด้งไปหน้า Stripe ทันที
  paymentMode: 'hybrid' as 'hybrid' | 'promptpay' | 'stripe',
  // ใส่เบอร์มือถือ 10 หลัก (เช่น 0812345678) หรือเลขบัตรประชาชน 13 หลัก สำหรับสร้าง QR PromptPay แท้
  promptPayId: '0812345678',
  promptPayDisplay: '081-234-5678',
  accountName: 'ชื่อบัญชีร้านของคุณ (ตั้งค่าใน src/config/store.ts)',
  // ตั้งค่า LINE OA หรือแชตสำหรับรับสลิปและส่งไฟล์ ZIP สกิลให้ลูกค้า
  lineOaId: '@codelyric3d',
  lineOaUrl: 'https://line.me/R/ti/p/@codelyric3d',
  contactEmail: 'hello@codelyric.studio',
  // ตั้งเป็น false เมื่อใส่เบอร์ PromptPay หรือ Stripe Payment Link จริงแล้ว
  isPlaceholderPayment: true,
};

export const PRODUCTS: Product[] = [
  {
    id: 'full-pack',
    slug: 'code-lyric-full-pack',
    isBundle: true,
    themeId: 'full-pack',
    name: {
      th: 'Code-Lyric 3D — Full Pack (5 Themes)',
      en: 'Code-Lyric 3D — Full Pack (5 Themes)',
    },
    tagline: {
      th: 'ครบทั้ง 5 ธีม + โหมด 5 ภาษา Polyglot (คุ้มสุด)',
      en: 'All 5 Themes + 5-Language Polyglot Mode',
    },
    description: {
      th: 'ครบทั้ง 5 ธีม OLED & Rainy Bokeh พร้อมเสียงพิมพ์ทอกกี้ ไม่มีลายน้ำ รองรับ 5 ภาษาพูด (ไทย/อังกฤษ/ญี่ปุ่น/เกาหลี/จีน) และ 5 ภาษาโค้ด ทั้งคอมและมือถือ',
      en: 'All 5 OLED & Rainy Bokeh themes with thocky mechanical SFX, watermark-free 60fps render, 5 spoken scripts & 5 coding languages.',
    },
    price: 119,
    compareAtPrice: 195,
    badge: { th: 'คุ้มสุด', en: 'Best Value' },
    swatches: ['#4ade80', '#ff5e8a', '#fb923c', '#f472b6', '#7dd3fc'],
    supportedApps: ['Antigravity', 'Claude Code', 'Codex', 'Cursor'],
    features: {
      th: [
        'ครบทุกธีม: Spark, Velvet, Sunset, Sakura, Arctic',
        'รองรับ 5 ภาษาผสมกัน (ไทย · EN · JP · KR · ZH) + 5 ภาษาโค้ด',
        'เรนเดอร์ 60fps ไร้ลายน้ำ ทั้งแนวตั้ง 9:16 และแนวนอน 16:9',
        'เสียงคีย์บอร์ดทอกกี้/ครีมมี่ซิงก์อัตโนมัติ + อัปเดตฟรีตลอดชีพ',
      ],
      en: [
        'Includes all 5 themes: Spark, Velvet, Sunset, Sakura, Arctic',
        '5-language Polyglot mix (TH · EN · JP · KR · ZH) + 5 code syntaxes',
        '60fps watermark-free render in both 9:16 vertical & 16:9 widescreen',
        'Auto-synced thocky/creamy mechanical SFX + lifetime free updates',
      ],
    },
    zipFileName: 'code-lyric-full-pack.zip',
  },
  {
    id: 'spark',
    slug: 'code-lyric-spark',
    themeId: 'spark',
    name: {
      th: 'Code-Lyric 3D — Spark',
      en: 'Code-Lyric 3D — Spark',
    },
    tagline: {
      th: 'พื้นดำ OLED เงาสะท้อนคมชัด ประกายไฟพุ่ง',
      en: 'Obsidian OLED Mirror Reflection & Sparks',
    },
    description: {
      th: 'พื้นดำสนิท OLED ฟอนต์หนาเรืองแสงฟุ้งพร้อมเงาสะท้อนพื้นคมชัด กล้องกระตุกตามจังหวะพิมพ์ ประกายไฟพุ่ง รองรับ 5 ภาษา ไม่มีลายน้ำ',
      en: 'Pure OLED black with bold neon bloom, crisp floor mirror reflection, kinetic camera kick, and gravity spark particles.',
    },
    price: 39,
    swatches: ['#4ade80', '#38bdf8', '#c084fc'],
    supportedApps: ['Antigravity', 'Claude Code', 'Codex'],
    features: {
      th: [
        'เงาสะท้อนพื้นกระจกดำคมชัดใต้บรรทัดที่กำลังพิมพ์',
        'กล้องกระตุกไมโคร + ประกายไฟพุ่งออกจากเคอร์เซอร์ทุกตัวอักษร',
        'รองรับ 5 ภาษา + เสียงพิมพ์เมคานิคอลซิงก์เป๊ะ',
      ],
      en: [
        'Crisp black-glass floor mirror reflection under the active line',
        'Kinetic micro camera kick + gravity spark burst per keystroke',
        '5-language Polyglot support + synced mechanical SFX',
      ],
    },
    zipFileName: 'code-lyric-spark.zip',
  },
  {
    id: 'velvet',
    slug: 'code-lyric-velvet',
    themeId: 'velvet',
    name: {
      th: 'Code-Lyric 3D — Velvet',
      en: 'Code-Lyric 3D — Velvet',
    },
    tagline: {
      th: 'กระจกรถกลางสายฝน โบเก้ f/1.4 + Crane Pull-Back',
      en: 'Rainy Night f/1.4 Bokeh + Crane Pull-Back',
    },
    description: {
      th: 'ฟีลมองออกนอกกระจกรถกลางสายฝน โบเก้ไฟเมือง f/1.4 คุมโทนหรู 3 สี Velvet Rose · Rain-Ice · Warm Champagne พร้อมฉากจบ Crane Pull-Back',
      en: 'Rainy car window vibe with f/1.4 city bokeh, luxury 3-color palette, soft rain ambience, and smooth Crane Pull-Back outro.',
    },
    price: 39,
    swatches: ['#ff5e8a', '#7dd3fc', '#fde68a'],
    supportedApps: ['Antigravity', 'Claude Code', 'Codex'],
    features: {
      th: [
        'คุมโทนหรู 3 สี: Velvet Rose · Rain-Ice · Warm Champagne',
        'ฉากจบ Crane Pull-Back ค่อยๆ ถอยมุมกว้างโชว์โค้ดทั้งหน้า',
        'ผสมเสียงฝนพรำ + คีย์บอร์ดครีมมี่อัตโนมัติ รองรับ 5 ภาษา',
      ],
      en: [
        'Luxury 3-color palette: Velvet Rose · Rain-Ice · Warm Champagne',
        'Cinematic Crane Pull-Back outro revealing the full code poem',
        'Built-in gentle rain ambience + creamy keystroke SFX',
      ],
    },
    zipFileName: 'code-lyric-velvet.zip',
  },
  {
    id: 'sunset',
    slug: 'code-lyric-sunset',
    themeId: 'sunset',
    name: {
      th: 'Code-Lyric 3D — Sunset',
      en: 'Code-Lyric 3D — Sunset',
    },
    tagline: {
      th: 'โทน Sunset × Teal-Crimson มุมกล้อง Macro โบเก้จัด',
      en: 'Sunset × Teal-Crimson Extreme Macro DoF',
    },
    description: {
      th: 'ทำคลิปเนื้อเพลงพิมพ์โค้ดโทน Sunset × Teal-Crimson มุมกล้อง Macro โบเก้จัด แสงแฟลร์ส้มทอง Anamorphic รองรับทั้ง 9:16 และ 16:9',
      en: 'Sunset amber, deep teal, and crimson palette with heavy macro tilt-shift DoF and warm anamorphic cursor flare.',
    },
    price: 39,
    swatches: ['#fb923c', '#2dd4bf', '#f43f5e'],
    supportedApps: ['Antigravity', 'Claude Code', 'Codex'],
    features: {
      th: [
        'มุมกล้อง Macro โฟกัสตื้นลึกชัด เบลอบรรทัดบน-ล่างละมุน',
        'แสงแฟลร์ส้มทอง Anamorphic วิ่งตามตำแหน่งเคอร์เซอร์',
        'เหมาะกับเพลงรัก City Pop / J-Pop / K-Pop / ไทย 5 ภาษา',
      ],
      en: [
        'Extreme Macro tilt-shift DoF with silky background line blur',
        'Warm golden anamorphic flare tracking the live cursor',
        'Perfect for warm Pop, City Pop, J-Pop, K-Pop & 5-language lyrics',
      ],
    },
    zipFileName: 'code-lyric-sunset.zip',
  },
  {
    id: 'sakura',
    slug: 'code-lyric-sakura',
    themeId: 'sakura',
    name: {
      th: 'Code-Lyric 3D — Sakura',
      en: 'Code-Lyric 3D — Sakura',
    },
    tagline: {
      th: 'ชมพูโรส × ทองแชมเปญ × ฟ้ามิ้นต์ บนพื้นดำ OLED',
      en: 'Rose Pink × Champagne Gold × Mint OLED',
    },
    description: {
      th: 'โทนชมพูโรส × ทองแชมเปญ × ฟ้ามิ้นต์ บนพื้นดำสนิท OLED พร้อมเงาสะท้อนพื้น เสียงพิมพ์ทอกกี้เบาๆ ไม่มีลายน้ำ รองรับ 5 ภาษา',
      en: 'Tri-Color OLED Sakura Rose, Champagne Gold, and Mint Cyan on pitch-black background with crisp floor reflection.',
    },
    price: 39,
    swatches: ['#f472b6', '#fbbf24', '#5eead4'],
    supportedApps: ['Antigravity', 'Claude Code', 'Codex'],
    features: {
      th: [
        'Tri-Color OLED คมจัด: Sakura Rose · Champagne · Mint Cyan',
        'พื้นดำสนิทพร้อมเงาสะท้อนกระจก + Crane Pull-Back ตอนจบ',
        'เสียงพิมพ์ทอกกี้เบาๆ ไม่กลบเสียงร้อง ไร้ลายน้ำ 100%',
      ],
      en: [
        'Tri-Color OLED glow: Sakura Rose · Champagne Gold · Mint Cyan',
        'Pitch-black OLED floor reflection + smooth Crane Pull-Back',
        'Subtle thocky mechanical clicks, 100% watermark-free',
      ],
    },
    zipFileName: 'code-lyric-sakura.zip',
  },
  {
    id: 'arctic',
    slug: 'code-lyric-arctic',
    themeId: 'arctic',
    name: {
      th: 'Code-Lyric 3D — Arctic',
      en: 'Code-Lyric 3D — Arctic',
    },
    tagline: {
      th: 'ฟ้าไอซ์ × ทอง × ม่วงลาเวนเดอร์ บนพื้นดำ OLED',
      en: 'Ice Blue × Gold × Lavender Tri-Color OLED',
    },
    description: {
      th: 'โทนฟ้าไอซ์ × ทอง × ม่วง บนพื้นดำสนิท OLED มุมกล้อง 3D ลึกชัด เงาสะท้อนพื้นคม เสียงพิมพ์ทอกกี้เบาๆ ไม่มีลายน้ำ รองรับ 5 ภาษา',
      en: 'Tri-Color OLED Ice Blue, Warm Gold, and Lavender on pure OLED black with crisp mirror floor and 5-language support.',
    },
    price: 39,
    swatches: ['#7dd3fc', '#fde047', '#c084fc'],
    supportedApps: ['Antigravity', 'Claude Code', 'Codex'],
    features: {
      th: [
        'Tri-Color OLED เย็นล้ำ: Ice Blue · Warm Gold · Lavender',
        'พื้นดำสนิทพร้อมเงาสะท้อนกระจกดำ + ฟอนต์หนาเรืองแสง',
        'รองรับ 5 ภาษาพูด + 5 ภาษาโค้ด ทั้งคอมและมือถือ',
      ],
      en: [
        'Crisp Tri-Color OLED: Ice Blue · Warm Gold · Electric Lavender',
        'Pure OLED black mirror reflection + bold glowing typography',
        'Full 5-language Polyglot + 5 coding language syntax support',
      ],
    },
    zipFileName: 'code-lyric-arctic.zip',
  },
];
