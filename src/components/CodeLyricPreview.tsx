import React, { useEffect, useMemo, useState } from 'react';
import type { ThemeId } from '../config/store';
import { playThockKey } from '../utils/sound';

interface CodeLyricPreviewProps {
  themeId: ThemeId | 'full-pack';
  compact?: boolean;
  soundEnabled?: boolean;
  customLine?: string;
  aspect?: 'card' | '9:16' | '16:9';
  swatches?: string[];
}

interface ThemeVisual {
  label: string;
  bg: string;
  perspective: string;
  transform: string;
  cursorColor: string;
  cursorGlow: string;
  hasReflection: boolean;
  hasRain: boolean;
  hasSparks: boolean;
  bokehColors: string[];
  dofBlur: number;
  colors: Record<string, { fill: string; glow: string }>;
  sampleLines: string[];
}

const THEME_VISUALS: Record<ThemeId, ThemeVisual> = {
  spark: {
    label: 'Spark',
    bg: 'radial-gradient(ellipse at 50% 45%, #07111e 0%, #020308 75%)',
    perspective: '720px',
    transform: 'rotateX(12deg) rotateY(-11deg) rotateZ(-1.8deg)',
    cursorColor: '#ffffff',
    cursorGlow: '#4ade80',
    hasReflection: true,
    hasRain: false,
    hasSparks: true,
    bokehColors: [],
    dofBlur: 1.4,
    colors: {
      kw: { fill: '#c084fc', glow: 'rgba(192,132,252,0.85)' },
      fn: { fill: '#38bdf8', glow: 'rgba(56,189,248,0.88)' },
      str: { fill: '#4ade80', glow: 'rgba(74,222,128,0.92)' },
      lang: { fill: '#facc15', glow: 'rgba(250,204,21,0.90)' },
      op: { fill: '#f472b6', glow: 'rgba(244,114,182,0.88)' },
      dim: { fill: '#94a3b8', glow: 'rgba(148,163,184,0.35)' },
      txt: { fill: '#f8fafc', glow: 'rgba(248,250,252,0.75)' },
    },
    sampleLines: [
      '// feels so good · 5-lang',
      'volume++; heart.swing();',
      'println!("เปิดดังๆ ずっと");',
    ],
  },
  velvet: {
    label: 'Velvet',
    bg: 'linear-gradient(155deg, #0b081a 0%, #070c1a 55%, #04050d 100%)',
    perspective: '800px',
    transform: 'rotateX(9deg) rotateY(-13deg) rotateZ(-1.2deg)',
    cursorColor: '#fff5f7',
    cursorGlow: '#ff5e8a',
    hasReflection: false,
    hasRain: true,
    hasSparks: false,
    bokehColors: ['rgba(255,94,138,0.22)', 'rgba(125,211,252,0.20)', 'rgba(253,230,138,0.20)'],
    dofBlur: 2.0,
    colors: {
      kw: { fill: '#ff5e8a', glow: 'rgba(255,94,138,0.85)' },
      fn: { fill: '#7dd3fc', glow: 'rgba(125,211,252,0.82)' },
      str: { fill: '#fde68a', glow: 'rgba(253,230,138,0.88)' },
      lang: { fill: '#fda4af', glow: 'rgba(253,164,175,0.88)' },
      op: { fill: '#ff5e8a', glow: 'rgba(255,94,138,0.80)' },
      dim: { fill: '#64748b', glow: 'rgba(125,211,252,0.28)' },
      txt: { fill: '#f1f5f9', glow: 'rgba(226,232,240,0.65)' },
    },
    sampleLines: [
      'async function returnLoop() {',
      'const ฉันจึง = ("วนกลับมา");',
      'await 보고싶어("永远爱你");',
    ],
  },
  sunset: {
    label: 'Sunset',
    bg: 'radial-gradient(circle at 75% 32%, #241017 0%, #0b1418 52%, #040408 100%)',
    perspective: '660px',
    transform: 'rotateX(12deg) rotateY(14deg) rotateZ(-2.2deg)',
    cursorColor: '#fff7ed',
    cursorGlow: '#fb923c',
    hasReflection: false,
    hasRain: false,
    hasSparks: false,
    bokehColors: ['rgba(251,146,60,0.26)', 'rgba(20,184,166,0.22)', 'rgba(244,63,94,0.22)'],
    dofBlur: 3.1,
    colors: {
      kw: { fill: '#f43f5e', glow: 'rgba(244,63,94,0.88)' },
      fn: { fill: '#2dd4bf', glow: 'rgba(45,212,191,0.85)' },
      str: { fill: '#fb923c', glow: 'rgba(251,146,60,0.92)' },
      lang: { fill: '#fff1e6', glow: 'rgba(251,146,60,0.92)' },
      op: { fill: '#fb7185', glow: 'rgba(251,113,133,0.85)' },
      dim: { fill: '#5eead4', glow: 'rgba(45,212,191,0.35)' },
      txt: { fill: '#fff7ed', glow: 'rgba(255,237,213,0.80)' },
    },
    sampleLines: [
      'fn shinunogaEWa() -> Love {',
      'const 最後は = "あなたがいい";',
      'return ずっと("อยู่ตรงนี้");',
    ],
  },
  sakura: {
    label: 'Sakura',
    bg: 'radial-gradient(ellipse at 50% 45%, #12060e 0%, #020206 76%)',
    perspective: '720px',
    transform: 'rotateX(11deg) rotateY(-11deg) rotateZ(-1.6deg)',
    cursorColor: '#fffbeb',
    cursorGlow: '#fbbf24',
    hasReflection: true,
    hasRain: false,
    hasSparks: false,
    bokehColors: ['rgba(244,114,182,0.12)', 'rgba(94,234,212,0.10)'],
    dofBlur: 1.8,
    colors: {
      kw: { fill: '#f472b6', glow: 'rgba(244,114,182,0.88)' },
      fn: { fill: '#5eead4', glow: 'rgba(94,234,212,0.88)' },
      str: { fill: '#5eead4', glow: 'rgba(94,234,212,0.90)' },
      lang: { fill: '#fbbf24', glow: 'rgba(251,191,36,0.94)' },
      op: { fill: '#f472b6', glow: 'rgba(244,114,182,0.85)' },
      dim: { fill: '#94a3b8', glow: 'rgba(148,163,184,0.35)' },
      txt: { fill: '#ffffff', glow: 'rgba(255,255,255,0.82)' },
    },
    sampleLines: [
      'def 温める(heart, warm=True):',
      'await ねぇ.うちに("อุ่นใจ")',
      'heart.温めて("あげるよ");',
    ],
  },
  arctic: {
    label: 'Arctic',
    bg: 'radial-gradient(ellipse at 50% 45%, #06101e 0%, #020309 76%)',
    perspective: '720px',
    transform: 'rotateX(11deg) rotateY(12deg) rotateZ(1.4deg)',
    cursorColor: '#f0f9ff',
    cursorGlow: '#38bdf8',
    hasReflection: true,
    hasRain: false,
    hasSparks: false,
    bokehColors: ['rgba(125,211,252,0.14)', 'rgba(192,132,252,0.12)'],
    dofBlur: 1.9,
    colors: {
      kw: { fill: '#c084fc', glow: 'rgba(192,132,252,0.88)' },
      fn: { fill: '#7dd3fc', glow: 'rgba(125,211,252,0.90)' },
      str: { fill: '#a5b4fc', glow: 'rgba(165,180,252,0.92)' },
      lang: { fill: '#fde047', glow: 'rgba(253,224,71,0.90)' },
      op: { fill: '#38bdf8', glow: 'rgba(56,189,248,0.88)' },
      dim: { fill: '#64748b', glow: 'rgba(100,116,139,0.35)' },
      txt: { fill: '#f0f9ff', glow: 'rgba(240,249,255,0.82)' },
    },
    sampleLines: [
      'go func() { 心跳 <- "永远" }()',
      'std::cout << "おいで" << endl;',
      'let mut 마음 = Some("รัก");',
    ],
  },
};

