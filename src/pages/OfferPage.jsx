import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronDown, HandCoins, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import PackBooksPopup from '../components/common/PackBooksPopup';
import FloatingCartBadge from '../components/common/FloatingCartBadge';
import BookDetailsSkeleton from '../components/common/skeletons/BookDetailsSkeleton';
import NotFound404 from './NotFound404';
import { getOfferLanding } from '../data/offerLandings';
import { getPackLanding } from '../data/packLandings';
import { fetchBookById } from '../services/books.service';
import { getBookPackById } from '../services/bookPackService';
import { getBookCoverUrl } from '../utils/imageUtils';
import { computeEffectivePrice } from '../services/cart.service';
import { useCart } from '../contexts/CartContext';
import { trackAddToCart, trackViewContent } from '../services/pixel.service';

const formatDA = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n || 0));
const plainText = (s = '') => s.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
const fill = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (_, k) => values[k] ?? '');
const REASSURANCE_ICONS = [HandCoins, Truck, ShieldCheck];

/** One of the two offers: picture beside its name and price (above them on large screens), then the order button. */
const OfferCard = ({ theme, image, imageAlt, imageFit, visual, label, detail, price, oldPrice, notes = [], cta, onOrder, highlighted, badge, children }) => (
    <article
        className={`relative flex flex-col rounded-2xl bg-white p-4 md:p-5 ${highlighted ? 'border-2 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)]' : 'border border-[#e6ddd3]'}`}
        style={highlighted ? { borderColor: theme.price } : undefined}
    >
        {badge && (
            <span className="absolute -top-3 left-4 rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: theme.price }}>
                {badge}
            </span>
        )}
        <div className="flex md:flex-col gap-4 flex-1">
            <div className={`${imageFit === 'cover' ? 'w-[92px]' : 'w-[132px]'} md:w-full flex-shrink-0 flex items-center justify-center md:h-60`}>
                {visual || (
                    <img
                        src={image}
                        alt={imageAlt}
                        className={`w-full h-auto ${imageFit === 'cover' ? 'rounded-md shadow-md md:w-auto md:h-full' : 'object-contain md:h-full'}`}
                        loading="eager"
                    />
                )}
            </div>
            <div className="flex flex-col min-w-0">
                <p className="text-sm font-semibold" style={{ color: theme.price }}>{label}</p>
                <p className="text-[0.95rem] leading-snug mt-0.5" style={{ color: theme.body }}>{detail}</p>
                <p className="flex items-baseline flex-wrap gap-x-2.5 mt-2">
                    <span className="font-bold text-[1.7rem] leading-none" style={{ color: oldPrice ? theme.price : theme.ink, fontFamily: theme.heading }}>
                        {formatDA(price)} DA
                    </span>
                    {oldPrice > price && (
                        <s className="text-base" style={{ color: theme.muted }}>{formatDA(oldPrice)} DA</s>
                    )}
                </p>
                {notes.map((note) => (
                    <p key={note} className="text-sm leading-snug mt-1.5" style={{ color: theme.muted }}>{note}</p>
                ))}
                {children}
            </div>
        </div>
        <button
            type="button"
            onClick={onOrder}
            className="mt-4 w-full inline-flex items-center justify-center gap-2 h-12 rounded-xl px-4 font-semibold text-base whitespace-nowrap transition active:scale-[0.98] hover:brightness-110"
            style={highlighted ? { background: theme.price, color: '#fff' } : { border: `1.5px solid ${theme.price}`, color: theme.price }}
        >
            <ShoppingCart className="w-[18px] h-[18px]" aria-hidden="true" />
            {cta}
        </button>
    </article>
);

/** A pack without its own picture: its covers fanned out. */
const CoverFan = ({ books }) => {
    const shown = books.slice(0, 6);
    const mid = (shown.length - 1) / 2;
    return (
        <div className="relative w-full h-[116px] md:h-full" aria-hidden="true">
            {shown.map((b, i) => (
                <img
                    key={b.id}
                    src={b.coverImage}
                    alt=""
                    className="absolute bottom-0 left-1/2 h-[80%] md:h-[88%] w-auto rounded-[3px] shadow-md origin-bottom"
                    style={{ transform: `translateX(calc(-50% + ${(i - mid) * 8}%)) rotate(${(i - mid) * 4}deg)`, zIndex: i }}
                    loading="eager"
                />
            ))}
        </div>
    );
};

