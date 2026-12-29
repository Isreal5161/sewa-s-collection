(function () {
  "use strict";
  const number = (window.SEWA_CONFIG && window.SEWA_CONFIG.WHATSAPP_NUMBER) || "";
  function formatPrice(value) {
    const amount = Number(value || 0);
    return new Intl.NumberFormat("en-NG", { style:"currency", currency:"NGN", maximumFractionDigits:0 }).format(amount).replace("NGN", "₦");
  }
  function productReference(product) {
    return product.slug || product.id || "Not available";
  }
  function singleMessage(product, size, colour, quantity) {
    const lines = [
      "Hello SEWA'S COLLECTIONS,",
      "",
      "I would like to order:",
      `Product: ${product.name}`,
      `Reference: ${productReference(product)}`,
      `Price: ${formatPrice(product.price)}`
    ];
    if (size) lines.push(`Size: ${size}`);
    if (colour) lines.push(`Colour: ${colour}`);
    const count = quantity || 1;
    lines.push(`Quantity: ${count}`);
    lines.push(`Estimated total: ${formatPrice(Number(product.price || 0) * count)}`);
    return lines.join("\n");
  }
  function bagMessage(items) {
    const lines = ["Hello SEWA'S COLLECTIONS,", "", "I would like to order:", ""];
    let total = 0;
    items.forEach((item, index) => {
      total += Number(item.product.price || 0) * Number(item.quantity || 1);
      lines.push(`${index + 1}. ${item.product.name}`);
      lines.push(`Reference: ${productReference(item.product)}`);
      lines.push(`Price: ${formatPrice(item.product.price)}`);
      if (item.size) lines.push(`Size: ${item.size}`);
      if (item.colour) lines.push(`Colour: ${item.colour}`);
      lines.push(`Quantity: ${item.quantity}`);
      lines.push("");
    });
    lines.push(`Estimated total: ${formatPrice(total)}`);
    return lines.join("\n");
  }
  function openWhatsApp(message) {
    if (!number || number.includes("YOUR_")) {
      window.alert("WhatsApp ordering is not configured yet. Please add the official business number in js/config.js.");
      return false;
    }
    window.open(`https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    return true;
  }
  window.SewaWhatsapp = { formatPrice, singleMessage, bagMessage, openWhatsApp };
})();
