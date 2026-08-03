

window.cashierName = "MC KING";

let activeSection = "pos";
let currentPage = 1;
const ITEMS_PER_PAGE = 10;

let catalogFilter = {
  search: "",
  category: "All",
  sortBy: "default",
};

let historyFilter = {
  search: "",
  sortBy: "newest",
  page: 1,
  dateStart: null,
  dateEnd: null,
};

// ─── DOM Ready ────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initClock();
  initNavigation();
  initCatalog();
  initCart();
  initCheckout();
  initHistory();
  initReports();
  initDashboard();
  initMobileCart();
  initQuantityInputModal();

  // Subscribe cart to UI updates
  cart.subscribe(renderCart);
  cart.subscribe(renderCheckout);
  cart.subscribe(updateCartBadge);
  cart.subscribe(updateMobileCartFAB);

  // Add ripple to all buttons
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn) createRipple(e, btn);
  });
});

// ─── Theme (Dark Mode) ────────────────────────────────────────────────────────

function initTheme() {
  const saved = localStorage.getItem("bb-theme") || "light";
  if (saved === "dark") document.documentElement.classList.add("dark");
  updateThemeToggle();
}

function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("bb-theme", isDark ? "dark" : "light");
  updateThemeToggle();
  // Re-render chart after theme change
  if (activeSection === "reports") reportManager.render();
}

