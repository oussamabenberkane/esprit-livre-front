import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, X } from 'lucide-react';
import { getLanguageCode } from '../../data/booksData';
import InlineMarkdown from './InlineMarkdown';
import MarkdownContent from './MarkdownContent';

export default function PackBooksPopup({ isOpen, onClose, packTitle, packDescription, books = [], isLoading = false, pricingMode = 'STANDARD', backLabel }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [revealedBookId, setRevealedBookId] = useState(null);
    const [descExpanded, setDescExpanded] = useState(false);
    const DESC_THRESHOLD = 200;

    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    });
    // True while the popup owns an extra browser-history entry (see below)
    const historyEntryRef = useRef(false);

    // The phone's back button (and Escape) closes the popup instead of leaving the page:
    // opening adds a history entry, going back removes it and closes the popup.
    // Declared before the scroll lock so the entry is added while the page scroll is intact.
    useEffect(() => {
        if (!isOpen) return;
        window.history.pushState({ ...(window.history.state || {}), packPopup: true }, '');
        historyEntryRef.current = true;
        const onPopState = () => {
            historyEntryRef.current = false;
            onCloseRef.current?.();
        };
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onCloseRef.current?.();
        };
        window.addEventListener('popstate', onPopState);
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('popstate', onPopState);
            window.removeEventListener('keydown', onKeyDown);
            // Closed with the cross / button / outside tap: remove the entry we added
            if (historyEntryRef.current) {
                historyEntryRef.current = false;
                window.history.back();
            }
        };
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) {
            const scrollY = window.scrollY;
            document.body.style.overflow = 'hidden';
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.width = '100%';
            return () => {
                document.body.style.overflow = '';
                document.body.style.position = '';
                document.body.style.top = '';
                document.body.style.width = '';
                window.scrollTo(0, scrollY);
            };
        }
    }, [isOpen]);

    // Reset state when popup closes
    useEffect(() => {
        if (!isOpen) {
            setRevealedBookId(null);
            setDescExpanded(false);
        }
    }, [isOpen]);

    const handleBookClick = (book) => {
        if (book.visibleInCatalog === false) {
            setRevealedBookId(prev => prev === book.id ? null : book.id);
            return;
        }
        // Take the popup's history entry for the book page, so "back" from the book
        // returns to the page under the popup in one step
        const replace = historyEntryRef.current;
        historyEntryRef.current = false;
        navigate(`/books/${book.id}`, { replace });
    };

    if (!isOpen) return null;

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 xs:p-5 sm:p-6 bg-gray-900/50 backdrop-blur-sm"
                onClick={onClose}
            >
                <div
                    className="bg-white rounded-xl sm:rounded-2xl shadow-2xl w-full max-w-5xl max-h-[85vh] xs:max-h-[88vh] flex flex-col animate-fade-in-scale"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="relative px-3 xs:px-5 sm:px-8 pt-4 xs:pt-5 sm:pt-6 pb-3 xs:pb-4 sm:pb-5 border-b border-gray-200 flex-shrink-0 bg-gradient-to-r from-[#00417a]/5 to-transparent">
                        <div className="flex items-start justify-between gap-2 xs:gap-4">
                            <div className="flex-1 pr-6 xs:pr-8">
                                <h2 className="font-['Poppins'] font-bold text-[#00417a] text-base xs:text-lg sm:text-xl md:text-2xl lg:text-3xl mb-1 xs:mb-2 leading-tight">
                                    <InlineMarkdown>{packTitle}</InlineMarkdown>
                                </h2>
                                {packDescription && (
                                    <div className="mb-1 xs:mb-2">
                                        <div className={`text-gray-600 text-xs xs:text-sm sm:text-base ${!descExpanded ? 'line-clamp-3' : ''}`}>
                                            <MarkdownContent compact>{packDescription}</MarkdownContent>
                                        </div>
                                        {packDescription.length > DESC_THRESHOLD && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setDescExpanded(p => !p); }}
                                                className="text-[#00417a] text-xs xs:text-sm font-semibold hover:underline mt-0.5 focus:outline-none"
                                            >
                                                {descExpanded ? t('packBooksPopup.showLess') : t('packBooksPopup.readMore')}
                                            </button>
                                        )}
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-gray-500">
                                    <span className="text-xs xs:text-sm font-medium">
                                        {books.length} {books.length === 1 ? t('packBooksPopup.book') : t('packBooksPopup.books')}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-11 h-11 sm:w-12 sm:h-12 -mt-1 flex items-center justify-center rounded-full bg-[#EE0027] hover:bg-[#d00022] active:scale-95 text-white shadow-lg shadow-[#EE0027]/30 transition flex-shrink-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#EE0027]/30"
                                aria-label={t('packBooksPopup.close')}
                                title={t('packBooksPopup.close')}
                            >
                                <X className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={3} />
                            </button>
                        </div>
                    </div>

                    {/* Books Grid */}
                    <div
                        className="px-3 sm:px-6 md:px-8 py-4 sm:py-5 overflow-y-auto flex-1 custom-scrollbar"
                        onClick={() => setRevealedBookId(null)}
                    >
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <div className="w-10 h-10 border-3 border-[#00417a]/20 border-t-[#00417a] rounded-full animate-spin mb-4"></div>
                                <p className="text-gray-500 text-sm">{t('packBooksPopup.loading')}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 xs:gap-3 sm:gap-4">
                                {books.map((book, index) => {
                                    const isPackOnly = book.visibleInCatalog === false;
                                    const isRevealed = revealedBookId === book.id;

                                    return (
                                        <div
                                            key={book.id || index}
                                            onClick={(e) => { e.stopPropagation(); handleBookClick(book); }}
                                            className="relative bg-white rounded-lg border border-gray-200/80 hover:border-[#00417a]/60 hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden group cursor-pointer flex flex-col"
                                        >
                                            {/* Cover */}
                                            <div className="relative w-full aspect-[2/2.5] sm:aspect-[2/2.6] bg-gray-100 overflow-hidden">
                                                <img
                                                    src={book.coverImage}
                                                    alt={book.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/300x400?text=No+Image';
                                                    }}
                                                />
                                                {book.language && (
                                                    <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-blue-600/90 backdrop-blur-sm text-white text-[10px] font-semibold rounded shadow-sm">
                                                        {getLanguageCode(book.language)}
                                                    </div>
                                                )}
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                                            </div>

                                            {/* Book Info */}
                                            <div className="p-1.5 xs:p-2 sm:p-2.5 flex flex-col flex-1">
                                                <div className="flex-1">
                                                    <h3 className="font-['Poppins'] font-semibold text-[#00417a] text-[9px] xs:text-[10px] sm:text-sm leading-tight line-clamp-2 group-hover:text-[#003460] transition-colors">
                                                        <InlineMarkdown>{book.title}</InlineMarkdown>
                                                    </h3>
                                                    <p className="text-gray-600 text-[8px] xs:text-[9px] sm:text-xs line-clamp-1 mt-0.5">
                                                        {typeof book.author === 'object' ? book.author?.name : book.author}
                                                    </p>
                                                </div>
                                                {pricingMode !== 'FLAT' && book.price > 0 && (
                                                    <div className="flex items-baseline justify-between mt-1.5 xs:mt-2 pt-1 xs:pt-1.5 border-t border-gray-100">
                                                        <span className="font-['Poppins'] font-bold text-[#00417a] text-[10px] xs:text-xs sm:text-base">
                                                            {book.price}
                                                            <span className="text-[8px] xs:text-[9px] sm:text-xs font-semibold ml-0.5 sm:ml-1">
                                                                {t('packBooksPopup.currency')}
                                                            </span>
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Pack-only reveal overlay — appears only after clicking */}
                                            {isPackOnly && (
                                                <div className={`absolute inset-0 z-10 flex flex-col rounded-lg overflow-hidden transition-all duration-300 ${isRevealed ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                                                    {/* Rich background */}
                                                    <div className="absolute inset-0 bg-gradient-to-b from-[#00274d] via-[#00417a] to-[#002f5c]" />
                                                    {/* Subtle grid texture */}
                                                    <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'repeating-linear-gradient(0deg,white 0,white 1px,transparent 0,transparent 12px),repeating-linear-gradient(90deg,white 0,white 1px,transparent 0,transparent 12px)' }} />

                                                    {/* Dismiss button */}
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setRevealedBookId(null); }}
                                                        className="absolute top-1.5 right-1.5 z-20 w-5 h-5 xs:w-6 xs:h-6 flex items-center justify-center rounded-full bg-white/15 hover:bg-white/30 transition-colors"
                                                    >
                                                        <X className="w-2.5 h-2.5 xs:w-3 xs:h-3 text-white" />
                                                    </button>

                                                    {/* Content */}
                                                    <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-2 py-3 text-center gap-1.5">
                                                        <span className="text-amber-300 text-sm xs:text-base leading-none">✦</span>
                                                        <p className="font-['Poppins'] font-bold text-white text-[9px] xs:text-[10px] sm:text-xs leading-tight">
                                                            {t('packBooksPopup.packOnlyTitle')}
                                                        </p>
                                                        <p className="text-white/70 text-[7px] xs:text-[8px] sm:text-[10px] leading-snug">
                                                            {t('packBooksPopup.packOnlyMessage')}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="px-3 xs:px-5 sm:px-8 py-3 sm:py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0 rounded-b-xl sm:rounded-b-2xl">
                        <button
                            onClick={onClose}
                            className="w-full sm:w-auto sm:min-w-[260px] sm:mx-auto flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#00417a] hover:bg-[#003460] active:scale-[0.99] text-white font-['Poppins'] font-semibold text-sm sm:text-base shadow-md transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00417a]/30"
                        >
                            <ArrowLeft className="w-5 h-5" strokeWidth={2.5} />
                            {backLabel || t('packBooksPopup.close')}
                        </button>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeInScale {
                    from { opacity: 0; transform: scale(0.96); }
                    to   { opacity: 1; transform: scale(1); }
                }
                .animate-fade-in-scale { animation: fadeInScale 0.25s ease-out; }

                .custom-scrollbar::-webkit-scrollbar { width: 8px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            `}</style>
        </>
    );
}
