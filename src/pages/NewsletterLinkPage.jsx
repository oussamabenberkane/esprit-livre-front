import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import {
  confirmEmailSubscription,
  getConsentText,
  rejoinNewReleases,
  unsubscribeFromNewReleases,
} from '../services/newsletter.service';
import GoldSeal from '../components/thankyou/GoldSeal';
import '../components/thankyou/thankyou.css';

/**
 * Pages opened from e-mail links: confirm (double opt-in), rejoin (past customers, needs a click
 * on the page) and unsubscribe. The token is opaque; nothing personal is in the URL.
 * mode: 'confirm' | 'rejoin' | 'unsubscribe'
 */
export default function NewsletterLinkPage({ mode }) {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const token = params.get('t') || '';
  // working | ask (rejoin only) | DONE | ALREADY_DONE | EXPIRED | REFUSED | INVALID | error
  const [state, setState] = useState(mode === 'rejoin' ? 'loading' : 'working');
  const [texts, setTexts] = useState(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!token) {
      setState('INVALID');
      return;
    }
    if (mode === 'rejoin') {
      getConsentText(i18n.language)
        .then((consent) => {
          setTexts(consent);
          setState('ask');
        })
        .catch(() => setState('error'));
      return;
    }
    const action = mode === 'confirm' ? confirmEmailSubscription : unsubscribeFromNewReleases;
    action(token)
      .then((result) => setState(result.outcome))
      .catch(() => setState('error'));
  }, [mode, token, i18n.language]);

  const join = () => {
    setState('working');
    rejoinNewReleases(token, texts.version)
      .then((result) => setState(result.outcome))
      .catch(() => setState('error'));
  };

  const key = `newsletterLink.${mode}.${state}`;
  const title = ['loading', 'working'].includes(state) ? t('newsletterLink.working') : t(`${key}.title`, { defaultValue: t('newsletterLink.error.title') });
  const body = ['loading', 'working'].includes(state) ? '' : t(`${key}.body`, { defaultValue: t('newsletterLink.error.body') });

  return (
    <div className="ty min-h-screen">
      <Helmet>
        <title>{t('newsletterLink.pageTitle')}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <header className="mx-auto max-w-[720px] px-5 pt-6 md:pt-8">
        <Link to="/" className="ty-focus ty-serif text-[1.35rem] tracking-[0.14em] md:text-[1.6rem]">
          ESPRIT LIVRE
        </Link>
      </header>
      <main className="mx-auto max-w-[720px] px-5 pb-20 pt-16 md:pt-24">
        {(state === 'DONE' || state === 'ALREADY_DONE') && mode !== 'unsubscribe' && <GoldSeal />}
        <h1 className="ty-serif mt-6 text-[2.6rem] leading-[1.05] md:text-[3.4rem]" aria-live="polite">
          {state === 'ask' ? t('newsletterLink.rejoin.ask.title') : title}
        </h1>

        {state === 'ask' && texts ? (
          <>
            <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed">{t('newsletterLink.rejoin.ask.body')}</p>
            <button
              type="button"
              onClick={join}
              className="ty-focus mt-8 min-h-[52px] w-full rounded-[3px] bg-[var(--ty-green)] px-6 text-[15px] font-medium text-white hover:bg-[var(--ty-green-hover)] sm:w-auto"
            >
              {texts.rejoinButton}
            </button>
            <p className="mt-4 max-w-[60ch] text-[12.5px] leading-relaxed text-[var(--ty-muted)]">
              {texts.notice}{' '}
              <Link to="/politique" className="underline underline-offset-2">
                {t('thankYou.offer.privacy')}
              </Link>
            </p>
          </>
        ) : (
          body && <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed">{body}</p>
        )}

        {!['loading', 'working', 'ask'].includes(state) && (
          <Link to="/products" className="ty-focus mt-10 inline-flex min-h-[48px] items-center text-[15px] underline underline-offset-[6px]">
            {t('thankYou.continue')}
          </Link>
        )}
      </main>
    </div>
  );
}
