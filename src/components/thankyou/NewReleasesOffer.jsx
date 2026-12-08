import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Tag, BellRing, CalendarCheck } from 'lucide-react';
import { getConsentText, getSubscriptionState, subscribeToNewReleases } from '../../services/newsletter.service';
import { formatAlgerianPhone, isValidEmail, normalizeAlgerianMobile } from './format';

// Official WhatsApp glyph, simplified to one path so it stays crisp at 18 px.
const WhatsAppGlyph = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...props}>
    <path
      fill="currentColor"
      d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.24 8.24 0 0 1 8.24 8.25c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.29Z"
    />
  </svg>
);

const BENEFITS = [
  { key: 'price', Icon: Tag },
  { key: 'first', Icon: BellRing },
  { key: 'rhythm', Icon: CalendarCheck },
];

const SUBSCRIBED = 'SUBSCRIBED';
const PENDING = 'PENDING';

/**
 * "Nos nouveautés, à prix réduit, pour vous en premier". One click subscribes the order's phone on
 * WhatsApp; e-mail is optional and needs the confirmation click. Nothing is pre-selected: every
 * consent is a click of the customer. The wording comes from the API, which stores its version.
 */
export default function NewReleasesOffer({ order, onHidden }) {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [texts, setTexts] = useState(null);
  const [contacts, setContacts] = useState({ whatsapp: null, email: null, whatsappPhoneEdited: false });
  // loading | offer | done | declined | unavailable
  const [view, setView] = useState('loading');
  const [busy, setBusy] = useState(null); // 'whatsapp' | 'email' | null
  const [error, setError] = useState('');
  const [alreadyOnLoad, setAlreadyOnLoad] = useState(false);

  const [editingPhone, setEditingPhone] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState(null); // another number than the order's
  const [phoneError, setPhoneError] = useState('');

  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState(order.email || '');
  const [emailError, setEmailError] = useState('');

  const doneHeadingRef = useRef(null);
  const emailInputRef = useRef(null);
  const phoneInputRef = useRef(null);

  // Wording + what this customer already agreed to, before showing anything.
  useEffect(() => {
    let cancelled = false;
    Promise.all([getConsentText(i18n.language), getSubscriptionState(order.uniqueId, order.phone).catch(() => null)])
      .then(([consent, state]) => {
        if (cancelled) return;
        setTexts(consent);
        if (state) setContacts(state);
        const whatsappYes = state?.whatsapp === SUBSCRIBED || state?.whatsapp === PENDING;
        const emailYes = state?.email === SUBSCRIBED;
        setAlreadyOnLoad(whatsappYes || emailYes);
        setView(whatsappYes || emailYes ? 'done' : 'offer');
      })
      .catch(() => {
        if (!cancelled) setView('unavailable');
      });
    return () => {
      cancelled = true;
    };
  }, [order.uniqueId, order.phone, i18n.language]);

  useEffect(() => {
    if (view === 'unavailable') onHidden?.();
  }, [view, onHidden]);

  useEffect(() => {
    if (emailOpen) emailInputRef.current?.focus();
  }, [emailOpen]);

  useEffect(() => {
    if (editingPhone) {
      phoneInputRef.current?.focus();
      phoneInputRef.current?.select();
    }
  }, [editingPhone]);

  const send = async (channel) => {
    setError('');
    setBusy(channel);
    try {
      const result = await subscribeToNewReleases({
        orderUniqueId: order.uniqueId,
        phone: order.phone,
        whatsapp: channel === 'whatsapp',
        whatsappPhone: channel === 'whatsapp' ? whatsappPhone : null,
        email: channel === 'email' ? email.trim() : null,
        version: texts.version,
        lang: i18n.language,
      });
      setContacts((prev) => ({
        whatsapp: result.whatsapp ?? prev.whatsapp,
        email: result.email ?? prev.email,
        whatsappPhoneEdited: result.whatsapp ? result.whatsappPhoneEdited : prev.whatsappPhoneEdited,
      }));
      setEmailOpen(false);
      setAlreadyOnLoad(false);
      setView('done');
      requestAnimationFrame(() => doneHeadingRef.current?.focus());
    } catch (e) {
      setError(e.status === 429 ? t('thankYou.offer.errorTooMany') : t('thankYou.offer.error'));
    } finally {
      setBusy(null);
    }
  };

  const savePhone = (event) => {
    event.preventDefault();
    const normalized = normalizeAlgerianMobile(phoneDraft);
    if (!normalized) {
      setPhoneError(t('thankYou.offer.phoneInvalid'));
      return;
    }
    const sameAsOrder = normalized.slice(-9) === String(order.phone).replace(/\D/g, '').slice(-9);
    setWhatsappPhone(sameAsOrder ? null : normalized);
    setPhoneError('');
    setEditingPhone(false);
  };

  const submitEmail = (event) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setEmailError(t('thankYou.offer.emailInvalid'));
      return;
    }
    setEmailError('');
    send('email');
  };

  if (view === 'loading') {
    return <div className="min-h-[360px] animate-pulse rounded-[2px] bg-[var(--ty-cream)]" aria-hidden="true" />;
  }
  if (view === 'unavailable') return null;

  const shownPhone = formatAlgerianPhone(whatsappPhone || order.phone);
  const withName = (key) => (order.firstName ? t(key, { name: order.firstName }) : t(`${key}NoName`));
  const anySubscribed = contacts.whatsapp === SUBSCRIBED || contacts.email === SUBSCRIBED;
  const doneTitle = alreadyOnLoad ? t('thankYou.offer.alreadyTitle') : withName(anySubscribed ? 'thankYou.offer.doneTitle' : 'thankYou.offer.notedTitle');
  const fade = reduceMotion
    ? { initial: false, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } };

  const emailField = (
    <form onSubmit={submitEmail} noValidate className="mt-3">
      <label htmlFor="ty-email" className="mb-1.5 block text-[14px] text-[var(--ty-ink)]">
        {t('thankYou.offer.emailLabel')}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="ty-email"
          ref={emailInputRef}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? 'ty-email-error' : undefined}
          className="ty-focus min-h-[48px] flex-1 rounded-[3px] border border-[var(--ty-hairline)] bg-white px-3 text-[16px] text-[var(--ty-ink)] placeholder:text-[#8a91a3] focus:border-[var(--ty-ink)] focus:outline-none"
          placeholder="nom@exemple.com"
        />
        <button
          type="submit"
          disabled={busy !== null}
          className="ty-focus min-h-[48px] rounded-[3px] border border-[var(--ty-green)] px-5 text-[15px] text-[var(--ty-green)] transition-colors hover:bg-[var(--ty-green)] hover:text-white disabled:opacity-60"
        >
          {busy === 'email' ? t('thankYou.offer.sending') : texts.emailSubmit}
        </button>
      </div>
      {emailError && (
        <p id="ty-email-error" className="mt-1.5 text-[14px] text-[#a1271b]">
          {emailError}
        </p>
      )}
    </form>
  );

  return (
    <section aria-labelledby="ty-offer-title" className="relative">
      <div aria-live="polite" className="sr-only">
        {view === 'done' ? doneTitle : ''}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {view === 'offer' && (
          <motion.div key="offer" {...fade}>
            <p className="text-[13px] tracking-[0.02em] text-[var(--ty-gold)]">{t('thankYou.offer.badge')}</p>
            <h2 id="ty-offer-title" className="ty-serif mt-2 text-[1.9rem] leading-[1.1] md:text-[2.15rem]">
              {t('thankYou.offer.title')}
            </h2>

            <ul className="mt-5 space-y-3">
              {BENEFITS.map(({ key, Icon }) => (
                <li key={key} className="flex items-start gap-3 text-[15px] leading-snug">
                  <Icon aria-hidden="true" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[var(--ty-gold)]" strokeWidth={1.4} />
                  <span>{t(`thankYou.offer.benefits.${key}`)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => send('whatsapp')}
                disabled={busy !== null || editingPhone}
                className="ty-focus flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[3px] bg-[var(--ty-green)] px-5 py-3 text-[15px] font-medium text-white transition-colors hover:bg-[var(--ty-green-hover)] disabled:opacity-60"
              >
                <WhatsAppGlyph className="h-[18px] w-[18px] shrink-0" />
                <span>{busy === 'whatsapp' ? t('thankYou.offer.sending') : texts.whatsappButton}</span>
              </button>

              {!editingPhone ? (
                <p className="mt-2 text-center text-[14px] text-[var(--ty-muted)]">
                  {t('thankYou.offer.toNumber')} <span className="tabular-nums text-[var(--ty-ink)]">{shownPhone}</span>{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneDraft(formatAlgerianPhone(whatsappPhone || order.phone));
                      setEditingPhone(true);
                    }}
                    className="ty-focus inline-flex min-h-[44px] items-center px-1 underline underline-offset-4 hover:text-[var(--ty-ink)]"
                  >
                    {t('thankYou.offer.editNumber')}
                  </button>
                </p>
              ) : (
                <form onSubmit={savePhone} noValidate className="mt-3">
                  <label htmlFor="ty-phone" className="mb-1.5 block text-[14px]">
                    {t('thankYou.offer.phoneLabel')}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="ty-phone"
                      ref={phoneInputRef}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phoneDraft}
                      onChange={(e) => setPhoneDraft(e.target.value)}
                      aria-invalid={Boolean(phoneError)}
                      aria-describedby="ty-phone-help"
                      className="ty-focus min-h-[48px] flex-1 rounded-[3px] border border-[var(--ty-hairline)] bg-white px-3 text-[16px] tabular-nums focus:border-[var(--ty-ink)] focus:outline-none"
                    />
                    <button type="submit" className="ty-focus min-h-[48px] rounded-[3px] border border-[var(--ty-ink)] px-4 text-[15px] hover:bg-[var(--ty-ink)] hover:text-white">
                      {t('thankYou.offer.phoneSave')}
                    </button>
                  </div>
                  <p id="ty-phone-help" className={`mt-1.5 text-[13px] ${phoneError ? 'text-[#a1271b]' : 'text-[var(--ty-muted)]'}`}>
                    {phoneError || t('thankYou.offer.phoneHelp')}
                  </p>
                </form>
              )}

              {!emailOpen ? (
                <button
                  type="button"
                  onClick={() => setEmailOpen(true)}
                  className="ty-focus mt-3 min-h-[48px] w-full rounded-[3px] border border-[var(--ty-ink)]/70 px-5 text-[15px] text-[var(--ty-ink)] transition-colors hover:border-[var(--ty-ink)] hover:bg-[var(--ty-ink)] hover:text-white"
                  aria-expanded="false"
                  aria-controls="ty-email"
                >
                  {texts.emailButton}
                </button>
              ) : (
                emailField
              )}

              {error && (
                <p role="alert" className="mt-3 text-[14px] text-[#a1271b]">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={() => setView('declined')}
                className="ty-focus mx-auto mt-2 flex min-h-[44px] items-center px-2 text-[14px] text-[var(--ty-muted)] underline underline-offset-4 hover:text-[var(--ty-ink)]"
              >
                {t('thankYou.offer.noThanks')}
              </button>
            </div>

            <p className="mt-4 text-[12.5px] leading-relaxed text-[var(--ty-muted)]">
              {texts.notice}{' '}
              <Link to="/politique" className="underline underline-offset-2 hover:text-[var(--ty-ink)]">
                {t('thankYou.offer.privacy')}
              </Link>
            </p>
          </motion.div>
        )}

        {view === 'done' && (
          <motion.div key="done" {...fade} className="py-2">
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--ty-gold)] text-[var(--ty-gold)]">
              <Check className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <h2 id="ty-offer-title" ref={doneHeadingRef} tabIndex={-1} className="ty-serif mt-4 text-[2rem] leading-[1.1] focus:outline-none md:text-[2.25rem]">
              {doneTitle}
            </h2>
            {anySubscribed && <p className="ty-serif mt-2 text-[1.35rem] leading-snug">{t('thankYou.offer.doneBody')}</p>}

            <ul className="mt-5 space-y-2 text-[14px] text-[var(--ty-muted)]">
              {contacts.whatsapp === SUBSCRIBED && <li>{t('thankYou.offer.whatsappDone')}</li>}
              {contacts.whatsapp === PENDING && <li>{t('thankYou.offer.whatsappPending')}</li>}
              {contacts.email === PENDING && <li>{t('thankYou.offer.emailPending')}</li>}
              {contacts.email === SUBSCRIBED && <li>{t('thankYou.offer.emailDone')}</li>}
            </ul>

            {contacts.email !== SUBSCRIBED && contacts.email !== PENDING && (
              <div className="mt-5">
                {!emailOpen ? (
                  <button
                    type="button"
                    onClick={() => setEmailOpen(true)}
                    className="ty-focus inline-flex min-h-[44px] items-center text-[15px] text-[var(--ty-ink)] underline underline-offset-4"
                  >
                    {texts.emailButton}
                  </button>
                ) : (
                  emailField
                )}
                {error && (
                  <p role="alert" className="mt-3 text-[14px] text-[#a1271b]">
                    {error}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        )}

        {view === 'declined' && (
          <motion.div key="declined" {...fade}>
            <h2 id="ty-offer-title" className="sr-only">
              {t('thankYou.offer.title')}
            </h2>
            <p className="text-[15px] text-[var(--ty-muted)]">{t('thankYou.offer.declined')}</p>
            <button
              type="button"
              onClick={() => setView('offer')}
              className="ty-focus mt-1 inline-flex min-h-[44px] items-center text-[14px] text-[var(--ty-ink)] underline underline-offset-4"
            >
              {t('thankYou.offer.changeMind')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
