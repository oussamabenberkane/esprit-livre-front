import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import {
    Search, BookOpen, Gift, HandCoins, Truck, ShieldCheck, ShoppingCart, ChevronDown, Check,
    Heart, MapPin, Library, Gem, Feather, RotateCcw, Moon, Sparkles, PhoneCall, Quote,
} from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { MotionDiv, reveal } from './landingMotion';
import { BookStories, Trio } from './PackLandingStories';

const ICONS = {
    search: Search, book: BookOpen, gift: Gift, cash: HandCoins, truck: Truck, shield: ShieldCheck,
    heart: Heart, map: MapPin, library: Library, gem: Gem, feather: Feather, returns: RotateCcw,
    moon: Moon, sparkles: Sparkles, phone: PhoneCall,
};

// Colors and fonts of a landing; packs can override them (data/packLandings.js)
const DEFAULT_THEME = {
    ink: '#1c2d55',
    price: '#00417a',
    gold: '#d9b56b',
    soft: '#f7f1e3',
    dark: '#1c2d55',
    muted: '#626e82',
    body: '#4b5567',
    serif: "'Georgia', serif",
    fontHref: null,
    cta: '#EE0027',
    ctaHover: '#d00022',
    page: null,
};

const plainTitle = (s = '') => s.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();

// Tailwind grid columns for a list of 2, 3 or 4 cards
const gridCols = (n) => (n >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : n === 3 ? 'md:grid-cols-3' : 'sm:grid-cols-2');

