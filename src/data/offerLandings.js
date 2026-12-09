import { ROUGE_ET_NOIR_THEME } from './packLandings';
import classiquesPack from '../assets/landing/pack-37/pack.webp';

// "Book alone or pack" pages, made for ads: one address shows a book and a pack that contains it, side by side,
// each with its own order button. Served at /offre/<slug>.
// - bookId: the book sold alone (visible in the catalogue)
// - packId: the pack offered next to it
// - story: the pack landing (packLandings.js) and book whose "story behind the book" this page reuses
// - packPhoto: picture of the pack; theme: colors and fonts (same shape as a pack landing's theme)
const OFFER_LANDINGS = {
    'le-rouge-et-le-noir': {
        bookId: 322,
        packId: 37,
        story: { packId: 37, bookId: 320 },
        packPhoto: classiquesPack,
        theme: ROUGE_ET_NOIR_THEME,
        fr: {
            seo: {
                title: 'Le Rouge et le Noir de Stendhal, seul ou en pack | Esprit Livre',
                description: 'Le Rouge et le Noir de Stendhal à 2 300 DA, ou avec Germinal et Les Fleurs du mal à 3 150 DA. Paiement à la livraison dans les 69 wilayas.',
            },
            kicker: 'Stendhal · 1830',
            title: 'Le Rouge et le Noir',
            subtitle: 'Seul, ou avec deux autres classiques du XIXe siècle. À vous de choisir.',
            book: {
                label: 'Le livre seul',
                detail: 'Stendhal',
                cta: 'Commander le livre',
            },
            pack: {
                badge: 'Le meilleur prix par livre',
                label: 'Le pack Grands Classiques',
                detail: 'Le Rouge et le Noir, Germinal, Les Fleurs du mal',
                perBook: 'soit {{price}} DA le livre',
                extra: 'Pour {{diff}} DA de plus, deux chefs-d’œuvre en plus.',
                cta: 'Commander le pack',
                more: 'Voir le contenu du pack',
            },
            reassurance: ['Paiement à la livraison', 'Livraison 69 wilayas', 'Retour garanti'],
            storyTitle: 'L’histoire derrière le livre',
            faqTitle: 'Questions fréquentes',
            faq: [
                { q: 'Comment je paie ?', a: 'À la livraison, en espèces, au moment où vous recevez le colis.' },
                { q: 'Vous livrez où ?', a: 'Dans les 69 wilayas, à domicile ou en point relais.' },
                { q: 'Et si un livre a un défaut ?', a: 'Nous le reprenons, sans limite de temps.' },
                { q: 'Les livres sont dans quelle langue ?', a: 'En français.' },
            ],
            finalTitle: 'Le livre seul ou les trois : vous choisissez.',
        },
    },
};

export const getOfferLanding = (slug) => {
    const offer = OFFER_LANDINGS[slug];
    if (!offer) return null;
    const { fr, ...shared } = offer;
    return { ...shared, ...fr, slug };
};
