import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import GoldSeal from '../components/thankyou/GoldSeal';
import OrderSteps from '../components/thankyou/OrderSteps';
import OrderRecap from '../components/thankyou/OrderRecap';
import NewReleasesOffer from '../components/thankyou/NewReleasesOffer';
import YouMayAlsoLike from '../components/thankyou/YouMayAlsoLike';
import { readLastOrder } from '../utils/lastOrder';
import { isAuthenticated, saveRedirectUrl } from '../services/authService';
import '../components/thankyou/thankyou.css';

/**
 * Thank-you page after an order (direction B, "Éditorial épuré"): thanks by first name, what
 * happens next, and the offer to receive new releases at a reduced price. The order comes from
 * the navigation state, or from sessionStorage after a refresh; never from the URL.
 */
export default function OrderThankYouPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [order] = useState(() => location.state?.order || readLastOrder());
  const [offerHidden, setOfferHidden] = useState(false);
  const hideOffer = useCallback(() => setOfferHidden(true), []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!order?.uniqueId) {
    return <Navigate to="/" replace />;
  }

  const firstBookId = order.items?.find((item) => item.type === 'book')?.id ?? null;
  const orderedBookIds = (order.items || []).filter((item) => item.type === 'book').map((item) => item.id);
  const guest = order.guest && !isAuthenticated();

  const createAccount = () => {
    saveRedirectUrl('/orders');
    navigate('/auth');
  };

  return (
    <div className="ty min-h-screen">
      <Helmet>
        <title>{t('thankYou.pageTitle')}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <header className="mx-auto flex max-w-[1080px] items-center justify-between px-5 pt-6 md:px-8 md:pt-8">
        <Link to="/" className="ty-focus ty-serif text-[1.35rem] tracking-[0.14em] md:text-[1.6rem]" aria-label={t('thankYou.home')}>
          ESPRIT LIVRE
        </Link>
      </header>

      <main className="mx-auto max-w-[1080px] px-5 pb-20 md:px-8">
        {/* 1. Thanks */}
        <section className="pt-12 md:pt-16 md:text-center" aria-labelledby="ty-title">
          <div className="md:flex md:justify-center">
            <GoldSeal />
          </div>
          <div className="ty-rise">
            <h1 id="ty-title" className="ty-hero-title mt-6">
              {order.firstName ? t('thankYou.title', { name: order.firstName }) : t('thankYou.titleNoName')}
            </h1>
            <p className="mt-5 text-[16px] text-[var(--ty-ink)] md:text-[18px]">
              {t('thankYou.registered', { number: order.uniqueId })}
            </p>
          </div>
        </section>

        <div className="my-10 flex items-center gap-4 md:my-14" aria-hidden="true">
          <span className="h-px flex-1 bg-[var(--ty-hairline)]" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[var(--ty-gold)]" />
          <span className="h-px flex-1 bg-[var(--ty-hairline)]" />
        </div>

        {/* 2. What happens next */}
        <div className="mx-auto max-w-[880px]">
          <OrderSteps />
        </div>

        {/* 3. Recap + offer, in one cream panel with a fine gold border */}
        <div
          className={`mt-12 rounded-[2px] border border-[var(--ty-gold)]/60 bg-[var(--ty-cream)] md:mt-16 ${
            offerHidden ? '' : 'md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]'
          }`}
        >
          <div className={`p-6 md:p-10 ${offerHidden ? '' : 'border-b border-[var(--ty-hairline)] md:border-b-0 md:border-r'}`}>
            <OrderRecap items={order.items} total={order.total} />
          </div>
          {!offerHidden && (
            <div className="p-6 md:p-10">
              <NewReleasesOffer order={order} onHidden={hideOffer} />
            </div>
          )}
        </div>

        {guest && (
          <p className="mt-6 text-center text-[14px] text-[var(--ty-muted)]">
            {t('thankYou.account.question')}{' '}
            <button type="button" onClick={createAccount} className="ty-focus inline-flex min-h-[44px] items-center text-[var(--ty-ink)] underline underline-offset-4">
              {t('thankYou.account.link')}
            </button>
          </p>
        )}

        {/* 4. More to read */}
        <div className="mt-16 md:mt-24">
          <YouMayAlsoLike bookId={firstBookId} excludeIds={orderedBookIds} />
        </div>

        <div className="mt-12 text-center">
          <Link to="/products" className="ty-focus inline-flex min-h-[48px] items-center px-2 text-[15px] text-[var(--ty-ink)] underline underline-offset-[6px] hover:text-[var(--ty-gold)]">
            {t('thankYou.continue')}
          </Link>
        </div>
      </main>
    </div>
  );
}
