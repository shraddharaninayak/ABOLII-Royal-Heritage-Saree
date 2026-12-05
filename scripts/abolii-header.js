/**
 * ABOLII | Royal Heritage Sarees — Header, Drawer, Dropdowns & Search Controller
 * Self-contained interaction script supporting both http(s) and file:// previews.
 */
(function () {
  'use strict';

  function getBasePrefix() {
    var path = window.location.pathname.replace(/\\/g, '/');
    return path.indexOf('/pages/') !== -1 ? '..' : '.';
  }

  function initAboliiHeader() {
    var header = document.getElementById('header-component');
    var drawerDetails = document.getElementById('Details-menu-drawer-container');
    var drawerSummary = drawerDetails ? drawerDetails.querySelector(':scope > summary') : null;
    var menuBackdrop = drawerDetails ? drawerDetails.querySelector('.menu-drawer__backdrop') : null;
    var menuCloseBtn = drawerDetails ? drawerDetails.querySelector('.menu-drawer__close-button[aria-label="Close"]') : null;

    var searchModalComp = document.getElementById('search-modal');
    var searchDialog = searchModalComp ? searchModalComp.querySelector('dialog') : null;
    var searchInput = document.getElementById('cmdk-input');
    var searchResetBtn = searchModalComp ? searchModalComp.querySelector('.predictive-search__reset-button') : null;
    var searchResultsContainer = document.getElementById('predictive-search-results');
    var popularSearchesBox = searchModalComp ? searchModalComp.querySelector('.predictive-popular-searches') : null;
    var searchForm = searchModalComp ? searchModalComp.querySelector('form.predictive-search-form') : null;

    var prefix = getBasePrefix();
    var drawerCloseTimer = null;

    /* -----------------------------------------------------------------------
       1. Normalize Header Sticky / Transparent State on Load & Scroll
       ----------------------------------------------------------------------- */
    if (header) {
      var isTransparentHome = header.hasAttribute('transparent');
      var lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

      function syncHeaderHeightVar() {
        var h = header.offsetHeight || 88;
        document.body.style.setProperty('--header-height', h + 'px');
        document.body.style.setProperty('--header-group-height', h + 'px');
      }

      function updateHeaderScrollState(forceInit) {
        var currentY = window.pageYOffset || document.documentElement.scrollTop || 0;
        var headerHeight = header.offsetHeight || 88;

        if (currentY > 10) {
          header.classList.add('nav-scrolled');
          header.setAttribute('data-sticky-state', 'active');
        } else {
          header.classList.remove('nav-scrolled');
          header.classList.remove('nav-hide');
          header.setAttribute('data-sticky-state', isTransparentHome ? 'inactive' : 'active');
          header.setAttribute('data-scroll-direction', 'none');
        }

        if (!forceInit) {
          if (currentY > lastScrollY && currentY > headerHeight) {
            header.classList.add('nav-hide');
            header.setAttribute('data-scroll-direction', 'down');
          } else if (currentY < lastScrollY) {
            header.classList.remove('nav-hide');
            header.setAttribute('data-scroll-direction', currentY > 10 ? 'up' : 'none');
          }
        } else {
          header.classList.remove('nav-hide');
        }

        lastScrollY = currentY;
      }

      syncHeaderHeightVar();
      updateHeaderScrollState(true);

      window.addEventListener('scroll', function () {
        updateHeaderScrollState(false);
      }, { passive: true });
      window.addEventListener('resize', syncHeaderHeightVar, { passive: true });
    }

    /* -----------------------------------------------------------------------
       2. Menu Drawer Open / Close (Desktop & Mobile)
       ----------------------------------------------------------------------- */
    function isDrawerOpen() {
      return !!(drawerDetails && drawerDetails.hasAttribute('open'));
    }

    function openMenuDrawer() {
      if (!drawerDetails) return;
      clearTimeout(drawerCloseTimer);
      drawerDetails.setAttribute('open', '');
      requestAnimationFrame(function () {
        drawerDetails.classList.add('menu-open');
      });
      if (drawerSummary) drawerSummary.setAttribute('aria-expanded', 'true');
      document.documentElement.setAttribute('scroll-lock', '');
      if (menuCloseBtn) {
        setTimeout(function () {
          menuCloseBtn.focus({ preventScroll: true });
        }, 60);
      }
    }

    function closeMenuDrawer(immediate) {
      if (!drawerDetails) return;
      clearTimeout(drawerCloseTimer);
      drawerDetails.classList.remove('menu-open');
      if (drawerSummary) drawerSummary.setAttribute('aria-expanded', 'false');
      document.documentElement.removeAttribute('scroll-lock');
      if (immediate) {
        drawerDetails.removeAttribute('open');
      } else {
        drawerCloseTimer = setTimeout(function () {
          if (!drawerDetails.classList.contains('menu-open')) {
            drawerDetails.removeAttribute('open');
          }
        }, 180);
      }
    }

    if (drawerSummary) {
      drawerSummary.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (isDrawerOpen()) {
          closeMenuDrawer(false);
        } else {
          openMenuDrawer();
        }
      });
    }

    if (menuBackdrop) {
      menuBackdrop.addEventListener('click', function (e) {
        e.preventDefault();
        closeMenuDrawer(false);
      });
    }

    /* -----------------------------------------------------------------------
       3. Dropdown Menus (Sarees & Collections) — Smooth Hover AND Click
       ----------------------------------------------------------------------- */
    var siblingFreezeUntil = 0;

    if (drawerDetails) {
      var dropdownItems = drawerDetails.querySelectorAll('.menu-drawer__list-item--deep[data-abolii-dropdown]');
      var canDesktopHover = function () {
        return (
          window.innerWidth >= 1025 &&
          window.matchMedia &&
          window.matchMedia('(hover: hover) and (pointer: fine)').matches
        );
      };

      dropdownItems.forEach(function (item) {
        var details = item.querySelector('details');
        var summary = details ? details.querySelector('summary') : null;
        if (!details || !summary) return;

        var hoverCloseTimer = null;
        var lastPointerType = 'mouse';

        function setOpenState(open) {
          if (open) {
            details.setAttribute('open', '');
            summary.setAttribute('aria-expanded', 'true');
          } else {
            details.removeAttribute('open');
            summary.setAttribute('aria-expanded', 'false');
          }
        }

        summary.addEventListener('pointerdown', function (e) {
          lastPointerType = e.pointerType || 'mouse';
          // Freeze sibling hover collapses briefly so moving from Sarees -> Collections never shifts Collections under the cursor
          siblingFreezeUntil = Date.now() + 400;
        });

        // Click toggles and pins/unpins the dropdown reliably on both desktop & touch
        summary.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          clearTimeout(hoverCloseTimer);

          var currentlyOpen = details.hasAttribute('open');
          var isPinned = details.dataset.pinned === 'true';

          // If opened solely by hover on desktop, first click pins it open instead of collapsing
          if (currentlyOpen && !isPinned && lastPointerType === 'mouse' && canDesktopHover()) {
            details.dataset.pinned = 'true';
            return;
          }

          var nextOpen = !currentlyOpen;
          details.dataset.pinned = nextOpen ? 'true' : 'false';
          setOpenState(nextOpen);
        });

        // Hover opens on desktop mouse devices and closes cleanly on pointerleave unless pinned
        item.addEventListener('pointerenter', function (e) {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          if (!canDesktopHover()) return;
          clearTimeout(hoverCloseTimer);
          if (!details.hasAttribute('open')) {
            setOpenState(true);
          }
        });

        item.addEventListener('pointerleave', function (e) {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          if (!canDesktopHover()) return;
          if (details.dataset.pinned === 'true') return;

          var delay = Math.max(140, siblingFreezeUntil - Date.now());
          hoverCloseTimer = setTimeout(function () {
            if (details.dataset.pinned === 'true') return;
            if (Date.now() < siblingFreezeUntil) {
              // Wait until click transition finishes before collapsing unpinned hover item
              hoverCloseTimer = setTimeout(function () {
                if (details.dataset.pinned !== 'true' && !item.matches(':hover')) {
                  setOpenState(false);
                }
              }, 260);
              return;
            }
            if (!item.matches(':hover')) {
              setOpenState(false);
            }
          }, delay);
        });
      });
    }

    /* -----------------------------------------------------------------------
       4. Functional Search Interface (Modal / Left Drawer + Live Saree Search)
       ----------------------------------------------------------------------- */
    var ABOLII_CATALOG = [
      { title: 'Royal Banarasi Silk Saree', category: 'Sarees', price: '₹24,500', url: prefix + '/pages/nn-07-clarks-originals-wallabee-800-brown.html?item=abolii-banarasi-01', keywords: 'royal banarasi silk saree emerald kadhua brocade zari' },
      { title: 'Heritage Kanjivaram Saree', category: 'Sarees', price: '₹32,000', url: prefix + '/pages/nn-07-clarks-originals-wallabee-800-brown.html?item=abolii-kanjivaram-02', keywords: 'heritage kanjivaram kancheepuram burgundy temple border' },
      { title: 'Traditional Red Bridal Saree', category: 'Sarees', price: '₹42,000', url: prefix + '/pages/nn-07-clarks-originals-wallabee-800-brown.html?item=abolii-bridal-03', keywords: 'traditional red bridal saree maroon wedding trousseau' },
      { title: 'Elegant Tissue Silk Saree', category: 'Sarees', price: '₹18,500', url: prefix + '/pages/nn-07-clarks-originals-wallabee-800-brown.html?item=abolii-tissue-04', keywords: 'elegant tissue silk saree burnished gold festive' },
      { title: 'Royal Purple Zari Saree', category: 'Sarees', price: '₹29,500', url: prefix + '/pages/nn-07-clarks-originals-wallabee-800-brown.html?item=abolii-purple-05', keywords: 'royal purple zari saree plum aubergine silk' },
      { title: 'Classic Handloom Saree', category: 'Sarees', price: '₹14,200', url: prefix + '/pages/nn-07-clarks-originals-wallabee-800-brown.html?item=abolii-handloom-06', keywords: 'classic handloom saree chanderi sage cotton silk' },
      { title: 'Banarasi Sarees', category: 'Sarees', price: '₹24,500+', url: prefix + '/pages/all.html?category=banarasi-sarees', keywords: 'banarasi silk zari katan brocade varanasi heritage' },
      { title: 'Kanjivaram Sarees', category: 'Sarees', price: '₹29,500+', url: prefix + '/pages/all.html?category=kanjivaram-sarees', keywords: 'kanjivaram kancheepuram temple border mulberry silk bridal' },
      { title: 'Silk Sarees', category: 'Sarees', price: '₹18,500+', url: prefix + '/pages/all.html?category=silk-sarees', keywords: 'pure silk tussar patola paithani mulberry chanderi' },
      { title: 'Handloom Sarees', category: 'Sarees', price: '₹8,900+', url: prefix + '/pages/all.html?category=handloom-sarees', keywords: 'handloom artisan woven jamdani linen cotton silk' },
      { title: 'Organza Sarees', category: 'Sarees', price: '₹15,400+', url: prefix + '/pages/all.html?category=organza-sarees', keywords: 'organza floral sheer embroidered festive lightweight' },
      { title: 'Cotton Sarees', category: 'Sarees', price: '₹8,900+', url: prefix + '/pages/all.html?category=cotton-sarees', keywords: 'cotton mulmul khadi chanderi everyday breathable handspun' },
      { title: 'Bridal Collection', category: 'Collections', price: 'Curated Edit', url: prefix + '/pages/all.html?collection=bridal-collection', keywords: 'bridal wedding red maroon gold zari heirloom trousseau' },
      { title: 'Festive Collection', category: 'Collections', price: 'Curated Edit', url: prefix + '/pages/all.html?collection=festive-collection', keywords: 'festive diwali puja celebration vibrant silk organza' },
      { title: 'Wedding Collection', category: 'Collections', price: 'Curated Edit', url: prefix + '/pages/all.html?collection=wedding-collection', keywords: 'wedding reception sangeet mehendi kanjivaram banarasi' },
      { title: 'Everyday Elegance', category: 'Collections', price: 'Curated Edit', url: prefix + '/pages/all.html?collection=everyday-elegance', keywords: 'everyday elegance cotton handloom minimal workwear' },
      { title: 'Royal Collection', category: 'Collections', price: 'Curated Edit', url: prefix + '/pages/all.html?collection=royal-collection', keywords: 'royal heritage palace archival gold tissue brocade' },
      { title: 'New Arrivals', category: 'Collections', price: 'Latest Drop', url: prefix + '/pages/new-arrivals.html', keywords: 'new arrivals latest sarees fresh weaves' },
      { title: 'ABOLII Digital Gift Card', category: 'Collections', price: '₹5,000 – ₹50,000', url: prefix + '/pages/atticus-finch-clothing-gift-card.html', keywords: 'gift card voucher present digital card' },
      { title: 'Heritage Story', category: 'Collections', price: 'Craft & Legacy', url: prefix + '/pages/about-us.html#heritage', keywords: 'heritage artisans weavers craft legacy' },
      { title: 'Contact Concierge', category: 'Collections', price: 'Atelier Salon', url: prefix + '/pages/contact-us.html', keywords: 'contact concierge appointment support email phone' },
      { title: 'About Us', category: 'Collections', price: 'Our Maison', url: prefix + '/pages/about-us.html', keywords: 'about us abolii atelier story' }
    ];

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderSearchResults(query) {
      if (!searchResultsContainer) return;
      var q = (query || '').trim().toLowerCase();

      if (!q) {
        searchResultsContainer.innerHTML = '';
        if (popularSearchesBox) popularSearchesBox.style.display = '';
        if (searchResetBtn) searchResetBtn.hidden = true;
        return;
      }

      if (popularSearchesBox) popularSearchesBox.style.display = 'none';
      if (searchResetBtn) searchResetBtn.hidden = false;

      var matches = ABOLII_CATALOG.filter(function (item) {
        return (
          item.title.toLowerCase().indexOf(q) !== -1 ||
          item.category.toLowerCase().indexOf(q) !== -1 ||
          item.keywords.toLowerCase().indexOf(q) !== -1
        );
      });

      if (matches.length === 0) {
        searchResultsContainer.innerHTML =
          '<div class="abolii-search-results">' +
          '<p class="abolii-search-results__empty">No sarees or collections found for &ldquo;' +
          escapeHtml(query.trim()) +
          '&rdquo;. Try Banarasi, Kanjivaram, Bridal, or Organza.</p>' +
          '</div>';
        return;
      }

      var sareeMatches = matches.filter(function (m) { return m.category === 'Sarees'; });
      var otherMatches = matches.filter(function (m) { return m.category !== 'Sarees'; });

      var html = '<div class="abolii-search-results">';
      if (sareeMatches.length) {
        html += '<div class="abolii-search-results__group"><h4 class="abolii-search-results__heading">Sarees</h4><ul class="abolii-search-results__list">';
        sareeMatches.forEach(function (m) {
          html += '<li><a class="abolii-search-results__link" href="' + m.url + '"><span>' + escapeHtml(m.title) + '</span><span class="abolii-search-results__meta">' + escapeHtml(m.price) + '</span></a></li>';
        });
        html += '</ul></div>';
      }
      if (otherMatches.length) {
        html += '<div class="abolii-search-results__group"><h4 class="abolii-search-results__heading">Collections &amp; Pages</h4><ul class="abolii-search-results__list">';
        otherMatches.forEach(function (m) {
          html += '<li><a class="abolii-search-results__link" href="' + m.url + '"><span>' + escapeHtml(m.title) + '</span><span class="abolii-search-results__meta">' + escapeHtml(m.price) + '</span></a></li>';
        });
        html += '</ul></div>';
      }
      html += '</div>';
      searchResultsContainer.innerHTML = html;
    }

    function openSearchModal() {
      if (!searchDialog) return;
      if (isDrawerOpen()) {
        closeMenuDrawer(true);
      }
      if (!searchDialog.open) {
        if (typeof searchDialog.showModal === 'function') {
          searchDialog.showModal();
        } else {
          searchDialog.setAttribute('open', '');
        }
      }
      document.documentElement.setAttribute('scroll-lock', '');
      if (searchInput) {
        setTimeout(function () {
          searchInput.focus();
        }, 50);
      }
    }

    function closeSearchModal() {
      if (!searchDialog) return;
      if (searchDialog.open || searchDialog.hasAttribute('open')) {
        if (typeof searchDialog.close === 'function') {
          searchDialog.close();
        } else {
          searchDialog.removeAttribute('open');
        }
      }
      document.documentElement.removeAttribute('scroll-lock');
    }

    /* Delegated click handling (capture phase ensures nothing intercepts Close/Search triggers) */
    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!(target instanceof Element)) return;

      var openSearchBtn = target.closest('[data-abolii-open-search]');
      if (openSearchBtn) {
        e.preventDefault();
        e.stopPropagation();
        openSearchModal();
        return;
      }

      var closeMenuBtn = target.closest('[data-abolii-close-menu], .menu-drawer__close-button[aria-label="Close"]');
      if (closeMenuBtn) {
        e.preventDefault();
        e.stopPropagation();
        closeMenuDrawer(true);
        return;
      }

      var closeSearchBtn = target.closest('[data-abolii-close-search], .predictive-search__close-modal-button');
      if (closeSearchBtn) {
        e.preventDefault();
        e.stopPropagation();
        closeSearchModal();
      }
    }, true);

    if (searchDialog) {
      searchDialog.addEventListener('click', function (e) {
        if (e.target === searchDialog) {
          closeSearchModal();
        }
      });
      searchDialog.addEventListener('cancel', function () {
        document.documentElement.removeAttribute('scroll-lock');
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        renderSearchResults(searchInput.value);
      });
    }

    if (searchResetBtn) {
      searchResetBtn.addEventListener('click', function (e) {
        e.preventDefault();
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        renderSearchResults('');
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
        if (!q) return;
        var firstMatch = ABOLII_CATALOG.find(function (item) {
          return (
            item.title.toLowerCase().indexOf(q) !== -1 ||
            item.keywords.toLowerCase().indexOf(q) !== -1
          );
        });
        window.location.href = firstMatch ? firstMatch.url : (prefix + '/pages/all.html?q=' + encodeURIComponent(q));
      });
    }

    /* Global Escape & Cmd/Ctrl+K shortcuts */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (searchDialog && (searchDialog.open || searchDialog.hasAttribute('open'))) {
          closeSearchModal();
        } else if (isDrawerOpen()) {
          closeMenuDrawer(true);
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchDialog && (searchDialog.open || searchDialog.hasAttribute('open'))) {
          closeSearchModal();
        } else {
          openSearchModal();
        }
      }
    });

    /* -----------------------------------------------------------------------
       5. Sync Wishlist & Cart Counters from localStorage (fallback to 0)
       ----------------------------------------------------------------------- */
    try {
      var wishRaw = localStorage.getItem('abolii_wishlist') || localStorage.getItem('iwish_items');
      if (wishRaw) {
        var wishParsed = JSON.parse(wishRaw);
        if (Array.isArray(wishParsed)) {
          document.querySelectorAll('.iwish-counter, [data-iwish-counter]').forEach(function (el) {
            el.textContent = String(wishParsed.length);
            if (el.hasAttribute('data-iwish-counter')) {
              el.setAttribute('data-iwish-counter', String(wishParsed.length));
            }
          });
        }
      }
      var cartRaw = localStorage.getItem('abolii_cart');
      if (cartRaw) {
        var cartParsed = JSON.parse(cartRaw);
        if (Array.isArray(cartParsed)) {
          var totalQty = cartParsed.reduce(function (sum, item) { return sum + (Number(item.qty || item.quantity || 1)); }, 0);
          document.querySelectorAll('.cart-bubble__text-count').forEach(function (el) {
            el.textContent = String(totalQty);
          });
        }
      }
    } catch (err) {
      // Ignore storage parse errors
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAboliiHeader);
  } else {
    initAboliiHeader();
  }
})();