function updateThemeToggle() {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const isDark = document.documentElement.classList.contains("dark");
  btn.setAttribute("aria-label", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
  btn.innerHTML = isDark
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75ZM7.5 12a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM18.894 6.166a.75.75 0 0 0-1.06-1.06l-1.591 1.59a.75.75 0 1 0 1.06 1.061l1.591-1.59ZM21.75 12a.75.75 0 0 1-.75.75h-2.25a.75.75 0 0 1 0-1.5H21a.75.75 0 0 1 .75.75ZM17.834 18.894a.75.75 0 0 0 1.06-1.06l-1.59-1.591a.75.75 0 1 0-1.061 1.06l1.59 1.591ZM12 18a.75.75 0 0 1 .75.75V21a.75.75 0 0 1-1.5 0v-2.25A.75.75 0 0 1 12 18ZM7.758 17.303a.75.75 0 0 0-1.061-1.06l-1.591 1.59a.75.75 0 0 0 1.06 1.061l1.592-1.59ZM6 12a.75.75 0 0 1-.75.75H3a.75.75 0 0 1 0-1.5h2.25A.75.75 0 0 1 6 12ZM6.697 7.757a.75.75 0 0 0 1.06-1.06l-1.59-1.591a.75.75 0 0 0-1.061 1.06l1.59 1.592Z"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M9.528 1.718a.75.75 0 0 1 .162.819A8.97 8.97 0 0 0 9 6a9 9 0 0 0 9 9 8.97 8.97 0 0 0 3.463-.69.75.75 0 0 1 .981.98 10.503 10.503 0 0 1-9.694 6.46c-5.799 0-10.5-4.7-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 0 1 .818.162Z" clip-rule="evenodd"/></svg>`;
}

// ─── Live Clock ───────────────────────────────────────────────────────────────

function initClock() {
  const clockEl = document.getElementById("live-clock");
  const dateEl = document.getElementById("nav-date");

  function tick() {
    const now = new Date();
    if (clockEl) clockEl.textContent = formatTime(now);
    if (dateEl) dateEl.textContent = now.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" });
  }

  tick();
  setInterval(tick, 1000);
}

// ─── Navigation ───────────────────────────────────────────────────────────────

function initNavigation() {
  document.querySelectorAll("[data-section]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo(link.dataset.section);
    });
  });

  // Mobile menu
  const menuToggle = document.getElementById("menu-toggle");
  const sidebar = document.getElementById("sidebar");
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("sidebar--open");
    });
    // Close sidebar when clicking overlay
    document.addEventListener("click", (e) => {
      if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove("sidebar--open");
      }
    });
  }
}

function navigateTo(section) {
  activeSection = section;

  // Update nav links
  document.querySelectorAll("[data-section]").forEach((el) => {
    el.classList.toggle("nav-link--active", el.dataset.section === section);
  });

  // Show/hide sections
  document.querySelectorAll(".app-section").forEach((el) => {
    el.classList.toggle("app-section--active", el.id === `section-${section}`);
  });

  // Close mobile sidebar
  document.getElementById("sidebar")?.classList.remove("sidebar--open");

  // Trigger section-specific init
  if (section === "reports") {
    requestAnimationFrame(() => reportManager.render());
  } else if (section === "history") {
    renderHistoryTable();
  } else if (section === "dashboard") {
    renderDashboard();
  }
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function initDashboard() {
  renderDashboard();
}

function renderDashboard() {
  const tm = transactionManager;

  const els = {
    "dash-today-sales":      { value: tm.todaySales,            fmt: formatCurrency },
    "dash-transactions":     { value: tm.count,                  fmt: (v) => Math.round(v) },
    "dash-products-sold":    { value: tm.totalProductsSold,      fmt: (v) => Math.round(v) },
  };

  for (const [id, { value, fmt }] of Object.entries(els)) {
    const el = document.getElementById(id);
    if (el) animateCounter(el, 0, value, 700, fmt);
  }

  const mpEl = document.getElementById("dash-most-purchased");
  if (mpEl) {
    const mp = tm.mostPurchasedProduct;
    mpEl.textContent = mp ? mp.product_name : "—";
  }
}

// ─── Product Catalog ──────────────────────────────────────────────────────────

function initCatalog() {
  renderCategoryTabs();
  renderCatalog();

  // Search
  const searchInput = document.getElementById("catalog-search");
  if (searchInput) {
    searchInput.addEventListener("input", debounce(() => {
      catalogFilter.search = searchInput.value;
      renderCatalog();
    }, 250));
  }

  // Sort
  const sortSelect = document.getElementById("catalog-sort");
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      catalogFilter.sortBy = sortSelect.value;
      renderCatalog();
    });
  }

  // Price range
  const priceMin = document.getElementById("price-min");
  const priceMax = document.getElementById("price-max");
  if (priceMin && priceMax) {
    [priceMin, priceMax].forEach((el) => {
      el.addEventListener("input", debounce(() => {
        catalogFilter.priceMin = parseFloat(priceMin.value) || 0;
        catalogFilter.priceMax = parseFloat(priceMax.value) || Infinity;
        renderCatalog();
      }, 300));
    });
  }
}

function renderCategoryTabs() {
  const container = document.getElementById("category-tabs");
  if (!container) return;

  container.innerHTML = productCategories.map((cat) => `
    <button
      class="category-tab ${cat === catalogFilter.category ? "category-tab--active" : ""}"
      data-category="${escapeHtml(cat)}"
      aria-pressed="${cat === catalogFilter.category}"
    >
      <span class="category-tab__icon">${categoryIcons[cat] || "📦"}</span>
      <span>${escapeHtml(cat)}</span>
    </button>
  `).join("");

  container.querySelectorAll(".category-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      catalogFilter.category = btn.dataset.category;
      renderCategoryTabs();
      renderCatalog();
    });
  });
}

function getFilteredProducts() {
  let items = [...groceryItems];
  const { search, category, sortBy, priceMin = 0, priceMax = Infinity } = catalogFilter;

  if (category !== "All") {
    items = items.filter((p) => p.category === category);
  }

  if (search) {
    const q = search.toLowerCase();
    items = items.filter(
      (p) =>
        p.product_name.toLowerCase().includes(q) ||
        String(p.product_id).includes(q)
    );
  }

  items = items.filter((p) => p.product_price >= priceMin && p.product_price <= priceMax);

  switch (sortBy) {
    case "name-asc":
      items.sort((a, b) => a.product_name.localeCompare(b.product_name));
      break;
    case "price-asc":
      items.sort((a, b) => a.product_price - b.product_price);
      break;
    case "price-desc":
      items.sort((a, b) => b.product_price - a.product_price);
      break;
    default:
      break;
  }

  return items;
}

function renderCatalog() {
  const container = document.getElementById("product-grid");
  const countEl = document.getElementById("product-count");
  if (!container) return;

  const products = getFilteredProducts();

  if (countEl) countEl.textContent = `${products.length} item${products.length !== 1 ? "s" : ""}`;

  if (!products.length) {
    container.innerHTML = `
      <div class="catalog-empty">
        <div class="catalog-empty__icon">🔍</div>
        <p class="catalog-empty__text">No products match your search.</p>
        <button class="btn btn--outline" onclick="clearCatalogFilters()">Clear Filters</button>
      </div>
    `;
    return;
  }

  container.innerHTML = products.map((p) => buildProductCard(p)).join("");

  // Attach events
  container.querySelectorAll(".product-card__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.productId);
      const qty = parseInt(btn.closest(".product-card").querySelector(".qty-input").value) || 1;
      const product = groceryItems.find((p) => p.product_id === id);
      if (product) {
        cart.addItem(product, qty);
        showToast(`${product.product_name} added to cart`, "success");
        // Reset qty
        btn.closest(".product-card").querySelector(".qty-input").value = 1;
      }
    });
  });

  // Quantity stepper
  container.querySelectorAll(".qty-stepper button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = btn.closest(".qty-stepper").querySelector(".qty-input");
      const delta = btn.dataset.delta === "1" ? 1 : -1;
      input.value = Math.max(1, parseInt(input.value || 1) + delta);
    });
  });
}

function buildProductCard(product) {
  const emoji = productEmojis[product.product_id] || "📦";
  const imgSrc = `assets/products/product-${product.product_id}.png`;

  return `
    <div class="product-card animate-fadein" data-id="${product.product_id}" role="listitem">
      <div class="product-card__image-wrap">
        <img
          class="product-card__image"
          src="${imgSrc}"
          alt="${escapeHtml(product.product_name)}"
          loading="lazy"
          onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"
        />
        <div class="product-card__emoji" style="display:none;">${emoji}</div>
        <span class="product-card__badge">#${String(product.product_id).padStart(3, "0")}</span>
      </div>
      <div class="product-card__body">
        <p class="product-card__name" title="${escapeHtml(product.product_name)}">${escapeHtml(product.product_name)}</p>
        <p class="product-card__category">${escapeHtml(product.category)}</p>
        <p class="product-card__price">${formatCurrency(product.product_price)}</p>
        <div class="product-card__actions">
          <div class="qty-stepper">
            <button class="qty-btn" data-delta="-1" aria-label="Decrease quantity">−</button>
            <input type="number" class="qty-input" value="1" min="1" max="99" aria-label="Quantity"/>
            <button class="qty-btn" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
          <button
            class="btn btn--primary product-card__btn"
            data-product-id="${product.product_id}"
            aria-label="Add ${escapeHtml(product.product_name)} to cart"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function clearCatalogFilters() {
  catalogFilter = { search: "", category: "All", sortBy: "default" };
  const searchEl = document.getElementById("catalog-search");
  if (searchEl) searchEl.value = "";
  const sortEl = document.getElementById("catalog-sort");
  if (sortEl) sortEl.value = "default";
  document.getElementById("price-min").value = "";
  document.getElementById("price-max").value = "";
  renderCategoryTabs();
  renderCatalog();
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

function initCart() {
  cart.subscribe(renderCart);
  cart.subscribe(renderCheckout);
  cart.subscribe(updateCartBadge);
  cart.subscribe(updateMobileCartFAB);
  renderCart(cart);
}

function updateCartBadge(c) {
  const badge = document.getElementById("cart-badge");
  if (!badge) return;
  if (c.count > 0) {
    badge.textContent = c.count;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
}

function renderCart(c) {
  const container = document.getElementById("cart-items");
  const emptyEl = document.getElementById("cart-empty");
  const tableWrap = document.getElementById("cart-table-wrap");
  if (!container) return;

  if (c.isEmpty) {
    if (emptyEl) emptyEl.classList.remove("hidden");
    if (tableWrap) tableWrap.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  if (emptyEl) emptyEl.classList.add("hidden");
  if (tableWrap) tableWrap.classList.remove("hidden");

  container.innerHTML = c.items.map((item) => `
    <tr class="cart-row animate-fadein" data-id="${item.product_id}">
      <td class="cart-row__name">
        <span class="cart-emoji">${productEmojis[item.product_id] || "📦"}</span>
        <span>${escapeHtml(item.product_name)}</span>
      </td>
      <td class="cart-row__qty">
        <div class="cart-qty-ctrl">
          <button class="qty-btn cart-qty-btn" data-action="dec" data-id="${item.product_id}" aria-label="Decrease">−</button>
          <span class="cart-qty-val">${item.quantity}</span>
          <button class="qty-btn cart-qty-btn" data-action="inc" data-id="${item.product_id}" aria-label="Increase">+</button>
        </div>
      </td>
      <td class="cart-row__price">${formatCurrency(item.product_price)}</td>
      <td class="cart-row__subtotal">${formatCurrency(item.product_price * item.quantity)}</td>
      <td>
        <button class="btn-icon btn-icon--danger cart-remove" data-id="${item.product_id}" aria-label="Remove ${escapeHtml(item.product_name)}">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
        </button>
      </td>
    </tr>
  `).join("");

  // Events
  container.querySelectorAll(".cart-qty-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      const delta = btn.dataset.action === "inc" ? 1 : -1;
      cart.updateQuantity(id, delta);
    });
  });

  container.querySelectorAll(".cart-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      const item = cart.items.find((i) => i.product_id === id);
      cart.removeItem(id);
      if (item) showToast(`${item.product_name} removed`, "info");
    });
  });
}

