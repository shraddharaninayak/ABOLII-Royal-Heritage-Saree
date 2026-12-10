/**
 * ABOLII | Royal Heritage Sarees — Sitewide E-Commerce Controller
 * Handles Collections Filtering/Sorting, Product Detail Pages, Gift Card,
 * Shopping Bag (Cart & Checkout), Wishlist Page, Account/Orders, Contact Form,
 * Quick View Modal, & Footer Newsletter across all pages.
 */
(function () {
  'use strict';

  var HEART_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20.5S3.5 15 3.5 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 2.8C20.5 15 12 20.5 12 20.5Z" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function getPrefix() {
    var path = window.location.pathname.replace(/\\/g, '/');
    return path.indexOf('/pages/') !== -1 ? '..' : '.';
  }

  function resolveAsset(rel) {
    if (!rel) return '';
    if (rel.indexOf('http') === 0 || rel.indexOf('data:') === 0) return rel;
    var m = rel.match(/(images|videos)\/(.+)$/i);
    var norm = m ? (m[1].toLowerCase() + '/' + m[2]) : rel.replace(/^(\.\.?\/)+/, '');
    return getPrefix() + '/' + norm;
  }

  function resolvePage(rel) {
    if (!rel) return '';
    if (rel.indexOf('http') === 0) return rel;
    var norm = rel.replace(/^(\.\.?\/)+/, '');
    if (norm.indexOf('pages/') === 0) norm = norm.slice(6);
    var p = getPrefix();
    if (p === '..') return './' + norm;
    return './pages/' + norm;
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('abolii-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'abolii-toast';
      el.className = 'abolii-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2600);
  }

  function dedupeWishlist(list) {
    if (!Array.isArray(list)) return [];
    var seen = {};
    var clean = [];
    list.forEach(function (it) {
      if (!it) return;
      var id = typeof it === 'string' ? it : String(it.id || '');
      if (!id || seen[id]) return;
      seen[id] = true;
      clean.push(it);
    });
    return clean;
  }

  function getWishlist() {
    try {
      var raw = localStorage.getItem('abolii_wishlist') || localStorage.getItem('iwish_items');
      var parsed = raw ? JSON.parse(raw) : [];
      return dedupeWishlist(parsed);
    } catch (e) {
      return [];
    }
  }

  function saveWishlist(list) {
    var clean = dedupeWishlist(list);
    try {
      var s = JSON.stringify(clean);
      localStorage.setItem('abolii_wishlist', s);
      localStorage.setItem('iwish_items', s);
    } catch (e) {}
    document.querySelectorAll('.iwish-counter, [data-iwish-counter]').forEach(function (el) {
      el.textContent = String(clean.length);
      if (el.hasAttribute('data-iwish-counter')) {
        el.setAttribute('data-iwish-counter', String(clean.length));
      }
    });
  }

  function getCart() {
    try {
      var raw = localStorage.getItem('abolii_cart');
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem('abolii_cart', JSON.stringify(cart));
    } catch (e) {}
    var qty = cart.reduce(function (acc, item) {
      return acc + Number(item.qty || item.quantity || 1);
    }, 0);
    document.querySelectorAll('.cart-bubble__text-count').forEach(function (el) {
      el.textContent = String(qty);
    });
    var srStatus = document.querySelector('#cart-bubble-text .visually-hidden');
    if (srStatus) srStatus.textContent = 'Total items in shopping bag: ' + qty;
  }

  function formatINR(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN');
  }

  function parsePriceNum(priceStr) {
    if (typeof priceStr === 'number') return priceStr;
    var n = parseInt(String(priceStr || '0').replace(/[^0-9]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }

  function syncWishButtons() {
    var list = getWishlist();
    var ids = list.map(function (it) {
      return typeof it === 'string' ? it : String(it.id || '');
    });
    document.querySelectorAll('.abolii-wish-btn[data-product-id]').forEach(function (btn) {
      var active = ids.indexOf(btn.getAttribute('data-product-id')) !== -1;
      btn.classList.toggle('is-wishlisted', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function lookupCatalogProduct(id) {
    if (!window.ABOLII_CATALOG || !window.ABOLII_CATALOG.products) return null;
    return window.ABOLII_CATALOG.products.find(function (p) { return p.id === id; }) || null;
  }

  function addItemToCart(item) {
    var cart = getCart();
    var catItem = lookupCatalogProduct(item.id);
    var compareNum = Number(item.compareAtNum || 0);
    if (!compareNum && catItem && catItem.compareAtPrice) {
      compareNum = parsePriceNum(catItem.compareAtPrice);
    }
    var existing = cart.find(function (c) {
      return c.id === item.id && c.colour === item.colour;
    });
    if (existing) {
      existing.qty = Number(existing.qty || 1) + Number(item.qty || 1);
      if (compareNum && !existing.compareAtNum) existing.compareAtNum = compareNum;
    } else {
      cart.push({
        id: item.id,
        title: item.title,
        price: item.price,
        priceNum: item.priceNum || parsePriceNum(item.price),
        compareAtNum: compareNum,
        colour: item.colour || 'Standard',
        image: item.image,
        url: item.url,
        qty: Number(item.qty || 1)
      });
    }
    saveCart(cart);
    showToast(item.title + ' added to Shopping Bag');
  }

  function toggleWishlistItem(item) {
    var list = getWishlist();
    var idx = list.findIndex(function (w) {
      return (typeof w === 'string' ? w : String(w.id || '')) === item.id;
    });
    if (idx !== -1) {
      list.splice(idx, 1);
      saveWishlist(list);
      syncWishButtons();
      showToast(item.title + ' removed from Wishlist');
      return false;
    } else {
      list.push(item);
      saveWishlist(list);
      syncWishButtons();
      showToast(item.title + ' saved to Wishlist');
      return true;
    }
  }

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderProductCardHtml(p) {
    var pUrl = resolvePage('nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(p.id));
    var primary = resolveAsset(p.images[0]);
    var secondary = resolveAsset(p.images[1] || p.images[0]);
    var swatchesHtml = (p.swatches || []).map(function (sw, idx) {
      return '<button type="button" class="abolii-swatch-dot' + (idx === 0 ? ' is-active' : '') + '" style="background-color:' + sw.hex + ';" aria-label="' + escHtml(sw.name) + '" title="' + escHtml(sw.name) + '" data-colour="' + escHtml(sw.name) + '" data-image="' + resolveAsset(sw.image) + '"></button>';
    }).join('');
    return (
      '<article class="abolii-product-card" data-product-id="' + escHtml(p.id) + '" data-product-title="' + escHtml(p.name) + '" data-product-price="' + escHtml(p.price) + '" data-product-craft="' + escHtml(p.craft) + '" data-default-colour="' + escHtml(p.colour) + '" data-product-image="' + escHtml(primary) + '" data-product-desc="' + escHtml(p.description) + '" data-product-url="' + escHtml(pUrl) + '">' +
        '<div class="abolii-product-card__media">' +
          '<a href="' + escHtml(pUrl) + '" aria-label="' + escHtml(p.name) + '">' +
            '<img class="abolii-img-primary" src="' + escHtml(primary) + '" alt="' + escHtml(p.name) + '" loading="eager" width="896" height="1120">' +
            '<img class="abolii-img-secondary" src="' + escHtml(secondary) + '" alt="' + escHtml(p.name) + ' weave close-up" loading="eager" width="896" height="1120">' +
          '</a>' +
          '<button type="button" class="abolii-wish-btn" data-product-id="' + escHtml(p.id) + '" aria-label="Save ' + escHtml(p.name) + ' to wishlist" aria-pressed="false">' + HEART_SVG + '</button>' +
        '</div>' +
        '<div class="abolii-product-card__info">' +
          '<a href="' + escHtml(pUrl) + '" class="abolii-product-card__title">' + escHtml(p.name) + '</a>' +
          '<span class="abolii-product-card__price">' + escHtml(p.price) + '</span>' +
        '</div>' +
        '<div class="abolii-product-card__swatches">' + swatchesHtml + '</div>' +
        '<div class="abolii-product-card__actions">' +
          '<div class="abolii-action-btns">' +
            '<button type="button" class="abolii-link-btn" data-abolii-quickview="true">Quick View</button>' +
            '<button type="button" class="abolii-link-btn" data-abolii-add-bag="true">Add to Bag</button>' +
          '</div>' +
          '<span class="abolii-variants-label">+' + (p.swatches ? p.swatches.length : 1) + ' Colours</span>' +
        '</div>' +
      '</article>'
    );
  }

  /* =========================================================================
     1. Collection / Catalog Filtering & Sorting Controller
     ========================================================================= */
  function initCollectionPage() {
    var rootEl = document.getElementById('abolii-collection-root');
    if (!rootEl || !window.ABOLII_CATALOG) return;

    var params = new URLSearchParams(window.location.search);
    var urlCat = (params.get('category') || '').toLowerCase();
    var urlCol = (params.get('collection') || '').toLowerCase();
    var urlQ = (params.get('q') || '').trim().toLowerCase();
    var defaultFilter = rootEl.getAttribute('data-default-filter') || 'all';
    var activeFilter = urlCat || urlCol || defaultFilter;

    var titleEl = document.getElementById('abolii-col-title');
    var eyebrowEl = document.getElementById('abolii-col-eyebrow');
    var descEl = document.getElementById('abolii-col-desc');
    var crumbEl = document.getElementById('abolii-col-crumb');
    var gridEl = document.getElementById('abolii-catalog-grid');
    var countEl = document.getElementById('abolii-result-count');
    var sortEl = document.getElementById('abolii-sort-select');
    var pillsWrap = document.getElementById('abolii-filter-pills');

    var meta = window.ABOLII_CATALOG.categories[activeFilter] || window.ABOLII_CATALOG.categories[defaultFilter] || window.ABOLII_CATALOG.categories['all'];

    if (urlQ) {
      if (titleEl) titleEl.textContent = 'Search: "' + params.get('q') + '"';
      if (eyebrowEl) eyebrowEl.textContent = 'ABOLII Search Results';
      if (descEl) descEl.textContent = 'Matching handwoven sarees and heritage drapes from our collection.';
      if (crumbEl) crumbEl.textContent = 'Search';
    } else if (meta) {
      if (titleEl) titleEl.textContent = meta.title;
      if (eyebrowEl) eyebrowEl.textContent = meta.eyebrow;
      if (descEl) descEl.textContent = meta.description;
      if (crumbEl) crumbEl.textContent = meta.title;
    }

    var filterOptions = [
      { key: 'all', label: 'All Sarees' },
      { key: 'banarasi-sarees', label: 'Banarasi' },
      { key: 'kanjivaram-sarees', label: 'Kanjivaram' },
      { key: 'silk-sarees', label: 'Pure Silk' },
      { key: 'handloom-sarees', label: 'Handloom' },
      { key: 'organza-sarees', label: 'Organza' },
      { key: 'cotton-sarees', label: 'Cotton' },
      { key: 'bridal-sarees', label: 'Bridal' },
      { key: 'festive-sarees', label: 'Festive' }
    ];

    if (pillsWrap) {
      pillsWrap.innerHTML = filterOptions.map(function (opt) {
        var cls = (opt.key === activeFilter) ? ' is-active' : '';
        return '<button type="button" class="abolii-pill' + cls + '" data-filter-key="' + opt.key + '">' + opt.label + '</button>';
      }).join('');
    }

    function filterProducts() {
      var list = window.ABOLII_CATALOG.products.slice();
      if (urlQ) {
        list = list.filter(function (p) {
          var hay = (p.name + ' ' + p.craft + ' ' + p.fabric + ' ' + p.colour + ' ' + p.description + ' ' + p.categories.join(' ') + ' ' + p.collections.join(' ')).toLowerCase();
          return hay.indexOf(urlQ) !== -1;
        });
      } else if (activeFilter && activeFilter !== 'all') {
        if (activeFilter === 'new-arrivals') {
          list = list.filter(function (p) { return p.isNew; });
        } else if (activeFilter === 'restocked') {
          list = list.filter(function (p) { return p.isRestocked; });
        } else if (activeFilter === 'archive-edit' || activeFilter === 'sale') {
          list = list.filter(function (p) { return p.onSale || p.compareAtPrice; });
        } else {
          list = list.filter(function (p) {
            return p.category === activeFilter ||
              (p.categories && p.categories.indexOf(activeFilter) !== -1) ||
              (p.collections && p.collections.indexOf(activeFilter) !== -1);
          });
        }
      }

      var sortMode = sortEl ? sortEl.value : 'featured';
      if (sortMode === 'price-asc') {
        list.sort(function (a, b) { return a.priceNum - b.priceNum; });
      } else if (sortMode === 'price-desc') {
        list.sort(function (a, b) { return b.priceNum - a.priceNum; });
      } else if (sortMode === 'newest') {
        list.sort(function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0); });
      }
      return list;
    }

    function renderGrid() {
      var items = filterProducts();
      if (countEl) countEl.textContent = items.length + (items.length === 1 ? ' Saree' : ' Sarees');
      if (!gridEl) return;
      if (items.length === 0) {
        gridEl.innerHTML =
          '<div style="grid-column:1/-1; text-align:center; padding:56px 16px;">' +
          '<p style="font-size:15px; color:#5A4F52; margin-bottom:18px;">No sarees match your current selection.</p>' +
          '<button type="button" class="abolii-pill is-active" data-filter-key="all">View All Sarees</button>' +
          '</div>';
      } else {
        gridEl.innerHTML = items.map(renderProductCardHtml).join('');
      }
      syncWishButtons();
    }

    if (pillsWrap) {
      pillsWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-filter-key]');
        if (!btn) return;
        urlQ = '';
        activeFilter = btn.getAttribute('data-filter-key');
        pillsWrap.querySelectorAll('.abolii-pill').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        var m = window.ABOLII_CATALOG.categories[activeFilter] || window.ABOLII_CATALOG.categories['all'];
        if (titleEl) titleEl.textContent = m.title;
        if (eyebrowEl) eyebrowEl.textContent = m.eyebrow;
        if (descEl) descEl.textContent = m.description;
        if (crumbEl) crumbEl.textContent = m.title;
        renderGrid();
      });
    }

    document.addEventListener('click', function (e) {
      var resetBtn = e.target.closest('#abolii-catalog-grid [data-filter-key="all"]');
      if (resetBtn && pillsWrap) {
        var allBtn = pillsWrap.querySelector('[data-filter-key="all"]');
        if (allBtn) allBtn.click();
      }
    });

    if (sortEl) sortEl.addEventListener('change', renderGrid);
    document.addEventListener('abolii:storefront-ready', renderGrid);
    renderGrid();
  }

  /* =========================================================================
     2. Product Detail Page Controller
     ========================================================================= */
  function initProductDetailPage() {
    var rootEl = document.getElementById('abolii-pdp-root');
    if (!rootEl || !window.ABOLII_CATALOG) return;

    var params = new URLSearchParams(window.location.search);
    var itemId = params.get('item') || 'abolii-banarasi-01';
    var product = window.ABOLII_CATALOG.products.find(function (p) {
      return p.id === itemId || p.slug === itemId;
    }) || window.ABOLII_CATALOG.products[0];

    var galleryEl = document.getElementById('abolii-pdp-gallery');
    var crumbCatEl = document.getElementById('abolii-pdp-crumb-cat');
    var crumbNameEl = document.getElementById('abolii-pdp-crumb-name');
    var titleEl = document.getElementById('abolii-pdp-title');
    var kickerEl = document.getElementById('abolii-pdp-craft');
    var priceEl = document.getElementById('abolii-pdp-price');
    var descEl = document.getElementById('abolii-pdp-desc');
    var swatchesEl = document.getElementById('abolii-pdp-swatches');
    var activeColourLabel = document.getElementById('abolii-pdp-colour-name');
    var specsEl = document.getElementById('abolii-pdp-specs');
    var addBtn = document.getElementById('abolii-pdp-add');
    var wishBtn = document.getElementById('abolii-pdp-wish');
    var relatedEl = document.getElementById('abolii-pdp-related');

    var selectedColour = (product.swatches && product.swatches[0]) ? product.swatches[0].name : product.colour;
    var selectedImage = resolveAsset(product.images[0]);

    document.title = product.name + ' | ABOLII — Royal Heritage Sarees';
    if (kickerEl) kickerEl.textContent = product.craft;
    if (titleEl) titleEl.textContent = product.name;
    if (priceEl) priceEl.textContent = product.price;
    if (descEl) descEl.textContent = product.description;
    if (crumbNameEl) crumbNameEl.textContent = product.name;
    var catMeta = window.ABOLII_CATALOG.categories[product.category];
    if (crumbCatEl && catMeta) {
      crumbCatEl.textContent = catMeta.title;
      crumbCatEl.href = resolvePage('all.html?category=' + product.category);
    }

    if (galleryEl) {
      galleryEl.innerHTML = product.images.map(function (img, idx) {
        return '<div class="abolii-pdp-gallery-item"><img src="' + resolveAsset(img) + '" alt="' + escHtml(product.name) + ' view ' + (idx + 1) + '" loading="eager"></div>';
      }).join('');
    }

    if (activeColourLabel) activeColourLabel.textContent = selectedColour;
    if (swatchesEl && product.swatches) {
      swatchesEl.innerHTML = product.swatches.map(function (sw, idx) {
        return '<button type="button" class="abolii-swatch-dot' + (idx === 0 ? ' is-active' : '') + '" style="width:18px;height:18px;background-color:' + sw.hex + ';" title="' + escHtml(sw.name) + '" data-colour="' + escHtml(sw.name) + '" data-image="' + resolveAsset(sw.image) + '"></button>';
      }).join('');
      swatchesEl.addEventListener('click', function (e) {
        var sw = e.target.closest('.abolii-swatch-dot');
        if (!sw) return;
        swatchesEl.querySelectorAll('.abolii-swatch-dot').forEach(function (b) { b.classList.remove('is-active'); });
        sw.classList.add('is-active');
        selectedColour = sw.getAttribute('data-colour');
        selectedImage = sw.getAttribute('data-image') || selectedImage;
        if (activeColourLabel) activeColourLabel.textContent = selectedColour;
        var firstImg = galleryEl ? galleryEl.querySelector('img') : null;
        if (firstImg) firstImg.src = selectedImage;
      });
    }

    if (specsEl) {
      var rows = [
        ['Fabric', product.fabric],
        ['Colour', selectedColour],
        ['Weave Details', product.weaveDetails],
        ['Occasion', product.occasion],
        ['Saree Length', product.length],
        ['Care', product.care],
        ['Availability', product.availability],
        ['Shipping', product.shipping]
      ];
      specsEl.innerHTML = rows.map(function (r) {
        return '<div class="abolii-pdp-spec-row"><span class="abolii-pdp-spec-label">' + escHtml(r[0]) + '</span><span class="abolii-pdp-spec-val">' + escHtml(r[1]) + '</span></div>';
      }).join('');
    }

    if (addBtn) {
      addBtn.addEventListener('click', function () {
        addItemToCart({
          id: product.id,
          title: product.name,
          price: product.price,
          priceNum: product.priceNum,
          colour: selectedColour,
          image: selectedImage,
          url: window.location.href,
          qty: 1
        });
      });
    }

    if (wishBtn) {
      wishBtn.addEventListener('click', function () {
        toggleWishlistItem({
          id: product.id,
          title: product.name,
          price: product.price,
          colour: selectedColour,
          image: selectedImage,
          desc: product.description,
          url: './nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(product.id)
        });
      });
    }

    if (relatedEl) {
      var rel = window.ABOLII_CATALOG.products.filter(function (p) { return p.id !== product.id; }).slice(0, 4);
      relatedEl.innerHTML = rel.map(renderProductCardHtml).join('');
      syncWishButtons();
    }
  }

  /* =========================================================================
     3. Gift Card Page Controller
     ========================================================================= */
  function initGiftCardPage() {
    var rootEl = document.getElementById('abolii-giftcard-root');
    if (!rootEl) return;

    var selectedAmount = 10000;
    var priceEl = document.getElementById('abolii-gc-price');
    var noteEl = document.getElementById('abolii-gc-note');
    var pillsWrap = document.getElementById('abolii-gc-amounts');
    var addBtn = document.getElementById('abolii-gc-add');
    var wishBtn = document.getElementById('abolii-gc-wish');

    if (pillsWrap) {
      pillsWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-gc-amount]');
        if (!btn) return;
        selectedAmount = Number(btn.getAttribute('data-gc-amount'));
        pillsWrap.querySelectorAll('.abolii-pill').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        if (priceEl) priceEl.textContent = formatINR(selectedAmount);
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', function () {
        var msg = noteEl && noteEl.value.trim() ? (' • Note: ' + noteEl.value.trim()) : '';
        addItemToCart({
          id: 'abolii-gift-card-' + selectedAmount,
          title: 'ABOLII Digital Heirloom Gift Card (' + formatINR(selectedAmount) + ')',
          price: formatINR(selectedAmount),
          priceNum: selectedAmount,
          colour: formatINR(selectedAmount) + msg,
          image: resolveAsset('images/abolii-gift-card.jpg'),
          url: resolvePage('atticus-finch-clothing-gift-card.html'),
          qty: 1
        });
      });
    }

    if (wishBtn) {
      wishBtn.addEventListener('click', function () {
        toggleWishlistItem({
          id: 'abolii-gift-card-' + selectedAmount,
          title: 'ABOLII Digital Heirloom Gift Card',
          price: formatINR(selectedAmount),
          colour: formatINR(selectedAmount),
          image: resolveAsset('images/abolii-gift-card.jpg'),
          url: './atticus-finch-clothing-gift-card.html'
        });
      });
    }
  }

  function readCookieValue(name) {
    try {
      var parts = document.cookie ? document.cookie.split(';') : [];
      for (var i = 0; i < parts.length; i++) {
        var idx = parts[i].indexOf('=');
        if (idx === -1) continue;
        var k = parts[i].slice(0, idx).trim();
        if (k === name) return decodeURIComponent(parts[i].slice(idx + 1).trim());
      }
    } catch (e) {}
    return '';
  }

  async function ensureCsrfToken() {
    var tok = readCookieValue('abolii_csrf') || (STOREFRONT_CACHE && STOREFRONT_CACHE.csrfToken) || '';
    if (tok) return tok;
    try {
      var r = await fetch('/api/csrf-token', { method: 'GET', credentials: 'same-origin' });
      var d = await r.json().catch(function () { return {}; });
      return readCookieValue('abolii_csrf') || d.csrfToken || '';
    } catch (e) {
      return '';
    }
  }

  async function apiFetch(path, opts) {
    var baseOpts = opts || {};
    var method = String(baseOpts.method || 'GET').toUpperCase();
    var headers = Object.assign({ 'Content-Type': 'application/json' }, baseOpts.headers || {});
    if (method !== 'GET' && method !== 'HEAD') {
      var csrfTok = await ensureCsrfToken();
      if (csrfTok) headers['X-CSRF-Token'] = csrfTok;
    }
    var reqOpts = Object.assign({
      method: method,
      credentials: 'same-origin'
    }, baseOpts, { headers: headers });
    var res = await fetch(path, reqOpts);
    var text = await res.text();
    var data = {};
    try { data = text ? JSON.parse(text) : {}; } catch (e) {}
    if (!res.ok) {
      var err = new Error(data.error || ('Request failed (' + res.status + ')'));
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function statusBadgeClass(status) {
    var s = String(status || '').toUpperCase();
    if (s === 'PAID' || s === 'CONFIRMED' || s === 'PLACED' || s === 'DELIVERED') return 'is-paid';
    if (s === 'FAILED' || s === 'PAYMENT_FAILED' || s === 'PAYMENT FAILED' || s === 'CANCEL_REQUESTED' || s === 'CANCEL REQUESTED' || s === 'CANCELLED') return 'is-failed';
    if (s.indexOf('PENDING') >= 0 || s.indexOf('REQUESTED') >= 0 || s === 'PROCESSING' || s === 'SHIPPED' || s === 'OUT FOR DELIVERY') return 'is-pending';
    return '';
  }

  var STOREFRONT_CACHE = null;

  function applyContentBlocksToDom(blocks) {
    if (!blocks) return;
    document.querySelectorAll('[data-abolii-block]').forEach(function (el) {
      var k = el.getAttribute('data-abolii-block');
      if (k && Object.prototype.hasOwnProperty.call(blocks, k)) {
        el.textContent = blocks[k];
      }
    });
    if (blocks.support_phone) {
      document.querySelectorAll('[data-abolii-phone-link]').forEach(function (a) {
        a.href = 'tel:' + String(blocks.support_phone).replace(/[^+\d]/g, '');
      });
    }
    if (blocks.support_whatsapp) {
      var waNum = String(blocks.support_whatsapp).replace(/[^\d]/g, '');
      if (waNum.length === 10) waNum = '91' + waNum;
      document.querySelectorAll('[data-abolii-wa-link]').forEach(function (a) {
        a.href = 'https://wa.me/' + waNum;
      });
    }
    if (blocks.support_email) {
      document.querySelectorAll('[data-abolii-email-link]').forEach(function (a) {
        a.href = 'mailto:' + blocks.support_email;
      });
    }
    if (blocks.social_instagram) {
      document.querySelectorAll('[data-abolii-ig-link]').forEach(function (a) {
        a.href = blocks.social_instagram;
      });
    }
  }

  async function hydrateStorefrontFromDb() {
    try {
      var data = await apiFetch('/api/storefront/bootstrap');
      STOREFRONT_CACHE = data;
      window.ABOLII_LIVE_STORE = data;
      if (window.ABOLII_CATALOG && Array.isArray(data.products) && data.products.length) {
        window.ABOLII_CATALOG.products = data.products;
        if (Array.isArray(data.categories) && data.categories.length) {
          var catsMap = {};
          data.categories.forEach(function (c) {
            catsMap[c.slug] = {
              title: c.title,
              eyebrow: c.eyebrow || '',
              description: c.description || '',
              thumb: c.thumb || ''
            };
          });
          window.ABOLII_CATALOG.categories = catsMap;
        }
      }
      applyContentBlocksToDom(data.contentBlocks || {});
      document.dispatchEvent(new CustomEvent('abolii:storefront-ready', { detail: data }));
      return data;
    } catch (e) {
      return null;
    }
  }

  /* =========================================================================
     4. Shopping Bag (Cart, Coupon, Delivery Options, Billing & Payment)
     ========================================================================= */
  function initCartPage() {
    var rootEl = document.getElementById('abolii-cart-root');
    if (!rootEl) return;

    var COUPONS = {
      'ABOLII10': { label: '10% Royal Patron Savings (up to ₹5,000)', type: 'percent', value: 10, max: 5000, minSubtotal: 0 },
      'HERITAGE1500': { label: '₹1,500 Festive Craft Privilege', type: 'flat', value: 1500, max: 1500, minSubtotal: 20000 },
      'WELCOME500': { label: '₹500 Welcome Privilege', type: 'flat', value: 500, max: 500, minSubtotal: 0 }
    };

    var DELIVERY_OPTIONS = [
      { id: 'standard', label: 'Standard Insured Delivery', sub: '5–7 Business Days · Complimentary above ₹15,000' },
      { id: 'express', label: 'Express Priority Air Dispatch', sub: '2–3 Business Days · Insured Heirloom Box (₹450)' },
      { id: 'salon', label: 'Boutique Atelier Pickup', sub: 'Mumbai / Delhi Salon · Ready in 24 Hours (Free)' }
    ];

    var PAYMENT_METHODS = [
      { id: 'UPI', label: 'UPI (GPay / PhonePe / BHIM)', sub: 'Instant payment via Razorpay' },
      { id: 'CARD', label: 'Credit / Debit Cards', sub: 'Visa, Mastercard, RuPay & Amex' },
      { id: 'NETBANKING', label: 'Net Banking', sub: 'All major Indian banks supported' },
      { id: 'COD', label: 'Cash on Delivery (COD)', sub: 'Available for orders up to ₹50,000' }
    ];

    var FREE_SHIPPING_THRESHOLD = 15000;
    var STANDARD_SHIPPING_FEE = 250;
    var EXPRESS_SHIPPING_FEE = 450;
    var COD_MAX_AMOUNT = 50000;

    function syncStoreConfig(store) {
      if (!store) return;
      if (Array.isArray(store.coupons)) {
        var nextCoupons = {};
        store.coupons.forEach(function (c) {
          nextCoupons[String(c.code || '').toUpperCase()] = {
            label: c.label,
            type: c.discount_type || 'percent',
            value: Number(c.value || 0),
            max: Number(c.max_discount || 0),
            minSubtotal: Number(c.min_subtotal || 0)
          };
        });
        COUPONS = nextCoupons;
      }
      if (store.shippingSettings) {
        var ss = store.shippingSettings;
        FREE_SHIPPING_THRESHOLD = Number(ss.free_shipping_threshold || 15000);
        STANDARD_SHIPPING_FEE = Number(ss.standard_fee != null ? ss.standard_fee : 250);
        EXPRESS_SHIPPING_FEE = Number(ss.express_fee != null ? ss.express_fee : 450);
        COD_MAX_AMOUNT = Number(ss.cod_max_limit || 50000);
        DELIVERY_OPTIONS[0].sub = (ss.delivery_window_india || '3–7 Business Days') + ' · Complimentary above ' + formatINR(FREE_SHIPPING_THRESHOLD);
        DELIVERY_OPTIONS[1].sub = '2–3 Business Days · Insured Heirloom Box (' + formatINR(EXPRESS_SHIPPING_FEE) + ')';
        PAYMENT_METHODS[3].sub = 'Available for orders up to ' + formatINR(COD_MAX_AMOUNT);
      }
      renderCart();
    }

    if (STOREFRONT_CACHE) syncStoreConfig(STOREFRONT_CACHE);
    document.addEventListener('abolii:storefront-ready', function (ev) { syncStoreConfig(ev.detail); });

    var couponErrorMsg = '';
    var checkoutOpen = false;
    var formErrorMsg = '';
    var submittingOrder = false;
    var sessionUser = null;
    var savedAddresses = [];
    var selectedAddrId = 'new';

    var draft = {
      customerName: '',
      mobile: '',
      email: '',
      shipLabel: 'Home',
      shipLine1: '',
      shipCity: '',
      shipState: '',
      shipPincode: '',
      sameAsShipping: true,
      billLine1: '',
      billCity: '',
      billState: '',
      billPincode: '',
      deliveryOption: 'standard',
      paymentMethod: 'UPI',
      saveAddress: true
    };

    function getCouponCode() {
      try {
        return (localStorage.getItem('abolii_coupon') || '').trim().toUpperCase();
      } catch (e) {
        return '';
      }
    }

    function setCouponCode(code) {
      try {
        if (code) localStorage.setItem('abolii_coupon', code);
        else localStorage.removeItem('abolii_coupon');
      } catch (e) {}
    }

    function computeShipping(subtotal, deliveryOption) {
      if (subtotal <= 0) return 0;
      if (deliveryOption === 'salon') return 0;
      if (deliveryOption === 'express') return EXPRESS_SHIPPING_FEE;
      return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    }

    function computeTotals(cart, couponCode) {
      var subtotal = 0;
      var productDiscount = 0;
      cart.forEach(function (item) {
        var unit = item.priceNum || parsePriceNum(item.price);
        var q = Number(item.qty || 1);
        subtotal += unit * q;
        var catItem = lookupCatalogProduct(item.id);
        var comp = Number(item.compareAtNum || 0);
        if (!comp && catItem && catItem.compareAtPrice) {
          comp = parsePriceNum(catItem.compareAtPrice);
        }
        if (comp > unit) {
          productDiscount += (comp - unit) * q;
        }
      });

      var couponDiscount = 0;
      var appliedCoupon = couponCode && COUPONS[couponCode] ? COUPONS[couponCode] : null;
      if (appliedCoupon && subtotal >= appliedCoupon.minSubtotal) {
        if (appliedCoupon.type === 'percent') {
          couponDiscount = Math.min(appliedCoupon.max, Math.round((subtotal * appliedCoupon.value) / 100));
        } else {
          couponDiscount = Math.min(subtotal, appliedCoupon.value);
        }
      } else if (appliedCoupon && subtotal < appliedCoupon.minSubtotal) {
        appliedCoupon = null;
      }

      var afterDiscount = Math.max(0, subtotal - couponDiscount);
      var shipping = computeShipping(subtotal, draft.deliveryOption);
      var finalTotal = afterDiscount + shipping;

      return {
        subtotal: subtotal,
        productDiscount: productDiscount,
        couponDiscount: couponDiscount,
        appliedCoupon: appliedCoupon,
        couponCode: appliedCoupon ? couponCode : '',
        shipping: shipping,
        finalTotal: finalTotal
      };
    }

    function applyAddressToDraft(addr) {
      if (!addr) return;
      draft.shipLabel = addr.label || 'Saved';
      draft.shipLine1 = addr.line1 || '';
      draft.shipCity = addr.city || '';
      draft.shipState = addr.state || '';
      draft.shipPincode = addr.pincode || '';
      if (!draft.customerName && addr.full_name) draft.customerName = addr.full_name;
      if (!draft.mobile && addr.mobile) draft.mobile = addr.mobile;
    }

    function syncDraftFromDom() {
      var map = [
        ['abolii-co-name', 'customerName'],
        ['abolii-co-mobile', 'mobile'],
        ['abolii-co-email', 'email'],
        ['abolii-co-line1', 'shipLine1'],
        ['abolii-co-city', 'shipCity'],
        ['abolii-co-state', 'shipState'],
        ['abolii-co-pincode', 'shipPincode'],
        ['abolii-co-bill-line1', 'billLine1'],
        ['abolii-co-bill-city', 'billCity'],
        ['abolii-co-bill-state', 'billState'],
        ['abolii-co-bill-pincode', 'billPincode']
      ];
      map.forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) draft[pair[1]] = el.value;
      });
      var sameEl = document.getElementById('abolii-co-same-billing');
      if (sameEl) draft.sameAsShipping = !!sameEl.checked;
      var saveAddrEl = document.getElementById('abolii-co-save-addr');
      if (saveAddrEl) draft.saveAddress = !!saveAddrEl.checked;
    }

    function validateCheckoutDraft(totals) {
      var name = String(draft.customerName || '').trim();
      var mobileClean = String(draft.mobile || '').replace(/[\s\-+]/g, '').replace(/^91(?=\d{10}$)/, '');
      var email = String(draft.email || '').trim();
      var line1 = String(draft.shipLine1 || '').trim();
      var city = String(draft.shipCity || '').trim();
      var state = String(draft.shipState || '').trim();
      var pin = String(draft.shipPincode || '').trim();

      if (name.length < 2) return 'Please enter the customer full name.';
      if (!/^[6-9]\d{9}$/.test(mobileClean)) return 'Please enter a valid 10-digit Indian mobile number.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email address.';
      if (line1.length < 5) return 'Please enter your complete street / house / apartment shipping address.';
      if (city.length < 2) return 'Please enter your shipping city.';
      if (state.length < 2) return 'Please enter your shipping state.';
      if (!/^\d{6}$/.test(pin)) return 'Please enter a valid 6-digit shipping pincode.';

      if (!draft.sameAsShipping) {
        if (String(draft.billLine1 || '').trim().length < 5) return 'Please enter your complete billing street address.';
        if (String(draft.billCity || '').trim().length < 2) return 'Please enter your billing city.';
        if (String(draft.billState || '').trim().length < 2) return 'Please enter your billing state.';
        if (!/^\d{6}$/.test(String(draft.billPincode || '').trim())) return 'Please enter a valid 6-digit billing pincode.';
      }

      if (draft.paymentMethod === 'COD' && totals.finalTotal > COD_MAX_AMOUNT) {
        return 'Cash on Delivery is available only for orders up to ₹50,000. Please select UPI, Card, or Net Banking.';
      }

      return '';
    }

    function renderOrderConfirmation(order) {
      checkoutOpen = false;
      var addr = order.shippingAddress || {};
      var bill = order.billingAddress || {};
      var itemsHtml = (order.items || []).map(function (it) {
        return (
          '<div style="display:flex; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px solid rgba(30,24,26,0.08); font-size:13px; text-align:left;">' +
            '<div style="display:flex; gap:10px; align-items:center;">' +
              '<img src="' + escHtml(resolveAsset(it.image || 'images/abolii-col-banarasi.jpg')) + '" alt="' + escHtml(it.title) + '" style="width:48px; height:60px; object-fit:cover; background:#EDE3D5;">' +
              '<div><strong>' + escHtml(it.title) + '</strong><div style="font-size:11.5px; color:#5A4F52;">Colour: ' + escHtml(it.colour || 'Classic') + ' &middot; Qty: ' + Number(it.qty || 1) + '</div></div>' +
            '</div>' +
            '<strong style="white-space:nowrap;">' + escHtml(formatINR(Number(it.lineTotal || (it.priceNum * (it.qty || 1))))) + '</strong>' +
          '</div>'
        );
      }).join('');

      rootEl.innerHTML =
        '<div class="abolii-form-box" style="max-width:760px;">' +
          '<div style="text-align:center; padding-bottom:20px; border-bottom:1px solid rgba(176,141,87,0.3);">' +
            '<p style="font-size:11px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:#6B1D2F; margin:0 0 8px;">Order Confirmation</p>' +
            '<h2 style="font-size:22px; text-transform:uppercase; margin:0 0 10px;">Thank You, ' + escHtml(order.customerName) + '</h2>' +
            '<p style="font-size:13.5px; color:#5A4F52; margin:0 0 12px;">Order Reference <strong>' + escHtml(order.orderNo) + '</strong> &middot; Tracking ID <strong>' + escHtml(order.trackingCode || 'Assigned') + '</strong></p>' +
            '<div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">' +
              '<span class="abolii-badge ' + statusBadgeClass(order.orderStatus) + '">Order: ' + escHtml(order.orderStatus) + '</span>' +
              '<span class="abolii-badge ' + statusBadgeClass(order.paymentStatus) + '">Payment: ' + escHtml(order.paymentMethod) + ' (' + escHtml(order.paymentStatus) + ')</span>' +
            '</div>' +
            (order.razorpayPaymentId ? '<p style="font-size:11.5px; color:#5A4F52; margin:10px 0 0;">Razorpay Payment Ref: <code>' + escHtml(order.razorpayPaymentId) + '</code></p>' : '') +
          '</div>' +
          '<div style="margin-top:18px;">' + itemsHtml + '</div>' +
          '<div style="margin-top:16px; display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:16px; font-size:12.5px; color:#5A4F52;">' +
            '<div style="background:#FFFFFF; border:1px solid rgba(176,141,87,0.22); padding:14px;">' +
              '<strong style="display:block; font-size:11px; letter-spacing:0.08em; text-transform:uppercase; color:#1E181A; margin-bottom:6px;">Shipping Address</strong>' +
              escHtml(order.customerName) + '<br>' + escHtml(order.customerMobile) + '<br>' +
              escHtml(addr.line1 || '') + '<br>' + escHtml((addr.city || '') + ', ' + (addr.state || '') + ' ' + (addr.pincode || '')) +
            '</div>' +
            '<div style="background:#FFFFFF; border:1px solid rgba(176,141,87,0.22); padding:14px;">' +
              '<strong style="display:block; font-size:11px; letter-spacing:0.08em; text-transform:uppercase; color:#1E181A; margin-bottom:6px;">Billing &amp; Summary</strong>' +
              escHtml(bill.line1 || addr.line1 || '') + '<br>' + escHtml((bill.city || addr.city || '') + ', ' + (bill.state || addr.state || '') + ' ' + (bill.pincode || addr.pincode || '')) +
              '<div style="margin-top:8px; padding-top:8px; border-top:1px solid rgba(30,24,26,0.08);">' +
                'Subtotal: ' + escHtml(formatINR(order.subtotal)) + '<br>' +
                (order.couponDiscount > 0 ? 'Discount (' + escHtml(order.couponCode) + '): &minus;' + escHtml(formatINR(order.couponDiscount)) + '<br>' : '') +
                'Shipping (' + escHtml(order.deliveryOption) + '): ' + (order.shippingCharge === 0 ? 'Complimentary (₹0)' : escHtml(formatINR(order.shippingCharge))) + '<br>' +
                '<strong style="color:#1E181A;">Payable Total: ' + escHtml(formatINR(order.finalTotal)) + '</strong>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:24px;">' +
            '<a href="./track-order.html?order=' + encodeURIComponent(order.orderNo) + '" class="abolii-btn-primary" style="width:auto; padding-inline:24px;">Track Shipment</a>' +
            '<a href="./login.html" class="abolii-btn-outline" style="width:auto; margin-top:0; padding-inline:24px;">My Account Orders</a>' +
            '<a href="./shop-all.html" class="abolii-btn-outline" style="width:auto; margin-top:0; padding-inline:24px;">Continue Shopping</a>' +
          '</div>' +
        '</div>';
    }

    function loadRazorpaySdk() {
      return new Promise(function (resolve, reject) {
        if (window.Razorpay) return resolve(window.Razorpay);
        var s = document.createElement('script');
        s.src = 'https://checkout.razorpay.com/v1/checkout.js';
        s.async = true;
        s.onload = function () {
          if (window.Razorpay) resolve(window.Razorpay);
          else reject(new Error('Razorpay Checkout SDK unavailable.'));
        };
        s.onerror = function () { reject(new Error('Failed to load Razorpay Checkout SDK.')); };
        document.head.appendChild(s);
      });
    }

    async function openOfficialRazorpayCheckout(checkoutRes) {
      try {
        var RazorpayCtor = await loadRazorpaySdk();
        var settled = false;
        var rzp = new RazorpayCtor({
          key: checkoutRes.razorpayKeyId,
          amount: checkoutRes.amountPaise,
          currency: checkoutRes.currency || 'INR',
          name: 'ABOLII | Royal Heritage Sarees',
          description: 'Order ' + checkoutRes.orderNo,
          order_id: checkoutRes.razorpayOrderId,
          prefill: {
            name: draft.customerName.trim(),
            email: draft.email.trim(),
            contact: draft.mobile.trim()
          },
          theme: { color: '#722F3D' },
          handler: async function (rzpResp) {
            settled = true;
            try {
              var verify = await apiFetch('/api/checkout/verify-payment', {
                method: 'POST',
                body: JSON.stringify({
                  orderNo: checkoutRes.orderNo,
                  razorpay_order_id: rzpResp.razorpay_order_id,
                  razorpay_payment_id: rzpResp.razorpay_payment_id,
                  razorpay_signature: rzpResp.razorpay_signature,
                  outcome: 'success'
                })
              });
              if (verify && verify.verified && verify.order) {
                saveCart([]);
                setCouponCode('');
                formErrorMsg = '';
                renderOrderConfirmation(verify.order);
                showToast('Payment verified & Order Confirmed');
              } else {
                throw new Error('Backend payment verification returned invalid status.');
              }
            } catch (err) {
              formErrorMsg = err.message || 'Payment verification failed. Your Shopping Bag remains intact.';
              renderCart();
            }
          },
          modal: {
            ondismiss: async function () {
              if (settled) return;
              settled = true;
              try {
                await apiFetch('/api/checkout/verify-payment', {
                  method: 'POST',
                  body: JSON.stringify({
                    orderNo: checkoutRes.orderNo,
                    razorpay_order_id: checkoutRes.razorpayOrderId,
                    outcome: 'failed'
                  })
                });
              } catch (e) {}
              formErrorMsg = 'Payment was cancelled for ' + checkoutRes.orderNo + '. Your Shopping Bag remains intact so you can retry.';
              renderCart();
              showToast('Payment cancelled — Bag items preserved');
            }
          }
        });
        rzp.on('payment.failed', async function () {
          if (settled) return;
          settled = true;
          try {
            await apiFetch('/api/checkout/verify-payment', {
              method: 'POST',
              body: JSON.stringify({
                orderNo: checkoutRes.orderNo,
                razorpay_order_id: checkoutRes.razorpayOrderId,
                outcome: 'failed'
              })
            });
          } catch (e) {}
          formErrorMsg = 'Payment declined for ' + checkoutRes.orderNo + '. Your Shopping Bag remains intact.';
          renderCart();
          showToast('Payment declined — Bag items preserved');
        });
        rzp.open();
      } catch (err) {
        formErrorMsg = err.message || 'Unable to launch official Razorpay Checkout.';
        renderCart();
      }
    }

    function renderCart() {
      var cart = getCart();
      if (!cart.length) {
        setCouponCode('');
        rootEl.innerHTML =
          '<div style="text-align:center; padding:64px 20px; border:1px solid rgba(176,141,87,0.28); background:#FCF9F5;">' +
            '<p style="font-size:15px; letter-spacing:0.06em; text-transform:uppercase; margin:0 0 10px; color:#1E181A;">Your shopping bag is currently empty</p>' +
            '<p style="font-size:13.5px; color:#5A4F52; margin:0 0 24px;">Explore our handwoven Banarasi, Kanjivaram, Paithani, Chanderi, and Bridal sarees.</p>' +
            '<a href="./shop-all.html" class="abolii-btn-primary" style="width:auto; display:inline-flex; padding-inline:32px;">Shop All Sarees</a>' +
          '</div>';
        return;
      }

      var activeCode = getCouponCode();
      var totals = computeTotals(cart, activeCode);

      var rowsHtml = cart.map(function (item, idx) {
        var unit = item.priceNum || parsePriceNum(item.price);
        var q = Number(item.qty || 1);
        var itemUrl = resolvePage(item.url || ('nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(item.id || 'abolii-banarasi-01')));
        return (
          '<div class="abolii-cart-row" data-cart-idx="' + idx + '">' +
            '<a href="' + escHtml(itemUrl) + '" class="abolii-cart-thumb" style="display:block;"><img src="' + escHtml(resolveAsset(item.image || 'images/abolii-col-banarasi.jpg')) + '" alt="' + escHtml(item.title) + '"></a>' +
            '<div>' +
              '<a href="' + escHtml(itemUrl) + '" style="font-size:13px; font-weight:700; letter-spacing:0.04em; text-transform:uppercase; color:#1E181A; text-decoration:none;">' + escHtml(item.title) + '</a>' +
              '<p style="font-size:12px; color:#5A4F52; margin:4px 0 4px;">Colour / Variant: ' + escHtml(item.colour || 'Classic') + '</p>' +
              '<p style="font-size:12px; color:#5A4F52; margin:0 0 10px;">Unit Price: ' + escHtml(formatINR(unit)) + '</p>' +
              '<div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">' +
                '<div class="abolii-qty-box">' +
                  '<button type="button" data-qty-delta="-1" aria-label="Decrease quantity">&minus;</button>' +
                  '<span>' + q + '</span>' +
                  '<button type="button" data-qty-delta="1" aria-label="Increase quantity">+</button>' +
                '</div>' +
                '<button type="button" class="abolii-link-btn" data-remove-item="true" style="color:#6B1D2F;">Remove</button>' +
              '</div>' +
            '</div>' +
            '<div style="font-size:14.5px; font-weight:700; color:#1E181A; text-align:right;">' + escHtml(formatINR(unit * q)) + '</div>' +
          '</div>'
        );
      }).join('');

      var shippingHint = draft.deliveryOption === 'salon'
        ? '<p style="font-size:11.5px; color:#1F5B39; margin:0 0 14px;">Boutique Atelier Pickup selected (Complimentary).</p>'
        : (draft.deliveryOption === 'express'
          ? '<p style="font-size:11.5px; color:#5A4F52; margin:0 0 14px;">Priority Air Dispatch (2–3 business days).</p>'
          : (totals.shipping === 0
            ? '<p style="font-size:11.5px; color:#1F5B39; margin:0 0 14px;">Complimentary Standard Insured Shipping unlocked.</p>'
            : '<p style="font-size:11.5px; color:#5A4F52; margin:0 0 14px;">Add ' + formatINR(FREE_SHIPPING_THRESHOLD - totals.subtotal) + ' more for complimentary standard shipping.</p>'));

      var productDiscHtml = totals.productDiscount > 0
        ? '<div class="abolii-summary-line is-discount"><span>Catalogue Savings</span><span>&minus;' + formatINR(totals.productDiscount) + '</span></div>'
        : '';

      var couponDiscHtml = totals.couponDiscount > 0
        ? '<div class="abolii-summary-line is-discount"><span>Coupon Discount (' + escHtml(totals.couponCode) + ')</span><span>&minus;' + formatINR(totals.couponDiscount) + '</span></div>'
        : '';

      var couponMsgHtml = couponErrorMsg
        ? '<p class="abolii-coupon-msg" style="color:#6B1D2F;">' + escHtml(couponErrorMsg) + '</p>'
        : (totals.appliedCoupon
          ? '<p class="abolii-coupon-msg" style="color:#1F5B39;">Applied: ' + escHtml(totals.appliedCoupon.label) + '</p>'
          : '<p class="abolii-coupon-msg" style="color:#5A4F52;">Sample codes: <strong>ABOLII10</strong> (10% off) or <strong>WELCOME500</strong></p>');

      var savedAddrHtml = '';
      if (savedAddresses.length) {
        savedAddrHtml =
          '<div class="abolii-saved-addr-list">' +
            savedAddresses.map(function (a) {
              var isSel = String(selectedAddrId) === String(a.id);
              return (
                '<label class="abolii-radio-card' + (isSel ? ' is-selected' : '') + '">' +
                  '<input type="radio" name="aboliiSavedAddr" value="' + escHtml(String(a.id)) + '"' + (isSel ? ' checked' : '') + '>' +
                  '<div class="abolii-radio-card-meta">' +
                    '<div class="abolii-radio-card-top"><span>' + escHtml(a.label || 'Saved Address') + '</span>' + (a.is_default ? '<span style="font-size:10px; color:#6B1D2F;">Default</span>' : '') + '</div>' +
                    '<div class="abolii-radio-card-sub">' + escHtml(a.line1) + ', ' + escHtml(a.city) + ', ' + escHtml(a.state) + ' ' + escHtml(a.pincode) + '</div>' +
                  '</div>' +
                '</label>'
              );
            }).join('') +
            '<label class="abolii-radio-card' + (selectedAddrId === 'new' ? ' is-selected' : '') + '">' +
              '<input type="radio" name="aboliiSavedAddr" value="new"' + (selectedAddrId === 'new' ? ' checked' : '') + '>' +
              '<div class="abolii-radio-card-meta"><div class="abolii-radio-card-top"><span>Enter a New Delivery Address</span></div></div>' +
            '</label>' +
          '</div>';
      }

      var deliveryCardsHtml = DELIVERY_OPTIONS.map(function (opt) {
        var fee = computeShipping(totals.subtotal, opt.id);
        var isSel = draft.deliveryOption === opt.id;
        return (
          '<label class="abolii-radio-card' + (isSel ? ' is-selected' : '') + '">' +
            '<input type="radio" name="aboliiDeliveryOption" value="' + escHtml(opt.id) + '"' + (isSel ? ' checked' : '') + '>' +
            '<div class="abolii-radio-card-meta">' +
              '<div class="abolii-radio-card-top"><span>' + escHtml(opt.label) + '</span><span>' + (fee === 0 ? 'Free' : escHtml(formatINR(fee))) + '</span></div>' +
              '<div class="abolii-radio-card-sub">' + escHtml(opt.sub) + '</div>' +
            '</div>' +
          '</label>'
        );
      }).join('');

      var paymentCardsHtml = PAYMENT_METHODS.map(function (pm) {
        var isSel = draft.paymentMethod === pm.id;
        var disabledCod = pm.id === 'COD' && totals.finalTotal > COD_MAX_AMOUNT;
        return (
          '<label class="abolii-radio-card' + (isSel ? ' is-selected' : '') + '"' + (disabledCod ? ' style="opacity:0.6;"' : '') + '>' +
            '<input type="radio" name="aboliiPaymentMethod" value="' + escHtml(pm.id) + '"' + (isSel ? ' checked' : '') + (disabledCod ? ' disabled' : '') + '>' +
            '<div class="abolii-radio-card-meta">' +
              '<div class="abolii-radio-card-top"><span>' + escHtml(pm.label) + '</span></div>' +
              '<div class="abolii-radio-card-sub">' + escHtml(disabledCod ? 'Not available above ₹50,000' : pm.sub) + '</div>' +
            '</div>' +
          '</label>'
        );
      }).join('');

      var billingHtml = draft.sameAsShipping ? '' : (
        '<div style="margin-top:8px;">' +
          '<label class="abolii-co-label">Billing Street Address<input class="abolii-input" type="text" id="abolii-co-bill-line1" value="' + escHtml(draft.billLine1) + '" placeholder="House / Street / Landmark"></label>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">City<input class="abolii-input" type="text" id="abolii-co-bill-city" value="' + escHtml(draft.billCity) + '" placeholder="Mumbai"></label>' +
            '<label class="abolii-co-label">State<input class="abolii-input" type="text" id="abolii-co-bill-state" value="' + escHtml(draft.billState) + '" placeholder="Maharashtra"></label>' +
          '</div>' +
          '<label class="abolii-co-label">Pincode<input class="abolii-input" type="text" maxlength="6" id="abolii-co-bill-pincode" value="' + escHtml(draft.billPincode) + '" placeholder="400001"></label>' +
        '</div>'
      );

      var accountNoticeHtml = sessionUser
        ? '<p style="font-size:11.5px; color:#1F5B39; margin:0 0 10px;">Signed in as <strong>' + escHtml(sessionUser.name) + '</strong> (' + escHtml(sessionUser.email) + ')</p>'
        : '<p style="font-size:11.5px; color:#5A4F52; margin:0 0 10px;">Checking out as guest, or <a href="./login.html" style="color:#6B1D2F; text-decoration:underline;">sign in to your account</a> to use saved addresses.</p>';

      var errorHtml = formErrorMsg ? '<div class="abolii-form-alert" role="alert">' + escHtml(formErrorMsg) + '</div>' : '';

      rootEl.innerHTML =
        '<div class="abolii-cart-layout">' +
          '<div>' + rowsHtml + '</div>' +
          '<div class="abolii-summary-box">' +
            '<h2 style="font-size:14px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; margin:0 0 18px;">Order Summary</h2>' +
            '<div class="abolii-coupon-box">' +
              '<form id="abolii-coupon-form" class="abolii-coupon-row">' +
                '<input type="text" id="abolii-coupon-input" placeholder="Promo / Coupon Code" value="' + escHtml(totals.couponCode || activeCode) + '" aria-label="Coupon code">' +
                (totals.appliedCoupon
                  ? '<button type="button" id="abolii-coupon-remove" class="abolii-coupon-btn is-remove">Remove</button>'
                  : '<button type="submit" class="abolii-coupon-btn">Apply</button>') +
              '</form>' +
              couponMsgHtml +
            '</div>' +
            '<div class="abolii-summary-line"><span>Subtotal</span><strong>' + formatINR(totals.subtotal) + '</strong></div>' +
            productDiscHtml +
            couponDiscHtml +
            '<div class="abolii-summary-line"><span>Shipping Charges</span><span>' + (totals.shipping === 0 ? 'Complimentary (₹0)' : formatINR(totals.shipping)) + '</span></div>' +
            shippingHint +
            '<div class="abolii-summary-total"><span>Payable Total</span><span>' + formatINR(totals.finalTotal) + '</span></div>' +
            '<button type="button" id="abolii-proceed-checkout" class="abolii-btn-primary"' + (checkoutOpen ? ' style="display:none;"' : '') + '>Proceed to Checkout</button>' +
            '<div class="abolii-checkout-panel' + (checkoutOpen ? ' is-open' : '') + '" id="abolii-checkout-panel">' +
              '<form id="abolii-checkout-form" novalidate>' +
                accountNoticeHtml +
                '<div class="abolii-co-section" style="margin-top:0; padding-top:10px;">' +
                  '<h3 class="abolii-co-title">1. Contact Information</h3>' +
                  '<label class="abolii-co-label">Full Name<input class="abolii-input" type="text" id="abolii-co-name" value="' + escHtml(draft.customerName) + '" placeholder="Ananya Verma" required></label>' +
                  '<div class="abolii-co-grid-2">' +
                    '<label class="abolii-co-label">Mobile Number<input class="abolii-input" type="tel" id="abolii-co-mobile" value="' + escHtml(draft.mobile) + '" placeholder="9820123456" required></label>' +
                    '<label class="abolii-co-label">Email Address<input class="abolii-input" type="email" id="abolii-co-email" value="' + escHtml(draft.email) + '" placeholder="patron@example.com" required></label>' +
                  '</div>' +
                '</div>' +
                '<div class="abolii-co-section">' +
                  '<h3 class="abolii-co-title">2. Shipping Address</h3>' +
                  savedAddrHtml +
                  '<label class="abolii-co-label">House / Street / Locality<input class="abolii-input" type="text" id="abolii-co-line1" value="' + escHtml(draft.shipLine1) + '" placeholder="42 Heritage Enclave, Kala Ghoda" required></label>' +
                  '<div class="abolii-co-grid-2">' +
                    '<label class="abolii-co-label">City<input class="abolii-input" type="text" id="abolii-co-city" value="' + escHtml(draft.shipCity) + '" placeholder="Mumbai" required></label>' +
                    '<label class="abolii-co-label">State<input class="abolii-input" type="text" id="abolii-co-state" value="' + escHtml(draft.shipState) + '" placeholder="Maharashtra" required></label>' +
                  '</div>' +
                  '<label class="abolii-co-label">6-Digit Pincode<input class="abolii-input" type="text" maxlength="6" id="abolii-co-pincode" value="' + escHtml(draft.shipPincode) + '" placeholder="400001" required></label>' +
                  (sessionUser && selectedAddrId === 'new'
                    ? '<label class="abolii-check-row"><input type="checkbox" id="abolii-co-save-addr"' + (draft.saveAddress ? ' checked' : '') + '><span>Save this address to my account</span></label>'
                    : '') +
                '</div>' +
                '<div class="abolii-co-section">' +
                  '<h3 class="abolii-co-title">3. Billing Address</h3>' +
                  '<label class="abolii-check-row"><input type="checkbox" id="abolii-co-same-billing"' + (draft.sameAsShipping ? ' checked' : '') + '><span>Same as shipping address</span></label>' +
                  billingHtml +
                '</div>' +
                '<div class="abolii-co-section">' +
                  '<h3 class="abolii-co-title">4. Delivery Option</h3>' +
                  deliveryCardsHtml +
                '</div>' +
                '<div class="abolii-co-section">' +
                  '<h3 class="abolii-co-title">5. Payment Method</h3>' +
                  paymentCardsHtml +
                '</div>' +
                errorHtml +
                '<button type="submit" id="abolii-place-order-btn" class="abolii-btn-primary" style="margin-top:8px;"' + (submittingOrder ? ' disabled' : '') + '>' +
                  (submittingOrder ? 'Processing Order...' : (draft.paymentMethod === 'COD' ? 'Place COD Order' : 'Place Order & Pay (' + formatINR(totals.finalTotal) + ')')) +
                '</button>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    rootEl.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'aboliiSavedAddr') {
        syncDraftFromDom();
        selectedAddrId = t.value;
        if (selectedAddrId !== 'new') {
          var chosen = savedAddresses.find(function (a) { return String(a.id) === String(selectedAddrId); });
          applyAddressToDraft(chosen);
        } else {
          draft.shipLine1 = '';
          draft.shipCity = '';
          draft.shipState = '';
          draft.shipPincode = '';
        }
        renderCart();
        return;
      }
      if (t.name === 'aboliiDeliveryOption') {
        syncDraftFromDom();
        draft.deliveryOption = t.value;
        var updatedTotals = computeTotals(getCart(), getCouponCode());
        if (draft.paymentMethod === 'COD' && updatedTotals.finalTotal > COD_MAX_AMOUNT) {
          draft.paymentMethod = 'UPI';
        }
        renderCart();
        return;
      }
      if (t.name === 'aboliiPaymentMethod') {
        syncDraftFromDom();
        draft.paymentMethod = t.value;
        formErrorMsg = '';
        renderCart();
        return;
      }
      if (t.id === 'abolii-co-same-billing') {
        syncDraftFromDom();
        renderCart();
      }
    });

    rootEl.addEventListener('click', function (e) {
      if (e.target.closest('#abolii-proceed-checkout')) {
        checkoutOpen = true;
        formErrorMsg = '';
        renderCart();
        var firstInput = document.getElementById('abolii-co-name');
        if (firstInput) firstInput.focus();
        return;
      }

      if (e.target.closest('#abolii-coupon-remove')) {
        syncDraftFromDom();
        couponErrorMsg = '';
        setCouponCode('');
        renderCart();
        showToast('Coupon removed');
        return;
      }

      var row = e.target.closest('[data-cart-idx]');
      if (!row) return;
      var idx = Number(row.getAttribute('data-cart-idx'));
      var cart = getCart();
      if (!cart[idx]) return;

      var qtyBtn = e.target.closest('[data-qty-delta]');
      if (qtyBtn) {
        syncDraftFromDom();
        var delta = Number(qtyBtn.getAttribute('data-qty-delta'));
        var nextQ = Number(cart[idx].qty || 1) + delta;
        if (nextQ <= 0) cart.splice(idx, 1);
        else cart[idx].qty = nextQ;
        saveCart(cart);
        renderCart();
        return;
      }
      if (e.target.closest('[data-remove-item]')) {
        syncDraftFromDom();
        var removedTitle = cart[idx].title;
        cart.splice(idx, 1);
        saveCart(cart);
        renderCart();
        showToast(removedTitle + ' removed from Shopping Bag');
      }
    });

    rootEl.addEventListener('submit', async function (e) {
      if (e.target.closest('#abolii-coupon-form')) {
        e.preventDefault();
        syncDraftFromDom();
        var input = document.getElementById('abolii-coupon-input');
        var code = input ? input.value.trim().toUpperCase() : '';
        var cart = getCart();
        var sub = cart.reduce(function (s, it) { return s + (it.priceNum || parsePriceNum(it.price)) * Number(it.qty || 1); }, 0);
        if (!code || !COUPONS[code]) {
          couponErrorMsg = 'Invalid coupon code. Try ABOLII10, HERITAGE1500, or WELCOME500.';
          setCouponCode('');
        } else if (sub < COUPONS[code].minSubtotal) {
          couponErrorMsg = code + ' applies on orders of ' + formatINR(COUPONS[code].minSubtotal) + ' or above.';
          setCouponCode('');
        } else {
          couponErrorMsg = '';
          setCouponCode(code);
          showToast('Coupon ' + code + ' applied');
        }
        renderCart();
        return;
      }

      var form = e.target.closest('#abolii-checkout-form');
      if (!form) return;
      e.preventDefault();
      if (submittingOrder) return;

      syncDraftFromDom();
      var cart = getCart();
      if (!cart.length) return;
      var totals = computeTotals(cart, getCouponCode());
      var validationErr = validateCheckoutDraft(totals);
      if (validationErr) {
        formErrorMsg = validationErr;
        renderCart();
        return;
      }

      formErrorMsg = '';
      submittingOrder = true;
      renderCart();

      var payload = {
        customerName: draft.customerName.trim(),
        mobile: draft.mobile.trim(),
        email: draft.email.trim(),
        shippingAddress: {
          label: draft.shipLabel || 'Home',
          line1: draft.shipLine1.trim(),
          city: draft.shipCity.trim(),
          state: draft.shipState.trim(),
          pincode: draft.shipPincode.trim()
        },
        sameAsShipping: !!draft.sameAsShipping,
        billingAddress: draft.sameAsShipping ? {
          line1: draft.shipLine1.trim(),
          city: draft.shipCity.trim(),
          state: draft.shipState.trim(),
          pincode: draft.shipPincode.trim()
        } : {
          line1: draft.billLine1.trim(),
          city: draft.billCity.trim(),
          state: draft.billState.trim(),
          pincode: draft.billPincode.trim()
        },
        deliveryOption: draft.deliveryOption,
        paymentMethod: draft.paymentMethod,
        couponCode: totals.couponCode,
        saveAddress: Boolean(sessionUser && selectedAddrId === 'new' && draft.saveAddress),
        items: cart.map(function (it) {
          return {
            id: it.id,
            title: it.title,
            priceNum: it.priceNum || parsePriceNum(it.price),
            colour: it.colour || 'Classic',
            image: it.image || 'images/abolii-col-banarasi.jpg',
            url: it.url || '',
            qty: Number(it.qty || 1)
          };
        })
      };

      try {
        var res = await apiFetch('/api/checkout/create-order', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        submittingOrder = false;
        if (res.requiresPayment) {
          renderCart();
          openOfficialRazorpayCheckout(res);
        } else if (res.order) {
          saveCart([]);
          setCouponCode('');
          renderOrderConfirmation(res.order);
          showToast('Order placed successfully');
        }
      } catch (err) {
        submittingOrder = false;
        formErrorMsg = err.message || 'Unable to submit order. Make sure the ABOLII backend server is running.';
        renderCart();
      }
    });

    async function hydrateSessionForCheckout() {
      try {
        var me = await apiFetch('/api/auth/me');
        if (me && me.authenticated && me.user) {
          sessionUser = me.user;
          savedAddresses = Array.isArray(me.addresses) ? me.addresses : [];
          if (!draft.customerName) draft.customerName = me.user.name || '';
          if (!draft.email) draft.email = me.user.email || '';
          if (!draft.mobile) draft.mobile = me.user.mobile || '';
          if (savedAddresses.length && selectedAddrId === 'new' && !draft.shipLine1) {
            var defAddr = savedAddresses.find(function (a) { return a.is_default; }) || savedAddresses[0];
            selectedAddrId = String(defAddr.id);
            applyAddressToDraft(defAddr);
          }
          renderCart();
        }
      } catch (e) {}
    }

    window.addEventListener('pageshow', renderCart);
    renderCart();
    hydrateSessionForCheckout();
  }

  /* =========================================================================
     5. Wishlist Page Controller
     ========================================================================= */
  function initWishlistPage() {
    var rootEl = document.getElementById('abolii-wishlist-root');
    if (!rootEl) return;

    function renderWish() {
      var list = getWishlist();
      if (!list.length) {
        rootEl.innerHTML =
          '<div style="text-align:center; padding:64px 20px; border:1px solid rgba(176,141,87,0.28); background:#FCF9F5;">' +
            '<p style="font-size:15px; letter-spacing:0.06em; text-transform:uppercase; margin:0 0 10px;">Your Wishlist is empty</p>' +
            '<p style="font-size:13.5px; color:#5A4F52; margin:0 0 24px;">Save favourite Banarasi, Kanjivaram, Paithani, Chanderi, and Bridal sarees while you browse.</p>' +
            '<a href="./shop-all.html" class="abolii-btn-primary" style="width:auto; display:inline-flex; padding-inline:32px;">Discover Sarees</a>' +
          '</div>';
        return;
      }

      rootEl.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; flex-wrap:wrap; gap:10px;">' +
          '<span style="font-size:12px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:#5A4F52;">' + list.length + (list.length === 1 ? ' Saved Saree' : ' Saved Sarees') + '</span>' +
          '<a href="./cart.html" class="abolii-link-btn" style="text-decoration:none; border-bottom:1px solid #B08D57; padding-bottom:2px;">Go to Shopping Bag &rarr;</a>' +
        '</div>' +
        '<div class="abolii-catalog-grid">' +
        list.map(function (it, idx) {
          var pUrl = resolvePage(it.url || ('nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(it.id || 'abolii-banarasi-01')));
          return (
            '<article class="abolii-product-card" data-wish-idx="' + idx + '">' +
              '<div class="abolii-product-card__media">' +
                '<a href="' + escHtml(pUrl) + '"><img class="abolii-img-primary" src="' + escHtml(resolveAsset(it.image || 'images/abolii-col-banarasi.jpg')) + '" alt="' + escHtml(it.title) + '"></a>' +
              '</div>' +
              '<div class="abolii-product-card__info">' +
                '<a href="' + escHtml(pUrl) + '" class="abolii-product-card__title">' + escHtml(it.title) + '</a>' +
                '<span class="abolii-product-card__price">' + escHtml(it.price || '₹24,500') + '</span>' +
              '</div>' +
              (it.colour ? '<p style="font-size:11.5px; color:#5A4F52; margin:4px 0 0;">Colour: ' + escHtml(it.colour) + '</p>' : '') +
              '<div class="abolii-product-card__actions" style="margin-top:10px;">' +
                '<button type="button" class="abolii-link-btn" data-wish-move="true">Add to Cart</button>' +
                '<button type="button" class="abolii-link-btn" data-wish-remove="true" style="color:#6B1D2F;">Remove</button>' +
              '</div>' +
            '</article>'
          );
        }).join('') +
        '</div>';
    }

    rootEl.addEventListener('click', function (e) {
      var card = e.target.closest('[data-wish-idx]');
      if (!card) return;
      var idx = Number(card.getAttribute('data-wish-idx'));
      var list = getWishlist();
      var item = list[idx];
      if (!item) return;

      if (e.target.closest('[data-wish-move]')) {
        addItemToCart({
          id: item.id,
          title: item.title,
          price: item.price || '₹24,500',
          priceNum: parsePriceNum(item.price || 24500),
          compareAtNum: Number(item.compareAtNum || 0),
          colour: item.colour || 'Classic',
          image: item.image,
          url: item.url,
          qty: 1
        });
      } else if (e.target.closest('[data-wish-remove]')) {
        var title = item.title || 'Saree';
        list.splice(idx, 1);
        saveWishlist(list);
        renderWish();
        showToast(title + ' removed from Wishlist');
      }
    });

    window.addEventListener('pageshow', renderWish);
    renderWish();
  }

  /* =========================================================================
     6. Customer Account (Auth, Profile, Orders, Tracking, Addresses, Wishlist)
     ========================================================================= */
  function initAccountPage() {
    var rootEl = document.getElementById('abolii-account-root');
    if (!rootEl) return;

    var state = {
      loading: true,
      user: null,
      addresses: [],
      orders: [],
      authMode: 'login', // 'login' | 'register'
      activeTab: 'orders', // 'orders' | 'addresses' | 'wishlist' | 'profile'
      expandedOrderNo: '',
      actionModal: null, // { type: 'cancel'|'return', orderNo }
      alertMsg: '',
      alertType: 'error' // 'error' | 'success'
    };

    function setAlert(msg, type) {
      state.alertMsg = msg || '';
      state.alertType = type || 'error';
    }

    function renderAlert() {
      if (!state.alertMsg) return '';
      return '<div class="abolii-form-alert' + (state.alertType === 'success' ? ' is-success' : '') + '" role="alert">' + escHtml(state.alertMsg) + '</div>';
    }

    async function loadSessionData(preserveAlert) {
      if (!preserveAlert) setAlert('', 'error');
      try {
        var me = await apiFetch('/api/auth/me');
        if (me && me.authenticated && me.user) {
          state.user = me.user;
          state.addresses = Array.isArray(me.addresses) ? me.addresses : [];
          state.orders = Array.isArray(me.orders) ? me.orders : [];
        } else {
          state.user = null;
          state.addresses = [];
          state.orders = [];
        }
      } catch (err) {
        state.user = null;
        setAlert(err.message || 'Could not reach the ABOLII account service. Run python server.py and refresh.', 'error');
      }
      state.loading = false;
      renderAccount();
    }

    function renderOrderCard(o) {
      var isExpanded = state.expandedOrderNo === o.orderNo;
      var addr = o.shippingAddress || {};
      var bill = o.billingAddress || {};
      var ordUpper = String(o.orderStatus || '').toUpperCase();
      var payUpper = String(o.paymentStatus || '').toUpperCase();
      var canCancel = ['PLACED', 'CONFIRMED', 'PAYMENT PENDING', 'PAYMENT_PENDING', 'PROCESSING'].indexOf(ordUpper) >= 0;
      var canReturn = ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT FOR DELIVERY', 'DISPATCHED', 'DELIVERED'].indexOf(ordUpper) >= 0 && payUpper.indexOf('FAILED') === -1;

      var detailsHtml = '';
      if (isExpanded) {
        var stepsHtml = (o.trackingSteps || []).map(function (st) {
          return '<div class="abolii-track-step' + (st.done ? ' is-done' : '') + '">' + (st.done ? '✓ ' : '') + escHtml(st.label) + '</div>';
        }).join('');

        var itemsHtml = (o.items || []).map(function (it) {
          return (
            '<div style="display:flex; justify-content:space-between; gap:10px; padding:8px 0; border-bottom:1px solid rgba(30,24,26,0.08); font-size:12.5px;">' +
              '<div style="display:flex; gap:10px; align-items:center;">' +
                '<img src="' + escHtml(resolveAsset(it.image || 'images/abolii-col-banarasi.jpg')) + '" alt="' + escHtml(it.title) + '" style="width:44px; height:56px; object-fit:cover; background:#EDE3D5;">' +
                '<div><strong>' + escHtml(it.title) + '</strong><div style="font-size:11.5px; color:#5A4F52;">Colour: ' + escHtml(it.colour || 'Classic') + ' &middot; Qty: ' + Number(it.qty || 1) + '</div></div>' +
              '</div>' +
              '<strong>' + escHtml(formatINR(Number(it.lineTotal || (it.priceNum * (it.qty || 1))))) + '</strong>' +
            '</div>'
          );
        }).join('');

        var actionFormHtml = '';
        if (state.actionModal && state.actionModal.orderNo === o.orderNo) {
          if (state.actionModal.type === 'cancel') {
            actionFormHtml =
              '<form class="abolii-co-section" data-cancel-form="' + escHtml(o.orderNo) + '">' +
                '<h4 class="abolii-co-title">Request Order Cancellation</h4>' +
                '<label class="abolii-co-label">Reason for Cancellation<input class="abolii-input" type="text" name="reason" required placeholder="Ordered wrong shade / need delivery date change"></label>' +
                '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:8px;">' +
                  '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:20px;">Submit Cancellation Request</button>' +
                  '<button type="button" class="abolii-link-btn" data-close-action="true">Cancel</button>' +
                '</div>' +
              '</form>';
          } else if (state.actionModal.type === 'return') {
            actionFormHtml =
              '<form class="abolii-co-section" data-return-form="' + escHtml(o.orderNo) + '">' +
                '<h4 class="abolii-co-title">Request Return / Exchange (14-Day Policy)</h4>' +
                '<p style="font-size:12px; color:#5A4F52; margin:0 0 10px;">Per ABOLII policy, unused &amp; unworn sarees with original weave seals and unstitched blouse pieces intact qualify within 14 days.</p>' +
                '<label class="abolii-co-label">Request Type<select class="abolii-input" name="requestType"><option value="RETURN">Return &amp; Refund</option><option value="EXCHANGE">Shade / Saree Exchange</option></select></label>' +
                '<label class="abolii-co-label">Reason &amp; Preferred Shade (if exchange)<input class="abolii-input" type="text" name="reason" required placeholder="Shade lighter than expected / exchange for Emerald"></label>' +
                '<label class="abolii-check-row"><input type="checkbox" name="weaveSealIntact" required><span>I confirm the saree is unused, unworn, and retains its original ABOLII weave seal &amp; blouse piece intact.</span></label>' +
                '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:8px;">' +
                  '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:20px;">Submit 14-Day Request</button>' +
                  '<button type="button" class="abolii-link-btn" data-close-action="true">Cancel</button>' +
                '</div>' +
              '</form>';
          }
        }

        var returnNoteHtml = o.returnRequest
          ? '<p style="font-size:12px; color:#7D5B1C; margin:10px 0 0;"><strong>' + escHtml(o.returnRequest.type) + ' Requested:</strong> ' + escHtml(o.returnRequest.reason) + ' (' + escHtml(o.returnRequest.status) + ')</p>'
          : '';
        var cancelNoteHtml = o.cancelReason
          ? '<p style="font-size:12px; color:#6B1D2F; margin:10px 0 0;"><strong>Cancellation Reason:</strong> ' + escHtml(o.cancelReason) + '</p>'
          : '';

        detailsHtml =
          '<div style="margin-top:14px; padding-top:14px; border-top:1px solid rgba(30,24,26,0.1);">' +
            '<div style="font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#6B1D2F;">Order Tracking &middot; ' + escHtml(o.trackingCode || '') + (o.courierPartner ? ' &middot; ' + escHtml(o.courierPartner) : '') + '</div>' +
            '<div class="abolii-track-steps-5">' + stepsHtml + '</div>' +
            '<div>' + itemsHtml + '</div>' +
            '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:12px; margin-top:12px; font-size:12px; color:#5A4F52;">' +
              '<div><strong style="color:#1E181A;">Shipping Address:</strong><br>' + escHtml(addr.line1 || '') + ', ' + escHtml(addr.city || '') + ', ' + escHtml(addr.state || '') + ' ' + escHtml(addr.pincode || '') + '</div>' +
              '<div><strong style="color:#1E181A;">Billing &amp; Payment:</strong><br>' + escHtml(bill.line1 || addr.line1 || '') + ' &middot; ' + escHtml(o.paymentMethod) + (o.razorpayPaymentId ? ' (' + escHtml(o.razorpayPaymentId) + ')' : '') + '<br>Subtotal ' + escHtml(formatINR(o.subtotal)) + (o.couponDiscount > 0 ? ' &minus; ' + escHtml(formatINR(o.couponDiscount)) : '') + ' + Shipping ' + escHtml(formatINR(o.shippingCharge)) + ' = <strong>' + escHtml(formatINR(o.finalTotal)) + '</strong></div>' +
            '</div>' +
            cancelNoteHtml + returnNoteHtml +
            '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">' +
              '<a href="./track-order.html?order=' + encodeURIComponent(o.orderNo) + '" class="abolii-acc-tab" style="text-decoration:none; display:inline-flex; align-items:center;">Track Courier Page</a>' +
              (canCancel ? '<button type="button" class="abolii-acc-tab" data-open-cancel="' + escHtml(o.orderNo) + '">Request Cancellation</button>' : '') +
              (canReturn ? '<button type="button" class="abolii-acc-tab" data-open-return="' + escHtml(o.orderNo) + '">Request Return / Exchange</button>' : '') +
            '</div>' +
            actionFormHtml +
          '</div>';
      }

      return (
        '<div class="abolii-order-card">' +
          '<div class="abolii-order-head">' +
            '<div>' +
              '<strong style="font-size:13.5px; letter-spacing:0.04em;">' + escHtml(o.orderNo) + '</strong>' +
              '<span style="font-size:12px; color:#5A4F52; margin-left:8px;">Placed ' + escHtml(o.date) + ' &middot; ' + escHtml(o.deliveryOption) + '</span>' +
            '</div>' +
            '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
              '<span class="abolii-badge ' + statusBadgeClass(o.orderStatus) + '">' + escHtml(o.orderStatus) + '</span>' +
              '<span class="abolii-badge ' + statusBadgeClass(o.paymentStatus) + '">' + escHtml(o.paymentMethod) + ': ' + escHtml(o.paymentStatus) + '</span>' +
              '<strong style="font-size:14px;">' + escHtml(formatINR(o.finalTotal)) + '</strong>' +
              '<button type="button" class="abolii-link-btn" data-toggle-order="' + escHtml(o.orderNo) + '" style="color:#6B1D2F; margin-left:4px;">' + (isExpanded ? 'Hide Details' : 'View Details &amp; Track') + '</button>' +
            '</div>' +
          '</div>' +
          detailsHtml +
        '</div>'
      );
    }

    function renderAuthenticated() {
      var u = state.user;
      var wish = getWishlist();

      var tabHtml = '';
      if (state.activeTab === 'orders') {
        tabHtml = state.orders.length
          ? state.orders.map(renderOrderCard).join('')
          : '<div class="abolii-order-card" style="text-align:center; padding:32px 16px;"><p style="font-size:13.5px; color:#5A4F52; margin:0 0 16px;">You have not placed any heritage saree orders yet.</p><a href="./shop-all.html" class="abolii-btn-primary" style="width:auto; padding-inline:24px;">Explore All Sarees</a></div>';
      } else if (state.activeTab === 'addresses') {
        var addrCards = state.addresses.length
          ? '<div class="abolii-addr-grid">' +
              state.addresses.map(function (a) {
                return (
                  '<div class="abolii-addr-card">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">' +
                      '<strong style="font-size:12.5px; text-transform:uppercase;">' + escHtml(a.label || 'Address') + '</strong>' +
                      (a.is_default ? '<span class="abolii-badge is-paid">Default</span>' : '') +
                    '</div>' +
                    '<p style="font-size:12.5px; color:#5A4F52; margin:0 0 10px; line-height:1.5;">' +
                      escHtml(a.full_name) + '<br>' + escHtml(a.mobile) + '<br>' +
                      escHtml(a.line1) + '<br>' + escHtml(a.city + ', ' + a.state + ' ' + a.pincode) +
                    '</p>' +
                    '<button type="button" class="abolii-link-btn" data-del-addr="' + escHtml(String(a.id)) + '" style="color:#6B1D2F;">Remove Address</button>' +
                  '</div>'
                );
              }).join('') +
            '</div>'
          : '<p style="font-size:13px; color:#5A4F52; margin:0 0 18px;">No saved delivery addresses yet.</p>';

        tabHtml =
          addrCards +
          '<form id="abolii-add-addr-form" class="abolii-order-card" style="margin-top:20px;">' +
            '<h3 class="abolii-co-title">Add New Delivery Address</h3>' +
            '<div class="abolii-co-grid-2">' +
              '<label class="abolii-co-label">Address Label<input class="abolii-input" type="text" name="label" value="Home" required></label>' +
              '<label class="abolii-co-label">Recipient Full Name<input class="abolii-input" type="text" name="fullName" value="' + escHtml(u.name) + '" required></label>' +
            '</div>' +
            '<div class="abolii-co-grid-2">' +
              '<label class="abolii-co-label">Mobile Number<input class="abolii-input" type="tel" name="mobile" value="' + escHtml(u.mobile || '') + '" placeholder="9820123456" required></label>' +
              '<label class="abolii-co-label">6-Digit Pincode<input class="abolii-input" type="text" maxlength="6" name="pincode" placeholder="400001" required></label>' +
            '</div>' +
            '<label class="abolii-co-label">Street / House / Locality<input class="abolii-input" type="text" name="line1" placeholder="14 Heritage Lane, Colaba" required></label>' +
            '<div class="abolii-co-grid-2">' +
              '<label class="abolii-co-label">City<input class="abolii-input" type="text" name="city" placeholder="Mumbai" required></label>' +
              '<label class="abolii-co-label">State<input class="abolii-input" type="text" name="state" placeholder="Maharashtra" required></label>' +
            '</div>' +
            '<label class="abolii-check-row"><input type="checkbox" name="isDefault" checked><span>Set as default checkout address</span></label>' +
            '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:24px; margin-top:6px;">Save Address</button>' +
          '</form>';
      } else if (state.activeTab === 'wishlist') {
        tabHtml = wish.length
          ? '<div class="abolii-addr-grid">' +
              wish.map(function (it, idx) {
                return (
                  '<div class="abolii-addr-card" style="display:flex; gap:12px;">' +
                    '<img src="' + escHtml(resolveAsset(it.image || 'images/abolii-col-banarasi.jpg')) + '" alt="' + escHtml(it.title) + '" style="width:68px; height:86px; object-fit:cover; background:#EDE3D5; flex-shrink:0;">' +
                    '<div style="flex:1; min-width:0;">' +
                      '<a href="' + escHtml(resolvePage(it.url || ('nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(it.id || '')))) + '" style="font-size:12.5px; font-weight:700; color:#1E181A; text-decoration:none;">' + escHtml(it.title) + '</a>' +
                      '<div style="font-size:12.5px; color:#5A4F52; margin:4px 0 8px;">' + escHtml(it.price || formatINR(it.priceNum || 0)) + '</div>' +
                      '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
                        '<button type="button" class="abolii-link-btn" data-acc-wish-bag="' + idx + '" style="color:#6B1D2F;">Move to Bag</button>' +
                        '<button type="button" class="abolii-link-btn" data-acc-wish-rm="' + idx + '">Remove</button>' +
                      '</div>' +
                    '</div>' +
                  '</div>'
                );
              }).join('') +
            '</div><div style="margin-top:16px;"><a href="./iwish.html" class="abolii-btn-outline" style="width:auto; padding-inline:20px;">Open Full Wishlist Page</a></div>'
          : '<div class="abolii-order-card" style="text-align:center; padding:32px 16px;"><p style="font-size:13.5px; color:#5A4F52; margin:0 0 16px;">Your Wishlist is empty.</p><a href="./shop-all.html" class="abolii-btn-primary" style="width:auto; padding-inline:24px;">Browse Sarees</a></div>';
      } else if (state.activeTab === 'profile') {
        tabHtml =
          '<div class="abolii-addr-grid">' +
            '<form id="abolii-profile-form" class="abolii-order-card">' +
              '<h3 class="abolii-co-title">Update Profile Details</h3>' +
              '<label class="abolii-co-label">Full Name<input class="abolii-input" type="text" name="name" value="' + escHtml(u.name) + '" required></label>' +
              '<label class="abolii-co-label">Email Address<input class="abolii-input" type="email" name="email" value="' + escHtml(u.email) + '" required></label>' +
              '<label class="abolii-co-label">Mobile Number<input class="abolii-input" type="tel" name="mobile" value="' + escHtml(u.mobile || '') + '" required></label>' +
              '<button type="submit" class="abolii-btn-primary" style="margin-top:8px;">Save Profile</button>' +
            '</form>' +
            '<form id="abolii-password-form" class="abolii-order-card">' +
              '<h3 class="abolii-co-title">Change Password</h3>' +
              '<label class="abolii-co-label">Current Password<input class="abolii-input" type="password" name="currentPassword" required></label>' +
              '<label class="abolii-co-label">New Password (min 8 chars)<input class="abolii-input" type="password" name="newPassword" minlength="8" required></label>' +
              '<label class="abolii-co-label">Confirm New Password<input class="abolii-input" type="password" name="confirmPassword" minlength="8" required></label>' +
              '<button type="submit" class="abolii-btn-primary" style="margin-top:8px;">Update Password</button>' +
            '</form>' +
          '</div>';
      }

      rootEl.innerHTML =
        '<div class="abolii-account-wrap">' +
          '<div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; margin-bottom:20px;">' +
            '<div>' +
              '<p style="font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#6B1D2F; margin:0 0 4px;">ABOLII Patron Profile</p>' +
              '<h1 style="margin:0 0 4px; font-size:22px; text-transform:uppercase;">Welcome, ' + escHtml(u.name) + '</h1>' +
              '<p style="font-size:12.5px; color:#5A4F52; margin:0;">' + escHtml(u.email) + (u.mobile ? ' &middot; +91 ' + escHtml(u.mobile) : '') + '</p>' +
            '</div>' +
            '<div style="display:flex; gap:12px; align-items:center;">' +
              '<a href="./cart.html" class="abolii-btn-outline" style="width:auto; margin-top:0; padding-inline:16px;">Go to Bag / Checkout</a>' +
              '<button type="button" id="abolii-logout-btn" class="abolii-link-btn" style="color:#6B1D2F;">Sign Out</button>' +
            '</div>' +
          '</div>' +
          renderAlert() +
          '<div class="abolii-acc-nav" role="tablist">' +
            '<button type="button" class="abolii-acc-tab' + (state.activeTab === 'orders' ? ' is-active' : '') + '" data-acc-tab="orders">Orders &amp; Tracking (' + state.orders.length + ')</button>' +
            '<button type="button" class="abolii-acc-tab' + (state.activeTab === 'addresses' ? ' is-active' : '') + '" data-acc-tab="addresses">Saved Addresses (' + state.addresses.length + ')</button>' +
            '<button type="button" class="abolii-acc-tab' + (state.activeTab === 'wishlist' ? ' is-active' : '') + '" data-acc-tab="wishlist">Wishlist (' + wish.length + ')</button>' +
            '<button type="button" class="abolii-acc-tab' + (state.activeTab === 'profile' ? ' is-active' : '') + '" data-acc-tab="profile">Profile &amp; Password</button>' +
          '</div>' +
          tabHtml +
        '</div>';
    }

    function renderAccount() {
      if (state.loading) {
        rootEl.innerHTML = '<div class="abolii-form-box" style="text-align:center;"><p style="font-size:13px; color:#5A4F52; margin:0;">Loading your ABOLII Patron Account...</p></div>';
        return;
      }

      if (state.user) {
        renderAuthenticated();
        return;
      }

      var isReg = state.authMode === 'register';
      rootEl.innerHTML =
        '<div class="abolii-form-box">' +
          '<p style="font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#6B1D2F; text-align:center; margin:0 0 8px;">ABOLII Patron Club</p>' +
          '<h1 class="h3" style="text-align:center; text-transform:uppercase; margin:0 0 8px;">My Account</h1>' +
          '<p style="font-size:13px; color:#5A4F52; text-align:center; margin:0 0 20px;">Sign in or create an account to save addresses, track saree orders, and manage returns.</p>' +
          '<div class="abolii-auth-tabs">' +
            '<button type="button" class="abolii-auth-tab' + (!isReg ? ' is-active' : '') + '" data-auth-mode="login">Sign In</button>' +
            '<button type="button" class="abolii-auth-tab' + (isReg ? ' is-active' : '') + '" data-auth-mode="register">Create Account</button>' +
          '</div>' +
          renderAlert() +
          (isReg ? (
            '<form id="abolii-register-form">' +
              '<label class="abolii-co-label">Full Name<input class="abolii-input" type="text" required id="abolii-reg-name" placeholder="Ananya Verma"></label>' +
              '<label class="abolii-co-label">Email Address<input class="abolii-input" type="email" required id="abolii-reg-email" placeholder="ananya@example.com"></label>' +
              '<label class="abolii-co-label">10-Digit Mobile Number<input class="abolii-input" type="tel" required id="abolii-reg-mobile" placeholder="9820123456"></label>' +
              '<label class="abolii-co-label">Password (min 8 characters)<input class="abolii-input" type="password" required minlength="8" id="abolii-reg-pass" placeholder="••••••••"></label>' +
              '<label class="abolii-co-label">Confirm Password<input class="abolii-input" type="password" required minlength="8" id="abolii-reg-pass2" placeholder="••••••••"></label>' +
              '<button type="submit" class="abolii-btn-primary" style="margin-top:8px;">Create Patron Account</button>' +
            '</form>'
          ) : (
            '<form id="abolii-login-form">' +
              '<label class="abolii-co-label">Email Address<input class="abolii-input" type="email" required id="abolii-acc-email" placeholder="patron@aboliisarees.com"></label>' +
              '<label class="abolii-co-label">Password<input class="abolii-input" type="password" required id="abolii-acc-pass" placeholder="••••••••"></label>' +
              '<button type="submit" class="abolii-btn-primary" style="margin-top:8px;">Sign In</button>' +
            '</form>'
          )) +
        '</div>';
    }

    rootEl.addEventListener('submit', async function (e) {
      e.preventDefault();
      var target = e.target;

      if (target.id === 'abolii-login-form') {
        setAlert('', 'error');
        var email = document.getElementById('abolii-acc-email').value.trim();
        var pass = document.getElementById('abolii-acc-pass').value;
        try {
          await apiFetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email: email, password: pass })
          });
          setAlert('Signed in to your ABOLII account.', 'success');
          await loadSessionData(true);
          showToast('Welcome back to ABOLII');
        } catch (err) {
          setAlert(err.message, 'error');
          renderAccount();
        }
        return;
      }

      if (target.id === 'abolii-register-form') {
        var rName = document.getElementById('abolii-reg-name').value.trim();
        var rEmail = document.getElementById('abolii-reg-email').value.trim();
        var rMob = document.getElementById('abolii-reg-mobile').value.trim();
        var rPass = document.getElementById('abolii-reg-pass').value;
        var rPass2 = document.getElementById('abolii-reg-pass2').value;
        if (rPass !== rPass2) {
          setAlert('Passwords do not match.', 'error');
          renderAccount();
          return;
        }
        try {
          await apiFetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name: rName, email: rEmail, mobile: rMob, password: rPass })
          });
          setAlert('Your ABOLII Patron Account is ready.', 'success');
          await loadSessionData(true);
          showToast('Account created');
        } catch (err) {
          setAlert(err.message, 'error');
          renderAccount();
        }
        return;
      }

      if (target.id === 'abolii-profile-form') {
        var fd = new FormData(target);
        try {
          var prof = await apiFetch('/api/account/profile', {
            method: 'PUT',
            body: JSON.stringify({
              name: fd.get('name'),
              email: fd.get('email'),
              mobile: fd.get('mobile')
            })
          });
          state.user = prof.user;
          setAlert('Profile updated successfully.', 'success');
          showToast('Profile saved');
        } catch (err) {
          setAlert(err.message, 'error');
        }
        renderAccount();
        return;
      }

      if (target.id === 'abolii-password-form') {
        var pfd = new FormData(target);
        if (pfd.get('newPassword') !== pfd.get('confirmPassword')) {
          setAlert('New passwords do not match.', 'error');
          renderAccount();
          return;
        }
        try {
          var pwRes = await apiFetch('/api/account/password', {
            method: 'POST',
            body: JSON.stringify({
              currentPassword: pfd.get('currentPassword'),
              newPassword: pfd.get('newPassword')
            })
          });
          setAlert(pwRes.message || 'Password updated.', 'success');
          showToast('Password updated');
        } catch (err) {
          setAlert(err.message, 'error');
        }
        renderAccount();
        return;
      }

      if (target.id === 'abolii-add-addr-form') {
        var afd = new FormData(target);
        try {
          var addrRes = await apiFetch('/api/account/addresses', {
            method: 'POST',
            body: JSON.stringify({
              label: afd.get('label'),
              fullName: afd.get('fullName'),
              mobile: afd.get('mobile'),
              line1: afd.get('line1'),
              city: afd.get('city'),
              state: afd.get('state'),
              pincode: afd.get('pincode'),
              isDefault: !!afd.get('isDefault')
            })
          });
          state.addresses = addrRes.addresses || [];
          setAlert('Delivery address saved.', 'success');
          showToast('Address added');
        } catch (err) {
          setAlert(err.message, 'error');
        }
        renderAccount();
        return;
      }

      var cancelNo = target.getAttribute('data-cancel-form');
      if (cancelNo) {
        var cfd = new FormData(target);
        try {
          var cRes = await apiFetch('/api/orders/' + encodeURIComponent(cancelNo) + '/cancel', {
            method: 'POST',
            body: JSON.stringify({ reason: cfd.get('reason') })
          });
          state.actionModal = null;
          state.orders = state.orders.map(function (ord) { return ord.orderNo === cancelNo ? cRes.order : ord; });
          setAlert('Cancellation request submitted for ' + cancelNo + '.', 'success');
          showToast('Cancellation requested');
        } catch (err) {
          setAlert(err.message, 'error');
        }
        renderAccount();
        return;
      }

      var returnNo = target.getAttribute('data-return-form');
      if (returnNo) {
        var rfd = new FormData(target);
        try {
          var rRes = await apiFetch('/api/orders/' + encodeURIComponent(returnNo) + '/return', {
            method: 'POST',
            body: JSON.stringify({
              requestType: rfd.get('requestType'),
              reason: rfd.get('reason'),
              weaveSealIntact: !!rfd.get('weaveSealIntact')
            })
          });
          state.actionModal = null;
          state.orders = state.orders.map(function (ord) { return ord.orderNo === returnNo ? rRes.order : ord; });
          setAlert('14-day return / exchange request submitted for ' + returnNo + '.', 'success');
          showToast('Return / Exchange requested');
        } catch (err) {
          setAlert(err.message, 'error');
        }
        renderAccount();
      }
    });

    rootEl.addEventListener('click', async function (e) {
      var authBtn = e.target.closest('[data-auth-mode]');
      if (authBtn) {
        state.authMode = authBtn.getAttribute('data-auth-mode');
        setAlert('', 'error');
        renderAccount();
        return;
      }

      var tabBtn = e.target.closest('[data-acc-tab]');
      if (tabBtn) {
        state.activeTab = tabBtn.getAttribute('data-acc-tab');
        state.actionModal = null;
        setAlert('', 'error');
        renderAccount();
        return;
      }

      if (e.target.closest('#abolii-logout-btn')) {
        try { await apiFetch('/api/auth/logout', { method: 'POST', body: '{}' }); } catch (err) {}
        state.user = null;
        state.addresses = [];
        state.orders = [];
        state.expandedOrderNo = '';
        state.actionModal = null;
        setAlert('Signed out safely.', 'success');
        renderAccount();
        showToast('Signed out');
        return;
      }

      var toggleOrd = e.target.closest('[data-toggle-order]');
      if (toggleOrd) {
        var ono = toggleOrd.getAttribute('data-toggle-order');
        state.expandedOrderNo = (state.expandedOrderNo === ono) ? '' : ono;
        state.actionModal = null;
        renderAccount();
        return;
      }

      var openCancel = e.target.closest('[data-open-cancel]');
      if (openCancel) {
        state.actionModal = { type: 'cancel', orderNo: openCancel.getAttribute('data-open-cancel') };
        renderAccount();
        return;
      }

      var openRet = e.target.closest('[data-open-return]');
      if (openRet) {
        state.actionModal = { type: 'return', orderNo: openRet.getAttribute('data-open-return') };
        renderAccount();
        return;
      }

      if (e.target.closest('[data-close-action]')) {
        state.actionModal = null;
        renderAccount();
        return;
      }

      var delAddr = e.target.closest('[data-del-addr]');
      if (delAddr) {
        var aid = delAddr.getAttribute('data-del-addr');
        try {
          var dRes = await apiFetch('/api/account/addresses/' + encodeURIComponent(aid), { method: 'DELETE' });
          state.addresses = dRes.addresses || [];
          setAlert('Address removed.', 'success');
          showToast('Address removed');
        } catch (err) {
          setAlert(err.message, 'error');
        }
        renderAccount();
        return;
      }

      var moveWishBtn = e.target.closest('[data-acc-wish-bag]');
      if (moveWishBtn) {
        var wIdx = Number(moveWishBtn.getAttribute('data-acc-wish-bag'));
        var wList = getWishlist();
        if (wList[wIdx]) {
          addItemToCart(Object.assign({}, wList[wIdx], { qty: 1 }));
          showToast(wList[wIdx].title + ' added to Shopping Bag');
        }
        return;
      }

      var rmWishBtn = e.target.closest('[data-acc-wish-rm]');
      if (rmWishBtn) {
        var rmIdx = Number(rmWishBtn.getAttribute('data-acc-wish-rm'));
        var wl = getWishlist();
        if (wl[rmIdx]) {
          var t = wl[rmIdx].title || 'Saree';
          wl.splice(rmIdx, 1);
          saveWishlist(wl);
          renderAccount();
          showToast(t + ' removed from Wishlist');
        }
      }
    });

    loadSessionData(false);
  }

  /* =========================================================================
     7. Shared Product Interactions (Quick View, Swatches, Wishlist, Add to Bag)
        & Contact / Newsletter Forms
     ========================================================================= */
  function initSharedHandlers() {
    var dialog = document.getElementById('abolii-quickview-dialog');
    var qvImg = dialog ? dialog.querySelector('[data-qv-img]') : null;
    var qvKicker = dialog ? dialog.querySelector('[data-qv-kicker]') : null;
    var qvTitle = dialog ? dialog.querySelector('[data-qv-title]') : null;
    var qvPrice = dialog ? dialog.querySelector('[data-qv-price]') : null;
    var qvDesc = dialog ? dialog.querySelector('[data-qv-desc]') : null;
    var qvColour = dialog ? dialog.querySelector('[data-qv-colour]') : null;
    var qvAddBtn = dialog ? dialog.querySelector('[data-qv-add]') : null;
    var qvWishBtn = dialog ? dialog.querySelector('[data-qv-wish]') : null;
    var qvDetailLink = dialog ? dialog.querySelector('[data-qv-detail]') : null;
    var currentCardData = null;

    function readCard(cardEl) {
      var sw = cardEl.querySelector('.abolii-swatch-dot.is-active');
      return {
        id: cardEl.getAttribute('data-product-id') || '',
        title: cardEl.getAttribute('data-product-title') || '',
        price: cardEl.getAttribute('data-product-price') || '',
        priceNum: parsePriceNum(cardEl.getAttribute('data-product-price')),
        colour: (sw && sw.getAttribute('data-colour')) || cardEl.getAttribute('data-default-colour') || 'Royal Maroon',
        image: cardEl.getAttribute('data-product-image') || '',
        desc: cardEl.getAttribute('data-product-desc') || '',
        url: cardEl.getAttribute('data-product-url') || resolvePage('all.html')
      };
    }

    if (dialog) {
      var closeBtn = dialog.querySelector('.abolii-qv-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          if (dialog.open) dialog.close();
          else dialog.removeAttribute('open');
        });
      }
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog && dialog.open) dialog.close();
      });
      if (qvAddBtn) {
        qvAddBtn.addEventListener('click', function () {
          if (currentCardData) {
            addItemToCart(currentCardData);
            if (dialog.open) dialog.close();
          }
        });
      }
      if (qvWishBtn) {
        qvWishBtn.addEventListener('click', function () {
          if (currentCardData) toggleWishlistItem(currentCardData);
        });
      }
    }

    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!(target instanceof Element)) return;

      var sw = target.closest('.abolii-product-card .abolii-swatch-dot');
      if (sw) {
        e.preventDefault();
        var card = sw.closest('.abolii-product-card');
        if (card) {
          card.querySelectorAll('.abolii-swatch-dot').forEach(function (b) { b.classList.remove('is-active'); });
          sw.classList.add('is-active');
          var newImg = sw.getAttribute('data-image');
          if (newImg) {
            var pImg = card.querySelector('.abolii-img-primary');
            if (pImg) pImg.src = newImg;
            card.setAttribute('data-product-image', newImg);
          }
        }
        return;
      }

      var wishBtn = target.closest('.abolii-wish-btn');
      if (wishBtn) {
        e.preventDefault();
        e.stopPropagation();
        var cardW = wishBtn.closest('.abolii-product-card');
        if (cardW) toggleWishlistItem(readCard(cardW));
        return;
      }

      var qvBtn = target.closest('[data-abolii-quickview]');
      if (qvBtn && dialog) {
        e.preventDefault();
        var cardQ = qvBtn.closest('.abolii-product-card');
        if (!cardQ) return;
        currentCardData = readCard(cardQ);
        if (qvImg) { qvImg.src = currentCardData.image; qvImg.alt = currentCardData.title; }
        if (qvKicker) qvKicker.textContent = cardQ.getAttribute('data-product-craft') || 'ABOLII | Sarees';
        if (qvTitle) qvTitle.textContent = currentCardData.title;
        if (qvPrice) qvPrice.textContent = currentCardData.price;
        if (qvDesc) qvDesc.textContent = currentCardData.desc;
        if (qvColour) qvColour.textContent = 'Colour: ' + currentCardData.colour + '  •  Length: 5.5m Saree + 0.9m Blouse';
        if (qvDetailLink) qvDetailLink.href = currentCardData.url;
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
        return;
      }

      var addBag = target.closest('[data-abolii-add-bag]');
      if (addBag) {
        e.preventDefault();
        var cardA = addBag.closest('.abolii-product-card');
        if (cardA) addItemToCart(readCard(cardA));
      }
    });

    /* Newsletter handler inside .theme-footer-group */
    var newsForm = document.querySelector('#shopify-section-sections--20118389358754__footer_m9NzUG form.email-signup__form');
    if (newsForm) {
      newsForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = newsForm.querySelector('input[type="email"]');
        var email = input ? input.value.trim() : '';
        var status = document.getElementById('abolii-newsletter-status');
        if (!email || email.indexOf('@') === -1) {
          if (status) status.textContent = 'Please enter a valid email address.';
          return;
        }
        if (input) input.value = '';
        if (status) status.textContent = 'Thank you for joining the World of ABOLII.';
        showToast('Subscribed to ABOLII Royal Heritage updates');
      });
    }

    /* Contact Us Form Handler (Database-Backed Enquiry Submission) */
    var contactForm = document.getElementById('abolii-contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var statusEl = document.getElementById('abolii-contact-status');
        var submitBtn = document.getElementById('abolii-con-submit');
        var nameEl = document.getElementById('abolii-con-name') || contactForm.querySelector('input[type="text"]');
        var emailEl = document.getElementById('abolii-con-email') || contactForm.querySelector('input[type="email"]');
        var phoneEl = document.getElementById('abolii-con-phone') || contactForm.querySelector('input[type="tel"]');
        var subjectEl = document.getElementById('abolii-con-subject');
        var msgEl = document.getElementById('abolii-con-message') || contactForm.querySelector('textarea');

        var payload = {
          name: nameEl ? nameEl.value.trim() : '',
          email: emailEl ? emailEl.value.trim() : '',
          phone: phoneEl ? phoneEl.value.trim() : '',
          subject: subjectEl ? subjectEl.value.trim() : 'General Saree Enquiry',
          message: msgEl ? msgEl.value.trim() : ''
        };

        function showConStatus(text, isOk) {
          if (!statusEl) return;
          statusEl.className = 'abolii-form-alert' + (isOk ? ' is-success' : '');
          statusEl.textContent = text;
        }

        if (payload.name.length < 2) {
          showConStatus('Please enter your full name.', false);
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
          showConStatus('Please enter a valid email address.', false);
          return;
        }
        if (payload.phone && !/^[6-9]\d{9}$/.test(payload.phone.replace(/[\s\-+]/g, '').replace(/^91(?=\d{10}$)/, ''))) {
          showConStatus('Please enter a valid 10-digit Indian phone number or leave blank.', false);
          return;
        }
        if (payload.subject.length < 3) {
          showConStatus('Please enter an enquiry subject.', false);
          return;
        }
        if (payload.message.length < 10) {
          showConStatus('Please enter a message of at least 10 characters.', false);
          return;
        }

        if (submitBtn) submitBtn.disabled = true;
        try {
          var res = await apiFetch('/api/contact', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          contactForm.reset();
          showConStatus((res.message || 'Thank you. Enquiry recorded.') + (res.enquiryNo ? ' Reference: ' + res.enquiryNo : ''), true);
          showToast('Enquiry saved (' + (res.enquiryNo || 'ABOLII Atelier') + ')');
        } catch (err) {
          showConStatus(err.message || 'Could not submit enquiry. Please try again.', false);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }
  }

  /* =========================================================================
     8. FAQ Accordion (Live Database Content + Static Fallback)
     ========================================================================= */
  function initFaqSection() {
    var rootEl = document.getElementById('abolii-faq-root');
    if (!rootEl) return;

    var FALLBACK_FAQS = [
      { id: 1, category: 'Products & Saree Details', question: 'Do ABOLII sarees include an unstitched blouse piece?', answer: 'Yes, each signature handwoven silk and bridal saree includes a matching 0.9-metre unstitched blouse length unless stated otherwise.' },
      { id: 2, category: 'Orders', question: 'Can I modify or cancel my saree order after placing it?', answer: 'You may request a cancellation from My Account -> Orders & Tracking before your saree is delivered or already cancelled.' },
      { id: 3, category: 'Payments', question: 'Which payment methods does ABOLII accept?', answer: 'ABOLII supports UPI, Credit & Debit Cards, Net Banking (via Razorpay), and Cash on Delivery up to ₹50,000.' },
      { id: 4, category: 'Shipping', question: 'How long does domestic and international delivery take?', answer: 'Orders dispatch within 24–48 business hours. Domestic delivery takes 3–5 business days in major cities (5–7 business days elsewhere); international delivery arrives in 6–10 business days.' },
      { id: 5, category: 'Returns & Refunds', question: 'What is ABOLII\'s return policy?', answer: 'Unused, unworn sarees with original ABOLII weave seals and blouse pieces intact may be returned within 14 days of delivery.' },
      { id: 6, category: 'Exchanges', question: 'How do I request a shade or saree exchange?', answer: 'Open My Account -> Orders & Tracking within 14 days of order delivery, confirm weave seals are intact, and submit Request Return / Exchange.' },
      { id: 7, category: 'Order Tracking', question: 'How can I track my ABOLII saree shipment?', answer: 'Open Order Tracking and verify using your Order ID plus your registered email address or 10-digit mobile number.' }
    ];

    var activeCat = 'All';
    var openIds = {};

    function renderFaqs() {
      var list = (STOREFRONT_CACHE && Array.isArray(STOREFRONT_CACHE.faqs) && STOREFRONT_CACHE.faqs.length)
        ? STOREFRONT_CACHE.faqs
        : FALLBACK_FAQS;

      var cats = ['All'];
      list.forEach(function (f) {
        if (cats.indexOf(f.category) === -1) cats.push(f.category);
      });

      var filtered = activeCat === 'All'
        ? list
        : list.filter(function (f) { return f.category === activeCat; });

      var grouped = {};
      filtered.forEach(function (f) {
        if (!grouped[f.category]) grouped[f.category] = [];
        grouped[f.category].push(f);
      });

      var tabsHtml =
        '<div class="abolii-faq-cats" role="tablist">' +
          cats.map(function (c) {
            return '<button type="button" class="abolii-faq-cat-btn' + (c === activeCat ? ' is-active' : '') + '" data-faq-cat="' + escHtml(c) + '">' + escHtml(c) + '</button>';
          }).join('') +
        '</div>';

      var groupsHtml = Object.keys(grouped).map(function (catName) {
        var itemsHtml = grouped[catName].map(function (item) {
          var isOpen = !!openIds[String(item.id)];
          return (
            '<div class="abolii-faq-item' + (isOpen ? ' is-open' : '') + '">' +
              '<button type="button" class="abolii-faq-q" data-faq-toggle="' + escHtml(String(item.id)) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
                '<span>' + escHtml(item.question) + '</span>' +
                '<span aria-hidden="true">' + (isOpen ? '−' : '+') + '</span>' +
              '</button>' +
              '<div class="abolii-faq-a">' + escHtml(item.answer) + '</div>' +
            '</div>'
          );
        }).join('');
        return '<h3 class="abolii-faq-group-title">' + escHtml(catName) + '</h3><div>' + itemsHtml + '</div>';
      }).join('');

      rootEl.innerHTML = '<div class="abolii-faq-wrap">' + tabsHtml + groupsHtml + '</div>';
    }

    rootEl.addEventListener('click', function (e) {
      var catBtn = e.target.closest('[data-faq-cat]');
      if (catBtn) {
        activeCat = catBtn.getAttribute('data-faq-cat');
        renderFaqs();
        return;
      }
      var qBtn = e.target.closest('[data-faq-toggle]');
      if (qBtn) {
        var fid = qBtn.getAttribute('data-faq-toggle');
        openIds[fid] = !openIds[fid];
        renderFaqs();
      }
    });

    document.addEventListener('abolii:storefront-ready', renderFaqs);
    renderFaqs();
  }

  /* =========================================================================
     9. Public Order Tracking Page (Order ID + Email/Mobile Verification)
     ========================================================================= */
  function initTrackOrderPage() {
    var rootEl = document.getElementById('abolii-track-order-root');
    if (!rootEl) return;

    var params = new URLSearchParams(window.location.search);
    var state = {
      orderNo: (params.get('order') || '').trim().toUpperCase(),
      contact: '',
      loading: false,
      errorMsg: '',
      result: null
    };

    function renderTrack() {
      var resHtml = '';
      if (state.result && state.result.order) {
        var o = state.result.order;
        var sup = state.result.support || {};
        var delInfo = state.result.deliveryOptionInfo || {};
        var addr = o.shippingAddress || {};
        var waDigits = String(sup.whatsapp || '+912248901234').replace(/[^\d]/g, '');
        if (waDigits.length === 10) waDigits = '91' + waDigits;

        var stepsHtml = (o.trackingSteps || []).map(function (st) {
          return '<div class="abolii-track-step' + (st.done ? ' is-done' : '') + '">' + (st.done ? '✓ ' : '') + escHtml(st.label) + '</div>';
        }).join('');

        var itemsHtml = (o.items || []).map(function (it) {
          return (
            '<div style="display:flex; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px solid rgba(30,24,26,0.08); font-size:13px;">' +
              '<div style="display:flex; gap:10px; align-items:center;">' +
                '<img src="' + escHtml(resolveAsset(it.image || 'images/abolii-col-banarasi.jpg')) + '" alt="' + escHtml(it.title) + '" style="width:48px; height:60px; object-fit:cover; background:#EDE3D5;">' +
                '<div><strong>' + escHtml(it.title) + '</strong><div style="font-size:11.5px; color:#5A4F52;">Colour: ' + escHtml(it.colour || 'Classic') + ' &middot; Qty: ' + Number(it.qty || 1) + '</div></div>' +
              '</div>' +
              '<strong>' + escHtml(formatINR(Number(it.lineTotal || (it.priceNum * (it.qty || 1))))) + '</strong>' +
            '</div>'
          );
        }).join('');

        resHtml =
          '<div class="abolii-order-card" style="margin-top:24px;">' +
            '<div class="abolii-order-head">' +
              '<div>' +
                '<p style="font-size:10.5px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#6B1D2F; margin:0 0 4px;">Verified Shipment Record</p>' +
                '<h2 style="margin:0; font-size:18px; text-transform:uppercase;">Order ' + escHtml(o.orderNo) + '</h2>' +
                '<span style="font-size:12px; color:#5A4F52;">Placed ' + escHtml(o.date) + ' &middot; Patron: ' + escHtml(o.customerName) + '</span>' +
              '</div>' +
              '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">' +
                '<span class="abolii-badge ' + statusBadgeClass(o.orderStatus) + '">Status: ' + escHtml(o.orderStatus) + '</span>' +
                '<span class="abolii-badge ' + statusBadgeClass(o.paymentStatus) + '">' + escHtml(o.paymentMethod) + ': ' + escHtml(o.paymentStatus) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="abolii-track-steps-5">' + stepsHtml + '</div>' +
            '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:16px; margin:16px 0; font-size:12.5px; color:#5A4F52;">' +
              '<div style="background:#FCF9F5; border:1px solid rgba(176,141,87,0.25); padding:14px;">' +
                '<strong style="display:block; font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#6B1D2F; margin-bottom:6px;">Courier &amp; Dispatch Details</strong>' +
                'Courier: <strong>' + escHtml(o.courierPartner || 'Blue Dart Insured Heirloom') + '</strong><br>' +
                'Tracking ID: <strong>' + escHtml(o.trackingCode || 'Pending') + '</strong><br>' +
                'Delivery Tier: ' + escHtml(delInfo.label || o.deliveryOption) + (delInfo.sla ? ' (' + escHtml(delInfo.sla) + ')' : '') + '<br>' +
                (o.shipmentNotes ? 'Note: ' + escHtml(o.shipmentNotes) + '<br>' : '') +
                (o.trackingUrl ? '<a href="' + escHtml(o.trackingUrl) + '" target="_blank" rel="noopener noreferrer" style="color:#6B1D2F; font-weight:700;">Open Courier Portal &rarr;</a>' : '') +
              '</div>' +
              '<div style="background:#FCF9F5; border:1px solid rgba(176,141,87,0.25); padding:14px;">' +
                '<strong style="display:block; font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#6B1D2F; margin-bottom:6px;">Destination &amp; Summary</strong>' +
                escHtml(addr.line1 || '') + '<br>' +
                escHtml((addr.city || '') + ', ' + (addr.state || '') + ' ' + (addr.pincode || '')) + '<br>' +
                'Subtotal: ' + escHtml(formatINR(o.subtotal)) + (o.couponDiscount > 0 ? ' &minus; ' + escHtml(formatINR(o.couponDiscount)) : '') + '<br>' +
                'Shipping: ' + (o.shippingCharge === 0 ? 'Complimentary (₹0)' : escHtml(formatINR(o.shippingCharge))) + ' &middot; <strong>Total: ' + escHtml(formatINR(o.finalTotal)) + '</strong>' +
              '</div>' +
              '<div style="background:#FCF9F5; border:1px solid rgba(176,141,87,0.25); padding:14px;">' +
                '<strong style="display:block; font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#6B1D2F; margin-bottom:6px;">Atelier Support</strong>' +
                'Tel: <a href="tel:' + escHtml(String(sup.phone || '+912248901234').replace(/[^+\d]/g, '')) + '" style="color:#6B1D2F;">' + escHtml(sup.phone || '+91 22 4890 1234') + '</a><br>' +
                'Email: <a href="mailto:' + escHtml(sup.email || 'concierge@aboliisarees.com') + '" style="color:#6B1D2F;">' + escHtml(sup.email || 'concierge@aboliisarees.com') + '</a><br>' +
                'WhatsApp: <a href="https://wa.me/' + escHtml(waDigits) + '" target="_blank" rel="noopener noreferrer" style="color:#1F5B39; font-weight:700;">Chat with Concierge &rarr;</a><br>' +
                '<a href="./contact-us.html" style="color:#6B1D2F; text-decoration:underline;">Submit Enquiry Form</a>' +
              '</div>' +
            '</div>' +
            '<div>' + itemsHtml + '</div>' +
          '</div>';
      }

      rootEl.innerHTML =
        '<div class="abolii-track-wrap">' +
          '<div class="abolii-form-box" style="max-width:600px;">' +
            '<form id="abolii-track-form" novalidate>' +
              '<div class="abolii-co-grid-2">' +
                '<label class="abolii-co-label">Order ID<input class="abolii-input" type="text" id="abolii-trk-orderno" value="' + escHtml(state.orderNo) + '" placeholder="ABL-123456" required></label>' +
                '<label class="abolii-co-label">Registered Email or Mobile<input class="abolii-input" type="text" id="abolii-trk-contact" value="' + escHtml(state.contact) + '" placeholder="patron@example.com or 9820123456" required></label>' +
              '</div>' +
              (state.errorMsg ? '<div class="abolii-form-alert" role="alert">' + escHtml(state.errorMsg) + '</div>' : '') +
              '<button type="submit" class="abolii-btn-primary" style="margin-top:6px;"' + (state.loading ? ' disabled' : '') + '>' + (state.loading ? 'Verifying Order...' : 'Verify & Track Order') + '</button>' +
            '</form>' +
          '</div>' +
          resHtml +
        '</div>';
    }

    rootEl.addEventListener('submit', async function (e) {
      var form = e.target.closest('#abolii-track-form');
      if (!form) return;
      e.preventDefault();
      state.orderNo = document.getElementById('abolii-trk-orderno').value.trim().toUpperCase();
      state.contact = document.getElementById('abolii-trk-contact').value.trim();
      if (!state.orderNo || !state.contact) {
        state.errorMsg = 'Please enter both your Order ID and registered email or mobile number.';
        state.result = null;
        renderTrack();
        return;
      }
      state.loading = true;
      state.errorMsg = '';
      renderTrack();
      try {
        var res = await apiFetch('/api/orders/track', {
          method: 'POST',
          body: JSON.stringify({ orderNo: state.orderNo, contact: state.contact })
        });
        state.loading = false;
        state.result = res;
      } catch (err) {
        state.loading = false;
        state.result = null;
        state.errorMsg = err.message || 'Unable to verify order details.';
      }
      renderTrack();
    });

    renderTrack();
  }

  function boot() {
    saveCart(getCart());
    saveWishlist(getWishlist());
    syncWishButtons();
    initCollectionPage();
    initProductDetailPage();
    initGiftCardPage();
    initCartPage();
    initWishlistPage();
    initAccountPage();
    initFaqSection();
    initTrackOrderPage();
    initSharedHandlers();
    hydrateStorefrontFromDb();
    window.addEventListener('pageshow', function () {
      saveCart(getCart());
      saveWishlist(getWishlist());
      syncWishButtons();
    });
    window.addEventListener('storage', function () {
      saveCart(getCart());
      saveWishlist(getWishlist());
      syncWishButtons();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
