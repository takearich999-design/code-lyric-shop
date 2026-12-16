import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Globe,
  Moon,
  ShoppingBag,
  Sparkles,
  Sun,
  Terminal,
  Zap,
} from 'lucide-react';
import { PRODUCTS, STORE_CONFIG, type Product } from './config/store';
import { CodeLyricPreview } from './components/CodeLyricPreview';
import { DemoModal } from './components/DemoModal';
import { CheckoutModal } from './components/CheckoutModal';

type FilterType = 'all' | 'bundle' | 'single';

const FAQ_ITEMS = [
  {
    q: {
      th: 'ซื้อแล้วได้ไฟล์อะไรบ้าง และใช้งานยังไง?',
      en: 'What files do I get and how do I install them?',
    },
    a: {
      th: 'คุณจะได้รับไฟล์ ZIP ของสกิล (ประกอบด้วย SKILL.md, เอนจินเรนเดอร์ 3D, ตัวสังเคราะห์เสียงคีย์บอร์ดทอกกี้ และคู่มือภาษาไทย) เพียงวางโฟลเดอร์ลงใน Antigravity, Claude Code, Codex หรือ Cursor แล้วส่งไฟล์เพลง/เนื้อเพลง สั่งให้ AI เรนเดอร์เป็น MP4 60fps ได้ทันที',
      en: 'You receive a complete skill ZIP (SKILL.md, 3D rendering engine, thocky keyboard SFX synthesizer, and setup guide). Drop it into Antigravity, Claude Code, Codex, or Cursor, attach your song, and render 60fps MP4 videos right away.',
    },
  },
  {
    q: {
      th: 'รองรับภาษาไทยและ 5 ภาษาผสมกันจริงไหม สระลอยหรือเปล่า?',
      en: 'Does it really support Thai and 5 languages mixed without broken vowels?',
    },
    a: {
      th: 'รองรับเต็ม 100% ครับ เอนจินใช้การตัดคำระดับ Grapheme Cluster ทำให้สระและวรรณยุกต์ภาษาไทยพิมพ์ติดตัวอักษรเป๊ะไม่หลุดลอย พร้อมรองรับ 5 ภาษาพูด (ไทย · อังกฤษ · ญี่ปุ่น · เกาหลี · จีน) และ 5 ภาษาโค้ด (TS · Python · Rust · Go · C++) ในคลิปเดียว',
      en: 'Yes! Our engine uses native Grapheme Cluster segmentation so Thai tone marks never detach, and natively highlights 5 spoken scripts (TH, EN, JP, KR, ZH) plus 5 coding languages (TS, Python, Rust, Go, C++).',
    },
  },
  {
    q: {
      th: 'คลิปที่เรนเดอร์ออกมามีลายน้ำไหม? นำไปลง TikTok / Reels สร้างรายได้ได้หรือเปล่า?',
      en: 'Are exported videos watermark-free and safe for TikTok / Reels monetization?',
    },
    a: {
      th: 'ไม่มีลายน้ำ 100% ครับ เรนเดอร์ออกเป็นไฟล์ H.264 Full HD 1080×1920 (9:16) หรือ 1920×1080 (16:9) 60fps คุณสามารถนำไปโพสต์ลง TikTok, IG Reels, YouTube Shorts หรือรับทำคลิปให้ลูกค้าได้เต็มที่',
      en: '100% watermark-free Full HD 60fps MP4 in both 9:16 vertical and 16:9 widescreen. Ready for TikTok, Reels, Shorts, and commercial client work.',
    },
  },
  {
    q: {
      th: 'จ่าย 39 บาท หรือ Full Pack 119 บาท เป็นรายเดือนหรือจ่ายครั้งเดียว?',
      en: 'Is 39 THB / 119 THB a subscription or a one-time payment?',
    },
    a: {
      th: 'จ่ายครั้งเดียวจบ ไม่มีรายเดือนครับ ใช้เรนเดอร์กี่เพลงก็ได้ไม่จำกัด และสำหรับ Full Pack 119 บาท ได้ครบทั้ง 5 ธีม ประหยัดไป 76 บาท พร้อมรับอัปเดตฟรี',
      en: 'One-time payment only — no subscriptions, unlimited renders, and lifetime free updates on the 119 THB Full Pack.',
    },
  },
];