// ─── Checkout ─────────────────────────────────────────────────────────────────

function initCheckout() {
  // Use event delegation to support both desktop and dynamic mobile cart elements
  document.body.addEventListener("click", (e) => {
    const checkoutBtn = e.target.closest("#checkout-btn");
    const clearCartBtn = e.target.closest("#clear-cart-btn");

    if (checkoutBtn) {
      handleCheckout();
    }
    if (clearCartBtn) {
      if (cart.isEmpty) return showToast("Cart is already empty", "info");
      cart.clear();
      showToast("Cart cleared", "info");
    }
  });

  document.body.addEventListener("input", (e) => {
    const target = e.target;
    if (target.matches("#payment-input")) {
      updateChangeDisplay();
    }
  });

  renderCheckout(cart);
}


function renderCheckout(c) {
  const subtotalEl = document.getElementById("co-subtotal");
  const discountEl = document.getElementById("co-discount");
  const totalEl    = document.getElementById("co-total");
  const discountRow = document.getElementById("discount-row");

  if (subtotalEl) subtotalEl.textContent = formatCurrency(c.subtotal);
  if (discountEl) discountEl.textContent = `-${formatCurrency(c.discount)}`;
  if (totalEl)    totalEl.textContent    = formatCurrency(c.total);

  if (discountRow) {
    discountRow.classList.toggle("hidden", c.discount === 0);
  }

  // Discount badge hint
  const discountHint = document.getElementById("discount-hint");
  if (discountHint) {
    if (c.subtotal > 1000) {
      discountHint.textContent = "🎉 10% discount applied!";
      discountHint.className = "discount-hint discount-hint--active";
    } else if (c.subtotal > 0) {
      const remaining = 1000 - c.subtotal;
      discountHint.textContent = `Add ${formatCurrency(remaining)} more for 10% off`;
      discountHint.className = "discount-hint";
    } else {
      discountHint.textContent = "";
    }
  }

  updateChangeDisplay();
}

