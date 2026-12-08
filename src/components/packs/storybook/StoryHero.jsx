import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ChevronLeft, HandCoins, MapPin, Truck } from 'lucide-react';
import PackHeroImage from '../../common/PackHeroImage';
import { Edge, GOLD, GoldButton, HEADING, LILAC, NIGHT_BACKGROUND, NightSky, StoryStyles } from './storybookUi';

const PILL_ICONS = { cash: HandCoins, map: MapPin, truck: Truck };
const PILL_COLORS = [
    { bg: '#E1F5EE', ink: '#085041' },
    { bg: '#EEEDFE', ink: '#3C3489' },
    { bg: '#FAEEDA', ink: '#633806' },
];

/**
 * Top of a "bedtime story" pack page: the pack's books floating on a starry night sky,
 * the title with its last word in gold, the price, the order button and three small reassurance pills.
 */
export default function StoryHero({ landing, title, priceLabel, onAddToCart, ctaRef, books, onShowContent, onBack, backLabel, nextColor = LILAC }) {
    const { hero } = landing;
    const highlight = hero.highlight && hero.title.endsWith(hero.highlight) ? hero.highlight : '';
    const lead = highlight ? hero.title.slice(0, -highlight.length) : hero.title;

    return (
        <section className="relative w-full text-white" style={{ background: NIGHT_BACKGROUND }}>
            <StoryStyles />
            {landing.theme?.fontHref && (
                <Helmet>
                    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                    <link rel="stylesheet" href={landing.theme.fontHref} />
                </Helmet>
            )}
            <NightSky />

            <div className="relative container-main container-padding md:px-fluid-md pt-12 md:pt-8 pb-4 md:pb-8">
                <button onClick={onBack} className="flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-1 md:mb-3" aria-label={backLabel}>
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex flex-col md:flex-row gap-4 md:gap-14 items-center max-w-6xl mx-auto">
                    {/* The picture stays under 40% of a phone screen's height */}
                    <div className="relative w-full mx-auto md:mx-0 md:w-[46%] max-w-[min(420px,40svh)] md:max-w-none flex-shrink-0">
                        <div aria-hidden="true" className="absolute inset-[8%] rounded-full blur-3xl" style={{ background: 'rgba(250,199,117,0.22)' }} />
                        <PackHeroImage
                            variant="night"
                            photoUrl={landing.packPhotoNight || landing.packPhoto}
                            alt={landing.packPhotoAlt}
                            books={books}
                            title={title}
                            onClick={onShowContent}
                        />
                    </div>

                    <div className="flex flex-col items-center md:items-start text-center md:text-left flex-1 min-w-0 w-full font-['Poppins']">
                        <p className="text-[#CFCBF7] text-sm md:text-base font-medium mb-1.5">{title}</p>
                        <h1 className="font-extrabold text-[2.5rem] leading-[1.02] md:text-[3.9rem] md:leading-[1]" style={{ fontFamily: HEADING }}>
                            {lead}
                            {highlight && <span style={{ color: GOLD }}>{highlight}</span>}
                        </h1>
                        <p className="text-white/85 text-base md:text-lg leading-relaxed mt-2.5 md:mt-4 max-w-xl">{hero.subtitle}</p>
                        <p className="font-extrabold text-[2rem] md:text-[2.3rem] leading-none mt-4 md:mt-6" style={{ fontFamily: HEADING }}>
                            {priceLabel}
                        </p>
                        <GoldButton ref={ctaRef} onClick={onAddToCart} className="mt-3.5 w-full md:w-auto">
                            {hero.cta}
                        </GoldButton>
                        {hero.pills ? (
                            <ul className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
                                {hero.pills.map((pill, i) => {
                                    const Icon = PILL_ICONS[pill.icon] || Truck;
                                    const c = PILL_COLORS[i % PILL_COLORS.length];
                                    return (
                                        <li key={pill.label} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold" style={{ background: c.bg, color: c.ink }}>
                                            <Icon className="w-4 h-4" aria-hidden="true" />
                                            {pill.label}
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            hero.note && <p className="text-white/75 text-sm mt-3">{hero.note}</p>
                        )}
                    </div>
                </div>
            </div>
            <Edge color={nextColor} shape="cloud" />
        </section>
    );
}
