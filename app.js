/* ==========================================================================
   ICARE-PET Pet Nebulizer — Standalone Interactive Logic
   Official Specs, Mask Size Finder, Video/Photo Gallery, FAQ & Cart Preview
   ========================================================================== */
(function () {
  "use strict";

  const PRODUCTS = {
    "ICP-PNB5": {
      sku: "ICP-PNB5",
      variantId: "68906465263706",
      name: "ICARE-PET Nebulizer Unit",
      price: 65,
      img: "img/hero-device.png",
    },
    "ICP-MK01": {
      sku: "ICP-MK01",
      variantId: "68906735763546",
      name: "Small Mask (S)",
      price: 28,
      img: "img/mask-S.jpg",
    },
    "ICP-MK02": {
      sku: "ICP-MK02",
      variantId: "68906741530714",
      name: "Medium Mask (M)",
      price: 32,
      img: "img/mask-M.jpg",
    },
    "ICP-MK03": {
      sku: "ICP-MK03",
      variantId: "68906746708058",
      name: "Large Mask (L)",
      price: 38,
      img: "img/mask-L.jpg",
    },
  };

  /* Official ICARE-PET mask dimensions (cm)
     Fit rule: measure the front muzzle tip (nose tip & mouth underneath).
     Suitable whenever front muzzle circumference <= openingCirc.
     Long snouts do NOT need to fit all the way to the bottom. */
  const MASK_SPECS = [
    {
      id: "S",
      model: "ICP-MK01",
      variantId: "68906735763546",
      price: 28,
      name: "Small",
      photoScale: 62,
      diameter: 4.5,
      openingCirc: 14,
      baseLabel: "Inner circumference",
      baseCirc: 23,
      depth: 7,
      forText: "Cats, kittens & toy-breed puppies",
    },
    {
      id: "M",
      model: "ICP-MK02",
      variantId: "68906741530714",
      price: 32,
      name: "Medium",
      photoScale: 86,
      diameter: 9,
      openingCirc: 30,
      baseLabel: "Bottom circumference",
      baseCirc: 23,
      depth: 11,
      forText: "Large & flat-faced cats, small-to-medium dogs",
    },
    {
      id: "L",
      model: "ICP-MK03",
      variantId: "68906746708058",
      price: 38,
      name: "Large",
      photoScale: 100,
      diameter: 11,
      openingCirc: 33,
      baseLabel: "Bottom circumference",
      baseCirc: 26,
      depth: 12.5,
      forText: "Medium-to-large & broad-muzzled dogs",
    },
  ];

  const SNOUT_MIN = 8;
  const MASKS = MASK_SPECS.map((m, i, arr) => ({
    ...m,
    minCirc: i === 0 ? SNOUT_MIN : arr[i - 1].openingCirc,
    maxCirc: m.openingCirc,
  }));

  const PRESETS = {
    cat: [
      ["Kitten (under 6 months)", 9, 2],
      ["Adult cat, average face", 12, 3],
      ["Persian / Exotic (flat face)", 14.5, 1.5],
      ["Maine Coon / large cat", 15.5, 4],
    ],
    dog: [
      ["Chihuahua / Yorkie", 10, 3],
      ["Dachshund (narrow tapered snout)", 13.5, 7],
      ["Cavalier King Charles", 15.5, 5],
      ["Shih Tzu", 16, 2.5],
      ["Beagle", 19, 8],
      ["Pug / French Bulldog (flat face)", 20, 2],
      ["Border Collie / Australian Shepherd", 20, 9],
      ["Cocker Spaniel", 20, 9],
      ["Labrador / Golden Retriever", 25, 11],
      ["German Shepherd", 26, 13],
      ["Rottweiler / Mastiff (broad muzzle)", 31.5, 9],
      ["Great Dane / St. Bernard (giant breed)", 35, 12],
    ],
  };

  const VIDEOS = {
    cat: {
      key: "cat",
      label: "Cat · ICP-MK01",
      src: "img/cat-usage.mp4",
      thumb: "img/usage-cat.jpg",
      tag: "Demo Video · Cat ICP-MK01",
      cap: "Introducing the compact small ICP-MK01 mask to the cat's nose and maintaining a relaxed seal with visible mist.",
    },
    dog: {
      key: "dog",
      label: "Dog · ICP-MK02",
      src: "img/dog-usage.mp4",
      thumb: "img/usage-dog-start.jpg",
      tag: "Demo Video · Dog ICP-MK02",
      cap: "Bringing the medium ICP-MK02 mask gently to the dog's nose, sealing smoothly, and calm therapy with fine mist inside.",
    },
  };

  const SCALE_MIN = 6;
  const SCALE_MAX = 40;
  const state = { species: "cat", unit: "cm", breedFilter: "all", galKey: "cat" };
  const cart = {};

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const toCm = (v) => (state.unit === "in" ? v * 2.54 : v);
  const fromCm = (v) => (state.unit === "in" ? +(v / 2.54).toFixed(1) : v);
  const fmt = (cm) => (state.unit === "in" ? `${(cm / 2.54).toFixed(1)}″` : `${cm} cm`);

  function showToast(msg) {
    const t = $("#icpToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.remove("is-show"), 2600);
  }

  /* Sticky header shadow */
  window.addEventListener("scroll", () => {
    $("#icpHeader")?.classList.toggle("is-scrolled", window.scrollY > 12);
  }, { passive: true });

  /* Mobile menu */
  const menuBtn = $("#icpMenuToggle");
  const mobileNav = $("#icpMobileNav");
  menuBtn?.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  mobileNav?.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      mobileNav.classList.remove("is-open");
      menuBtn?.setAttribute("aria-expanded", "false");
    })
  );

  /* Specs drawer toggle */
  const specsToggle = $("#icpSpecsToggle");
  const specsDrawer = $("#icpSpecsDrawer");
  specsToggle?.addEventListener("click", () => {
    const open = specsDrawer.classList.toggle("is-open");
    specsToggle.setAttribute("aria-expanded", String(open));
    specsToggle.textContent = open ? "Hide Full Specs −" : "View Full Specs +";
  });

  /* Evaluation rule */
  function evaluate(circ, len) {
    const match = MASKS.find((m) => circ >= m.minCirc && circ <= m.maxCirc);
    if (match) {
      return { level: "ok", mask: match, partial: len != null && len > match.depth };
    }
    if (circ < MASKS[0].minCirc) return { level: "warn", mask: MASKS[0], reason: "tiny" };
    return { level: "bad", reason: "big" };
  }

  /* Render official mask cards */
  function renderMasks(recId) {
    const el = $("#icpMaskCards");
    if (!el) return;
    el.innerHTML = MASKS.map((m) => {
      const rec = m.id === recId;
      return `
        <article class="icp-mask-card ${rec ? "is-recommended" : ""}">
          <span class="icp-mask-badge">${rec ? "Recommended Fit" : `Size ${m.id}`}</span>
          <div class="icp-mask-stage">
            <img src="img/mask-${m.id}.jpg" alt="ICARE-PET ${m.name} mask ${m.model}" style="height:${m.photoScale}%" />
          </div>
          <h3>${m.name} Mask (${m.id})</h3>
          <div class="icp-mask-sku">${m.model}</div>
          <p class="icp-mask-for">${m.forText}</p>
          <div class="icp-mask-specs">
            <div class="icp-mask-spec-row"><span>Diameter</span><strong>${fmt(m.diameter)}</strong></div>
            <div class="icp-mask-spec-row"><span>Opening circumference</span><strong>${fmt(m.openingCirc)}</strong></div>
            <div class="icp-mask-spec-row"><span>${m.baseLabel}</span><strong>${fmt(m.baseCirc)}</strong></div>
            <div class="icp-mask-spec-row"><span>Depth</span><strong>${fmt(m.depth)}</strong></div>
          </div>
          <div class="icp-mask-foot">
            <div class="icp-mask-price">$${m.price}.00 <small>USD</small></div>
            <button type="button" class="icp-btn icp-btn--primary icp-btn--sm" data-add="${m.model}">Add Mask</button>
          </div>
        </article>`;
    }).join("");
  }

  /* Render visual scale meter */
  function renderMeter(circ) {
    const pct = (v) => ((v - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
    const meter = $("#icpMeter");
    const legend = $("#icpLegend");
    if (!meter || !legend) return;

    let html = MASKS.map((m) => {
      const cls = `icp-meter__zone--${m.id.toLowerCase()}`;
      return `<div class="icp-meter__zone ${cls}" style="left:${pct(m.minCirc)}%;width:${pct(m.maxCirc) - pct(m.minCirc)}%" title="${m.model}: ${fmt(m.minCirc)}–${fmt(m.maxCirc)}"></div>`;
    }).join("");

    if (circ != null) {
      const p = Math.max(0, Math.min(100, pct(circ)));
      const edge = p > 80 ? "edge-r" : p < 20 ? "edge-l" : "";
      html += `<div class="icp-meter__pin ${edge}" style="left:${p}%" data-label="Your pet · ${fmt(circ)}"></div>`;
    }
    meter.innerHTML = html;

    legend.innerHTML =
      `<span class="icp-legend-s">S (MK01): ${fmt(MASKS[0].minCirc)}&ndash;${fmt(MASKS[0].maxCirc)}</span>` +
      `<span class="icp-legend-m">M (MK02): ${fmt(MASKS[1].minCirc)}&ndash;${fmt(MASKS[1].maxCirc)}</span>` +
      `<span class="icp-legend-l">L (MK03): ${fmt(MASKS[2].minCirc)}&ndash;${fmt(MASKS[2].maxCirc)}</span>`;
  }

  /* Render finder result */
  function renderResult() {
    const cRaw = parseFloat($("#icpCirc")?.value);
    const lRaw = parseFloat($("#icpLen")?.value);
    const panel = $("#icpResult");
    if (!panel) return;

    if (!(cRaw > 0)) {
      panel.className = "icp-result-panel";
      panel.innerHTML = `
        <span class="icp-result-tag">Ready to Match</span>
        <h3>Enter your pet's measurement</h3>
        <p>Pick a breed or type the front muzzle circumference (around the nose tip and mouth) to see your recommended mask and add the matching kit directly to your cart.</p>`;
      renderMasks(null);
      renderMeter(null);
      return;
    }

    const circ = +toCm(cRaw).toFixed(1);
    const len = !Number.isNaN(lRaw) && lRaw >= 0 ? +toCm(lRaw).toFixed(1) : null;
    const e = evaluate(circ, len);

    if (e.level === "ok") {
      panel.className = "icp-result-panel is-ok";
      let notes = "";
      if (e.partial) {
        notes += `<div class="icp-result-note"><strong>Long-snout note:</strong> At ${fmt(len)}, the full snout is longer than the ${fmt(e.mask.depth)} cup depth — and that is completely fine. Only the nose tip and mouth need to enter the opening.</div>`;
      }
      if (circ < e.mask.maxCirc * 0.58) {
        notes += `<div class="icp-result-note"><strong>Sealing tip:</strong> Your pet is on the lower half of this range. Press the soft silicone rim gently against the fur to reduce mist escape.</div>`;
      }
      panel.innerHTML = `
        <span class="icp-result-tag">Match Found</span>
        <h3>${e.mask.name} Mask &middot; ${e.mask.model}</h3>
        <p>A front muzzle of <strong>${fmt(circ)}</strong> fits comfortably inside the <strong>${fmt(e.mask.openingCirc)}</strong> opening circumference (${fmt(e.mask.diameter)} diameter) of <strong>${e.mask.model}</strong>.</p>
        ${notes}
        <div class="icp-result-actions">
          <button type="button" class="icp-btn icp-btn--primary icp-btn--sm" data-add="${e.mask.model}">Add ${e.mask.model} &middot; $${e.mask.price}</button>
          <button type="button" class="icp-btn icp-btn--accent icp-btn--sm" data-add-bundle="${e.mask.model}">Add Complete Kit &middot; $${65 + e.mask.price}</button>
        </div>`;
      renderMasks(e.mask.id);
    } else if (e.level === "warn") {
      panel.className = "icp-result-panel is-warn";
      panel.innerHTML = `
        <span class="icp-result-tag">Extra Small Fit</span>
        <h3>Use Small Mask (${e.mask.model}) With Care</h3>
        <p>At <strong>${fmt(circ)}</strong>, this muzzle is smaller than our typical starting range (${fmt(MASKS[0].minCirc)}). Hold the soft rim gently to keep mist from escaping and consult your veterinarian on suitability for very small pets.</p>
        <div class="icp-result-actions">
          <button type="button" class="icp-btn icp-btn--outline icp-btn--sm" data-add="ICP-MK01">Add ICP-MK01 &middot; $28</button>
        </div>`;
      renderMasks("S");
    } else {
      panel.className = "icp-result-panel is-bad";
      panel.innerHTML = `
        <span class="icp-result-tag">Above Max Range</span>
        <h3>Exceeds Largest Official Mask</h3>
        <p>At <strong>${fmt(circ)}</strong>, the front muzzle circumference is larger than our largest mask opening (<strong>${fmt(MASKS[2].openingCirc)}</strong> circumference / ${fmt(MASKS[2].diameter)} diameter on ICP-MK03). Please ask your veterinarian about giant-breed respiratory options.</p>`;
      renderMasks(null);
    }
    renderMeter(circ);
  }

  function renderPresets() {
    const sel = $("#icpPreset");
    if (!sel) return;
    const opts = PRESETS[state.species]
      .map(([name, c], i) => `<option value="${i}">${name} &mdash; about ${fmt(c)}</option>`)
      .join("");
    sel.innerHTML = `<option value="">Choose a breed or face shape…</option>${opts}`;
  }

  function renderBreedTable() {
    const tbody = $("#icpBreedTable tbody");
    if (!tbody) return;
    const order = { S: 0, M: 1, L: 2 };
    const dual = (cm) => `${cm} cm / ${(cm / 2.54).toFixed(1)}″`;

    let rows = [
      ...PRESETS.cat.map((p) => ({ sp: "cat", label: "Cat", name: p[0], c: p[1], l: p[2] })),
      ...PRESETS.dog.map((p) => ({ sp: "dog", label: "Dog", name: p[0], c: p[1], l: p[2] })),
    ];
    if (state.breedFilter !== "all") {
      rows = rows.filter((r) => r.sp === state.breedFilter);
    }

    rows = rows
      .map((r) => ({ ...r, ev: evaluate(r.c, r.l) }))
      .sort((a, b) => {
        const ra = a.ev.level === "bad" ? 3 : order[a.ev.mask.id];
        const rb = b.ev.level === "bad" ? 3 : order[b.ev.mask.id];
        const sp = a.sp === b.sp ? 0 : a.sp === "cat" ? -1 : 1;
        return ra - rb || sp || a.c - b.c;
      });

    tbody.innerHTML = rows
      .map((r) => {
        let badge;
        if (r.ev.level === "bad") {
          badge = `<span class="icp-status-pill icp-status-pill--bad">Exceeds 33 cm Range</span>`;
        } else {
          const cls = `icp-status-pill--${r.ev.mask.id.toLowerCase()}`;
          badge = `<span class="icp-status-pill ${cls}">${r.ev.mask.name} &middot; ${r.ev.mask.model}</span>`;
        }
        return `<tr>
          <td><strong>${r.label}:</strong> ${r.name}</td>
          <td>${dual(r.c)}</td>
          <td>${dual(r.l)}</td>
          <td>${badge}</td>
        </tr>`;
      })
      .join("");
  }

  /* Species switcher */
  $$("[data-species]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.species = btn.dataset.species;
      $$("[data-species]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderPresets();
    })
  );

  /* Global unit switcher (keeps Masks cards + Finder + Meter synced!) */
  $$("[data-unit]").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (state.unit === btn.dataset.unit) return;
      const cVal = parseFloat($("#icpCirc")?.value);
      const lVal = parseFloat($("#icpLen")?.value);
      const cCm = cVal > 0 ? toCm(cVal) : null;
      const lCm = !Number.isNaN(lVal) && lVal >= 0 ? toCm(lVal) : null;

      state.unit = btn.dataset.unit;
      $$("[data-unit]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.unit === state.unit)));

      const cUnitEl = $("#icpCircUnit");
      const lUnitEl = $("#icpLenUnit");
      if (cUnitEl) cUnitEl.textContent = `(${state.unit})`;
      if (lUnitEl) lUnitEl.textContent = `(${state.unit}, optional)`;

      if (cCm != null && $("#icpCirc")) $("#icpCirc").value = fromCm(+cCm.toFixed(1));
      if (lCm != null && $("#icpLen")) $("#icpLen").value = fromCm(+lCm.toFixed(1));
      if ($("#icpCirc")) $("#icpCirc").placeholder = state.unit === "in" ? "e.g. 5.5" : "e.g. 14";
      if ($("#icpLen")) $("#icpLen").placeholder = state.unit === "in" ? "e.g. 1.2" : "e.g. 3";

      renderPresets();
      renderResult();
    })
  );

  $("#icpPreset")?.addEventListener("change", (e) => {
    const p = PRESETS[state.species][e.target.value];
    if (!p) return;
    $("#icpCirc").value = fromCm(p[1]);
    $("#icpLen").value = fromCm(p[2]);
    renderResult();
  });

  ["#icpCirc", "#icpLen"].forEach((sel) => $(sel)?.addEventListener("input", renderResult));

  /* Breed table filter */
  $$("[data-filter]").forEach((btn) =>
    btn.addEventListener("click", () => {
      state.breedFilter = btn.dataset.filter;
      $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      renderBreedTable();
    })
  );

  /* Video Demo Switcher (Left: now playing, Right: other video) */
  function showGallery(key) {
    state.galKey = key === "dog" ? "dog" : "cat";
    const otherKey = state.galKey === "cat" ? "dog" : "cat";
    const cur = VIDEOS[state.galKey];
    const oth = VIDEOS[otherKey];
    const img = $("#icpGalImg");
    const vid = $("#icpGalVid");
    const tag = $("#icpGalTag");
    const cap = $("#icpGalCap");
    const thumbs = $("#icpGalThumbs");

    if (img) img.style.display = "none";
    if (vid) {
      vid.style.display = "block";
      vid.poster = cur.thumb;
      if (!vid.getAttribute("src") || !vid.getAttribute("src").includes(cur.src)) {
        vid.src = cur.src;
      }
      vid.play().catch(() => {});
    }

    if (tag) tag.textContent = cur.tag;
    if (cap) cap.textContent = cur.cap;
    if (thumbs) {
      thumbs.className = "icp-thumbs icp-thumbs--two";
      const playSvg = `<span class="icp-thumb-play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg></span>`;
      thumbs.innerHTML = [cur, oth]
        .map((v, i) => {
          const active = i === 0;
          return `<button type="button" aria-label="Play ${v.label}" aria-pressed="${active}" data-switch-vid="${v.key}">
            <img src="${v.thumb}" alt="${v.label}" loading="lazy" />
            ${playSvg}
            <span class="icp-thumb-lbl">${active ? "Now Playing · " : "Watch · "}${v.label}</span>
          </button>`;
        })
        .join("");
    }
    $$("[data-gal]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gal === state.galKey)));
  }

  $("#icpGalThumbs")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-switch-vid]");
    if (btn) showGallery(btn.dataset.switchVid);
  });
  $$("[data-gal]").forEach((btn) =>
    btn.addEventListener("click", () => showGallery(btn.dataset.gal))
  );

  /* FAQ Accordion */
  $("#icpFaqList")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".icp-faq-q");
    if (!btn) return;
    const item = btn.closest(".icp-faq-item");
    const isOpen = item.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });

  /* Contact form (opens mailto prefill cleanly + shows confirmation) */
  $("#icpContactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#icpMsgName").value.trim();
    const email = $("#icpMsgEmail").value.trim();
    const pet = $("#icpMsgPet").value.trim();
    const body = $("#icpMsgBody").value.trim();
    const msgEl = $("#icpFormMsg");
    const subject = encodeURIComponent(`ICARE-PET Sizing Inquiry from ${name}`);
    const content = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nPet / Muzzle: ${pet || "Not specified"}\n\nQuestion:\n${body}`
    );
    msgEl.classList.add("is-visible");
    msgEl.innerHTML = `Thank you, <strong>${name}</strong>. Your inquiry is ready to send to <strong>info@icare-pet.com</strong>. <a href="mailto:info@icare-pet.com?subject=${subject}&body=${content}" style="color:#165e55;font-weight:700;text-decoration:underline;">Open in your email app &rarr;</a>`;
  });

  /* Cart Drawer (Standalone preview mapped to official Shopify Variant IDs) */
  function addToCart(sku, qty = 1) {
    if (!PRODUCTS[sku]) return;
    cart[sku] = (cart[sku] || 0) + qty;
    renderCart();
  }

  function renderCart() {
    const entries = Object.entries(cart).filter(([, q]) => q > 0);
    const totalCount = entries.reduce((sum, [, q]) => sum + q, 0);
    const sub = entries.reduce((sum, [sku, q]) => sum + PRODUCTS[sku].price * q, 0);

    if ($("#icpCartCount")) $("#icpCartCount").textContent = String(totalCount);
    if ($("#icpSubTotal")) $("#icpSubTotal").textContent = `$${sub.toFixed(2)}`;
    if ($("#icpGrandTotal")) $("#icpGrandTotal").textContent = `$${sub.toFixed(2)}`;

    const itemsEl = $("#icpCartItems");
    const footEl = $("#icpCartFoot");
    if (!itemsEl || !footEl) return;

    if (!entries.length) {
      itemsEl.innerHTML = `
        <div class="icp-cart-empty">
          <p style="font-weight:700;color:#2a1b3d;margin-bottom:6px;">Your cart is empty</p>
          <p style="font-size:0.9rem;">Add the ICP-PNB5 Nebulizer ($65.00) or an official silicone mask ($28&ndash;$38) to preview your order.</p>
        </div>`;
      footEl.style.display = "none";
      return;
    }

    footEl.style.display = "block";
    itemsEl.innerHTML = entries
      .map(([sku, q]) => {
        const p = PRODUCTS[sku];
        return `
          <div class="icp-cart-item">
            <div class="icp-cart-thumb">
              <img src="${p.img}" alt="${p.name}" />
            </div>
            <div class="icp-cart-meta">
              <strong>${p.name}</strong>
              <span>${p.sku} &middot; $${p.price}.00 USD</span>
              <span style="font-size:11px;opacity:0.85;">Variant ID: ${p.variantId}</span>
            </div>
            <div class="icp-cart-controls">
              <div class="icp-qty">
                <button type="button" data-q="-1" data-sku="${sku}" aria-label="Decrease quantity">&minus;</button>
                <span>${q}</span>
                <button type="button" data-q="1" data-sku="${sku}" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="icp-remove-btn" data-remove="${sku}" aria-label="Remove ${p.name}">Remove</button>
            </div>
          </div>`;
      })
      .join("") + `<div class="icp-clear-row"><button type="button" class="icp-clear-btn" data-clear-cart>Clear all items</button></div>`;
  }

  function openCart() {
    $("#icpCartDrawerBg")?.classList.add("is-open");
  }
  function closeCart() {
    $("#icpCartDrawerBg")?.classList.remove("is-open");
  }

  $("#icpOpenCartBtn")?.addEventListener("click", openCart);
  $("#icpCloseCartBtn")?.addEventListener("click", closeCart);
  $("#icpCartDrawerBg")?.addEventListener("click", (e) => {
    if (e.target.id === "icpCartDrawerBg") closeCart();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const sku = add.dataset.add;
      addToCart(sku, 1);
      openCart();
      showToast(`Added ${PRODUCTS[sku].name} to cart`);
      return;
    }
    const bundle = e.target.closest("[data-add-bundle]");
    if (bundle) {
      const maskSku = bundle.dataset.addBundle;
      addToCart("ICP-PNB5", 1);
      addToCart(maskSku, 1);
      openCart();
      showToast(`Added Complete Kit (ICP-PNB5 + ${maskSku})`);
      return;
    }
    const rem = e.target.closest("[data-remove]");
    if (rem) {
      const sku = rem.dataset.remove;
      delete cart[sku];
      renderCart();
      showToast(`Removed ${PRODUCTS[sku]?.name || sku}`);
      return;
    }
    if (e.target.closest("[data-clear-cart]")) {
      Object.keys(cart).forEach((k) => delete cart[k]);
      renderCart();
      showToast("Cart cleared");
      return;
    }
    const qbtn = e.target.closest("[data-q]");
    if (qbtn) {
      const sku = qbtn.dataset.sku;
      const next = Math.max(0, (cart[sku] || 0) + Number(qbtn.dataset.q));
      if (next === 0) delete cart[sku];
      else cart[sku] = next;
      renderCart();
    }
  });

  $("#icpCheckoutBtn")?.addEventListener("click", () => {
    const entries = Object.entries(cart).filter(([, q]) => q > 0);
    if (!entries.length) return;
    const payload = entries.map(([sku, q]) => `${PRODUCTS[sku].variantId}:${q}`).join(",");
    const total = entries.reduce((sum, [sku, q]) => sum + PRODUCTS[sku].price * q, 0);
    const hint = $("#icpCheckoutHint");
    if (hint) {
      hint.innerHTML = `<strong>Ready for Shopify Cart Permalink:</strong><br/><code>/cart/${payload}</code><br/>Total: <strong>$${total.toFixed(2)} USD</strong> (Free US Shipping, 5&ndash;7 days).`;
    }
    showToast("Shopify cart permalink payload ready");
  });

  /* Initial mount */
  renderPresets();
  renderMasks(null);
  renderMeter(null);
  renderBreedTable();
  showGallery("cat", 0);
  renderCart();
})();