function updateChangeDisplay() {
  const paymentInput = document.getElementById("payment-input");
  const changeEl = document.getElementById("co-change");
  const checkoutBtn = document.getElementById("checkout-btn");
  if (!paymentInput || !changeEl) return;

  const payment = parseFloat(paymentInput.value) || 0;
  const total = cart.total;
  const change = payment - total;

  changeEl.textContent = formatCurrency(Math.max(0, change));
  changeEl.classList.toggle("text-danger", payment > 0 && change < 0);
  changeEl.classList.remove("text-danger");

  if (checkoutBtn) {
    const valid = !cart.isEmpty && payment >= total && payment > 0;
    checkoutBtn.disabled = !valid;
    checkoutBtn.classList.toggle("btn--disabled", !valid);
  }
}

function handleCheckout() {
  if (cart.isEmpty) {
    showToast("Your cart is empty!", "error");
    return;
  }

  const paymentInput = document.getElementById("payment-input");
  const customerInput = document.getElementById("customer-name");
  const payment = parseFloat(paymentInput?.value) || 0;

  if (payment < cart.total) {
    showToast("Insufficient payment amount!", "error");
    return;
  }

  const customerName = customerInput?.value?.trim() || "Walk-in Customer";
  const transaction = transactionManager.record(cart, customerName, payment);

  // Clear cart
  cart.clear();
  if (paymentInput) paymentInput.value = "";
  if (customerInput) customerInput.value = "";

  // Update dashboard
  renderDashboard();

  // Show success modal
  showSuccessModal(transaction);

  showToast("Transaction completed successfully!", "success", 4000);
}

// ─── Success Modal ────────────────────────────────────────────────────────────

function showSuccessModal(transaction) {
  const modal = document.getElementById("success-modal");
  if (!modal) return;

  document.getElementById("modal-txn-id").textContent = transaction.transactionId;
  document.getElementById("modal-total").textContent   = formatCurrency(transaction.total);
  document.getElementById("modal-payment").textContent = formatCurrency(transaction.payment);
  document.getElementById("modal-change").textContent  = formatCurrency(transaction.change);
  document.getElementById("modal-customer").textContent = transaction.customerName;

  modal.classList.remove("hidden");
  modal.classList.add("modal--visible");

  document.getElementById("modal-receipt-btn")?.addEventListener("click", () => {
    ReceiptGenerator.print(transaction);
  }, { once: true });

  document.getElementById("modal-download-btn")?.addEventListener("click", () => {
    ReceiptGenerator.download(transaction);
  }, { once: true });

  document.getElementById("modal-close-btn")?.addEventListener("click", closeSuccessModal, { once: true });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeSuccessModal();
  }, { once: true });
}

function closeSuccessModal() {
  const modal = document.getElementById("success-modal");
  if (!modal) return;
  modal.classList.remove("modal--visible");
  setTimeout(() => modal.classList.add("hidden"), 300);
}

