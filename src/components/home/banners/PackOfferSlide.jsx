import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import GrainOverlay from './GrainOverlay';
import BookShelf3D from './BookShelf3D';

const formatDA = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n || 0));

const PackOfferSlide = ({ pack, isActive }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const prefersReducedMotion = useReducedMotion();

    const originalPrice = pack?.originalPrice || 0;
    const packPrice = pack?.packPrice || 0;
    const savings = Math.max(0, originalPrice - packPrice);
    const discountPercent = pack?.discountPercent || 0;
    const books = (pack?.books || []).filter((b) => b && b.coverImage);
    const hasCovers = books.length > 0;

    const fadeUp = {
        hidden: { opacity: 0, y: 18 },
        show: (i = 0) => ({
            opacity: 1,
            y: 0,
            transition: { delay: 0.1 + i * 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
        }),
    };

    const animateState = prefersReducedMotion ? 'show' : isActive ? 'show' : 'hidden';

    return (
        <div className="relative w-full h-full">
            {/* Layered background: cream base + navy radial wash (bottom
                right) + gold bloom in the upper right. The upper-right gold
                bloom is the shared light source across all three hero slides,
                so the carousel reads as one scene. */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(42% 55% at 88% 18%, rgba(212,168,75,0.22) 0%, rgba(212,168,75,0.06) 48%, rgba(212,168,75,0) 72%), radial-gradient(120% 80% at 85% 110%, rgba(0,65,122,0.18) 0%, rgba(0,65,122,0) 55%), linear-gradient(135deg, #f9f3e4 0%, #f3ead4 100%)',
                }}
            />
            <GrainOverlay opacity={0.25} />

            {/* Decorative hairline frame */}
            <div className="absolute inset-3 sm:inset-5 md:inset-7 rounded-[22px] border border-[#00417a]/10 pointer-events-none" />

            {/* Decorative giant serif O */}
            <div
                aria-hidden="true"
                className="absolute select-none pointer-events-none font-serif italic text-[#00417a]/[0.06]"
                style={{
                    fontSize: 'clamp(280px, 42vw, 540px)',
                    lineHeight: 1,
                    left: '-6%',
                    top: '-18%',
                    fontWeight: 400,
                }}
            >
                é
            </div>

            {/* Extra top room on phones: the fixed search bar overlaps the top of the hero */}
            <div className="relative h-full w-full flex items-center pt-8 md:pt-0">
                <div className="container-main w-full px-5 sm:px-8 md:px-fluid-lg">
                    <div
                        className={`flex flex-col ${
                            hasCovers ? 'md:grid md:grid-cols-12 md:items-center md:gap-4' : ''
                        }`}
                    >
                        {/* Copy */}
                        <motion.div
                            className={`${
                                hasCovers
                                    ? 'md:col-span-7 lg:col-span-7 text-center md:text-left order-2 md:order-1 mt-4 md:mt-0'
                                    : 'text-center max-w-2xl mx-auto'
                            }`}
                            initial="hidden"
                            animate={animateState}
                            variants={{ show: { transition: { staggerChildren: 0.05 } } }}
                        >
                            <motion.div
                                variants={fadeUp}
                                custom={0}
                                className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2 sm:mb-3"
                            >
                                <span
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#00417a]/10 text-[#00417a] text-[10px] sm:text-fluid-vsmall font-semibold px-2.5 py-1"
                                    style={{ letterSpacing: '0.12em', textTransform: 'uppercase' }}
                                >
                                    <Sparkles className="w-3 h-3" strokeWidth={2.5} />
                                    {t('homePage.hero.packOffer.eyebrow')}
                                </span>
                                {discountPercent > 0 && (
                                    <span
                                        className="inline-flex items-center rounded-full bg-[#d4a84b] text-[#2a1c00] text-[10px] sm:text-fluid-vsmall font-bold px-2.5 py-1 shadow-[0_6px_14px_-6px_rgba(212,168,75,0.6)]"
                                        style={{ letterSpacing: '0.04em' }}
                                    >
                                        −{discountPercent}%
                                    </span>
                                )}
                            </motion.div>

                            <motion.h2
                                variants={fadeUp}
                                custom={1}
                                className="font-['Poppins'] font-bold text-[#00417a] leading-[1.08]"
                                style={{ fontSize: 'clamp(1.4rem, 5vw, 2.6rem)' }}
                            >
                                {t('homePage.hero.packOffer.title')}
                                <br />
                                <span className="italic font-medium text-[#b58929]">
                                    {' '}
                                    {t('homePage.hero.packOffer.titleAccent')}
                                </span>
                            </motion.h2>

                            <motion.p
                                variants={fadeUp}
                                custom={2}
                                className="mt-2 text-[#00417a]/75 text-fluid-small max-w-md mx-auto md:mx-0"
                            >
                                {t('homePage.hero.packOffer.subtitle')}
                            </motion.p>

                            {pack && (
                                <motion.div
                                    variants={fadeUp}
                                    custom={3}
                                    className="mt-3 flex flex-wrap justify-center md:justify-start items-baseline gap-x-3 gap-y-1"
                                >
                                    <span
                                        className="font-bold text-[#00417a]"
                                        style={{
                                            fontSize: 'clamp(1.1rem, 2.2vw, 1.5rem)',
                                            letterSpacing: '-0.01em',
                                        }}
                                    >
                                        {formatDA(packPrice)} DA
                                    </span>
                                    {originalPrice > packPrice && (
                                        <>
                                            <span className="text-[#00417a]/55 text-fluid-small line-through">
                                                {formatDA(originalPrice)} DA
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#d4a84b]/22 text-[#7a5a0f] text-[10px] sm:text-fluid-vsmall font-bold px-2 py-0.5">
                                                {t('homePage.hero.packOffer.savings', {
                                                    amount: formatDA(savings),
                                                })}
                                            </span>
                                        </>
                                    )}
                                </motion.div>
                            )}

                            <motion.div
                                variants={fadeUp}
                                custom={4}
                                className="mt-4 sm:mt-5 flex justify-center md:justify-start"
                            >
                                <button
                                    type="button"
                                    onClick={() => navigate('/products?tab=packs')}
                                    className="group inline-flex items-center gap-2 rounded-full bg-[#00417a] text-white font-semibold text-fluid-small px-5 py-2.5 sm:px-6 sm:py-3 shadow-[0_10px_24px_-8px_rgba(0,65,122,0.55)] hover:bg-[#003463] transition-all hover:shadow-[0_14px_30px_-10px_rgba(0,65,122,0.65)] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a84b] focus-visible:ring-offset-2 min-h-[44px]"
                                >
                                    {t('homePage.hero.packOffer.cta')}
                                    <ArrowRight
                                        className="w-4 h-4 transition-transform group-hover:translate-x-1"
                                        strokeWidth={2.5}
                                    />
                                </button>
                            </motion.div>
                        </motion.div>

                        {/* 3D book shelf — on top of the stack on mobile; hidden entirely when no covers */}
                        {hasCovers && (
                            <div className="md:col-span-5 lg:col-span-5 relative h-[130px] xs:h-[150px] sm:h-[135px] md:h-[260px] lg:h-[300px] order-1 md:order-2">
                                <BookShelf3D books={books} isActive={isActive} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PackOfferSlide;