const ALL_THEMES: ThemeId[] = ['sakura', 'spark', 'velvet', 'sunset', 'arctic'];

const KEYWORDS = new Set([
  'async', 'await', 'function', 'const', 'let', 'mut', 'return', 'def', 'fn',
  'go', 'func', 'std', 'cout', 'endl', 'Some', 'True', 'println!', 'volume',
]);

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('th', { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

interface Token {
  type: string;
  text: string;
}

function tokenize(text: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    if ((text[i] === '/' && text[i + 1] === '/') || text[i] === '#') {
      out.push({ type: 'dim', text: text.slice(i) });
      break;
    }
    if (text[i] === '"' || text[i] === "'") {
      const q = text[i];
      let j = i + 1;
      while (j < n && text[j] !== q) j++;
      if (j < n) j++;
      out.push({ type: 'str', text: text.slice(i, j) });
      i = j;
      continue;
    }
    if (/[\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.test(text[i])) {
      let j = i + 1;
      while (j < n && /[\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.test(text[j])) j++;
      out.push({ type: 'lang', text: text.slice(i, j) });
      i = j;
      continue;
    }
    if (/[A-Za-z_!]/.test(text[i])) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_!]/.test(text[j])) j++;
      const word = text.slice(i, j);
      const next = text[j] || '';
      const type = KEYWORDS.has(word) ? 'kw' : next === '(' ? 'fn' : 'txt';
      out.push({ type, text: word });
      i = j;
      continue;
    }
    const two = text.slice(i, i + 2);
    if (['++', '->', '<-', '::', '<<', '=>'].includes(two)) {
      out.push({ type: 'op', text: two });
      i += 2;
      continue;
    }
    if ('=<>+-*!'.includes(text[i])) {
      out.push({ type: 'op', text: text[i] });
      i++;
      continue;
    }
    out.push({ type: 'txt', text: text[i] });
    i++;
  }
  return out;
}

