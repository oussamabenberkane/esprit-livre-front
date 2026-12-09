import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, HandCoins, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import PackBooksPopup from '../components/common/PackBooksPopup';
import CartConfirmationPopup from '../components/common/cartConfirmationPopup';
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
const OfferCard = ({ theme, image, imageAlt, imageFit, label, detail, price, oldPrice, notes = [], cta, onOrder, highlighted, badge, children }) => (
    <article
        className={`relative flex flex-col rounded-2xl bg-white p-4 md:p-5 ${highlighted ? 'border-2 shadow-[0_14px_34px_-18px_rgba(155,28,31,0.55)]' : 'border border-[#e6ddd3]'}`}
        style={highlighted ? { borderColor: theme.price } : undefined}
    >
        {badge && (
            <span className="absolute -top-3 left-4 rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ background: theme.price }}>
                {badge}
            </span>
        )}
        <div className="flex md:flex-col gap-4 flex-1">
            <div className={`${imageFit === 'cover' ? 'w-[92px]' : 'w-[132px]'} md:w-full flex-shrink-0 flex items-center justify-center md:h-60`}>
                <img
                    src={image}
                    alt={imageAlt}
                    className={`w-full h-auto ${imageFit === 'cover' ? 'rounded-md shadow-md md:w-auto md:h-full' : 'object-contain md:h-full'}`}
                    loading="eager"
                />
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

/**
 * Ad page "the book alone or the pack": one book and a pack that contains it, each with its own order button,
 * then the story behind the book and a short FAQ. Pages are described in data/offerLandings.js.
 */
const OfferPage = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { addToCart, addPackToCart } = useCart();
    const offer = getOfferLanding(slug);

    const [book, setBook] = useState(null);
    const [pack, setPack] = useState(null);
    const [loading, setLoading] = useState(Boolean(offer));
    const [showPackContent, setShowPackContent] = useState(false);
    const [cartItem, setCartItem] = useState(null);
    const [cartPackBooks, setCartPackBooks] = useState([]);
    const [showCartPopup, setShowCartPopup] = useState(false);

    useEffect(() => {
        if (!offer) return undefined;
        let cancelled = false;
        window.scrollTo(0, 0);
        setLoading(true);
        Promise.all([
            fetchBookById(offer.bookId).catch(() => null),
            getBookPackById(offer.packId).catch(() => null),
        ]).then(([b, p]) => {
            if (cancelled) return;
            // price: what the customer pays (the promotion set in the admin, if any); listPrice: the book's normal price
            const bookData = b ? { ...b, price: computeEffectivePrice(b), listPrice: parseFloat(b.price) || 0, coverImage: getBookCoverUrl(b.id) } : null;
            const packData = p?.active === false ? null : p && {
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
            };
            setBook(bookData);
            setPack(packData);
            setLoading(false);
            if (bookData) trackViewContent({ id: bookData.id, name: plainText(bookData.title), value: bookData.price });
        });
        return () => {
            cancelled = true;
        };
    }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!offer || (!loading && !book && !pack)) return <NotFound404 />;

    const theme = offer.theme;
    const pageUrl = `https://espritlivre.com/offre/${offer.slug}`;
    const story = getPackLanding(offer.story.packId, 'fr')?.bookStories?.items?.find((s) => s.bookId === offer.story.bookId);

    const orderBook = async () => {
        await addToCart(book.id, 1);
        trackAddToCart({ id: book.id, name: plainText(book.title), value: book.price, quantity: 1 });
        setCartItem({
            id: book.id,
            title: book.title,
            author: book.author?.name || '',
            price: book.price,
            coverImage: book.coverImage,
            language: book.language,
            description: book.description,
        });
        setCartPackBooks([]);
        setShowCartPopup(true);
    };

    const orderPack = async () => {
        await addPackToCart(pack.id, 1);
        trackAddToCart({ id: `pack-${pack.id}`, name: plainText(pack.title), value: pack.packPrice, quantity: 1 });
        setCartItem({
            id: pack.id,
            title: pack.title,
            author: `${pack.books.length} livres`,
            price: pack.packPrice,
            coverImage: pack.books[0]?.coverImage,
            language: null,
            isPack: true,
        });
        setCartPackBooks(pack.books);
        setShowCartPopup(true);
    };

    const packNotes = [];
    if (pack && book) {
        if (pack.books.length > 1) packNotes.push(fill(offer.pack.perBook, { price: formatDA(pack.packPrice / pack.books.length) }));
        if (pack.packPrice > book.price) packNotes.push(fill(offer.pack.extra, { diff: formatDA(pack.packPrice - book.price) }));
    }

    const offers = (layout) => (
        <div className={`grid gap-5 ${book && pack ? 'md:grid-cols-2' : ''} ${layout === 'final' ? 'max-w-3xl mx-auto' : ''}`}>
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
                <meta property="og:image" content={new URL(offer.packPhoto, 'https://espritlivre.com').href} />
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

            {cartItem && (
                <CartConfirmationPopup isOpen={showCartPopup} onClose={() => setShowCartPopup(false)} book={cartItem} packBooks={cartPackBooks} />
            )}

            <FloatingCartBadge onGoToCart={() => navigate('/cart')} />
        </main>
    );
};

export default OfferPage;
