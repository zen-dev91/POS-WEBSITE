/**
 * receipt.js
 * Bayan Basket POS System — Receipt Generator
 */

class ReceiptGenerator {
  /**
   * Generate HTML receipt content string.
   * @param {Transaction} transaction
   * @returns {string} Full HTML markup for the receipt
   */
  static generateHTML(transaction) {
    const productRows = transaction.products
      .map(
        (p) => `
      <tr>
        <td>${escapeHtml(p.product_name)}</td>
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
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Receipt — ${transaction.transactionId}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Courier New', monospace; background: #fff; color: #111; }
          .receipt { max-width: 380px; margin: 0 auto; padding: 32px 24px; }
          .receipt-header { text-align: center; padding-bottom: 16px; border-bottom: 2px dashed #ccc; }
          .store-name { font-size: 22px; font-weight: 700; color: #6366F1; letter-spacing: 1px; }
          .store-tagline { font-size: 10px; color: #666; margin-top: 2px; }
          .receipt-meta { margin: 14px 0; font-size: 11px; color: #444; line-height: 1.8; }
          .receipt-meta strong { color: #111; }
          .divider { border: none; border-top: 1px dashed #ccc; margin: 10px 0; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; margin: 12px 0; }
          th { border-bottom: 1px solid #ddd; padding: 4px 0; text-align: left; color: #555; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
          td { padding: 5px 0; vertical-align: top; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .totals { border-top: 2px dashed #ccc; padding-top: 12px; font-size: 12px; }
          .totals table { margin: 0; }
          .totals td { padding: 3px 0; }
          .grand-total td { font-weight: 700; font-size: 14px; color: #6366F1; padding-top: 8px; }
          .discount-row td { color: #EF4444; }
          .receipt-footer { text-align: center; margin-top: 16px; padding-top: 16px; border-top: 2px dashed #ccc; font-size: 10px; color: #666; line-height: 2; }
          .thank-you { font-size: 14px; font-weight: 700; color: #6366F1; }
          .print-btn, .download-btn {
            display: inline-block; margin: 6px; padding: 10px 20px;
            border: none; border-radius: 8px; cursor: pointer;
            font-size: 12px; font-weight: 600; letter-spacing: 0.5px;
          }
          .print-btn { background: #6366F1; color: #fff; }
          .download-btn { background: #F59E0B; color: #fff; }
          @media print {
            .print-actions { display: none !important; }
            body { background: white; }
          }
        </style>
      </head>
      <body>
        <div class="receipt" id="receipt-content">
          <div class="receipt-header">
            <div class="store-name">🛒 BAYAN BASKET</div>
            <div class="store-tagline">Everyday Essentials, Proudly Filipino.</div>
          </div>

          <div class="receipt-meta">
            <div><strong>Transaction:</strong> ${escapeHtml(transaction.transactionId)}</div>
            <div><strong>Date:</strong> ${escapeHtml(transaction.date)}</div>
            <div><strong>Time:</strong> ${escapeHtml(transaction.time)}</div>
            <div><strong>Cashier:</strong> ${escapeHtml(window.cashierName || "Cashier")}</div>
            <div><strong>Customer:</strong> ${escapeHtml(transaction.customerName)}</div>
          </div>

          <hr class="divider" />

          <table>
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
            <table>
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
            <div style="margin-top:8px; font-size:9px; color:#aaa;">${escapeHtml(transaction.transactionId)}</div>
          </div>
        </div>

        <div class="print-actions" style="text-align:center; margin-top: 16px;">
          <button class="print-btn" onclick="window.print()">🖨 Print Receipt</button>
          <button class="download-btn" onclick="downloadReceipt()">⬇ Download</button>
        </div>

        <script>
          function downloadReceipt() {
            const content = document.getElementById('receipt-content').outerHTML;
            const fullHtml = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Receipt</title><style>' +
              document.querySelector('style').textContent +
              '</style></head><body>' + content + '</body></html>';
            const blob = new Blob([fullHtml], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'receipt-${escapeHtml(transaction.transactionId)}.html';
            a.click();
            URL.revokeObjectURL(url);
          }
        <\/script>
      </body>
      </html>
    `;
  }

  /**
   * Open the receipt in a new popup window.
   * @param {Transaction} transaction
   */
  static print(transaction) {
    const html = ReceiptGenerator.generateHTML(transaction);
    const win = window.open("", "_blank", "width=480,height=700,scrollbars=yes");
    if (win) {
      win.document.write(html);
      win.document.close();
    } else {
      showToast("Please allow pop-ups to view the receipt.", "warning");
    }
  }

  /**
   * Download the receipt as an HTML file.
   * @param {Transaction} transaction
   */
  static download(transaction) {
    const html = ReceiptGenerator.generateHTML(transaction);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${transaction.transactionId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
