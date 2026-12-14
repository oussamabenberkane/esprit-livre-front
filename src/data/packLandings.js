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
import classiquesPack from '../assets/landing/pack-37/pack.webp';
import premiersPack from '../assets/landing/pack-34/pack.webp';
import premiersImagination from '../assets/landing/pack-34/imagination.webp';
import premiersCourage from '../assets/landing/pack-34/courage.webp';
import premiersAmitie from '../assets/landing/pack-34/amitie.webp';
import premiersSagesse from '../assets/landing/pack-34/sagesse.webp';
import premiersConfiance from '../assets/landing/pack-34/confiance.webp';
import premiersSoir from '../assets/landing/pack-34/soir.webp';
import premiersPackNuit from '../assets/landing/pack-34/pack-nuit.webp';
// Pack 39 (Frantz Fanon): light copies of the 3 real covers, the portrait of the hook, the 3 pictures of the "mechanism"
import fanonCoverPeau from '../assets/landing/pack-39/couverture-peau-noire.webp';
import fanonCoverAnV from '../assets/landing/pack-39/couverture-an-v.webp';
import fanonCoverDamnes from '../assets/landing/pack-39/couverture-damnes.webp';
import fanonHook from '../assets/landing/pack-39/hook.webp';
import fanonStep1 from '../assets/landing/pack-39/etape-1.webp';
import fanonStep2 from '../assets/landing/pack-39/etape-2.webp';
import fanonStep3 from '../assets/landing/pack-39/etape-3.webp';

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

// Red and black, like the 19th-century oil paintings of the ad; Playfair Display for titles
export const ROUGE_ET_NOIR_THEME = {
    ink: '#1c1717',
    price: '#9b1c1f',
    gold: '#9b1c1f',
    soft: '#f7f2ec',
    dark: '#171212',
    muted: '#6e6464',
    body: '#423a3a',
    serif: "'Playfair Display', Georgia, serif",
    heading: "'Playfair Display', Georgia, serif",
    fontHref: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap',
};

// "Bedtime story" look (components/packs/storybook): its colors live there; Baloo 2 for titles, Fraunces for the book page
const CONTE_THEME = {
    fontHref: 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Fraunces:opsz,wght@9..144,500;9..144,700&display=swap',
};

