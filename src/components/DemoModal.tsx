import React, { useState } from 'react';
import { X, Volume2, VolumeX, Smartphone, Monitor, ShoppingBag, Sparkles } from 'lucide-react';
import type { Product, ThemeId } from '../config/store';
import { CodeLyricPreview } from './CodeLyricPreview';

interface DemoModalProps {
  product: Product | null;
  lang: 'th' | 'en';
  onClose: () => void;
  onBuy: (product: Product) => void;
}

const THEME_OPTIONS: { id: ThemeId; label: string; dot: string }[] = [
  { id: 'spark', label: 'Spark', dot: '#4ade80' },
  { id: 'velvet', label: 'Velvet', dot: '#ff5e8a' },
  { id: 'sunset', label: 'Sunset', dot: '#fb923c' },
  { id: 'sakura', label: 'Sakura', dot: '#f472b6' },
  { id: 'arctic', label: 'Arctic', dot: '#7dd3fc' },
];

export const DemoModal: React.FC<DemoModalProps> = ({ product, lang, onClose, onBuy }) => {
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(
    product && product.themeId !== 'full-pack' ? product.themeId : 'sakura'
  );
  const [aspect, setAspect] = useState<'9:16' | '16:9'>('16:9');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [customLine, setCustomLine] = useState('');

  if (!product) return null;

  const activePreviewTheme: ThemeId | 'full-pack' =
    product.themeId === 'full-pack' ? selectedTheme : product.themeId;

  return (
    <div
      id="demo-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {product.name[lang]}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'th'
                ? 'พรีวิวโค้ด 3D แบบโต้ตอบจริง — ลองพิมพ์เนื้อเพลง 5 ภาษาหรือเปิดเสียงคีย์บอร์ดทอกกี้ได้เลย'
                : 'Live interactive 3D preview — test 5-language lyrics and thocky mechanical SFX'}
            </p>
          </div>
          <button
            id="demo-modal-close"
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close demo"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-5">
          {/* Controls bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {product.themeId === 'full-pack' ? (
                THEME_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTheme(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      selectedTheme === t.id
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.dot }} />
                    {t.label}
                  </button>
                ))
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  {lang === 'th' ? 'รองรับ 5 ภาษา (TH · EN · JP · KR · ZH)' : '5-Language Polyglot Ready'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setAspect('9:16')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    aspect === '9:16'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" /> 9:16
                </button>
                <button
                  type="button"
                  onClick={() => setAspect('16:9')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    aspect === '16:9'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" /> 16:9
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  soundEnabled
                    ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                {lang === 'th' ? (soundEnabled ? 'เสียงทอกกี้: เปิด' : 'ลองฟังเสียงพิมพ์') : soundEnabled ? 'SFX: On' : 'Try SFX'}
              </button>
            </div>
          </div>

          {/* Live 3D Preview Box */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#020308]">
            <CodeLyricPreview
              themeId={activePreviewTheme}
              compact={false}
              aspect={aspect}
              soundEnabled={soundEnabled}
              customLine={customLine}
              swatches={product.swatches}
            />
          </div>

          {/* Custom lyric test input */}
          <div className="mt-4">
            <label
              htmlFor="custom-lyric-input"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400"
            >
              {lang === 'th'
                ? 'ลองพิมพ์เนื้อเพลงของคุณเอง (ไทย / EN / 日本語 / 한국어 / 中文):'
                : 'Try typing your own lyric line (TH / EN / JP / KR / ZH):'}
            </label>
            <input
              id="custom-lyric-input"
              type="text"
              value={customLine}
              onChange={(e) => setCustomLine(e.target.value)}
              placeholder='const ฉันจึง = ("คิดถึงเธอ ずっと 보고 싶어");'
              className="font-code-5lang w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Feature checklist */}
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {product.features[lang].map((feat, i) => (
              <li
                key={i}
                className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
              >
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {product.price} {lang === 'th' ? 'บาท' : 'THB'}
            </span>
            {product.compareAtPrice && (
              <span className="text-sm text-slate-400 line-through">
                {product.compareAtPrice} {lang === 'th' ? 'บาท' : 'THB'}
              </span>
            )}
          </div>
          <button
            id="demo-modal-buy"
            type="button"
            onClick={() => {
              onClose();
              onBuy(product);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99]"
          >
            <ShoppingBag className="h-4 w-4" />
            {lang === 'th' ? `ซื้อเลย · ${product.price} บาท` : `Buy Now · ฿${product.price}`}
          </button>
        </div>
      </div>
    </div>
  );
};
