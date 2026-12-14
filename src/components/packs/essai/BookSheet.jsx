import React, { useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MotionDiv } from '../landingMotion';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { fill, paperStyle, SERIF } from './essaiTheme';
import { OrderButton, RichText } from './essaiUi';

/**
 * Sheet of one book of the pack, over the page: cover, title, author, publisher and the book's text.
 * These books are sold only in the pack, so the button orders the whole pack and no price per book is shown.
 * Bottom sheet on phones, centered window on computers. "Previous" / "Next" go through the pack's books.
 * The phone's back button, Escape and a tap outside close it.
 */
export default function BookSheet({ items, index, onChangeIndex, onClose, labels, onOrder }) {
    const isOpen = index !== null && index >= 0 && index < items.length;
    const book = isOpen ? items[index] : null;
    const closeRef = useRef(null);

    const handlers = useRef({});
    useEffect(() => {
        handlers.current = { onClose, onChangeIndex, index, count: items.length };
    });

    // Back button and keyboard: opening adds a history entry, going back removes it and closes the sheet
    const historyEntryRef = useRef(false);
    useEffect(() => {
        if (!isOpen) return undefined;
        window.history.pushState({ ...(window.history.state || {}), bookSheet: true }, '');
        historyEntryRef.current = true;
        const onPopState = () => {
            historyEntryRef.current = false;
            handlers.current.onClose?.();
        };
        const onKeyDown = (e) => {
            const h = handlers.current;
            if (e.key === 'Escape') h.onClose?.();
            if (e.key === 'ArrowRight') h.onChangeIndex?.((h.index + 1) % h.count);
            if (e.key === 'ArrowLeft') h.onChangeIndex?.((h.index - 1 + h.count) % h.count);
        };
        window.addEventListener('popstate', onPopState);
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('popstate', onPopState);
            window.removeEventListener('keydown', onKeyDown);
            if (historyEntryRef.current) {
                historyEntryRef.current = false;
                window.history.back();
            }
        };
    }, [isOpen]);

    // The page under the sheet stays still (also on iPhone)
    useEffect(() => {
        if (!isOpen) return undefined;
        const scrollY = window.scrollY;
        const { style } = document.body;
        style.overflow = 'hidden';
        style.position = 'fixed';
        style.top = `-${scrollY}px`;
        style.width = '100%';
        closeRef.current?.focus({ preventScroll: true });
        return () => {
            style.overflow = '';
            style.position = '';
            style.top = '';
            style.width = '';
            window.scrollTo(0, scrollY);
        };
    }, [isOpen]);

    const go = (step) => onChangeIndex((index + step + items.length) % items.length);

    return (
        <AnimatePresence>
            {isOpen && (
                <div key="book-sheet" className="fixed inset-0 z-[60] flex items-end md:items-center justify-center md:p-6 font-['Poppins']">
                    <MotionDiv
                        className="absolute inset-0 bg-[#1D1A17]/55 backdrop-blur-[2px]"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={onClose}
                    />
                    <MotionDiv
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="book-sheet-title"
                        className="relative w-full md:max-w-lg max-h-[88svh] overflow-y-auto rounded-t-[22px] md:rounded-2xl px-5 md:px-8 pt-2.5 md:pt-7 pb-5 md:pb-7 text-[#1D1A17] shadow-2xl"
                        style={paperStyle}
                        initial={{ y: 60, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 60, opacity: 0 }}
                        transition={{ type: 'spring', damping: 30, stiffness: 320 }}
                    >
                        <div aria-hidden="true" className="md:hidden w-[42px] h-[5px] rounded-full bg-black/20 mx-auto mb-3.5" />
                        <button
                            ref={closeRef}
                            type="button"
                            onClick={onClose}
                            aria-label={labels.close}
                            className="absolute right-3.5 top-3.5 w-9 h-9 rounded-full bg-black/[0.07] hover:bg-black/[0.12] flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BA1C30]"
                        >
                            <X className="w-[18px] h-[18px]" />
                        </button>

                        <div className="flex gap-4 pr-10">
                            <img
                                src={book.cover}
                                alt={fill(labels.coverAlt, { title: book.title })}
                                width="360"
                                height="580"
                                className="w-[92px] md:w-[110px] aspect-[360/580] object-cover rounded-[3px] flex-shrink-0 shadow-[0_10px_18px_-8px_rgba(29,26,23,0.55)]"
                            />
                            <div className="min-w-0">
                                <p className="italic font-semibold text-[1.6rem] leading-none text-[#BA1C30]" style={{ fontFamily: SERIF }}>{book.year}</p>
                                <h3 id="book-sheet-title" className="font-bold text-[1.55rem] md:text-[1.8rem] leading-[1.05] mt-1" style={{ fontFamily: SERIF }}>
                                    {book.title}
                                </h3>
                                <p className="text-[13px] mt-2">{book.author}</p>
                                <p className="text-xs text-[#6B5F52] mt-0.5">{book.publisher}</p>
                            </div>
                        </div>

                        <p className="inline-flex items-center gap-1.5 mt-3 text-[11px] font-semibold text-[#BA1C30] bg-[#BA1C30]/[0.08] rounded-full px-2.5 py-1.5">
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            {labels.exclusive}
                        </p>

                        <p className="mt-3.5 text-base leading-relaxed text-[#3A332D]">
                            <RichText>{book.sheet}</RichText>
                        </p>

                        <OrderButton
                            className="mt-5 w-full"
                            onClick={() => {
                                onClose();
                                onOrder();
                            }}
                        >
                            {labels.sheetCta}
                        </OrderButton>

                        {items.length > 1 && (
                            <div className="flex justify-between items-center mt-3 text-[13px] text-[#6B5F52]">
                                <button type="button" onClick={() => go(-1)} className="inline-flex items-center gap-0.5 py-2 pr-2 hover:text-[#1D1A17]">
                                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                                    {labels.previous}
                                </button>
                                <span className="font-semibold text-[#1D1A17]">{index + 1} / {items.length}</span>
                                <button type="button" onClick={() => go(1)} className="inline-flex items-center gap-0.5 py-2 pl-2 hover:text-[#1D1A17]">
                                    {labels.next}
                                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </div>
                        )}
                    </MotionDiv>
                </div>
            )}
        </AnimatePresence>
    );
}