function clearHistoryFilters() {
  // Reset filter object
  historyFilter.search = "";
  historyFilter.sortBy = "newest";
  historyFilter.dateStart = null;
  historyFilter.dateEnd = null;
  historyFilter.page = 1;

  // Reset input fields
  document.getElementById("history-search").value = "";
  document.getElementById("history-sort").value = "newest";
  document.getElementById("history-date-start").value = "";
  document.getElementById("history-date-end").value = "";

  // Re-render the table
  renderHistoryTable();
  showToast("Filters cleared", "info");
}

// ─── Transaction History ──────────────────────────────────────────────────────

function initHistory() {
  const searchInput = document.getElementById("history-search");
  const sortSelect = document.getElementById("history-sort");
  const dateStartInput = document.getElementById("history-date-start");
  const dateEndInput = document.getElementById("history-date-end");
  const exportBtn = document.getElementById("history-export-csv");
  const clearFiltersBtn = document.getElementById("history-clear-filters");

  if (searchInput) {
    searchInput.addEventListener("input", debounce(() => {
      historyFilter.search = searchInput.value || "";
      historyFilter.page = 1;
      renderHistoryTable();
    }, 250));
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      historyFilter.sortBy = sortSelect.value;
      renderHistoryTable();
    });
  }

  if (dateStartInput && dateEndInput) {
    const dateChangeHandler = debounce(() => {
      const startVal = dateStartInput.value;
      const endVal = dateEndInput.value;

      if (startVal) {
        const [y, m, d] = startVal.split("-").map(Number);
        historyFilter.dateStart = new Date(y, m - 1, d);
      } else {
        historyFilter.dateStart = null;
      }

      if (endVal) {
        const [y, m, d] = endVal.split("-").map(Number);
        historyFilter.dateEnd = new Date(y, m - 1, d);
      } else {
        historyFilter.dateEnd = null;
      }
      historyFilter.page = 1;
      renderHistoryTable();
    }, 300);

    dateStartInput.addEventListener("input", dateChangeHandler);
    dateEndInput.addEventListener("input", dateChangeHandler);
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", exportHistoryToCSV);
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", clearHistoryFilters);
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", clearHistoryFilters);
  }

  // Event delegation for product details toggle buttons
  document.getElementById("history-tbody")?.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest(".products-toggle-btn");
    if (toggleBtn) toggleHistoryRowDetails(toggleBtn.closest(".history-row").dataset.transactionId);
  });

  renderHistoryTable();
}

function renderHistoryTable() {
  const tbody = document.getElementById("history-tbody");
  const paginationEl = document.getElementById("history-pagination");
  if (!tbody) return;

  let transactions = transactionManager.search(historyFilter);

  // Sort
  if (historyFilter.sortBy === "oldest") {
    transactions = [...transactions].reverse();
  } else if (historyFilter.sortBy === "highest") {
    transactions = [...transactions].sort((a, b) => b.total - a.total);
  } else if (historyFilter.sortBy === "lowest") {
    transactions = [...transactions].sort((a, b) => a.total - b.total);
  }

  const total = transactions.length;
  const totalPages = Math.max(1, Math.ceil(total / ITEMS_PER_PAGE));
  historyFilter.page = clamp(historyFilter.page, 1, totalPages);

  const start = (historyFilter.page - 1) * ITEMS_PER_PAGE;
  const paginated = transactions.slice(start, start + ITEMS_PER_PAGE);

  // Count display
  const countEl = document.getElementById("history-count");
  if (countEl) countEl.textContent = `${total} transaction${total !== 1 ? "s" : ""}`;

  if (!paginated.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="table-empty">
          <div class="table-empty__icon">📋</div>
          <div>No transactions found.</div>
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = paginated.map((t) => {
      const productSummary = t.products
        .map((p) => `${p.product_name} ×${p.quantity}`) // Full summary for title
        .join(", ");
      const displaySummary = productSummary.length > 60 ? productSummary.slice(0, 57) + "..." : productSummary;
      const hasMoreProducts = productSummary.length > 60;

      return `
        <tr class="history-row animate-fadein">
          <td data-transaction-id="${t.transactionId}"><span class="txn-id">${escapeHtml(t.transactionId)}</span></td>
          <td>${escapeHtml(t.date)}</td>
          <td>${escapeHtml(t.time)}</td>
          <td>${escapeHtml(t.customerName)}</td>
          <td class="products-cell" title="${escapeHtml(productSummary)}">
            <span class="products-summary">${escapeHtml(displaySummary)}</span>
            ${hasMoreProducts ? `<button class="btn btn--ghost btn--sm products-toggle-btn" aria-label="View product details">View Details</button>` : ''}
          </td>
          <td class="text-center">${t.totalQuantity}</td>
          <td class="text-right amount-cell">${formatCurrency(t.total)}</td>
          <td>
            <button class="btn btn--sm btn--outline" onclick="reprintReceipt('${t.transactionId}')" aria-label="Print receipt">
              🖨 Print
            </button>
          </td>
        </tr>
      `;
    }).join("");
  }

  // Pagination
  if (paginationEl) {
    renderPagination(paginationEl, historyFilter.page, totalPages, (page) => {
      historyFilter.page = page;
      renderHistoryTable();
    });
  }
}

