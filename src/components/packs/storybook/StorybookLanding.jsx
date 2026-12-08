import React, { useEffect, useRef, useState } from 'react';
import {
    BookOpen, ChevronDown, Gem, Gift, HandCoins, Moon, PhoneCall, Quote, RotateCcw, ShieldCheck, ShoppingCart, Sparkles,
} from 'lucide-react';
import { useCart } from '../../../contexts/CartContext';
import {
    CTA_TEXT, Edge, GOLD, GoldButton, HEADING, Highlighted, LILAC, NIGHT, NIGHT_2, NightSky, PASTELS, StoryTitle,
} from './storybookUi';

const ICONS = { sparkles: Sparkles, moon: Moon, gem: Gem, gift: Gift, cash: HandCoins, phone: PhoneCall, returns: RotateCcw };

const MINT = { bg: '#E1F5EE', ink: '#085041', icon: '#0F7A5C' };
const CANDLE = '#FFF5E6';
const WHITE = '#FFFFFF';
// Night sky of the last section: plain night blue at the top, where the cloud edge of the section above meets it
const FINAL_NIGHT = `radial-gradient(120% 75% at 50% 100%, ${NIGHT_2} 0%, ${NIGHT} 70%)`;

/**
 * Sales sections of a "bedtime story" pack page (look: 'conte'), with the same content as PackLanding:
 * values, reviews (only real ones), emotion, reasons, trust, faq and final, then a sticky order bar on phones.
 * Each section has its own background; a wave or a cloud edge leads into the next one.
 * heroCtaVisible: whether the page's first order button is on screen; the sticky bar waits until it is not.
 */