function renderColoredSlice(
  text: string,
  visibleCount: number,
  colors: Record<string, { fill: string; glow: string }>
): React.ReactNode {
  const tokens = tokenize(text);
  let remaining = visibleCount;
  const nodes: React.ReactNode[] = [];

  tokens.forEach((tok, idx) => {
    if (remaining <= 0) return;
    const gs = splitGraphemes(tok.text);
    const take = gs.slice(0, remaining).join('');
    remaining -= gs.length;
    const spec = colors[tok.type] || colors.txt;
    nodes.push(
      <span
        key={idx}
        style={{
          color: spec.fill,
          textShadow: `0 0 6px ${spec.glow}, 0 0 18px ${spec.glow}`,
        }}
      >
        {take}
      </span>
    );
  });

  return nodes;
}

export const CodeLyricPreview: React.FC<CodeLyricPreviewProps> = ({
  themeId,
  compact = true,
  soundEnabled = false,
  customLine,
  aspect = 'card',
  swatches,
}) => {
  const [cycleIdx, setCycleIdx] = useState(0);
  const activeThemeId: ThemeId = themeId === 'full-pack' ? ALL_THEMES[cycleIdx % ALL_THEMES.length] : themeId;
  const visual = THEME_VISUALS[activeThemeId];

  const lines = useMemo(() => {
    if (customLine && customLine.trim()) {
      return [visual.sampleLines[0], visual.sampleLines[1], customLine.trim()];
    }
    return visual.sampleLines;
  }, [visual, customLine]);

  const activeLineText = lines[2];
  const totalGraphemes = useMemo(() => splitGraphemes(activeLineText).length, [activeLineText]);
  const [typed, setTyped] = useState(() => (compact ? Math.max(6, Math.floor(totalGraphemes * 0.72)) : 0));
  const [kick, setKick] = useState(false);

  useEffect(() => {
    setTyped(compact ? Math.max(4, Math.floor(totalGraphemes * 0.4)) : 0);
  }, [activeThemeId, activeLineText, compact, totalGraphemes]);

  useEffect(() => {
    const intervalMs = compact ? 155 : 95;
    let holdTicks = 0;

    const timer = window.setInterval(() => {
      setTyped((prev) => {
        if (prev < totalGraphemes) {
          if (soundEnabled) playThockKey(false);
          if (visual.hasSparks) {
            setKick(true);
            window.setTimeout(() => setKick(false), 75);
          }
          return prev + 1;
        }
        holdTicks += 1;
        if (holdTicks > (compact ? 14 : 18)) {
          holdTicks = 0;
          if (soundEnabled) playThockKey(true);
          if (themeId === 'full-pack') {
            setCycleIdx((c) => (c + 1) % ALL_THEMES.length);
          }
          return 1;
        }
        return prev;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [totalGraphemes, compact, soundEnabled, themeId, visual.hasSparks]);

  const aspectClass =
    aspect === '9:16'
      ? 'aspect-[9/16] max-h-[460px] mx-auto'
      : aspect === '16:9'
        ? 'aspect-video w-full'
        : 'aspect-[16/10] w-full';

  const fontSizeClass = compact
    ? 'text-[15px] sm:text-[17px]'
    : aspect === '9:16'
      ? 'text-[17px] sm:text-[20px]'
      : 'text-[20px] sm:text-[26px]';

  return (
    <div
      className={`relative overflow-hidden select-none ${aspectClass}`}
      style={{ background: visual.bg }}
    >
      {/* Bokeh orbs for Velvet / Sunset / Sakura / Arctic */}
      {visual.bokehColors.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {visual.bokehColors.map((col, idx) => (
            <div
              key={idx}
              className="animate-bokeh absolute rounded-full blur-2xl"
              style={{
                width: idx === 0 ? '42%' : '34%',
                height: idx === 0 ? '58%' : '46%',
                background: col,
                left: idx === 0 ? '6%' : idx === 1 ? '56%' : '26%',
                top: idx === 0 ? '14%' : idx === 1 ? '44%' : '-10%',
                animationDelay: `${idx * 1.4}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Rain streaks for Velvet */}
      {visual.hasRain && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[10, 22, 35, 48, 63, 76, 88, 17, 54, 81].map((leftPct, i) => (
            <span
              key={i}
              className="animate-rain-streak absolute top-0 block w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-sky-200/50 to-sky-100/80"
              style={{
                left: `${leftPct}%`,
                height: `${24 + (i % 3) * 14}px`,
                animationDelay: `${(i * 0.27) % 1.6}s`,
                animationDuration: `${1.3 + (i % 4) * 0.25}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* 3D Perspective Code Stage */}
      <div
        className="relative z-10 flex h-full w-full items-center justify-center px-5"
        style={{ perspective: visual.perspective }}
      >
        <div
          className="font-code-5lang flex flex-col gap-2.5 font-extrabold tracking-tight transition-transform duration-100"
          style={{
            transform: `${visual.transform} ${kick ? 'scale(1.035) translateX(2px)' : 'scale(1)'}`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Line 0 (upper DoF) */}
          <div
            className={`${fontSizeClass} whitespace-nowrap`}
            style={{
              opacity: 0.42,
              filter: `blur(${visual.dofBlur * 1.1}px)`,
            }}
          >
            {renderColoredSlice(lines[0], 99, visual.colors)}
          </div>

          {/* Line 1 (mid DoF) */}
          <div
            className={`${fontSizeClass} whitespace-nowrap`}
            style={{
              opacity: 0.72,
              filter: `blur(${visual.dofBlur * 0.45}px)`,
            }}
          >
            {renderColoredSlice(lines[1], 99, visual.colors)}
          </div>

          {/* Line 2 (Active focal line + live cursor + optional mirror floor reflection) */}
          <div className={`relative ${fontSizeClass} whitespace-nowrap`}>
            <div className="relative inline-flex items-center">
              <span>{renderColoredSlice(activeLineText, typed, visual.colors)}</span>
              <span
                className="animate-cursor-beam ml-[2px] inline-block h-[1.12em] w-[3px] rounded-full"
                style={{
                  backgroundColor: visual.cursorColor,
                  boxShadow: `0 0 8px ${visual.cursorColor}, 0 0 22px ${visual.cursorGlow}`,
                }}
              />
              {visual.hasSparks && kick && (
                <span className="pointer-events-none relative inline-block">
                  {[
                    { sx: '18px', sy: '-16px', c: '#fef08a' },
                    { sx: '24px', sy: '8px', c: '#4ade80' },
                    { sx: '-12px', sy: '-20px', c: '#38bdf8' },
                    { sx: '14px', sy: '18px', c: '#f472b6' },
                  ].map((sp, idx) => (
                    <span
                      key={idx}
                      className="animate-spark absolute left-0 top-0 h-[3px] w-[3px] rounded-full"
                      style={
                        {
                          backgroundColor: sp.c,
                          boxShadow: `0 0 6px ${sp.c}`,
                          '--sx': sp.sx,
                          '--sy': sp.sy,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </span>
              )}
            </div>

            {visual.hasReflection && (
              <div
                aria-hidden="true"
                className="oled-reflection pointer-events-none absolute left-0 top-[92%] whitespace-nowrap"
              >
                {renderColoredSlice(activeLineText, typed, visual.colors)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(2,3,8,0.68) 100%)',
        }}
      />

      {/* Bottom color swatches (matches clean OLED palette dots in shop cards) */}
      {swatches && swatches.length > 0 && (
        <div className="absolute bottom-2.5 left-3 z-30 flex items-center gap-1.5">
          {swatches.map((hex, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-full ring-1 ring-white/25"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      )}

      {/* Full-Pack active cycling theme pill */}
      {themeId === 'full-pack' && (
        <div className="absolute bottom-2.5 right-3 z-30 flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[11px] font-medium text-white/85 backdrop-blur-sm">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: visual.cursorGlow }}
          />
          <span>{visual.label} · 5 Themes</span>
        </div>
      )}
    </div>
  );
};
