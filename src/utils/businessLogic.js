// ============================================================
//  ShopAI — Vanilla JS Business Logic
//  No external libraries — pure JS utilities
// ============================================================

/**
 * Parse a CSV string into an array of row objects.
 * @param {string} csvText - raw CSV content
 * @returns {{ headers: string[], rows: object[] }}
 */
export function parseCSV(csvText) {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()
    .split('\n');
  if (lines.length < 2) return { headers: [], rows: [] };

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const rows = lines.slice(1).map((line, idx) => {
    const values = splitCSVLine(line);
    const obj = { _rowIndex: idx + 2 };
    headers.forEach((h, i) => {
      obj[h] = (values[i] || '').trim().replace(/^"|"$/g, '');
    });
    return obj;
  });

  return { headers, rows };
}

function splitCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

/**
 * Map raw CSV/XLSX row → product object + validate.
 * Expected columns: product_name, price, category, description, image_url, stock
 */
export function normalizeAndValidateRow(raw, id) {
  const pick = (...keys) => {
    for (const key of keys) {
      if (raw[key] !== undefined && raw[key] !== null && raw[key] !== '') {
        return raw[key];
      }
    }
    return '';
  };

  const product = {
    id,
    name:        pick('product_name', 'name', 'Name'),
    price:       pick('price', 'Price'),
    category:    pick('category', 'Category'),
    description: pick('description', 'Description'),
    imageUrl:    pick('image_url', 'imageUrl', 'Image URL'),
    stock:       pick('stock', 'Stock'),
    _valid: true,
    _errors: [],
    status: 'active',
  };

  // --- Validation rules ---
  if (!product.name || product.name.length < 2) {
    product._errors.push('Product name is required (min 2 chars)');
  }

  const priceNum = parseFloat(product.price);
  if (isNaN(priceNum) || priceNum < 0) {
    product._errors.push('Price must be a valid positive number');
  } else {
    product.price = priceNum;
  }

  if (!product.category) {
    product._errors.push('Category is required');
  }

  const stockNum = parseInt(product.stock, 10);
  if (isNaN(stockNum) || stockNum < 0) {
    product._errors.push('Stock must be a non-negative integer');
  } else {
    product.stock = stockNum;
  }

  // Derive status
  if (product._errors.length > 0) {
    product._valid = false;
    product.status = 'error';
  } else if (product.stock === 0) {
    product.status = 'out_of_stock';
  } else if (product.stock <= 5) {
    product.status = 'low_stock';
  }

  return product;
}

/**
 * Validate an array of products and return a summary.
 */
export function validateProducts(products) {
  const valid   = products.filter(p => p._valid);
  const errors  = products.filter(p => p.status === 'error');
  const lowStock= products.filter(p => p.status === 'low_stock');
  const outOfStock = products.filter(p => p.status === 'out_of_stock');

  return { valid, errors, lowStock, outOfStock, total: products.length };
}

/**
 * Simulate file read and return mock parsed data.
 * In production this would use FileReader + SheetJS/papa-parse.
 */
export function simulateFileRead(file, mockRows) {
  return new Promise((resolve) => {
    const delay = 800 + Math.random() * 600;
    setTimeout(() => {
      resolve({
        filename: file.name,
        size: file.size,
        rows: mockRows,
      });
    }, delay);
  });
}

/**
 * Generate embed snippet for the widget.
 */
export function generateEmbedCode(config) {
  return `<!-- ShopAI Widget — ${config.storeId} -->
<script>
  (function(w, d, s, o, f, js, fjs) {
    w['ShopAI'] = o;
    w[o] = w[o] || function() { (w[o].q = w[o].q || []).push(arguments); };
    js = d.createElement(s); fjs = d.getElementsByTagName(s)[0];
    js.id = 'shopai-sdk'; js.src = f; js.async = 1;
    fjs.parentNode.insertBefore(js, fjs);
  }(window, document, 'script', 'shopai', 'https://cdn.shopai.io/v2/widget.js'));

  shopai('init', {
    apiKey:       '${config.apiKey}',
    position:     '${config.position}',
    theme:        '${config.theme}',
    accentColor:  '${config.accentColor}',
    welcomeMsg:   '${config.welcomeMsg.replace(/'/g, "\\'")}',
    language:     '${config.language}',
    enabled:       ${config.enabled},
  });
<\/script>`;
}

/**
 * Format currency.
 */
export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format large numbers with commas.
 */
export function formatNumber(n) {
  return new Intl.NumberFormat('en-US').format(n);
}

/**
 * Debounce a function.
 */
export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Copy text to clipboard (with fallback).
 */
export async function copyToClipboard(text) {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  // fallback
  const el = document.createElement('textarea');
  el.value = text;
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  document.body.removeChild(el);
  return true;
}

/**
 * Get status badge config from product status string.
 */
export function getStatusBadge(status) {
  const map = {
    active:      { label: 'Active',      cls: 'badge-green' },
    low_stock:   { label: 'Low stock',   cls: 'badge-amber' },
    out_of_stock:{ label: 'Out of stock',cls: 'badge-red' },
    error:       { label: 'Error',       cls: 'badge-red' },
  };
  return map[status] || { label: status, cls: 'badge-gray' };
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Simulate an API call (returns a promise that resolves after delay).
 */
export function mockApiCall(data, delayMs = 1200) {
  return new Promise((resolve) => setTimeout(() => resolve({ ok: true, data }), delayMs));
}

/**
 * Convert a Unix timestamp (ms) to a human-readable relative string.
 */
export function timeAgo(ts) {
  const secs = Math.floor((Date.now() - ts) / 1000);
  if (secs < 60)   return 'Just now';
  if (secs < 3600) return `${Math.floor(secs / 60)} min ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)} hr ago`;
  return `${Math.floor(secs / 86400)} days ago`;
}

/**
 * Build a product summary string for the AI assistant system prompt.
 */
export function buildProductContext(products) {
  const validProducts = products.filter(p => p._valid !== false && p.status !== 'error');
  if (!validProducts.length) return 'No products are currently available.';

  return validProducts
    .map(p => {
      const price = typeof p.price === 'number' ? formatCurrency(p.price) : p.price;
      const stockInfo = p.stock === 0 ? 'out of stock' : p.stock <= 5 ? `only ${p.stock} left` : `${p.stock} in stock`;
      return `• ${p.name} | ${price} | ${p.category} | ${p.description || 'No description'} | ${stockInfo}`;
    })
    .join('\n');
}
