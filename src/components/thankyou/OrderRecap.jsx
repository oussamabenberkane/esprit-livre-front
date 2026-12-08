import { useTranslation } from 'react-i18next';
import { getBookCoverUrl } from '../../utils/imageUtils';
import { formatDa } from './format';

const MAX_COVERS = 3;

/** Compact summary: covers of what was ordered, total, cash on delivery. */
export default function OrderRecap({ items = [], total }) {
  const { t } = useTranslation();
  const shown = items.slice(0, MAX_COVERS);
  const more = items.length - shown.length;
  const count = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <section aria-labelledby="ty-recap-title" className="flex h-full flex-col">
      <h2 id="ty-recap-title" className="sr-only">
        {t('thankYou.recap.title')}
      </h2>
      <ul className="flex items-end gap-3">
        {shown.map((item) => (
          <li key={`${item.type}-${item.id}`} className="w-[72px] md:w-[104px]">
            {item.coverBookId ? (
              <img
                src={getBookCoverUrl(item.coverBookId)}
                alt={item.title || ''}
                width="104"
                height="156"
                loading="lazy"
                decoding="async"
                className="aspect-[2/3] w-full rounded-[2px] bg-[var(--ty-cream)] object-cover shadow-[0_6px_18px_-8px_rgba(28,45,85,0.35)]"
              />
            ) : (
              <div className="aspect-[2/3] w-full rounded-[2px] bg-[var(--ty-hairline)]" aria-label={item.title || ''} role="img" />
            )}
          </li>
        ))}
        {more > 0 && (
          <li className="pb-2 text-sm text-[var(--ty-muted)]" aria-label={t('thankYou.recap.more', { count: more })}>
            +{more}
          </li>
        )}
      </ul>

      <div className="mt-6 border-t border-[var(--ty-hairline)] pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-[15px] text-[var(--ty-ink)]">
            {t('thankYou.recap.total')}
            <span className="ml-2 text-[13px] text-[var(--ty-muted)]">{t('thankYou.recap.items', { count })}</span>
          </span>
          <span className="text-[17px] font-medium tabular-nums text-[var(--ty-ink)]">{formatDa(total, t('thankYou.currency'))}</span>
        </div>
        <p className="mt-1 text-[14px] text-[var(--ty-muted)]">{t('thankYou.recap.cod')}</p>
      </div>
    </section>
  );
}
