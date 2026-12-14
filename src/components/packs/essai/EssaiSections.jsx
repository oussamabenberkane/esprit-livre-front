import React from 'react';
import { ChevronRight } from 'lucide-react';
import { MotionDiv, reveal } from '../landingMotion';
import { fill, SERIF } from './essaiTheme';
import { OrderButton, RichText, SectionLabel } from './essaiUi';

/** "Psychiatre, écrivain, révolutionnaire. Voici ce que Fanon a vraiment écrit." and a medium portrait */
export function Hook({ hook, image }) {
    return (
        <section className="max-w-3xl mx-auto px-5 md:px-10 pt-10 md:pt-16 text-center">
            <p className="italic font-semibold text-[1.35rem] md:text-[1.9rem] leading-tight text-[#BA1C30]" style={{ fontFamily: SERIF }}>
                {hook.line1}
            </p>
            <h2 className="font-bold text-[2rem] md:text-[2.9rem] leading-[1.08] mt-1 text-[#1D1A17]" style={{ fontFamily: SERIF }}>
                {hook.line2}
            </h2>
            {image && (
                <MotionDiv {...reveal}>
                    <img
                        src={image}
                        alt={hook.imageAlt || ''}
                        width="1000"
                        height="500"
                        loading="lazy"
                        decoding="async"
                        className="block w-full max-w-2xl mx-auto aspect-[2/1] object-cover rounded-2xl mt-4 md:mt-7"
                    />
                </MotionDiv>
            )}
        </section>
    );
}

/** The three steps of the mechanism, one under the other on phones, side by side on computers */
function Mechanism({ mechanism, images = [] }) {
    const last = mechanism.steps.length - 1;
    return (
        <div className="clear-both mt-5 rounded-2xl border border-[#BA1C30]/20 bg-[#FFF8EE] px-4 pt-4 pb-3.5 md:px-8 md:py-7">
            <h4 className="font-bold text-xl md:text-2xl text-center text-[#1D1A17]" style={{ fontFamily: SERIF }}>{mechanism.title}</h4>
            <ol className="mt-2 md:mt-5 md:grid md:grid-cols-3 md:gap-6">
                {mechanism.steps.map((step, i) => (
                    <li key={step.text} className="mt-2.5 md:mt-0">
                        <div className="flex md:flex-col items-center gap-3.5 md:gap-3 md:text-center">
                            {images[i] && (
                                <img
                                    src={images[i]}
                                    alt={step.alt || ''}
                                    width="256"
                                    height="256"
                                    loading="lazy"
                                    decoding="async"
                                    className="w-16 h-16 md:w-24 md:h-24 rounded-full flex-shrink-0 shadow-[0_6px_14px_-8px_rgba(29,26,23,0.6)]"
                                />
                            )}
                            <p className="flex items-baseline gap-2 md:justify-center">
                                <span className="italic font-bold text-[1.6rem] leading-none text-[#BA1C30] flex-shrink-0" style={{ fontFamily: SERIF }}>{i + 1}</span>
                                <span className="text-[15px] leading-snug font-medium text-[#1D1A17]">{step.text}</span>
                            </p>
                        </div>
                        {i < last && <span aria-hidden="true" className="md:hidden block w-16 text-center text-sm text-[#BA1C30]/80 mt-1 -mb-1">↓</span>}
                    </li>
                ))}
            </ol>
        </div>
    );
}

