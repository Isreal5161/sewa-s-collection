(function () {
  "use strict";
  const BAG_KEY = "sewas-shopping-bag";
  const WISH_KEY = "sewas-wishlist";
  let bag = read(BAG_KEY);
  let wishlist = read(WISH_KEY);
  function read(key) { try { return JSON.parse(localStorage.getItem(key)) || (key === BAG_KEY ? [] : []); } catch (_) { return []; } }
  function save() { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); }
  function add(product, size, colour, quantity) {
    const key = `${product.id}|${size || ""}|${colour || ""}`;
    const found = bag.find(item => item.key === key);
    const amount = Math.max(1, Number(quantity || 1));
    if (found) found.quantity += amount;
    else bag.push({ key, product, size: size || null, colour: colour || null, quantity: amount });
    save(); render();
  }
  function update(key, delta) {
    const item = bag.find(row => row.key === key);
    if (!item) return;
    item.quantity += delta;
    bag = bag.filter(row => row.quantity > 0);
    save(); render();
  }
  function remove(key) { bag = bag.filter(item => item.key !== key); save(); render(); }
  function toggleWishlist(product) {
    const exists = wishlist.some(item => item.id === product.id);
    wishlist = exists ? wishlist.filter(item => item.id !== product.id) : [...wishlist, product];
    save(); render();
  }
  function isWishlisted(product) { return Boolean(product && wishlist.some(item => item.id === product.id)); }
  function render() {
    const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById("bagCount").textContent = bagCount;
    document.getElementById("wishlistCount").textContent = wishlist.length;
    document.getElementById("bagDrawerCount").textContent = `${bagCount} ${bagCount === 1 ? "item" : "items"}`;
    const items = document.getElementById("bagItems");
    if (!bag.length) {
      items.innerHTML = '<div class="bag-empty">Your shopping bag is empty.</div>';
    } else {
      items.innerHTML = bag.map(item => `
        <article class="bag-item">
          <img src="${escapeHtml(item.product.main_image || "")}" alt="" width="64" height="64">
          <div>
            <div class="bag-item-name">${escapeHtml(item.product.name)}</div>
            <div class="bag-item-meta">${item.colour ? escapeHtml(item.colour) : ""}${item.colour && item.size ? " · " : ""}${item.size ? `Size ${escapeHtml(item.size)}` : ""}</div>
            <div class="bag-item-controls">
              <button type="button" data-bag-action="decrease" data-key="${escapeHtml(item.key)}" aria-label="Decrease quantity">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-bag-action="increase" data-key="${escapeHtml(item.key)}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <strong>${window.SewaWhatsapp.formatPrice(Number(item.product.price || 0) * item.quantity)}</strong>
        </article>`).join("");
    }
    const total = bag.reduce((sum, item) => sum + Number(item.product.price || 0) * item.quantity, 0);
    document.getElementById("bagTotal").textContent = window.SewaWhatsapp.formatPrice(total);
    document.getElementById("bagWhatsApp").disabled = bag.length === 0;
  }
  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[char]);
  }
  document.getElementById("bagItems").addEventListener("click", event => {
    const button = event.target.closest("[data-bag-action]");
    if (!button) return;
    if (button.dataset.bagAction === "increase") update(button.dataset.key, 1);
    if (button.dataset.bagAction === "decrease") update(button.dataset.key, -1);
  });
  document.getElementById("bagWhatsApp").addEventListener("click", () => {
    if (bag.length) window.SewaWhatsapp.openWhatsApp(window.SewaWhatsapp.bagMessage(bag));
  });
  window.SewaCart = { add, update, remove, toggleWishlist, isWishlisted, render, getBag: () => bag, getWishlist: () => wishlist };
})();