function toggleHistoryRowDetails(transactionId) {
  const row = document.querySelector(`.history-row[data-transaction-id="${transactionId}"]`);
  if (!row) return;

  const isExpanded = row.classList.contains("history-row--expanded");
  const toggleBtn = row.querySelector(".products-toggle-btn");

  if (isExpanded) {
    // Collapse
    row.classList.remove("history-row--expanded");
    row.nextElementSibling?.remove(); // Remove the details row
    if (toggleBtn) toggleBtn.textContent = "View Details";
  } else {
    // Expand
    row.classList.add("history-row--expanded");
    const transaction = transactionManager.all.find(t => t.transactionId === transactionId);
    if (!transaction) return;

    const detailsRow = document.createElement("tr");
    detailsRow.classList.add("history-details-row");
    detailsRow.innerHTML = `
      <td colspan="8">
        <div class="details-content">
          <h4>Products:</h4>
          <ul>
            ${transaction.products.map(p => `
              <li>
                <span class="product-name">${escapeHtml(p.product_name)}</span> &times; ${p.quantity}
                <span class="product-price">(${formatCurrency(p.product_price)} each)</span>
              </li>
            `).join('')}
          </ul>
        </div>
      </td>
    `;
    row.after(detailsRow); // Insert after the current row
    if (toggleBtn) toggleBtn.textContent = "Hide Details";
  }
}

