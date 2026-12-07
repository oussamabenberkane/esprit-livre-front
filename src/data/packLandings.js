// Sales sections ("landing") shown on a pack page under its details, keyed by pack id.
// Images are generated scenes; the real covers are always shown from the pack's books.
import londres from '../assets/landing/pack-29/londres.webp';
import bureau from '../assets/landing/pack-29/bureau.webp';
import lecture from '../assets/landing/pack-29/lecture.webp';
import cadeau from '../assets/landing/pack-29/cadeau.webp';
import isabellePack from '../assets/landing/pack-31/pack.webp';
import isabelleCavalier from '../assets/landing/pack-31/cavalier.webp';
import isabelleLecture from '../assets/landing/pack-31/lecture.webp';
import isabelleCadeau from '../assets/landing/pack-31/cadeau.webp';

// "Classique" look: sand and ochre, Amiri for titles and the Arabic calligraphy
const CLASSIQUE_THEME = {
    ink: '#3b2a1a',
    price: '#8a4513',
    gold: '#b07a2a',
    soft: '#f6eee0',
    dark: '#3b2717',
    muted: '#7d6b58',
    body: '#5a4a3a',
    serif: "'Amiri', Georgia, serif",
    heading: "'Amiri', Georgia, serif",
    fontHref: 'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&display=swap',
};

