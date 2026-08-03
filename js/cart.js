

class Cart {
  constructor() {
    /** @type {Array<{product_id, product_name, product_price, category, quantity}>} */
    this._items = [];
    this._listeners = [];
  }

  // ─── Public API ───────────────────────────────────────────────────

  /**
   * Subscribe to cart change events.
   * @param {Function} callback
   */
  subscribe(callback) {
    this._listeners.push(callback);
  }

  /**
   * Add a product to the cart or increment quantity.
   * @param {Object} product - groceryItems item
   * @param {number} qty
   */
  addItem(product, qty = 1) {
    const safeQty = Math.max(1, parseInt(qty) || 1);
    const existing = this._items.find((i) => Number(i.product_id) === Number(product.product_id));
    if (existing) {
      existing.quantity += safeQty;
    } else {
      this._items.push({ ...product, quantity: safeQty });
    }
    this._notify();
  }

  /**
   * Remove an item completely from the cart.
   * @param {number} productId
   */
  removeItem(productId) {
    this._items = this._items.filter((i) => Number(i.product_id) !== Number(productId));
    this._notify();
  }

  /**
   * Update the quantity of a cart item.
   * @param {number} productId
   * @param {number} delta — +1 or -1
   */
  updateQuantity(productId, delta) {
    const item = this._items.find((i) => i.product_id === productId);
    if (!item) return;
    item.quantity = Math.max(1, item.quantity + delta);
    this._notify();
  }

  /**
   * Set absolute quantity for a cart item.
   * @param {number} productId
   * @param {number} qty
   */
  setQuantity(productId, qty) {
    const item = this._items.find((i) => i.product_id === productId);
    if (!item) return;
    const safeQty = Math.max(1, parseInt(qty) || 1);
    item.quantity = safeQty;
    this._notify();
  }

  /** Clear all cart items. */
  clear() {
    this._items = [];
    this._notify();
  }

  // ─── Computed Properties ──────────────────────────────────────────

  /** @returns {Array} Copy of cart items */
  get items() {
    return [...this._items];
  }

  /** @returns {number} Total item count */
  get count() {
    return this._items.reduce((sum, i) => sum + i.quantity, 0);
  }

  /** @returns {number} Cart subtotal before discount */
  get subtotal() {
    return this._items.reduce((sum, i) => sum + i.product_price * i.quantity, 0);
  }

  /**
   * Calculate discount amount.
   * Rule: 10% OFF if subtotal > ₱1000
   * @returns {number}
   */
  get discount() {
    return this.subtotal > 1000 ? this.subtotal * 0.1 : 0;
  }

  /** @returns {number} Final total after discount */
  get total() {
    return this.subtotal - this.discount;
  }

  /** @returns {boolean} Whether cart is empty */
  get isEmpty() {
    return this._items.length === 0;
  }

  // ─── Private Helpers ──────────────────────────────────────────────

  _notify() {
    this._listeners.forEach((cb) => cb(this));
  }
}

// Singleton instance shared across modules
const cart = new Cart();