/** One book: its cover on the left, the year, the title, what he does and what he thinks */
export function BookBlock({ book, labels, stepImages, onOpen }) {
    const { thinks = {} } = book;
    return (
        <MotionDiv {...reveal}>
            <article className="py-8 md:py-12 border-t border-black/10 text-[#3A332D]">
                <button
                    type="button"
                    onClick={onOpen}
                    aria-label={fill(labels.openBook, { title: book.title })}
                    className="float-left mt-1 mr-4 mb-2.5 md:mr-7 w-24 md:w-[132px] rounded-[3px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BA1C30] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F4ECDF]"
                >
                    <img
                        src={book.cover}
                        alt={fill(labels.coverAlt, { title: book.title })}
                        width="360"
                        height="580"
                        loading="lazy"
                        decoding="async"
                        className="block w-full aspect-[360/580] object-cover rounded-[3px] shadow-[0_10px_18px_-8px_rgba(29,26,23,0.55),0_2px_4px_rgba(29,26,23,0.18)]"
                    />
                </button>

                <p className="flex items-baseline gap-2.5">
                    <span className="italic font-semibold text-[2.5rem] md:text-5xl leading-none text-[#BA1C30]" style={{ fontFamily: SERIF }}>{book.year}</span>
                    <span className="text-[11px] md:text-xs font-semibold uppercase tracking-[0.14em] text-[#6B5F52]">{book.kicker}</span>
                </p>
                <h3 className="font-bold text-[1.6rem] md:text-[2.2rem] leading-[1.1] mt-1 text-[#1D1A17]" style={{ fontFamily: SERIF }}>
                    {book.title}
                </h3>

                <SectionLabel>{labels.does}</SectionLabel>
                <p className="mt-1.5 text-[15.5px] md:text-[17px] leading-relaxed"><RichText>{book.does}</RichText></p>

                <SectionLabel className="clear-both">{labels.thinks}</SectionLabel>
                {thinks.lead && (
                    <p className="italic font-semibold text-[1.4rem] md:text-[1.7rem] leading-tight mt-2 text-[#1D1A17]" style={{ fontFamily: SERIF }}>
                        <RichText>{thinks.lead}</RichText>
                    </p>
                )}
                {thinks.text && <p className="mt-1.5 text-[15.5px] md:text-[17px] leading-relaxed"><RichText>{thinks.text}</RichText></p>}
                {thinks.points && (
                    <ul className="mt-2 space-y-2">
                        {thinks.points.map((point) => (
                            <li key={point} className="relative pl-[18px] text-[15.5px] md:text-[17px] leading-normal before:content-[''] before:absolute before:left-0 before:top-[0.72em] before:w-[9px] before:h-[2px] before:bg-[#BA1C30]">
                                <RichText>{point}</RichText>
                            </li>
                        ))}
                    </ul>
                )}

                {book.mechanism && <Mechanism mechanism={book.mechanism} images={stepImages} />}

                {book.callout && (
                    <div className="mt-4 flex gap-3 items-start">
                        <span className="italic font-bold text-[1.4rem] leading-none pt-0.5 text-[#BA1C30]" style={{ fontFamily: SERIF }}>{book.callout.label}</span>
                        <p className="border-l-2 border-[#E8D4B2] pl-3 text-[15px] md:text-base leading-relaxed"><RichText>{book.callout.text}</RichText></p>
                    </div>
                )}

                <button
                    type="button"
                    onClick={onOpen}
                    className="mt-4 text-[13px] md:text-sm font-semibold text-[#1D1A17] border-b-[1.5px] border-[#BA1C30] pb-px hover:text-[#BA1C30] transition-colors"
                >
                    {labels.more}
                </button>
                <div className="clear-both" />
            </article>
        </MotionDiv>
    );
}

/** "Par où commencer ?": one card per book, then the price of the whole pack and the order button */
export function StartHere({ start, items, onOpenBook, priceLabel, onAddToCart }) {
    const byId = Object.fromEntries(items.map((b, i) => [String(b.bookId), { ...b, index: i }]));
    return (
        <section className="bg-[#1D1A17] text-[#F4ECDF] mt-8 md:mt-14 py-10 md:py-16 font-['Poppins']">
            <MotionDiv {...reveal} className="max-w-2xl mx-auto px-5">
                <h2 className="italic font-semibold text-[2.2rem] md:text-[2.8rem] leading-none text-center" style={{ fontFamily: SERIF }}>
                    <RichText>{start.title}</RichText>
                </h2>
                {start.subtitle && <p className="text-center text-[13px] md:text-base text-[#F4ECDF]/65 mt-2.5">{start.subtitle}</p>}

                <ul className="mt-5 md:mt-8 space-y-3.5">
                    {start.items.map((item) => {
                        const book = byId[String(item.bookId)];
                        if (!book) return null;
                        return (
                            <li key={item.bookId}>
                                <button
                                    type="button"
                                    onClick={() => onOpenBook(book.index)}
                                    className="w-full flex items-center gap-3.5 md:gap-5 p-3 md:p-4 rounded-2xl text-left bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.1] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D4B2]"
                                >
                                    <img
                                        src={book.cover}
                                        alt=""
                                        width="360"
                                        height="580"
                                        loading="lazy"
                                        decoding="async"
                                        className="w-14 md:w-16 aspect-[360/580] object-cover rounded-[3px] flex-shrink-0 shadow-[0_8px_16px_-8px_rgba(0,0,0,0.8)]"
                                    />
                                    <span className="min-w-0">
                                        <span className="block italic font-bold text-[1.7rem] md:text-[2rem] leading-none text-[#E8D4B2]" style={{ fontFamily: SERIF }}>{item.verb}</span>
                                        <span className="block text-[15.5px] md:text-[17px] leading-snug mt-1">{item.text}</span>
                                        <span className="block text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F4ECDF]/55 mt-1.5">{book.title}</span>
                                    </span>
                                    <ChevronRight className="w-5 h-5 ml-auto flex-shrink-0 text-[#F4ECDF]/50" aria-hidden="true" />
                                </button>
                            </li>
                        );
                    })}
                </ul>

                <div className="mt-7 md:mt-10 text-center">
                    <p className="text-[13px] md:text-sm text-[#F4ECDF]/70">{start.finalLabel}</p>
                    <p className="font-bold text-[1.9rem] md:text-[2.2rem] leading-tight">{priceLabel}</p>
                    <OrderButton onClick={onAddToCart} className="mt-3 w-full md:w-auto md:px-12">
                        {start.cta}
                    </OrderButton>
                </div>
            </MotionDiv>
        </section>
    );
}
