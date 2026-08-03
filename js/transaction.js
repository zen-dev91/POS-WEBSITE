/**
 * transaction.js
 * Bayan Basket POS System — Transaction Manager
 */

class TransactionManager {
  constructor() {
    /** @type {Array<Transaction>} */
    this._transactions = [];
  }

  // ─── Record ───────────────────────────────────────────────────────

  /**
   * Record a completed transaction from the cart.
   * @param {Cart} cart
   * @param {string} customerName
   * @param {number} payment
   * @returns {Transaction}
   */
  record(cart, customerName, payment) {
    const now = new Date();
    const transaction = {
      transactionId: generateTransactionId(),
      date: formatDate(now),
      time: formatTime(now),
      rawDate: now,
      customerName: customerName.trim() || "Walk-in Customer",
      products: cart.items.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        product_price: item.product_price,
        quantity: item.quantity,
        subtotal: item.product_price * item.quantity,
      })),
      totalQuantity: cart.count,
      subtotal: cart.subtotal,
      discount: cart.discount,
      total: cart.total,
      payment: parseFloat(payment),
      change: parseFloat(payment) - cart.total,
    };

    this._transactions.unshift(transaction); // newest first
    return transaction;
  }

  // ─── Query ────────────────────────────────────────────────────────

  /** @returns {Array<Transaction>} All transactions (newest first) */
  get all() {
    return [...this._transactions];
  }

  /** @returns {number} Total number of transactions */
  get count() {
    return this._transactions.length;
  }

  /** @returns {number} Sum of all transaction totals */
  get totalSales() {
    return this._transactions.reduce((sum, t) => sum + t.total, 0);
  }

  /** @returns {number} Total products sold across all transactions */
  get totalProductsSold() {
    return this._transactions.reduce((sum, t) => sum + t.totalQuantity, 0);
  }

  /** @returns {Transaction|null} Transaction with highest total */
  get highestSale() {
    if (!this._transactions.length) return null;
    return this._transactions.reduce((max, t) => (t.total > max.total ? t : max));
  }

  /** @returns {Transaction|null} Transaction with lowest total */
  get lowestSale() {
    if (!this._transactions.length) return null;
    return this._transactions.reduce((min, t) => (t.total < min.total ? t : min));
  }

  /** @returns {number} Average transaction total */
  get averageSale() {
    if (!this._transactions.length) return 0;
    return this.totalSales / this._transactions.length;
  }

  /**
   * Get the most purchased product across all transactions.
   * @returns {{ product_name: string, totalQty: number }|null}
   */
  get mostPurchasedProduct() {
    const tally = {};
    for (const t of this._transactions) {
      for (const p of t.products) {
        tally[p.product_name] = (tally[p.product_name] || 0) + p.quantity;
      }
    }
    const entries = Object.entries(tally);
    if (!entries.length) return null;
    const [product_name, totalQty] = entries.reduce((a, b) => (b[1] > a[1] ? b : a));
    return { product_name, totalQty };
  }

  /**
   * Get today's transactions only.
   * @returns {Array<Transaction>}
   */
  get todayTransactions() {
    const today = new Date().toDateString();
    return this._transactions.filter((t) => t.rawDate.toDateString() === today);
  }

  /** @returns {number} Today's total sales */
  get todaySales() {
    return this.todayTransactions.reduce((sum, t) => sum + t.total, 0);
  }

  /**
   * Search transactions by query string and date range.
   * Matches: transactionId, customerName, product names.
   * @param {object} filter
   * @param {string} filter.search
   * @param {Date|null} filter.dateStart
   * @param {Date|null} filter.dateEnd
   * @returns {Array<Transaction>}
   */
  search(filter) {
    const { search: query, dateStart, dateEnd } = filter;
    const q = query ? query.toLowerCase().trim() : "";

    let results = this.all;

    // Filter by text query
    if (q) {
      results = results.filter(
        (t) =>
          t.transactionId.toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q) ||
          t.products.some((p) => p.product_name.toLowerCase().includes(q))
      );
    }

    // Filter by date range
    if (dateStart) {
      results = results.filter((t) => t.rawDate >= dateStart);
    }

    if (dateEnd) {
      const endOfDay = new Date(dateEnd);
      endOfDay.setHours(23, 59, 59, 999);
      results = results.filter((t) => t.rawDate <= endOfDay);
    }

    return results;
  }

  /**
   * Get product sales frequency for bar chart.
   * @returns {Array<{name, quantity}>} Sorted by quantity desc, top 10
   */
  getProductSalesData() {
    const tally = {};
    for (const t of this._transactions) {
      for (const p of t.products) {
        tally[p.product_name] = (tally[p.product_name] || 0) + p.quantity;
      }
    }
    return Object.entries(tally)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  }

  /**
   * Get summary statistics for dashboard.
   * @returns {{todaySales, totalSales, totalTransactions, totalProductsSold, mostPurchasedProduct}}
   */
  getSummaryStats() {
    const mp = this.mostPurchasedProduct;
    return {
      todaySales: this.todaySales,
      totalSales: this.totalSales,
      totalTransactions: this.count,
      totalProductsSold: this.totalProductsSold,
      mostPurchasedProduct: mp ? mp.product_name : "—"
    };
  }
}

// Singleton instance
const transactionManager = new TransactionManager();