// Optional fields of a landing, shared by its languages:
// - packPhoto: main picture of the pack page (replaces the 3D shelf)
// - hideCoverThumbs: hide the row of small covers under the pack title
// - momentsLayout: 'cards' shows each moment as a square picture with its text below
// - theme: colors and fonts (see DEFAULT_THEME in components/packs/PackLanding.jsx)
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

    // Pack Isabelle l'Algérienne (Isabelle Eberhardt). Facts and texts come from the brief
    // landing-isabelle-eberhardt.md: add no other date or number without checking.
    31: {
        packPhoto: isabellePack,
        hideCoverThumbs: true,
        momentsLayout: 'cards',
        theme: CLASSIQUE_THEME,
        images: { cavalier: isabelleCavalier, lecture: isabelleLecture, cadeau: isabelleCadeau },
        fr: {
            hook: {
                kicker: 'Isabelle Eberhardt',
                title: 'Elle n’est pas née en Algérie. Elle n’est pas née musulmane. Et pourtant…',
                text: 'Isabelle Eberhardt a tout quitté pour notre terre. Ses mots, eux, ont survécu : ses trois livres essentiels réunis en un pack.',
                cta: 'Commander le pack',
                reassurance: 'Paiement à la livraison · Livraison dans les 69 wilayas',
                calligraphy: { ar: 'سي محمود', caption: 'Si Mahmoud Saadi : le nom qu’elle a choisi en embrassant l’islam.' },
            },
            story: {
                image: 'cavalier',
                imageAlt: 'Un cavalier en burnous blanc sur une dune, au-dessus d’un ksar, au coucher du soleil',
                title: 'Sept ans pour écrire l’Algérie',
                text: 'En 1897, une jeune femme de 20 ans quitte l’Europe pour l’Algérie. Elle apprend l’arabe, embrasse l’islam, prend le nom de Si Mahmoud et part vers le Sud, à cheval, parmi les nomades. Elle n’a que sept ans à vivre. Sept ans pour écrire l’Algérie comme personne avant elle : ses déserts, ses prières, ses amours, ses gens simples. Ces pages, on les lit encore aujourd’hui.',
                timeline: [
                    { label: '1877', text: 'Elle naît à Genève, en Suisse.' },
                    { label: '1897', text: 'À 20 ans, elle arrive en Algérie.' },
                    { label: 'Si Mahmoud Saadi', text: 'Elle embrasse l’islam et prend ce nom. Elle épouse Slimane Ehnni, un spahi algérien.' },
                    { label: 'Le Sud', text: 'Habillée en cavalier, elle parcourt le Sud à cheval et vit parmi les nomades.' },
                    { label: '21 octobre 1904', text: 'À 27 ans, la crue de l’oued l’emporte à Aïn Sefra. Elle repose au cimetière musulman d’Aïn Sefra.' },
                    { label: 'Ses mots', text: 'La plupart de ses textes ont été publiés après sa mort.' },
                ],
            },
            books: {
                title: 'Les trois livres du pack',
                subtitle: 'Ses récits, ses pages sur l’islam et ses plus belles nouvelles.',
                items: [
                    { bookId: 307, title: 'Dans l’ombre chaude de l’Islam', pitch: 'Son voyage dans le Sud-Oranais, entre le silence du désert, la vie des zaouïas et la recherche de Dieu.' },
                    { bookId: 308, title: 'Pages d’Islam', pitch: 'Des récits pleins de foi et d’humanité sur les croyants, les pauvres et les nomades de l’Algérie de son temps.' },
                    { bookId: 309, title: 'Yasmina et autres nouvelles algériennes', pitch: 'Une jeune bergère algérienne, un amour que tout sépare, et d’autres histoires qui restent longtemps en mémoire.' },
                ],
            },
            reasons: {
                title: 'Pourquoi ce pack',
                items: [
                    { icon: 'heart', title: 'Une histoire vraie', text: 'Celle d’une femme qui a choisi l’Algérie jusqu’à son dernier souffle.' },
                    { icon: 'map', title: 'L’Algérie vue de l’intérieur', text: 'Le désert, les ksour, les zaouïas, les gens simples : elle a vécu ce qu’elle raconte.' },
                    { icon: 'library', title: 'Ses livres essentiels', text: 'Récits, spiritualité et nouvelles, réunis dans un seul pack.' },
                    { icon: 'gem', title: 'Une belle édition', text: 'Des livres très bien faits, sur un papier d’une qualité irréprochable.' },
                ],
            },
            moments: [
                { image: 'lecture', title: 'Lire l’Algérie d’il y a plus d’un siècle', text: 'Des phrases simples et lumineuses, une spiritualité sincère.', alt: 'Des mains tiennent Dans l’ombre chaude de l’Islam sur une terrasse de ksar, au coucher du soleil' },
                { image: 'cadeau', title: 'Un cadeau qui a du sens', text: 'Pour un parent, un ami, quelqu’un qui aime l’histoire ou la spiritualité.', alt: 'Les trois livres du pack sur un tapis berbère, avec un thé à la menthe et des dattes' },
            ],
            steps: {
                title: 'Commander en 3 étapes',
                items: [
                    'Vous ajoutez le pack au panier et remplissez le formulaire en 30 secondes.',
                    'Nous vous appelons pour confirmer.',
                    'Vous payez à la livraison, chez vous ou en point relais.',
                ],
            },
            trust: {
                title: 'Commandez sans risque',
                items: [
                    { icon: 'cash', title: 'Paiement à la livraison', text: 'En espèces, quand vous recevez le colis.' },
                    { icon: 'truck', title: 'Livraison 69 wilayas', text: 'À domicile ou en point relais.' },
                    { icon: 'returns', title: 'Retour sans limite de temps', text: 'Si un livre a un défaut, nous le reprenons.' },
                ],
            },
            faq: {
                title: 'Questions fréquentes',
                items: [
                    { q: 'Comment je paie ?', a: 'À la livraison, en espèces, au moment où vous recevez le colis.' },
                    { q: 'Vous livrez où ?', a: 'Dans les 69 wilayas, à domicile ou en point relais.' },
                    { q: 'Et si un livre a un défaut ?', a: 'Nous le reprenons, sans limite de temps.' },
                    { q: 'Les livres sont dans quelle langue ?', a: 'En français.' },
                ],
            },
            final: {
                title: 'Elle a aimé l’Algérie jusqu’à son dernier souffle. Ses mots vous attendent.',
                cta: 'Commander le pack',
                note: 'Stock limité.',
                background: 'plain',
                watermark: 'سي محمود',
            },
            stickyCta: 'Commander',
        },
        en: {
            hook: {
                kicker: 'Isabelle Eberhardt',
                title: 'She was not born in Algeria. She was not born a Muslim. And yet…',
                text: 'Isabelle Eberhardt left everything for our land. Her words have survived: her three essential books, together in one pack.',
                cta: 'Order the pack',
                reassurance: 'Cash on delivery · Delivery to all 69 wilayas',
                calligraphy: { ar: 'سي محمود', caption: 'Si Mahmoud Saadi: the name she chose when she embraced Islam.' },
            },
            story: {
                image: 'cavalier',
                imageAlt: 'A rider in a white burnous on a dune above a ksar at sunset',
                title: 'Seven years to write Algeria',
                text: 'In 1897, a 20-year-old woman leaves Europe for Algeria. She learns Arabic, embraces Islam, takes the name Si Mahmoud and rides south among the nomads. She has only seven years to live. Seven years to write Algeria like no one before her: its deserts, its prayers, its loves, its simple people. These pages are still read today.',
                timeline: [
                    { label: '1877', text: 'She is born in Geneva, Switzerland.' },
                    { label: '1897', text: 'At 20, she arrives in Algeria.' },
                    { label: 'Si Mahmoud Saadi', text: 'She embraces Islam and takes this name. She marries Slimane Ehnni, an Algerian spahi.' },
                    { label: 'The South', text: 'Dressed as a horseman, she rides across the South and lives among the nomads.' },
                    { label: '21 October 1904', text: 'At 27, the flood of the wadi takes her in Aïn Sefra. She rests in the Muslim cemetery of Aïn Sefra.' },
                    { label: 'Her words', text: 'Most of her writings were published after her death.' },
                ],
            },
            books: {
                title: 'The three books in the pack',
                subtitle: 'Her travel writing, her pages on Islam and her finest short stories.',
                items: [
                    { bookId: 307, title: 'Dans l’ombre chaude de l’Islam', pitch: 'Her journey through the south of Oran province, between the silence of the desert, life in the zawiyas and the search for God.' },
                    { bookId: 308, title: 'Pages d’Islam', pitch: 'Stories full of faith and humanity about the believers, the poor and the nomads of Algeria in her time.' },
                    { bookId: 309, title: 'Yasmina et autres nouvelles algériennes', pitch: 'A young Algerian shepherdess, a love that everything keeps apart, and other stories that stay with you.' },
                ],
            },
            reasons: {
                title: 'Why this pack',
                items: [
                    { icon: 'heart', title: 'A true story', text: 'That of a woman who chose Algeria until her last breath.' },
                    { icon: 'map', title: 'Algeria from the inside', text: 'The desert, the ksour, the zawiyas, the simple people: she lived what she wrote.' },
                    { icon: 'library', title: 'Her essential books', text: 'Travel writing, spirituality and short stories, in a single pack.' },
                    { icon: 'gem', title: 'A fine edition', text: 'Very well-made books, on paper of flawless quality.' },
                ],
            },
            moments: [
                { image: 'lecture', title: 'Read Algeria as it was over a century ago', text: 'Simple, luminous sentences and sincere spirituality.', alt: 'Hands holding Dans l’ombre chaude de l’Islam on a ksar rooftop at sunset' },
                { image: 'cadeau', title: 'A meaningful gift', text: 'For a parent, a friend, anyone who loves history or spirituality.', alt: 'The three books of the pack on a Berber rug, with mint tea and dates' },
            ],
            steps: {
                title: 'Order in 3 steps',
                items: [
                    'Add the pack to your cart and fill in the form in 30 seconds.',
                    'We call you to confirm.',
                    'You pay on delivery, at home or at a pickup point.',
                ],
            },
            trust: {
                title: 'Order risk-free',
                items: [
                    { icon: 'cash', title: 'Cash on delivery', text: 'In cash, when you receive the parcel.' },
                    { icon: 'truck', title: 'Delivery to 69 wilayas', text: 'At home or at a pickup point.' },
                    { icon: 'returns', title: 'Returns with no time limit', text: 'If a book has a defect, we take it back.' },
                ],
            },
            faq: {
                title: 'Frequently asked questions',
                items: [
                    { q: 'How do I pay?', a: 'On delivery, in cash, when you receive the parcel.' },
                    { q: 'Where do you deliver?', a: 'To all 69 wilayas, at home or at a pickup point.' },
                    { q: 'What if a book has a defect?', a: 'We take it back, with no time limit.' },
                    { q: 'What language are the books in?', a: 'French.' },
                ],
            },
            final: {
                title: 'She loved Algeria until her last breath. Her words are waiting for you.',
                cta: 'Order the pack',
                note: 'Limited stock.',
                background: 'plain',
                watermark: 'سي محمود',
            },
            stickyCta: 'Order',
        },
    },
};

export const getPackLanding = (packId, language = 'fr') => {
    const landing = PACK_LANDINGS[Number(packId)];
    if (!landing) return null;
    const { fr, en, ...shared } = landing;
    const lang = String(language || 'fr').slice(0, 2);
    return { ...shared, ...((lang === 'en' ? en : fr) || fr) };
};
