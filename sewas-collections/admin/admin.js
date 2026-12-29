(function () {
  "use strict";
  const DEMO_KEY = "sewas-demo-products";
  const SESSION_KEY = "sewas-admin-session";
  const DEMO_EMAIL = "admin@sewascollections.demo";
  const DEMO_PASSWORD = "SewaDemo2026!";
  const isLoginPage = Boolean(document.getElementById("loginForm"));
  const demoMode = !window.SewaApi.configured();
  const colorHex = {
    Black:"#171717", Brown:"#765035", Burgundy:"#722f37", Cream:"#eadcc7",
    Beige:"#c8b28b", White:"#f4f1e8", Tan:"#b68a65", Gold:"#d9ae35"
  };
  const categories = ["Bags","Purses","Shoes","Accessories"];

  function getSession() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (_) { return null; } }
  function saveSession(session) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(session)); }
  function clearSession() { sessionStorage.removeItem(SESSION_KEY); }
  function escapeHtml(value) { return String(value || "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[char]); }
  function slugify(value) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
  function formatPrice(value) {
    return new Intl.NumberFormat("en-NG", { style:"currency", currency:"NGN", maximumFractionDigits:0 })
      .format(Number(value || 0)).replace("NGN", "₦");
  }
  function readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
      reader.readAsDataURL(file);
    });
  }

  if (isLoginPage) {
    if (demoMode) document.getElementById("demoBadge").hidden = false;
    document.getElementById("loginForm").addEventListener("submit", async event => {
      event.preventDefault();
      const button = document.getElementById("loginButton");
      const error = document.getElementById("loginError");
      error.textContent = "";
      button.disabled = true;
      button.textContent = "Signing in...";
      try {
        if (demoMode) {
          const email = document.getElementById("email").value.trim();
          const password = document.getElementById("password").value;
          if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) throw new Error("Incorrect demo administrator credentials.");
          saveSession({ demo:true, email });
          window.location.href = "./index.html";
          return;
        }
        const session = await window.SewaApi.signIn(document.getElementById("email").value.trim(), document.getElementById("password").value);
        const user = await window.SewaApi.getSession(session.access_token);
        if (!user) throw new Error("Login failed.");
        const admins = await window.SewaApi.adminRequest(`/rest/v1/admin_users?select=user_id&user_id=eq.${encodeURIComponent(user.id)}&limit=1`, session.access_token);
        if (!Array.isArray(admins) || !admins.length) throw new Error("This account is not authorized as an administrator.");
        saveSession(session);
        window.location.href = "./index.html";
      } catch (error) {
        document.getElementById("loginError").textContent = error.message || "Login failed.";
      } finally {
        button.disabled = false;
        button.textContent = "Sign in";
      }
    });
    return;
  }

  async function initDashboard() {
    if (demoMode) document.getElementById("demoBadge").hidden = false;
    const session = getSession();
    if (!session) { window.location.href = "./login.html"; return; }
    if (!demoMode) {
      if (!session.access_token) { clearSession(); window.location.href = "./login.html"; return; }
      const user = await window.SewaApi.getSession(session.access_token);
      if (!user) { clearSession(); window.location.href = "./login.html"; return; }
      const admins = await window.SewaApi.adminRequest(`/rest/v1/admin_users?select=user_id&user_id=eq.${encodeURIComponent(user.id)}&limit=1`, session.access_token);
      if (!Array.isArray(admins) || !admins.length) { clearSession(); window.location.href = "./login.html"; return; }
    }

    let products = [];
    let editingId = null;
    let colours = [];
    let sizes = [];
    let variants = [];
    let specifications = [];
    const table = document.getElementById("productTable");
    const dialog = document.getElementById("productDialog");
    const form = document.getElementById("productForm");

    function loadDemoProducts() {
      let hasStoredCatalogue = false;
      try {
        const saved = JSON.parse(localStorage.getItem(DEMO_KEY));
        if (Array.isArray(saved)) { products = saved; hasStoredCatalogue = true; }
      } catch (_) {}
      if (!hasStoredCatalogue && window.SewaDemoProducts) products = window.SewaDemoProducts.getAll();
      renderStats();
      renderTable();
    }
    async function loadProducts() {
      if (demoMode) { loadDemoProducts(); return; }
      try {
        products = await window.SewaApi.adminRequest("/rest/v1/products?select=*&order=created_at.desc", session.access_token) || [];
        renderStats();
        renderTable();
      } catch (error) {
        document.getElementById("productError").textContent = error.message;
      }
    }
    function renderStats() {
      document.getElementById("statTotal").textContent = products.length;
      document.getElementById("statPublished").textContent = products.filter(product => product.is_published).length;
      document.getElementById("statDrafts").textContent = products.filter(product => !product.is_published).length;
      document.getElementById("statFeatured").textContent = products.filter(product => product.is_featured).length;
      document.getElementById("statNew").textContent = products.filter(product => product.is_new_arrival).length;
    }
    function renderTable() {
      const query = document.getElementById("productSearch").value.trim().toLowerCase();
      const category = document.getElementById("categoryFilter").value;
      const filtered = products.filter(product =>
        (!category || product.category === category) &&
        (!query || product.name.toLowerCase().includes(query))
      );
      table.innerHTML = filtered.length ? filtered.map(product => `
        <tr>
          <td><strong>${escapeHtml(product.name)}</strong></td>
          <td>${escapeHtml(product.category)}</td>
          <td>${formatPrice(product.price)}</td>
          <td><span class="status ${product.is_published ? "published" : ""}">${product.is_published ? "Published" : "Draft"}</span></td>
          <td><div class="row-actions">
            <button type="button" data-action="edit" data-id="${escapeHtml(product.id)}">Edit</button>
            <button type="button" data-action="publish" data-id="${escapeHtml(product.id)}">${product.is_published ? "Unpublish" : "Publish"}</button>
            <button type="button" data-action="delete" data-id="${escapeHtml(product.id)}">Delete</button>
          </div></td>
        </tr>`).join("") : '<tr><td colspan="5">No products found.</td></tr>';
    }
    function populateChoice(select, values, prompt) {
      const previous = select.value;
      select.innerHTML = `<option value="">${prompt}</option>` + values.map(value => `<option>${escapeHtml(value)}</option>`).join("");
      if (values.includes(previous)) select.value = previous;
    }
    function renderColours() {
      document.getElementById("colourList").innerHTML = colours.map((colour, index) => `
        <div class="editor-entry">
          <span class="swatch" style="--swatch:${escapeHtml(colour.hex || "#d9ae35")}"></span>
          <strong>${escapeHtml(colour.name)}</strong>
          ${colour.preview || colour.image ? `<img class="variant-preview" src="${escapeHtml(colour.preview || colour.image)}" alt="">` : ""}
          <small>${colour.image || colour.imageFile ? "Product image assigned" : "Uses main product image"}</small>
          <button type="button" data-remove-colour="${index}" aria-label="Remove ${escapeHtml(colour.name)}">Remove</button>
        </div>`).join("");
      populateChoice(document.getElementById("variantColour"), colours.map(colour => colour.name), "Choose colour");
    }
    function renderSizes() {
      document.getElementById("sizeList").innerHTML = sizes.map((size, index) => `
        <div class="editor-entry"><strong>${escapeHtml(size)}</strong><small>Available size</small>
        <button type="button" data-remove-size="${index}" aria-label="Remove ${escapeHtml(size)}">Remove</button></div>`).join("");
      populateChoice(document.getElementById("variantSize"), sizes, "Choose size");
    }
    function renderVariants() {
      document.getElementById("variantList").innerHTML = variants.map((variant, index) => `
        <div class="editor-entry">
          <strong>${escapeHtml(variant.colour || "Any colour")} · ${escapeHtml(variant.size || "No size")}</strong>
          <small>${variant.available ? "Available" : "Unavailable"}</small>
          <label class="variant-toggle"><input type="checkbox" data-variant-availability="${index}" ${variant.available ? "checked" : ""}> Available</label>
          <button type="button" data-remove-variant="${index}" aria-label="Remove combination">Remove</button>
        </div>`).join("");
    }
    function renderSpecifications() {
      document.getElementById("specificationList").innerHTML = specifications.map(([name, value], index) => `
        <div class="editor-entry"><span class="spec-key">${escapeHtml(name)}</span><strong>${escapeHtml(value)}</strong>
        <button type="button" data-remove-spec="${index}" aria-label="Remove ${escapeHtml(name)}">Remove</button></div>`).join("");
    }
    function setEditorData(product) {
      colours = product && Array.isArray(product.colours) ? product.colours.map(value =>
        typeof value === "string" ? { name:value, hex:colorHex[value] || "#d9ae35", image:"" } : { ...value }
      ) : [];
      sizes = product && Array.isArray(product.sizes) ? product.sizes.map(String) : [];
      variants = product && Array.isArray(product.variants) ? product.variants.map(value => ({ ...value })) : [];
      const specObject = product && product.specifications && typeof product.specifications === "object" ? product.specifications : {};
      specifications = Object.entries(specObject);
      renderColours();
      renderSizes();
      renderVariants();
      renderSpecifications();
    }
    function openForm(product) {
      editingId = product ? product.id : null;
      form.reset();
      document.getElementById("customColourName").hidden = true;
      document.getElementById("customSizeName").hidden = true;
      document.getElementById("customSpecName").hidden = true;
      document.getElementById("colourPreset").value = "";
      document.getElementById("sizePreset").value = "";
      document.getElementById("specName").value = "";
      document.getElementById("formMode").textContent = product ? "Edit product" : "Create product";
      document.getElementById("formTitle").textContent = product ? "Edit product" : "Add product";
      document.getElementById("productError").textContent = "";
      document.getElementById("productSuccess").textContent = "";
      setEditorData(product);
      if (product) {
        form.elements.name.value = product.name || "";
        form.elements.category.value = categories.includes(product.category) ? product.category : "Bags";
        form.elements.product_type.value = product.product_type || "";
        form.elements.gender.value = product.gender || "Unisex";
        form.elements.description.value = product.description || "";
        form.elements.price.value = product.price || "";
        form.elements.stock.value = product.stock || 0;
        form.elements.is_available.checked = Boolean(product.is_available);
        form.elements.is_featured.checked = Boolean(product.is_featured);
        form.elements.is_new_arrival.checked = Boolean(product.is_new_arrival);
        form.elements.is_published.checked = Boolean(product.is_published);
        document.getElementById("mainPreview").src = product.main_image || "";
      } else {
        form.elements.is_available.checked = true;
        form.elements.is_published.checked = true;
        document.getElementById("mainPreview").removeAttribute("src");
      }
      dialog.showModal();
    }
    function closeForm() { dialog.close(); editingId = null; }
    function addColour() {
      const preset = document.getElementById("colourPreset").value;
      const customName = document.getElementById("customColourName").value.trim();
      const name = preset === "custom" ? customName : preset;
      if (!name) { document.getElementById("customColourName").focus(); return; }
      if (colours.some(colour => colour.name.toLowerCase() === name.toLowerCase())) return;
      const file = document.getElementById("colourImage").files[0] || null;
      colours.push({
        name,
        hex:document.getElementById("colourValue").value || colorHex[name] || "#d9ae35",
        image:"",
        imageFile:file,
        preview:file ? URL.createObjectURL(file) : ""
      });
      document.getElementById("customColourName").value = "";
      document.getElementById("colourImage").value = "";
      document.getElementById("colourPreset").value = "";
      renderColours();
    }
    function addSize() {
      const preset = document.getElementById("sizePreset").value;
      const customName = document.getElementById("customSizeName").value.trim();
      const size = preset === "custom" ? customName : preset;
      if (!size) { document.getElementById("customSizeName").focus(); return; }
      if (!sizes.some(value => value.toLowerCase() === size.toLowerCase())) sizes.push(size);
      document.getElementById("customSizeName").value = "";
      document.getElementById("sizePreset").value = "";
      renderSizes();
      renderVariants();
    }
    document.getElementById("colourPreset").addEventListener("change", event => {
      const custom = event.target.value === "custom";
      document.getElementById("customColourName").hidden = !custom;
      if (!custom && event.target.value) document.getElementById("colourValue").value = colorHex[event.target.value] || "#d9ae35";
    });
    document.getElementById("sizePreset").addEventListener("change", event => {
      document.getElementById("customSizeName").hidden = event.target.value !== "custom";
    });
    document.getElementById("specName").addEventListener("change", event => {
      document.getElementById("customSpecName").hidden = event.target.value !== "custom";
    });
    document.getElementById("addColour").addEventListener("click", addColour);
    document.getElementById("addSize").addEventListener("click", addSize);
    document.getElementById("addVariant").addEventListener("click", () => {
      const colour = document.getElementById("variantColour").value;
      const size = document.getElementById("variantSize").value;
      if (!colour && !size) return;
      if (variants.some(item => item.colour === (colour || null) && item.size === (size || null))) return;
      variants.push({ colour:colour || null, size:size || null, available:true });
      renderVariants();
    });
    document.getElementById("addSpecification").addEventListener("click", () => {
      const selected = document.getElementById("specName").value;
      const name = selected === "custom" ? document.getElementById("customSpecName").value.trim() : selected;
      const value = document.getElementById("specValue").value.trim();
      if (!name || !value) return;
      specifications.push([name, value]);
      document.getElementById("specName").value = "";
      document.getElementById("customSpecName").value = "";
      document.getElementById("specValue").value = "";
      document.getElementById("customSpecName").hidden = true;
      renderSpecifications();
    });
    document.getElementById("colourList").addEventListener("click", event => {
      const button = event.target.closest("[data-remove-colour]");
      if (!button) return;
      const removed = colours.splice(Number(button.dataset.removeColour), 1)[0];
      variants = variants.filter(variant => variant.colour !== removed.name);
      renderColours();
      renderVariants();
    });
    document.getElementById("sizeList").addEventListener("click", event => {
      const button = event.target.closest("[data-remove-size]");
      if (!button) return;
      const removed = sizes.splice(Number(button.dataset.removeSize), 1)[0];
      variants = variants.filter(variant => variant.size !== removed);
      renderSizes();
      renderVariants();
    });
    document.getElementById("variantList").addEventListener("change", event => {
      const checkbox = event.target.closest("[data-variant-availability]");
      if (!checkbox) return;
      variants[Number(checkbox.dataset.variantAvailability)].available = checkbox.checked;
      renderVariants();
    });
    document.getElementById("variantList").addEventListener("click", event => {
      const button = event.target.closest("[data-remove-variant]");
      if (!button) return;
      variants.splice(Number(button.dataset.removeVariant), 1);
      renderVariants();
    });
    document.getElementById("specificationList").addEventListener("click", event => {
      const button = event.target.closest("[data-remove-spec]");
      if (!button) return;
      specifications.splice(Number(button.dataset.removeSpec), 1);
      renderSpecifications();
    });
    form.elements.main_image.addEventListener("change", event => {
      const file = event.target.files[0];
      if (file) document.getElementById("mainPreview").src = URL.createObjectURL(file);
    });

    async function saveImage(file) {
      if (demoMode) return readFile(file);
      return (await window.SewaApi.uploadImage(session.access_token, file, "product-images")).publicUrl;
    }
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const button = document.getElementById("saveProduct");
      button.disabled = true;
      button.textContent = "Saving...";
      document.getElementById("productError").textContent = "";
      document.getElementById("productSuccess").textContent = "";
      try {
        const name = form.elements.name.value.trim();
        const existing = editingId ? products.find(product => product.id === editingId) : null;
        let mainImage = existing ? existing.main_image || "" : "";
        if (form.elements.main_image.files[0]) mainImage = await saveImage(form.elements.main_image.files[0]);
        const nextColours = [];
        for (const colour of colours) {
          const next = { name:colour.name, hex:colour.hex || "#d9ae35", image:colour.image || "" };
          if (colour.imageFile) next.image = await saveImage(colour.imageFile);
          nextColours.push(next);
        }
        const nextGallery = existing && Array.isArray(existing.gallery_images) ? [...existing.gallery_images] : [];
        for (const file of Array.from(form.elements.gallery_images.files)) nextGallery.push(await saveImage(file));
        const payload = {
          name, slug:slugify(name), category:form.elements.category.value,
          product_type:form.elements.product_type.value.trim(), gender:form.elements.gender.value,
          description:form.elements.description.value.trim(), price:Number(form.elements.price.value),
          main_image:mainImage, gallery_images:nextGallery, sizes:[...sizes], colours:nextColours,
          variants:variants.map(item => ({ ...item })),
          stock:Number(form.elements.stock.value || 0),
          specifications:Object.fromEntries(specifications),
          is_available:form.elements.is_available.checked,
          is_featured:form.elements.is_featured.checked,
          is_new_arrival:form.elements.is_new_arrival.checked,
          is_published:form.elements.is_published.checked,
          updated_at:new Date().toISOString()
        };
        if (demoMode) {
          if (editingId) products = products.map(product => product.id === editingId ? { ...product, ...payload } : product);
          else products.unshift({ id:`demo-${Date.now()}`, ...payload, created_at:new Date().toISOString() });
          localStorage.setItem(DEMO_KEY, JSON.stringify(products));
          document.getElementById("productSuccess").textContent = "Saved to demo localStorage.";
        } else {
          if (editingId) {
            await window.SewaApi.adminRequest(`/rest/v1/products?id=eq.${encodeURIComponent(editingId)}`, session.access_token, { method:"PATCH", body:JSON.stringify(payload) });
          } else {
            await window.SewaApi.adminRequest("/rest/v1/products", session.access_token, { method:"POST", body:JSON.stringify(payload), headers:{ Prefer:"return=representation" } });
          }
          document.getElementById("productSuccess").textContent = "Product saved to Supabase.";
        }
        await loadProducts();
        setTimeout(closeForm, 500);
      } catch (error) {
        document.getElementById("productError").textContent = error.message || "Product could not be saved.";
      } finally {
        button.disabled = false;
        button.textContent = "Save product";
      }
    });
    table.addEventListener("click", async event => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const product = products.find(item => item.id === button.dataset.id);
      if (!product) return;
      try {
        if (button.dataset.action === "edit") { openForm(product); return; }
        if (button.dataset.action === "publish") {
          if (demoMode) {
            product.is_published = !product.is_published;
            localStorage.setItem(DEMO_KEY, JSON.stringify(products));
          } else {
            await window.SewaApi.adminRequest(`/rest/v1/products?id=eq.${encodeURIComponent(product.id)}`, session.access_token, { method:"PATCH", body:JSON.stringify({ is_published:!product.is_published, updated_at:new Date().toISOString() }) });
          }
          await loadProducts();
        }
        if (button.dataset.action === "delete" && window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
          if (demoMode) {
            products = products.filter(item => item.id !== product.id);
            localStorage.setItem(DEMO_KEY, JSON.stringify(products));
          } else {
            await window.SewaApi.adminRequest(`/rest/v1/products?id=eq.${encodeURIComponent(product.id)}`, session.access_token, { method:"DELETE" });
          }
          await loadProducts();
        }
      } catch (error) { window.alert(error.message); }
    });
    document.getElementById("productSearch").addEventListener("input", renderTable);
    document.getElementById("categoryFilter").addEventListener("change", renderTable);
    document.getElementById("closeDialog").addEventListener("click", closeForm);
    document.getElementById("cancelDialog").addEventListener("click", closeForm);
    document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => {
      document.querySelectorAll("[data-view]").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      const productsView = button.dataset.view === "products";
      document.getElementById("overviewView").hidden = productsView;
      document.getElementById("productsView").hidden = !productsView;
      document.getElementById("viewTitle").textContent = productsView ? "Products" : "Overview";
    }));
    document.getElementById("newProductButton").addEventListener("click", () => openForm(null));
    document.getElementById("headerNewButton").addEventListener("click", () => openForm(null));
    document.getElementById("logoutButton").addEventListener("click", () => { clearSession(); window.location.href="./login.html"; });
    await loadProducts();
  }
  initDashboard();
})();
