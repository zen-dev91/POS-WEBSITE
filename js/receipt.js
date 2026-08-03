/**
 * receipt.js
 * Bayan Basket POS System — Receipt Generator & Modal Controller
 */

class ReceiptGenerator {
  /** @type {Transaction|null} */
  static currentTransaction = null;

  /**
   * Generate inner HTML content string for the receipt.
   * @param {Transaction} transaction
   * @returns {string}
   */
  static generateReceiptContentHTML(transaction) {
    const productRows = transaction.products
      .map(
        (p) => `
      <tr>
        <td class="product-name">${escapeHtml(p.product_name)}</td>
        <td class="text-center">${p.quantity}</td>
        <td class="text-right">${formatCurrency(p.product_price)}</td>
        <td class="text-right">${formatCurrency(p.subtotal)}</td>
      </tr>`
      )
      .join("");

    const discountRow =
      transaction.discount > 0
        ? `
      <tr class="discount-row">
        <td colspan="3" class="text-right">Discount (10%):</td>
        <td class="text-right">-${formatCurrency(transaction.discount)}</td>
      </tr>`
        : "";

    return `
      <div class="receipt-content" id="receipt-content">
        <div class="receipt-header">
          <div class="store-name">🛒 BAYAN BASKET</div>
          <div class="store-tagline">Everyday Essentials, Proudly Filipino.</div>
        </div>

        <div class="receipt-meta">
          <div><strong>Transaction:</strong> ${escapeHtml(transaction.transactionId)}</div>
          <div><strong>Date:</strong> ${escapeHtml(transaction.date)}</div>
          <div><strong>Time:</strong> ${escapeHtml(transaction.time)}</div>
          <div><strong>Cashier:</strong> ${escapeHtml(window.cashierName || "MC KING")}</div>
          <div><strong>Customer:</strong> ${escapeHtml(transaction.customerName)}</div>
        </div>

        <hr class="divider" />

        <table class="receipt-table">
          <thead>
            <tr>
              <th>Item</th>
              <th class="text-center">Qty</th>
              <th class="text-right">Price</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${productRows}
          </tbody>
        </table>

        <div class="totals">
          <table class="receipt-table">
            <tr>
              <td colspan="3" class="text-right">Subtotal:</td>
              <td class="text-right">${formatCurrency(transaction.subtotal)}</td>
            </tr>
            ${discountRow}
            <tr class="grand-total">
              <td colspan="3" class="text-right">TOTAL:</td>
              <td class="text-right">${formatCurrency(transaction.total)}</td>
            </tr>
            <tr>
              <td colspan="3" class="text-right">Payment:</td>
              <td class="text-right">${formatCurrency(transaction.payment)}</td>
            </tr>
            <tr>
              <td colspan="3" class="text-right">Change:</td>
              <td class="text-right">${formatCurrency(transaction.change)}</td>
            </tr>
          </table>
        </div>

        <div class="receipt-footer">
          <div class="thank-you">Salamat! Thank You!</div>
          <div>Please come again 😊</div>
          <div>Bayan Basket — Your Neighborhood Store</div>
          <div class="receipt-footer-id">${escapeHtml(transaction.transactionId)}</div>
        </div>
      </div>
    `;
  }

  /**
   * Open the receipt inside the centered modal popup.
   * @param {Transaction} transaction
   */
  static print(transaction) {
    if (!transaction) return;
    ReceiptGenerator.currentTransaction = transaction;

    const overlay = document.getElementById("receipt-modal-overlay");
    const body = document.getElementById("receipt-modal-body");

    if (!overlay || !body) return;

    body.innerHTML = ReceiptGenerator.generateReceiptContentHTML(transaction);

    overlay.classList.remove("hidden");
    requestAnimationFrame(() => {
      overlay.classList.add("receipt-overlay--visible");
    });
  }

  /**
   * Close the receipt modal overlay.
   */
  static close() {
    const overlay = document.getElementById("receipt-modal-overlay");
    if (!overlay) return;
    overlay.classList.remove("receipt-overlay--visible");
    setTimeout(() => {
      overlay.classList.add("hidden");
    }, 250);
  }

  /**
   * Trigger native print for the active receipt modal.
   */
  static triggerPrint() {
    window.print();
  }

  /**
   * Download the receipt as an HTML document without opening a window.
   * @param {Transaction} [transaction]
   */
  static download(transaction) {
    const t = transaction || ReceiptGenerator.currentTransaction;
    if (!t) return;

    const content = ReceiptGenerator.generateReceiptContentHTML(t);
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Receipt — ${t.transactionId}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Courier New', monospace; background: #ffffff; color: #111111; padding: 20px; }
    .receipt-content { max-width: 380px; margin: 0 auto; padding: 16px; }
    .receipt-header { text-align: center; padding-bottom: 14px; border-bottom: 2px dashed #cccccc; }
    .store-name { font-size: 20px; font-weight: 700; color: #6366F1; letter-spacing: 1px; }
    .store-tagline { font-size: 10px; color: #666666; margin-top: 2px; }
    .receipt-meta { margin: 12px 0; font-size: 11px; color: #444444; line-height: 1.8; }
    .receipt-meta strong { color: #111111; }
    .divider { border: none; border-top: 1px dashed #cccccc; margin: 10px 0; }
    .receipt-table { width: 100%; border-collapse: collapse; font-size: 11px; margin: 10px 0; }
    .receipt-table th { border-bottom: 1px solid #dddddd; padding: 4px 0; text-align: left; color: #555555; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
    .receipt-table td { padding: 5px 0; vertical-align: top; color: #111111; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .totals { border-top: 2px dashed #cccccc; padding-top: 10px; font-size: 12px; }
    .totals .receipt-table { margin: 0; }
    .totals td { padding: 3px 0; }
    .totals .grand-total td { font-weight: 700; font-size: 14px; color: #6366F1; padding-top: 8px; }
    .totals .discount-row td { color: #EF4444; }
    .receipt-footer { text-align: center; margin-top: 14px; padding-top: 14px; border-top: 2px dashed #cccccc; font-size: 10px; color: #666666; line-height: 1.8; }
    .thank-you { font-size: 13px; font-weight: 700; color: #6366F1; }
    .receipt-footer-id { margin-top: 6px; font-size: 9px; color: #aaaaaa; }
  </style>
</head>
<body>
  ${content}
</body>
</html>`;

    const blob = new Blob([fullHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${t.transactionId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

// Bind modal control event listeners
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("receipt-modal-close")?.addEventListener("click", () => {
    ReceiptGenerator.close();
  });

  document.getElementById("receipt-modal-print-btn")?.addEventListener("click", () => {
    ReceiptGenerator.triggerPrint();
  });

  document.getElementById("receipt-modal-download-btn")?.addEventListener("click", () => {
    ReceiptGenerator.download();
  });

  document.getElementById("receipt-modal-overlay")?.addEventListener("click", (e) => {
    if (e.target.id === "receipt-modal-overlay") {
      ReceiptGenerator.close();
    }
  });
});

// ESC key closes receipt modal
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    ReceiptGenerator.close();
  }
});
