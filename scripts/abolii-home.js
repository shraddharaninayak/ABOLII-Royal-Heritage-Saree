/**
 * ABOLII | Royal Heritage Sarees — Homepage Interactions Controller
 * Handles Wishlist sync, Shopping Bag additions, Swatch selection,
 * Quick View modal, Newsletter subscription, and seamless Video fallback.
 */
(function () {
  'use strict';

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
    var totalQty = cart.reduce(function (sum, item) {
      return sum + Number(item.qty || item.quantity || 1);
    }, 0);
    document.querySelectorAll('.cart-bubble__text-count').forEach(function (el) {
      el.textContent = String(totalQty);
    });
    var srStatus = document.querySelector('#cart-bubble-text .visually-hidden');
    if (srStatus) srStatus.textContent = 'Total items in shopping bag: ' + totalQty;
  }

  function syncWishlistIcons() {
    var list = getWishlist();
    var ids = list.map(function (item) {
      return typeof item === 'string' ? item : String(item.id || item.title || '');
    });
    document.querySelectorAll('.abolii-wish-btn[data-product-id]').forEach(function (btn) {
      var pid = btn.getAttribute('data-product-id');
      var active = ids.indexOf(pid) !== -1;
      btn.classList.toggle('is-wishlisted', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function addProductToCart(cardData) {
    var cart = getCart();
    var existing = cart.find(function (c) {
      return c.id === cardData.id && c.colour === cardData.colour;
    });
    if (existing) {
      existing.qty = Number(existing.qty || 1) + 1;
    } else {
      cart.push({
        id: cardData.id,
        title: cardData.title,
        price: cardData.price,
        colour: cardData.colour,
        image: cardData.image,
        url: cardData.url,
        qty: 1
      });
    }
    saveCart(cart);
    showToast(cardData.title + ' added to Shopping Bag');
  }

  function toggleWishlist(cardData) {
    var list = getWishlist();
    var idx = list.findIndex(function (item) {
      var itemId = typeof item === 'string' ? item : String(item.id || '');
      return itemId === cardData.id;
    });
    if (idx !== -1) {
      list.splice(idx, 1);
      saveWishlist(list);
      syncWishlistIcons();
      showToast(cardData.title + ' removed from Wishlist');
      return false;
    } else {
      list.push(cardData);
      saveWishlist(list);
      syncWishlistIcons();
      showToast(cardData.title + ' saved to Wishlist');
      return true;
    }
  }

  function readCardData(cardEl) {
    var activeSwatch = cardEl.querySelector('.abolii-swatch-dot.is-active');
    return {
      id: cardEl.getAttribute('data-product-id') || '',
      title: cardEl.getAttribute('data-product-title') || '',
      price: cardEl.getAttribute('data-product-price') || '',
      colour: (activeSwatch && activeSwatch.getAttribute('data-colour')) || cardEl.getAttribute('data-default-colour') || 'Royal Maroon',
      image: cardEl.getAttribute('data-product-image') || '',
      desc: cardEl.getAttribute('data-product-desc') || '',
      url: cardEl.getAttribute('data-product-url') || './pages/all.html'
    };
  }

  function initQuickView() {
    var dialog = document.getElementById('abolii-quickview-dialog');
    if (!dialog) return;

    var qvImg = dialog.querySelector('[data-qv-img]');
    var qvKicker = dialog.querySelector('[data-qv-kicker]');
    var qvTitle = dialog.querySelector('[data-qv-title]');
    var qvPrice = dialog.querySelector('[data-qv-price]');
    var qvDesc = dialog.querySelector('[data-qv-desc]');
    var qvColour = dialog.querySelector('[data-qv-colour]');
    var qvAddBtn = dialog.querySelector('[data-qv-add]');
    var qvWishBtn = dialog.querySelector('[data-qv-wish]');
    var qvDetailLink = dialog.querySelector('[data-qv-detail]');
    var closeBtn = dialog.querySelector('.abolii-qv-close');
    var currentCardData = null;

    function openDialog(cardData, cardEl) {
      currentCardData = cardData;
      if (qvImg) { qvImg.src = cardData.image; qvImg.alt = cardData.title; }
      if (qvKicker) qvKicker.textContent = cardEl.getAttribute('data-product-craft') || 'ABOLII | New Arrivals';
      if (qvTitle) qvTitle.textContent = cardData.title;
      if (qvPrice) qvPrice.textContent = cardData.price;
      if (qvDesc) qvDesc.textContent = cardData.desc;
      if (qvColour) qvColour.textContent = 'Colour: ' + cardData.colour + '  •  Length: 5.5m Saree + 0.9m Unstitched Blouse';
      if (qvDetailLink) qvDetailLink.href = cardData.url;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }

    function closeDialog() {
      if (typeof dialog.close === 'function' && dialog.open) {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }

    if (closeBtn) closeBtn.addEventListener('click', closeDialog);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeDialog();
    });

    if (qvAddBtn) {
      qvAddBtn.addEventListener('click', function () {
        if (currentCardData) {
          addProductToCart(currentCardData);
          closeDialog();
        }
      });
    }

    if (qvWishBtn) {
      qvWishBtn.addEventListener('click', function () {
        if (currentCardData) {
          toggleWishlist(currentCardData);
        }
      });
    }

    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!(target instanceof Element)) return;

      var swatch = target.closest('.abolii-swatch-dot');
      if (swatch) {
        e.preventDefault();
        var card = swatch.closest('.abolii-product-card');
        if (card) {
          card.querySelectorAll('.abolii-swatch-dot').forEach(function (s) {
            s.classList.remove('is-active');
          });
          swatch.classList.add('is-active');
          var newSrc = swatch.getAttribute('data-image');
          if (newSrc) {
            var primaryImg = card.querySelector('.abolii-img-primary');
            if (primaryImg) primaryImg.src = newSrc;
            card.setAttribute('data-product-image', newSrc);
          }
        }
        return;
      }

      var wishBtn = target.closest('.abolii-wish-btn');
      if (wishBtn) {
        e.preventDefault();
        e.stopPropagation();
        var cardEl = wishBtn.closest('.abolii-product-card');
        if (cardEl) toggleWishlist(readCardData(cardEl));
        return;
      }

      var qvBtn = target.closest('[data-abolii-quickview]');
      if (qvBtn) {
        e.preventDefault();
        var cardEl2 = qvBtn.closest('.abolii-product-card');
        if (cardEl2) openDialog(readCardData(cardEl2), cardEl2);
        return;
      }

      var addBtn = target.closest('[data-abolii-add-bag]');
      if (addBtn) {
        e.preventDefault();
        var cardEl3 = addBtn.closest('.abolii-product-card');
        if (cardEl3) addProductToCart(readCardData(cardEl3));
      }
    });
  }

  function initNewsletter() {
    var form = document.querySelector('#shopify-section-sections--20118389358754__footer_m9NzUG form.email-signup__form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      var email = input ? input.value.trim() : '';
      var status = document.getElementById('abolii-newsletter-status');
      if (!email || email.indexOf('@') === -1) {
        if (status) status.textContent = 'Please enter a valid email address.';
        return;
      }
      try {
        var subs = JSON.parse(localStorage.getItem('abolii_newsletter') || '[]');
        if (subs.indexOf(email) === -1) subs.push(email);
        localStorage.setItem('abolii_newsletter', JSON.stringify(subs));
      } catch (err) {}
      if (input) input.value = '';
      if (status) {
        status.textContent = 'Thank you for joining the World of ABOLII.';
      }
      showToast('Subscribed to ABOLII Royal Heritage updates');
    });
  }

  function initHeroVideo() {
    var vid = document.querySelector('#Hero-template--20118394142882__hero_jVaWmY video.hero__media');
    if (!vid) return;
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', 'true');
    vid.defaultMuted = true;
    vid.muted = true;
    var tryPlay = function () {
      var playPromise = vid.play && vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {});
      }
    };
    tryPlay();
    vid.addEventListener('canplay', tryPlay, { once: true });
  }

  function hydrateHomepageFromDb() {
    fetch('/api/storefront/bootstrap', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        var blocks = data.contentBlocks || {};
        var heroSection = document.getElementById('Hero-template--20118394142882__hero_jVaWmY');
        if (heroSection) {
          var eyebrow = heroSection.querySelector('.abolii-hero-kicker, .abolii-hero-eyebrow');
          var heading = heroSection.querySelector('.abolii-hero-title, h1');
          var sub = heroSection.querySelector('.abolii-hero-tagline, .abolii-hero-quote');
          if (blocks.hero_eyebrow && eyebrow && eyebrow !== heading) eyebrow.textContent = blocks.hero_eyebrow;
          if (blocks.hero_title && heading) heading.textContent = blocks.hero_title;
          if (blocks.hero_subtitle && sub && sub !== eyebrow) sub.textContent = blocks.hero_subtitle;
        }
        var saBanner = document.getElementById('abolii-shop-all-banner');
        if (saBanner) {
          var saH = saBanner.querySelector('h2');
          var saP = saBanner.querySelector('p');
          if (blocks.shopall_heading && saH) saH.textContent = blocks.shopall_heading;
          if (blocks.shopall_subtitle && saP) saP.textContent = blocks.shopall_subtitle;
        }
        if (Array.isArray(data.products)) {
          var byId = {};
          data.products.forEach(function (p) { byId[p.id] = p; });
          document.querySelectorAll('#abolii-new-arrivals .abolii-product-card[data-product-id]').forEach(function (card) {
            var pid = card.getAttribute('data-product-id');
            var p = byId[pid];
            if (!p) return;
            card.setAttribute('data-product-title', p.name);
            card.setAttribute('data-product-price', p.price);
            var titleLink = card.querySelector('.abolii-product-card__title a, h3 a');
            var priceEl = card.querySelector('.abolii-product-card__price');
            if (titleLink) titleLink.textContent = p.name;
            if (priceEl) priceEl.textContent = p.price;
          });
        }
      })
      .catch(function () {});
  }

  function initCollectionsDropdown() {
    var root = document.getElementById('abolii-collections-dropdown');
    if (!root) return;
    var trigger = root.querySelector('.abolii-collections-dropdown__trigger');
    var menu = root.querySelector('.abolii-collections-dropdown__menu');
    if (!trigger || !menu) return;

    function setOpen(open) {
      root.classList.toggle('is-open', Boolean(open));
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(!root.classList.contains('is-open'));
    });

    menu.querySelectorAll('.abolii-collections-dropdown__item').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.querySelectorAll('.abolii-collections-dropdown__item').forEach(function (el) {
          el.classList.remove('is-active');
        });
        link.classList.add('is-active');
        setOpen(false);
      });
    });

    document.addEventListener('click', function (e) {
      if (!root.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('is-open')) {
        setOpen(false);
        trigger.focus();
      }
    });
  }

  function boot() {
    saveWishlist(getWishlist());
    syncWishlistIcons();
    saveCart(getCart());
    initCollectionsDropdown();
    initQuickView();
    initNewsletter();
    initHeroVideo();
    hydrateHomepageFromDb();
    window.addEventListener('pageshow', function () {
      saveWishlist(getWishlist());
      syncWishlistIcons();
      saveCart(getCart());
    });
    window.addEventListener('storage', function () {
      saveWishlist(getWishlist());
      syncWishlistIcons();
      saveCart(getCart());
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
