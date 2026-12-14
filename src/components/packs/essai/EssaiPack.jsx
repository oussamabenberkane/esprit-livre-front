import React, { useMemo, useState } from 'react';
import EssaiHero from './EssaiHero';
import BookSheet from './BookSheet';
import { BookBlock, Hook, StartHere } from './EssaiSections';
import { paperStyle } from './essaiTheme';
import { EssaiStyles } from './essaiUi';

/**
 * An author's pack page (landing look 'essai', e.g. pack 39, Frantz Fanon): the real covers at the top,
 * one block per book, "where to start", and the sheet of a book when a cover or a card is tapped.
 * No reassurance block and no sticky order bar on this page.
 */
export default function EssaiPack({ landing, packBooks, title, priceLabel, onAddToCart, onBack, backLabel }) {
    const [openIndex, setOpenIndex] = useState(null);

    // The page's books, in the order of the page, with their cover; a book taken out of the pack in the admin is left out
    const items = useMemo(() => {
        const inPack = new Map(packBooks.map((b) => [String(b.id), b]));
        const all = (landing.books || []).map((b) => ({
            ...b,
            cover: landing.covers?.[b.bookId] || inPack.get(String(b.bookId))?.coverImage,
        }));
        const kept = all.filter((b) => inPack.has(String(b.bookId)));
        return kept.length ? kept : all;
    }, [landing, packBooks]);

    return (
        <div style={paperStyle}>
            <EssaiStyles />
            <EssaiHero
                landing={landing}
                items={items}
                title={title}
                priceLabel={priceLabel}
                onAddToCart={onAddToCart}
                onOpenBook={setOpenIndex}
                onBack={onBack}
                backLabel={backLabel}
            />

            {landing.hook && <Hook hook={landing.hook} image={landing.images?.hook} />}

            <div className="max-w-3xl mx-auto px-5 md:px-10 mt-6 md:mt-10 font-['Poppins']">
                {items.map((book, i) => (
                    <BookBlock
                        key={book.bookId}
                        book={book}
                        labels={landing.labels}
                        stepImages={landing.images?.steps}
                        onOpen={() => setOpenIndex(i)}
                    />
                ))}
            </div>

            {landing.start && (
                <StartHere start={landing.start} items={items} onOpenBook={setOpenIndex} priceLabel={priceLabel} onAddToCart={onAddToCart} />
            )}

            <BookSheet
                items={items}
                index={openIndex}
                onChangeIndex={setOpenIndex}
                onClose={() => setOpenIndex(null)}
                labels={landing.labels}
                onOrder={onAddToCart}
            />
        </div>
    );
}
