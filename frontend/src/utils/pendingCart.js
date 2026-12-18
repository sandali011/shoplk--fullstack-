const PENDING_CART_KEY = "shoplk_pending_cart";

export function savePendingCartItem(product, qty = 1) {
  try {
    sessionStorage.setItem(PENDING_CART_KEY, JSON.stringify({ product, qty }));
  } catch {
    // Ignore storage quota errors
  }
}

export function getPendingCartItem() {
  try {
    const raw = sessionStorage.getItem(PENDING_CART_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearPendingCartItem() {
  try {
    sessionStorage.removeItem(PENDING_CART_KEY);
  } catch {
    // Ignore storage errors
  }
}
