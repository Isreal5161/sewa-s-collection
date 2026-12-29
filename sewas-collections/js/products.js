(function () {
  "use strict";
  let products = [];
  let source = "demo";
  const DEMO_KEY = "sewas-demo-products";
  function normalizeArray(value) {
    if (Array.isArray(value)) return value;
    if (typeof value === "string") {
      try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch (_) { return value ? value.split(",").map(v => v.trim()).filter(Boolean) : []; }
    }
    return [];
  }
  function normalizeProduct(row) {
    return {
      ...row,
      sizes: normalizeArray(row.sizes),
      colours: normalizeArray(row.colours).map(value => typeof value === "string" ? { name:value, hex:"#d9ae35" } : value),
      specifications: row.specifications && typeof row.specifications === "object" ? row.specifications : {},
      gallery_images: normalizeArray(row.gallery_images)
    };
  }
  async function load() {
    if (window.SewaApi.configured()) {
      try {
        const rows = await window.SewaApi.getPublicProducts();
        products = (rows || []).map(normalizeProduct);
        if (products.length) {
          source = "supabase";
          sessionStorage.setItem("sewas-product-source", "supabase");
          return products;
        }
      } catch (_) {
        // Supabase is unavailable; fall through to the immediate demo catalogue.
      }
    }
    let demoProducts = null;
    try {
      const saved = JSON.parse(localStorage.getItem(DEMO_KEY));
      if (Array.isArray(saved)) demoProducts = saved;
    } catch (_) {}
    if (!demoProducts) demoProducts = window.SewaDemoProducts.getAll();
    products = demoProducts.map(normalizeProduct);
    source = "demo";
    sessionStorage.setItem("sewas-product-source", "demo");
    return products;
  }
  function filter(category) {
    if (category === "All Products") return products;
    if (category === "New Arrivals") return products.filter(product => product.is_new_arrival);
    return products.filter(product => product.category === category);
  }
  window.SewaProducts = { load, filter, getAll: () => products, getSource: () => source };
})();
