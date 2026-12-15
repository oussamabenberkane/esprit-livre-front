import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronDown, ShoppingCart, CheckCircle2, HandCoins, Truck, ShieldCheck } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import MarkdownContent from '../components/common/MarkdownContent';
import BookCard from '../components/common/BookCard';
import PackCardCompact from '../components/common/PackCardCompact';
import PackBooksPopup from '../components/common/PackBooksPopup';
import PackHeroImage from '../components/common/PackHeroImage';
import PackLanding from '../components/packs/PackLanding';
import StoryHero from '../components/packs/storybook/StoryHero';
import StorybookLanding from '../components/packs/storybook/StorybookLanding';
import EssaiPack from '../components/packs/essai/EssaiPack';
import { paperStyle } from '../components/packs/essai/essaiTheme';
import { getPackLanding } from '../data/packLandings';
import { AD_ONLY_PACKS, isAdOnlyPack } from '../data/adOnlyPacks';
import SeeMore from '../components/buttons/SeeMore';
import CartConfirmationPopup from '../components/common/cartConfirmationPopup';
import FloatingCartBadge from '../components/common/FloatingCartBadge';
import BookDetailsSkeleton from '../components/common/skeletons/BookDetailsSkeleton';
import { getBookPackById, getAllBookPacks } from '../services/bookPackService';
import { fetchAllBooks, fetchBookRecommendations } from '../services/books.service';
import { getBookCoverUrl, getPackPhotoUrl } from '../utils/imageUtils';
import { useCart } from '../contexts/CartContext';
import { trackViewContent, trackAddToCart, trackCardAddToCart } from '../services/pixel.service';

const OTHER_PACKS_COUNT = 12;
const OTHER_BOOKS_COUNT = 12;

// The rows below the pack wait for its covers (or this long at most), so they don't compete for bandwidth
const ROWS_WAIT_MAX_MS = 4000;

// Resolves once every image has loaded or failed, or after maxMs
const waitForImages = (urls, maxMs) =>
    new Promise((resolve) => {
        let left = urls.length;
        if (!left) return resolve();
        const timer = setTimeout(resolve, maxMs);
        const done = () => {
            left -= 1;
            if (left <= 0) {
                clearTimeout(timer);
                resolve();
            }
        };
        urls.forEach((url) => {
            const img = new Image();
            img.onload = done;
            img.onerror = done;
            img.src = url;
        });
    });

const formatDA = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n || 0));
const plainText = (s = '') => s.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();

// API pack → shape used by the pack card, the popups and this page
const mapPack = (pack) => {
    const books = (pack.books || []).map((b) => ({
        id: b.id,
        title: b.title,
        author: b.author?.name || '',
        price: parseFloat(b.price) || 0,
        coverImage: getBookCoverUrl(b.id),
        language: b.language,
        stockQuantity: b.stockQuantity,
        visibleInCatalog: b.visibleInCatalog !== false,
    }));
    return {
        ...pack,
        books,
        originalPrice: books.reduce((sum, b) => sum + b.price, 0),
        packPrice: parseFloat(pack.price) || 0,
        photoUrl: getPackPhotoUrl(pack),
    };
};

// A horizontally scrolling row of cards with a title, like the book page's recommendations
const CardRow = ({ title, seeMoreTo, children }) => (
    <section className="w-full section-spacing bg-white">
        <div className="container-main container-padding">
            <div className="flex justify-between items-center mb-fluid-sm gap-2">
                <h2 className="text-brand-blue font-bold text-[clamp(0.875rem,3vw,var(--font-size-fluid-h2))]">{title}</h2>
                <div className="scale-[0.85] xs:scale-100 origin-right">
                    <SeeMore to={seeMoreTo} />
                </div>
            </div>
            <div className="flex pt-fluid-xs gap-fluid-md overflow-x-auto scrollbar-hide pb-4 snap-x">
                {children}
            </div>
        </div>
    </section>
);