export default function App() {
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const [dark, setDark] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [demoProduct, setDemoProduct] = useState<Product | null>(null);
  const [checkoutProduct, setCheckoutProduct] = useState<Product | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const filteredProducts = PRODUCTS.filter((p) => {
    if (filter === 'bundle') return !!p.isBundle;
    if (filter === 'single') return !p.isBundle;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#090c12] dark:text-slate-100">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090c12]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Brand */}
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
              <Code2 className="h-4.5 w-4.5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {STORE_CONFIG.brandName}
            </span>
          </a>

          {/* Center Nav */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <a
              href="#shop"
              className="rounded-lg bg-slate-100 px-3.5 py-1.5 text-sm font-semibold text-slate-900 dark:bg-slate-800 dark:text-white"
            >
              {lang === 'th' ? 'Shop' : 'Shop'}
            </a>
            <a
              href="#how-it-works"
              className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {lang === 'th' ? 'วิธีติดตั้ง & ใช้งาน' : 'How It Works'}
            </a>
            <a
              href="#faq"
              className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {lang === 'th' ? 'คำถามที่พบบ่อย' : 'FAQ'}
            </a>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              id="lang-toggle-btn"
              type="button"
              onClick={() => setLang((l) => (l === 'th' ? 'en' : 'th'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Toggle language"
            >
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span className={lang === 'th' ? 'text-blue-600 dark:text-blue-400' : 'opacity-60'}>TH</span>
              <span className="opacity-35">/</span>
              <span className={lang === 'en' ? 'text-blue-600 dark:text-blue-400' : 'opacity-60'}>EN</span>
            </button>

            <button
              id="theme-toggle-btn"
              type="button"
              onClick={() => setDark((d) => !d)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle color mode"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-12">
        {/* Clean Editorial Shop Hero */}
        <section id="shop" className="mb-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                {lang === 'th' ? 'Code-Lyric 3D Shop' : 'Code-Lyric 3D Shop'}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                {lang === 'th'
                  ? 'ชุดสกิลทำคลิปเนื้อเพลง 3D พื้นดำ OLED 5 ธีม เสียงพิมพ์ทอกกี้เบาๆ ไม่มีลายน้ำ รองรับ 5 ภาษาผสมกัน (ไทย · อังกฤษ · ญี่ปุ่น · เกาหลี · จีน) ทั้งคอมและมือถือ เริ่มต้น 39 บาท ชำระเงินด้วย PromptPay'
                  : '5-theme OLED & Rainy Bokeh 3D code-lyric AI skill packs with thocky mechanical SFX, watermark-free 60fps output, and 5-language Polyglot support. Starting at ฿39 via PromptPay.'}
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
              {(
                [
                  { id: 'all', th: 'ทั้งหมด (6)', en: 'All (6)' },
                  { id: 'bundle', th: 'แพ็กคุ้มสุด', en: 'Full Pack' },
                  { id: 'single', th: 'แยกธีม 39฿', en: 'Single ฿39' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  id={`filter-${tab.id}`}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    filter === tab.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab[lang]}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Column Product Card Grid */}
        <section aria-label="Skill products" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              id={`product-card-${product.id}`}
              className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900 ${
                product.isBundle
                  ? 'border-blue-500/80 shadow-md ring-1 ring-blue-500/20 dark:border-blue-500/70'
                  : 'border-slate-200/90 shadow-sm dark:border-slate-800'
              }`}
            >
              {/* Live Animated 3D Preview Stage */}
              <div
                className="relative cursor-pointer overflow-hidden bg-[#020308]"
                onClick={() => setDemoProduct(product)}
              >
                <CodeLyricPreview
                  themeId={product.themeId}
                  compact
                  swatches={product.swatches}
                />

                {product.badge && (
                  <span className="absolute left-3 top-3 z-30 inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    <Sparkles className="h-3 w-3" />
                    {product.badge[lang]}
                  </span>
                )}
              </div>

              {/* Card Content */}
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {product.name[lang]}
                </h2>
                <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {product.description[lang]}
                </p>

                {/* Supported Apps Tags */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {product.supportedApps.map((app) => (
                    <span
                      key={app}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {app}
                    </span>
                  ))}
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                    5-Lang
                  </span>
                </div>

                {/* Price + Demo Row */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="text-lg font-bold text-slate-900 dark:text-white">
                      {product.price} {lang === 'th' ? 'บาท' : 'THB'}
                    </span>
                    {product.compareAtPrice && (
                      <>
                        <span className="text-xs text-slate-400 line-through">
                          {product.compareAtPrice} {lang === 'th' ? 'บาท' : ''}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          {lang === 'th'
                            ? `ประหยัด ${product.compareAtPrice - product.price} บาท`
                            : `Save ฿${product.compareAtPrice - product.price}`}
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    id={`demo-btn-${product.id}`}
                    type="button"
                    onClick={() => setDemoProduct(product)}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    {lang === 'th' ? 'ดูตัวอย่าง' : 'Preview'}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Primary CTA */}
                <button
                  id={`buy-btn-${product.id}`}
                  type="button"
                  onClick={() => setCheckoutProduct(product)}
                  className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {lang === 'th'
                    ? `ชำระเงิน PromptPay · ${product.price} บาท`
                    : `Buy with PromptPay · ฿${product.price}`}
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* How It Works (3 crisp steps) */}
        <section id="how-it-works" className="mt-16 scroll-mt-24">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {lang === 'th' ? 'ใช้งานง่ายใน 3 ขั้นตอน' : 'Ready to Render in 3 Simple Steps'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {lang === 'th'
                ? 'ไม่ต้องตั้งค่าโปรแกรมตัดต่อเอง แค่ลงสกิลแล้วแนบไฟล์เพลงให้ AI เรนเดอร์ 60fps'
                : 'No manual video editing needed — install the skill once, attach any track, and export 60fps.'}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: ShoppingBag,
                step: '01',
                title: { th: 'เลือกธีมและสแกน PromptPay', en: 'Pick a Theme & Scan PromptPay' },
                desc: {
                  th: 'เลือกธีมที่ชอบ (39 บาท) หรือ Full Pack ครบ 5 ธีม (119 บาท) สแกน QR โอนยอดพอดีและส่งสลิปรับไฟล์ ZIP ทันที',
                  en: 'Choose any single theme (฿39) or the 5-theme Full Pack (฿119), scan the dynamic PromptPay QR, and receive the ZIP.',
                },
              },
              {
                icon: Terminal,
                step: '02',
                title: { th: 'ติดตั้งลง Antigravity / AI App', en: 'Install into Antigravity / AI App' },
                desc: {
                  th: 'แตกไฟล์วางโฟลเดอร์สกิลลง Antigravity, Claude Code, Codex หรือ Cursor (มีคู่มือภาพทีละขั้นในไฟล์ ZIP)',
                  en: 'Drop the skill folder into Antigravity, Claude Code, Codex, or Cursor with the included step-by-step guide.',
                },
              },
              {
                icon: Zap,
                step: '03',
                title: { th: 'ส่งเพลงแล้วเรนเดอร์ 60fps ไร้ลายน้ำ', en: 'Drop Your Song & Export 60fps' },
                desc: {
                  th: 'แนบไฟล์เพลง .mp3/.wav หรือเนื้อเพลง เลือกโหมด 5 ภาษา สั่งเรนเดอร์ได้ทั้ง 9:16 TikTok/Reels และ 16:9 YouTube',
                  en: 'Attach your .mp3/.wav or lyrics, mix up to 5 languages, and render watermark-free 9:16 or 16:9 MP4s.',
                },
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-code-5lang text-xs font-bold text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                    {item.title[lang]}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.desc[lang]}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Included 5-Language Polyglot Banner */}
        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'th'
                  ? 'ทุกแพ็กรองรับ 5 ภาษาพูด + 5 ภาษาโค้ดแบบ Polyglot ในตัว'
                  : 'Every Pack Includes Built-In 5-Language Polyglot Engine'}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {lang === 'th'
                  ? 'ไทย · English · 日本語 · 한국어 · 中文 ผสานไวยากรณ์ TypeScript · Python · Rust · Go · C++ พร้อมเสียงคีย์บอร์ดทอกกี้'
                  : 'Thai · English · Japanese · Korean · Chinese with TypeScript · Python · Rust · Go · C++ syntax highlighting.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['ไทย', 'EN', '日本語', '한국어', '中文'].map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section id="faq" className="mt-16 scroll-mt-24">
          <h2 className="mb-5 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
            {lang === 'th' ? 'คำถามที่พบบ่อย' : 'Frequently Asked Questions'}
          </h2>
          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800/60"
                  >
                    <span>{item.q[lang]}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.a[lang]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
          <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
            <Code2 className="h-4 w-4 text-blue-600" />
            <span>{STORE_CONFIG.brandName} © 2026</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#shop" className="hover:text-slate-900 dark:hover:text-white">
              Shop
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white">
              {lang === 'th' ? 'วิธีใช้งาน' : 'Guide'}
            </a>
            <a
              href={STORE_CONFIG.lineOaUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900 dark:hover:text-white"
            >
              LINE: {STORE_CONFIG.lineOaId}
            </a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <DemoModal
        product={demoProduct}
        lang={lang}
        onClose={() => setDemoProduct(null)}
        onBuy={(p) => setCheckoutProduct(p)}
      />
      <CheckoutModal
        product={checkoutProduct}
        lang={lang}
        onClose={() => setCheckoutProduct(null)}
      />
    </div>
  );
}
