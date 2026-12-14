import React from 'react';
import { ChevronLeft, ShoppingCart } from 'lucide-react';
import { fill, MUTED, SERIF } from './essaiTheme';
import { OrderButton, RichText } from './essaiUi';

/**
 * Top of an author's pack page: the real covers side by side (a tap opens the book's sheet),
 * the pack's name, its price for all the books, the order button and the pack's description.
 */
export default function EssaiHero({ landing, items, title, priceLabel, onAddToCart, onOpenBook, onBack, backLabel }) {
    const { hero, labels, description } = landing;

    return (
        <section className="w-full font-['Poppins'] text-[#1D1A17]">
            <div className="container-main container-padding md:px-fluid-md pt-12 md:pt-8 pb-2 md:pb-10">
                <button onClick={onBack} className="flex items-center gap-2 text-[#6B5F52] hover:text-[#1D1A17] transition-colors mb-2 md:mb-4" aria-label={backLabel}>
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex flex-col md:flex-row gap-5 md:gap-14 items-stretch md:items-start max-w-6xl mx-auto">
                    {/* The books, side by side and apart, as on a shelf */}
                    <div className="md:w-[46%] flex-shrink-0 rounded-2xl px-3.5 pt-4 pb-3 md:px-8 md:pt-9 md:pb-6 bg-[#E8D4B2]/55">
                        <ul className="flex justify-center gap-5 md:gap-7">
                            {items.map((book, i) => (
                                <li key={book.bookId} className="w-[88px] md:w-[30%] md:max-w-[150px] text-center">
                                    <button
                                        type="button"
                                        onClick={() => onOpenBook(i)}
                                        aria-label={fill(labels.openBook, { title: book.title })}
                                        className="group block w-full rounded-[3px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BA1C30] focus-visible:ring-offset-4 focus-visible:ring-offset-[#efe2cc]"
                                    >
                                        <img
                                            src={book.cover}
                                            alt={fill(labels.coverAlt, { title: book.title })}
                                            width="360"
                                            height="580"
                                            fetchPriority={i === 0 ? 'high' : 'auto'}
                                            decoding="async"
                                            className="block w-full aspect-[360/580] object-cover rounded-[3px] shadow-[0_10px_18px_-8px_rgba(29,26,23,0.55),0_2px_4px_rgba(29,26,23,0.18)] transition-transform duration-300 group-hover:-translate-y-1"
                                        />
                                    </button>
                                    <span className="block mt-2 italic font-semibold text-base md:text-xl text-[#BA1C30]" style={{ fontFamily: SERIF }}>
                                        {book.year}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <p className="text-center text-[11.5px] md:text-sm mt-2.5 md:mt-4" style={{ color: MUTED }}>{hero.hint}</p>
                    </div>

                    <div className="flex-1 min-w-0 md:pt-3">
                        <p className="text-[11px] md:text-xs font-semibold uppercase tracking-[0.16em] text-[#6B5F52]">{hero.kicker}</p>
                        <h1 className="font-bold text-[2.3rem] leading-[1.05] md:text-[3.6rem] mt-1.5" style={{ fontFamily: SERIF }}>
                            {title}
                        </h1>
                        <p className="flex items-baseline flex-wrap gap-x-2.5 mt-3 md:mt-4">
                            <span className="font-bold text-[1.9rem] md:text-[2.2rem] leading-none tracking-tight">{priceLabel}</span>
                            <span className="text-sm md:text-base text-[#6B5F52]">{hero.priceNote}</span>
                        </p>
                        <OrderButton onClick={onAddToCart} className="mt-4 w-full md:w-auto md:px-10" icon={<ShoppingCart className="w-5 h-5" aria-hidden="true" />}>
                            {hero.cta}
                        </OrderButton>
                        {description && (
                            <p className="essai-dropcap mt-6 text-base md:text-[17px] leading-[1.65] text-[#3A332D] max-w-xl">
                                <RichText>{description}</RichText>
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
