// Fourthwall's browser-safe Storefront API. Never put Platform API credentials here.
// https://docs.fourthwall.com/storefront/overview
(() => {
  'use strict';
  const STOREFRONT_TOKEN = ''; // Kool Skool's public Storefront token (ptkn_…)
  const enabled = /^ptkn_[a-zA-Z0-9_-]+$/.test(STOREFRONT_TOKEN);
  const currency = 'USD';

  async function read(path, params = {}) {
    const url = new URL('https://storefront-api.fourthwall.com/v1/' + path);
    url.search = new URLSearchParams({ storefront_token: STOREFRONT_TOKEN, ...params });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url, {
        signal: controller.signal, credentials: 'omit', redirect: 'error', cache: 'no-store'
      });
      if (!response.ok) throw new Error('Store unavailable. Please try again.');
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  function imageUrl(product) {
    const image = product.images?.[0] || product.variants[0]?.images?.[0];
    const url = image?.url || image?.transformedUrl;
    return /^https:\/\//i.test(url) ? url : '';
  }

  // Regular merchandise only. Bundles require a choice for every offer in a set.
  async function catalog() {
    const products = [];
    const limits = new Map();
    for (let page = 0; ; page++) {
      const { results, paging } = await read('collections/all/products', { currency, page, size: 50 });
      if (!Array.isArray(results)) throw new Error('Could not load the store catalog.');
      for (const p of results) {
        if (!p?.id || !p.name || p.type === 'BUNDLE' || !Array.isArray(p.variants)) continue;
        if (['ARCHIVED', 'HIDDEN', 'DRAFT'].includes(p.access?.type)) continue;
        const variants = [];
        for (const v of p.variants) {
          const price = v?.unitPrice;
          if (!v?.id || !Number.isFinite(price?.value) || price.value < 0 || price.currency !== currency) continue;
          const stock = v.stock;
          const limit = stock?.type === 'LIMITED' ? stock.inStock : Infinity;
          const available = p.state?.type === 'AVAILABLE' && limit > 0 &&
            !['SOLD_OUT', 'OUT_OF_STOCK'].includes(stock?.type);
          variants.push({
            id: v.id, name: v.attributes?.description || v.name || 'Standard',
            amount: price.value, currency: price.currency, available
          });
          if (available) limits.set(v.id, limit);
        }
        if (variants.length) products.push({ id: p.id, name: p.name, image: imageUrl(p), variants });
      }
      if (!paging?.hasNextPage) return { products, limits };
      if (!results.length || page >= 99) throw new Error('Could not load the full store catalog.');
    }
  }

  async function products() {
    return enabled ? (await catalog()).products : [];
  }

  // Return a buy link only. The merchant's hosted checkout handles payment and order review.
  // https://docs.fourthwall.com/shop-apis/cart-checkout-endpoint
  async function checkout(items) {
    if (!enabled) throw new Error('The store is not connected yet.');
    if (!Array.isArray(items) || !items.length) throw new Error('Your bag is empty.');
    const quantities = new Map();
    for (const item of items) {
      const { id, quantity } = item || {};
      const total = (quantities.get(id) || 0) + quantity;
      if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(id) ||
          !Number.isSafeInteger(quantity) || quantity < 1 || !Number.isSafeInteger(total)) {
        throw new Error('Check the items and quantities in your bag.');
      }
      quantities.set(id, total);
    }

    // Refresh availability. Never trust a domain, price or variant from browser storage.
    const [shop, { limits }] = await Promise.all([read('shop'), catalog()]);
    const domain = shop.publicDomain || shop.domain;
    if (!/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(domain)) throw new Error('Invalid checkout domain.');
    const lines = [];
    for (const [id, quantity] of quantities) {
      if (!limits.has(id) || quantity > limits.get(id)) {
        throw new Error('An item or quantity is no longer available. Please review your bag.');
      }
      lines.push(id + ':' + quantity);
    }
    const url = new URL('https://' + domain + '/cart/checkout');
    url.searchParams.set('products', lines.join(','));
    url.searchParams.set('currency', currency);
    return url.href;
  }

  window.KoolShop = Object.freeze({ enabled, products, checkout });
})();
