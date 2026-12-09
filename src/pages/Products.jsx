import { Helmet } from 'react-helmet-async'
import Navbar from "../components/common/Navbar"
import Footer from "../components/common/Footer"
import BookCard from "../components/common/BookCard"
import BookCardSkeleton from "../components/common/skeletons/BookCardSkeleton"
import PackCardCompact from "../components/common/PackCardCompact"
import PackCardSkeleton from "../components/common/skeletons/PackCardSkeleton"
import FiltersSection from "../components/allbooks/FiltersSection"
import CartConfirmationPopup from "../components/common/cartConfirmationPopup"
import FloatingCartBadge from "../components/common/FloatingCartBadge"
import { fetchAllBooks, trackSearchClick } from "../services/books.service"
import { getAllBookPacks } from "../services/bookPackService"
import { fetchCategories } from "../services/tags.service"
import { fetchTopAuthors } from "../services/authors.service"
import { useState, useEffect, useRef } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useOnboarding } from '../contexts/OnboardingContext'
import { getBookCoverUrl } from '../utils/imageUtils'
import useProgressiveRender from '../hooks/useProgressiveRender'
import useScrollRestoration from '../hooks/useScrollRestoration'
import { useCart } from '../contexts/CartContext'
import { trackSearch, trackCardAddToCart } from '../services/pixel.service'
import { useFilterPersistence, hasActiveFilters, hasPersistableFilters } from '../hooks/useFilterPersistence'

// Identity of a catalogue request: filters given as {id, name} objects (from the
// URL) or as bare ids (from the filter panel) must give the same key.
const idsOf = (items) => (items || []).map(item => String(typeof item === 'object' && item !== null ? item.id : item)).sort()
const filtersRequestKey = (filters) => {
    const f = filters || {}
    return JSON.stringify({
        categories: idsOf(f.categories),
        authors: idsOf(f.authors),
        languages: (f.languages || []).map(l => (typeof l === 'object' && l !== null ? l.name : l)).sort(),
        search: (f.search || '').trim(),
        minPrice: f.minPrice > 0 ? f.minPrice : 0,
        maxPrice: f.maxPrice !== undefined && f.maxPrice !== null && f.maxPrice < 50000 ? f.maxPrice : 50000,
    })
}