const CtaButton = ({ onClick, children, className = '' }) => (
    <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center justify-center gap-2 h-14 px-8 rounded-xl bg-[var(--l-cta)] hover:bg-[var(--l-cta-hover)] active:scale-[0.99] text-white font-['Poppins'] font-bold text-base shadow-lg shadow-black/15 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--l-cta)]/30 ${className}`}
    >
        <ShoppingCart className="w-5 h-5" />
        {children}
    </button>
);

const SectionTitle = ({ children, className = '' }) => (
    <h2 className={`font-bold text-[var(--l-ink)] text-2xl md:text-4xl leading-tight ${className}`} style={{ fontFamily: 'var(--l-heading)' }}>
        {children}
    </h2>
);

/**
 * Sales sections of a pack page, plus a sticky "add to cart" bar on phones. Every section is optional
 * and shown only when its content exists in data/packLandings.js, in this order:
 * hook, intro, story, books, values, reviews, emotion, bookStories, trio, contents, reasons, moments, steps, trust, faq, final.
 * heroCtaVisible: whether the page's first "order" button is on screen; the sticky bar waits until it is not.
 */
export default function PackLanding({ landing, books = [], packPrice, originalPrice, priceLabel, bookCountLabel, onAddToCart, heroCtaVisible = false }) {
    const {
        images = {}, hook, intro, story, books: bookPitches, values, reviews, emotion, bookStories, trio, contents, reasons, moments, steps, trust, faq, final,
        stickyCta, stickyLabel,
    } = landing;
    // Text under section titles: 16px on phones for the pages that ask for it
    const smallText = landing.largeText ? 'text-base' : 'text-sm';
    const theme = { ...DEFAULT_THEME, ...(landing.theme || {}) };
    const perBook = contents?.perBook && books.length ? Math.round(packPrice / books.length) : null;
    const bookById = Object.fromEntries(books.map((b) => [String(b.id), b]));
    const formatDA = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n || 0));
    const saving = hook?.savings && originalPrice > packPrice ? originalPrice - packPrice : 0;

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

    const showBar = inLanding && !heroCtaVisible && !finalVisible && cartEmpty;

    const themeVars = {
        '--l-ink': theme.ink,
        '--l-price': theme.price,
        '--l-gold': theme.gold,
        '--l-soft': theme.soft,
        '--l-dark': theme.dark,
        '--l-muted': theme.muted,
        '--l-body': theme.body,
        '--l-heading': theme.heading || "'Poppins', sans-serif",
        '--l-serif': theme.serif,
        '--l-cta': theme.cta,
        '--l-cta-hover': theme.ctaHover,
        ...(theme.page ? { background: theme.page } : {}),
    };

    return (
        <div ref={rootRef} className="font-['Poppins']" style={themeVars}>
            {theme.fontHref && (
                <Helmet>
                    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                    <link rel="stylesheet" href={theme.fontHref} />
                </Helmet>
            )}

            {/* Hook: words first, no full-screen picture */}
            {hook && (
                <section className="bg-[var(--l-soft)] border-y border-[var(--l-gold)]/25">
                    <div className={`max-w-6xl mx-auto px-5 md:px-10 py-10 md:py-20 ${hook.calligraphy ? 'grid md:grid-cols-[1.4fr_1fr] gap-10 items-center' : ''}`}>
                        <MotionDiv {...reveal} className={hook.calligraphy ? 'order-2 md:order-1' : 'max-w-3xl mx-auto'}>
                            {hook.kicker && <p className="uppercase tracking-[0.25em] text-[var(--l-gold)] text-xs md:text-sm font-semibold mb-4">{hook.kicker}</p>}
                            {hook.source ? (
                                <blockquote className="border-l-[3px] border-[var(--l-gold)] pl-4 md:pl-6 mb-5">
                                    <p className="italic text-[var(--l-ink)] text-[1.55rem] leading-[1.25] md:text-4xl md:leading-[1.2]" style={{ fontFamily: 'var(--l-serif)' }}>
                                        {hook.title}
                                    </p>
                                    <footer className="text-[var(--l-muted)] text-xs md:text-sm mt-2">{hook.source}</footer>
                                </blockquote>
                            ) : (
                                <h2 className="text-[var(--l-ink)] text-[1.9rem] leading-[1.2] md:text-5xl md:leading-[1.15] mb-5" style={{ fontFamily: 'var(--l-serif)' }}>
                                    {hook.title}
                                </h2>
                            )}
                            <p className="text-[var(--l-body)] text-base md:text-lg leading-relaxed mb-6 max-w-xl">{hook.text}</p>
                            {saving > 0 && (
                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 mb-5">
                                    <span className="font-extrabold text-[var(--l-price)] text-3xl">{priceLabel}</span>
                                    <span className="text-[var(--l-muted)] text-sm line-through">{formatDA(originalPrice)} DA</span>
                                    <span className="w-full sm:w-auto text-sm text-[var(--l-body)]">
                                        {hook.savings.replace('{{saving}}', formatDA(saving))}
                                    </span>
                                </div>
                            )}
                            <CtaButton onClick={onAddToCart} className="w-full sm:w-auto">{hook.cta || final?.cta}</CtaButton>
                            {hook.reassurance && <p className="text-[var(--l-muted)] text-sm mt-3">{hook.reassurance}</p>}
                        </MotionDiv>
                        {hook.calligraphy && (
                            <MotionDiv {...reveal} className="order-1 md:order-2 flex flex-col items-center text-center">
                                <div className="relative w-48 h-48 md:w-72 md:h-72 rounded-full border border-[var(--l-gold)]/40 flex items-center justify-center bg-white/40 shadow-[inset_0_0_60px_rgba(200,145,60,0.15)]">
                                    <div className="absolute inset-3 rounded-full border border-dashed border-[var(--l-gold)]/30" />
                                    <span lang="ar" dir="rtl" className="text-[var(--l-gold)] text-6xl md:text-8xl leading-none" style={{ fontFamily: "'Amiri', serif" }}>
                                        {hook.calligraphy.ar}
                                    </span>
                                </div>
                                <p className="text-[var(--l-muted)] text-sm mt-4 max-w-[16rem]">{hook.calligraphy.caption}</p>
                            </MotionDiv>
                        )}
                    </div>
                </section>
            )}

            {/* Intro: full-width scene (Sherlock) */}
            {intro && (
                <section className="relative w-full overflow-hidden bg-[#0b1220]">
                    <img src={images.londres} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220] via-[#0b1220]/55 to-[#0b1220]/5" />
                    <MotionDiv {...reveal} className="relative max-w-6xl mx-auto px-5 md:px-10 pt-44 pb-12 md:pt-72 md:pb-20">
                        <p className="uppercase tracking-[0.3em] text-[#d9b56b] text-xs md:text-sm font-semibold mb-3">{intro.kicker}</p>
                        <h2 className="font-['Georgia',serif] italic text-white text-[2rem] leading-tight md:text-5xl mb-4 max-w-2xl">{intro.title}</h2>
                        <p className="text-white/85 text-base md:text-lg leading-relaxed max-w-xl">{intro.text}</p>
                    </MotionDiv>
                </section>
            )}

            {/* Story: picture + text + timeline */}
            {story && (
                <section className="max-w-6xl mx-auto px-5 md:px-10 py-14 md:py-20 grid md:grid-cols-2 gap-10 md:gap-14 items-center">
                    <MotionDiv {...reveal}>
                        <img
                            src={images[story.image]}
                            alt={story.imageAlt}
                            loading="lazy"
                            decoding="async"
                            className="w-full aspect-[4/5] object-cover rounded-2xl shadow-[0_24px_60px_-20px_rgba(40,25,10,0.55)]"
                        />
                    </MotionDiv>
                    <MotionDiv {...reveal}>
                        <SectionTitle className="mb-4">{story.title}</SectionTitle>
                        <p className="text-[var(--l-body)] text-base leading-relaxed mb-8">{story.text}</p>
                        {story.timeline && (
                            <ol className="relative border-l-2 border-[var(--l-gold)]/40 ml-2 space-y-5">
                                {story.timeline.map((step) => (
                                    <li key={step.label} className="pl-6 relative">
                                        <span className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[var(--l-gold)] ring-4 ring-white" />
                                        <p className="text-[var(--l-gold)] font-bold text-sm tracking-wide">{step.label}</p>
                                        <p className="text-[var(--l-ink)] text-sm leading-relaxed">{step.text}</p>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </MotionDiv>
                </section>
            )}

            {/* Books: each real cover with one line about it */}
            {bookPitches && (
                <section className="bg-[var(--l-soft)] py-14 md:py-20">
                    <div className="max-w-6xl mx-auto px-5 md:px-10">
                        <MotionDiv {...reveal} className="text-center mb-10">
                            <SectionTitle className="mb-2">{bookPitches.title}</SectionTitle>
                            {bookPitches.subtitle && <p className="text-[var(--l-muted)] text-base">{bookPitches.subtitle}</p>}
                        </MotionDiv>
                        <div className={`grid gap-6 ${gridCols(bookPitches.items.length)}`}>
                            {bookPitches.items.map((item) => {
                                const book = bookById[String(item.bookId)];
                                if (!book) return null;
                                return (
                                    <MotionDiv key={item.bookId} {...reveal} className="bg-white rounded-2xl p-5 md:p-6 shadow-[0_8px_30px_-12px_rgba(40,25,10,0.25)] flex md:flex-col gap-5">
                                        <img
                                            src={book.coverImage}
                                            alt={plainTitle(book.title)}
                                            loading="lazy"
                                            className="w-24 md:w-36 aspect-[5/7] object-cover rounded-md shadow-[0_10px_24px_-8px_rgba(40,25,10,0.5)] flex-shrink-0 md:mx-auto"
                                        />
                                        <div className="md:text-center">
                                            <h3 className="font-bold text-[var(--l-ink)] text-lg leading-snug mb-2" style={{ fontFamily: 'var(--l-serif)' }}>
                                                {item.title || plainTitle(book.title)}
                                            </h3>
                                            <p className="text-[var(--l-body)] text-sm leading-relaxed">{item.pitch}</p>
                                        </div>
                                    </MotionDiv>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Values: one small picture and one sentence per book */}
            {values && (
                <section className="bg-[var(--l-soft)] py-12 md:py-20">
                    <div className="max-w-3xl mx-auto px-5 md:px-10">
                        <SectionTitle className="mb-7 md:mb-10 md:text-center">{values.title}</SectionTitle>
                        <ul className="space-y-5 md:space-y-7">
                            {values.items.map((item) => (
                                <li key={item.value} className="flex items-center gap-4 md:gap-6">
                                    <img
                                        src={images[item.image]}
                                        alt={item.alt}
                                        width="104"
                                        height="104"
                                        loading="lazy"
                                        decoding="async"
                                        className="w-[104px] h-[104px] md:w-32 md:h-32 rounded-2xl object-cover flex-shrink-0 shadow-[0_6px_18px_-8px_rgba(27,42,74,0.45)]"
                                    />
                                    <p className="text-[var(--l-body)] text-base md:text-lg leading-relaxed pt-0.5">
                                        <cite className="not-italic font-semibold text-[var(--l-ink)]" style={{ fontFamily: 'var(--l-serif)' }}>{item.book}</cite>
                                        {' : '}
                                        <strong className="font-bold text-[var(--l-ink)]">{item.value}</strong>. {item.text}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {/* Parents' reviews: shown only when real ones are filled in */}
            {reviews?.items?.length > 0 && (
                <section className="max-w-5xl mx-auto px-5 md:px-10 py-12 md:py-20">
                    <SectionTitle className="mb-7 md:mb-10 md:text-center">{reviews.title}</SectionTitle>
                    <div className={`grid gap-4 md:gap-6 ${gridCols(reviews.items.length)}`}>
                        {reviews.items.map((r) => (
                            <figure key={`${r.name}-${r.wilaya}`} className="bg-white rounded-2xl p-5 md:p-6 border border-black/[0.06]">
                                <Quote className="w-6 h-6 text-[var(--l-gold)] mb-2" aria-hidden="true" />
                                <blockquote className="text-[var(--l-ink)] text-base leading-relaxed">{r.text}</blockquote>
                                <figcaption className="text-[var(--l-muted)] text-sm mt-3">
                                    {r.name}, {r.wilaya}
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </section>
            )}

            {/* Emotion: a low picture band on phones (a quarter of the screen at most), then the words */}
            {emotion && (
                <section className="max-w-5xl mx-auto px-5 md:px-10 py-12 md:py-20 md:grid md:grid-cols-[0.9fr_1.1fr] md:gap-14 md:items-center">
                    <img
                        src={images[emotion.image]}
                        alt={emotion.alt}
                        width="800"
                        height="993"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-[25svh] md:h-auto md:max-h-[520px] md:aspect-[4/5] object-cover rounded-2xl mb-6 md:mb-0"
                        style={{ objectPosition: emotion.position || 'center' }}
                    />
                    <p className="text-[var(--l-ink)] text-xl leading-[1.55] md:text-[1.7rem] md:leading-[1.5]" style={{ fontFamily: 'var(--l-serif)' }}>
                        {emotion.text}
                    </p>
                </section>
            )}

            {bookStories && <BookStories section={bookStories} books={books} />}
            {trio && <Trio section={trio} />}

            {/* What you get (Sherlock) */}
            {contents && (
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
                        <SectionTitle className="mb-2">{contents.title}</SectionTitle>
                        <p className="text-[var(--l-muted)] text-base mb-6">{contents.subtitle}</p>
                        <ul className="grid sm:grid-cols-2 gap-x-5 gap-y-3 mb-8">
                            {books.map((b) => (
                                <li key={b.id} className="flex items-center gap-3">
                                    <img src={b.coverImage} alt="" loading="lazy" className="w-9 h-[52px] object-cover rounded-[3px] shadow-[0_2px_8px_-2px_rgba(0,30,70,0.4)] flex-shrink-0" />
                                    <span className="text-[var(--l-ink)] text-sm font-medium leading-snug">{plainTitle(b.title)}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2 mb-6">
                            <span className="font-extrabold text-[var(--l-price)] text-3xl md:text-4xl">{priceLabel}</span>
                            {bookCountLabel && <span className="text-[var(--l-muted)] text-sm">· {bookCountLabel}</span>}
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
            )}

            {/* Reasons as a short list: icon on the left, a few words on the right */}
            {reasons && reasons.layout === 'list' && (
                <section className="bg-[var(--l-soft)] py-12 md:py-20">
                    <div className="max-w-5xl mx-auto px-5 md:px-10">
                        <SectionTitle className="mb-7 md:mb-10 md:text-center">{reasons.title}</SectionTitle>
                        <ul className="grid gap-6 md:grid-cols-2 md:gap-x-14 md:gap-y-10">
                            {reasons.items.map((item) => {
                                const Icon = ICONS[item.icon] || BookOpen;
                                return (
                                    <li key={item.title} className="flex items-start gap-4">
                                        <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[var(--l-dark)] text-[var(--l-gold)] flex-shrink-0">
                                            <Icon className="w-5 h-5" aria-hidden="true" />
                                        </span>
                                        <div>
                                            <h3 className="font-bold text-[var(--l-ink)] text-lg leading-snug">{item.title}</h3>
                                            <p className={`text-[var(--l-body)] ${smallText} leading-relaxed mt-1`}>{item.text}</p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </section>
            )}

            {/* Reasons */}
            {reasons && reasons.layout !== 'list' && (
                <section className={`${bookPitches ? '' : 'bg-[var(--l-soft)]'} py-14 md:py-20`}>
                    <div className="max-w-6xl mx-auto px-5 md:px-10">
                        <MotionDiv {...reveal}>
                            <SectionTitle className="text-center mb-10">{reasons.title}</SectionTitle>
                        </MotionDiv>
                        <div className={`grid gap-5 ${gridCols(reasons.items.length)}`}>
                            {reasons.items.map((item) => {
                                const Icon = ICONS[item.icon] || BookOpen;
                                return (
                                    <MotionDiv key={item.title} {...reveal} className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_-12px_rgba(28,45,85,0.25)] border border-black/[0.03]">
                                        <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--l-dark)] text-[var(--l-gold)] mb-4">
                                            <Icon className="w-6 h-6" />
                                        </span>
                                        <h3 className="font-bold text-[var(--l-ink)] text-lg mb-2">{item.title}</h3>
                                        <p className={`text-[var(--l-body)] ${smallText} leading-relaxed`}>{item.text}</p>
                                    </MotionDiv>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Moments: one picture becomes a wide card, two sit side by side */}
            {moments && moments.length === 1 && (
                <section className="max-w-6xl mx-auto px-5 md:px-10 pb-14 md:pb-20">
                    <MotionDiv {...reveal} className="grid md:grid-cols-2 rounded-2xl overflow-hidden bg-[var(--l-dark)] shadow-[0_24px_60px_-24px_rgba(40,25,10,0.5)]">
                        <img src={images[moments[0].image]} alt={moments[0].alt} loading="lazy" decoding="async" className="w-full h-full aspect-[4/5] md:aspect-auto object-cover" />
                        <div className="p-7 md:p-12 flex flex-col justify-center text-white">
                            <p className="text-3xl md:text-4xl mb-3" style={{ fontFamily: 'var(--l-serif)' }}>{moments[0].title}</p>
                            <p className="text-white/85 text-base leading-relaxed mb-7">{moments[0].text}</p>
                            <CtaButton onClick={onAddToCart} className="w-full sm:w-auto self-start">{final.cta}</CtaButton>
                        </div>
                    </MotionDiv>
                </section>
            )}
            {moments && moments.length > 1 && landing.momentsLayout === 'cards' && (
                <section className="max-w-6xl mx-auto px-5 md:px-10 pb-14 md:pb-20 grid sm:grid-cols-2 gap-6 md:gap-8">
                    {moments.map((m) => (
                        <MotionDiv key={m.title} {...reveal} className="bg-[var(--l-soft)] rounded-2xl overflow-hidden shadow-[0_20px_50px_-24px_rgba(40,25,10,0.45)]">
                            <img src={images[m.image]} alt={m.alt} loading="lazy" decoding="async" className="w-full aspect-square object-cover" />
                            <div className="p-5 md:p-7">
                                <p className="text-[var(--l-ink)] font-bold text-2xl md:text-3xl leading-tight mb-2" style={{ fontFamily: 'var(--l-serif)' }}>{m.title}</p>
                                <p className="text-[var(--l-body)] text-sm md:text-base leading-relaxed">{m.text}</p>
                            </div>
                        </MotionDiv>
                    ))}
                </section>
            )}
            {moments && moments.length > 1 && landing.momentsLayout !== 'cards' && (
                <section className="max-w-6xl mx-auto px-5 md:px-10 py-14 md:py-20 grid sm:grid-cols-2 gap-5 md:gap-8">
                    {moments.map((m) => (
                        <MotionDiv key={m.title} {...reveal}>
                            <figure className="relative rounded-2xl overflow-hidden aspect-[4/5] shadow-[0_24px_60px_-24px_rgba(11,18,32,0.5)]">
                                <img src={images[m.image]} alt={m.alt} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                                <figcaption className="absolute inset-x-0 bottom-0 p-5 md:p-6 text-white">
                                    <p className="italic text-2xl md:text-3xl mb-1" style={{ fontFamily: 'var(--l-serif)' }}>{m.title}</p>
                                    <p className="text-white/85 text-sm md:text-base">{m.text}</p>
                                </figcaption>
                            </figure>
                        </MotionDiv>
                    ))}
                </section>
            )}

            {/* Steps to order */}
            {/* Steps to order: small, it only reassures */}
            {steps && (
                <section className="max-w-5xl mx-auto px-5 md:px-10 pb-8 md:pb-12">
                    <h2 className="font-bold text-[var(--l-ink)] text-lg md:text-2xl mb-3 md:mb-5 md:text-center" style={{ fontFamily: 'var(--l-heading)' }}>
                        {steps.title}
                    </h2>
                    <ol className="grid md:grid-cols-3 gap-2.5 md:gap-6">
                        {steps.items.map((text, i) => (
                            <li key={text} className="flex items-start gap-3">
                                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--l-gold)] text-white font-bold text-sm flex items-center justify-center">{i + 1}</span>
                                <p className="text-[var(--l-ink)] text-sm md:text-base leading-snug pt-1">{text}</p>
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            {/* Reassurance, compact: 2 x 2 small items */}
            {trust && trust.compact && (
                <section className="max-w-3xl mx-auto px-5 md:px-10 pb-8 md:pb-12">
                    <h2 className="font-bold text-[var(--l-ink)] text-lg md:text-2xl mb-3 md:mb-5 md:text-center" style={{ fontFamily: 'var(--l-heading)' }}>
                        {trust.title}
                    </h2>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-4 border border-black/10 rounded-2xl p-4 md:p-6">
                        {trust.items.map((item) => {
                            const Icon = ICONS[item.icon] || ShieldCheck;
                            return (
                                <div key={item.title} className="flex items-start gap-2.5">
                                    <Icon className="w-5 h-5 text-[var(--l-gold)] flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-semibold text-[var(--l-ink)] text-sm leading-snug">{item.title}</p>
                                        <p className="text-[var(--l-muted)] text-xs leading-snug mt-0.5">{item.text}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Reassurance */}
            {trust && !trust.compact && (
                <section className={`max-w-6xl mx-auto px-5 md:px-10 pb-14 md:pb-20 ${landing.largeText ? 'pt-12 md:pt-16' : ''}`}>
                    <MotionDiv {...reveal} className="bg-[var(--l-dark)] text-white rounded-2xl px-6 py-8 md:px-10 md:py-10">
                        <h2 className="font-bold text-xl md:text-2xl text-center mb-8">{trust.title}</h2>
                        <div className={`grid gap-6 ${trust.items.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'}`}>
                            {trust.items.map((item) => {
                                const Icon = ICONS[item.icon] || ShieldCheck;
                                return (
                                    <div key={item.title} className="flex sm:flex-col items-center sm:text-center gap-4 sm:gap-2">
                                        <Icon className="w-9 h-9 text-[var(--l-gold)] flex-shrink-0" />
                                        <div>
                                            <p className="font-semibold text-base">{item.title}</p>
                                            <p className={`text-white/75 ${smallText}`}>{item.text}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </MotionDiv>
                </section>
            )}

            {/* FAQ */}
            {faq && (
                <section className="max-w-3xl mx-auto px-5 md:px-10 pb-14 md:pb-20">
                    <SectionTitle className="text-center mb-6 !text-2xl md:!text-3xl">{faq.title}</SectionTitle>
                    <div className="divide-y divide-[#e3e7ee] border-y border-[#e3e7ee]">
                        {faq.items.map((item) => (
                            <details key={item.q} className="group py-4">
                                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-[var(--l-ink)] text-base [&::-webkit-details-marker]:hidden">
                                    {item.q}
                                    <ChevronDown className="w-5 h-5 text-[var(--l-muted)] flex-shrink-0 transition-transform group-open:rotate-180" />
                                </summary>
                                <p className={`text-[var(--l-body)] ${smallText} leading-relaxed mt-2`}>{item.a}</p>
                            </details>
                        ))}
                    </div>
                </section>
            )}

            {/* Final call to action */}
            {final && (
                <section className="relative w-full overflow-hidden bg-[#0b1220]" style={final.background === 'plain' ? { background: 'var(--l-dark)' } : undefined}>
                    {final.background !== 'plain' && images.londres && (
                        <>
                            <img src={images.londres} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-bottom opacity-60" />
                            <div className="absolute inset-0 bg-[#0b1220]/60" />
                        </>
                    )}
                    {final.watermark && (
                        <span lang="ar" dir="rtl" aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-[var(--l-gold)] opacity-[0.07] text-[6rem] md:text-[14rem] leading-none select-none pointer-events-none" style={{ fontFamily: "'Amiri', serif" }}>
                            {final.watermark}
                        </span>
                    )}
                    <MotionDiv {...reveal} className="relative max-w-3xl mx-auto px-5 py-16 md:py-24 text-center">
                        <h2 className="text-white text-3xl md:text-5xl leading-tight mb-4" style={{ fontFamily: final.background === 'plain' ? 'var(--l-serif)' : "'Georgia', serif", fontStyle: final.background === 'plain' ? 'normal' : 'italic' }}>
                            {final.title}
                        </h2>
                        <p className="text-white/85 text-lg mb-8">
                            <span className="font-['Poppins'] font-extrabold text-white text-3xl md:text-4xl not-italic">{priceLabel}</span>
                            {bookCountLabel && <span className="ml-2">· {bookCountLabel}</span>}
                        </p>
                        <div ref={finalRef}>
                            <CtaButton onClick={onAddToCart} className="w-full sm:w-auto">{final.cta}</CtaButton>
                        </div>
                        {final.note && <p className="text-[var(--l-gold)] font-semibold text-sm tracking-wide mt-4">{final.note}</p>}
                    </MotionDiv>
                </section>
            )}

            {/* Sticky add-to-cart bar, phones only */}
            <div
                aria-hidden={!showBar}
                className={`md:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur border-t border-[#e3e7ee] shadow-[0_-8px_24px_-12px_rgba(11,18,32,0.35)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ${showBar ? 'translate-y-0' : 'translate-y-full pointer-events-none'}`}
            >
                <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                        {stickyLabel && <p className="text-[var(--l-ink)] text-sm font-semibold truncate mb-1">{stickyLabel}</p>}
                        <p className="font-extrabold text-[var(--l-price)] text-xl leading-none">{priceLabel}</p>
                        {!stickyLabel && bookCountLabel && <p className="text-[var(--l-muted)] text-xs mt-1">{bookCountLabel}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onAddToCart}
                        tabIndex={showBar ? 0 : -1}
                        className="inline-flex items-center justify-center gap-2 h-12 px-4 rounded-xl bg-[var(--l-cta)] active:bg-[var(--l-cta-hover)] text-white font-bold text-sm shadow-md"
                    >
                        <ShoppingCart className="w-4 h-4" />
                        {stickyCta}
                    </button>
                </div>
            </div>
        </div>
    );
}
