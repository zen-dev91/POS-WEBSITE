/**
 * report.js
 * Bayan Basket POS System — Reports Dashboard & Canvas Bar Chart
 */

class ReportManager {
  constructor() {
    this._chartCanvas = null;
    this._chartCtx = null;
    this._animFrame = null;
  }

  /**
   * Initialize the reports section.
   */
  init() {
    this._chartCanvas = document.getElementById("sales-chart");
    if (this._chartCanvas) {
      this._chartCtx = this._chartCanvas.getContext("2d");
    }
    this.render();
  }

  /**
   * Re-render all report stats and charts.
   */
  render() {
    this._renderStats();
    this._renderChart();
  }

  // ─── Stats Cards ──────────────────────────────────────────────────

  _renderStats() {
    const tm = transactionManager;

    const stats = {
      "report-total-sales":        { value: tm.totalSales,            formatter: formatCurrency },
      "report-total-transactions":  { value: tm.count,                formatter: (v) => Math.round(v).toString() },
      "report-products-sold":       { value: tm.totalProductsSold,    formatter: (v) => Math.round(v).toString() },
      "report-avg-sale":            { value: tm.averageSale,          formatter: formatCurrency },
      "report-highest-sale":        { value: tm.highestSale?.total ?? 0, formatter: formatCurrency },
      "report-lowest-sale":         { value: tm.lowestSale?.total ?? 0,  formatter: formatCurrency },
    };

    for (const [id, { value, formatter }] of Object.entries(stats)) {
      const el = document.getElementById(id);
      if (el) {
        animateCounter(el, 0, value, 900, (v) => formatter(v));
      }
    }

    // Most purchased product
    const mpEl = document.getElementById("report-most-purchased");
    if (mpEl) {
      const mp = tm.mostPurchasedProduct;
      mpEl.textContent = mp ? `${mp.product_name} (×${mp.totalQty})` : "—";
    }
  }

  // ─── Canvas Bar Chart ─────────────────────────────────────────────

  /**
   * Draw a bar chart of top 10 product sales using Canvas API.
   */
  _renderChart() {
    const canvas = this._chartCanvas;
    const ctx = this._chartCtx;
    if (!canvas || !ctx) return;

    const data = transactionManager.getProductSalesData();
    const isDark = document.documentElement.classList.contains("dark");

    // Set canvas resolution for retina
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;

    ctx.clearRect(0, 0, W, H);

    if (!data.length) {
      // Draw empty chart baseline
      ctx.strokeStyle = isDark ? "#312E5A" : "#E0DEF7";
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(40, H / 2 + 40);
      ctx.lineTo(W - 40, H / 2 + 40);
      ctx.stroke();
      ctx.setLineDash([]);

      // Icon & Message
      ctx.font = "28px system-ui";
      ctx.textAlign = "center";
      ctx.fillText("📊", W / 2, H / 2 - 20);

      ctx.fillStyle = isDark ? "#F1F0FB" : "#1E1B4B";
      ctx.font = "bold 15px 'DM Sans', 'Inter', sans-serif";
      ctx.fillText("No Sales Data Recorded Yet", W / 2, H / 2 + 10);

      ctx.fillStyle = isDark ? "#94A3B8" : "#64748B";
      ctx.font = "12px 'DM Sans', 'Inter', sans-serif";
      ctx.fillText("Complete your first transaction in the POS tab to see top product analytics here.", W / 2, H / 2 + 30);
      return;
    }

    const PADDING = { top: 30, right: 20, bottom: 80, left: 55 };
    const chartW = W - PADDING.left - PADDING.right;
    const chartH = H - PADDING.top - PADDING.bottom;

    const maxQty = Math.max(...data.map((d) => d.quantity));
    const barGap = 8;
    const barWidth = (chartW - barGap * (data.length - 1)) / data.length;

    const textColor = isDark ? "#E5E7EB" : "#374151";
    const gridColor = isDark ? "#374151" : "#E5E7EB";
    const barColors = [
      "#6366F1", "#818CF8", "#EC4899", "#F472B6", "#F59E0B",
      "#38BDF8", "#8B5CF6", "#A78BFA", "#EF4444", "#F87171",
    ];

    // Draw grid lines
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const y = PADDING.top + chartH - (i / gridLines) * chartH;
      const val = Math.round((i / gridLines) * maxQty);

      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 0.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(PADDING.left, y);
      ctx.lineTo(PADDING.left + chartW, y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = textColor;
      ctx.font = "10px Inter, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(val.toString(), PADDING.left - 8, y + 3);
    }

    // Animate bars
    if (this._animFrame) cancelAnimationFrame(this._animFrame);
    const startTime = performance.now();
    const ANIM_DURATION = 800;

    const drawBars = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / ANIM_DURATION, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      // Clear chart area
      ctx.clearRect(PADDING.left, PADDING.top, chartW, chartH + 5);

      // Redraw grid
      for (let i = 0; i <= gridLines; i++) {
        const y = PADDING.top + chartH - (i / gridLines) * chartH;
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 0.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(PADDING.left, y);
        ctx.lineTo(PADDING.left + chartW, y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      data.forEach((item, i) => {
        const x = PADDING.left + i * (barWidth + barGap);
        const fullBarH = (item.quantity / maxQty) * chartH;
        const animBarH = fullBarH * eased;
        const y = PADDING.top + chartH - animBarH;

        // Bar gradient
        const gradient = ctx.createLinearGradient(x, y, x, PADDING.top + chartH);
        gradient.addColorStop(0, barColors[i % barColors.length]);
        gradient.addColorStop(1, barColors[i % barColors.length] + "88");

        // Rounded top bar
        const r = Math.min(6, barWidth / 3);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + barWidth - r, y);
        ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
        ctx.lineTo(x + barWidth, PADDING.top + chartH);
        ctx.lineTo(x, PADDING.top + chartH);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Value label on top
        if (progress === 1) {
          ctx.fillStyle = textColor;
          ctx.font = "bold 10px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(item.quantity.toString(), x + barWidth / 2, y - 5);
        }

        // X-axis labels (abbreviated)
        const label = item.name.length > 12 ? item.name.slice(0, 11) + "…" : item.name;
        ctx.save();
        ctx.translate(x + barWidth / 2, PADDING.top + chartH + 10);
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = textColor;
        ctx.font = "9px Inter, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(label, 0, 0);
        ctx.restore();
      });

      if (progress < 1) {
        this._animFrame = requestAnimationFrame(drawBars);
      }
    };

    this._animFrame = requestAnimationFrame(drawBars);

    // Chart title
    ctx.fillStyle = textColor;
    ctx.font = "bold 13px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Top Products by Quantity Sold", W / 2, 18);
  }
}

// Singleton instance
const reportManager = new ReportManager();
