import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, BookOpen, Gift, HandCoins, Truck, ShieldCheck, ShoppingCart, ChevronDown, Check } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

const MotionDiv = motion.div;
const ICONS = { search: Search, book: BookOpen, gift: Gift, cash: HandCoins, truck: Truck, shield: ShieldCheck };

// Sections fade in gently as they scroll into view
const reveal = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.6, ease: 'easeOut' },
};

const plainTitle = (s = '') => s.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();

const CtaButton = ({ onClick, children, className = '' }) => (
    <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center justify-center gap-2 h-14 px-8 rounded-xl bg-[#EE0027] hover:bg-[#d00022] active:scale-[0.99] text-white font-['Poppins'] font-bold text-base shadow-lg shadow-[#EE0027]/25 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[#EE0027]/30 ${className}`}
    >
        <ShoppingCart className="w-5 h-5" />
        {children}
    </button>
);

/**
 * Sales sections of a pack page: story, contents, reasons, moments, reassurance, FAQ and a final call
 * to action, plus a sticky "add to cart" bar on phones. Content comes from data/packLandings.js.
 */
export default function PackLanding({ landing, books = [], packPrice, priceLabel, bookCountLabel, onAddToCart }) {
    const { images, intro, contents, reasons, moments, trust, faq, final, stickyCta } = landing;
    const perBook = books.length ? Math.round(packPrice / books.length) : null;

    // Sticky bar (phones): shown while reading the landing, hidden at the final call to action
    // and when the cart already has items (the floating cart badge sits at the same place)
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

    const showBar = inLanding && !finalVisible && cartEmpty;

    return (
        <div ref={rootRef} className="font-['Poppins']">
            {/* 1. Story */}
            <section className="relative w-full overflow-hidden bg-[#0b1220]">
                <img src={images.londres} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220] via-[#0b1220]/55 to-[#0b1220]/5" />
                <MotionDiv {...reveal} className="relative max-w-6xl mx-auto px-5 md:px-10 pt-44 pb-12 md:pt-72 md:pb-20">
                    <p className="uppercase tracking-[0.3em] text-[#d9b56b] text-xs md:text-sm font-semibold mb-3">{intro.kicker}</p>
                    <h2 className="font-['Georgia',serif] italic text-white text-[2rem] leading-tight md:text-5xl mb-4 max-w-2xl">{intro.title}</h2>
                    <p className="text-white/85 text-base md:text-lg leading-relaxed max-w-xl">{intro.text}</p>
                </MotionDiv>
            </section>

            {/* 2. What you get */}
            <section className="max-w-6xl mx-auto px-5 md:px-10 py-14 md:py-20 grid md:grid-cols-2 gap-10 md:gap-14 items-center">
                <MotionDiv {...reveal}>
                    <img
                        src={images.bureau}
                        alt={contents.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="w-full aspect-[4/5] object-cover rounded-2xl shadow-[0_24px_60px_-20px_rgba(11,18,32,0.55)]"
                    />
                </MotionDiv>
                <MotionDiv {...reveal}>
                    <h2 className="font-bold text-[#1c2d55] text-2xl md:text-4xl leading-tight mb-2">{contents.title}</h2>
                    <p className="text-[#626e82] text-base mb-6">{contents.subtitle}</p>
                    <ul className="grid sm:grid-cols-2 gap-x-5 gap-y-3 mb-8">
                        {books.map((b) => (
                            <li key={b.id} className="flex items-center gap-3">
                                <img src={b.coverImage} alt="" loading="lazy" className="w-9 h-[52px] object-cover rounded-[3px] shadow-[0_2px_8px_-2px_rgba(0,30,70,0.4)] flex-shrink-0" />
                                <span className="text-[#1c2d55] text-sm font-medium leading-snug">{plainTitle(b.title)}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2 mb-6">
                        <span className="font-extrabold text-[#00417a] text-3xl md:text-4xl">{priceLabel}</span>
                        {bookCountLabel && <span className="text-[#626e82] text-sm">· {bookCountLabel}</span>}
                        {perBook && (
                            <span className="w-full sm:w-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#8a6417] bg-[#f7ecd3] rounded-full px-3 py-1">
                                <Check className="w-4 h-4" strokeWidth={3} />
                                {contents.perBook.replace('{{price}}', perBook.toLocaleString('fr-DZ'))}
                            </span>
                        )}
                    </div>
                    <CtaButton onClick={onAddToCart} className="w-full md:w-auto">{final.cta}</CtaButton>
                </MotionDiv>
            </section>

            {/* 3. Reasons */}
            <section className="bg-[#f7f1e3] py-14 md:py-20">
                <div className="max-w-6xl mx-auto px-5 md:px-10">
                    <MotionDiv {...reveal}>
                        <h2 className="font-bold text-[#1c2d55] text-2xl md:text-4xl text-center mb-10">{reasons.title}</h2>
                    </MotionDiv>
                    <div className="grid md:grid-cols-3 gap-5">
                        {reasons.items.map((item) => {
                            const Icon = ICONS[item.icon] || BookOpen;
                            return (
                                <MotionDiv key={item.title} {...reveal} className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_-12px_rgba(28,45,85,0.25)]">
                                    <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#1c2d55] text-[#d9b56b] mb-4">
                                        <Icon className="w-6 h-6" />
                                    </span>
                                    <h3 className="font-bold text-[#1c2d55] text-lg mb-2">{item.title}</h3>
                                    <p className="text-[#4b5567] text-sm leading-relaxed">{item.text}</p>
                                </MotionDiv>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 4. Moments */}
            <section className="max-w-6xl mx-auto px-5 md:px-10 py-14 md:py-20 grid sm:grid-cols-2 gap-5 md:gap-8">
                {moments.map((m) => (
                    <MotionDiv key={m.title} {...reveal}>
                        <figure className="relative rounded-2xl overflow-hidden aspect-[4/5] shadow-[0_24px_60px_-24px_rgba(11,18,32,0.5)]">
                            <img src={images[m.image]} alt={m.alt} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                            <figcaption className="absolute inset-x-0 bottom-0 p-5 md:p-6 text-white">
                                <p className="font-['Georgia',serif] italic text-2xl md:text-3xl mb-1">{m.title}</p>
                                <p className="text-white/85 text-sm md:text-base">{m.text}</p>
                            </figcaption>
                        </figure>
                    </MotionDiv>
                ))}
            </section>

            {/* 5. Reassurance */}
            <section className="max-w-6xl mx-auto px-5 md:px-10 pb-14 md:pb-20">
                <MotionDiv {...reveal} className="bg-[#1c2d55] text-white rounded-2xl px-6 py-8 md:px-10 md:py-10">
                    <h2 className="font-bold text-xl md:text-2xl text-center mb-8">{trust.title}</h2>
                    <div className="grid sm:grid-cols-3 gap-6">
                        {trust.items.map((item) => {
                            const Icon = ICONS[item.icon] || ShieldCheck;
                            return (
                                <div key={item.title} className="flex sm:flex-col items-center sm:text-center gap-4 sm:gap-2">
                                    <Icon className="w-9 h-9 text-[#d9b56b] flex-shrink-0" />
                                    <div>
                                        <p className="font-semibold text-base">{item.title}</p>
                                        <p className="text-white/70 text-sm">{item.text}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </MotionDiv>
            </section>

            {/* 6. FAQ */}
            <section className="max-w-3xl mx-auto px-5 md:px-10 pb-14 md:pb-20">
                <h2 className="font-bold text-[#1c2d55] text-2xl md:text-3xl text-center mb-6">{faq.title}</h2>
                <div className="divide-y divide-[#e3e7ee] border-y border-[#e3e7ee]">
                    {faq.items.map((item) => (
                        <details key={item.q} className="group py-4">
                            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-[#1c2d55] text-base [&::-webkit-details-marker]:hidden">
                                {item.q}
                                <ChevronDown className="w-5 h-5 text-[#626e82] flex-shrink-0 transition-transform group-open:rotate-180" />
                            </summary>
                            <p className="text-[#4b5567] text-sm leading-relaxed mt-2">{item.a}</p>
                        </details>
                    ))}
                </div>
            </section>

            {/* 7. Final call to action */}
            <section className="relative w-full overflow-hidden bg-[#0b1220]">
                <img src={images.londres} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-bottom opacity-60" />
                <div className="absolute inset-0 bg-[#0b1220]/60" />
                <MotionDiv {...reveal} className="relative max-w-3xl mx-auto px-5 py-16 md:py-24 text-center">
                    <h2 className="font-['Georgia',serif] italic text-white text-3xl md:text-5xl leading-tight mb-4">{final.title}</h2>
                    <p className="text-white/85 text-lg mb-8">
                        <span className="font-['Poppins'] font-extrabold text-white text-3xl md:text-4xl not-italic">{priceLabel}</span>
                        {bookCountLabel && <span className="ml-2">· {bookCountLabel}</span>}
                    </p>
                    <div ref={finalRef}>
                        <CtaButton onClick={onAddToCart} className="w-full sm:w-auto">{final.cta}</CtaButton>
                    </div>
                </MotionDiv>
            </section>

            {/* Sticky add-to-cart bar, phones only */}
            <div
                aria-hidden={!showBar}
                className={`md:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur border-t border-[#e3e7ee] shadow-[0_-8px_24px_-12px_rgba(11,18,32,0.35)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${showBar ? 'translate-y-0' : 'translate-y-full pointer-events-none'}`}
            >
                <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                        <p className="font-extrabold text-[#00417a] text-xl leading-none">{priceLabel}</p>
                        {bookCountLabel && <p className="text-[#626e82] text-xs mt-1">{bookCountLabel}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onAddToCart}
                        tabIndex={showBar ? 0 : -1}
                        className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-[#EE0027] active:bg-[#d00022] text-white font-bold text-sm shadow-md"
                    >
                        <ShoppingCart className="w-4 h-4" />
                        {stickyCta}
                    </button>
                </div>
            </div>
        </div>
    );
}
