// Sales sections ("landing") shown on a pack page under its details, keyed by pack id.
// Images are generated scenes; the real covers are always shown from the pack's books.
import londres from '../assets/landing/pack-29/londres.webp';
import bureau from '../assets/landing/pack-29/bureau.webp';
import lecture from '../assets/landing/pack-29/lecture.webp';
import cadeau from '../assets/landing/pack-29/cadeau.webp';

export const PACK_LANDINGS = {
    29: {
        images: { londres, bureau, lecture, cadeau },
        fr: {
            intro: {
                kicker: 'Londres, 1890',
                title: 'Le brouillard tombe sur Baker Street…',
                text: "Suivez Sherlock Holmes et le docteur Watson dans les 8 enquêtes qui ont fait leur légende. Une fois le premier chapitre commencé, impossible de s'arrêter.",
            },
            contents: {
                title: 'Ce que vous recevez',
                subtitle: '8 romans complets, livrés chez vous',
                imageAlt: 'Les 8 romans du pack Sherlock Holmes sur un bureau, à la lumière d’une lampe',
                perBook: 'soit à peine {{price}} DA le livre',
            },
            reasons: {
                title: 'Pourquoi vous allez l’adorer',
                items: [
                    {
                        icon: 'search',
                        title: 'Les plus grandes enquêtes réunies',
                        text: 'Le Chien des Baskerville, Le Signe des quatre, Un crime étrange… Les histoires les plus célèbres du détective, dans un seul pack.',
                    },
                    {
                        icon: 'book',
                        title: 'Impossible de lâcher le livre',
                        text: 'Des mystères qui paraissent insolubles, des déductions brillantes et des rebondissements jusqu’à la dernière page.',
                    },
                    {
                        icon: 'gift',
                        title: 'Un cadeau qui fait toujours plaisir',
                        text: 'Pour un passionné de romans policiers, un ado qui découvre la lecture… ou pour vous.',
                    },
                ],
            },
            moments: [
                { image: 'lecture', title: 'Le soir, au chaud', text: 'Un thé, un fauteuil, et Londres qui s’ouvre sous vos yeux.', alt: 'Une lectrice tient Le Chien des Baskerville près d’une fenêtre, un soir de pluie' },
                { image: 'cadeau', title: 'À offrir… ou à s’offrir', text: 'Les 8 romans noués d’une ficelle : un cadeau qui fait son effet.', alt: 'Les livres du pack noués comme un cadeau' },
            ],
            trust: {
                title: 'Commandez l’esprit tranquille',
                items: [
                    { icon: 'cash', title: 'Paiement à la livraison', text: 'Vous ne payez rien en ligne.' },
                    { icon: 'truck', title: 'Livraison 69 wilayas', text: 'Partout en Algérie.' },
                    { icon: 'shield', title: 'Retour garanti', text: 'Commandez sans risque.' },
                ],
            },
            faq: {
                title: 'Questions fréquentes',
                items: [
                    { q: 'Comment je paie ?', a: 'À la livraison, quand vous recevez votre colis. Vous ne payez rien en ligne.' },
                    { q: 'Vous livrez dans ma wilaya ?', a: 'Oui, nous livrons dans les 69 wilayas.' },
                    { q: 'Les livres sont en quelle langue ?', a: 'Les 8 romans sont en français.' },
                    { q: 'Et si le pack ne me convient pas ?', a: 'Le retour est garanti.' },
                ],
            },
            final: {
                title: 'Les 8 enquêtes de Sherlock Holmes vous attendent',
                cta: 'Ajouter le pack au panier',
            },
            stickyCta: 'Ajouter au panier',
        },
        en: {
            intro: {
                kicker: 'London, 1890',
                title: 'Fog is falling over Baker Street…',
                text: 'Follow Sherlock Holmes and Dr Watson through the 8 cases that made them legends. Once you start the first chapter, you won’t be able to stop.',
            },
            contents: {
                title: 'What you get',
                subtitle: '8 complete novels, delivered to your door',
                imageAlt: 'The 8 novels of the Sherlock Holmes pack on a desk, by lamplight',
                perBook: 'only {{price}} DA per book',
            },
            reasons: {
                title: 'Why you’ll love it',
                items: [
                    {
                        icon: 'search',
                        title: 'The greatest cases in one place',
                        text: 'The Hound of the Baskervilles, The Sign of the Four, A Study in Scarlet… The detective’s most famous stories, in a single pack.',
                    },
                    {
                        icon: 'book',
                        title: 'Impossible to put down',
                        text: 'Mysteries that seem unsolvable, brilliant deductions and twists until the very last page.',
                    },
                    {
                        icon: 'gift',
                        title: 'A gift that always pleases',
                        text: 'For a crime-novel lover, a teenager discovering reading… or for yourself.',
                    },
                ],
            },
            moments: [
                { image: 'lecture', title: 'Cosy evenings', text: 'A cup of tea, an armchair, and London opening up before your eyes.', alt: 'A reader holding The Hound of the Baskervilles by a rainy window' },
                { image: 'cadeau', title: 'To give… or to keep', text: 'The 8 novels tied with twine: a gift that makes an impression.', alt: 'The pack’s books tied like a gift' },
            ],
            trust: {
                title: 'Order with peace of mind',
                items: [
                    { icon: 'cash', title: 'Cash on delivery', text: 'Nothing to pay online.' },
                    { icon: 'truck', title: 'Delivery to 69 wilayas', text: 'Anywhere in Algeria.' },
                    { icon: 'shield', title: 'Guaranteed returns', text: 'Order risk-free.' },
                ],
            },
            faq: {
                title: 'Frequently asked questions',
                items: [
                    { q: 'How do I pay?', a: 'On delivery, when you receive your parcel. Nothing to pay online.' },
                    { q: 'Do you deliver to my wilaya?', a: 'Yes, we deliver to all 69 wilayas.' },
                    { q: 'What language are the books in?', a: 'The 8 novels are in French.' },
                    { q: 'What if the pack isn’t right for me?', a: 'Returns are guaranteed.' },
                ],
            },
            final: {
                title: 'The 8 cases of Sherlock Holmes are waiting for you',
                cta: 'Add the pack to cart',
            },
            stickyCta: 'Add to cart',
        },
    },
};

export const getPackLanding = (packId, language = 'fr') => {
    const landing = PACK_LANDINGS[Number(packId)];
    if (!landing) return null;
    const lang = String(language || 'fr').slice(0, 2);
    return { images: landing.images, ...(landing[lang] || landing.fr) };
};
