import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchBookRecommendations } from '../../services/books.service';
import { getBookCoverUrl } from '../../utils/imageUtils';
import { formatDa } from './format';

const salePrice = (book) => {
  const price = parseFloat(book.price);
  const value = parseFloat(book.discountValue);
  if (!book.onSale || !book.discountType || Number.isNaN(price) || Number.isNaN(value)) return price;
  return book.discountType === 'PERCENTAGE' ? Math.max(0, price * (1 - value / 100)) : Math.max(0, price - value);
};

/** Books similar to the first one ordered. Hidden when there is nothing to show. */
export default function YouMayAlsoLike({ bookId, excludeIds = [] }) {
  const { t } = useTranslation();
  const [books, setBooks] = useState([]);

  useEffect(() => {
    if (!bookId) return undefined;
    let cancelled = false;
    fetchBookRecommendations(bookId, 0, 10)
      .then((list) => {
        if (cancelled) return;
        const skip = new Set(excludeIds.map(String));
        setBooks(list.filter((b) => b?.id && !skip.has(String(b.id))).slice(0, 5));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // excludeIds is derived from the order, which does not change on this page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId]);

  if (books.length === 0) return null;

  return (
    <section aria-labelledby="ty-more-title">
      <h2 id="ty-more-title" className="ty-serif text-[2rem] leading-tight md:text-[2.4rem]">
        {t('thankYou.more.title')}
      </h2>
      <ul className="ty-scroll -mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-5 md:gap-6 md:overflow-visible md:px-0">
        {books.map((book) => {
          const price = salePrice(book);
          const reduced = book.onSale && price < parseFloat(book.price);
          return (
            <li key={book.id} className="w-[38vw] max-w-[170px] shrink-0 snap-start md:w-auto md:max-w-none">
              <Link to={`/books/${book.id}`} className="ty-focus group block">
                <img
                  src={getBookCoverUrl(book.id)}
                  alt=""
                  width="170"
                  height="255"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[2/3] w-full rounded-[2px] bg-[var(--ty-cream)] object-cover shadow-[0_8px_22px_-12px_rgba(28,45,85,0.45)] transition-transform duration-300 group-hover:-translate-y-1"
                />
                <p className="mt-3 line-clamp-2 text-[15px] leading-snug text-[var(--ty-ink)]">{book.title}</p>
                {book.author?.name && <p className="mt-0.5 truncate text-[13px] text-[var(--ty-muted)]">{book.author.name}</p>}
                <p className="mt-1 text-[14px] tabular-nums">
                  {reduced && <span className="mr-2 text-[var(--ty-muted)] line-through">{formatDa(book.price, t('thankYou.currency'))}</span>}
                  <span className="text-[var(--ty-ink)]">{formatDa(price, t('thankYou.currency'))}</span>
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
