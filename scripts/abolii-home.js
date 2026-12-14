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
          document.querySelectorAll('.abolii-product-card[data-product-id]').forEach(function (card) {
            var pid = card.getAttribute('data-product-id');
            var p = byId[pid];
            if (!p) return;
            card.setAttribute('data-product-title', p.name);
            card.setAttribute('data-product-price', p.price);
            var titleLink = card.querySelector('.abolii-product-card__title a, a.abolii-product-card__title, h3 a');
            var priceEl = card.querySelector('.abolii-product-card__price');
            if (titleLink) titleLink.textContent = p.name;
            if (priceEl) priceEl.textContent = p.price;
          });
        }
      })
      .catch(function () {});
  }

  function initBlogReader() {
    var dialog = document.getElementById('abolii-blog-dialog');
    if (!dialog) return;

    var inPages = window.location.pathname.replace(/\\/g, '/').indexOf('/pages/') !== -1;
    var rPfx = inPages ? '../' : './';
    var pPfx = inPages ? './' : './pages/';

    var ARTICLES = {
      history: {
        kicker: 'History & Evolution · Indian Handloom',
        title: 'From Vedic Looms to Royal Courts: Five Millennia of the Indian Saree',
        image: rPfx + 'images/abolii-about-story.jpg',
        ctaLabel: 'Explore Kanjeevaram Sarees',
        ctaUrl: pPfx + 'all.html?category=kanjeevaram-sarees',
        html:
          '<p>Long before tailored garments entered the subcontinent, unstitched six-to-nine-yard drapes formed the philosophical heart of Indian attire. Terra-cotta relief sculptures from the Indus Valley civilisation and Vedic references to <em>vasas</em> and <em>nivi</em> waist folds record how woven cloth was celebrated as sacred, living architecture around the body.</p>' +
          '<h4>Classical Sculpture &amp; Guild Patronage</h4>' +
          '<p>Across Gupta sandstone carvings, Ajanta frescoes, and Chola bronzes, artists rendered gossamer cottons and temple silks flowing in rhythmic pleats. Royal guilds — from the Peshwas of the Deccan to Queen Ahilyabai Holkar along the Narmada — protected master weaving lineages, establishing distinct motifs, proportions, and heirloom borders still honoured today.</p>' +
          '<h4>Why Six Yards Endure</h4>' +
          '<p>Because a handloom saree remains uncut from the loom, its drape adapts naturally across generations, seasons, and silhouettes — preserving both unbroken thread continuity and family memory.</p>'
      },
      origins: {
        kicker: 'Geography of Craft · Weaving Clusters',
        title: 'Where India Weaves: From Narmada Riverbanks to Southern Temple Towns',
        image: rPfx + 'images/abolii-col-maheshwari.jpg',
        ctaLabel: 'Explore Maheshwari Sarees',
        ctaUrl: pPfx + 'all.html?category=maheshwari-sarees',
        html:
          '<p>Every Indian weave carries the mineral water, climate, and architectural poetry of its birthplace. Rather than factory hubs, India’s greatest sarees belong to river towns, temple settlements, and generational weaver streets.</p>' +
          '<h4>Four Iconic Provenances at ABOLII</h4>' +
          '<p><strong>Maheshwar, Madhya Pradesh:</strong> Commissioned along the carved ghats of the Narmada by Devi Ahilyabai Holkar in the 18th century, weaving luminous silk-cotton borders echoing riverside stone lattices and waves.</p>' +
          '<p><strong>Ilkal, North Karnataka:</strong> Nestled among Deccan red sandstones, master clusters preserve cotton-to-silk pitloom joins celebrated for crisp comfort and deep kasuti geometric embroidery.</p>' +
          '<p><strong>Kancheepuram, Tamil Nadu:</strong> Known as the City of a Thousand Temples, where weighted pure mulberry silk and gilded zari pay homage to Pallava and Chola stone carvings.</p>' +
          '<p><strong>Paithan &amp; Yeola, Maharashtra:</strong> Resting along the ancient Godavari trade route, prized for hand-knotted silk tapestry work glistening with lotus blossoms and royal peacocks.</p>'
      },
      making: {
        kicker: 'Artisan Process · Loom to Drape',
        title: 'How a Handloom Saree Is Created: From Silk Cocoon & Warp Beams to the Pallu',
        image: rPfx + 'images/abolii-about-loom.jpg',
        ctaLabel: 'Explore Irkal Sarees',
        ctaUrl: pPfx + 'all.html?category=irkal-sarees',
        html:
          '<p>Before a single shuttle crosses the shed, dozens of specialised artisan hands prepare raw fibre over weeks inside sunlit courtyards and verandas.</p>' +
          '<h4>1. Degumming, Dyeing &amp; Yarn Winding</h4>' +
          '<p>Raw mulberry silk filaments and handspun cotton hanks are gently boiled to release sericin, revealing natural pearlescent lustre before small-batch vat dyeing yields rich sindoor reds, emerald greens, and indigo tones.</p>' +
          '<h4>2. Street Warping &amp; Loom Dressing</h4>' +
          '<p>Artisans stretch thousands of parallel warp threads outdoors along wooden pegs, inspecting tension by fingertip before winding them onto a pit-loom beam and threading every strand through delicate heddles.</p>' +
          '<h4>3. Rhythmic Shuttle Weaving</h4>' +
          '<p>Guided by foot treadles and hand-thrown wooden shuttles, two weavers often coordinate border and body threads across ten to twenty-five days to complete a single heirloom saree.</p>'
      },
      techniques: {
        kicker: 'Weaves & Materials · Craft Dictionary',
        title: 'Korvai, Tope-Teni, Bugdi & Tapestry: Understanding Traditional Techniques',
        image: rPfx + 'images/abolii-prod-paithani-detail.jpg',
        ctaLabel: 'Explore Paithani Sarees',
        ctaUrl: pPfx + 'all.html?category=paithani-sarees',
        html:
          '<p>True regional authenticity lives inside the structural joinery of warp and weft rather than surface prints. Here are the hallmarks woven into ABOLII’s four foundational collections:</p>' +
          '<h4>Maheshwari Reversible Bugdi &amp; Lahariya</h4>' +
          '<p>Fine silk warps intersect cotton wefts with double-sided selvage weaving, making the wave-zari border look crisp from both sides.</p>' +
          '<h4>Irkal Kondi &amp; Tope-Teni Join</h4>' +
          '<p>Three shuttles work simultaneously while a series of tiny hand-twisted warp loops (<em>tope-teni</em>) bind a breathable cotton body to an opulent silk pallu.</p>' +
          '<h4>Kanjeevaram Korvai</h4>' +
          '<p>Two weavers pass separate silk shuttles at every border-body junction, interlocking solid contrast borders strong enough to endure decades of wear.</p>' +
          '<h4>Paithani Tilli Tapestry</h4>' +
          '<p>Without any mechanical jacquard, weavers twist individual coloured silk and gold-zari spools (<em>tillis</em>) directly around warp threads, achieving reversible mosaic brilliance on front and reverse alike.</p>'
      }
    };

    var imgEl = document.getElementById('abolii-blog-modal-img');
    var kickerEl = document.getElementById('abolii-blog-modal-kicker');
    var titleEl = document.getElementById('abolii-blog-modal-title');
    var proseEl = document.getElementById('abolii-blog-modal-prose');
    var ctaEl = document.getElementById('abolii-blog-modal-cta');
    var closeBtn = document.getElementById('abolii-blog-modal-close');

    function closeBlogModal() {
      if (dialog.close) dialog.close();
      else dialog.removeAttribute('open');
    }

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-blog-article]');
      if (!btn) return;
      var key = btn.getAttribute('data-blog-article');
      var art = ARTICLES[key];
      if (!art) return;
      if (imgEl) { imgEl.src = art.image; imgEl.alt = art.title; }
      if (kickerEl) kickerEl.textContent = art.kicker;
      if (titleEl) titleEl.textContent = art.title;
      if (proseEl) proseEl.innerHTML = art.html;
      if (ctaEl) { ctaEl.textContent = art.ctaLabel; ctaEl.href = art.ctaUrl; }
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });

    if (closeBtn) closeBtn.addEventListener('click', closeBlogModal);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeBlogModal();
    });
  }

  function readCookie(name) {
    try {
      var parts = document.cookie ? document.cookie.split(';') : [];
      for (var i = 0; i < parts.length; i++) {
        var idx = parts[i].indexOf('=');
        if (idx === -1) continue;
        if (parts[i].slice(0, idx).trim() === name) return decodeURIComponent(parts[i].slice(idx + 1).trim());
      }
    } catch (e) {}
    return '';
  }

  function initHomeContactForm() {
    var form = document.getElementById('abolii-home-contact-form');
    if (!form) return;
    var statusEl = document.getElementById('abolii-home-contact-status');
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var email = (form.querySelector('[name="email"]') || {}).value || '';
      var phone = (form.querySelector('[name="phone"]') || {}).value || '';
      var subject = (form.querySelector('[name="subject"]') || {}).value || '';
      var message = (form.querySelector('[name="message"]') || {}).value || '';
      if (!name.trim() || !email.trim() || email.indexOf('@') === -1 || !message.trim()) {
        if (statusEl) statusEl.textContent = 'Please enter your name, valid email address, and message.';
        return;
      }
      if (statusEl) statusEl.textContent = 'Sending your concierge enquiry...';
      try {
        var csrf = readCookie('abolii_csrf');
        if (!csrf) {
          var cr = await fetch('/api/csrf-token', { credentials: 'same-origin' });
          var cd = await cr.json().catch(function () { return {}; });
          csrf = readCookie('abolii_csrf') || cd.csrfToken || '';
        }
        var headers = { 'Content-Type': 'application/json' };
        if (csrf) headers['X-CSRF-Token'] = csrf;
        var res = await fetch('/api/contact', {
          method: 'POST',
          credentials: 'same-origin',
          headers: headers,
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            subject: subject.trim() || 'Homepage Atelier Enquiry',
            message: message.trim()
          })
        });
        var data = await res.json().catch(function () { return {}; });
        if (res.ok) {
          form.reset();
          if (statusEl) statusEl.textContent = data.message || 'Thank you — our Mumbai Atelier Concierge will respond within 24 hours.';
          showToast('Enquiry sent to ABOLII Concierge');
        } else {
          if (statusEl) statusEl.textContent = data.error || 'Could not submit enquiry right now. Please try Contact Us page.';
        }
      } catch (err) {
        if (statusEl) statusEl.textContent = 'Thank you — please email concierge@aboliisarees.com for immediate styling support.';
      }
    });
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
    initBlogReader();
    initHomeContactForm();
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
