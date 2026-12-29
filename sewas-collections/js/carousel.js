(function () {
  "use strict";
  const state = { pos:0, target:0, cards:[], items:[], activeIndex:0, sx:0, sy:0, targetSX:0, targetSY:0, intro:0, dragging:false, startX:0, startPos:0, wheelLocked:false };
  const carousel = document.getElementById("carousel");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mod = (n, m) => ((n % m) + m) % m;
  const sign = value => value > 0 ? 1 : value < 0 ? -1 : 0;
  function xAt(a) {
    const xs = window.innerWidth < 768 ? [0,.36,.5,.56,.6,.62] : [0,.215,.345,.432,.49,.52];
    if (a <= 0) return xs[0];
    if (a >= 5) return xs[5] * window.innerWidth;
    const scaled = a * (xs.length - 1) / 5;
    const index = Math.floor(scaled);
    const fraction = scaled - index;
    return (xs[index] + (xs[Math.min(index + 1, xs.length - 1)] - xs[index]) * fraction) * window.innerWidth;
  }
  function setItems(items) {
    state.items = items || [];
    state.pos = 0; state.target = 0; state.activeIndex = 0; state.intro = reduced.matches ? 1 : 0;
    carousel.innerHTML = "";
    state.cards = [];
    if (!items.length) { window.dispatchEvent(new CustomEvent("sewas:selection", { detail:{ product:null } })); return; }
    items.forEach((product, index) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.dataset.index = index;
      card.tabIndex = 0;
      card.setAttribute("aria-label", `${product.name}, ${window.SewaWhatsapp.formatPrice(product.price)}`);
      card.innerHTML = `
        <img src="${escapeHtml(product.main_image || "")}" alt="${escapeHtml(product.name)}" width="300" height="426" loading="${index < 4 ? "eager" : "lazy"}">
        <span class="product-card-name">${escapeHtml(product.name)}</span>
        <span class="product-card-price">${window.SewaWhatsapp.formatPrice(product.price)}</span>`;
      card.addEventListener("pointerenter", () => { card.classList.remove("sheen"); void card.offsetWidth; card.classList.add("sheen"); });
      card.addEventListener("click", () => select(index));
      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(index); }
      });
      carousel.appendChild(card); state.cards.push(card);
    });
    window.dispatchEvent(new CustomEvent("sewas:selection", { detail:{ product:items[0], initial:true } }));
  }
  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[char]);
  }
  function select(index, announce = true) {
    if (!state.items.length) return;
    state.target = mod(index, state.items.length);
    if (announce) state.activeIndex = state.target;
  }
  function step(time) {
    const count = state.items.length;
    if (count) {
      if (!state.dragging) state.pos += (state.target - state.pos) * (reduced.matches ? 1 : .11);
      if (!reduced.matches) state.intro = Math.min(1, state.intro + .012);
      const introEase = reduced.matches ? 1 : 1 - Math.pow(1 - state.intro, 3);
      state.sx += (state.targetSX - state.sx) * .06;
      state.sy += (state.targetSY - state.sy) * .06;
      const h = window.innerHeight;
      for (let i = 0; i < state.cards.length; i++) {
        let u = mod(i - state.pos + 5, 10) - 5;
        const a = Math.abs(u); const sg = sign(u);
        const x = sg * xAt(a) * introEase;
        let s, z, ry, opacity;
        if (u === 0 || a < 1) {
          s = .55 + .45 * a;
          z = -260 * (1 - a);
          opacity = 1;
          ry = -sg * 16 * a;
        } else {
          s = 1 / (1 + .3 * Math.pow(a - 1, 1.15));
          z = -110 * (a - 1);
          ry = -sg * (16 + 9 * Math.min(2, a - 1));
          opacity = 1;
        }
        const blur = Math.max(0, a - 1.6) * 2.4;
        if (a > 3.4) opacity = 1 - (a - 3.4) / .8;
        opacity = Math.max(0, Math.min(1, opacity));
        const bob = reduced.matches ? 0 : Math.sin(time * .001 * 1.1 + i) * h * .006 * Math.min(1, a);
        const y = bob - (1 - s) * h * .04;
        const rx = -state.sy * 6;
        const tiltRy = ry + state.sx * 10;
        const card = state.cards[i];
        card.style.transform = `translate(${x}px, ${y}px) perspective(1300px) translateZ(${z}px) rotateY(${tiltRy}deg) rotateX(${rx}deg) scale(${s})`;
        card.style.filter = `blur(${blur}px)`;
        card.style.opacity = opacity;
        card.style.zIndex = String(Math.round(100 - 10 * a));
        card.style.pointerEvents = a < .5 ? "none" : "auto";
        card.hidden = opacity < .01;
      }
      const nearest = mod(Math.round(state.pos), count);
      if (nearest !== state.activeIndex) {
        state.activeIndex = nearest;
        window.dispatchEvent(new CustomEvent("sewas:selection", { detail:{ product:state.items[nearest] } }));
      }
      const boutique = document.getElementById("boutique");
      boutique.style.transform = `scale(1.08) translate3d(${-state.sx * 22}px, ${-state.sy * 14}px, 0)`;
      document.getElementById("ghostBrand").style.transform = `translate(calc(-50% - ${state.sx * 40}px), ${-state.sy * 16}px)`;
    }
    requestAnimationFrame(step);
  }
  function previous() { if (count()) select(mod(state.target - 1, count())); }
  function next() { if (count()) select(mod(state.target + 1, count())); }
  function count() { return state.items.length; }
  function setVariantImage(productId, image, darkFallback) {
    const index = state.items.findIndex(product => product.id === productId);
    if (index < 0 || !state.cards[index]) return;
    const imageElement = state.cards[index].querySelector("img");
    if (imageElement && image) {
      imageElement.src = image;
      imageElement.classList.toggle("variant-black", Boolean(darkFallback));
    }
  }
  document.getElementById("previousProduct").addEventListener("click", previous);
  document.getElementById("nextProduct").addEventListener("click", next);
  carousel.addEventListener("pointerdown", event => {
    state.dragging = true; state.startX = event.clientX; state.startPos = state.target;
    carousel.setPointerCapture(event.pointerId);
  });
  carousel.addEventListener("pointermove", event => {
    if (!state.dragging) return;
    state.target = state.startPos - (event.clientX - state.startX) / Math.max(120, window.innerWidth * .12);
  });
  carousel.addEventListener("pointerup", event => {
    state.dragging = false;
    state.target = mod(Math.round(state.target), count());
  });
  carousel.addEventListener("wheel", event => {
    event.preventDefault();
    if (state.wheelLocked) return;
    state.wheelLocked = true;
    event.deltaY > 0 ? next() : previous();
    setTimeout(() => state.wheelLocked = false, 420);
  }, { passive:false });
  window.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") previous();
    if (event.key === "ArrowRight") next();
  });
  window.addEventListener("pointermove", event => {
    state.targetSX = (event.clientX / window.innerWidth - .5) * 2;
    state.targetSY = (event.clientY / window.innerHeight - .5) * 2;
  });
  window.SewaCarousel = { setItems, select, previous, next, setVariantImage };
  requestAnimationFrame(step);
})();
