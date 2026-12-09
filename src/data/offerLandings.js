import { ROUGE_ET_NOIR_THEME } from './packLandings';
import classiquesPack from '../assets/landing/pack-37/pack.webp';

// Pages made for ads, served at /offre/<slug>: two offers side by side, each with its own order button, which
// leads straight to the order form. Not linked from the site, kept out of Google.
// - packId: the pack shown as the best offer
// - bookId: a book sold alone, shown next to the pack (the pack contains it)
// - choice: { packId, count }, a pack "N books of your choice" shown next to the pack instead of a book: the
//   customer taps N covers among the pack's books (that pack is listed in adOnlyPacks.js); its texts: choiceCard
// - story: the pack landing (packLandings.js) and book whose "story behind the book" this page reuses
// - packPhoto: picture of the pack (without one, its covers are fanned out); theme: colors and fonts
//   (same shape as a pack landing's theme)
// Texts per language: fr only for now.

// Paper, ink and a dark teal: the look of old crime novels
const AGATHA_THEME = {
    ink: '#191c21',
    price: '#0f5257',
    soft: '#f3eee4',
    dark: '#12171b',
    muted: '#666b72',
    body: '#393d44',
    serif: "'Playfair Display', Georgia, serif",
    heading: "'Playfair Display', Georgia, serif",
    fontHref: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap',
};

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
    'agatha-christie': {
        packId: 33,
        choice: { packId: 38, count: 3 },
        theme: AGATHA_THEME,
        fr: {
            seo: {
                title: 'Agatha Christie : 6 romans en français, ou 3 au choix | Esprit Livre',
                description: 'Les 6 grands romans d’Agatha Christie en français, ou 3 de votre choix. Paiement à la livraison dans les 69 wilayas.',
            },
            kicker: '6 romans en français',
            title: 'Agatha Christie',
            subtitle: 'Les 6 romans, ou les 3 que vous choisissez.',
            choiceCard: {
                label: '3 livres au choix',
                detail: 'Touchez 3 couvertures pour les choisir.',
                perBook: 'soit {{price}} DA le livre',
                remainingOne: 'Choisissez encore 1 livre',
                remainingMany: 'Choisissez encore {{n}} livres',
                done: 'Vos 3 livres sont choisis',
                pending: 'Choisissez vos 3 livres ({{n}}/3)',
                cta: 'Commander mes 3 livres',
            },
            pack: {
                badge: 'Le meilleur prix par livre',
                label: 'Les 6 livres',
                detail: 'Toute la collection',
                perBook: 'soit {{price}} DA le livre',
                extra: 'Pour {{diff}} DA de plus, les 3 autres en plus.',
                cta: 'Commander les 6 livres',
                more: 'Voir les 6 livres',
            },
            reassurance: ['Paiement à la livraison', 'Livraison 69 wilayas', 'Retour garanti'],
            booksTitle: 'Les 6 romans',
            books: [
                { bookId: 312, year: '1939', hook: 'Dix inconnus invités sur une île coupée du monde. Une comptine, et ils disparaissent un à un.' },
                { bookId: 313, year: '1934', hook: 'Un train bloqué par la neige, un passager poignardé dans sa cabine, et Hercule Poirot à bord.' },
                { bookId: 314, year: '1926', hook: 'Le roman dont la fin a divisé les lecteurs de l’époque. Poirot enquête dans un village anglais.' },
                { bookId: 315, year: '1937', hook: 'Une croisière sur le Nil, une riche héritière assassinée, et Poirot parmi les passagers.' },
                { bookId: 316, year: '1920', hook: 'Le tout premier roman d’Agatha Christie, et la première enquête d’Hercule Poirot.' },
                { bookId: 317, year: '1942', hook: 'Un matin, une inconnue est retrouvée morte dans la bibliothèque d’un colonel. Miss Marple enquête.' },
            ],
            faqTitle: 'Questions fréquentes',
            faq: [
                { q: 'Je peux choisir n’importe quels 3 livres ?', a: 'Oui, les 3 que vous voulez parmi les 6.' },
                { q: 'Comment je paie ?', a: 'À la livraison, en espèces, au moment où vous recevez le colis.' },
                { q: 'Vous livrez où ?', a: 'Dans les 69 wilayas, à domicile ou en point relais.' },
                { q: 'Et si un livre a un défaut ?', a: 'Nous le reprenons, sans limite de temps.' },
                { q: 'Les livres sont dans quelle langue ?', a: 'En français.' },
            ],
            finalTitle: 'Les 6 romans, ou vos 3 préférés.',
        },
    },
};

export const getOfferLanding = (slug) => {
    const offer = OFFER_LANDINGS[slug];
    if (!offer) return null;
    const { fr, ...shared } = offer;
    return { ...shared, ...fr, slug };
};
