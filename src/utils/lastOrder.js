// The order just placed, kept for the thank-you page. Lives in sessionStorage (this tab only)
// so a refresh keeps the page, and never in the URL: it holds the customer's phone and e-mail.
const KEY = 'el_last_order';

export const saveLastOrder = (order) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(order));
  } catch {
    // Private mode or full storage: the page still works from the navigation state.
  }
};

export const readLastOrder = () => {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * What the thank-you page needs from the cart and the checkout form.
 * The first name is the first word of the full name typed at checkout.
 */
export const buildLastOrder = ({ createdOrder, formData, cartBooks, cartPacks, total, guest }) => ({
  uniqueId: createdOrder.uniqueId,
  firstName: (formData.fullName || '').trim().split(/\s+/)[0] || '',
  phone: formData.phone || '',
  email: formData.email || '',
  total,
  guest,
  items: [
    ...cartBooks.map((b) => ({ type: 'book', id: b.id, coverBookId: b.id, title: b.title, quantity: b.quantity })),
    ...cartPacks.map((p) => ({
      type: 'pack',
      id: p.id,
      coverBookId: p.books?.[0]?.id ?? null,
      title: p.title,
      quantity: p.quantity,
    })),
  ],
});