function exportHistoryToCSV() {
  // 1. Get filtered and sorted transactions (without pagination)
  let transactions = transactionManager.search(historyFilter);

  if (historyFilter.sortBy === "oldest") {
    transactions = [...transactions].reverse();
  } else if (historyFilter.sortBy === "highest") {
    transactions = [...transactions].sort((a, b) => b.total - a.total);
  } else if (historyFilter.sortBy === "lowest") {
    transactions = [...transactions].sort((a, b) => a.total - b.total);
  }

  if (transactions.length === 0) {
    showToast("No transactions to export.", "info");
    return;
  }

  // 2. Convert to CSV string
  const headers = [
    "Transaction ID", "Date", "Time", "Customer Name", "Products",
    "Total Quantity", "Subtotal", "Discount", "Total", "Payment", "Change"
  ];

  const escapeCSV = (val) => {
    const str = String(val == null ? "" : val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      // Wrap in double quotes and escape existing double quotes
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = transactions.map(t => {
    const productSummary = t.products
      .map(p => `${p.product_name} x${p.quantity}`)
      .join("; "); // Use semicolon to avoid issues with commas in product names

    return [
      t.transactionId,
      t.date,
      t.time,
      escapeCSV(t.customerName),
      escapeCSV(productSummary),
      t.totalQuantity,
      t.subtotal,
      t.discount,
      t.total,
      t.payment,
      t.change
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');

  // 3. Trigger download
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // BOM for Excel compatibility
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  const timestamp = new Date().toISOString().slice(0, 10);
  link.setAttribute("download", `bayan-basket-history-${timestamp}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function reprintReceipt(transactionId) {
  const t = transactionManager.all.find((tx) => tx.transactionId === transactionId);
  if (t) ReceiptGenerator.print(t);
}

function renderPagination(container, current, total, onPageChange) {
  if (total <= 1) {
    container.innerHTML = "";
    return;
  }

  const pages = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - 1 && i <= current + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "…") {
      pages.push("…");
    }
  }

  container.innerHTML = `
    <button class="page-btn" ${current === 1 ? "disabled" : ""} data-page="${current - 1}" aria-label="Previous">‹</button>
    ${pages.map((p) =>
      p === "…"
        ? `<span class="page-ellipsis">…</span>`
        : `<button class="page-btn ${p === current ? "page-btn--active" : ""}" data-page="${p}">${p}</button>`
    ).join("")}
    <button class="page-btn" ${current === total ? "disabled" : ""} data-page="${current + 1}" aria-label="Next">›</button>
  `;

  container.querySelectorAll(".page-btn:not([disabled])").forEach((btn) => {
    btn.addEventListener("click", () => onPageChange(parseInt(btn.dataset.page)));
  });
}
// ─── Dashboard ────────────────────────────────────────────────────────────────

let dashboardChartInstance = null;

function initDashboard() {
  renderDashboard();

  const filterSelect = document.getElementById("dash-chart-filter");
  if (filterSelect) {
    filterSelect.addEventListener("change", () => {
      renderDashboardChart();
    });
  }
}

function renderDashboard() {
  const stats = (typeof transactionManager !== "undefined" && typeof transactionManager.getSummaryStats === "function")
    ? transactionManager.getSummaryStats()
    : {
        todaySales: transactionManager ? transactionManager.todaySales : 0,
        totalSales: transactionManager ? transactionManager.totalSales : 0,
        totalTransactions: transactionManager ? transactionManager.count : 0,
        totalProductsSold: transactionManager ? transactionManager.totalProductsSold : 0,
        mostPurchasedProduct: (transactionManager && transactionManager.mostPurchasedProduct) ? transactionManager.mostPurchasedProduct.product_name : "—"
      };

  const todaySalesEl   = document.getElementById("dash-today-sales");
  const totalSalesEl   = document.getElementById("dash-total-sales");
  const txnCountEl     = document.getElementById("dash-transactions");
  const productsSoldEl = document.getElementById("dash-products-sold");
  const totalProdsEl   = document.getElementById("dash-total-products");
  const customersEl    = document.getElementById("dash-total-customers");
  const lowStockEl     = document.getElementById("dash-low-stock");
  const topProductEl   = document.getElementById("dash-most-purchased");

  if (todaySalesEl)   todaySalesEl.textContent   = formatCurrency(stats.todaySales);
  if (totalSalesEl)   totalSalesEl.textContent   = formatCurrency(stats.totalSales);
  if (txnCountEl)     txnCountEl.textContent     = stats.totalTransactions;
  if (productsSoldEl) productsSoldEl.textContent = stats.totalProductsSold;
  if (totalProdsEl)   totalProdsEl.textContent   = groceryItems ? groceryItems.length : 50;
  if (customersEl)    customersEl.textContent    = stats.totalTransactions;
  if (lowStockEl)     lowStockEl.textContent     = "0";
  if (topProductEl)   topProductEl.textContent   = stats.mostPurchasedProduct || "—";

  renderDashboardChart();
}

function getDashboardChartData(timeframe = "weekly") {
  const transactions = transactionManager ? transactionManager.all : [];
  const labels = [];
  const dataPoints = [];

  const now = new Date();

  if (timeframe === "daily") {
    // Past 7 days breakdown
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = formatDate(d);
      const dayLabel = d.toLocaleDateString("en-PH", { weekday: "short" });
      labels.push(dayLabel);

      const dayTotal = transactions
        .filter((t) => t.date === dateStr)
        .reduce((sum, t) => sum + t.total, 0);
      dataPoints.push(dayTotal);
    }
  } else if (timeframe === "monthly") {
    // Past 4 weeks breakdown
    for (let i = 3; i >= 0; i--) {
      const weekLabel = `Week ${4 - i}`;
      labels.push(weekLabel);
      const startDay = i * 7;
      const endDay = (i + 1) * 7;

      const weekTotal = transactions
        .filter((t) => {
          const diffDays = Math.floor((now - t.rawDate) / (1000 * 60 * 60 * 24));
          return diffDays >= startDay && diffDays < endDay;
        })
        .reduce((sum, t) => sum + t.total, 0);

      dataPoints.push(weekTotal);
    }
  } else {
    // Weekly (Default - Last 7 Days)
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = formatDate(d);
      const label = d.toLocaleDateString("en-PH", { month: "short", day: "numeric" });
      labels.push(label);

      const dayTotal = transactions
        .filter((t) => t.date === dateStr)
        .reduce((sum, t) => sum + t.total, 0);
      dataPoints.push(dayTotal);
    }
  }

  return { labels, dataPoints };
}

function renderDashboardChart() {
  const canvas = document.getElementById("dash-sales-canvas");
  if (!canvas) return;

  const filterEl = document.getElementById("dash-chart-filter");
  const timeframe = filterEl ? filterEl.value : "weekly";
  const { labels, dataPoints } = getDashboardChartData(timeframe);

  const isDark = document.documentElement.classList.contains("dark");
  const textColor = isDark ? "#94A3B8" : "#64748B";
  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  const primaryColor = "#6366F1";

  // If Chart.js library is loaded
  if (typeof Chart !== "undefined") {
    if (dashboardChartInstance) {
      dashboardChartInstance.destroy();
    }

    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, "rgba(99, 102, 241, 0.4)");
    gradient.addColorStop(1, "rgba(99, 102, 241, 0.0)");

    dashboardChartInstance = new Chart(ctx, {
      type: "line",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Sales Revenue (₱)",
            data: dataPoints,
            borderColor: primaryColor,
            borderWidth: 3,
            backgroundColor: gradient,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: primaryColor,
            pointBorderColor: "#ffffff",
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 7,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDark ? "#1E293B" : "#FFFFFF",
            titleColor: isDark ? "#F8FAFC" : "#0F172A",
            bodyColor: primaryColor,
            borderColor: isDark ? "#334155" : "#E2E8F0",
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              label: (ctx) => `Sales: ${formatCurrency(ctx.parsed.y)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: "Inter, sans-serif", size: 11 } },
          },
          y: {
            grid: { color: gridColor },
            ticks: {
              color: textColor,
              font: { family: "Inter, sans-serif", size: 11 },
              callback: (v) => `₱${v}`,
            },
            beginAtZero: true,
          },
        },
      },
    });
  } else {
    // Fallback Canvas Rendering
    renderFallbackCanvasChart(canvas, labels, dataPoints);
  }
}

