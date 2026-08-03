
/**
 * Format a number as Philippine Peso currency.
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  return `₱${parseFloat(amount).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format a Date object to a readable date string.
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date) {
  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Format a Date object to a readable time string.
 * @param {Date} date
 * @returns {string}
 */
function formatTime(date) {
  return date.toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

/**
 * Generate a unique transaction ID.
 * @returns {string}
 */
function generateTransactionId() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BB-${datePart}-${rand}`;
}

/**
 * Debounce a function call.
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Clamp a number between min and max.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Create a ripple effect on button click.
 * @param {MouseEvent} e
 * @param {HTMLElement} button
 */
function createRipple(e, button) {
  const circle = document.createElement("span");
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;
  const rect = button.getBoundingClientRect();
  circle.style.cssText = `
    width: ${diameter}px; height: ${diameter}px;
    left: ${e.clientX - rect.left - radius}px;
    top: ${e.clientY - rect.top - radius}px;
  `;
  circle.classList.add("ripple");
  const existing = button.querySelector(".ripple");
  if (existing) existing.remove();
  button.appendChild(circle);
}

/**
 * Show a toast notification.
 * @param {string} message
 * @param {'success'|'error'|'info'|'warning'} type
 * @param {number} duration
 */
function showToast(message, type = "success", duration = 3000) {
  try {
    const container = document.getElementById("toast-container");
    if (!container) {
      console.warn("showToast: Toast container element with ID 'toast-container' not found. Toast not displayed.");
      return;
    }

    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;

    const icons = {
      success: "✓",
      error: "✕",
      info: "ℹ",
      warning: "⚠",
    };

    // Ensure message is treated as a string and escaped for safety
    const safeMessage = String(message);
    toast.innerHTML = `
      <span class="toast__icon">${icons[type] || icons.info}</span>
      <span class="toast__message">${escapeHtml(safeMessage)}</span>
    `;

    container.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => toast.classList.add("toast--visible"));

    setTimeout(() => {
      toast.classList.remove("toast--visible");
      toast.addEventListener("transitionend", () => toast.remove(), { once: true });
    }, duration);
  } catch (error) {
    console.error("An error occurred in showToast:", error);
    // Optionally, you could display a fallback message or alert here
    // alert("An internal error occurred while trying to show a notification.");
  }
}

/**
 * Sanitize a string for safe HTML insertion.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

/**
 * Animate a numeric counter from start to end.
 * @param {HTMLElement} el
 * @param {number} start
 * @param {number} end
 * @param {number} duration
 * @param {Function} formatter
 */
function animateCounter(el, start, end, duration = 800, formatter = (v) => v) {
  const startTime = performance.now();
  const diff = end - start;

  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = start + diff * eased;
    el.textContent = formatter(current);
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}
