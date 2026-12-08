import React from 'react';
import { ShoppingCart } from 'lucide-react';

// "Bedtime story" look of a pack page (pack 34): night blue, gold, light lilac, rounded titles.
export const NIGHT = '#26215C';
export const NIGHT_2 = '#3C3489';
export const GOLD = '#FAC775';
export const GOLD_DEEP = '#EF9F27';
export const LILAC = '#EEEDFE';
export const CTA_TEXT = '#412402';
export const HEADING = "'Baloo 2', 'Poppins', sans-serif";

export const NIGHT_BACKGROUND = `radial-gradient(110% 55% at 85% 0%, ${NIGHT_2} 0%, ${NIGHT} 62%)`;

// Light pastel pairs (background, text) used by cards, tiles and bubbles
export const PASTELS = [
    { bg: '#FAEEDA', ink: '#633806', icon: '#C77A12' },
    { bg: '#EEEDFE', ink: '#3C3489', icon: '#5B50C8' },
    { bg: '#E6F1FB', ink: '#0C447C', icon: '#1F6FB8' },
    { bg: '#FAECE7', ink: '#712B13', icon: '#C4532B' },
    { bg: '#EAF3DE', ink: '#27500A', icon: '#4A8A1C' },
];

/**
 * CSS-only motion: twinkling stars, floating books, a light sweep on the order buttons.
 * Transforms and opacity only (no layout work); nothing moves when the visitor asks for reduced motion.
 */
export const StoryStyles = () => (
    <style>{`
@keyframes sb-twinkle { 0%, 100% { opacity: .35; transform: scale(.8); } 50% { opacity: 1; transform: scale(1); } }
@keyframes sb-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
@keyframes sb-shine { 0% { transform: translateX(-130%) skewX(-20deg); } 55%, 100% { transform: translateX(330%) skewX(-20deg); } }
.sb-twinkle { animation: sb-twinkle 3.4s ease-in-out infinite; }
.sb-float { animation: sb-float 6s ease-in-out infinite; }
.sb-shine { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
.sb-shine::after { content: ''; position: absolute; top: 0; bottom: 0; left: 0; width: 35%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.6), transparent); animation: sb-shine 4.8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .sb-twinkle, .sb-float, .sb-shine::after { animation: none; } }
`}</style>
);

const SPARKLE = 'M12 0C12.9 7.4 16.6 11.1 24 12C16.6 12.9 12.9 16.6 12 24C11.1 16.6 7.4 12.9 0 12C7.4 11.1 11.1 7.4 12 0Z';

// Star positions in % of the sky, size in px; delays spread the twinkling
const STARS = [
    { x: 6, y: 10, s: 14, d: 0 }, { x: 18, y: 4, s: 8, d: 1.2 }, { x: 30, y: 16, s: 10, d: 2.1 },
    { x: 46, y: 6, s: 7, d: 0.6 }, { x: 62, y: 13, s: 12, d: 1.7 }, { x: 92, y: 30, s: 9, d: 2.6 },
    { x: 4, y: 38, s: 9, d: 1.4 }, { x: 95, y: 52, s: 13, d: 0.3 }, { x: 8, y: 62, s: 12, d: 2.3 },
    { x: 90, y: 74, s: 8, d: 1.0 }, { x: 14, y: 84, s: 7, d: 0.8 }, { x: 52, y: 92, s: 9, d: 1.9 },
    { x: 78, y: 88, s: 11, d: 2.8 }, { x: 36, y: 46, s: 6, d: 0.4 }, { x: 70, y: 40, s: 6, d: 2.0 },
];

