// index.html carries default SEO and sharing tags (title, description, canonical, og:*, twitter:*) for the crawlers
// that do not run JavaScript, such as Facebook and WhatsApp link previews. Pages then add their own tags
// with react-helmet-async, which with React 19 does not merge them with the static ones: a page ended up
// with two descriptions, two og:title, two canonical links.
// Each static tag stays only while the page shows no tag of its own with the same key, and comes back when
// the page drops it. The canonical link and og:url are page addresses, never defaults: once the app runs
// they come from the page only (the static ones name the home page).

const SELECTOR = 'title, meta[name], meta[property], link[rel="canonical"]';
const PAGE_ONLY = new Set(['link:canonical', 'property:og:url']);

const keyOf = (el) => {
    if (el.tagName === 'TITLE') return 'title';
    if (el.tagName === 'LINK') return `link:${el.getAttribute('rel')}`;
    if (el.hasAttribute('property')) return `property:${el.getAttribute('property')}`;
    return `name:${el.getAttribute('name')}`;
};

export function manageHeadDefaults(head = document.head) {
    const defaults = new Map();
    head.querySelectorAll(SELECTOR).forEach((el) => {
        const key = keyOf(el);
        if (key === 'name:viewport') return;
        if (PAGE_ONLY.has(key)) {
            el.remove();
            return;
        }
        defaults.set(key, el);
    });

    const sync = () => {
        const pageKeys = new Set();
        head.querySelectorAll(SELECTOR).forEach((el) => {
            if (defaults.get(keyOf(el)) !== el) pageKeys.add(keyOf(el));
        });
        defaults.forEach((el, key) => {
            if (pageKeys.has(key)) {
                if (el.isConnected) el.remove();
            } else if (!el.isConnected) {
                head.appendChild(el);
            }
        });
    };

    // Any such tag added or removed, by a page or by React (React 19 may reuse an identical static tag for a
    // page, then remove it with the page). sync only moves default tags and does nothing the second time,
    // so the changes it makes end the loop at once.
    const isTag = (n) => n.nodeType === 1 && n.matches(SELECTOR);
    const observer = new MutationObserver((mutations) => {
        if (mutations.some((m) => [...m.addedNodes, ...m.removedNodes].some(isTag))) sync();
    });
    observer.observe(head, { childList: true });
    sync();
    return observer;
}