function renderFallbackCanvasChart(canvas, labels, dataPoints) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0) return;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const padding = { top: 20, right: 20, bottom: 40, left: 60 };
  const graphW = w - padding.left - padding.right;
  const graphH = h - padding.top - padding.bottom;

  ctx.clearRect(0, 0, w, h);

  const maxVal = Math.max(100, ...dataPoints);
  const isDark = document.documentElement.classList.contains("dark");

  // Grid lines
  ctx.strokeStyle = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (graphH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(w - padding.right, y);
    ctx.stroke();

    const val = Math.round(maxVal - (maxVal / 4) * i);
    ctx.fillStyle = isDark ? "#94A3B8" : "#64748B";
    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`₱${val}`, padding.left - 8, y + 4);
  }

  // Draw Line & Points
  if (dataPoints.length > 0) {
    const stepX = graphW / Math.max(1, dataPoints.length - 1);
    ctx.beginPath();
    dataPoints.forEach((val, idx) => {
      const x = padding.left + idx * stepX;
      const y = padding.top + graphH - (val / maxVal) * graphH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#6366F1";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw Points & Labels
    dataPoints.forEach((val, idx) => {
      const x = padding.left + idx * stepX;
      const y = padding.top + graphH - (val / maxVal) * graphH;

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#6366F1";
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = isDark ? "#94A3B8" : "#64748B";
      ctx.font = "11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(labels[idx] || "", x, h - 12);
    });
  }
}

// ─── Reports ──────────────────────────────────────────────────────────────────

function initReports() {
  // Reports are rendered when navigating to the section
}

// ─── Mobile Cart & Bottom Sheet ────────────────────────────────────────────────

function initMobileCart() {
  const posRight = document.getElementById("pos-right");

  // Global event delegation for mobile checkout FAB and close button
  document.body.addEventListener("click", (e) => {
    const fab = e.target.closest("#mobile-checkout-fab");
    const closeBtn = e.target.closest("#mobile-cart-close-btn");
    const handleBar = e.target.closest(".sheet-handle-bar");
    const currentPosRight = document.getElementById("pos-right");

    if (fab && currentPosRight) {
      currentPosRight.classList.add("pos-right--open");
      document.body.classList.add("sheet-open");
    }

    if ((closeBtn || handleBar) && currentPosRight) {
      currentPosRight.classList.remove("pos-right--open");
      document.body.classList.remove("sheet-open");
    }
  });

  if (posRight) {
    posRight.addEventListener("click", (e) => {
      if (e.target === posRight) {
        posRight.classList.remove("pos-right--open");
        document.body.classList.remove("sheet-open");
      }
    });
  }
}

function updateMobileCartFAB(c) {
  const fab = document.getElementById("mobile-checkout-fab");
  const countEl = document.getElementById("fab-cart-count");
  const totalEl = document.getElementById("fab-cart-total");
  const posRight = document.getElementById("pos-right");

  if (!fab) return;

  if (c.isEmpty || c.count === 0) {
    fab.classList.add("hidden");
    if (posRight) {
      posRight.classList.remove("pos-right--open");
      document.body.classList.remove("sheet-open");
    }
  } else {
    fab.classList.remove("hidden");
    if (countEl) countEl.textContent = c.count;
    if (totalEl) totalEl.textContent = formatCurrency(c.total);
  }
}

// ─── Quantity Input Modal ─────────────────────────────────────────────────────

function initQuantityInputModal() {
  // Quick Add modal for cart quantity editing (future enhancement placeholder)
}

// ─── Quick-Add from Keyboard ──────────────────────────────────────────────────

document.addEventListener("keydown", (e) => {
  // ESC closes modal
  if (e.key === "Escape") {
    closeSuccessModal();
    document.getElementById("sidebar")?.classList.remove("sidebar--open");
  }
  // Ctrl+/ focuses search
  if ((e.ctrlKey || e.metaKey) && e.key === "/") {
    e.preventDefault();
    document.getElementById("catalog-search")?.focus();
  }
});