/** Night sky behind a section: a crescent moon and a few gold sparkles (pure SVG, no picture). */
export const NightSky = ({ moon = true }) => {
    const uid = React.useId().replace(/:/g, '');
    return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {moon && (
            <svg className="absolute right-[6%] top-[3%] w-16 h-16 md:w-24 md:h-24" viewBox="0 0 100 100">
                <defs>
                    <radialGradient id={`${uid}-glow`}>
                        <stop offset="0%" stopColor={GOLD} stopOpacity="0.45" />
                        <stop offset="100%" stopColor={GOLD} stopOpacity="0" />
                    </radialGradient>
                    <mask id={`${uid}-cut`}>
                        <rect width="100" height="100" fill="white" />
                        <circle cx="62" cy="40" r="26" fill="black" />
                    </mask>
                </defs>
                <circle cx="50" cy="50" r="50" fill={`url(#${uid}-glow)`} />
                <circle cx="50" cy="50" r="28" fill={GOLD} mask={`url(#${uid}-cut)`} />
            </svg>
        )}
        {STARS.map((star) => (
            <svg
                key={`${star.x}-${star.y}`}
                className="sb-twinkle absolute"
                style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.s, height: star.s, animationDelay: `${star.d}s` }}
                viewBox="0 0 24 24"
            >
                <path d={SPARKLE} fill={star.s > 10 ? GOLD : GOLD_DEEP} />
            </svg>
        ))}
    </div>
    );
};

const SHAPES = {
    wave: 'M0 36 C240 76 480 0 720 36 C960 72 1200 4 1440 36 V80 H0 Z',
    cloud: 'M0 80 V50 C50 22 120 22 170 46 C215 12 315 10 360 42 C410 16 500 16 545 46 C600 10 700 10 750 42 C800 14 895 14 940 46 C990 18 1080 18 1125 44 C1175 12 1270 12 1320 42 C1360 30 1410 30 1440 40 V80 Z',
};

/** Wave or cloud edge at the bottom of a section, painted in the next section's color. */
export const Edge = ({ color, shape = 'wave' }) => (
    <svg aria-hidden="true" className="block w-full h-7 md:h-12 -mb-px" viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path d={SHAPES[shape]} fill={color} />
    </svg>
);

/** Gold order button with a light sweep. */
export const GoldButton = React.forwardRef(({ onClick, children, className = '', small = false }, ref) => (
    <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={`relative inline-flex items-center justify-center gap-2 rounded-full font-['Poppins'] font-bold active:scale-[0.98] transition hover:brightness-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60 ${small ? 'h-12 px-5 text-sm' : 'h-14 px-5 md:px-8 text-base whitespace-nowrap'} ${className}`}
        style={{ background: GOLD, color: CTA_TEXT, boxShadow: '0 12px 28px -10px rgba(239,159,39,0.75)' }}
    >
        <span className="sb-shine" aria-hidden="true" />
        <ShoppingCart className={small ? 'w-4 h-4' : 'w-5 h-5'} aria-hidden="true" />
        <span className="relative">{children}</span>
    </button>
));
GoldButton.displayName = 'GoldButton';

export const StoryTitle = ({ children, className = '', color = NIGHT }) => (
    <h2 className={`font-extrabold text-[1.85rem] leading-[1.1] md:text-[2.6rem] text-center ${className}`} style={{ fontFamily: HEADING, color }}>
        {children}
    </h2>
);

/** Writes the given words of a text in color (first occurrence of each). */
export const Highlighted = ({ text, marks = [] }) => {
    const parts = [];
    let rest = text;
    const ordered = marks
        .map((m) => ({ ...m, at: text.indexOf(m.text) }))
        .filter((m) => m.at >= 0)
        .sort((a, b) => a.at - b.at);
    let offset = 0;
    ordered.forEach((m) => {
        const at = m.at - offset;
        if (at < 0) return;
        parts.push(rest.slice(0, at));
        parts.push(
            <span key={m.text} className="font-semibold" style={{ color: m.color }}>
                {m.text}
            </span>
        );
        rest = rest.slice(at + m.text.length);
        offset = m.at + m.text.length;
    });
    parts.push(rest);
    return <>{parts}</>;
};