export default function Products() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { addToCart, addPackToCart } = useCart()
    const { startAllBooksTour } = useOnboarding()
    const [currentPage, setCurrentPage] = useState(1)
    const [searchParams, setSearchParams] = useSearchParams()
    // Term the current results come from, for search-click tracking (null when not a search)
    // (decoded the same way as the search sent to the API, so both log the same term)
    const activeSearchTerm = (() => {
        const raw = searchParams.get('search')
        if (!raw) return null
        try { return decodeURIComponent(raw) } catch { return raw }
    })()
    const { savedFilters, saveFilters } = useFilterPersistence('allbooks_filters')
    const [initialFilters, setInitialFilters] = useState(null)
    const [appliedFilters, setAppliedFilters] = useState(null)
    const [showCartPopup, setShowCartPopup] = useState(false)
    const [selectedBook, setSelectedBook] = useState(null)
    const [pageTitle, setPageTitle] = useState(null) // Dynamic page title
    const [searchContext, setSearchContext] = useState(null) // Store search context (type + name)
    const [activeTab, setActiveTab] = useState('books') // 'books' or 'packs'
    const isUnifiedView = hasActiveFilters(appliedFilters)

    // API state
    const [books, setBooks] = useState([])
    const [totalBooks, setTotalBooks] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const booksPerPage = 30

    // Packs state
    const [packs, setPacks] = useState([])
    const [isLoadingPacks, setIsLoadingPacks] = useState(true)

    // Filter data state
    const [categories, setCategories] = useState([])
    const [authors, setAuthors] = useState([])

    // Progressive rendering for books - show them one at a time
    const { visibleItems: visibleBooks, isRendering } = useProgressiveRender(
        books,
        isLoading,
        60 // 60ms delay between each book appearing
    )

    // Restore scroll on back-nav once books have loaded; scroll to top on
    // forward navigation. Replaces the previous unconditional scrollTo(0,0).
    useScrollRestoration(!isLoading);

    // Trigger allbooks tour when redirected from onboarding (?tour=true)
    useEffect(() => {
        if (searchParams.get('tour') !== 'true') return;
        // Remove param from URL without re-mounting
        const next = new URLSearchParams(searchParams);
        next.delete('tour');
        setSearchParams(next, { replace: true });
        // Brief delay so DOM is painted before measuring elements
        setTimeout(() => startAllBooksTour(), 500);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Fetch filter data (categories and authors) on mount
    useEffect(() => {
        const loadFilterData = async () => {
            try {
                const [categoriesData, authorsData] = await Promise.all([
                    fetchCategories(100), // Fetch up to 100 categories
                    fetchTopAuthors(100)  // Fetch up to 100 authors
                ])
                setCategories(categoriesData)
                setAuthors(authorsData)
            } catch (err) {
                console.error('Failed to fetch filter data:', err)
                // Continue without filter data - will fall back to mock data
            }
        }

        loadFilterData()
    }, [])

    // Last search term sent to the pixel — the URL-params effect below re-runs
    // on any param or language change, and re-applying filters re-submits the
    // same text; only a genuinely new term should fire a Search event.
    const lastTrackedSearch = useRef(null)

    // Extract filters from URL params on mount
    useEffect(() => {
        const tab = searchParams.get('tab')
        if (tab === 'packs' || tab === 'books') setActiveTab(tab)

        const categoryId = searchParams.get('categoryId')
        const categoryName = searchParams.get('categoryName')
        const authorId = searchParams.get('authorId')
        const authorName = searchParams.get('authorName')
        const search = searchParams.get('search')
        const searchType = searchParams.get('searchType')

        if (categoryId || authorId || search) {
            const filters = {}
            let context = null

            if (categoryId && categoryName) {
                // Category filter by ID and name (pass both for immediate display)
                filters.categories = [{
                    id: categoryId,
                    name: decodeURIComponent(categoryName)
                }]
                context = { type: 'category', name: decodeURIComponent(categoryName) }
                setPageTitle(t('allBooks.resultsFor', { query: decodeURIComponent(categoryName) }))
            }

            if (authorId && authorName) {
                // Author filter by ID and name (pass both for immediate display)
                filters.authors = [{
                    id: authorId,
                    name: decodeURIComponent(authorName)
                }]
                context = { type: 'author', name: decodeURIComponent(authorName) }
                setPageTitle(t('allBooks.resultsFor', { query: decodeURIComponent(authorName) }))
            }

            if (search) {
                // Direct search (book title or general search)
                filters.search = decodeURIComponent(search)
                context = { type: searchType || 'general', name: decodeURIComponent(search) }
                setPageTitle(t('allBooks.resultsFor', { query: decodeURIComponent(search) }))
                if (decodeURIComponent(search) !== lastTrackedSearch.current) {
                    lastTrackedSearch.current = decodeURIComponent(search)
                    trackSearch(decodeURIComponent(search))
                }
            }

            setSearchContext(context)
            setInitialFilters(filters)
        } else {
            // No URL params — restore saved filters from sessionStorage if available
            setPageTitle(null)
            setSearchContext(null)
            setInitialFilters(savedFilters || null)
        }
    }, [searchParams, t])

    // Auto-apply initial filters from URL params
    useEffect(() => {
        if (initialFilters) {
            setAppliedFilters(initialFilters)
        }
    }, [initialFilters])

    // Filters from the URL or the session arrive one render later: wait for
    // them instead of first loading the whole unfiltered catalogue.
    const urlHasFilters = Boolean(searchParams.get('categoryId') || searchParams.get('authorId') || searchParams.get('search'))
    const waitingForFilters = !appliedFilters && (urlHasFilters || Boolean(savedFilters))

    // The same filters reach appliedFilters several times (URL, then the filter
    // panel re-applying them, then a language change): load once per distinct request.
    const lastLoadKey = useRef(null)
    const loadSeq = useRef(0)

    // Fetch books and packs from API
    useEffect(() => {
        if (waitingForFilters) return
        const loadKey = `${currentPage}|${filtersRequestKey(appliedFilters)}`
        if (loadKey === lastLoadKey.current) return
        lastLoadKey.current = loadKey
        // Only the latest request may update the page (an older one can answer last)
        const seq = ++loadSeq.current
        const isCurrent = () => seq === loadSeq.current

        const loadBooks = async () => {
            try {
                setIsLoading(true)
                setError(null)
                // API uses 0-based page indexing, UI uses 1-based
                const response = await fetchAllBooks(currentPage - 1, booksPerPage, appliedFilters || {})
                if (!isCurrent()) return
                setBooks(response.books)
                setTotalBooks(response.totalElements)
                setTotalPages(response.totalPages)
            } catch (err) {
                if (!isCurrent()) return
                console.error('Failed to fetch books:', err)
                setError(err.message || 'Failed to load books')
                setBooks([])
            } finally {
                if (isCurrent()) setIsLoading(false)
            }
        }

        const loadPacks = async () => {
            // Only show packs on first page
            if (currentPage > 1) {
                if (!isCurrent()) return
                setPacks([])
                setIsLoadingPacks(false)
                return
            }
            try {
                setIsLoadingPacks(true)
                const filters = appliedFilters || {}
                // All packs (there are only a few dozen at most), not just the first 4
                const params = {
                    page: 0,
                    size: 100,
                }
                if (filters.minPrice > 0) params.minPrice = filters.minPrice
                if (filters.maxPrice < 50000) params.maxPrice = filters.maxPrice
                if (filters.search) params.search = filters.search
                if (filters.authors?.length > 0) params.author = filters.authors
                if (filters.categories?.length > 0) params.categories = filters.categories
                if (filters.languages?.length > 0) params.language = filters.languages

                const response = await getAllBookPacks(params)
                if (!isCurrent()) return
                const packsData = response.content || response

                const processedPacks = (Array.isArray(packsData) ? packsData : []).map(pack => {
                    const books = (pack.books || []).map(book => ({
                        id: book.id,
                        title: book.title,
                        author: book.author?.name || 'Unknown',
                        authorId: book.author?.id || null,
                        price: parseFloat(book.price) || 0,
                        coverImage: getBookCoverUrl(book.id),
                        language: book.language,
                        visibleInCatalog: book.visibleInCatalog !== false
                    }))
                    const originalPrice = books.reduce((sum, book) => sum + book.price, 0)
                    return {
                        ...pack,
                        books,
                        originalPrice,
                        packPrice: parseFloat(pack.price) || 0,
                        packImage: null
                    }
                })
                setPacks(processedPacks)
            } catch (err) {
                if (!isCurrent()) return
                console.error('Failed to fetch packs:', err)
                setPacks([])
            } finally {
                if (isCurrent()) setIsLoadingPacks(false)
            }
        }

        loadBooks()
        loadPacks()
    }, [currentPage, booksPerPage, appliedFilters, waitingForFilters])

    const handleSeeMore = () => {
        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
    }

    // iOS Safari drops synchronous scrollTo issued from a tap handler when the
    // same handler queues a re-render (setCurrentPage → refetch → skeleton swap
    // cancels any in-flight smooth animation). Deferring one frame lets React
    // commit first, and using instant scroll avoids the cancellation entirely.
    const goToPage = (pageOrUpdater) => {
        setCurrentPage(pageOrUpdater)
        requestAnimationFrame(() => window.scrollTo(0, 0))
    }

    const handleAddToCart = async (bookId) => {
        await addToCart(bookId, 1)

        const book = books.find(b => b.id === bookId)
        if (book) {
            trackCardAddToCart({ id: book.id, name: book.title, value: book.price, quantity: 1 })
            setSelectedBook(book)
            setShowCartPopup(true)
        }
    }

    const handleClosePopup = () => {
        setShowCartPopup(false)
    }

    const handleToggleFavorite = (bookId, isFavorited) => {
        console.log(`Book ${bookId} favorited: ${isFavorited}`)
    }

    const handlePackAddToCart = async (packId) => {
        const pack = packs.find(p => p.id === packId)
        if (pack) {
            try {
                await addPackToCart(packId, 1)
                trackCardAddToCart({ id: `pack-${pack.id}`, name: pack.title, value: pack.packPrice, quantity: 1 })
                const packAsBook = {
                    id: pack.id,
                    title: pack.title,
                    author: `${pack.books.length} ${t('packCard.books')}`,
                    price: pack.packPrice,
                    coverImage: pack.books[0]?.coverImage || pack.packImage,
                    language: null,
                    isPack: true
                }
                setSelectedBook(packAsBook)
                setShowCartPopup(true)
            } catch (error) {
                console.error('Error adding pack to cart:', error)
            }
        }
    }

    const handleApplyFilters = (filters) => {
        const searchTerm = filters.search?.trim()
        if (searchTerm && searchTerm !== lastTrackedSearch.current) {
            lastTrackedSearch.current = searchTerm
            trackSearch(searchTerm)
        }
        setCurrentPage(1)
        // Update applied filters state
        setAppliedFilters(filters)
        // Persist filters so they survive navigation (clear when back to defaults, never persist search text)
        saveFilters(hasPersistableFilters(filters) ? filters : null)
        // Scroll to top when filters are applied
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    return (
        <main className="w-full max-w-[100vw] overflow-x-hidden">
            <Helmet>
              <title>Catalogue de livres | Esprit Livre</title>
              <meta name="description" content="Parcourez notre catalogue de livres neufs en français et en arabe, livrés partout en Algérie. Romans, développement personnel, jeunesse et plus." />
              <link rel="canonical" href="https://espritlivre.com/products" />
              <meta property="og:title" content="Catalogue de livres | Esprit Livre" />
              <meta property="og:description" content="Parcourez notre catalogue de livres neufs en français et en arabe, livrés partout en Algérie." />
              <meta property="og:url" content="https://espritlivre.com/products" />
              <meta property="og:type" content="website" />
            </Helmet>
            <div className="min-h-screen bg-white">
                {/* Navigation Bar */}
                <section className="w-full max-w-[100vw] overflow-x-hidden"><Navbar /></section>

                {/* Responsive spacing for navbar - taller on mobile due to two-line layout */}
                <div className="h-28 md:h-20"></div>

                {/* Main Content */}
                <div className="w-full container-main px-fluid-md overflow-x-hidden">
                    {/* Page Header */}
                    <div className="mt-fluid-lg mb-fluid-lg">
                        <h1 className="text-brand-blue text-fluid-h1 font-bold mb-fluid-xxs">
                            {pageTitle || t('allBooks.pageTitle')}
                        </h1>
                        {!pageTitle && (
                            <p className="font-['Poppins'] font-[550] text-brand-blue text-fluid-small">
                                {t('allBooks.pageSubtitle')}
                            </p>
                        )}
                    </div>

                    {/* Filters Section */}
                    <div className="mb-fluid-md overflow-x-hidden" data-tour="allbooks-filters">
                        <FiltersSection
                            initialFilters={initialFilters}
                            onApplyFilters={handleApplyFilters}
                            categoriesData={categories}
                            authorsData={authors}
                        />
                    </div>

                    {/* Tabs + Pagination — hidden when a search/filter is active */}
                    {!isUnifiedView && (
                    <div className="flex items-end justify-between flex-wrap gap-2 mb-fluid-md border-b border-gray-200" data-tour="allbooks-tabs">
                        {/* Left: Tabs */}
                        <div className="flex items-end">
                            <button
                                onClick={() => setActiveTab('books')}
                                className={`relative pb-2.5 px-3 text-fluid-small font-semibold font-['Poppins'] transition-colors duration-200 ${
                                    activeTab === 'books'
                                        ? 'text-brand-blue'
                                        : 'text-gray-400 hover:text-gray-600'
                                }`}
                            >
                                {t('allBooks.booksTitle', 'Livres')}
                                {!isLoading && (
                                    <span className={`ml-1.5 text-fluid-vsmall font-medium ${activeTab === 'books' ? 'text-[#00417a]/50' : 'text-gray-300'}`}>
                                        {totalBooks}
                                    </span>
                                )}
                                {activeTab === 'books' && (
                                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-brand-blue rounded-full" />
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('packs')}
                                className={`relative pb-2.5 px-3 text-fluid-small font-semibold font-['Poppins'] transition-colors duration-200 ${
                                    activeTab === 'packs'
                                        ? 'text-brand-blue'
                                        : 'text-gray-400 hover:text-gray-600'
                                }`}
                            >
                                {t('allBooks.packsTitle', 'Packs')}
                                {!isLoadingPacks && (
                                    <span className={`ml-1.5 text-fluid-vsmall font-medium ${activeTab === 'packs' ? 'text-[#00417a]/50' : 'text-gray-300'}`}>
                                        {packs.length}
                                    </span>
                                )}
                                {activeTab === 'packs' && (
                                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-brand-blue rounded-full" />
                                )}
                            </button>
                        </div>

                        {/* Right: Page info */}
                        {!isLoading && activeTab === 'books' && (
                            <div className="text-fluid-small text-gray-600 pb-3">
                                {t('allBooks.resultsCount', {
                                    start: totalBooks > 0 ? (currentPage - 1) * booksPerPage + 1 : 0,
                                    end: Math.min(currentPage * booksPerPage, totalBooks),
                                    total: totalBooks
                                })}
                                <span className="hidden sm:inline ml-2 text-gray-400">•</span>
                                <span className="hidden sm:inline ml-2">
                                    {t('allBooks.page', { current: currentPage, total: totalPages || 1 })}
                                </span>
                            </div>
                        )}
                    </div>
                    )}

                    {/* Unified results header — shown instead of tabs when search/filter is active */}
                    {isUnifiedView && (
                    <div className="flex items-end justify-between flex-wrap gap-2 mb-fluid-md border-b border-gray-200 pb-2.5">
                        <span className="text-fluid-small font-semibold font-['Poppins'] text-brand-blue">
                            {t('allBooks.booksTitle', 'Livres')} &amp; {t('allBooks.packsTitle', 'Packs')}
                        </span>
                        {!isLoading && (
                            <div className="text-fluid-small text-gray-600">
                                {totalBooks} {t('allBooks.booksTitle', 'livres')}
                                {!isLoadingPacks && packs.length > 0 && (
                                    <span> · {packs.length} {t('allBooks.packsTitle', 'packs')}</span>
                                )}
                            </div>
                        )}
                    </div>
                    )}

                    {/* Packs Tab Content */}
                    {!isUnifiedView && activeTab === 'packs' && (
                        <section className="pb-fluid-xl">
                            <div className="flex flex-wrap gap-fluid-md justify-center">
                                {isLoadingPacks ? (
                                    Array.from({ length: 4 }).map((_, index) => (
                                        <div key={`pack-skeleton-${index}`} className="book-card-width">
                                            <PackCardSkeleton />
                                        </div>
                                    ))
                                ) : packs.length > 0 ? (
                                    packs.map((pack) => (
                                        <div key={`pack-${pack.id}`} className="book-card-width animate-fade-in">
                                            <PackCardCompact
                                                id={pack.id}
                                                title={pack.title}
                                                originalPrice={pack.originalPrice}
                                                packPrice={pack.packPrice}
                                                books={pack.books}
                                                pricingMode={pack.pricingMode}
                                                onAddToCart={handlePackAddToCart}
                                            />
                                        </div>
                                    ))
                                ) : (
                                    <div className="w-full text-center text-gray-500 py-20">
                                        <div className="text-6xl mb-4">📦</div>
                                        <p className="text-xl font-medium">{t('allBooks.noPacksFound', 'Aucun pack trouvé')}</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Books Tab Content / Unified Content */}
                    {(isUnifiedView || activeTab === 'books') && (
                    <section className="pb-fluid-xl" data-tour="allbooks-grid">
                        {/* Error State */}
                        {error && !isLoading && (
                            <div className="flex justify-center items-center py-20">
                                <div className="text-center max-w-md">
                                    <div className="text-red-500 text-5xl mb-4">⚠</div>
                                    <h3 className="text-xl font-semibold text-gray-800 mb-2">{t('common.error')}</h3>
                                    <p className="text-gray-600 mb-4">{error}</p>
                                    <button
                                        onClick={() => window.location.reload()}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        {t('common.retry')}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Books Grid with Progressive Loading */}
                        {!error && (
                            <div className="flex flex-wrap gap-fluid-md justify-center">
                                {/* Packs — rendered first in unified view using compact cards */}
                                {isUnifiedView && !isLoadingPacks && packs.map((pack, packIndex) => (
                                    <div
                                        key={`pack-${pack.id}`}
                                        className="book-card-width animate-fade-in"
                                        onClickCapture={activeSearchTerm ? () => trackSearchClick({ term: activeSearchTerm, packId: pack.id, position: packIndex }) : undefined}
                                    >
                                        <PackCardCompact
                                            id={pack.id}
                                            title={pack.title}
                                            originalPrice={pack.originalPrice}
                                            packPrice={pack.packPrice}
                                            books={pack.books}
                                            pricingMode={pack.pricingMode}
                                            onAddToCart={handlePackAddToCart}
                                        />
                                    </div>
                                ))}

                                {/* Render visible books progressively */}
                                {visibleBooks.map((book, index) => {
                                    // Extract first ETIQUETTE tag for badge
                                    const etiquetteTag = book.tags?.find(tag => tag.type === "ETIQUETTE")
                                    const badge = etiquetteTag ? {
                                        type: etiquetteTag.nameEn?.toLowerCase(),
                                        nameFr: etiquetteTag.nameFr,
                                        nameEn: etiquetteTag.nameEn,
                                        colorHex: etiquetteTag.colorHex
                                    } : null

                                    // Derive stock status from stockQuantity
                                    const stockStatus = {
                                        available: book.stockQuantity > 0,
                                        text: book.stockQuantity > 0 ? t('bookCard.stockStatus.inStock') : t('bookCard.stockStatus.outOfStock')
                                    }

                                    return (
                                        <div
                                            key={book.id}
                                            className="book-card-width animate-fade-in"
                                            onClickCapture={activeSearchTerm ? () => trackSearchClick({ term: activeSearchTerm, bookId: book.id, position: index }) : undefined}
                                        >
                                            <BookCard
                                                id={book.id}
                                                title={book.title}
                                                author={book.author.name}
                                                price={book.price}
                                                coverImage={getBookCoverUrl(book.id)}
                                                badge={badge}
                                                stockStatus={stockStatus}
                                                language={book.language}
                                                stock={book.stockQuantity}
                                                preorderDate={book.preorderDate}
                                                onSale={book.onSale}
                                                discountType={book.discountType}
                                                discountValue={book.discountValue}
                                                onAddToCart={handleAddToCart}
                                                onToggleFavorite={handleToggleFavorite}
                                                isFavorited={book.isLikedByCurrentUser}
                                            />
                                        </div>
                                    )
                                })}

                                {/* Show skeleton placeholders while loading or while books are progressively rendering */}
                                {(() => {
                                    // Calculate how many skeletons to show
                                    const totalItems = isLoading ? booksPerPage : books.length
                                    const skeletonCount = isLoading
                                        ? booksPerPage
                                        : Math.max(0, totalItems - visibleBooks.length)

                                    return Array.from({ length: skeletonCount }).map((_, index) => (
                                        <div
                                            key={`skeleton-${index}`}
                                            className="book-card-width"
                                        >
                                            <BookCardSkeleton />
                                        </div>
                                    ))
                                })()}
                            </div>
                        )}

                        {/* See More Button */}
                        {!isLoading && !error && currentPage < totalPages && (
                            <div className="flex justify-center mt-fluid-xl">
                                <button
                                    onClick={handleSeeMore}
                                    className="px-10 py-3 bg-blue-600 text-white rounded-lg text-fluid-small font-medium hover:bg-blue-700 hover:shadow-lg active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-md"
                                >
                                    {t('allBooks.seeMore')}
                                </button>
                            </div>
                        )}

                        {/* End of results */}
                        {!isLoading && !error && currentPage >= totalPages && books.length > 0 && (
                            <div className="text-center text-gray-500 text-fluid-small mt-fluid-xl animate-fade-in">
                                <div className="inline-block px-6 py-3 bg-gray-50 rounded-lg border border-gray-200">
                                    {t('allBooks.endOfResults')}
                                </div>
                            </div>
                        )}

                        {/* No books found */}
                        {!isLoading && !error && books.length === 0 && (
                            <div className="text-center text-gray-500 py-20">
                                <div className="text-6xl mb-4">📚</div>
                                <p className="text-xl font-medium">{t('allBooks.noBooksFound')}</p>
                            </div>
                        )}
                    </section>
                    )}

                    {/* Bottom Navigation */}
                    {(isUnifiedView || activeTab === 'books') && (
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 py-fluid-lg border-t border-gray-200 text-fluid-small">
                        <div ></div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex items-center gap-2">
                                {/* Previous Button */}
                                <button
                                    onClick={() => goToPage(prev => Math.max(1, prev - 1))}
                                    disabled={currentPage === 1}
                                    className={`flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200 ${
                                        currentPage === 1
                                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                            : "bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
                                    }`}
                                    aria-label={t('aria.previousPage')}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                    </svg>
                                </button>

                                {/* Page Numbers */}
                                <div className="flex gap-1">
                                    {(() => {
                                        const pageNumbers = []
                                        const showEllipsisStart = currentPage > 3
                                        const showEllipsisEnd = currentPage < totalPages - 2

                                        // Always show first page
                                        pageNumbers.push(
                                            <button
                                                key={1}
                                                onClick={() => goToPage(1)}
                                                className={`min-w-[36px] h-9 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                                                    currentPage === 1
                                                        ? "bg-blue-600 text-white shadow-md"
                                                        : "bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
                                                }`}
                                            >
                                                1
                                            </button>
                                        )

                                        // Show ellipsis after first page if needed
                                        if (showEllipsisStart) {
                                            pageNumbers.push(
                                                <span key="ellipsis-start" className="flex items-center justify-center w-9 h-9 text-gray-400">
                                                    ...
                                                </span>
                                            )
                                        }

                                        // Show pages around current page
                                        const startPage = Math.max(2, currentPage - 1)
                                        const endPage = Math.min(totalPages - 1, currentPage + 1)

                                        for (let i = startPage; i <= endPage; i++) {
                                            pageNumbers.push(
                                                <button
                                                    key={i}
                                                    onClick={() => goToPage(i)}
                                                    className={`min-w-[36px] h-9 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                                                        currentPage === i
                                                            ? "bg-blue-600 text-white shadow-md"
                                                            : "bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
                                                    }`}
                                                >
                                                    {i}
                                                </button>
                                            )
                                        }

                                        // Show ellipsis before last page if needed
                                        if (showEllipsisEnd) {
                                            pageNumbers.push(
                                                <span key="ellipsis-end" className="flex items-center justify-center w-9 h-9 text-gray-400">
                                                    ...
                                                </span>
                                            )
                                        }

                                        // Always show last page if more than 1 page
                                        if (totalPages > 1) {
                                            pageNumbers.push(
                                                <button
                                                    key={totalPages}
                                                    onClick={() => goToPage(totalPages)}
                                                    className={`min-w-[36px] h-9 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                                                        currentPage === totalPages
                                                            ? "bg-blue-600 text-white shadow-md"
                                                            : "bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
                                                    }`}
                                                >
                                                    {totalPages}
                                                </button>
                                            )
                                        }

                                        return pageNumbers
                                    })()}
                                </div>

                                {/* Next Button */}
                                <button
                                    onClick={() => goToPage(prev => Math.min(totalPages, prev + 1))}
                                    disabled={currentPage === totalPages}
                                    className={`flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200 ${
                                        currentPage === totalPages
                                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                            : "bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
                                    }`}
                                    aria-label={t('aria.nextPage')}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </div>
                    )}
                </div>

            </div>
            <Footer />

            {/* Cart Confirmation Popup - Single instance at page level */}
            {selectedBook && (
                <CartConfirmationPopup
                    isOpen={showCartPopup}
                    onClose={handleClosePopup}
                    book={selectedBook.isPack ? {
                        id: selectedBook.id,
                        title: selectedBook.title,
                        author: selectedBook.author,
                        price: selectedBook.price,
                        coverImage: selectedBook.coverImage,
                        language: selectedBook.language,
                        isPack: true,
                    } : {
                        id: selectedBook.id,
                        title: selectedBook.title,
                        author: selectedBook.author.name,
                        price: selectedBook.price,
                        coverImage: getBookCoverUrl(selectedBook.id),
                        language: selectedBook.language,
                        description: selectedBook.description
                    }}
                />
            )}

            {/* Floating Cart Badge - Self-managed, syncs with cart state */}
            <FloatingCartBadge
                onGoToCart={() => navigate('/cart')}
            />
        </main>
    )
}