// Optional fields of a landing, shared by its languages:
// - packPhoto: main picture of the pack page (replaces the 3D shelf)
// - hideCoverThumbs: hide the row of small covers under the pack title
// - momentsLayout: 'cards' shows each moment as a square picture with its text below
// - showSavings: show the saving (sum of the books' prices minus the pack price), even for a FLAT pack
// - theme: colors and fonts (see DEFAULT_THEME in components/packs/PackLanding.jsx)
// - largeText: 16px text in every section on phones
// Optional fields per language:
// - seo: { title, description } for the page's <title> and meta description
// - hero: { title, subtitle, cta, note } replaces the top of the page (pack name, details card, badges);
//   with look 'conte' also highlight (last words of the title, in gold) and pills ({ icon, label } under the button)
// - look: 'conte' draws the page as a bedtime story (components/packs/storybook) instead of PackLanding;
//   it also uses packPhotoNight, values[].color and emotion.highlights
// - stickyLabel: pack name shown in the sticky bar on phones
// - look: 'essai' draws an author's pack (components/packs/essai): the real covers side by side at the top,
//   a sheet per book when a cover is tapped (for books not sold alone), one block per book, "where to start";
//   no reassurance block and no sticky bar. Uses covers (book id -> picture), images.hook, images.steps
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

    // Pack Grands Classiques (Stendhal, Baudelaire, Zola). Facts and quotes come from the brief
    // landing-grands-classiques.md: add no other date or number, never reveal an ending.
    34: {
        look: 'conte',
        packPhoto: premiersPack,
        // Same picture with a transparent background, for the night sky at the top of the page
        packPhotoNight: premiersPackNuit,
        packPhotoAlt: 'Les 5 livres du pack Mes Premiers Classiques : Les Mille et Une Nuits, Le Vieil Homme et la Mer, Le Petit Prince, les Fables de La Fontaine et Tom Pouce',
        hideCoverThumbs: true,
        theme: CONTE_THEME,
        images: {
            imagination: premiersImagination,
            courage: premiersCourage,
            amitie: premiersAmitie,
            sagesse: premiersSagesse,
            confiance: premiersConfiance,
            soir: premiersSoir,
        },
        fr: {
            seo: {
                title: 'Mes Premiers Classiques : 5 livres pour enfants | Esprit Livre',
                description: '5 grands classiques pour donner à votre enfant le goût de lire, et des valeurs qu’il gardera toute sa vie. Paiement à la livraison, 69 wilayas.',
            },
            hero: {
                title: 'Les histoires qui font grandir.',
                highlight: 'grandir.',
                subtitle: '5 grands classiques pour donner à votre enfant le goût de lire, et des valeurs qu’il gardera toute sa vie.',
                cta: 'Je commande pour mon enfant',
                note: 'Paiement à la livraison · 69 wilayas · Livré en 1 à 2 jours',
                pills: [
                    { icon: 'cash', label: 'Paiement à la livraison' },
                    { icon: 'map', label: '69 wilayas' },
                    { icon: 'truck', label: 'Livré en 1 à 2 jours' },
                ],
            },
            values: {
                title: 'Un livre, une valeur.',
                items: [
                    {
                        image: 'imagination',
                        alt: 'Une lampe à huile orientale sous un ciel étoilé, un tapis volant au loin',
                        book: 'Les Mille et Une Nuits',
                        color: { bg: '#FAEEDA', ink: '#633806' },
                        value: 'l’imagination',
                        text: 'Avec Shéhérazade, Aladin et Sindbad, il découvre que les histoires ouvrent toutes les portes.',
                    },
                    {
                        image: 'courage',
                        alt: 'Un petit bateau de pêcheur seul sur la mer au lever du soleil, un grand poisson sous l’eau',
                        book: 'Le Vieil Homme et la Mer',
                        color: { bg: '#E6F1FB', ink: '#0C447C' },
                        value: 'le courage',
                        text: 'Ne jamais abandonner, même quand tout semble perdu.',
                    },
                    {
                        image: 'amitie',
                        alt: 'Deux enfants assis côte à côte sur une colline, de dos, regardant une étoile filante',
                        book: 'Le Petit Prince',
                        color: { bg: '#EEEDFE', ink: '#3C3489' },
                        value: 'l’amitié',
                        text: 'Et ce secret précieux : « l’essentiel est invisible pour les yeux ».',
                    },
                    {
                        image: 'sagesse',
                        alt: 'Un corbeau sur une branche tenant un fromage dans son bec, un renard assis en dessous qui le regarde',
                        book: 'Les Fables de La Fontaine',
                        color: { bg: '#EAF3DE', ink: '#27500A' },
                        value: 'la sagesse',
                        text: 'Réfléchir avant d’agir, et se méfier des beaux parleurs.',
                    },
                    {
                        image: 'confiance',
                        alt: 'Un garçon pas plus grand qu’un pouce, fier, entre un dé à coudre et une tasse',
                        book: 'Tom Pouce',
                        color: { bg: '#FAECE7', ink: '#712B13' },
                        value: 'la confiance en soi',
                        text: 'Même tout petit, on peut accomplir de grandes choses.',
                    },
                ],
            },
            // Parents' reviews: add real ones only ({ name, wilaya, text }); the section stays hidden while empty
            reviews: { title: 'Ce qu’en disent les parents', items: [] },
            emotion: {
                image: 'soir',
                alt: 'Une maman lit une histoire à son enfant, le soir, dans son lit, à la lumière d’une lampe de chevet',
                position: 'center 38%',
                highlights: [
                    { text: 'Aladin', color: '#C2730F' },
                    { text: 'le corbeau', color: '#3C3489' },
                    { text: 'le renard', color: '#C4532B' },
                    { text: 'le Petit Prince', color: '#0C447C' },
                ],
                text: 'Aladin, le corbeau et le renard, le Petit Prince… On a grandi avec ces histoires. Aujourd’hui, c’est à leur tour. Il les lira seul, ou vous les lui lirez le soir avant qu’il s’endorme. Et un jour, c’est lui qui les racontera à ses enfants.',
            },
            reasons: {
                layout: 'list',
                title: 'Pourquoi les parents l’adorent',
                items: [
                    { icon: 'sparkles', title: 'Des histoires qui accrochent', text: 'De l’aventure, des animaux qui parlent, des héros qu’on n’oublie pas.' },
                    { icon: 'moon', title: 'Un moment à deux', text: 'Parfaits pour la lecture du soir et les vacances.' },
                    { icon: 'gem', title: 'De beaux livres', text: 'Bien faits, sur un papier de qualité, qui durent.' },
                    { icon: 'gift', title: 'Un cadeau qui a du sens', text: 'Anniversaire, réussite scolaire, Aïd.' },
                ],
            },
            trust: {
                title: 'Commander sans risque',
                items: [
                    { icon: 'cash', title: 'Paiement à la livraison', text: 'Vous payez en recevant le colis. Rien à payer en ligne.' },
                    { icon: 'phone', title: 'Appel de confirmation', text: 'On vous appelle avant d’expédier.' },
                    { icon: 'returns', title: 'Retour sans limite de temps', text: 'Si un livre a un défaut, on le reprend.' },
                ],
            },
            faq: {
                title: 'Questions fréquentes',
                items: [
                    { q: 'Pour quel âge ?', a: 'Dès 6 ans.' },
                    { q: 'Mon enfant ne lit pas encore seul ?', a: 'Ces histoires se lisent aussi à voix haute, en famille. C’est souvent comme ça que naît le goût de la lecture.' },
                    { q: 'Comment je paie ?', a: 'À la livraison, quand vous recevez le colis. Rien à payer en ligne.' },
                    { q: 'Vous livrez où ?', a: 'Partout en Algérie, dans les 69 wilayas. Livraison estimée en 1 à 2 jours.' },
                    { q: 'Et si un livre est abîmé ?', a: 'On le reprend, sans limite de temps.' },
                ],
            },
            final: {
                title: 'Offrez-lui ses premiers classiques. Ceux qu’on n’oublie jamais.',
                cta: 'Je commande le pack',
                background: 'plain',
            },
            stickyLabel: 'Mes Premiers Classiques',
            stickyCta: 'Commander',
        },
    },
    37: {
        packPhoto: classiquesPack,
        hideCoverThumbs: true,
        showSavings: true,
        theme: ROUGE_ET_NOIR_THEME,
        fr: {
            hook: {
                kicker: 'Stendhal · Baudelaire · Zola',
                title: '« Dis-lui que je t’adore, que la vie n’a commencé pour moi que le jour où je t’ai vu. »',
                source: 'Madame de Rênal à Julien Sorel, dans Le Rouge et le Noir',
                text: 'Un amour interdit, des poèmes condamnés par un tribunal, une révolte au fond d’une mine. Trois livres, trois scandales, trois chefs-d’œuvre. Ils ont traversé deux siècles sans prendre une ride.',
                savings: 'Vous économisez {{saving}} DA',
                cta: 'Commander le pack',
                reassurance: 'Paiement à la livraison · Livraison dans les 69 wilayas',
            },
            bookStories: {
                title: 'Trois livres, trois scandales',
                historyLabel: 'L’histoire derrière le livre',
                keepLabel: 'Ce que vous en garderez',
                items: [
                    {
                        bookId: 320,
                        kicker: 'Stendhal · 1830',
                        title: 'Le Rouge et le Noir',
                        hook: 'Julien Sorel, fils de charpentier, veut s’élever au-dessus de sa condition. Deux femmes vont bouleverser sa trajectoire.',
                        facts: [
                            'Né d’un fait divers réel : Stendhal a lu dans la Gazette des tribunaux le procès, en 1827, d’un jeune homme du peuple, ancien séminariste devenu précepteur.',
                            'Le rouge de l’uniforme, le noir de la soutane : les deux seules voies pour réussir qu’avait un jeune homme pauvre.',
                            'Mal compris à sa sortie, Stendhal pariait d’« être lu en 1935 ». Il a gagné : on le lit encore aujourd’hui.',
                        ],
                        quote: { text: '« Un roman : c’est un miroir qu’on promène le long d’un chemin. »', source: 'Stendhal' },
                        keep: 'une réflexion sur l’ambition, l’hypocrisie sociale et le prix de la réussite, aussi actuelle aujourd’hui qu’en 1830.',
                    },
                    {
                        bookId: 318,
                        kicker: 'Charles Baudelaire · 1857',
                        title: 'Les Fleurs du Mal',
                        hook: 'Un tribunal a voulu faire taire ces poèmes. Victor Hugo y a vu une décoration.',
                        facts: [
                            'Juin 1857 : le livre paraît. Le 20 août, Baudelaire est condamné pour « outrage à la morale publique » et six poèmes sont interdits.',
                            'L’éditeur doit découper ces six poèmes aux ciseaux dans les exemplaires déjà imprimés.',
                            'En 1949, presque un siècle après, la Cour de cassation annule la condamnation.',
                        ],
                        quote: { text: '« Hypocrite lecteur, — mon semblable, — mon frère ! »', source: 'Au lecteur' },
                        keep: 'la beauté qui naît de la mélancolie, de la ville, de l’amour et du mal. Un livre qu’on ouvre au hasard, un poème à la fois, toute sa vie.',
                    },
                    {
                        bookId: 321,
                        kicker: 'Émile Zola · 1885',
                        title: 'Germinal',
                        hook: 'Zola est descendu au fond de la mine pour écrire ce livre. Les mineurs ne l’ont jamais oublié.',
                        facts: [
                            'En février 1884, une grande grève éclate dans les mines d’Anzin. Zola visite les corons et descend au fond d’un puits à Denain.',
                            '« Germinal » est le mois du printemps dans le calendrier de la Révolution : celui de la germination.',
                            'À sa mort en 1902, des mineurs venus de Denain accompagnent son cercueil dans Paris en criant « Germinal ! Germinal ! ».',
                        ],
                        quote: { text: '« Des hommes poussaient, une armée noire, vengeresse, qui germait lentement dans les sillons… »', source: 'Germinal' },
                        keep: 'un roman sur la dignité, la solidarité et l’injustice. On ne regarde plus le travail des autres de la même façon.',
                    },
                ],
            },
            trio: {
                title: 'L’ambition, la beauté, la révolte',
                subtitle: 'Tout le XIXe siècle tient dans ces trois livres.',
                columns: [
                    { year: '1830', force: 'L’ambition', genre: 'Roman psychologique', movement: 'Entre romantisme et réalisme' },
                    { year: '1857', force: 'La beauté', genre: 'Poésie', movement: 'Le début de la poésie moderne' },
                    { year: '1885', force: 'La révolte', genre: 'Roman social', movement: 'Le naturalisme' },
                ],
                points: [
                    'L’un mal compris à sa sortie, l’autre condamné par un tribunal, le dernier devenu le cri des mineurs : c’est ce qui les rend encore vivants.',
                    'Des livres qu’on relit, qu’on prête, qu’on transmet. Une bibliothèque se construit avec des livres comme ceux-là.',
                ],
            },
            trust: {
                compact: true,
                title: 'Commandez sans risque',
                items: [
                    { icon: 'gem', title: 'Une belle édition', text: 'Papier d’une qualité irréprochable.' },
                    { icon: 'cash', title: 'Paiement à la livraison', text: 'Rien à payer en ligne.' },
                    { icon: 'truck', title: '69 wilayas', text: 'À domicile ou en point relais.' },
                    { icon: 'returns', title: 'Retour sans limite de temps', text: 'Si un livre a un défaut.' },
                ],
            },
            steps: {
                title: 'Commander en 3 étapes',
                items: [
                    'Vous ajoutez le pack au panier et remplissez le formulaire en 30 secondes.',
                    'Nous vous appelons pour confirmer.',
                    'Vous payez à la livraison, chez vous ou en point relais.',
                ],
            },
            faq: {
                title: 'Questions fréquentes',
                items: [
                    { q: 'Comment je paie ?', a: 'À la livraison, en espèces, au moment où vous recevez le colis.' },
                    { q: 'Vous livrez où ?', a: 'Dans les 69 wilayas, à domicile ou en point relais.' },
                    { q: 'Et si un livre a un défaut ?', a: 'Nous le reprenons, sans limite de temps.' },
                    { q: 'Puis-je les lire sans les avoir étudiés à l’école ?', a: 'Oui. Ce sont d’abord de grandes histoires : un amour interdit, des poèmes qu’on a voulu faire taire, une révolte.' },
                    { q: 'Les livres sont dans quelle langue ?', a: 'En français.' },
                ],
            },
            final: {
                title: 'Trois livres qui ont dérangé leur siècle. Ils vous attendent.',
                cta: 'Commander le pack',
                background: 'plain',
            },
            stickyCta: 'Commander',
        },
        en: {
            hook: {
                kicker: 'Stendhal · Baudelaire · Zola',
                title: '“Tell him I adore you, that life only began for me the day I saw you.”',
                source: 'Madame de Rênal to Julien Sorel, in The Red and the Black',
                text: 'A forbidden love, poems condemned by a court, a revolt at the bottom of a mine. Three books, three scandals, three masterpieces. Two centuries later, they have not aged a day.',
                savings: 'You save {{saving}} DA',
                cta: 'Order the pack',
                reassurance: 'Cash on delivery · Delivery to all 69 wilayas',
            },
            bookStories: {
                title: 'Three books, three scandals',
                historyLabel: 'The story behind the book',
                keepLabel: 'What stays with you',
                items: [
                    {
                        bookId: 320,
                        kicker: 'Stendhal · 1830',
                        title: 'Le Rouge et le Noir',
                        hook: 'Julien Sorel, a carpenter’s son, wants to rise above his station. Two women will change the course of his life.',
                        facts: [
                            'Born from a real news story: in the Gazette des tribunaux, Stendhal read about the 1827 trial of a young man of the people, a former seminarian turned tutor.',
                            'The red of the uniform, the black of the cassock: the only two ways up for a poor young man.',
                            'Misunderstood when it came out, Stendhal bet he would “be read in 1935”. He won: we still read him today.',
                        ],
                        quote: { text: '“A novel is a mirror carried along a road.”', source: 'Stendhal' },
                        keep: 'a reflection on ambition, social hypocrisy and the price of success, as relevant today as in 1830.',
                    },
                    {
                        bookId: 318,
                        kicker: 'Charles Baudelaire · 1857',
                        title: 'Les Fleurs du Mal',
                        hook: 'A court tried to silence these poems. Victor Hugo saw it as a decoration.',
                        facts: [
                            'June 1857: the book comes out. On 20 August, Baudelaire is convicted of “offence to public morals” and six poems are banned.',
                            'The publisher has to cut those six poems out of the printed copies with scissors.',
                            'In 1949, almost a century later, the Court of Cassation overturns the conviction.',
                        ],
                        quote: { text: '“Hypocrite reader, — my fellow, — my brother!”', source: 'To the Reader' },
                        keep: 'beauty born of melancholy, of the city, of love and of evil. A book you open at random, one poem at a time, all your life.',
                    },
                    {
                        bookId: 321,
                        kicker: 'Émile Zola · 1885',
                        title: 'Germinal',
                        hook: 'Zola went down the mine to write this book. The miners never forgot him.',
                        facts: [
                            'In February 1884, a great strike breaks out in the Anzin mines. Zola visits the miners’ houses and goes down a pit in Denain.',
                            '“Germinal” is the spring month of the French Revolutionary calendar: the month of germination.',
                            'When he died in 1902, miners from Denain followed his coffin through Paris, shouting “Germinal! Germinal!”.',
                        ],
                        quote: { text: '“Men were springing up, a black avenging army, slowly germinating in the furrows…”', source: 'Germinal' },
                        keep: 'a novel about dignity, solidarity and injustice. You never look at other people’s work the same way again.',
                    },
                ],
            },
            trio: {
                title: 'Ambition, beauty, revolt',
                subtitle: 'The whole 19th century in three books.',
                columns: [
                    { year: '1830', force: 'Ambition', genre: 'Psychological novel', movement: 'Between Romanticism and Realism' },
                    { year: '1857', force: 'Beauty', genre: 'Poetry', movement: 'The birth of modern poetry' },
                    { year: '1885', force: 'Revolt', genre: 'Social novel', movement: 'Naturalism' },
                ],
                points: [
                    'One misunderstood, one condemned by a court, one that became the miners’ cry: that is what keeps them alive.',
                    'Books you reread, lend and pass on. A library is built with books like these.',
                ],
            },
            trust: {
                compact: true,
                title: 'Order risk-free',
                items: [
                    { icon: 'gem', title: 'A fine edition', text: 'Paper of flawless quality.' },
                    { icon: 'cash', title: 'Cash on delivery', text: 'Nothing to pay online.' },
                    { icon: 'truck', title: '69 wilayas', text: 'At home or at a pickup point.' },
                    { icon: 'returns', title: 'Returns, no time limit', text: 'If a book has a defect.' },
                ],
            },
            steps: {
                title: 'Order in 3 steps',
                items: [
                    'Add the pack to your cart and fill in the form in 30 seconds.',
                    'We call you to confirm.',
                    'You pay on delivery, at home or at a pickup point.',
                ],
            },
            faq: {
                title: 'Frequently asked questions',
                items: [
                    { q: 'How do I pay?', a: 'On delivery, in cash, when you receive the parcel.' },
                    { q: 'Where do you deliver?', a: 'To all 69 wilayas, at home or at a pickup point.' },
                    { q: 'What if a book has a defect?', a: 'We take it back, with no time limit.' },
                    { q: 'Can I read them without having studied them at school?', a: 'Yes. They are great stories first: a forbidden love, poems someone tried to silence, a revolt.' },
                    { q: 'What language are the books in?', a: 'French.' },
                ],
            },
            final: {
                title: 'Three books that shook their century. They are waiting for you.',
                cta: 'Order the pack',
                background: 'plain',
            },
            stickyCta: 'Order',
        },
    },
    // Pack Frantz Fanon: his three books, what he really wrote, book by book. Its books are sold only in this pack.
    39: {
        look: 'essai',
        covers: { 323: fanonCoverPeau, 324: fanonCoverAnV, 325: fanonCoverDamnes },
        images: { hook: fanonHook, steps: [fanonStep1, fanonStep2, fanonStep3] },
        fr: {
            seo: {
                title: 'Pack Frantz Fanon : ses 3 livres réunis | Esprit Livre',
                description: 'Peau noire, masques blancs, L’An V de la révolution algérienne et Les Damnés de la terre : la pensée de Frantz Fanon, livre par livre, réunie dans un pack de 3 livres.',
            },
            hero: {
                kicker: '3 livres · Éditions Talantikit',
                priceNote: 'les 3 livres réunis',
                cta: 'Commander le pack',
                hint: 'Touchez une couverture pour découvrir le livre',
            },
            description: 'Né en Martinique, Frantz Fanon a choisi l’Algérie, l’a soignée, défendue et racontée, jusqu’à reposer aujourd’hui parmi les chouhada à Aïn Kerma. Ce pack réunit ses trois livres, qui retracent tout son chemin : la blessure du racisme dans *Peau noire, masques blancs*, la révolution vécue de l’intérieur dans *L’An V de la révolution algérienne*, puis son testament, *Les Damnés de la terre*. Deux d’entre eux ont été saisis en France à l’époque. Lus ensemble, ils forment le portrait complet d’un homme devenu algérien par conviction, et une page essentielle de notre histoire.',
            hook: {
                line1: 'Psychiatre, écrivain, révolutionnaire.',
                line2: 'Voici ce que Fanon a vraiment écrit.',
                imageAlt: 'Portrait de Frantz Fanon en papier découpé',
            },
            labels: {
                does: 'Ce qu’il fait',
                thinks: 'Ce qu’il pense',
                more: 'Découvrir le livre',
                exclusive: 'Exclusif au pack Frantz Fanon',
                sheetCta: 'Commander le pack · les 3 livres',
                previous: 'Précédent',
                next: 'Suivant',
                close: 'Fermer',
                coverAlt: 'Couverture de {{title}}',
                openBook: 'Voir la fiche du livre {{title}}',
            },
            books: [
                {
                    bookId: 323,
                    year: '1952',
                    kicker: 'Son premier livre',
                    title: 'Peau noire, masques blancs',
                    author: 'Frantz Fanon',
                    publisher: 'Éditions Talantikit',
                    does: 'Jeune psychiatre, il part de ses patients et de sa propre vie d’homme noir en France.',
                    thinks: {
                        text: 'Le racisme n’est pas une simple opinion, c’est un mécanisme. Celui qui est méprisé finit par se regarder avec les yeux de celui qui le méprise : il porte un « masque blanc ».',
                    },
                    mechanism: {
                        title: 'Le mécanisme, en trois temps',
                        steps: [
                            { text: 'Un système domine.', alt: 'Une forteresse sombre domine trois petits personnages' },
                            { text: 'Il fabrique le mépris pour se justifier.', alt: 'Des mains pointent du doigt un homme seul' },
                            { text: 'Le dominé finit par se voir avec les yeux du dominant.', alt: 'Un homme voit un masque blanc dans son miroir' },
                        ],
                    },
                    callout: { label: '1956', text: 'Il le redira à la Sorbonne : le racisme n’est pas un préjugé isolé, c’est un rouage du système colonial.' },
                    sheet: 'Son premier livre, publié en 1952. Jeune psychiatre, Frantz Fanon y analyse ce que le racisme fait à l’esprit de celui qui le subit : la honte imposée, le désir de ressembler au dominant, le masque que l’on finit par porter. Il s’appuie sur sa propre expérience d’homme noir et sur son regard de médecin, et le livre n’a rien perdu de sa force. C’est l’ouvrage qui a fait connaître Fanon, et la meilleure porte d’entrée dans sa pensée.',
                },
                {
                    bookId: 324,
                    year: '1959',
                    kicker: 'En pleine guerre',
                    title: 'L’An V de la révolution algérienne',
                    author: 'Frantz Fanon',
                    publisher: 'Éditions Talantikit',
                    does: 'Il observe la société algérienne en pleine guerre, de l’intérieur.',
                    thinks: {
                        lead: 'Une révolution change d’abord les gens.',
                        points: [
                            'La radio, qu’on rejetait comme l’outil du colon, devient la voix du peuple.',
                            'La femme algérienne prend sa place dans la lutte.',
                            'La famille se transforme.',
                        ],
                    },
                    sheet: 'Écrit en 1959, la cinquième année de la guerre de libération, ce livre raconte la révolution algérienne de l’intérieur. Fanon montre comment le combat a transformé la société : la place des femmes dans la lutte, la radio devenue la voix du peuple, la famille, la médecine. Les autorités françaises l’ont fait saisir à l’époque. C’est un témoignage rare, celui d’un homme qui a vécu la révolution aux côtés des Algériens.',
                },
                {
                    bookId: 325,
                    year: '1961',
                    kicker: 'Son dernier livre',
                    title: 'Les Damnés de la terre',
                    author: 'Frantz Fanon',
                    publisher: 'Éditions Talantikit',
                    does: 'Il l’écrit malade, contre la montre. Sartre accepte d’en écrire la préface après leur rencontre à Rome, en août 1961.',
                    thinks: {
                        points: [
                            'La colonisation abîme les esprits : il le montre avec les cas de ses propres patients.',
                            'L’indépendance ne suffit pas : il met en garde contre une élite qui prendrait simplement la place du colon.',
                            'Les pays libérés doivent inventer leur propre voie au lieu de copier l’Europe.',
                        ],
                    },
                    sheet: 'Son dernier livre, écrit contre la montre en 1961, alors que la maladie l’emportait. Fanon y met à nu la violence du système colonial, les blessures qu’il laisse dans les esprits et les pièges qui guettent les pays après l’indépendance. Saisi en France dès sa sortie, il est devenu l’un des livres les plus lus au monde sur la décolonisation. C’est son testament, et un texte essentiel pour comprendre notre histoire.',
                },
            ],
            start: {
                title: 'Par où commencer ?',
                subtitle: 'Trois portes d’entrée, selon ce que vous cherchez.',
                items: [
                    { bookId: 323, verb: 'Comprendre', text: 'le mécanisme du racisme' },
                    { bookId: 324, verb: 'Vivre', text: 'la révolution de l’intérieur' },
                    { bookId: 325, verb: 'Lire', text: 'son testament' },
                ],
                finalLabel: 'Les trois livres réunis',
                cta: 'Commander le pack',
            },
        },
        en: {
            seo: {
                title: 'Frantz Fanon pack: his 3 books together | Esprit Livre',
                description: 'Peau noire, masques blancs, L’An V de la révolution algérienne and Les Damnés de la terre: Frantz Fanon’s thought, book by book, together in a pack of 3 books.',
            },
            hero: {
                kicker: '3 books · Éditions Talantikit',
                priceNote: 'all 3 books together',
                cta: 'Order the pack',
                hint: 'Tap a cover to discover the book',
            },
            description: 'Born in Martinique, Frantz Fanon chose Algeria: he cared for it, defended it and told its story, and today he rests among the chouhada in Aïn Kerma. This pack brings together his three books, which trace his whole path: the wound of racism in *Peau noire, masques blancs*, the revolution lived from the inside in *L’An V de la révolution algérienne*, then his testament, *Les Damnés de la terre*. Two of them were seized in France at the time. Read together, they form the complete portrait of a man who became Algerian by conviction, and an essential page of our history.',
            hook: {
                line1: 'Psychiatrist, writer, revolutionary.',
                line2: 'Here is what Fanon really wrote.',
                imageAlt: 'Paper-cut portrait of Frantz Fanon',
            },
            labels: {
                does: 'What he does',
                thinks: 'What he thinks',
                more: 'Discover the book',
                exclusive: 'Only in the Frantz Fanon pack',
                sheetCta: 'Order the pack · all 3 books',
                previous: 'Previous',
                next: 'Next',
                close: 'Close',
                coverAlt: 'Cover of {{title}}',
                openBook: 'See the book {{title}}',
            },
            books: [
                {
                    bookId: 323,
                    year: '1952',
                    kicker: 'His first book',
                    title: 'Peau noire, masques blancs',
                    author: 'Frantz Fanon',
                    publisher: 'Éditions Talantikit',
                    does: 'A young psychiatrist, he starts from his patients and from his own life as a Black man in France.',
                    thinks: {
                        text: 'Racism is not just an opinion, it is a mechanism. The one who is despised ends up seeing himself through the eyes of the one who despises him: he wears a “white mask”.',
                    },
                    mechanism: {
                        title: 'The mechanism, in three steps',
                        steps: [
                            { text: 'A system dominates.', alt: 'A dark fortress looms over three small figures' },
                            { text: 'It manufactures contempt to justify itself.', alt: 'Hands point at a man standing alone' },
                            { text: 'The dominated end up seeing themselves through the eyes of the dominant.', alt: 'A man sees a white mask in his mirror' },
                        ],
                    },
                    callout: { label: '1956', text: 'He said it again at the Sorbonne: racism is not an isolated prejudice, it is a cog of the colonial system.' },
                    sheet: 'His first book, published in 1952. A young psychiatrist, Frantz Fanon analyses what racism does to the mind of the one who suffers it: the shame imposed on him, the wish to look like the dominant, the mask one ends up wearing. He draws on his own experience as a Black man and on his eye as a doctor, and the book has lost none of its force. It is the work that made Fanon known, and the best way into his thought.',
                },
                {
                    bookId: 324,
                    year: '1959',
                    kicker: 'In the middle of the war',
                    title: 'L’An V de la révolution algérienne',
                    author: 'Frantz Fanon',
                    publisher: 'Éditions Talantikit',
                    does: 'He observes Algerian society in the middle of the war, from the inside.',
                    thinks: {
                        lead: 'A revolution changes people first.',
                        points: [
                            'The radio, once rejected as the colonizer’s tool, becomes the voice of the people.',
                            'The Algerian woman takes her place in the struggle.',
                            'The family changes.',
                        ],
                    },
                    sheet: 'Written in 1959, the fifth year of the war of liberation, this book tells the Algerian revolution from the inside. Fanon shows how the struggle changed society: the place of women in the fight, the radio become the voice of the people, the family, medicine. The French authorities had it seized at the time. It is a rare testimony, that of a man who lived the revolution alongside the Algerians.',
                },
                {
                    bookId: 325,
                    year: '1961',
                    kicker: 'His last book',
                    title: 'Les Damnés de la terre',
                    author: 'Frantz Fanon',
                    publisher: 'Éditions Talantikit',
                    does: 'He wrote it while ill, racing against time. Sartre agreed to write its preface after they met in Rome, in August 1961.',
                    thinks: {
                        points: [
                            'Colonization damages minds: he shows it with the cases of his own patients.',
                            'Independence is not enough: he warns against an elite that would simply take the colonizer’s place.',
                            'Liberated countries must invent their own path instead of copying Europe.',
                        ],
                    },
                    sheet: 'His last book, written against the clock in 1961, as illness was taking him. Fanon lays bare the violence of the colonial system, the wounds it leaves in minds and the traps that await countries after independence. Seized in France as soon as it came out, it became one of the most widely read books in the world on decolonization. It is his testament, and an essential text for understanding our history.',
                },
            ],
            start: {
                title: 'Where to start?',
                subtitle: 'Three ways in, depending on what you are looking for.',
                items: [
                    { bookId: 323, verb: 'Understand', text: 'the mechanism of racism' },
                    { bookId: 324, verb: 'Live', text: 'the revolution from the inside' },
                    { bookId: 325, verb: 'Read', text: 'his testament' },
                ],
                finalLabel: 'All three books together',
                cta: 'Order the pack',
            },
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