const PackDetails = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams();
    const { addToCart, addPackToCart } = useCart();

    // An ad-only pack (a pack "3 books of your choice") is sold on its ad page only
    useEffect(() => {
        if (isAdOnlyPack(id)) navigate(`/offre/${AD_ONLY_PACKS[Number(id)]}`, { replace: true });
    }, [id, navigate]);

    const [pack, setPack] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showContent, setShowContent] = useState(false);
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [otherPacks, setOtherPacks] = useState([]);
    const [otherBooks, setOtherBooks] = useState([]);

    // Cart confirmation popup
    const [cartItem, setCartItem] = useState(null);
    const [cartPackBooks, setCartPackBooks] = useState([]);
    const [showCartPopup, setShowCartPopup] = useState(false);

    // The first "order" button: the sales page's sticky bar shows up once it has left the screen
    const [heroCtaEl, setHeroCtaEl] = useState(null);
    const [heroCtaVisible, setHeroCtaVisible] = useState(true);
    useEffect(() => {
        if (!heroCtaEl) return undefined;
        const io = new IntersectionObserver(([entry]) => setHeroCtaVisible(entry.isIntersecting));
        io.observe(heroCtaEl);
        return () => io.disconnect();
    }, [heroCtaEl]);

    // A sales page is known from the URL: its main pictures can start loading before the pack data
    const earlyLanding = getPackLanding(id, i18n.language);
    const earlyImages = [
        earlyLanding?.packPhotoNight || earlyLanding?.packPhoto,
        ...Object.values(earlyLanding?.covers || {}),
    ].filter(Boolean);

    // Load the pack
    useEffect(() => {
        let cancelled = false;
        window.scrollTo(0, 0);
        setLoading(true);
        setShowFullDescription(false);
        setShowContent(false);

        getBookPackById(parseInt(id, 10))
            .then((data) => {
                if (cancelled) return;
                const mapped = mapPack(data);
                setPack(mapped);
                trackViewContent({ id: `pack-${mapped.id}`, name: plainText(mapped.title), value: mapped.packPrice });
            })
            .catch(() => {
                if (!cancelled) setPack(null);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [id]);

    // Other packs and other books, once the pack's own covers are in
    useEffect(() => {
        if (!pack) return undefined;
        let cancelled = false;
        setOtherPacks([]);
        setOtherBooks([]);
        // A sales page with its own light covers shows only those: waiting on the catalogue
        // covers (about 0.8 MB for 3 books) would download pictures nobody sees, and on a slow
        // connection they would hold back the covers at the top of the page
        const landingCovers = getPackLanding(pack.id)?.covers;
        const covers = landingCovers
            ? Object.values(landingCovers)
            : [pack.photoUrl, ...pack.books.map((b) => b.coverImage)].filter(Boolean);
        const coversReady = waitForImages(covers, ROWS_WAIT_MAX_MS);

        coversReady
            .then(() => (cancelled ? null : getAllBookPacks({ page: 0, size: OTHER_PACKS_COUNT + 1 })))
            .then((res) => {
                if (cancelled || !res) return;
                const list = (res?.content || res || []).filter((p) => p.id !== pack.id).map(mapPack);
                setOtherPacks(list.slice(0, OTHER_PACKS_COUNT));
            })
            .catch(() => !cancelled && setOtherPacks([]));

        const packBookIds = new Set(pack.books.map((b) => b.id));
        const keep = (b) => b && b.visibleInCatalog !== false && !packBookIds.has(b.id);
        const seed = pack.books.find((b) => b.visibleInCatalog) || pack.books[0];

        (async () => {
            await coversReady;
            if (cancelled) return;
            let books = [];
            try {
                if (seed) books = (await fetchBookRecommendations(seed.id, 0, OTHER_BOOKS_COUNT)).filter(keep);
            } catch {
                books = [];
            }
            // Packs of "pack only" books get few suggestions: top up with catalogue books
            if (books.length < 4) {
                try {
                    const res = await fetchAllBooks(0, OTHER_BOOKS_COUNT);
                    const seen = new Set(books.map((b) => b.id));
                    books = books.concat((res?.books || []).filter((b) => keep(b) && !seen.has(b.id)));
                } catch {
                    // keep what we have
                }
            }
            if (!cancelled) setOtherBooks(books.slice(0, OTHER_BOOKS_COUNT));
        })();

        return () => {
            cancelled = true;
        };
    }, [pack]);

    // FLAT packs hide the saving, unless their sales page asks to show it
    const showSavings = pack && (pack.pricingMode !== 'FLAT' || getPackLanding(pack.id)?.showSavings) && pack.originalPrice > pack.packPrice;
    const savingsPercent = showSavings ? Math.round(((pack.originalPrice - pack.packPrice) / pack.originalPrice) * 100) : 0;
    const allInStock = pack ? pack.books.every((b) => (b.stockQuantity ?? 1) > 0) : true;

    const packAsCartItem = (p) => ({
        id: p.id,
        title: p.title,
        author: `${p.books.length} ${t('packCard.books')}`,
        price: p.packPrice,
        coverImage: p.books[0]?.coverImage,
        language: null,
        isPack: true,
    });

    const handleAddThisPack = async () => {
        try {
            await addPackToCart(pack.id, 1);
            trackAddToCart({ id: `pack-${pack.id}`, name: plainText(pack.title), value: pack.packPrice, quantity: 1 });
            setCartItem(packAsCartItem(pack));
            setCartPackBooks(pack.books);
            setShowCartPopup(true);
        } catch (error) {
            console.error('Error adding pack to cart:', error);
        }
    };

    const handleAddOtherPack = async (packId) => {
        const p = otherPacks.find((x) => x.id === packId);
        if (!p) return;
        try {
            await addPackToCart(packId, 1);
            trackCardAddToCart({ id: `pack-${p.id}`, name: plainText(p.title), value: p.packPrice, quantity: 1 });
            setCartItem(packAsCartItem(p));
            setCartPackBooks(p.books);
            setShowCartPopup(true);
        } catch (error) {
            console.error('Error adding pack to cart:', error);
        }
    };

    const handleAddOtherBook = async (bookId) => {
        const b = otherBooks.find((x) => x.id === bookId);
        if (!b) return;
        await addToCart(bookId, 1);
        trackCardAddToCart({ id: b.id, name: plainText(b.title), value: b.price, quantity: 1 });
        setCartItem({
            id: b.id,
            title: b.title,
            author: b.author?.name || '',
            price: b.price,
            coverImage: getBookCoverUrl(b.id),
            language: b.language,
            description: b.description,
        });
        setCartPackBooks([]);
        setShowCartPopup(true);
    };

    if (loading) {
        return (
            <main className="w-full max-w-[100vw] overflow-x-hidden">
                {earlyImages.length > 0 && (
                    <Helmet>
                        {earlyImages.map((src) => (
                            <link key={src} rel="preload" as="image" href={src} fetchPriority="high" />
                        ))}
                    </Helmet>
                )}
                <div className="min-h-screen bg-white">
                    <Navbar />
                    <div className="h-20"></div>
                    <section className="w-full section-spacing">
                        <BookDetailsSkeleton />
                    </section>
                    <Footer />
                </div>
            </main>
        );
    }

    if (!pack) {
        return (
            <main className="w-full max-w-[100vw] overflow-x-hidden">
                <div className="min-h-screen bg-white">
                    <Navbar />
                    <div className="h-20"></div>
                    <div className="flex items-center justify-center min-h-[60vh] px-6">
                        <div className="text-center">
                            <h1 className="font-['Poppins'] font-bold text-[#1c2d55] text-fluid-h1 mb-4">{t('packDetails.notFound')}</h1>
                            <p className="font-['Poppins'] text-[#626e82] text-fluid-body mb-6">{t('packDetails.notFoundMessage')}</p>
                            <button
                                onClick={() => navigate('/products?tab=packs')}
                                className="bg-[#00417a] hover:bg-[#003460] text-white font-['Poppins'] font-semibold px-6 py-3 rounded-md transition-colors"
                            >
                                {t('packDetails.seeAllPacks')}
                            </button>
                        </div>
                    </div>
                    <Footer />
                </div>
            </main>
        );
    }

    const landing = getPackLanding(pack.id, i18n.language);
    const hero = landing?.hero;
    // A "bedtime story" page draws its own top and sections (components/packs/storybook)
    const storybook = landing?.look === 'conte' && hero;
    // An author's pack page draws its own top, sections and book sheets (components/packs/essai)
    const essai = landing?.look === 'essai';
    const title = plainText(pack.title);
    const pageTitle = landing?.seo?.title || `${title} | Esprit Livre`;
    const metaDescription = landing?.seo?.description
        || (pack.description
            ? plainText(pack.description).slice(0, 155)
            : t('packDetails.metaDescription', { title, count: pack.books.length }));
    const pageUrl = `https://espritlivre.com/packs/${pack.id}`;
    const bookCountLabel = `${pack.books.length} ${pack.books.length === 1 ? t('packBooksPopup.book') : t('packBooksPopup.books')}`;
    const badgeIconClass = 'w-6 h-6 text-[#b58929]';
    const badges = [
        { icon: <HandCoins className={badgeIconClass} strokeWidth={1.75} />, label: t('packDetails.badges.cashOnDelivery') },
        { icon: <Truck className={badgeIconClass} strokeWidth={1.75} />, label: t('packDetails.badges.wilayas') },
        { icon: <ShieldCheck className={badgeIconClass} strokeWidth={1.75} />, label: t('packDetails.badges.returns') },
    ];

    return (
        <main className="w-full max-w-[100vw] overflow-x-hidden">
            <Helmet>
                <title>{pageTitle}</title>
                <meta name="description" content={metaDescription} />
                <link rel="canonical" href={pageUrl} />
                <meta property="og:title" content={pageTitle} />
                <meta property="og:description" content={metaDescription} />
                <meta property="og:url" content={pageUrl} />
                <meta property="og:type" content="product" />
                {landing?.packPhoto ? (
                    <meta property="og:image" content={new URL(landing.packPhoto, 'https://espritlivre.com').href} />
                ) : (pack.photoUrl || pack.books[0]) && (
                    <meta
                        property="og:image"
                        content={pack.photoUrl ? `https://api.espritlivre.com/api/book-packs/${pack.id}/cover` : `https://api.espritlivre.com/api/books/${pack.books[0].id}/cover`}
                    />
                )}
            </Helmet>

            <div className="min-h-screen bg-white">
                <Navbar />
                <div className="h-20" style={essai ? paperStyle : undefined}></div>

                {essai ? (
                    <EssaiPack
                        landing={landing}
                        packBooks={pack.books}
                        title={title}
                        priceLabel={`${formatDA(pack.packPrice)} DA`}
                        onAddToCart={handleAddThisPack}
                        onBack={() => navigate(-1)}
                        backLabel={t('aria.back')}
                    />
                ) : storybook ? (
                    <StoryHero
                        landing={landing}
                        title={title}
                        priceLabel={`${formatDA(pack.packPrice)} DA`}
                        onAddToCart={handleAddThisPack}
                        ctaRef={setHeroCtaEl}
                        books={pack.books}
                        onShowContent={() => setShowContent(true)}
                        onBack={() => navigate(-1)}
                        backLabel={t('aria.back')}
                    />
                ) : (
                <section className="w-full section-spacing" style={hero && landing.theme?.page ? { background: landing.theme.page } : undefined}>
                    <div className="container-main container-padding md:px-fluid-md">
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-2 text-[#626e82] hover:text-[#1c2d55] transition-colors mb-fluid-md"
                            aria-label={t('aria.back')}
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col md:flex-row gap-fluid-md md:gap-fluid-lg items-start max-w-6xl mx-auto">
                            {/* Pack picture: its photo (or the 3D shelf), opens the pack's content */}
                            {/* A sales page's top keeps the picture under 40% of a phone screen's height */}
                            <div className={`w-full mx-auto md:mx-0 md:w-[44%] md:max-w-none flex-shrink-0 ${hero ? 'max-w-[min(420px,40svh)]' : 'max-w-[420px]'}`}>
                                <PackHeroImage
                                    photoUrl={landing?.packPhoto || pack.photoUrl}
                                    alt={landing?.packPhotoAlt}
                                    books={pack.books}
                                    title={title}
                                    onClick={() => setShowContent(true)}
                                />
                            </div>

                            {hero ? (
                                <div
                                    className="flex flex-col flex-1 min-w-0 w-full md:pt-4 font-['Poppins']"
                                    style={{ '--hero-ink': landing.theme?.ink || '#1c2d55', '--hero-cta': landing.theme?.cta || '#EE0027', '--hero-cta-hover': landing.theme?.ctaHover || '#d00022' }}
                                >
                                    <p className="text-[var(--hero-ink)]/70 text-sm md:text-base font-medium mb-2">{title}</p>
                                    <h1
                                        className="text-[var(--hero-ink)] text-[2.1rem] leading-[1.1] md:text-[3.4rem] md:leading-[1.05] font-semibold"
                                        style={{ fontFamily: landing.theme?.heading || 'inherit' }}
                                    >
                                        {hero.title}
                                    </h1>
                                    <p className="text-[var(--hero-ink)]/85 text-base md:text-lg leading-relaxed mt-3 md:mt-5 max-w-xl">{hero.subtitle}</p>
                                    <p className="text-[var(--hero-ink)] font-extrabold text-[1.9rem] md:text-[2.2rem] leading-none mt-5 md:mt-7">
                                        {formatDA(pack.packPrice)} DA
                                    </p>
                                    <button
                                        ref={setHeroCtaEl}
                                        type="button"
                                        onClick={handleAddThisPack}
                                        className="mt-4 w-full md:w-auto md:self-start h-14 px-4 md:px-8 rounded-xl bg-[var(--hero-cta)] hover:bg-[var(--hero-cta-hover)] active:scale-[0.99] text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-lg shadow-black/15 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--hero-cta)]/30"
                                    >
                                        <ShoppingCart className="w-5 h-5" />
                                        {hero.cta}
                                    </button>
                                    <p className="text-[var(--hero-ink)]/75 text-sm mt-3 text-center md:text-left">{hero.note}</p>
                                </div>
                            ) : (
                            <div className="flex flex-col gap-fluid-sm flex-1 min-w-0 w-full">
                                <div>
                                    <h1 className="font-['Poppins'] font-bold text-[#1c2d55] text-fluid-h1to2 leading-tight mb-1">
                                        {title}
                                    </h1>
                                    <p className="font-['Poppins'] text-[#626e82] text-fluid-small">{bookCountLabel}</p>
                                </div>

                                {/* The books in the pack, as small covers (a sales page may hide them: its photo already shows them) */}
                                {!landing?.hideCoverThumbs && (
                                <div className="flex flex-wrap gap-2">
                                    {pack.books.map((b) => (
                                        <button
                                            key={b.id}
                                            type="button"
                                            onClick={() => setShowContent(true)}
                                            title={plainText(b.title)}
                                            aria-label={plainText(b.title)}
                                            className="w-12 sm:w-14 aspect-[5/7] rounded-[3px] overflow-hidden bg-[#efe4c8] shadow-[0_2px_8px_-2px_rgba(0,30,70,0.35)] hover:-translate-y-0.5 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00417a]"
                                        >
                                            <img src={b.coverImage} alt="" loading="lazy" className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                                )}

                                <div className="flex items-baseline flex-wrap gap-x-3 gap-y-1">
                                    <span className="font-['Poppins'] font-extrabold text-[#00417a] text-[clamp(1.5rem,4vw,2rem)]">
                                        {formatDA(pack.packPrice)} DA
                                    </span>
                                    {showSavings && (
                                        <>
                                            <span className="font-['Poppins'] text-gray-400 line-through text-fluid-small">
                                                {formatDA(pack.originalPrice)} DA
                                            </span>
                                            <span className="text-xs font-bold text-white bg-[#EE0027] px-2 py-0.5 rounded">
                                                -{savingsPercent}%
                                            </span>
                                        </>
                                    )}
                                </div>

                                {/* Packs with a sales page skip the long description: the sales page says it better */}
                                {pack.description && !landing && (
                                    <div>
                                        <div className={`font-['Poppins'] text-[#1c2d55] text-fluid-small ${showFullDescription ? '' : 'line-clamp-4'}`}>
                                            <MarkdownContent compact={!showFullDescription}>{pack.description}</MarkdownContent>
                                        </div>
                                        <button
                                            onClick={() => setShowFullDescription((v) => !v)}
                                            className="font-['Poppins'] font-medium text-[#00417a] text-fluid-vsmall mt-1.5 inline-flex items-center gap-1 hover:underline"
                                        >
                                            {showFullDescription ? t('bookDetails.hideDescription') : t('bookDetails.viewFullDescription')}
                                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${showFullDescription ? 'rotate-180' : ''}`} />
                                        </button>
                                    </div>
                                )}

                                {/* Details card */}
                                <div className="border border-[#c9cfd8] rounded-md p-fluid-sm md:p-fluid-md">
                                    <p className="font-['Poppins'] font-semibold text-[#1c2d55] text-fluid-small mb-fluid-xxs">
                                        {t('bookDetails.soldBy')}
                                    </p>
                                    <div className="flex items-center gap-1.5 mb-fluid-xxs">
                                        <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${allInStock ? 'text-[#198919]' : 'text-blue-600'}`} />
                                        <span className={`font-['Poppins'] font-bold text-fluid-small ${allInStock ? 'text-[#198919]' : 'text-blue-600'}`}>
                                            {allInStock ? t('bookCard.stockStatus.inStock') : t('bookCard.stockStatus.preorder')}
                                        </span>
                                    </div>
                                    <p className="font-['Poppins'] font-semibold text-[#626e82] text-fluid-small mb-fluid-md">
                                        {t('bookDetails.estimatedDelivery')}
                                    </p>
                                    <button
                                        ref={setHeroCtaEl}
                                        onClick={handleAddThisPack}
                                        className="w-full bg-[#ee0027] hover:bg-[#d00022] text-white font-['Poppins'] font-extrabold text-sm rounded-md py-3 px-4 flex items-center justify-center gap-2 transition-colors"
                                    >
                                        <ShoppingCart className="w-4 h-4" />
                                        <span>{t('bookDetails.addToCart')}</span>
                                    </button>
                                </div>

                                {/* Reassurance badges */}
                                <div className="grid grid-cols-3 divide-x divide-[#e3e7ee]">
                                    {badges.map(({ icon, label }) => (
                                        <div key={label} className="flex flex-col items-center text-center gap-1 px-1">
                                            {icon}
                                            <span className="font-['Poppins'] font-medium text-[#1c2d55] text-[11px] sm:text-xs leading-tight">{label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            )}
                        </div>
                    </div>
                </section>
                )}

                {storybook && (
                    <StorybookLanding
                        landing={landing}
                        priceLabel={`${formatDA(pack.packPrice)} DA`}
                        bookCountLabel={bookCountLabel}
                        onAddToCart={handleAddThisPack}
                        heroCtaVisible={heroCtaVisible}
                    />
                )}

                {landing && !storybook && !essai && (
                    <PackLanding
                        landing={landing}
                        books={pack.books}
                        packPrice={pack.packPrice}
                        originalPrice={pack.originalPrice}
                        priceLabel={`${formatDA(pack.packPrice)} DA`}
                        bookCountLabel={bookCountLabel}
                        onAddToCart={handleAddThisPack}
                        heroCtaVisible={heroCtaVisible}
                    />
                )}

                {otherPacks.length > 0 && (
                    <CardRow title={t('packDetails.otherPacks')} seeMoreTo="/products?tab=packs">
                        {otherPacks.map((p) => (
                            <div key={p.id} className="flex-shrink-0 snap-start book-card-width">
                                <PackCardCompact
                                    id={p.id}
                                    title={p.title}
                                    originalPrice={p.originalPrice}
                                    packPrice={p.packPrice}
                                    books={p.books}
                                    pricingMode={p.pricingMode}
                                    onAddToCart={handleAddOtherPack}
                                />
                            </div>
                        ))}
                    </CardRow>
                )}

                {otherBooks.length > 0 && (
                    <CardRow title={t('packDetails.otherBooks')} seeMoreTo="/products">
                        {otherBooks.map((b) => {
                            const etiquette = b.tags?.find((tag) => tag.type === 'ETIQUETTE');
                            return (
                                <div key={b.id} className="flex-shrink-0 snap-start book-card-width">
                                    <BookCard
                                        id={b.id}
                                        title={b.title}
                                        author={b.author?.name || ''}
                                        price={b.price}
                                        coverImage={getBookCoverUrl(b.id)}
                                        badge={etiquette ? { type: etiquette.nameEn?.toLowerCase(), nameFr: etiquette.nameFr, nameEn: etiquette.nameEn, colorHex: etiquette.colorHex } : null}
                                        stockStatus={{
                                            available: b.stockQuantity > 0,
                                            text: b.stockQuantity > 0 ? t('bookCard.stockStatus.inStock') : t('bookCard.stockStatus.preorder'),
                                        }}
                                        language={b.language}
                                        stock={b.stockQuantity}
                                        onSale={b.onSale}
                                        discountType={b.discountType}
                                        discountValue={b.discountValue}
                                        onAddToCart={handleAddOtherBook}
                                        isFavorited={b.isLikedByCurrentUser}
                                    />
                                </div>
                            );
                        })}
                    </CardRow>
                )}
            </div>

            <Footer />

            <PackBooksPopup
                isOpen={showContent}
                onClose={() => setShowContent(false)}
                packTitle={pack.title}
                books={pack.books}
                pricingMode={pack.pricingMode}
                backLabel={t('packBooksPopup.backToPack')}
            />

            {cartItem && (
                <CartConfirmationPopup
                    isOpen={showCartPopup}
                    onClose={() => setShowCartPopup(false)}
                    book={cartItem}
                    packBooks={cartPackBooks}
                />
            )}

            <FloatingCartBadge onGoToCart={() => navigate('/cart')} />
        </main>
    );
};

export default PackDetails;
