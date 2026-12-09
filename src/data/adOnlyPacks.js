// Packs sold only through an ad page (/offre/<slug>, data/offerLandings.js), such as a pack "3 books of your
// choice": the site's pack lists leave them out, and their own page /packs/<id> leads to the ad page.
// Pack id → slug of its ad page.
export const AD_ONLY_PACKS = {
    38: 'agatha-christie',
};

export const isAdOnlyPack = (id) => Object.prototype.hasOwnProperty.call(AD_ONLY_PACKS, Number(id));