export default function StorybookLanding({ landing, priceLabel, bookCountLabel, onAddToCart, heroCtaVisible = false }) {
    const { images = {}, values, reviews, emotion, reasons, trust, faq, final, stickyCta, stickyLabel } = landing;

    const rootRef = useRef(null);
    const finalRef = useRef(null);
    const [inLanding, setInLanding] = useState(false);
    const [finalVisible, setFinalVisible] = useState(false);
    const { cartItems, packCartItems } = useCart();
    const cartEmpty = (cartItems?.length || 0) + (packCartItems?.length || 0) === 0;

    useEffect(() => {
        const watch = (el, set) => {
            if (!el) return null;
            const io = new IntersectionObserver(([entry]) => set(entry.isIntersecting));
            io.observe(el);
            return io;
        };
        const a = watch(rootRef.current, setInLanding);
        const b = watch(finalRef.current, setFinalVisible);
        return () => {
            a?.disconnect();
            b?.disconnect();
        };
    }, []);

    const showBar = inLanding && !heroCtaVisible && !finalVisible && cartEmpty;

    // Sections in page order with their background; each one ends with an edge in the next one's color
    const sections = [
        values && {
            key: 'values',
            bg: LILAC,
            body: (
                <div className="max-w-3xl mx-auto px-4 md:px-10">
                    <StoryTitle className="mb-4 md:mb-7">{values.title}</StoryTitle>
                    <ul className="space-y-3 md:space-y-4">
                        {values.items.map((item, i) => {
                            const c = item.color || PASTELS[i % PASTELS.length];
                            return (
                                <li
                                    key={item.value}
                                    className="flex items-center gap-3.5 md:gap-6 rounded-[28px] p-3 md:p-4 shadow-[0_10px_24px_-18px_rgba(38,33,92,0.55)]"
                                    style={{ background: c.bg, color: c.ink }}
                                >
                                    <img
                                        src={images[item.image]}
                                        alt={item.alt}
                                        width="110"
                                        height="110"
                                        loading="lazy"
                                        decoding="async"
                                        className="w-[110px] h-[110px] md:w-32 md:h-32 rounded-[20px] object-cover flex-shrink-0 ring-4 ring-white/70"
                                    />
                                    <div className="min-w-0">
                                        <h3 className="font-bold text-[1.2rem] md:text-[1.45rem] leading-tight" style={{ fontFamily: HEADING }}>
                                            <cite className="not-italic">{item.book}</cite>
                                        </h3>
                                        <span className="inline-block rounded-full px-3 py-0.5 mt-1 text-sm font-bold" style={{ background: c.ink, color: c.bg }}>
                                            {item.value}
                                        </span>
                                        <p className="text-base md:text-lg leading-snug mt-1.5">{item.text}</p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ),
        },
        reviews?.items?.length > 0 && {
            key: 'reviews',
            bg: WHITE,
            body: (
                <div className="max-w-5xl mx-auto px-4 md:px-10">
                    <StoryTitle className="mb-4 md:mb-7">{reviews.title}</StoryTitle>
                    <div className="grid gap-3 md:gap-5 md:grid-cols-3">
                        {reviews.items.map((r, i) => {
                            const c = PASTELS[i % PASTELS.length];
                            return (
                                <figure key={`${r.name}-${r.wilaya}`} className="rounded-3xl p-5" style={{ background: c.bg, color: c.ink }}>
                                    <Quote className="w-6 h-6 mb-2" style={{ color: c.icon }} aria-hidden="true" />
                                    <blockquote className="text-base leading-relaxed">{r.text}</blockquote>
                                    <figcaption className="text-sm font-semibold mt-3">
                                        {r.name}, {r.wilaya}
                                    </figcaption>
                                </figure>
                            );
                        })}
                    </div>
                </div>
            ),
        },
        emotion && {
            key: 'emotion',
            bg: CANDLE,
            body: (
                <div className="max-w-5xl mx-auto px-4 md:px-10 md:grid md:grid-cols-[0.85fr_1.15fr] md:gap-12 md:items-center">
                    {/* The picture stays a low band on phones: a quarter of the screen at most */}
                    <img
                        src={images[emotion.image]}
                        alt={emotion.alt}
                        width="800"
                        height="993"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-[25svh] md:h-auto md:max-h-[480px] md:aspect-[4/5] object-cover rounded-[28px] shadow-[0_18px_40px_-24px_rgba(65,36,2,0.7)]"
                        style={{ objectPosition: emotion.position || 'center' }}
                    />
                    {/* The words on an open book's page */}
                    <div className="relative mx-2 md:mx-0 -mt-5 md:mt-0">
                        <div aria-hidden="true" className="absolute inset-0 translate-x-2 translate-y-2 rounded-[8px_26px_26px_8px] bg-[#EBD9B4]" />
                        <div aria-hidden="true" className="absolute inset-0 translate-x-1 translate-y-1 rounded-[8px_26px_26px_8px] bg-[#F5E8CC]" />
                        <div
                            className="relative rounded-[8px_26px_26px_8px] bg-[#FFFCF4] pl-7 pr-5 py-5 md:pl-10 md:pr-8 md:py-8 shadow-[0_16px_34px_-22px_rgba(65,36,2,0.6)]"
                            style={{ backgroundImage: 'linear-gradient(90deg, rgba(150,100,40,0.18) 0, rgba(150,100,40,0) 22px)' }}
                        >
                            <p
                                className="text-[#3b2a17] text-[17px] leading-[1.7] md:text-[19px] first-letter:float-left first-letter:text-[3.1em] first-letter:leading-[0.85] first-letter:font-bold first-letter:mr-2 first-letter:mt-1 first-letter:text-[#EF9F27]"
                                style={{ fontFamily: "'Fraunces', Georgia, serif" }}
                            >
                                <Highlighted text={emotion.text} marks={emotion.highlights} />
                            </p>
                        </div>
                    </div>
                </div>
            ),
        },
        reasons && {
            key: 'reasons',
            bg: WHITE,
            body: (
                <div className="max-w-4xl mx-auto px-4 md:px-10">
                    <StoryTitle className="mb-4 md:mb-7">{reasons.title}</StoryTitle>
                    <ul className="grid grid-cols-2 gap-3 md:gap-5">
                        {reasons.items.map((item, i) => {
                            const Icon = ICONS[item.icon] || BookOpen;
                            const c = PASTELS[i % PASTELS.length];
                            return (
                                <li key={item.title} className="rounded-3xl p-4 md:p-6" style={{ background: c.bg, color: c.ink }}>
                                    <span className="inline-flex items-center justify-center w-11 h-11 md:w-12 md:h-12 rounded-2xl bg-white/80 mb-2.5">
                                        <Icon className="w-6 h-6" style={{ color: c.icon }} aria-hidden="true" />
                                    </span>
                                    <h3 className="font-bold text-[1.15rem] md:text-[1.35rem] leading-tight" style={{ fontFamily: HEADING }}>{item.title}</h3>
                                    <p className="text-base leading-snug mt-1">{item.text}</p>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ),
        },
        trust && {
            key: 'trust',
            bg: MINT.bg,
            body: (
                <div className="max-w-5xl mx-auto px-3 md:px-10" style={{ color: MINT.ink }}>
                    <StoryTitle className="mb-3 md:mb-6 !text-[1.5rem] md:!text-[2rem]" color={MINT.ink}>{trust.title}</StoryTitle>
                    <ul className="grid grid-cols-3 gap-2 md:gap-8">
                        {trust.items.map((item) => {
                            const Icon = ICONS[item.icon] || ShieldCheck;
                            return (
                                <li key={item.title} className="flex flex-col items-center text-center">
                                    <span className="inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full bg-white mb-2">
                                        <Icon className="w-6 h-6 md:w-7 md:h-7" style={{ color: MINT.icon }} aria-hidden="true" />
                                    </span>
                                    <p className="font-bold text-[15px] md:text-base leading-tight">{item.title}</p>
                                    <p className="text-[14px] md:text-base leading-snug mt-1 opacity-85">{item.text}</p>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ),
        },
        faq && {
            key: 'faq',
            bg: LILAC,
            body: (
                <div className="max-w-3xl mx-auto px-4 md:px-10">
                    <StoryTitle className="mb-4 md:mb-6">{faq.title}</StoryTitle>
                    <div className="space-y-2.5">
                        {faq.items.map((item, i) => {
                            const c = [{ bg: WHITE, ink: NIGHT }, ...PASTELS.filter((p) => p.bg !== LILAC)][i % 5];
                            return (
                                <details key={item.q} className="group rounded-[24px] rounded-bl-md px-4 py-3.5 md:px-6" style={{ background: c.bg, color: c.ink }}>
                                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-base [&::-webkit-details-marker]:hidden">
                                        {item.q}
                                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/80 flex-shrink-0">
                                            <ChevronDown className="w-5 h-5 transition-transform group-open:rotate-180" aria-hidden="true" />
                                        </span>
                                    </summary>
                                    <p className="text-base leading-relaxed mt-2">{item.a}</p>
                                </details>
                            );
                        })}
                    </div>
                </div>
            ),
        },
        final && {
            key: 'final',
            night: true,
            bg: NIGHT,
            body: (
                <div className="relative max-w-3xl mx-auto px-5 py-6 md:py-10 text-center text-white">
                    <h2 className="font-extrabold text-[2rem] leading-[1.08] md:text-[3rem] mb-3" style={{ fontFamily: HEADING }}>
                        {final.title}
                    </h2>
                    <p className="text-white/85 text-lg mb-5">
                        <span className="font-extrabold text-[2rem] md:text-[2.4rem]" style={{ fontFamily: HEADING, color: GOLD }}>{priceLabel}</span>
                        {bookCountLabel && <span className="ml-2">· {bookCountLabel}</span>}
                    </p>
                    <div ref={finalRef}>
                        <GoldButton onClick={onAddToCart} className="w-full sm:w-auto">{final.cta}</GoldButton>
                    </div>
                </div>
            ),
        },
    ].filter(Boolean);

    return (
        <div ref={rootRef} className="font-['Poppins']">
            {sections.map((section, i) => {
                const next = sections[i + 1];
                const edgeShape = next?.night || section.night ? 'cloud' : 'wave';
                return (
                    <section
                        key={section.key}
                        className={`relative ${section.night ? 'overflow-hidden' : ''}`}
                        style={{ background: section.night ? FINAL_NIGHT : section.bg }}
                    >
                        {section.night && <NightSky />}
                        <div className={section.night ? 'relative pt-10 md:pt-16' : 'pt-5 md:pt-9 pb-2 md:pb-4'}>{section.body}</div>
                        <Edge color={next ? next.bg : WHITE} shape={edgeShape} />
                    </section>
                );
            })}

            {/* Sticky order bar, phones only */}
            <div
                aria-hidden={!showBar}
                className={`md:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur border-t border-[#e6e3fb] shadow-[0_-8px_24px_-12px_rgba(38,33,92,0.35)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${showBar ? 'translate-y-0' : 'translate-y-full pointer-events-none'}`}
            >
                <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                        {stickyLabel && <p className="text-sm font-semibold truncate mb-1" style={{ color: NIGHT }}>{stickyLabel}</p>}
                        <p className="font-extrabold text-xl leading-none" style={{ color: NIGHT, fontFamily: HEADING }}>{priceLabel}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onAddToCart}
                        tabIndex={showBar ? 0 : -1}
                        className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-full font-bold text-sm shadow-md"
                        style={{ background: GOLD, color: CTA_TEXT }}
                    >
                        <ShoppingCart className="w-4 h-4" />
                        {stickyCta}
                    </button>
                </div>
            </div>
        </div>
    );
}
