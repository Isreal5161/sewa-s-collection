(function () {
  "use strict";
  const config = window.SEWA_CONFIG || {};
  const baseUrl = (config.SUPABASE_URL || "").replace(/\/$/, "");
  const key = config.SUPABASE_PUBLISHABLE_KEY || "";

  function configured() {
    return Boolean(baseUrl && key && !baseUrl.includes("YOUR_") && !key.includes("YOUR_"));
  }

  async function request(path, options) {
    if (!configured()) throw new Error("Supabase configuration is missing.");
    const headers = {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(options && options.headers || {})
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    let response;
    try {
      response = await fetch(`${baseUrl}${path}`, { ...options, headers, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok) {
      let message = `Supabase request failed (${response.status})`;
      try {
        const body = await response.json();
        if (body.message) message = body.message;
      } catch (_) {}
      throw new Error(message);
    }
    if (response.status === 204) return null;
    return response.json();
  }

  async function getPublicProducts() {
    return request("/rest/v1/products?select=*&is_published=eq.true&is_available=eq.true&order=created_at.asc");
  }

  async function signIn(email, password) {
    if (!configured()) throw new Error("Supabase configuration is missing.");
    const response = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.msg || body.error_description || "Login failed.");
    return body;
  }

  async function getSession(accessToken) {
    if (!configured()) return null;
    const response = await fetch(`${baseUrl}/auth/v1/user`, {
      headers: { apikey: key, Authorization: `Bearer ${accessToken}` }
    });
    if (!response.ok) return null;
    return response.json();
  }

  async function adminRequest(path, accessToken, options) {
    if (!configured()) throw new Error("Supabase configuration is missing.");
    const headers = {
      apikey: key,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(options && options.headers || {})
    };
    const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try { const body = await response.json(); message = body.message || body.error_description || message; } catch (_) {}
      throw new Error(message);
    }
    if (response.status === 204) return null;
    return response.json();
  }

  async function uploadImage(accessToken, file, bucket) {
    if (!configured()) throw new Error("Supabase configuration is missing.");
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const path = `products/${Date.now()}-${safeName}`;
    const response = await fetch(`${baseUrl}/storage/v1/object/${bucket}/${path}`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${accessToken}`, "Content-Type": file.type || "application/octet-stream" },
      body: file
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message || "Image upload failed.");
    }
    return { path, publicUrl: `${baseUrl}/storage/v1/object/public/${bucket}/${path}` };
  }

  async function deleteImage(accessToken, publicUrl, bucket) {
    if (!publicUrl) return;
    const marker = `/object/public/${bucket}/`;
    const index = publicUrl.indexOf(marker);
    if (index === -1) return;
    const path = publicUrl.slice(index + marker.length);
    await adminRequest(`/storage/v1/object/${bucket}`, accessToken, { method: "DELETE", body: JSON.stringify({ prefixes: [path] }) });
  }

  window.SewaApi = {
    configured,
    getPublicProducts,
    signIn,
    getSession,
    adminRequest,
    uploadImage,
    deleteImage
  };
})();
