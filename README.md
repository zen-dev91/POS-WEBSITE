# 🛒 Bayan Basket POS System

> **"Everyday Essentials, Proudly Filipino."**

A professional, responsive Point-of-Sale (POS) system for Sari-Sari stores, built with pure **HTML5, CSS3, and Vanilla JavaScript (ES6)**. No frameworks. No backend. No database.

---

## 🚀 Getting Started

1. Open `index.html` in any modern browser.
2. No installation, no server, no build step required.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🛍 **Product Catalog** | 50 Filipino products across 7 categories with search, filter & sort |
| 🛒 **Shopping Cart** | Add, remove, adjust quantities in real-time |
| 💳 **Checkout** | Payment input, auto-change calculation, 10% discount on orders > ₱1,000 |
| 🧾 **Receipt** | Printable HTML receipt with print & download buttons |
| 📋 **Transaction History** | Searchable, sortable, paginated history table |
| 📊 **Reports** | Sales analytics + Canvas API bar chart (no libraries) |
| 🌙 **Dark Mode** | Toggle with localStorage persistence |
| 📱 **Fully Responsive** | Desktop, tablet, and mobile support |

---

## 📂 Project Structure

```
Website/
├── index.html              # Main application shell
├── css/
│   ├── style.css           # Core design system & components
│   └── responsive.css      # Responsive breakpoints
├── js/
│   ├── data.js             # Product dataset (single source of truth)
│   ├── utils.js            # Utility functions (currency, dates, toast, etc.)
│   ├── cart.js             # Cart class (add/remove/update items)
│   ├── transaction.js      # Transaction recording & analytics
│   ├── receipt.js          # HTML receipt generator
│   ├── report.js           # Reports dashboard & Canvas bar chart
│   └── app.js              # Main application controller
└── assets/
    └── products/           # Product images (JPG, emoji fallback if missing)
```

---

## 🏷 Product Categories

- 🍬 Snacks & Sweets
- 🥤 Beverages
- 🧂 Pantry Staples
- 🐟 Meat & Seafood
- 🥭 Fresh Produce
- 🍞 Bakery
- 🥚 Dairy & Eggs

---

## 💡 Discount Rule

> Orders with a **subtotal above ₱1,000** automatically receive a **10% discount**.

---

## ⌨ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + /` | Focus product search |
| `Esc` | Close modal / sidebar |

---

## 🎨 Design System

| Token | Value |
|---|---|
| Primary | `#16A34A` (Green) |
| Secondary | `#F59E0B` (Amber) |
| Accent | `#0EA5E9` (Blue) |
| Background | `#F8FAFC` |
| Border Radius | `18px` |

---

## 🌐 Browser Support

Works in all modern browsers: Chrome, Firefox, Edge, Safari.

---

*Built with ❤️ for Filipino small businesses.*
