(function () {
  "use strict";
  let activeProduct = null;
  let selectedSize = null;
  let selectedColour = null;
  let revealVersion = 0;
  let initialRevealed = false;
  let quantity = 1;
  const stateElement = document.getElementById("showroomState");
  const currentImage = document.getElementById("mainCurrent");
  const incomingImage = document.getElementById("mainIncoming");
  const shimmer = document.querySelector(".shimmer-grid");
  const scan = document.querySelector(".sunlight-scan");

  function formatPrice(value) { return window.SewaWhatsapp.formatPrice(value); }
  function setSelectedCopy(product) {
    document.getElementById("selectedName").textContent = product.name;
    document.getElementById("selectedPrice").textContent = formatPrice(product.price);
    document.getElementById("selectedThumb").src = product.main_image || "";
    document.getElementById("selectedThumb").alt = product.name;
  }
  function renderSelectors(product) {
    const sizes = Array.isArray(product.sizes) ? product.sizes : [];
    const colours = Array.isArray(product.colours) ? product.colours : [];
    const sizeGroup = document.getElementById("sizeGroup");
    const colourGroup = document.getElementById("colourGroup");
    sizeGroup.hidden = sizes.length === 0;
    document.getElementById("sizeOptions").innerHTML = sizes.map((size, index) => `<button class="size-chip${index === 0 ? " active" : ""}" type="button" data-size="${escapeHtml(String(size))}" aria-pressed="${index === 0}">${escapeHtml(String(size))}</button>`).join("");
    selectedSize = sizes.length ? String(sizes[0]) : null;
    document.getElementById("sizeLabel").textContent = selectedSize ? `Size · ${selectedSize}` : "Size";
    colourGroup.hidden = colours.length === 0;
    document.getElementById("colourOptions").innerHTML = colours.map((colour, index) => {
      const name = typeof colour === "string" ? colour : colour.name;
      const hex = typeof colour === "string" ? "#d9ae35" : (colour.hex || "#d9ae35");
      return `<button class="colour-chip${index === 0 ? " active" : ""}" type="button" data-colour="${escapeHtml(name)}" style="--chip:${escapeHtml(hex)}" aria-label="${escapeHtml(name)}" title="${escapeHtml(name)}" aria-pressed="${index === 0}"></button>`;
    }).join("");
    selectedColour = colours.length ? (typeof colours[0] === "string" ? colours[0] : colours[0].name) : null;
    document.getElementById("colourLabel").textContent = selectedColour ? `Shade · ${selectedColour}` : "Shade";
    renderProductDetails(product);
  }
  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[char]);
  }
  function renderProductDetails(product) {
    if (!product) return;
    document.getElementById("detailsName").textContent = product.name;
    document.getElementById("detailsDescription").textContent = product.description || "";
    const rows = [];
    if (selectedColour) rows.push(["Selected colour", selectedColour]);
    if (selectedSize) rows.push(["Selected size", selectedSize]);
    if (product.material) rows.push(["Material", product.material]);
    if (product.specifications && Object.keys(product.specifications).length) {
      Object.entries(product.specifications).forEach(([key, value]) => rows.push([key, value]));
    }
    document.getElementById("detailsList").innerHTML = rows.map(([key, value]) =>
      `<dt>${escapeHtml(key)}</dt><dd>${escapeHtml(String(value))}</dd>`
    ).join("");
  }
  function revealProduct(product, initial) {
    const version = ++revealVersion;
    [currentImage, incomingImage, shimmer, scan].forEach(element => {
      element.getAnimations().forEach(animation => animation.cancel());
    });
    incomingImage.onload = null;
    incomingImage.style.opacity = "";
    incomingImage.style.clipPath = "";
    if (!product || !product.main_image) {
      currentImage.removeAttribute("src"); incomingImage.removeAttribute("src");
      return;
    }
    if (!initialRevealed || initial) {
      currentImage.src = product.main_image; currentImage.alt = product.name;
      incomingImage.src = product.main_image; incomingImage.alt = product.name;
      incomingImage.style.opacity = "1"; incomingImage.style.clipPath = "none";
      initialRevealed = true;
      return;
    }
    incomingImage.src = product.main_image;
    incomingImage.alt = product.name;
    incomingImage.onload = () => animateReveal(product, version);
    if (incomingImage.complete && incomingImage.naturalWidth) animateReveal(product, version);
  }
  function animateReveal(product, version) {
    incomingImage.onload = null;
    if (version !== revealVersion) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      currentImage.src = product.main_image; currentImage.alt = product.name;
      incomingImage.style.opacity = "0"; return;
    }
    const ease = "cubic-bezier(.65,0,.35,1)";
    incomingImage.getAnimations().forEach(animation => animation.cancel());
    const incoming = incomingImage.animate([
      { clipPath:"inset(0 0 100% 0)", opacity:1, transform:"scale(1.012)" },
      { clipPath:"inset(0 0 0% 0)", opacity:1, transform:"scale(1)", offset:1 }
    ], { duration:950, easing:ease, fill:"both" });
    currentImage.animate([
      { clipPath:"inset(0% 0 0 0)", opacity:1 },
      { clipPath:"inset(100% 0 0 0)", opacity:.2, offset:1 }
    ], { duration:950, easing:ease, fill:"both" });
    shimmer.animate([
      { opacity:0, transform:"translateY(-12%)" },
      { opacity:.72, transform:"translateY(0)", offset:.5 },
      { opacity:0, transform:"translateY(12%)" }
    ], { duration:1092, easing:ease, fill:"both" });
    scan.animate([
      { top:"0%", transform:"scaleX(.2)", opacity:0 },
      { top:"6%", transform:"scaleX(1)", opacity:1, offset:.08 },
      { top:"94%", transform:"scaleX(1)", opacity:1, offset:.92 },
      { top:"100%", transform:"scaleX(.2)", opacity:0 }
    ], { duration:950, easing:ease, fill:"both" });
    incoming.finished.then(() => {
      if (version !== revealVersion) return;
      currentImage.src = product.main_image;
      currentImage.alt = product.name;
      currentImage.getAnimations().forEach(animation => animation.cancel());
      incoming.cancel(); shimmer.getAnimations().forEach(animation => animation.cancel()); scan.getAnimations().forEach(animation => animation.cancel());
      incomingImage.style.opacity = "0"; incomingImage.style.clipPath = "inset(0 0 100% 0)";
    }).catch(() => {});
  }
  function selectProduct(product, initial) {
    if (!product) {
      activeProduct = null;
      selectedSize = null;
      selectedColour = null;
      document.getElementById("whatsappOrder").disabled = true;
      document.getElementById("addToBag").disabled = true;
      document.getElementById("wishlistButton").disabled = true;
      document.getElementById("sizeGroup").hidden = true;
      document.getElementById("colourGroup").hidden = true;
      document.getElementById("sizeLabel").textContent = "Size";
      document.getElementById("colourLabel").textContent = "Shade";
      document.getElementById("selectedName").textContent = "No matching products";
      document.getElementById("selectedPrice").textContent = "";
      document.getElementById("selectedThumb").removeAttribute("src");
      currentImage.removeAttribute("src");
      incomingImage.removeAttribute("src");
      document.getElementById("detailsName").textContent = "";
      document.getElementById("detailsDescription").textContent = "";
      document.getElementById("detailsList").innerHTML = "";
      return;
    }
    const changed = !activeProduct || activeProduct.id !== product.id;
    activeProduct = product;
    setSelectedCopy(product);
    renderSelectors(product);
    const selectedColourValue = (product.colours || []).find(value =>
      (typeof value === "string" ? value : value.name) === selectedColour
    );
    const variantImage = selectedColourValue && typeof selectedColourValue === "object" ? selectedColourValue.image : "";
    const displayProduct = variantImage ? { ...product, main_image:variantImage } : product;
    if (variantImage) document.getElementById("selectedThumb").src = variantImage;
    const darkFallback = selectedColour === "Black" && (!variantImage || variantImage === product.main_image);
    document.getElementById("mainCurrent").classList.toggle("variant-black", darkFallback);
    document.getElementById("mainIncoming").classList.toggle("variant-black", darkFallback);
    window.SewaCarousel.setVariantImage(product.id, displayProduct.main_image || "", darkFallback);
    revealProduct(displayProduct, initial || changed === false);
    document.getElementById("whatsappOrder").disabled = false;
    document.getElementById("addToBag").disabled = false;
    document.getElementById("wishlistButton").disabled = false;
    document.getElementById("wishlistButton").classList.toggle("active", window.SewaCart.isWishlisted(product));
    updateAvailableSizes();
    renderProductDetails(product);
  }
  function showState(mode, title, text) {
    stateElement.hidden = false;
    stateElement.querySelector("strong").textContent = title;
    stateElement.querySelector("p").textContent = text;
    stateElement.querySelector(".state-mark").hidden = mode !== "loading";
  }
  async function loadCollection(category) {
    const filtered = window.SewaProducts.filter(category || "All Products");
    if (!filtered.length) {
      window.SewaCarousel.setItems([]);
      showState("empty", "This collection is empty", "No products match the selected category.");
      document.getElementById("selectedName").textContent = "No products";
      document.getElementById("selectedPrice").textContent = "₦0";
      document.getElementById("selectedThumb").removeAttribute("src");
    } else {
      window.SewaCarousel.setItems(filtered);
      stateElement.hidden = true;
    }
  }
  document.getElementById("sizeOptions").addEventListener("click", event => {
    const button = event.target.closest("[data-size]");
    if (!button || button.disabled) return;
    document.querySelectorAll("[data-size]").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    document.querySelectorAll("[data-size]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    selectedSize = button.dataset.size;
    document.getElementById("sizeLabel").textContent = `Size · ${selectedSize}`;
    renderProductDetails(activeProduct);
  });
  document.getElementById("colourOptions").addEventListener("click", event => {
    const button = event.target.closest("[data-colour]");
    if (!button) return;
    document.querySelectorAll("[data-colour]").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    selectedColour = button.dataset.colour;
    document.querySelectorAll("[data-colour]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    document.getElementById("colourLabel").textContent = `Shade · ${selectedColour}`;
    renderProductDetails(activeProduct);
    if (activeProduct) {
      const colours = Array.isArray(activeProduct.colours) ? activeProduct.colours : [];
      const selected = colours.find(colour => (typeof colour === "string" ? colour : colour.name) === selectedColour);
      const variantImage = selected && typeof selected === "object" ? selected.image : null;
      if (variantImage) {
        revealProduct({ ...activeProduct, main_image:variantImage }, false);
        document.getElementById("selectedThumb").src = variantImage;
        const darkFallback = selectedColour === "Black" && variantImage === activeProduct.main_image;
        document.getElementById("mainCurrent").classList.toggle("variant-black", darkFallback);
        document.getElementById("mainIncoming").classList.toggle("variant-black", darkFallback);
        window.SewaCarousel.setVariantImage(activeProduct.id, variantImage, darkFallback);
        updateAvailableSizes();
        renderProductDetails(activeProduct);
      } else {
        document.getElementById("selectedThumb").src = activeProduct.main_image || "";
        const darkFallback = selectedColour === "Black";
        document.getElementById("mainCurrent").classList.toggle("variant-black", darkFallback);
        document.getElementById("mainIncoming").classList.toggle("variant-black", darkFallback);
        window.SewaCarousel.setVariantImage(activeProduct.id, activeProduct.main_image || "", darkFallback);
      }
    }
  });
  document.getElementById("whatsappOrder").addEventListener("click", () => {
    if (!activeProduct) return;
    if (activeProduct.sizes && activeProduct.sizes.length && !selectedSize) {
      window.alert("Please select an available size first.");
      return;
    }
    window.SewaWhatsapp.openWhatsApp(window.SewaWhatsapp.singleMessage(activeProduct, selectedSize, selectedColour, quantity));
  });
  document.getElementById("quantityDown").addEventListener("click", () => {
    quantity = Math.max(1, quantity - 1);
    document.getElementById("quantityValue").textContent = quantity;
  });
  document.getElementById("quantityUp").addEventListener("click", () => {
    quantity = Math.min(99, quantity + 1);
    document.getElementById("quantityValue").textContent = quantity;
  });
  document.getElementById("addToBag").addEventListener("click", () => {
    if (!activeProduct) return;
    if (activeProduct.sizes && activeProduct.sizes.length && !selectedSize) {
      window.alert("Please select an available size first.");
      return;
    }
    const colour = (activeProduct.colours || []).find(value => (typeof value === "string" ? value : value.name) === selectedColour);
    const selectedImage = colour && typeof colour === "object" && colour.image ? colour.image : activeProduct.main_image;
    window.SewaCart.add({ ...activeProduct, main_image:selectedImage }, selectedSize, selectedColour, quantity);
  });
  document.getElementById("bagButton").addEventListener("click", () => {
    const drawer = document.getElementById("bagDrawer");
    drawer.classList.toggle("open"); drawer.setAttribute("aria-hidden", String(!drawer.classList.contains("open")));
  });
  document.getElementById("closeBag").addEventListener("click", () => {
    document.getElementById("bagDrawer").classList.remove("open");
  });
  document.getElementById("wishlistButton").addEventListener("click", () => {
    if (!activeProduct) return;
    window.SewaCart.toggleWishlist(activeProduct);
  });
  document.getElementById("detailsButton").addEventListener("click", () => {
    const panel = document.getElementById("detailsPanel");
    panel.classList.toggle("open"); panel.setAttribute("aria-hidden", String(!panel.classList.contains("open")));
  });
  document.getElementById("closeDetails").addEventListener("click", () => document.getElementById("detailsPanel").classList.remove("open"));
  document.getElementById("lightingButton").addEventListener("click", () => {
    document.body.classList.toggle("soft-morning");
  });
  document.getElementById("selectedThumbButton").addEventListener("click", () => {
    const panel = document.getElementById("detailsPanel");
    panel.classList.toggle("open"); panel.setAttribute("aria-hidden", String(!panel.classList.contains("open")));
  });
  document.getElementById("categoryDock").addEventListener("click", event => {
    const button = event.target.closest(".category");
    if (!button) return;
    document.querySelectorAll(".category").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const pill = document.getElementById("categoryPill");
    pill.style.width = `${button.offsetWidth}px`;
    pill.style.left = `${button.offsetLeft}px`;
    applyAdvancedFilters();
  });
  window.addEventListener("resize", () => {
    const active = document.querySelector(".category.active");
    if (active) {
      document.getElementById("categoryPill").style.width = `${active.offsetWidth}px`;
      document.getElementById("categoryPill").style.left = `${active.offsetLeft}px`;
    }
  });
  window.addEventListener("sewas:selection", event => {
    const product = event.detail.product;
    selectProduct(product, Boolean(event.detail.initial));
    if (!product) return;
    renderProductDetails(product);
  });
  const cursor = document.getElementById("customCursor");
  const cursorLabel = document.getElementById("cursorLabel");
  let cursorX = -100, cursorY = -100, cursorTX = -100, cursorTY = -100;
  if (window.matchMedia("(pointer:fine)").matches) {
    window.addEventListener("pointermove", event => {
      cursorTX = event.clientX; cursorTY = event.clientY;
      const hover = event.target.closest("button, a");
      const card = event.target.closest(".product-card");
      cursor.classList.toggle("btn-mode", Boolean(hover));
      cursor.classList.toggle("label-mode", Boolean(card) || !hover);
      cursorLabel.textContent = hover ? "BTN" : card ? "VIEW" : "SWIPE";
    });
    window.addEventListener("pointerdown", () => cursor.classList.add("down"));
    window.addEventListener("pointerup", () => cursor.classList.remove("down"));
  }
  function animateCursor() {
    cursorX += (cursorTX - cursorX) * .22; cursorY += (cursorTY - cursorY) * .22;
    cursor.style.transform = `translate(${cursorX - 29}px, ${cursorY - 29}px)`;
    requestAnimationFrame(animateCursor);
  }
  function updateAvailableSizes() {
    if (!activeProduct || !Array.isArray(activeProduct.sizes)) return;
    const variants = Array.isArray(activeProduct.variants) ? activeProduct.variants : [];
    const sizeButtons = Array.from(document.querySelectorAll("[data-size]"));
    sizeButtons.forEach(button => {
      const matching = variants.filter(v => String(v.colour || "") === String(selectedColour));
      const variant = matching.find(v => String(v.size) === String(button.dataset.size));
      const unavailable = variants.length > 0 && (!variant || !variant.available);
      button.disabled = unavailable;
      button.title = unavailable ? "Unavailable size" : "";
    });
    const selectedButton = sizeButtons.find(button => button.dataset.size === selectedSize && !button.disabled);
    if (!selectedButton) {
      const firstAvailable = sizeButtons.find(button => !button.disabled);
      selectedSize = firstAvailable ? firstAvailable.dataset.size : null;
    }
    sizeButtons.forEach(button => {
      const selected = button.dataset.size === selectedSize && !button.disabled;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    document.getElementById("sizeLabel").textContent = selectedSize ? `Size · ${selectedSize}` : "Choose size";
  }
  function getFilteredProducts() {
    const activeCategory = document.querySelector(".category.active");
    let filtered = window.SewaProducts.filter(activeCategory ? activeCategory.dataset.category : "All Products");
    const category = document.getElementById("filterCategory").value;
    const gender = document.getElementById("filterGender").value;
    const type = document.getElementById("filterType").value;
    const colour = document.getElementById("filterColour").value;
    const size = document.getElementById("filterSize").value;
    const maxPrice = Number(document.getElementById("filterPrice").value);
    if (category) filtered = filtered.filter(p => p.category === category);
    if (gender) filtered = filtered.filter(p => p.gender === gender || p.gender === "Unisex");
    if (type) filtered = filtered.filter(p => p.product_type === type);
    if (colour) filtered = filtered.filter(p => (p.colours || []).some(c => (typeof c === "string" ? c : c.name) === colour));
    if (size) filtered = filtered.filter(p => (p.sizes || []).map(String).includes(size));
    filtered = filtered.filter(p => Number(p.price || 0) <= maxPrice);
    if (document.getElementById("filterAvailable").checked) filtered = filtered.filter(p => p.is_available);
    if (document.getElementById("filterFeatured").checked) filtered = filtered.filter(p => p.is_featured);
    if (document.getElementById("filterNew").checked) filtered = filtered.filter(p => p.is_new_arrival);
    return filtered;
  }
  function applyAdvancedFilters() {
    const filtered = getFilteredProducts();
    document.getElementById("matchingCount").textContent = filtered.length;
    document.getElementById("priceOutput").textContent = `Up to ${window.SewaWhatsapp.formatPrice(document.getElementById("filterPrice").value)}`;
    window.SewaCarousel.setItems(filtered);
    if (!filtered.length) showState("empty", "No matching products", "Try clearing a filter or changing the selected range.");
    else stateElement.hidden = true;
  }
  document.getElementById("filterToggle").addEventListener("click", () => {
    const panel = document.getElementById("filterPanel");
    const open = panel.classList.toggle("open");
    panel.setAttribute("aria-hidden", String(!open));
    document.getElementById("filterToggle").setAttribute("aria-expanded", String(open));
  });
  document.getElementById("closeFilters").addEventListener("click", () => {
    document.getElementById("filterPanel").classList.remove("open");
  });
  ["filterCategory","filterGender","filterType","filterColour","filterSize","filterPrice","filterAvailable","filterFeatured","filterNew"].forEach(id => {
    document.getElementById(id).addEventListener(id === "filterPrice" ? "input" : "change", applyAdvancedFilters);
  });
  document.getElementById("clearFilters").addEventListener("click", () => {
    ["filterCategory","filterGender","filterType","filterColour","filterSize"].forEach(id => document.getElementById(id).value = "");
    document.getElementById("filterPrice").value = 150000;
    document.getElementById("filterAvailable").checked = false;
    document.getElementById("filterFeatured").checked = false;
    document.getElementById("filterNew").checked = false;
    applyAdvancedFilters();
  });
  requestAnimationFrame(animateCursor);
  async function initialize() {
    window.SewaCart.render();
    const active = document.querySelector(".category.active");
    const pill = document.getElementById("categoryPill");
    pill.style.width = `${active.offsetWidth}px`; pill.style.left = `${active.offsetLeft}px`;
    try {
      await window.SewaProducts.load();
      await loadCollection("All Products");
      document.getElementById("matchingCount").textContent = window.SewaProducts.getAll().length;
      if (window.SewaProducts.getSource() === "demo") {
        document.getElementById("demoIndicator").hidden = false;
      }
    } catch (error) {
      showState("error", "Catalogue unavailable", "The demo catalogue could not be loaded.");
    }
  }
  initialize();
})();
