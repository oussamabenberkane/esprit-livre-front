import { useTranslation } from 'react-i18next';
import { PackageCheck, PhoneCall, Truck, Home } from 'lucide-react';

const STEPS = [
  { key: 'received', Icon: PackageCheck },
  { key: 'call', Icon: PhoneCall },
  { key: 'shipped', Icon: Truck },
  { key: 'delivered', Icon: Home },
];

/** What happens next: the order is received (current step), then the call, the shipping, the delivery. */
export default function OrderSteps() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="ty-steps-title">
      <h2 id="ty-steps-title" className="sr-only">
        {t('thankYou.steps.title')}
      </h2>

      {/* Mobile: vertical, one step per line */}
      <ol className="md:hidden">
        {STEPS.map(({ key, Icon }, i) => {
          const current = i === 0;
          return (
            <li key={key} className="relative flex items-center gap-4 pb-6 last:pb-0" aria-current={current ? 'step' : undefined}>
              {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute left-[11px] top-7 h-[calc(100%-1.25rem)] w-px bg-[var(--ty-hairline)]" />}
              <span
                aria-hidden="true"
                className={`relative z-[1] flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  current ? 'bg-[var(--ty-gold)]' : 'border border-[var(--ty-hairline)] bg-white'
                }`}
              >
                {current && <span className="h-2 w-2 rounded-full bg-white" />}
              </span>
              <Icon aria-hidden="true" className={`h-5 w-5 shrink-0 ${current ? 'text-[var(--ty-gold)]' : 'text-[var(--ty-muted)]'}`} strokeWidth={1.25} />
              <span className={`text-[15px] ${current ? 'font-medium text-[var(--ty-ink)]' : 'text-[var(--ty-muted)]'}`}>
                {t(`thankYou.steps.${key}`)}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Desktop: horizontal hairline */}
      <ol className="hidden md:grid grid-cols-4">
        {STEPS.map(({ key, Icon }, i) => {
          const current = i === 0;
          return (
            <li key={key} className="relative flex flex-col items-center text-center" aria-current={current ? 'step' : undefined}>
              {i < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 top-[11px] h-px w-full ${i === 0 ? 'bg-gradient-to-r from-[var(--ty-gold)] to-[var(--ty-hairline)]' : 'bg-[var(--ty-hairline)]'}`}
                />
              )}
              <span
                aria-hidden="true"
                className={`relative z-[1] flex h-6 w-6 items-center justify-center rounded-full ${
                  current ? 'bg-[var(--ty-gold)]' : 'border border-[var(--ty-hairline)] bg-white'
                }`}
              >
                {current && <span className="h-2 w-2 rounded-full bg-white" />}
              </span>
              <Icon aria-hidden="true" className={`mt-4 h-5 w-5 ${current ? 'text-[var(--ty-gold)]' : 'text-[var(--ty-muted)]'}`} strokeWidth={1.25} />
              <span className={`mt-2 text-[15px] ${current ? 'font-medium text-[var(--ty-ink)]' : 'text-[var(--ty-muted)]'}`}>
                {t(`thankYou.steps.${key}`)}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="ty-serif mt-8 text-[1.3rem] italic leading-snug text-[var(--ty-ink)] md:text-center md:text-[1.4rem]">
        {t('thankYou.steps.callNote')}
      </p>
    </section>
  );
}
