import React from 'react';
import { MotionDiv, reveal } from './landingMotion';

const plainTitle = (s = '') => s.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();

const Dot = () => <span className="mt-[0.55rem] w-1.5 h-1.5 rounded-full bg-[var(--l-gold)] flex-shrink-0" />;

/**
 * One compact block per book: real cover, a hook, the story behind the book,
 * a short quote and what the reader keeps from it. Built for phones first.
 */
export function BookStories({ section, books }) {
    const bookById = Object.fromEntries(books.map((b) => [String(b.id), b]));

    return (
        <section className="max-w-3xl mx-auto px-5 md:px-10 pt-8 md:pt-14 pb-2">
            <h2 className="font-bold text-[var(--l-ink)] text-2xl md:text-4xl leading-tight" style={{ fontFamily: 'var(--l-heading)' }}>
                {section.title}
            </h2>
            {section.items.map((item) => {
                const book = bookById[String(item.bookId)];
                if (!book) return null;
                return (
                    <MotionDiv key={item.bookId} {...reveal}>
                        <article className="py-7 md:py-10 border-b border-black/10 last:border-b-0">
                            <div className="flex gap-4 md:gap-6 items-start">
                                <img
                                    src={book.coverImage}
                                    alt={item.title || plainTitle(book.title)}
                                    loading="lazy"
                                    className="w-[76px] md:w-28 aspect-[5/8] object-cover rounded-[3px] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45)] flex-shrink-0"
                                />
                                <div className="min-w-0">
                                    <p className="uppercase tracking-[0.18em] text-[11px] font-semibold text-[var(--l-gold)]">{item.kicker}</p>
                                    <h3 className="text-[var(--l-ink)] text-[1.4rem] md:text-3xl font-bold leading-tight mt-0.5" style={{ fontFamily: 'var(--l-serif)' }}>
                                        {item.title || plainTitle(book.title)}
                                    </h3>
                                    <p className="text-[var(--l-body)] text-sm md:text-base leading-snug mt-1.5">{item.hook}</p>
                                </div>
                            </div>

                            <p className="mt-5 uppercase tracking-[0.16em] text-[11px] font-semibold text-[var(--l-muted)]">{section.historyLabel}</p>
                            <ul className="mt-2 space-y-2">
                                {item.facts.map((fact) => (
                                    <li key={fact} className="flex gap-2.5 text-[var(--l-body)] text-sm md:text-base leading-relaxed">
                                        <Dot />
                                        <span>{fact}</span>
                                    </li>
                                ))}
                            </ul>

                            {item.quote && (
                                <blockquote className="mt-4 border-l-[3px] border-[var(--l-gold)] pl-4">
                                    <p className="italic text-[var(--l-ink)] text-lg md:text-xl leading-snug" style={{ fontFamily: 'var(--l-serif)' }}>
                                        {item.quote.text}
                                    </p>
                                    {item.quote.source && <footer className="text-[var(--l-muted)] text-xs mt-1">{item.quote.source}</footer>}
                                </blockquote>
                            )}

                            <p className="mt-4 text-sm md:text-base leading-relaxed text-[var(--l-body)]">
                                <span className="font-semibold text-[var(--l-ink)]">{section.keepLabel} : </span>
                                {item.keep}
                            </p>
                        </article>
                    </MotionDiv>
                );
            })}
        </section>
    );
}

/** The three books side by side in a small table (year, theme, genre), then two short arguments. */
export function Trio({ section }) {
    return (
        <section className="max-w-3xl mx-auto px-5 md:px-10 py-6 md:py-10">
            <MotionDiv {...reveal} className="bg-[var(--l-soft)] rounded-2xl px-4 py-6 md:px-8 md:py-8">
                <h2 className="font-bold text-[var(--l-ink)] text-xl md:text-3xl leading-tight text-center" style={{ fontFamily: 'var(--l-heading)' }}>
                    {section.title}
                </h2>
                {section.subtitle && <p className="text-[var(--l-muted)] text-sm md:text-base text-center mt-1">{section.subtitle}</p>}

                <div className="grid grid-cols-3 divide-x divide-black/10 mt-5">
                    {section.columns.map((col) => (
                        <div key={col.year} className="px-2 md:px-4 text-center">
                            <p className="text-[var(--l-gold)] text-2xl md:text-3xl font-bold leading-none" style={{ fontFamily: 'var(--l-serif)' }}>{col.year}</p>
                            <p className="text-[var(--l-ink)] font-semibold text-sm md:text-base mt-2">{col.force}</p>
                            <p className="text-[var(--l-body)] text-xs md:text-sm mt-1 leading-snug">{col.genre}</p>
                            <p className="text-[var(--l-muted)] text-[11px] md:text-xs mt-1 leading-snug">{col.movement}</p>
                        </div>
                    ))}
                </div>

                {section.points && (
                    <ul className="mt-5 space-y-2 border-t border-black/10 pt-4">
                        {section.points.map((point) => (
                            <li key={point} className="flex gap-2.5 text-[var(--l-body)] text-sm md:text-base leading-relaxed">
                                <Dot />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </MotionDiv>
        </section>
    );
}