/**
 * Pack "N books of your choice": the pack's covers to tap, a counter, and the order button once N are picked.
 * Tapping a picked cover un-picks it; once N are picked the others wait until one is un-picked.
 */
const ChoiceCard = ({ theme, texts, pack, count, picked, onToggle, onOrder }) => {
    const left = count - picked.length;
    const full = left <= 0;
    const status = full ? texts.done : fill(left === 1 ? texts.remainingOne : texts.remainingMany, { n: left });
    return (
        <article className="relative flex flex-col rounded-2xl bg-white p-4 md:p-5 border border-[#e3ddd2]">
            <p className="text-sm font-semibold" style={{ color: theme.price }}>{texts.label}</p>
            <p className="text-[0.95rem] leading-snug mt-0.5" style={{ color: theme.body }}>{texts.detail}</p>
            <ul className="grid grid-cols-3 gap-2.5 mt-3">
                {pack.books.map((b) => {
                    const rank = picked.indexOf(b.id);
                    const on = rank >= 0;
                    const locked = full && !on;
                    return (
                        <li key={b.id}>
                            <button
                                type="button"
                                onClick={() => onToggle(b.id)}
                                aria-pressed={on}
                                disabled={locked}
                                className={`group relative w-full text-left transition ${locked ? 'opacity-40' : ''}`}
                            >
                                <span
                                    className={`block rounded-md overflow-hidden transition ${on ? 'ring-[3px] ring-offset-2' : 'ring-1 ring-black/5'}`}
                                    style={on ? { '--tw-ring-color': theme.price } : undefined}
                                >
                                    <img src={b.coverImage} alt="" className="block w-full aspect-[2/3] object-cover" loading="eager" />
                                </span>
                                <span
                                    className={`absolute top-1.5 right-1.5 h-6 w-6 rounded-full flex items-center justify-center text-white shadow ${on ? '' : 'bg-white/85 border border-black/10'}`}
                                    style={on ? { background: theme.price } : undefined}
                                    aria-hidden="true"
                                >
                                    {on && <Check className="w-4 h-4" strokeWidth={3} />}
                                </span>
                                <span className="block mt-1.5 text-[0.72rem] leading-tight line-clamp-2" style={{ color: theme.ink }}>
                                    {plainText(b.title)}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
            <p className="flex items-baseline flex-wrap gap-x-2.5 mt-4">
                <span className="font-bold text-[1.7rem] leading-none" style={{ color: theme.ink, fontFamily: theme.heading }}>
                    {formatDA(pack.packPrice)} DA
                </span>
                {texts.perBook && (
                    <span className="text-sm" style={{ color: theme.muted }}>{fill(texts.perBook, { price: formatDA(pack.packPrice / count) })}</span>
                )}
            </p>
            <p className="text-sm font-semibold mt-2" style={{ color: full ? theme.price : theme.body }} aria-live="polite">{status}</p>
            <button
                type="button"
                onClick={onOrder}
                disabled={!full}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 h-12 rounded-xl px-4 font-semibold text-base whitespace-nowrap transition active:scale-[0.98] enabled:hover:brightness-110 disabled:cursor-not-allowed"
                style={full ? { background: theme.price, color: '#fff' } : { border: `1.5px solid ${theme.price}`, color: theme.price, opacity: 0.55 }}
            >
                <ShoppingCart className="w-[18px] h-[18px]" aria-hidden="true" />
                {full ? texts.cta : fill(texts.pending, { n: picked.length })}
            </button>
        </article>
    );
};

/**
 * Ad page with two offers: a pack, and next to it either a book it contains or a pack "N books of your choice".
 * Each has its own order button, which leads straight to the order form. Then the story behind the book or the
 * books one by one, and a short FAQ. Pages are described in data/offerLandings.js.
 */
const OfferPage = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { addToCart, addPackToCart } = useCart();
    const offer = getOfferLanding(slug);

    const [book, setBook] = useState(null);
    const [pack, setPack] = useState(null);
    const [choicePack, setChoicePack] = useState(null);
    const [picked, setPicked] = useState([]);
    const [loading, setLoading] = useState(Boolean(offer));
    const [showPackContent, setShowPackContent] = useState(false);

    useEffect(() => {
        if (!offer) return undefined;
        let cancelled = false;
        window.scrollTo(0, 0);
        setLoading(true);
        const mapPack = (p) => (p?.active === false ? null : p && {
            ...p,
            packPrice: parseFloat(p.price) || 0,
            books: (p.books || []).map((x) => ({
                id: x.id,
                title: x.title,
                author: x.author?.name || '',
                price: parseFloat(x.price) || 0,
                coverImage: getBookCoverUrl(x.id),
                stockQuantity: x.stockQuantity,
                visibleInCatalog: x.visibleInCatalog !== false,
            })),
        });
        Promise.all([
            offer.bookId ? fetchBookById(offer.bookId).catch(() => null) : null,
            getBookPackById(offer.packId).catch(() => null),
            offer.choice ? getBookPackById(offer.choice.packId).catch(() => null) : null,
        ]).then(([b, p, c]) => {
            if (cancelled) return;
            // price: what the customer pays (the promotion set in the admin, if any); listPrice: the book's normal price
            const bookData = b ? { ...b, price: computeEffectivePrice(b), listPrice: parseFloat(b.price) || 0, coverImage: getBookCoverUrl(b.id) } : null;
            const packData = mapPack(p);
            setBook(bookData);
            setPack(packData);
            setChoicePack(mapPack(c));
            setPicked([]);
            setLoading(false);
            if (bookData) trackViewContent({ id: bookData.id, name: plainText(bookData.title), value: bookData.price });
            else if (packData) trackViewContent({ id: `pack-${packData.id}`, name: plainText(packData.title), value: packData.packPrice });
        });
        return () => {
            cancelled = true;
        };
    }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!offer || (!loading && !book && !pack && !choicePack)) return <NotFound404 />;

    const theme = offer.theme;
    const pageUrl = `https://espritlivre.com/offre/${offer.slug}`;
    const story = offer.story && getPackLanding(offer.story.packId, 'fr')?.bookStories?.items?.find((s) => s.bookId === offer.story.bookId);
    const choiceCount = offer.choice?.count || 0;
    const ogImage = offer.packPhoto
        ? new URL(offer.packPhoto, 'https://espritlivre.com').href
        : `https://api.espritlivre.com/api/books/${offer.bookId || offer.books?.[0]?.bookId}/cover`;

    // Two choices only: an order button goes straight to the order form, without the "continue shopping" popup
    const goToOrderForm = () => navigate('/cart', { state: { checkout: true } });

    const orderBook = async () => {
        await addToCart(book.id, 1);
        trackAddToCart({ id: book.id, name: plainText(book.title), value: book.price, quantity: 1 });
        goToOrderForm();
    };

    const orderPack = async () => {
        await addPackToCart(pack.id, 1);
        trackAddToCart({ id: `pack-${pack.id}`, name: plainText(pack.title), value: pack.packPrice, quantity: 1 });
        goToOrderForm();
    };

    const togglePick = (bookId) =>
        setPicked((cur) => (cur.includes(bookId) ? cur.filter((x) => x !== bookId) : cur.length < choiceCount ? [...cur, bookId] : cur));

    const orderChoice = async () => {
        if (picked.length !== choiceCount) return;
        await addPackToCart(choicePack.id, 1, picked);
        trackAddToCart({ id: `pack-${choicePack.id}`, name: plainText(choicePack.title), value: choicePack.packPrice, quantity: 1 });
        goToOrderForm();
    };

    // The pack beside the other offer: its price per book (if the offer has that line), and what it costs more
    const otherPrice = book?.price ?? choicePack?.packPrice;
    const packNotes = [];
    if (pack && otherPrice) {
        if (offer.pack.perBook && pack.books.length > 1) packNotes.push(fill(offer.pack.perBook, { price: formatDA(pack.packPrice / pack.books.length) }));
        if (pack.packPrice > otherPrice) packNotes.push(fill(offer.pack.extra, { diff: formatDA(pack.packPrice - otherPrice) }));
    }

    const offers = (layout) => (
        <div className={`grid gap-5 ${(book || choicePack) && pack ? 'md:grid-cols-2' : ''} ${layout === 'final' ? 'max-w-3xl mx-auto' : ''}`}>
            {choicePack && (
                <ChoiceCard
                    theme={theme}
                    texts={offer.choiceCard}
                    pack={choicePack}
                    count={choiceCount}
                    picked={picked}
                    onToggle={togglePick}
                    onOrder={orderChoice}
                />
            )}
            {book && (
                <OfferCard
                    theme={theme}
                    image={book.coverImage}
                    imageAlt={`Couverture de ${plainText(book.title)}`}
                    imageFit="cover"
                    label={offer.book.label}
                    detail={`${offer.title} · ${offer.book.detail}`}
                    price={book.price}
                    oldPrice={book.listPrice}
                    cta={offer.book.cta}
                    onOrder={orderBook}
                />
            )}
            {pack && (
                <OfferCard
                    theme={theme}
                    image={offer.packPhoto}
                    imageAlt={plainText(pack.title)}
                    visual={offer.packPhoto ? null : <CoverFan books={pack.books} />}
                    label={offer.pack.label}
                    detail={offer.pack.detail}
                    price={pack.packPrice}
                    notes={packNotes}
                    cta={offer.pack.cta}
                    onOrder={orderPack}
                    highlighted
                    badge={offer.pack.badge}
                >
                    {layout !== 'final' && (
                        <button type="button" onClick={() => setShowPackContent(true)} className="mt-2 text-sm underline underline-offset-4 self-start" style={{ color: theme.muted }}>
                            {offer.pack.more}
                        </button>
                    )}
                </OfferCard>
            )}
        </div>
    );

    return (
        <main className="w-full max-w-[100vw] overflow-x-hidden">
            <Helmet>
                <title>{offer.seo.title}</title>
                <meta name="description" content={offer.seo.description} />
                {/* Ad page: reached from the ad's link only, not from Google */}
                <meta name="robots" content="noindex, follow" />
                <meta property="og:title" content={offer.seo.title} />
                <meta property="og:description" content={offer.seo.description} />
                <meta property="og:url" content={pageUrl} />
                <meta property="og:type" content="product" />
                <meta property="og:image" content={ogImage} />
                {theme.fontHref && <link rel="stylesheet" href={theme.fontHref} />}
            </Helmet>

            <div className="min-h-screen bg-white font-['Poppins']">
                <Navbar />
                <div className="h-20"></div>

                {loading ? (
                    <section className="w-full section-spacing">
                        <BookDetailsSkeleton />
                    </section>
                ) : (
                    <>
                        {/* The two offers */}
                        <section style={{ background: theme.soft }}>
                            <div className="max-w-5xl mx-auto px-4 md:px-8 pt-14 pb-8 md:pt-12 md:pb-14">
                                <p className="text-sm" style={{ color: theme.muted }}>{offer.kicker}</p>
                                <h1 className="font-bold text-[2.4rem] leading-[1.05] md:text-[3.6rem] mt-1" style={{ color: theme.ink, fontFamily: theme.heading }}>
                                    {offer.title}
                                </h1>
                                <p className="text-base md:text-lg mt-2 mb-7 max-w-2xl" style={{ color: theme.body }}>{offer.subtitle}</p>
                                {offers('top')}
                                <ul className="grid grid-cols-3 gap-2 mt-6 text-center">
                                    {offer.reassurance.map((label, i) => {
                                        const Icon = REASSURANCE_ICONS[i] || ShieldCheck;
                                        return (
                                            <li key={label} className="flex flex-col items-center gap-1.5 text-[0.8rem] md:text-sm leading-tight" style={{ color: theme.body }}>
                                                <Icon className="w-6 h-6" strokeWidth={1.6} style={{ color: theme.price }} aria-hidden="true" />
                                                {label}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        </section>

                        {/* The story behind the book, from the pack's sales page */}
                        {story && (
                            <section className="bg-white">
                                <div className="max-w-3xl mx-auto px-4 md:px-8 py-10 md:py-16">
                                    <h2 className="font-bold text-[1.8rem] md:text-[2.4rem] leading-tight" style={{ color: theme.ink, fontFamily: theme.heading }}>
                                        {offer.storyTitle}
                                    </h2>
                                    <p className="text-base md:text-lg mt-3" style={{ color: theme.body }}>{story.hook}</p>
                                    <ul className="mt-5 space-y-3">
                                        {story.facts.map((fact) => (
                                            <li key={fact} className="flex gap-3 text-base leading-relaxed" style={{ color: theme.body }}>
                                                <span className="mt-[0.6rem] h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: theme.price }} aria-hidden="true" />
                                                {fact}
                                            </li>
                                        ))}
                                    </ul>
                                    {story.quote && (
                                        <blockquote className="mt-7 border-l-2 pl-4" style={{ borderColor: theme.price }}>
                                            <p className="italic text-xl md:text-2xl leading-snug" style={{ color: theme.ink, fontFamily: theme.serif }}>{story.quote.text}</p>
                                            <footer className="text-sm mt-1" style={{ color: theme.muted }}>{story.quote.source}</footer>
                                        </blockquote>
                                    )}
                                </div>
                            </section>
                        )}

                        {/* The books one by one */}
                        {offer.books && (pack || choicePack) && (
                            <section className="bg-white">
                                <div className="max-w-3xl mx-auto px-4 md:px-8 py-10 md:py-16">
                                    <h2 className="font-bold text-[1.8rem] md:text-[2.4rem] leading-tight mb-6" style={{ color: theme.ink, fontFamily: theme.heading }}>
                                        {offer.booksTitle}
                                    </h2>
                                    <ul className="space-y-5">
                                        {offer.books.map((item) => {
                                            const b = (pack || choicePack).books.find((x) => x.id === item.bookId) || (choicePack?.books || []).find((x) => x.id === item.bookId);
                                            if (!b) return null;
                                            return (
                                                <li key={item.bookId} className="flex gap-4 items-start">
                                                    <img src={b.coverImage} alt="" className="w-[64px] md:w-[76px] aspect-[2/3] object-cover rounded-[3px] shadow-md flex-shrink-0" loading="lazy" />
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-lg leading-snug" style={{ color: theme.ink, fontFamily: theme.heading }}>
                                                            {plainText(b.title)} <span className="font-normal text-sm" style={{ color: theme.muted, fontFamily: 'Poppins, sans-serif' }}>{item.year}</span>
                                                        </p>
                                                        <p className="text-base leading-relaxed mt-1" style={{ color: theme.body }}>{item.hook}</p>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            </section>
                        )}

                        {/* FAQ */}
                        <section style={{ background: theme.soft }}>
                            <div className="max-w-3xl mx-auto px-4 md:px-8 py-10 md:py-14">
                                <h2 className="font-bold text-[1.8rem] md:text-[2.4rem] leading-tight mb-4" style={{ color: theme.ink, fontFamily: theme.heading }}>
                                    {offer.faqTitle}
                                </h2>
                                <div className="divide-y divide-[#e6ddd3] border-y border-[#e6ddd3]">
                                    {offer.faq.map((item) => (
                                        <details key={item.q} className="group py-4">
                                            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-base" style={{ color: theme.ink }}>
                                                {item.q}
                                                <ChevronDown className="w-5 h-5 flex-shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                                            </summary>
                                            <p className="mt-2 text-base leading-relaxed" style={{ color: theme.body }}>{item.a}</p>
                                        </details>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* The two offers again */}
                        <section style={{ background: theme.dark }}>
                            <div className="max-w-5xl mx-auto px-4 md:px-8 py-10 md:py-16">
                                <h2 className="font-bold text-[1.8rem] md:text-[2.4rem] leading-tight text-center text-white mb-8" style={{ fontFamily: theme.heading }}>
                                    {offer.finalTitle}
                                </h2>
                                {offers('final')}
                            </div>
                        </section>
                    </>
                )}
            </div>

            <Footer />

            {pack && (
                <PackBooksPopup
                    isOpen={showPackContent}
                    onClose={() => setShowPackContent(false)}
                    packTitle={pack.title}
                    books={pack.books}
                    pricingMode={pack.pricingMode}
                    backLabel="Retour"
                />
            )}

            <FloatingCartBadge onGoToCart={() => navigate('/cart')} />
        </main>
    );
};

export default OfferPage;
