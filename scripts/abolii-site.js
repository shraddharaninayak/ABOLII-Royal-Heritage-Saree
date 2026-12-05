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
    if (rel.indexOf('http') === 0 || rel.indexOf('./') === 0 || rel.indexOf('../') === 0 || rel.indexOf('/') === 0) {
      return rel;
    }
    return getPrefix() + '/' + rel;
  }

  function resolvePage(rel) {
    if (!rel) return '';
    if (rel.indexOf('http') === 0) return rel;
    var p = getPrefix();
    if (p === '..') return './' + rel;
    return './pages/' + rel;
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

  function getWishlist() {
    try {
      var raw = localStorage.getItem('abolii_wishlist') || localStorage.getItem('iwish_items');
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveWishlist(list) {
    try {
      var s = JSON.stringify(list);
      localStorage.setItem('abolii_wishlist', s);
      localStorage.setItem('iwish_items', s);
    } catch (e) {}
    document.querySelectorAll('.iwish-counter, [data-iwish-counter]').forEach(function (el) {
      el.textContent = String(list.length);
      if (el.hasAttribute('data-iwish-counter')) {
        el.setAttribute('data-iwish-counter', String(list.length));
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

  function addItemToCart(item) {
    var cart = getCart();
    var existing = cart.find(function (c) {
      return c.id === item.id && c.colour === item.colour;
    });
    if (existing) {
      existing.qty = Number(existing.qty || 1) + Number(item.qty || 1);
    } else {
      cart.push({
        id: item.id,
        title: item.title,
        price: item.price,
        priceNum: item.priceNum || parsePriceNum(item.price),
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

  /* =========================================================================
     4. Shopping Bag (Cart & Checkout) Controller
     ========================================================================= */
  function initCartPage() {
    var rootEl = document.getElementById('abolii-cart-root');
    if (!rootEl) return;

    function renderCart() {
      var cart = getCart();
      if (!cart.length) {
        rootEl.innerHTML =
          '<div style="text-align:center; padding:64px 20px; border:1px solid rgba(176,141,87,0.28); background:#FCF9F5;">' +
            '<p style="font-size:15px; letter-spacing:0.06em; text-transform:uppercase; margin:0 0 10px; color:#1E181A;">Your shopping bag is currently empty</p>' +
            '<p style="font-size:13.5px; color:#5A4F52; margin:0 0 24px;">Explore our handwoven Banarasi, Kanjivaram, Silk, and Bridal sarees.</p>' +
            '<a href="./all.html" class="abolii-btn-primary" style="width:auto; display:inline-flex; padding-inline:32px;">Explore Collection</a>' +
          '</div>';
        return;
      }

      var subtotal = 0;
      var rowsHtml = cart.map(function (item, idx) {
        var unit = item.priceNum || parsePriceNum(item.price);
        var q = Number(item.qty || 1);
        subtotal += unit * q;
        return (
          '<div class="abolii-cart-row" data-cart-idx="' + idx + '">' +
            '<div class="abolii-cart-thumb"><img src="' + escHtml(resolveAsset(item.image || 'images/abolii-col-banarasi.jpg')) + '" alt="' + escHtml(item.title) + '"></div>' +
            '<div>' +
              '<a href="' + escHtml(item.url || './all.html') + '" style="font-size:13px; font-weight:700; letter-spacing:0.04em; text-transform:uppercase; color:#1E181A; text-decoration:none;">' + escHtml(item.title) + '</a>' +
              '<p style="font-size:12px; color:#5A4F52; margin:4px 0 8px;">Colour / Variant: ' + escHtml(item.colour || 'Classic') + '</p>' +
              '<div style="display:flex; align-items:center; gap:16px;">' +
                '<div class="abolii-qty-box">' +
                  '<button type="button" data-qty-delta="-1" aria-label="Decrease quantity">&minus;</button>' +
                  '<span>' + q + '</span>' +
                  '<button type="button" data-qty-delta="1" aria-label="Increase quantity">+</button>' +
                '</div>' +
                '<button type="button" class="abolii-link-btn" data-remove-item="true" style="color:#6B1D2F;">Remove</button>' +
              '</div>' +
            '</div>' +
            '<div style="font-size:14px; font-weight:600; color:#1E181A;">' + escHtml(formatINR(unit * q)) + '</div>' +
          '</div>'
        );
      }).join('');

      rootEl.innerHTML =
        '<div class="abolii-cart-layout">' +
          '<div>' + rowsHtml + '</div>' +
          '<div class="abolii-summary-box">' +
            '<h2 style="font-size:14px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; margin:0 0 18px;">Order Summary</h2>' +
            '<div style="display:flex; justify-content:space-between; font-size:13.5px; margin-bottom:10px;"><span>Subtotal</span><strong>' + formatINR(subtotal) + '</strong></div>' +
            '<div style="display:flex; justify-content:space-between; font-size:13px; color:#5A4F52; margin-bottom:16px; padding-bottom:16px; border-bottom:1px solid rgba(30,24,26,0.1);"><span>Insured Heirloom Shipping</span><span>Complimentary</span></div>' +
            '<div style="display:flex; justify-content:space-between; font-size:15px; font-weight:700; margin-bottom:20px;"><span>Total</span><span>' + formatINR(subtotal) + '</span></div>' +
            '<form id="abolii-checkout-form">' +
              '<label style="display:block; font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:10px;">Patron Name<input class="abolii-input" type="text" required id="abolii-co-name" placeholder="Ananya Verma"></label>' +
              '<label style="display:block; font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:10px;">Email Address<input class="abolii-input" type="email" required id="abolii-co-email" placeholder="patron@example.com"></label>' +
              '<label style="display:block; font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:16px;">Delivery City / Address<input class="abolii-input" type="text" required id="abolii-co-addr" placeholder="Mumbai, Maharashtra"></label>' +
              '<button type="submit" class="abolii-btn-primary">Complete Heirloom Order</button>' +
            '</form>' +
          '</div>' +
        '</div>';
    }

    rootEl.addEventListener('click', function (e) {
      var row = e.target.closest('[data-cart-idx]');
      if (!row) return;
      var idx = Number(row.getAttribute('data-cart-idx'));
      var cart = getCart();
      if (!cart[idx]) return;

      var qtyBtn = e.target.closest('[data-qty-delta]');
      if (qtyBtn) {
        var delta = Number(qtyBtn.getAttribute('data-qty-delta'));
        var nextQ = Number(cart[idx].qty || 1) + delta;
        if (nextQ <= 0) cart.splice(idx, 1);
        else cart[idx].qty = nextQ;
        saveCart(cart);
        renderCart();
        return;
      }
      if (e.target.closest('[data-remove-item]')) {
        var removedTitle = cart[idx].title;
        cart.splice(idx, 1);
        saveCart(cart);
        renderCart();
        showToast(removedTitle + ' removed from Shopping Bag');
      }
    });

    rootEl.addEventListener('submit', function (e) {
      var form = e.target.closest('#abolii-checkout-form');
      if (!form) return;
      e.preventDefault();
      var cart = getCart();
      var total = cart.reduce(function (s, it) { return s + (it.priceNum || parsePriceNum(it.price)) * Number(it.qty || 1); }, 0);
      var orderNo = 'ABL-' + Math.floor(100000 + Math.random() * 900000);
      var name = document.getElementById('abolii-co-name').value.trim();
      var addr = document.getElementById('abolii-co-addr').value.trim();
      try {
        var orders = JSON.parse(localStorage.getItem('abolii_orders') || '[]');
        orders.unshift({ id: orderNo, date: new Date().toLocaleDateString('en-IN'), total: formatINR(total), items: cart, customer: name, address: addr });
        localStorage.setItem('abolii_orders', JSON.stringify(orders));
      } catch (err) {}
      saveCart([]);
      rootEl.innerHTML =
        '<div style="text-align:center; padding:56px 24px; border:1px solid #B08D57; background:#FCF9F5;">' +
          '<p style="font-size:11px; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:#6B1D2F; margin:0 0 8px;">Order Confirmed</p>' +
          '<h2 style="font-size:22px; text-transform:uppercase; margin:0 0 12px;">Thank You, ' + escHtml(name) + '</h2>' +
          '<p style="font-size:14px; color:#5A4F52; margin:0 0 18px;">Reservation reference <strong>' + orderNo + '</strong> (' + formatINR(total) + ') for delivery to ' + escHtml(addr) + ' is recorded cleanly in your account.</p>' +
          '<a href="./login.html" class="abolii-btn-primary" style="width:auto; display:inline-flex; padding-inline:28px;">View Order History</a>' +
        '</div>';
    });

    renderCart();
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
            '<p style="font-size:13.5px; color:#5A4F52; margin:0 0 24px;">Save favourite Banarasi, Kanjivaram, and Bridal sarees while you browse.</p>' +
            '<a href="./all.html" class="abolii-btn-primary" style="width:auto; display:inline-flex; padding-inline:32px;">Discover Sarees</a>' +
          '</div>';
        return;
      }

      rootEl.innerHTML =
        '<div class="abolii-catalog-grid">' +
        list.map(function (it, idx) {
          var pUrl = resolvePage('nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(it.id || 'abolii-banarasi-01'));
          return (
            '<article class="abolii-product-card" data-wish-idx="' + idx + '">' +
              '<div class="abolii-product-card__media">' +
                '<a href="' + escHtml(pUrl) + '"><img class="abolii-img-primary" src="' + escHtml(resolveAsset(it.image || 'images/abolii-col-banarasi.jpg')) + '" alt="' + escHtml(it.title) + '"></a>' +
              '</div>' +
              '<div class="abolii-product-card__info">' +
                '<a href="' + escHtml(pUrl) + '" class="abolii-product-card__title">' + escHtml(it.title) + '</a>' +
                '<span class="abolii-product-card__price">' + escHtml(it.price || '₹24,500') + '</span>' +
              '</div>' +
              '<div class="abolii-product-card__actions" style="margin-top:10px;">' +
                '<button type="button" class="abolii-link-btn" data-wish-move="true">Move to Bag</button>' +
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
          colour: item.colour || 'Classic',
          image: item.image,
          url: item.url,
          qty: 1
        });
      } else if (e.target.closest('[data-wish-remove]')) {
        list.splice(idx, 1);
        saveWishlist(list);
        renderWish();
        showToast('Removed from Wishlist');
      }
    });

    renderWish();
  }

  /* =========================================================================
     6. Customer Account (Sign In / Create Account / Order History)
     ========================================================================= */
  function initAccountPage() {
    var rootEl = document.getElementById('abolii-account-root');
    if (!rootEl) return;

    function renderAccount() {
      var user = null;
      try {
        user = JSON.parse(localStorage.getItem('abolii_user') || 'null');
      } catch (e) {}

      if (user && user.email) {
        var orders = [];
        try { orders = JSON.parse(localStorage.getItem('abolii_orders') || '[]'); } catch (e) {}
        var ordersHtml = orders.length
          ? orders.map(function (o) {
              return '<div style="padding:14px 0; border-bottom:1px solid rgba(30,24,26,0.1); display:flex; justify-content:space-between; font-size:13px;"><span><strong>' + escHtml(o.id) + '</strong> &middot; ' + escHtml(o.date) + '</span><span>' + escHtml(o.total) + '</span></div>';
            }).join('')
          : '<p style="font-size:13px; color:#5A4F52;">You have no recent heritage saree orders yet.</p>';

        rootEl.innerHTML =
          '<div class="abolii-form-box" style="max-width:680px;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">' +
              '<div><p style="font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#6B1D2F; margin:0 0 4px;">Patron Profile</p><h2 style="margin:0; font-size:20px; text-transform:uppercase;">Welcome, ' + escHtml(user.name || user.email) + '</h2></div>' +
              '<button type="button" id="abolii-logout-btn" class="abolii-link-btn" style="color:#6B1D2F;">Sign Out</button>' +
            '</div>' +
            '<p style="font-size:13px; color:#5A4F52; margin:0 0 24px;">Account Email: <strong>' + escHtml(user.email) + '</strong></p>' +
            '<h3 style="font-size:13px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; border-bottom:1px solid rgba(30,24,26,0.12); padding-bottom:8px;">Order History</h3>' +
            ordersHtml +
            '<div style="display:flex; gap:12px; margin-top:24px;">' +
              '<a href="./all.html" class="abolii-btn-primary">Browse Sarees</a>' +
              '<a href="./iwish.html" class="abolii-btn-outline" style="margin-top:0;">View Wishlist</a>' +
            '</div>' +
          '</div>';
        return;
      }

      rootEl.innerHTML =
        '<div class="abolii-form-box">' +
          '<p style="font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#6B1D2F; text-align:center; margin:0 0 8px;">ABOLII Patron Club</p>' +
          '<h1 class="h3" style="text-align:center; text-transform:uppercase; margin:0 0 8px;">My Account</h1>' +
          '<p style="font-size:13px; color:#5A4F52; text-align:center; margin:0 0 24px;">Sign in or create an account to save sarees and review orders.</p>' +
          '<form id="abolii-login-form">' +
            '<label style="display:block; font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:14px;">Full Name (Optional for Sign In)<input class="abolii-input" type="text" id="abolii-acc-name" placeholder="Ananya Verma"></label>' +
            '<label style="display:block; font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:14px;">Email Address<input class="abolii-input" type="email" required id="abolii-acc-email" placeholder="patron@aboliisarees.com"></label>' +
            '<label style="display:block; font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:20px;">Password<input class="abolii-input" type="password" required id="abolii-acc-pass" placeholder="••••••••"></label>' +
            '<button type="submit" class="abolii-btn-primary">Sign In / Register</button>' +
          '</form>' +
        '</div>';
    }

    rootEl.addEventListener('submit', function (e) {
      if (e.target.id === 'abolii-login-form') {
        e.preventDefault();
        var name = document.getElementById('abolii-acc-name').value.trim();
        var email = document.getElementById('abolii-acc-email').value.trim();
        try {
          localStorage.setItem('abolii_user', JSON.stringify({ name: name || email.split('@')[0], email: email }));
        } catch (err) {}
        renderAccount();
        showToast('Signed in to ABOLII Account');
      }
    });

    rootEl.addEventListener('click', function (e) {
      if (e.target.id === 'abolii-logout-btn') {
        localStorage.removeItem('abolii_user');
        renderAccount();
        showToast('Signed out');
      }
    });

    renderAccount();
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

    /* Contact Us Form Handler */
    var contactForm = document.getElementById('abolii-contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var statusEl = document.getElementById('abolii-contact-status');
        contactForm.reset();
        if (statusEl) {
          statusEl.textContent = 'Thank you. Our Atelier Concierge will respond within 24 hours.';
        }
        showToast('Message received by ABOLII Atelier');
      });
    }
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
    initSharedHandlers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
