/**
 * ABOLII | Royal Heritage Sarees — Complete Product Details Controller
 * Consumes window.ABOLII_CATALOG as its consistent product source, enriching each
 * saree with 5 gallery views (Front, Full Saree, Pallu Close-Up, Border & Zari Details,
 * Fabric Texture Close-Up), hover/lightbox zoom, stock-guarded quantity selector,
 * Add to Cart & Buy Now, Wishlist sync, Pincode delivery checker, approved Policy
 * accordions, interactive Customer Reviews, and Related Sarees ("YOU MAY ALSO LIKE").
 */
(function () {
  'use strict';

  var HEART_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20.5S3.5 15 3.5 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 2.8C20.5 15 12 20.5 12 20.5Z" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var VIEW_LABELS = [
    'Front View',
    'Full Saree View',
    'Pallu Close-Up',
    'Border & Zari Details',
    'Fabric Texture Close-Up'
  ];

  var PDP_ENRICHMENTS = {
    'abolii-maheshwari-01': {
      weave: 'Maheshwari Reversible Bugdi Zari',
      stock: 8,
      compareAtPrice: '₹17,200',
      compareAtNum: 17200,
      blousePiece: 'Included (0.9m Unstitched Silk-Cotton Blouse)',
      rating: 4.9,
      reviewCount: 3,
      extraImages: [
        'images/abolii-col-maheshwari.jpg',
        'images/abolii-col-silk.jpg',
        'images/abolii-prod-maheshwari-detail.jpg',
        'images/abolii-about-craft.jpg',
        'images/abolii-col-handloom.jpg'
      ]
    },
    'abolii-irkal-01': {
      weave: 'Ilkal Tope-Teni Loop Join & Kasuti',
      stock: 6,
      compareAtPrice: '₹18,900',
      compareAtNum: 18900,
      blousePiece: 'Included (0.9m Running Pitloom Blouse)',
      rating: 4.9,
      extraImages: [
        'images/abolii-col-irkal.jpg',
        'images/abolii-ig-3.jpg',
        'images/abolii-prod-irkal-detail.jpg',
        'images/abolii-about-loom.jpg',
        'images/abolii-about-craft.jpg'
      ]
    },
    'abolii-kanjeevaram-01': {
      weave: 'Three-Shuttle Korvai Zari',
      stock: 4,
      compareAtPrice: '₹35,500',
      compareAtNum: 35500,
      blousePiece: 'Included (0.9m Running Zari Border Blouse)',
      rating: 5.0,
      extraImages: [
        'images/abolii-col-kanjivaram.jpg',
        'images/abolii-ig-2.jpg',
        'images/abolii-prod-kanjivaram-detail.jpg',
        'images/abolii-about-story.jpg',
        'images/abolii-about-craft.jpg'
      ]
    },
    'abolii-paithani-01': {
      weave: 'Yeola Tapestry Interlocked Paithani',
      stock: 4,
      compareAtPrice: '₹42,000',
      compareAtNum: 42000,
      blousePiece: 'Included (0.9m Gold-Bordered Mulberry Blouse)',
      rating: 5.0,
      extraImages: [
        'images/abolii-col-paithani.jpg',
        'images/abolii-prod-purple.jpg',
        'images/abolii-prod-paithani-detail.jpg',
        'images/abolii-ig-1.jpg',
        'images/abolii-about-craft.jpg'
      ]
    }
  };

  var DEFAULT_DEMO_REVIEWS = [
    {
      author: 'Meenakshi Deshmukh',
      city: 'Pune',
      rating: 5,
      date: 'November 2026 (Sample Review)',
      title: 'Exquisite zari lustre and graceful fall',
      body: 'The silk weight and antique zari border carry such unmistakable depth. Wrapped beautifully inside breathable muslin in the keepsake box.'
    },
    {
      author: 'Roshni Menon',
      city: 'Bengaluru',
      rating: 5,
      date: 'October 2026 (Sample Review)',
      title: 'Looks even richer in daylight than photographs',
      body: 'Wore this to a family morning muhurtham and received endless compliments on the weave craftsmanship and matching unstitched blouse piece.'
    },
    {
      author: 'Arundhati Iyer',
      city: 'Chennai',
      rating: 4,
      date: 'October 2026 (Sample Review)',
      title: 'Authentic heirloom feel & prompt delivery',
      body: 'Dispatched cleanly within 36 hours in express insured packaging. Needs mindful dry cleaning as advised in the care guide.'
    }
  ];

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveAsset(rel) {
    if (!rel) return '';
    if (rel.indexOf('http') === 0 || rel.indexOf('./') === 0 || rel.indexOf('../') === 0 || rel.indexOf('/') === 0) {
      return rel;
    }
    return '../' + rel;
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
        priceNum: item.priceNum,
        colour: item.colour,
        image: item.image,
        url: item.url,
        qty: Number(item.qty || 1)
      });
    }
    saveCart(cart);
  }

  function isWishlisted(prodId) {
    return getWishlist().some(function (w) {
      return (typeof w === 'string' ? w : String(w.id || '')) === prodId;
    });
  }

  function toggleWishlistItem(item) {
    var list = getWishlist();
    var idx = list.findIndex(function (w) {
      return (typeof w === 'string' ? w : String(w.id || '')) === item.id;
    });
    var added = false;
    if (idx !== -1) {
      list.splice(idx, 1);
      showToast(item.title + ' removed from Wishlist');
    } else {
      list.push(item);
      added = true;
      showToast(item.title + ' saved to Wishlist');
    }
    saveWishlist(list);
    return added;
  }

  function getStoredReviews(prodId) {
    try {
      var raw = localStorage.getItem('abolii_reviews_' + prodId);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveStoredReview(prodId, rev) {
    var existing = getStoredReviews(prodId);
    existing.unshift(rev);
    try {
      localStorage.setItem('abolii_reviews_' + prodId, JSON.stringify(existing));
    } catch (e) {}
  }

  function renderStars(n) {
    var full = Math.round(Number(n || 5));
    var s = '';
    for (var i = 1; i <= 5; i++) {
      s += i <= full ? '★' : '☆';
    }
    return s;
  }

  function buildGalleryViews(product, enrich, activeImg) {
    var pool = (enrich && enrich.extraImages) ? enrich.extraImages.slice() : product.images.slice();
    pool[0] = activeImg;
    var fallbacks = [
      'images/abolii-col-maheshwari.jpg',
      'images/abolii-col-irkal.jpg',
      'images/abolii-prod-kanjivaram-detail.jpg',
      'images/abolii-prod-paithani-detail.jpg',
      'images/abolii-about-craft.jpg'
    ];
    while (pool.length < 5) {
      pool.push(fallbacks[pool.length % fallbacks.length]);
    }
    return VIEW_LABELS.map(function (label, idx) {
      return {
        label: label,
        src: resolveAsset(pool[idx])
      };
    });
  }

  function initPdp() {
    if (!window.ABOLII_CATALOG || !window.ABOLII_CATALOG.products) return;

    var params = new URLSearchParams(window.location.search);
    var itemId = params.get('item') || 'abolii-maheshwari-01';
    var product = window.ABOLII_CATALOG.products.find(function (p) {
      return p.id === itemId || p.slug === itemId;
    }) || window.ABOLII_CATALOG.products[0];

    var enrich = PDP_ENRICHMENTS[product.id] || {};
    var maxStock = enrich.stock || 5;
    var selectedQty = 1;
    var selectedColour = (product.swatches && product.swatches[0]) ? product.swatches[0].name : product.colour;
    var activeImage = resolveAsset((product.swatches && product.swatches[0]) ? product.swatches[0].image : product.images[0]);
    var galleryViews = buildGalleryViews(product, enrich, activeImage);
    var activeViewIndex = 0;

    saveCart(getCart());
    saveWishlist(getWishlist());
    window.addEventListener('pageshow', function () {
      saveCart(getCart());
      saveWishlist(getWishlist());
    });

    /* Populate SEO & Page Heading */
    document.title = product.name + ' | ABOLII — Royal Heritage Sarees';
    var crumbCatEl = document.getElementById('abolii-pdp-crumb-cat');
    var crumbNameEl = document.getElementById('abolii-pdp-crumb-name');
    var catMeta = window.ABOLII_CATALOG.categories[product.category];
    if (crumbCatEl && catMeta) {
      crumbCatEl.textContent = catMeta.title;
      crumbCatEl.href = './all.html?category=' + encodeURIComponent(product.category);
    }
    if (crumbNameEl) crumbNameEl.textContent = product.name;

    document.getElementById('abolii-pdp-craft').textContent = product.craft;
    document.getElementById('abolii-pdp-title').textContent = product.name;
    document.getElementById('abolii-pdp-desc').textContent = product.description;
    document.getElementById('abolii-pdp-acc-desc').textContent =
      product.description + ' Crafted as part of the ABOLII Royal Heritage curation with heirloom-grade handloom artistry.';
    document.getElementById('abolii-pdp-acc-craft').textContent =
      'Fabric: ' + product.fabric + '. ' + product.weaveDetails + '.';
    document.getElementById('abolii-pdp-acc-care').textContent = product.care;
    document.getElementById('abolii-pdp-stock').textContent =
      (product.availability || 'In Stock') + ' (' + maxStock + ' pieces available in Atelier)';

    /* Price & Discount Display */
    var compareStr = product.compareAtPrice || enrich.compareAtPrice || '';
    var compareNum = enrich.compareAtNum || (compareStr ? parseInt(compareStr.replace(/[^0-9]/g, ''), 10) : 0);
    var priceRowEl = document.getElementById('abolii-pdp-price-row');
    if (priceRowEl) {
      var html = '<span class="abolii-pdp-price-current">' + esc(product.price) + '</span>';
      if (compareStr && compareNum > product.priceNum) {
        var pct = Math.round(((compareNum - product.priceNum) / compareNum) * 100);
        html += '<span class="abolii-pdp-price-original">' + esc(compareStr) + '</span>';
        html += '<span class="abolii-pdp-discount-pill">Save ' + pct + '%</span>';
      }
      priceRowEl.innerHTML = html;
    }

    /* Render Specifications Table */
    function renderSpecs() {
      var specsEl = document.getElementById('abolii-pdp-specs');
      if (!specsEl) return;
      var weaveLabel = enrich.weave || product.craft;
      var sareeLen = product.length ? product.length.split('+')[0].trim() : '5.5 metres';
      var blouseVal = enrich.blousePiece || 'Included (0.9m Unstitched Matching Blouse Piece)';
      var rows = [
        ['Fabric', product.fabric],
        ['Weave', weaveLabel],
        ['Colour', selectedColour],
        ['Saree Length', sareeLen],
        ['Blouse Piece', blouseVal],
        ['Occasion', product.occasion],
        ['Care Instructions', product.care]
      ];
      specsEl.innerHTML = rows.map(function (r) {
        return '<div class="abolii-specs-row"><span class="abolii-specs-label">' + esc(r[0]) + '</span><span class="abolii-specs-val">' + esc(r[1]) + '</span></div>';
      }).join('');
    }
    renderSpecs();

    /* Gallery Rendering + Hover & Lightbox Zoom */
    var mainImgEl = document.getElementById('abolii-main-img');
    var stageEl = document.getElementById('abolii-main-stage');
    var stageLabelEl = document.getElementById('abolii-stage-label');
    var thumbColEl = document.getElementById('abolii-thumb-col');

    function renderGallery() {
      var activeView = galleryViews[activeViewIndex] || galleryViews[0];
      if (mainImgEl) {
        mainImgEl.src = activeView.src;
        mainImgEl.alt = product.name + ' — ' + activeView.label;
      }
      if (stageLabelEl) stageLabelEl.textContent = activeView.label;
      if (thumbColEl) {
        thumbColEl.innerHTML = galleryViews.map(function (v, idx) {
          return (
            '<button type="button" class="abolii-thumb-btn' + (idx === activeViewIndex ? ' is-active' : '') + '" data-thumb-idx="' + idx + '" aria-label="View ' + esc(v.label) + '">' +
              '<img src="' + esc(v.src) + '" alt="' + esc(v.label) + '" loading="eager">' +
              '<span class="abolii-thumb-btn__tag">' + esc(v.label.replace(' Close-Up', '').replace(' Details', '')) + '</span>' +
            '</button>'
          );
        }).join('');
      }
    }
    renderGallery();

    if (thumbColEl) {
      thumbColEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-thumb-idx]');
        if (!btn) return;
        activeViewIndex = Number(btn.getAttribute('data-thumb-idx'));
        if (stageEl) stageEl.classList.remove('is-zoomed');
        if (mainImgEl) mainImgEl.style.transformOrigin = 'center center';
        renderGallery();
      });
    }

    if (stageEl && mainImgEl) {
      stageEl.addEventListener('mousemove', function (e) {
        if (!stageEl.classList.contains('is-zoomed')) return;
        var rect = stageEl.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        mainImgEl.style.transformOrigin = x.toFixed(1) + '% ' + y.toFixed(1) + '%';
      });
      stageEl.addEventListener('mouseleave', function () {
        stageEl.classList.remove('is-zoomed');
        mainImgEl.style.transformOrigin = 'center center';
      });
      stageEl.addEventListener('click', function (e) {
        if (e.target.closest('#abolii-open-lightbox')) return;
        stageEl.classList.toggle('is-zoomed');
        if (!stageEl.classList.contains('is-zoomed')) {
          mainImgEl.style.transformOrigin = 'center center';
        }
      });
    }

    var lbDialog = document.getElementById('abolii-zoom-dialog');
    var lbBtn = document.getElementById('abolii-open-lightbox');
    var lbImg = document.getElementById('abolii-zoom-img');
    var lbClose = document.getElementById('abolii-zoom-close');
    if (lbBtn && lbDialog && lbImg) {
      lbBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        lbImg.src = galleryViews[activeViewIndex].src;
        lbImg.alt = product.name + ' zoom view';
        if (typeof lbDialog.showModal === 'function') lbDialog.showModal();
        else lbDialog.setAttribute('open', '');
      });
      if (lbClose) lbClose.addEventListener('click', function () { lbDialog.close ? lbDialog.close() : lbDialog.removeAttribute('open'); });
      lbDialog.addEventListener('click', function (e) {
        if (e.target === lbDialog) lbDialog.close ? lbDialog.close() : lbDialog.removeAttribute('open');
      });
    }

    /* Colour Swatch Variations */
    var swatchWrap = document.getElementById('abolii-pdp-swatches');
    var colourNameEl = document.getElementById('abolii-pdp-colour-name');
    if (colourNameEl) colourNameEl.textContent = selectedColour;
    if (swatchWrap && product.swatches) {
      swatchWrap.innerHTML = product.swatches.map(function (sw, i) {
        return (
          '<button type="button" class="abolii-pdp-swatch-btn' + (i === 0 ? ' is-active' : '') + '" data-sw-idx="' + i + '">' +
            '<span class="abolii-pdp-swatch-btn__dot" style="background-color:' + esc(sw.hex) + ';"></span>' +
            '<span>' + esc(sw.name) + '</span>' +
          '</button>'
        );
      }).join('');

      swatchWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-sw-idx]');
        if (!btn) return;
        var idx = Number(btn.getAttribute('data-sw-idx'));
        var sw = product.swatches[idx];
        if (!sw) return;
        swatchWrap.querySelectorAll('.abolii-pdp-swatch-btn').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        selectedColour = sw.name;
        activeImage = resolveAsset(sw.image);
        if (colourNameEl) colourNameEl.textContent = selectedColour;
        galleryViews = buildGalleryViews(product, enrich, activeImage);
        activeViewIndex = 0;
        renderGallery();
        renderSpecs();
      });
    }

    /* Stock-Guarded Quantity Selector */
    var qtyMinus = document.getElementById('abolii-qty-minus');
    var qtyPlus = document.getElementById('abolii-qty-plus');
    var qtyValEl = document.getElementById('abolii-qty-val');
    var qtyWarnEl = document.getElementById('abolii-qty-warning');

    function syncQtyUi(hitCapMsg) {
      if (qtyValEl) qtyValEl.textContent = String(selectedQty);
      if (qtyMinus) qtyMinus.disabled = selectedQty <= 1;
      if (qtyPlus) qtyPlus.disabled = selectedQty >= maxStock;
      if (qtyWarnEl) qtyWarnEl.textContent = hitCapMsg || '';
    }
    syncQtyUi('');

    if (qtyMinus) {
      qtyMinus.addEventListener('click', function () {
        if (selectedQty > 1) {
          selectedQty -= 1;
          syncQtyUi('');
        }
      });
    }
    if (qtyPlus) {
      qtyPlus.addEventListener('click', function () {
        if (selectedQty < maxStock) {
          selectedQty += 1;
          var msg = selectedQty === maxStock ? 'Maximum available stock (' + maxStock + ') reached.' : '';
          syncQtyUi(msg);
        } else {
          syncQtyUi('Only ' + maxStock + ' pieces available in stock.');
        }
      });
    }

    /* Shopping Buttons: Add to Cart, Buy Now, Wishlist Heart */
    function buildCartPayload() {
      return {
        id: product.id,
        title: product.name,
        price: product.price,
        priceNum: product.priceNum,
        compareAtNum: compareNum || 0,
        colour: selectedColour,
        image: activeImage,
        url: './nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(product.id),
        qty: selectedQty
      };
    }

    var addBtn = document.getElementById('abolii-pdp-add');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        addItemToCart(buildCartPayload());
        showToast(selectedQty + ' × ' + product.name + ' added to Shopping Bag');
      });
    }

    var buyBtn = document.getElementById('abolii-pdp-buy');
    if (buyBtn) {
      buyBtn.addEventListener('click', function () {
        addItemToCart(buildCartPayload());
        window.location.href = './cart.html';
      });
    }

    var wishBtn = document.getElementById('abolii-pdp-wish');
    function syncMainWish() {
      if (!wishBtn) return;
      var active = isWishlisted(product.id);
      wishBtn.classList.toggle('is-active', active);
      wishBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (wishBtn) {
      wishBtn.innerHTML = HEART_SVG;
      syncMainWish();
      wishBtn.addEventListener('click', function () {
        toggleWishlistItem({
          id: product.id,
          title: product.name,
          price: product.price,
          colour: selectedColour,
          image: activeImage,
          desc: product.description,
          url: './nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(product.id)
        });
        syncMainWish();
      });
    }

    /* Delivery Pincode Checker (Live Shiprocket Serviceability API + Honest Config Status) */
    var pinForm = document.getElementById('abolii-pincode-form');
    var pinInput = document.getElementById('abolii-pincode-input');
    var pinOut = document.getElementById('abolii-pincode-result');
    if (pinForm && pinInput && pinOut) {
      pinForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var code = pinInput.value.replace(/\s+/g, '');
        if (!/^[1-8][0-9]{5}$/.test(code)) {
          pinOut.className = 'abolii-pincode-result is-err';
          pinOut.textContent = 'Please enter a valid 6-digit Indian pincode (e.g. 400001, 110001, 560001).';
          return;
        }
        pinOut.className = 'abolii-pincode-result';
        pinOut.textContent = 'Checking live courier serviceability for PIN ' + code + '...';
        try {
          var res = await fetch('/api/shipping/serviceability?pincode=' + encodeURIComponent(code), { credentials: 'same-origin' });
          var d = await res.json().catch(function () { return {}; });
          if (res.ok && d.configured && d.serviceable && d.recommended) {
            var c = d.recommended;
            pinOut.className = 'abolii-pincode-result is-ok';
            pinOut.textContent = 'PIN ' + code + ' serviceable via ' + c.courier_name + (c.etd ? ' — Estimated delivery: ' + c.etd : '') + (c.rate ? ' (Standard rate ₹' + Math.round(c.rate) + ', complimentary on eligible sarees)' : '') + '.';
          } else if (res.ok && d.configured && d.serviceable === false) {
            pinOut.className = 'abolii-pincode-result is-err';
            pinOut.textContent = 'PIN ' + code + ' is currently not serviceable for courier dispatch. Contact ABOLII Concierge for assistance.';
          } else if (res.status === 503 || d.configured === false) {
            pinOut.className = 'abolii-pincode-result is-ok';
            pinOut.textContent = 'PIN ' + code + ': Valid 6-digit Indian PIN code. Live Shiprocket courier serviceability & exact ETD will activate once courier API credentials are configured.';
          } else {
            pinOut.className = 'abolii-pincode-result is-err';
            pinOut.textContent = d.error || 'Unable to verify serviceability right now. Please try again.';
          }
        } catch (err) {
          pinOut.className = 'abolii-pincode-result is-err';
          pinOut.textContent = 'Serviceability check requires an active ABOLII server connection.';
        }
      });
    }

    /* Customer Reviews Section (Local + Live Approved DB Reviews) */
    var dbReviews = null;
    function renderReviews() {
      var userReviews = getStoredReviews(product.id);
      var baseReviews = Array.isArray(dbReviews) && dbReviews.length ? dbReviews : DEFAULT_DEMO_REVIEWS;
      var allReviews = userReviews.concat(baseReviews);
      var total = allReviews.length;
      var sum = allReviews.reduce(function (acc, r) { return acc + Number(r.rating || 5); }, 0);
      var avg = total ? (sum / total).toFixed(1) : '4.8';

      var topRatingEl = document.getElementById('abolii-top-rating');
      if (topRatingEl) {
        topRatingEl.innerHTML =
          '<span class="abolii-stars" aria-hidden="true">' + renderStars(avg) + '</span>' +
          '<span><strong>' + esc(avg) + '</strong> · ' + total + ' Patron Reviews</span>';
      }

      var avgScoreEl = document.getElementById('abolii-review-avg');
      var avgStarsEl = document.getElementById('abolii-review-avg-stars');
      var avgCountEl = document.getElementById('abolii-review-avg-count');
      if (avgScoreEl) avgScoreEl.textContent = avg;
      if (avgStarsEl) avgStarsEl.textContent = renderStars(avg);
      if (avgCountEl) avgCountEl.textContent = 'Based on ' + total + ' patron & demonstration reviews';

      var barsEl = document.getElementById('abolii-review-bars');
      if (barsEl) {
        var counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        allReviews.forEach(function (r) {
          var k = Math.min(5, Math.max(1, Math.round(Number(r.rating || 5))));
          counts[k] += 1;
        });
        barsEl.innerHTML = [5, 4, 3, 2, 1].map(function (star) {
          var pct = total ? Math.round((counts[star] / total) * 100) : 0;
          return (
            '<div class="abolii-review-bar-row">' +
              '<span>' + star + ' ★</span>' +
              '<div class="abolii-review-bar-track"><div class="abolii-review-bar-fill" style="width:' + pct + '%;"></div></div>' +
              '<span>' + counts[star] + '</span>' +
            '</div>'
          );
        }).join('');
      }

      var listEl = document.getElementById('abolii-review-list');
      if (listEl) {
        listEl.innerHTML = allReviews.map(function (r) {
          return (
            '<article class="abolii-review-card">' +
              '<div class="abolii-review-card__top">' +
                '<span class="abolii-review-card__author">' + esc(r.author) + (r.city ? ' · ' + esc(r.city) : '') + '</span>' +
                '<span class="abolii-review-card__date">' + esc(r.date || (r.created_at ? String(r.created_at).slice(0, 10) : 'Verified')) + '</span>' +
              '</div>' +
              '<div class="abolii-stars" aria-label="' + esc(r.rating) + ' out of 5 stars">' + renderStars(r.rating) + '</div>' +
              '<h3 class="abolii-review-card__title">' + esc(r.title) + '</h3>' +
              '<p class="abolii-review-card__body">' + esc(r.body) + '</p>' +
            '</article>'
          );
        }).join('');
      }
    }
    renderReviews();

    fetch('/api/storefront/bootstrap', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        if (Array.isArray(data.products)) {
          var liveP = data.products.find(function (p) { return p.id === product.id || p.slug === product.slug; });
          if (liveP) {
            product = Object.assign({}, product, liveP);
            maxStock = Math.max(0, Number(liveP.stock != null ? liveP.stock : maxStock));
            var tEl = document.getElementById('abolii-pdp-title');
            if (tEl) tEl.textContent = product.name;
            var dEl = document.getElementById('abolii-pdp-desc');
            if (dEl) dEl.textContent = product.description;
            var sEl = document.getElementById('abolii-pdp-stock');
            if (sEl) sEl.textContent = (maxStock > 0 ? 'In Stock (' + maxStock + ' pieces available in Atelier)' : 'Currently Out of Stock');
            if (priceRowEl) {
              var h = '<span class="abolii-pdp-price-current">' + esc(product.price) + '</span>';
              if (product.compareAtPrice && product.compareAtNum > product.priceNum) {
                var pc = Math.round(((product.compareAtNum - product.priceNum) / product.compareAtNum) * 100);
                h += '<span class="abolii-pdp-price-original">' + esc(product.compareAtPrice) + '</span>';
                h += '<span class="abolii-pdp-discount-pill">Save ' + pc + '%</span>';
              }
              priceRowEl.innerHTML = h;
            }
            if (selectedQty > maxStock && maxStock > 0) selectedQty = maxStock;
            syncQtyUi(maxStock === 0 ? 'Out of stock' : '');
            if (addBtn) addBtn.disabled = maxStock === 0;
            if (buyBtn) buyBtn.disabled = maxStock === 0;
            renderSpecs();
          }
        }
        if (Array.isArray(data.reviews)) {
          var matchedRevs = data.reviews.filter(function (rv) {
            return rv.product_id === 'all' || rv.product_id === product.id;
          });
          if (matchedRevs.length) {
            dbReviews = matchedRevs;
            renderReviews();
          }
        }
      })
      .catch(function () {});

    function getCsrfCookie() {
      try {
        var parts = document.cookie ? document.cookie.split(';') : [];
        for (var i = 0; i < parts.length; i++) {
          var idx = parts[i].indexOf('=');
          if (idx === -1) continue;
          if (parts[i].slice(0, idx).trim() === 'abolii_csrf') return decodeURIComponent(parts[i].slice(idx + 1).trim());
        }
      } catch (e) {}
      return '';
    }

    var toggleFormBtn = document.getElementById('abolii-toggle-review-form');
    var revForm = document.getElementById('abolii-review-form');
    if (toggleFormBtn && revForm) {
      toggleFormBtn.addEventListener('click', function () {
        revForm.classList.toggle('is-open');
      });
      revForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var name = document.getElementById('abolii-rev-name').value.trim();
        var rating = Number(document.getElementById('abolii-rev-rating').value || 5);
        var title = document.getElementById('abolii-rev-title').value.trim();
        var body = document.getElementById('abolii-rev-body').value.trim();
        if (!name || !title || !body) return;
        try {
          var csrf = getCsrfCookie();
          if (!csrf) {
            var tr = await fetch('/api/csrf-token', { credentials: 'same-origin' });
            var td = await tr.json().catch(function () { return {}; });
            csrf = getCsrfCookie() || td.csrfToken || '';
          }
          var resp = await fetch('/api/reviews', {
            method: 'POST',
            credentials: 'same-origin',
            headers: Object.assign({ 'Content-Type': 'application/json' }, csrf ? { 'X-CSRF-Token': csrf } : {}),
            body: JSON.stringify({ productId: product.id, author: name, city: 'Patron', rating: rating, title: title, body: body })
          });
          var res = await resp.json().catch(function () { return {}; });
          if (!resp.ok) {
            showToast(res.error || 'Could not submit review.');
            return;
          }
          if (res && res.review && res.review.status === 'APPROVED') {
            if (Array.isArray(dbReviews)) dbReviews.unshift(res.review);
            renderReviews();
          }
          revForm.reset();
          revForm.classList.remove('is-open');
          showToast(res.message || 'Thank you! Your review has been submitted for Atelier moderation.');
        } catch (err) {
          showToast('Unable to submit review right now. Please ensure the server is running.');
        }
      });
    }

    /* Related Products ("YOU MAY ALSO LIKE") */
    var relatedEl = document.getElementById('abolii-pdp-related');
    if (relatedEl) {
      var sameCat = window.ABOLII_CATALOG.products.filter(function (p) {
        return p.id !== product.id && (p.category === product.category || p.categories.indexOf(product.category) !== -1);
      });
      var others = window.ABOLII_CATALOG.products.filter(function (p) {
        return p.id !== product.id && sameCat.indexOf(p) === -1;
      });
      var relList = sameCat.concat(others).slice(0, 4);

      relatedEl.innerHTML = relList.map(function (rp) {
        var rUrl = './nn-07-clarks-originals-wallabee-800-brown.html?item=' + encodeURIComponent(rp.id);
        var rImg = resolveAsset(rp.images[0]);
        var rImg2 = resolveAsset(rp.images[1] || rp.images[0]);
        var rWish = isWishlisted(rp.id);
        var swatches = (rp.swatches || []).map(function (sw, si) {
          return '<button type="button" class="abolii-swatch-dot' + (si === 0 ? ' is-active' : '') + '" style="background-color:' + esc(sw.hex) + ';" title="' + esc(sw.name) + '" data-rel-sw-img="' + resolveAsset(sw.image) + '" data-rel-sw-col="' + esc(sw.name) + '"></button>';
        }).join('');
        return (
          '<article class="abolii-product-card" data-rel-id="' + esc(rp.id) + '" data-rel-title="' + esc(rp.name) + '" data-rel-price="' + esc(rp.price) + '" data-rel-colour="' + esc(rp.colour) + '" data-rel-img="' + esc(rImg) + '" data-rel-url="' + esc(rUrl) + '">' +
            '<div class="abolii-product-card__media">' +
              '<a href="' + esc(rUrl) + '" aria-label="' + esc(rp.name) + '">' +
                '<img class="abolii-img-primary" src="' + esc(rImg) + '" alt="' + esc(rp.name) + '" loading="eager">' +
                '<img class="abolii-img-secondary" src="' + esc(rImg2) + '" alt="' + esc(rp.name) + ' weave detail" loading="eager">' +
              '</a>' +
              '<button type="button" class="abolii-wish-btn' + (rWish ? ' is-wishlisted' : '') + '" data-rel-wish="' + esc(rp.id) + '" aria-label="Save ' + esc(rp.name) + ' to wishlist" aria-pressed="' + (rWish ? 'true' : 'false') + '">' + HEART_SVG + '</button>' +
            '</div>' +
            '<div class="abolii-product-card__info">' +
              '<a href="' + esc(rUrl) + '" class="abolii-product-card__title">' + esc(rp.name) + '</a>' +
              '<span class="abolii-product-card__price">' + esc(rp.price) + '</span>' +
            '</div>' +
            '<div class="abolii-product-card__swatches">' + swatches + '</div>' +
            '<div class="abolii-product-card__actions">' +
              '<div class="abolii-action-btns">' +
                '<a href="' + esc(rUrl) + '" class="abolii-link-btn" style="text-decoration:none;">View Saree</a>' +
                '<button type="button" class="abolii-link-btn" data-rel-add="true">Add to Bag</button>' +
              '</div>' +
              '<span class="abolii-variants-label">+' + (rp.swatches ? rp.swatches.length : 1) + ' Colours</span>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      relatedEl.addEventListener('click', function (e) {
        var swBtn = e.target.closest('[data-rel-sw-img]');
        if (swBtn) {
          var card = swBtn.closest('.abolii-product-card');
          var img = card.querySelector('.abolii-img-primary');
          if (img) img.src = swBtn.getAttribute('data-rel-sw-img');
          card.setAttribute('data-rel-img', swBtn.getAttribute('data-rel-sw-img'));
          card.setAttribute('data-rel-colour', swBtn.getAttribute('data-rel-sw-col'));
          card.querySelectorAll('.abolii-swatch-dot').forEach(function (d) { d.classList.remove('is-active'); });
          swBtn.classList.add('is-active');
          return;
        }
        var wBtn = e.target.closest('[data-rel-wish]');
        if (wBtn) {
          var cardW = wBtn.closest('.abolii-product-card');
          var rAdded = toggleWishlistItem({
            id: cardW.getAttribute('data-rel-id'),
            title: cardW.getAttribute('data-rel-title'),
            price: cardW.getAttribute('data-rel-price'),
            colour: cardW.getAttribute('data-rel-colour'),
            image: cardW.getAttribute('data-rel-img'),
            url: cardW.getAttribute('data-rel-url')
          });
          wBtn.classList.toggle('is-wishlisted', rAdded);
          wBtn.setAttribute('aria-pressed', rAdded ? 'true' : 'false');
          return;
        }
        var aBtn = e.target.closest('[data-rel-add]');
        if (aBtn) {
          var cardA = aBtn.closest('.abolii-product-card');
          addItemToCart({
            id: cardA.getAttribute('data-rel-id'),
            title: cardA.getAttribute('data-rel-title'),
            price: cardA.getAttribute('data-rel-price'),
            priceNum: parseInt((cardA.getAttribute('data-rel-price') || '0').replace(/[^0-9]/g, ''), 10),
            colour: cardA.getAttribute('data-rel-colour'),
            image: cardA.getAttribute('data-rel-img'),
            url: cardA.getAttribute('data-rel-url'),
            qty: 1
          });
          showToast(cardA.getAttribute('data-rel-title') + ' added to Shopping Bag');
        }
      });
    }

    /* Footer Newsletter Handler */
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
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPdp);
  } else {
    initPdp();
  }
})();
