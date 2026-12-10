/**
 * ABOLII | Royal Heritage Sarees — Secure Role-Based Admin Dashboard
 * -------------------------------------------------------------------
 * Powers all 12 database-connected Admin modules on pages/admin.html:
 *   1. Overview            5. Orders              9. Shipping
 *   2. Products            6. Customers          10. Reviews
 *   3. Inventory           7. Payments           11. Content (Enquiries, FAQs, Banners)
 *   4. Categories          8. Coupons            12. Reports & Analytics
 */
(function () {
  'use strict';

  var MODULES = [
    { key: 'overview', label: '1. Overview' },
    { key: 'products', label: '2. Products' },
    { key: 'inventory', label: '3. Inventory' },
    { key: 'categories', label: '4. Categories' },
    { key: 'orders', label: '5. Orders' },
    { key: 'customers', label: '6. Customers' },
    { key: 'payments', label: '7. Payments' },
    { key: 'coupons', label: '8. Coupons' },
    { key: 'shipping', label: '9. Shipping' },
    { key: 'reviews', label: '10. Reviews' },
    { key: 'content', label: '11. Content & FAQs' },
    { key: 'reports', label: '12. Reports' }
  ];

  var FAQ_CATS = [
    'Products & Saree Details',
    'Orders',
    'Payments',
    'Shipping',
    'Returns & Refunds',
    'Exchanges',
    'Order Tracking'
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr(n) {
    return '₹' + Number(n || 0).toLocaleString('en-IN');
  }

  function badgeCls(s) {
    var u = String(s || '').toUpperCase();
    if (u === 'PAID' || u === 'PLACED' || u === 'DELIVERED' || u === 'APPROVED' || u === 'RESOLVED') return 'is-paid';
    if (u.indexOf('FAIL') >= 0 || u.indexOf('CANCEL') >= 0 || u === 'HIDDEN' || u === 'REJECTED') return 'is-failed';
    if (u.indexOf('PENDING') >= 0 || u.indexOf('REQUEST') >= 0 || u === 'PROCESSING' || u === 'SHIPPED' || u === 'OUT FOR DELIVERY' || u === 'IN_PROGRESS' || u === 'NEW') return 'is-pending';
    return '';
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

  async function ensureCsrf() {
    var tok = readCookie('abolii_csrf');
    if (tok) return tok;
    try {
      var r = await fetch('/api/csrf-token', { method: 'GET', credentials: 'same-origin' });
      var d = await r.json().catch(function () { return {}; });
      return readCookie('abolii_csrf') || d.csrfToken || '';
    } catch (e) {
      return '';
    }
  }

  async function api(path, opts) {
    var baseOpts = opts || {};
    var method = String(baseOpts.method || 'GET').toUpperCase();
    var headers = Object.assign({ 'Content-Type': 'application/json' }, baseOpts.headers || {});
    if (method !== 'GET' && method !== 'HEAD') {
      var csrfTok = await ensureCsrf();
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
      throw err;
    }
    return data;
  }

  function initAdminDashboard() {
    var rootEl = document.getElementById('abolii-admin-root');
    if (!rootEl) return;

    var state = {
      loading: true,
      admin: null,
      activeModule: 'overview',
      alertMsg: '',
      alertType: 'success',
      overview: null,
      products: [],
      prodSearch: '',
      editingProductId: '',
      uploadedImageUrl: '',
      categories: [],
      orders: [],
      orderStatusFilter: 'All',
      allowedStatuses: ['Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
      customers: [],
      payments: [],
      coupons: [],
      shippingSettings: null,
      shipments: [],
      integrationsStatus: null,
      reviews: [],
      faqs: [],
      contentBlocks: [],
      enquiries: [],
      reports: null
    };

    function notify(msg, type) {
      state.alertMsg = msg || '';
      state.alertType = type || 'success';
    }

    async function loadModuleData(modKey) {
      if (!state.admin) return;
      try {
        if (modKey === 'overview') {
          state.overview = await api('/api/admin/overview');
        } else if (modKey === 'products' || modKey === 'inventory') {
          var pr = await api('/api/admin/products');
          state.products = pr.products || [];
          if (!state.categories.length) {
            var cr = await api('/api/admin/categories');
            state.categories = cr.categories || [];
          }
        } else if (modKey === 'categories') {
          var cr2 = await api('/api/admin/categories');
          state.categories = cr2.categories || [];
        } else if (modKey === 'orders') {
          var or = await api('/api/admin/orders');
          state.orders = or.orders || [];
          if (Array.isArray(or.allowedStatuses)) state.allowedStatuses = or.allowedStatuses;
        } else if (modKey === 'customers') {
          var cu = await api('/api/admin/customers');
          state.customers = cu.customers || [];
        } else if (modKey === 'payments') {
          var py = await api('/api/admin/payments');
          state.payments = py.payments || [];
        } else if (modKey === 'coupons') {
          var cp = await api('/api/admin/coupons');
          state.coupons = cp.coupons || [];
        } else if (modKey === 'shipping') {
          var sh = await api('/api/admin/shipping');
          state.shippingSettings = sh.shippingSettings || null;
          state.shipments = sh.shipments || [];
          state.integrationsStatus = await api('/api/admin/integrations/status').catch(function () { return null; });
        } else if (modKey === 'reviews') {
          var rv = await api('/api/admin/reviews');
          state.reviews = rv.reviews || [];
        } else if (modKey === 'content') {
          var ct = await api('/api/admin/content');
          state.faqs = ct.faqs || [];
          state.contentBlocks = ct.contentBlocks || [];
          state.enquiries = ct.enquiries || [];
        } else if (modKey === 'reports') {
          state.reports = await api('/api/admin/reports');
          state.overview = await api('/api/admin/overview');
        }
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          state.admin = null;
          notify(err.message, 'error');
        } else {
          notify(err.message, 'error');
        }
      }
      render();
    }

    async function checkAdminSession() {
      try {
        var ov = await api('/api/admin/overview');
        state.admin = ov.admin || null;
        state.overview = ov;
      } catch (err) {
        state.admin = null;
      }
      state.loading = false;
      render();
    }

    function renderOverview() {
      var ov = state.overview;
      if (!ov) return '<p>Loading overview metrics...</p>';
      var k = ov.kpis || {};
      var lowRows = (ov.lowStockProducts || []).map(function (p) {
        return '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.category) + '</td><td><strong>' + Number(p.stock) + '</strong></td><td>' + inr(p.priceNum) + '</td></tr>';
      }).join('') || '<tr><td colspan="4">All active sarees have healthy stock (&gt; 3 units).</td></tr>';

      var recRows = (ov.recentOrders || []).map(function (o) {
        return '<tr><td><strong>' + esc(o.orderNo) + '</strong></td><td>' + esc(o.customerName) + '</td><td><span class="abolii-badge ' + badgeCls(o.orderStatus) + '">' + esc(o.orderStatus) + '</span></td><td>' + inr(o.finalTotal) + '</td></tr>';
      }).join('') || '<tr><td colspan="4">No orders placed yet.</td></tr>';

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Atelier Operations Overview</h2>' +
        '<div class="abolii-kpi-grid">' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Recognised Revenue</p><p class="abolii-kpi-val">' + inr(k.totalRevenue) + '</p></div>' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Total Orders</p><p class="abolii-kpi-val">' + Number(k.totalOrders || 0) + '</p></div>' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Pending Fulfilment</p><p class="abolii-kpi-val">' + Number(k.pendingFulfilment || 0) + '</p></div>' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Active Sarees</p><p class="abolii-kpi-val">' + Number(k.activeProducts || 0) + '</p></div>' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Low Stock (&le; 3)</p><p class="abolii-kpi-val">' + Number(k.lowStockCount || 0) + '</p></div>' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Registered Patrons</p><p class="abolii-kpi-val">' + Number(k.totalCustomers || 0) + '</p></div>' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Open Enquiries</p><p class="abolii-kpi-val">' + Number(k.openEnquiries || 0) + '</p></div>' +
        '</div>' +
        '<div class="abolii-addr-grid">' +
          '<div class="abolii-admin-table-wrap"><div style="padding:12px 14px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#6B1D2F;">Recent Orders</div><table class="abolii-admin-table"><thead><tr><th>Order</th><th>Patron</th><th>Status</th><th>Total</th></tr></thead><tbody>' + recRows + '</tbody></table></div>' +
          '<div class="abolii-admin-table-wrap"><div style="padding:12px 14px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:#6B1D2F;">Low Stock Watch</div><table class="abolii-admin-table"><thead><tr><th>Saree</th><th>Category</th><th>Stock</th><th>Price</th></tr></thead><tbody>' + lowRows + '</tbody></table></div>' +
        '</div>'
      );
    }

    function renderProducts() {
      var catOpts = state.categories.map(function (c) {
        return '<option value="' + esc(c.slug) + '">' + esc(c.title) + '</option>';
      }).join('') || '<option value="banarasi-sarees">Banarasi Sarees</option>';

      var editing = state.editingProductId
        ? state.products.find(function (p) { return p.id === state.editingProductId; })
        : null;

      var formImg = state.uploadedImageUrl || (editing && editing.images && editing.images[0]) || 'images/abolii-col-banarasi.jpg';
      var q = state.prodSearch.trim().toLowerCase();
      var list = q ? state.products.filter(function (p) {
        return (p.name + ' ' + p.id + ' ' + p.category + ' ' + p.fabric).toLowerCase().indexOf(q) >= 0;
      }) : state.products;

      var rows = list.map(function (p) {
        var thumb = (p.images && p.images[0]) ? '../' + p.images[0].replace(/^\.\.\//, '') : '../images/abolii-col-banarasi.jpg';
        return (
          '<tr>' +
            '<td><img src="' + esc(thumb) + '" alt="' + esc(p.name) + '" style="width:40px;height:50px;object-fit:cover;background:#EDE3D5;"></td>' +
            '<td><strong>' + esc(p.name) + '</strong><div style="font-size:11px;color:#5A4F52;">' + esc(p.id) + ' &middot; ' + esc(p.colour) + '</div></td>' +
            '<td>' + esc(p.category) + '</td>' +
            '<td>' + inr(p.priceNum) + '</td>' +
            '<td>' + Number(p.stock) + '</td>' +
            '<td><span class="abolii-badge ' + (p.isActive ? 'is-paid' : 'is-failed') + '">' + (p.isActive ? 'Active' : 'Inactive') + '</span></td>' +
            '<td style="white-space:nowrap;">' +
              '<button type="button" class="abolii-link-btn" data-adm-edit-prod="' + esc(p.id) + '" style="color:#6B1D2F; margin-right:8px;">Edit</button>' +
              '<button type="button" class="abolii-link-btn" data-adm-toggle-prod="' + esc(p.id) + '" data-next-active="' + (p.isActive ? '0' : '1') + '">' + (p.isActive ? 'Deactivate' : 'Activate') + '</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('');

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Product Management &amp; Media</h2>' +
        '<form id="abolii-adm-prod-form" class="abolii-admin-card">' +
          '<h3 class="abolii-co-title">' + (editing ? 'Edit Saree: ' + esc(editing.name) : 'Add New Heritage Saree') + '</h3>' +
          '<input type="hidden" name="editId" value="' + esc(editing ? editing.id : '') + '">' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Saree Name<input class="abolii-input" type="text" name="name" required value="' + esc(editing ? editing.name : '') + '" placeholder="Royal Katan Patola Silk Saree"></label>' +
            '<label class="abolii-co-label">Category<select class="abolii-input" name="category">' + catOpts.replace('value="' + (editing ? editing.category : '') + '"', 'value="' + (editing ? editing.category : '') + '" selected') + '</select></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Price (INR ₹)<input class="abolii-input" type="number" name="priceNum" min="100" required value="' + esc(editing ? editing.priceNum : '26500') + '"></label>' +
            '<label class="abolii-co-label">Compare At Price (Optional)<input class="abolii-input" type="number" name="compareAtNum" min="0" value="' + esc(editing ? editing.compareAtNum : '0') + '"></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Stock Quantity<input class="abolii-input" type="number" name="stock" min="0" required value="' + esc(editing ? editing.stock : '6') + '"></label>' +
            '<label class="abolii-co-label">Primary Colour / Variant<input class="abolii-input" type="text" name="colour" required value="' + esc(editing ? editing.colour : 'Royal Maroon & Gold') + '"></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Fabric<input class="abolii-input" type="text" name="fabric" value="' + esc(editing ? editing.fabric : 'Pure Mulberry Silk') + '"></label>' +
            '<label class="abolii-co-label">Weave<input class="abolii-input" type="text" name="weave" value="' + esc(editing ? editing.weave : 'Banarasi Kadhua') + '"></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Image Path / Uploaded URL<input class="abolii-input" type="text" id="abolii-adm-prod-imgurl" name="imageUrl" value="' + esc(formImg) + '"></label>' +
            '<label class="abolii-co-label">Upload New Product Image (JPG/PNG/WEBP)<input class="abolii-input" type="file" id="abolii-adm-img-file" accept=".jpg,.jpeg,.png,.webp,image/*"></label>' +
          '</div>' +
          '<label class="abolii-co-label">Saree Description<textarea class="abolii-input" name="description" rows="3" style="min-height:74px;">' + esc(editing ? editing.description : '') + '</textarea></label>' +
          '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:8px;">' +
            '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:24px;">' + (editing ? 'Save Saree Changes' : 'Create Product') + '</button>' +
            (editing ? '<button type="button" id="abolii-adm-cancel-edit-prod" class="abolii-btn-outline" style="width:auto; margin-top:0;">Cancel Edit</button>' : '') +
          '</div>' +
        '</form>' +
        '<div style="margin-bottom:12px;"><input type="search" id="abolii-adm-prod-search" class="abolii-input" value="' + esc(state.prodSearch) + '" placeholder="Search sarees by name, ID, fabric, or category..."></div>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Image</th><th>Saree</th><th>Category</th><th>Price</th><th>Stock</th><th>State</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    function renderInventory() {
      var rows = state.products.map(function (p) {
        return (
          '<tr>' +
            '<td><strong>' + esc(p.name) + '</strong><div style="font-size:11px;color:#5A4F52;">' + esc(p.id) + '</div></td>' +
            '<td>' + esc(p.weave || p.category) + '</td>' +
            '<td>' + inr(p.priceNum) + '</td>' +
            '<td><span class="abolii-badge ' + (p.stock > 3 ? 'is-paid' : (p.stock > 0 ? 'is-pending' : 'is-failed')) + '">' + (p.stock > 3 ? 'Healthy' : (p.stock > 0 ? 'Low Stock' : 'Out of Stock')) + '</span></td>' +
            '<td><input type="number" min="0" class="abolii-input" style="width:90px; min-height:34px; margin-top:0; padding:4px 8px;" data-inv-qty="' + esc(p.id) + '" value="' + Number(p.stock) + '"></td>' +
            '<td><button type="button" class="abolii-acc-tab" data-inv-save="' + esc(p.id) + '">Update Stock</button></td>' +
          '</tr>'
        );
      }).join('');
      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Inventory &amp; Stock Control</h2>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Saree</th><th>Weave / Category</th><th>Price</th><th>Status</th><th>Stock Qty</th><th>Action</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    function renderCategories() {
      var rows = state.categories.map(function (c) {
        return (
          '<tr>' +
            '<td><strong>' + esc(c.title) + '</strong><div style="font-size:11px;color:#5A4F52;">' + esc(c.slug) + ' &middot; ' + esc(c.kind) + '</div></td>' +
            '<td>' + esc(c.eyebrow) + '</td>' +
            '<td><span class="abolii-badge ' + (c.is_active ? 'is-paid' : 'is-failed') + '">' + (c.is_active ? 'Active' : 'Inactive') + '</span></td>' +
            '<td><button type="button" class="abolii-link-btn" data-cat-toggle="' + esc(c.slug) + '" data-next="' + (c.is_active ? '0' : '1') + '">' + (c.is_active ? 'Deactivate' : 'Activate') + '</button></td>' +
          '</tr>'
        );
      }).join('');

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Categories &amp; Collections</h2>' +
        '<form id="abolii-adm-cat-form" class="abolii-admin-card">' +
          '<h3 class="abolii-co-title">Add New Category or Collection</h3>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Title<input class="abolii-input" type="text" name="title" required placeholder="Tussar Silk Sarees"></label>' +
            '<label class="abolii-co-label">Slug<input class="abolii-input" type="text" name="slug" required placeholder="tussar-silk-sarees"></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Kind<select class="abolii-input" name="kind"><option value="category">Category</option><option value="collection">Collection</option></select></label>' +
            '<label class="abolii-co-label">Eyebrow Subtitle<input class="abolii-input" type="text" name="eyebrow" value="ABOLII Atelier"></label>' +
          '</div>' +
          '<label class="abolii-co-label">Description<input class="abolii-input" type="text" name="description" placeholder="Rich wild silk weaves celebrating Bhagalpur craftsmanship."></label>' +
          '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:24px; margin-top:6px;">Save Category</button>' +
        '</form>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Title / Slug</th><th>Eyebrow</th><th>State</th><th>Action</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    function renderOrders() {
      var filterOpts = ['All'].concat(state.allowedStatuses).map(function (st) {
        return '<option value="' + esc(st) + '"' + (state.orderStatusFilter === st ? ' selected' : '') + '>' + esc(st) + '</option>';
      }).join('');

      var list = state.orderStatusFilter === 'All'
        ? state.orders
        : state.orders.filter(function (o) { return o.orderStatus === state.orderStatusFilter; });

      var cards = list.map(function (o) {
        var statusOpts = state.allowedStatuses.map(function (st) {
          return '<option value="' + esc(st) + '"' + (o.orderStatus === st ? ' selected' : '') + '>' + esc(st) + '</option>';
        }).join('');
        var addr = o.shippingAddress || {};
        return (
          '<form class="abolii-admin-card" data-adm-order-form="' + esc(o.orderNo) + '">' +
            '<div class="abolii-order-head">' +
              '<div><strong>' + esc(o.orderNo) + '</strong> &middot; ' + esc(o.date) + ' &middot; <strong>' + esc(o.customerName) + '</strong> (' + esc(o.customerEmail) + ' / ' + esc(o.customerMobile) + ')</div>' +
              '<div style="display:flex; gap:8px; align-items:center;">' +
                '<span class="abolii-badge ' + badgeCls(o.orderStatus) + '">' + esc(o.orderStatus) + '</span>' +
                '<span class="abolii-badge ' + badgeCls(o.paymentStatus) + '">' + esc(o.paymentMethod) + ': ' + esc(o.paymentStatus) + '</span>' +
                '<strong>' + inr(o.finalTotal) + '</strong>' +
              '</div>' +
            '</div>' +
            '<div style="font-size:12px; color:#5A4F52; margin:10px 0;">' +
              'Items: ' + (o.items || []).map(function (it) { return esc(it.title) + ' ×' + Number(it.qty || 1); }).join(', ') +
              '<br>Ship To: ' + esc(addr.line1 || '') + ', ' + esc(addr.city || '') + ', ' + esc(addr.state || '') + ' ' + esc(addr.pincode || '') +
            '</div>' +
            '<div class="abolii-co-grid-2">' +
              '<label class="abolii-co-label">Order Status<select class="abolii-input" name="orderStatus">' + statusOpts + '</select></label>' +
              '<label class="abolii-co-label">Payment Status<select class="abolii-input" name="paymentStatus"><option value="' + esc(o.paymentStatus) + '" selected>' + esc(o.paymentStatus) + '</option><option value="PAID">PAID</option><option value="COD_PENDING">COD_PENDING</option><option value="REFUND_PENDING">REFUND_PENDING</option><option value="REFUNDED">REFUNDED</option><option value="FAILED">FAILED</option></select></label>' +
            '</div>' +
            '<div class="abolii-co-grid-2">' +
              '<label class="abolii-co-label">Courier Partner<input class="abolii-input" type="text" name="courierPartner" value="' + esc(o.courierPartner || 'Blue Dart Insured Heirloom') + '"></label>' +
              '<label class="abolii-co-label">Tracking Number<input class="abolii-input" type="text" name="trackingCode" value="' + esc(o.trackingCode || '') + '"></label>' +
            '</div>' +
            '<div class="abolii-co-grid-2">' +
              '<label class="abolii-co-label">Courier Tracking URL<input class="abolii-input" type="text" name="trackingUrl" value="' + esc(o.trackingUrl || '') + '" placeholder="https://www.bluedart.com/tracking"></label>' +
              '<label class="abolii-co-label">Shipment Dispatch Notes<input class="abolii-input" type="text" name="shipmentNotes" value="' + esc(o.shipmentNotes || '') + '"></label>' +
            '</div>' +
            '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:20px; margin-top:6px;">Save Order &amp; Tracking</button>' +
          '</form>'
        );
      }).join('') || '<p style="font-size:13px; color:#5A4F52;">No orders match the selected filter.</p>';

      return (
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:18px;">' +
          '<h2 class="h4" style="text-transform:uppercase; margin:0;">Order Management &amp; Tracking Dispatch</h2>' +
          '<select id="abolii-adm-order-filter" class="abolii-input" style="width:220px; margin-top:0;">' + filterOpts + '</select>' +
        '</div>' +
        cards
      );
    }

    function renderCustomers() {
      var rows = state.customers.map(function (c) {
        return (
          '<tr>' +
            '<td><strong>' + esc(c.name) + '</strong></td>' +
            '<td>' + esc(c.email) + '</td>' +
            '<td>' + esc(c.mobile || '—') + '</td>' +
            '<td>' + Number(c.addr_count || 0) + '</td>' +
            '<td>' + Number(c.order_count || 0) + '</td>' +
            '<td><strong>' + inr(c.total_spend || 0) + '</strong></td>' +
            '<td>' + esc(String(c.created_at || '').slice(0, 10)) + '</td>' +
          '</tr>'
        );
      }).join('') || '<tr><td colspan="7">No registered customers yet.</td></tr>';

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Customer Patrons</h2>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Patron Name</th><th>Email</th><th>Mobile</th><th>Addresses</th><th>Orders</th><th>Total Spend</th><th>Joined</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    function renderPayments() {
      var rows = state.payments.map(function (p) {
        return (
          '<tr>' +
            '<td><strong>' + esc(p.order_no) + '</strong></td>' +
            '<td>' + esc(p.customer_name) + '<div style="font-size:11px;color:#5A4F52;">' + esc(p.customer_email) + '</div></td>' +
            '<td>' + esc(p.payment_method) + '</td>' +
            '<td><span class="abolii-badge ' + badgeCls(p.payment_status) + '">' + esc(p.payment_status) + '</span></td>' +
            '<td><strong>' + inr(p.final_total) + '</strong></td>' +
            '<td style="font-size:11px;"><code>' + esc(p.razorpay_payment_id || p.razorpay_order_id || 'COD / Direct') + '</code></td>' +
            '<td style="white-space:nowrap;">' +
              (p.payment_status !== 'PAID' ? '<button type="button" class="abolii-link-btn" data-pay-status="' + esc(p.order_no) + '" data-next="PAID" style="color:#1F5B39; margin-right:8px;">Mark Paid</button>' : '') +
              (p.payment_status === 'REFUND_PENDING' ? '<button type="button" class="abolii-link-btn" data-pay-status="' + esc(p.order_no) + '" data-next="REFUNDED" style="color:#6B1D2F;">Complete Refund</button>' : '') +
            '</td>' +
          '</tr>'
        );
      }).join('') || '<tr><td colspan="7">No payment records yet.</td></tr>';

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Payment &amp; Gateway Transactions</h2>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Order</th><th>Patron</th><th>Method</th><th>Status</th><th>Amount</th><th>Gateway Ref</th><th>Action</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    function renderCoupons() {
      var rows = state.coupons.map(function (c) {
        return (
          '<tr>' +
            '<td><strong>' + esc(c.code) + '</strong></td>' +
            '<td>' + esc(c.label) + '</td>' +
            '<td>' + esc(c.discount_type) + ' (' + (c.discount_type === 'percent' ? c.value + '%' : inr(c.value)) + ')</td>' +
            '<td>Max ' + inr(c.max_discount) + ' · Min ' + inr(c.min_subtotal) + '</td>' +
            '<td><span class="abolii-badge ' + (c.is_active ? 'is-paid' : 'is-failed') + '">' + (c.is_active ? 'Active' : 'Paused') + '</span></td>' +
            '<td style="white-space:nowrap;">' +
              '<button type="button" class="abolii-link-btn" data-cpn-toggle="' + esc(c.code) + '" data-next="' + (c.is_active ? '0' : '1') + '" style="margin-right:8px;">' + (c.is_active ? 'Pause' : 'Enable') + '</button>' +
              '<button type="button" class="abolii-link-btn" data-cpn-del="' + esc(c.code) + '" style="color:#6B1D2F;">Delete</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('');

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Coupon &amp; Offer Management</h2>' +
        '<form id="abolii-adm-coupon-form" class="abolii-admin-card">' +
          '<h3 class="abolii-co-title">Create Discount Coupon</h3>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Coupon Code<input class="abolii-input" type="text" name="code" required placeholder="FESTIVE15"></label>' +
            '<label class="abolii-co-label">Offer Label<input class="abolii-input" type="text" name="label" required placeholder="15% Festive Heritage Privilege (up to ₹6,000)"></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Discount Type<select class="abolii-input" name="discountType"><option value="percent">Percentage (%)</option><option value="flat">Flat INR (₹)</option></select></label>' +
            '<label class="abolii-co-label">Discount Value (% or ₹)<input class="abolii-input" type="number" name="value" min="1" required value="15"></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Maximum Discount Cap (₹)<input class="abolii-input" type="number" name="maxDiscount" min="1" required value="6000"></label>' +
            '<label class="abolii-co-label">Minimum Cart Subtotal (₹)<input class="abolii-input" type="number" name="minSubtotal" min="0" value="0"></label>' +
          '</div>' +
          '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:24px; margin-top:6px;">Save Coupon</button>' +
        '</form>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Code</th><th>Offer Description</th><th>Discount</th><th>Rules</th><th>State</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    function renderShipping() {
      var s = state.shippingSettings || {};
      var integ = state.integrationsStatus || {};
      var rzp = integ.razorpay || {};
      var sr = integ.shiprocket || {};
      var msg = integ.messaging || {};
      var logs = Array.isArray(integ.notificationLogs) ? integ.notificationLogs : [];

      var shipRows = state.shipments.slice(0, 20).map(function (o) {
        var addr = o.shippingAddress || {};
        var srBtns =
          (!o.shiprocketShipmentId
            ? '<button type="button" class="abolii-link-btn" data-sr-action="create" data-sr-order="' + esc(o.orderNo) + '">Create Shipment</button>'
            : '') +
          (o.shiprocketShipmentId && !o.awbCode
            ? '<button type="button" class="abolii-link-btn" data-sr-action="assign-awb" data-sr-order="' + esc(o.orderNo) + '" style="margin-right:6px;">Assign AWB</button>'
            : '') +
          (o.shiprocketShipmentId
            ? '<button type="button" class="abolii-link-btn" data-sr-action="label" data-sr-order="' + esc(o.orderNo) + '" style="margin-right:6px;">Label</button>' +
              '<button type="button" class="abolii-link-btn" data-sr-action="pickup" data-sr-order="' + esc(o.orderNo) + '" style="margin-right:6px;">Pickup</button>'
            : '') +
          (o.awbCode
            ? '<button type="button" class="abolii-link-btn" data-sr-action="track" data-sr-order="' + esc(o.orderNo) + '">Live Track</button>'
            : '');
        return (
          '<tr>' +
            '<td><strong>' + esc(o.orderNo) + '</strong>' + (o.shiprocketOrderId ? '<div style="font-size:11px;color:#5A4F52;">SR #' + esc(o.shiprocketOrderId) + '</div>' : '') + '</td>' +
            '<td>' + esc(o.courierPartner || '') + '</td>' +
            '<td><code>' + esc(o.awbCode || o.trackingCode) + '</code>' + (o.labelUrl ? '<div><a href="' + esc(o.labelUrl) + '" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:#6B1D2F;">Label PDF</a></div>' : '') + '</td>' +
            '<td>' + esc((addr.city || '') + ', ' + (addr.state || '') + ' ' + (addr.pincode || '')) + '</td>' +
            '<td><span class="abolii-badge ' + badgeCls(o.orderStatus) + '">' + esc(o.orderStatus) + '</span></td>' +
            '<td style="white-space:nowrap;">' + srBtns + '</td>' +
          '</tr>'
        );
      }).join('') || '<tr><td colspan="6">No shipments recorded yet.</td></tr>';

      var logRows = logs.slice(0, 12).map(function (lg) {
        return '<tr><td><strong>' + esc(lg.order_no) + '</strong></td><td>' + esc(lg.channel) + '</td><td>' + esc(lg.event_type) + '</td><td>' + esc(lg.recipient) + '</td><td><span class="abolii-badge ' + (lg.status === 'SENT' ? 'is-paid' : (lg.status === 'FAILED' ? 'is-failed' : 'is-pending')) + '">' + esc(lg.status) + '</span></td><td>' + esc(lg.detail) + '</td></tr>';
      }).join('') || '<tr><td colspan="6">No notifications dispatched yet.</td></tr>';

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Shipping &amp; Courier Configuration</h2>' +
        '<div class="abolii-admin-card" style="margin-bottom:20px;">' +
          '<h3 class="abolii-co-title">Configured Gateway &amp; Notification Providers</h3>' +
          '<div style="display:flex; gap:10px; flex-wrap:wrap; font-size:12.5px;">' +
            '<span class="abolii-badge ' + (rzp.configured ? 'is-paid' : 'is-pending') + '">Razorpay: ' + (rzp.configured ? esc(rzp.mode.toUpperCase()) : 'Awaiting Env Credentials') + '</span>' +
            '<span class="abolii-badge ' + (sr.configured ? 'is-paid' : 'is-pending') + '">Shiprocket: ' + (sr.configured ? 'Configured' : 'Awaiting Env Credentials') + '</span>' +
            '<span class="abolii-badge ' + (msg.emailConfigured ? 'is-paid' : 'is-pending') + '">Email (SMTP): ' + (msg.emailConfigured ? 'Configured' : 'Awaiting Env Credentials') + '</span>' +
            '<span class="abolii-badge ' + (msg.smsConfigured ? 'is-paid' : 'is-pending') + '">SMS (' + esc(msg.smsProvider || 'none') + '): ' + (msg.smsConfigured ? 'Configured' : 'Awaiting Env Credentials') + '</span>' +
            '<span class="abolii-badge ' + (msg.whatsappConfigured ? 'is-paid' : 'is-pending') + '">WhatsApp (' + esc(msg.whatsappProvider || 'none') + '): ' + (msg.whatsappConfigured ? 'Configured' : 'Awaiting Env Credentials') + '</span>' +
          '</div>' +
        '</div>' +
        '<form id="abolii-adm-ship-form" class="abolii-admin-card">' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Free Standard Shipping Above (₹)<input class="abolii-input" type="number" name="free_shipping_threshold" value="' + Number(s.free_shipping_threshold || 15000) + '"></label>' +
            '<label class="abolii-co-label">Standard Courier Fee (₹)<input class="abolii-input" type="number" name="standard_fee" value="' + Number(s.standard_fee != null ? s.standard_fee : 250) + '"></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Express Air Dispatch Fee (₹)<input class="abolii-input" type="number" name="express_fee" value="' + Number(s.express_fee != null ? s.express_fee : 450) + '"></label>' +
            '<label class="abolii-co-label">COD Eligible Max Order Amount (₹)<input class="abolii-input" type="number" name="cod_max_limit" value="' + Number(s.cod_max_limit || 50000) + '"></label>' +
          '</div>' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">Default Courier Partner<input class="abolii-input" type="text" name="default_courier" value="' + esc(s.default_courier || 'Blue Dart Insured Heirloom') + '"></label>' +
            '<label class="abolii-co-label">Dispatch SLA<input class="abolii-input" type="text" name="dispatch_sla" value="' + esc(s.dispatch_sla || '24–48 business hours') + '"></label>' +
          '</div>' +
          '<label class="abolii-co-label">Delivery Window Notice<input class="abolii-input" type="text" name="delivery_window_india" value="' + esc(s.delivery_window_india || '') + '"></label>' +
          '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:24px; margin-top:6px;">Save Shipping Rules</button>' +
        '</form>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Order</th><th>Courier</th><th>AWB / Tracking</th><th>Destination</th><th>Status</th><th>Shiprocket Fulfilment</th></tr></thead><tbody>' + shipRows + '</tbody></table></div>' +
        '<h3 class="abolii-co-title" style="margin-top:24px;">Recent Email / SMS / WhatsApp Notification Logs</h3>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Order</th><th>Channel</th><th>Event</th><th>Recipient</th><th>Status</th><th>Detail</th></tr></thead><tbody>' + logRows + '</tbody></table></div>'
      );
    }

    function renderReviews() {
      var rows = state.reviews.map(function (r) {
        return (
          '<tr>' +
            '<td><strong>' + esc(r.author) + '</strong><div style="font-size:11px;color:#5A4F52;">' + esc(r.city) + ' &middot; ' + esc(r.product_id) + '</div></td>' +
            '<td>' + Number(r.rating) + ' ★</td>' +
            '<td><strong>' + esc(r.title) + '</strong><div style="font-size:12px;color:#5A4F52;">' + esc(r.body) + '</div></td>' +
            '<td><span class="abolii-badge ' + badgeCls(r.status) + '">' + esc(r.status) + '</span></td>' +
            '<td style="white-space:nowrap;">' +
              (r.status !== 'APPROVED' ? '<button type="button" class="abolii-link-btn" data-rev-status="' + r.id + '" data-next="APPROVED" style="margin-right:8px; color:#1F5B39;">Approve</button>' : '') +
              (r.status !== 'REJECTED' ? '<button type="button" class="abolii-link-btn" data-rev-status="' + r.id + '" data-next="REJECTED" style="margin-right:8px; color:#6B1D2F;">Reject</button>' : '') +
              (r.status === 'APPROVED' ? '<button type="button" class="abolii-link-btn" data-rev-status="' + r.id + '" data-next="HIDDEN" style="margin-right:8px;">Hide</button>' : '') +
              '<button type="button" class="abolii-link-btn" data-rev-del="' + r.id + '" style="color:#6B1D2F;">Delete</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') || '<tr><td colspan="5">No reviews found.</td></tr>';

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Customer Review Moderation</h2>' +
        '<div class="abolii-admin-table-wrap"><table class="abolii-admin-table"><thead><tr><th>Patron</th><th>Rating</th><th>Feedback</th><th>Status</th><th>Action</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    function renderContent() {
      var enqRows = state.enquiries.map(function (q) {
        return (
          '<form class="abolii-admin-card" data-adm-enq-form="' + q.id + '">' +
            '<div class="abolii-order-head">' +
              '<div><strong>' + esc(q.enquiry_no) + '</strong> &middot; ' + esc(q.name) + ' (' + esc(q.email) + (q.phone ? ' / ' + esc(q.phone) : '') + ')</div>' +
              '<span class="abolii-badge ' + badgeCls(q.status) + '">' + esc(q.status) + '</span>' +
            '</div>' +
            '<p style="font-size:12.5px; margin:8px 0;"><strong>Subject:</strong> ' + esc(q.subject) + '<br>' + esc(q.message) + '</p>' +
            '<div class="abolii-co-grid-2">' +
              '<label class="abolii-co-label">Enquiry Status<select class="abolii-input" name="status"><option value="NEW"' + (q.status === 'NEW' ? ' selected' : '') + '>NEW</option><option value="IN_PROGRESS"' + (q.status === 'IN_PROGRESS' ? ' selected' : '') + '>IN_PROGRESS</option><option value="RESOLVED"' + (q.status === 'RESOLVED' ? ' selected' : '') + '>RESOLVED</option></select></label>' +
              '<label class="abolii-co-label">Atelier Notes<input class="abolii-input" type="text" name="admin_notes" value="' + esc(q.admin_notes || '') + '" placeholder="Replied via email / callback scheduled"></label>' +
            '</div>' +
            '<button type="submit" class="abolii-acc-tab">Update Enquiry</button>' +
          '</form>'
        );
      }).join('') || '<p style="font-size:13px; color:#5A4F52;">No customer enquiries submitted yet.</p>';

      var faqRows = state.faqs.map(function (f) {
        return (
          '<form class="abolii-admin-card" data-adm-faq-edit="' + f.id + '">' +
            '<div class="abolii-co-grid-2">' +
              '<label class="abolii-co-label">Category<select class="abolii-input" name="category">' + FAQ_CATS.map(function (c) { return '<option value="' + esc(c) + '"' + (f.category === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
              '<label class="abolii-co-label">Sort Order<input class="abolii-input" type="number" name="sortOrder" value="' + Number(f.sort_order || 1) + '"></label>' +
            '</div>' +
            '<label class="abolii-co-label">Question<input class="abolii-input" type="text" name="question" value="' + esc(f.question) + '" required></label>' +
            '<label class="abolii-co-label">Answer<textarea class="abolii-input" name="answer" rows="2" style="min-height:64px;" required>' + esc(f.answer) + '</textarea></label>' +
            '<div style="display:flex; gap:10px; align-items:center;">' +
              '<button type="submit" class="abolii-acc-tab">Save FAQ</button>' +
              '<button type="button" class="abolii-link-btn" data-faq-del="' + f.id + '" style="color:#6B1D2F;">Delete FAQ</button>' +
            '</div>' +
          '</form>'
        );
      }).join('');

      var blockFields = state.contentBlocks.map(function (b) {
        return '<label class="abolii-co-label">' + esc(b.title) + ' (<code>' + esc(b.key) + '</code>)<input class="abolii-input" type="text" name="' + esc(b.key) + '" value="' + esc(b.value) + '"></label>';
      }).join('');

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Content, Enquiries, FAQs &amp; Homepage Banners</h2>' +
        '<h3 class="abolii-co-title">Contact Us Customer Enquiries (' + state.enquiries.length + ')</h3>' +
        enqRows +
        '<h3 class="abolii-co-title" style="margin-top:26px;">Homepage Banners, Announcements &amp; Support Info</h3>' +
        '<form id="abolii-adm-blocks-form" class="abolii-admin-card">' +
          blockFields +
          '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:24px; margin-top:8px;">Publish Storefront Content Updates</button>' +
        '</form>' +
        '<h3 class="abolii-co-title" style="margin-top:26px;">Add New FAQ</h3>' +
        '<form id="abolii-adm-faq-add" class="abolii-admin-card">' +
          '<div class="abolii-co-grid-2">' +
            '<label class="abolii-co-label">FAQ Category<select class="abolii-input" name="category">' + FAQ_CATS.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('') + '</select></label>' +
            '<label class="abolii-co-label">Sort Order<input class="abolii-input" type="number" name="sortOrder" value="20"></label>' +
          '</div>' +
          '<label class="abolii-co-label">Question<input class="abolii-input" type="text" name="question" required placeholder="Enter customer question"></label>' +
          '<label class="abolii-co-label">Answer<textarea class="abolii-input" name="answer" rows="2" style="min-height:64px;" required placeholder="Enter verified ABOLII answer"></textarea></label>' +
          '<button type="submit" class="abolii-btn-primary" style="width:auto; padding-inline:24px; margin-top:6px;">Add FAQ Item</button>' +
        '</form>' +
        '<h3 class="abolii-co-title" style="margin-top:20px;">Manage Existing FAQs (' + state.faqs.length + ')</h3>' +
        faqRows
      );
    }

    function renderReports() {
      var rp = state.reports || {};
      var ov = state.overview || {};
      var topRows = (rp.topProducts || []).map(function (t) {
        return '<tr><td><strong>' + esc(t.title) + '</strong></td><td>' + Number(t.units) + '</td><td><strong>' + inr(t.revenue) + '</strong></td></tr>';
      }).join('') || '<tr><td colspan="3">No completed sales recorded yet.</td></tr>';

      var payRows = Object.keys(ov.paymentBreakdown || {}).map(function (m) {
        return '<tr><td>' + esc(m) + '</td><td><strong>' + inr(ov.paymentBreakdown[m]) + '</strong></td></tr>';
      }).join('') || '<tr><td colspan="2">No transactions yet.</td></tr>';

      var invRows = (rp.inventoryHealth || []).map(function (p) {
        return '<tr><td>' + esc(p.name) + '</td><td>' + Number(p.stock) + '</td><td>' + inr(Number(p.stock) * Number(p.priceNum)) + '</td></tr>';
      }).join('');

      return (
        '<h2 class="h4" style="text-transform:uppercase; margin:0 0 18px;">Sales &amp; Inventory Reports</h2>' +
        '<div class="abolii-kpi-grid">' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Gross Active Sales</p><p class="abolii-kpi-val">' + inr(rp.grossSales || 0) + '</p></div>' +
          '<div class="abolii-kpi-card"><p class="abolii-kpi-label">Orders Recorded</p><p class="abolii-kpi-val">' + Number(rp.totalOrders || 0) + '</p></div>' +
        '</div>' +
        '<div class="abolii-addr-grid">' +
          '<div class="abolii-admin-table-wrap"><div style="padding:12px 14px; font-size:11px; font-weight:700; text-transform:uppercase; color:#6B1D2F;">Top Selling Sarees</div><table class="abolii-admin-table"><thead><tr><th>Saree</th><th>Units</th><th>Revenue</th></tr></thead><tbody>' + topRows + '</tbody></table></div>' +
          '<div class="abolii-admin-table-wrap"><div style="padding:12px 14px; font-size:11px; font-weight:700; text-transform:uppercase; color:#6B1D2F;">Payment Method Mix</div><table class="abolii-admin-table"><thead><tr><th>Method</th><th>Volume</th></tr></thead><tbody>' + payRows + '</tbody></table></div>' +
        '</div>' +
        '<div class="abolii-admin-table-wrap" style="margin-top:20px;"><div style="padding:12px 14px; font-size:11px; font-weight:700; text-transform:uppercase; color:#6B1D2F;">Inventory Valuation Snapshot</div><table class="abolii-admin-table"><thead><tr><th>Saree</th><th>Stock</th><th>Stock Value</th></tr></thead><tbody>' + invRows + '</tbody></table></div>'
      );
    }

    function renderActiveModule() {
      var m = state.activeModule;
      if (m === 'overview') return renderOverview();
      if (m === 'products') return renderProducts();
      if (m === 'inventory') return renderInventory();
      if (m === 'categories') return renderCategories();
      if (m === 'orders') return renderOrders();
      if (m === 'customers') return renderCustomers();
      if (m === 'payments') return renderPayments();
      if (m === 'coupons') return renderCoupons();
      if (m === 'shipping') return renderShipping();
      if (m === 'reviews') return renderReviews();
      if (m === 'content') return renderContent();
      if (m === 'reports') return renderReports();
      return '';
    }

    function render() {
      if (state.loading) {
        rootEl.innerHTML = '<div class="abolii-form-box" style="text-align:center;"><p style="margin:0; font-size:13px; color:#5A4F52;">Verifying ABOLII Admin Session...</p></div>';
        return;
      }

      if (!state.admin) {
        rootEl.innerHTML =
          '<div class="abolii-form-box">' +
            '<p style="font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#6B1D2F; text-align:center; margin:0 0 8px;">ABOLII Atelier Operations</p>' +
            '<h1 class="h3" style="text-align:center; text-transform:uppercase; margin:0 0 8px;">Admin Console</h1>' +
            '<p style="font-size:13px; color:#5A4F52; text-align:center; margin:0 0 20px;">Restricted to authorised ABOLII administrators.</p>' +
            (state.alertMsg ? '<div class="abolii-form-alert' + (state.alertType === 'success' ? ' is-success' : '') + '">' + esc(state.alertMsg) + '</div>' : '') +
            '<form id="abolii-admin-login-form">' +
              '<label class="abolii-co-label">Admin Email<input class="abolii-input" type="email" name="email" required placeholder="admin@aboliisarees.com"></label>' +
              '<label class="abolii-co-label">Password<input class="abolii-input" type="password" name="password" required placeholder="••••••••"></label>' +
              '<button type="submit" class="abolii-btn-primary" style="margin-top:8px;">Sign In to Admin Dashboard</button>' +
            '</form>' +
          '</div>';
        return;
      }

      var navHtml = MODULES.map(function (mod) {
        return '<button type="button" class="abolii-admin-nav-btn' + (state.activeModule === mod.key ? ' is-active' : '') + '" data-adm-mod="' + esc(mod.key) + '">' + esc(mod.label) + '</button>';
      }).join('');

      rootEl.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:20px;">' +
          '<div>' +
            '<p style="font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#6B1D2F; margin:0 0 4px;">Role: Administrator &middot; ' + esc(state.admin.email) + '</p>' +
            '<h1 class="h3" style="margin:0; text-transform:uppercase;">ABOLII Admin Dashboard</h1>' +
          '</div>' +
          '<div style="display:flex; gap:12px; align-items:center;">' +
            '<a href="../index.html" class="abolii-btn-outline" style="width:auto; margin-top:0; padding-inline:16px;">View Storefront</a>' +
            '<button type="button" id="abolii-adm-logout" class="abolii-link-btn" style="color:#6B1D2F;">Sign Out</button>' +
          '</div>' +
        '</div>' +
        (state.alertMsg ? '<div class="abolii-form-alert' + (state.alertType === 'success' ? ' is-success' : '') + '" role="status">' + esc(state.alertMsg) + '</div>' : '') +
        '<div class="abolii-admin-shell">' +
          '<aside class="abolii-admin-nav" aria-label="Admin Modules">' + navHtml + '</aside>' +
          '<section class="abolii-admin-panel">' + renderActiveModule() + '</section>' +
        '</div>';
    }

    rootEl.addEventListener('change', async function (e) {
      var t = e.target;
      if (t.id === 'abolii-adm-order-filter') {
        state.orderStatusFilter = t.value;
        render();
        return;
      }
      if (t.id === 'abolii-adm-img-file' && t.files && t.files[0]) {
        var file = t.files[0];
        var reader = new FileReader();
        reader.onload = async function () {
          try {
            var up = await api('/api/admin/upload-image', {
              method: 'POST',
              body: JSON.stringify({ filename: file.name, dataUrl: reader.result })
            });
            state.uploadedImageUrl = up.imageUrl;
            var urlInput = document.getElementById('abolii-adm-prod-imgurl');
            if (urlInput) urlInput.value = up.imageUrl;
            notify('Uploaded image saved to ' + up.imageUrl, 'success');
            render();
          } catch (err) {
            notify(err.message, 'error');
            render();
          }
        };
        reader.readAsDataURL(file);
      }
    });

    rootEl.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'abolii-adm-prod-search') {
        state.prodSearch = e.target.value;
        var pos = e.target.selectionStart;
        render();
        var el = document.getElementById('abolii-adm-prod-search');
        if (el) { el.focus(); if (pos != null) el.setSelectionRange(pos, pos); }
      }
    });

    rootEl.addEventListener('click', async function (e) {
      var modBtn = e.target.closest('[data-adm-mod]');
      if (modBtn) {
        state.activeModule = modBtn.getAttribute('data-adm-mod');
        notify('', 'success');
        await loadModuleData(state.activeModule);
        return;
      }
      if (e.target.closest('#abolii-adm-logout')) {
        await api('/api/admin/logout', { method: 'POST', body: '{}' }).catch(function () {});
        state.admin = null;
        notify('Signed out of Admin Console.', 'success');
        render();
        return;
      }
      var editProd = e.target.closest('[data-adm-edit-prod]');
      if (editProd) {
        state.editingProductId = editProd.getAttribute('data-adm-edit-prod');
        state.uploadedImageUrl = '';
        render();
        return;
      }
      if (e.target.closest('#abolii-adm-cancel-edit-prod')) {
        state.editingProductId = '';
        state.uploadedImageUrl = '';
        render();
        return;
      }
      var togProd = e.target.closest('[data-adm-toggle-prod]');
      if (togProd) {
        var pid = togProd.getAttribute('data-adm-toggle-prod');
        var nextActive = togProd.getAttribute('data-next-active') === '1';
        try {
          await api('/api/admin/products/' + encodeURIComponent(pid), {
            method: 'PUT',
            body: JSON.stringify({ isActive: nextActive })
          });
          notify('Product ' + (nextActive ? 'activated' : 'deactivated') + '.', 'success');
          await loadModuleData('products');
        } catch (err) {
          notify(err.message, 'error');
          render();
        }
        return;
      }
      var invSave = e.target.closest('[data-inv-save]');
      if (invSave) {
        var invPid = invSave.getAttribute('data-inv-save');
        var inp = rootEl.querySelector('[data-inv-qty="' + invPid + '"]');
        var qty = inp ? Number(inp.value) : 0;
        try {
          await api('/api/admin/products/' + encodeURIComponent(invPid), {
            method: 'PUT',
            body: JSON.stringify({ stock: qty })
          });
          notify('Stock updated for ' + invPid + ' (' + qty + ' units).', 'success');
          await loadModuleData('inventory');
        } catch (err) {
          notify(err.message, 'error');
          render();
        }
        return;
      }
      var catTog = e.target.closest('[data-cat-toggle]');
      if (catTog) {
        var slug = catTog.getAttribute('data-cat-toggle');
        var nxt = catTog.getAttribute('data-next') === '1';
        try {
          await api('/api/admin/categories/' + encodeURIComponent(slug), { method: 'PUT', body: JSON.stringify({ isActive: nxt }) });
          notify('Category updated.', 'success');
          await loadModuleData('categories');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }
      var payBtn = e.target.closest('[data-pay-status]');
      if (payBtn) {
        var pOrd = payBtn.getAttribute('data-pay-status');
        var pNext = payBtn.getAttribute('data-next');
        try {
          await api('/api/admin/orders/' + encodeURIComponent(pOrd), { method: 'PUT', body: JSON.stringify({ paymentStatus: pNext }) });
          notify('Payment status updated to ' + pNext + ' for ' + pOrd + '.', 'success');
          await loadModuleData('payments');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }
      var cpnTog = e.target.closest('[data-cpn-toggle]');
      if (cpnTog) {
        var cc = cpnTog.getAttribute('data-cpn-toggle');
        try {
          await api('/api/admin/coupons/' + encodeURIComponent(cc), { method: 'PUT', body: JSON.stringify({ isActive: cpnTog.getAttribute('data-next') === '1' }) });
          notify('Coupon ' + cc + ' updated.', 'success');
          await loadModuleData('coupons');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }
      var cpnDel = e.target.closest('[data-cpn-del]');
      if (cpnDel) {
        var cd = cpnDel.getAttribute('data-cpn-del');
        try {
          await api('/api/admin/coupons/' + encodeURIComponent(cd), { method: 'DELETE' });
          notify('Coupon ' + cd + ' deleted.', 'success');
          await loadModuleData('coupons');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }
      var revStat = e.target.closest('[data-rev-status]');
      if (revStat) {
        try {
          await api('/api/admin/reviews/' + revStat.getAttribute('data-rev-status'), { method: 'PUT', body: JSON.stringify({ status: revStat.getAttribute('data-next') }) });
          notify('Review moderation status updated.', 'success');
          await loadModuleData('reviews');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }
      var revDel = e.target.closest('[data-rev-del]');
      if (revDel) {
        try {
          await api('/api/admin/reviews/' + revDel.getAttribute('data-rev-del'), { method: 'DELETE' });
          notify('Review deleted.', 'success');
          await loadModuleData('reviews');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }
      var faqDel = e.target.closest('[data-faq-del]');
      if (faqDel) {
        try {
          await api('/api/admin/faqs/' + faqDel.getAttribute('data-faq-del'), { method: 'DELETE' });
          notify('FAQ deleted.', 'success');
          await loadModuleData('content');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }
      var srBtn = e.target.closest('[data-sr-action]');
      if (srBtn) {
        var srOrder = srBtn.getAttribute('data-sr-order');
        var srAct = srBtn.getAttribute('data-sr-action');
        try {
          if (srAct === 'track') {
            var tr = await api('/api/admin/orders/' + encodeURIComponent(srOrder) + '/shiprocket/track');
            notify('Tracking fetched: ' + JSON.stringify(tr.tracking || tr).slice(0, 140), 'info');
          } else {
            var srRes = await api('/api/admin/orders/' + encodeURIComponent(srOrder) + '/shiprocket/' + encodeURIComponent(srAct), {
              method: 'POST',
              body: JSON.stringify({})
            });
            notify('Shiprocket ' + srAct + ' updated (' + srOrder + ')' + (srRes.awbCode ? ' · AWB ' + srRes.awbCode : ''), 'success');
          }
          await loadModuleData('shipping');
        } catch (err) { notify(err.message || 'Shiprocket action failed', 'error'); render(); }
      }
    });

    rootEl.addEventListener('submit', async function (e) {
      e.preventDefault();
      var form = e.target;

      if (form.id === 'abolii-admin-login-form') {
        var fd = new FormData(form);
        try {
          var res = await api('/api/admin/login', {
            method: 'POST',
            body: JSON.stringify({ email: fd.get('email'), password: fd.get('password') })
          });
          state.admin = res.admin;
          notify('Signed in as ABOLII Administrator.', 'success');
          await loadModuleData('overview');
        } catch (err) {
          notify(err.message, 'error');
          render();
        }
        return;
      }

      if (form.id === 'abolii-adm-prod-form') {
        var pfd = new FormData(form);
        var editId = String(pfd.get('editId') || '').trim();
        var imgUrl = String(pfd.get('imageUrl') || 'images/abolii-col-banarasi.jpg').trim();
        var body = {
          name: pfd.get('name'),
          category: pfd.get('category'),
          categories: [pfd.get('category')],
          priceNum: Number(pfd.get('priceNum')),
          compareAtNum: Number(pfd.get('compareAtNum') || 0),
          stock: Number(pfd.get('stock')),
          colour: pfd.get('colour'),
          fabric: pfd.get('fabric'),
          weave: pfd.get('weave'),
          description: pfd.get('description'),
          images: [imgUrl]
        };
        try {
          if (editId) {
            await api('/api/admin/products/' + encodeURIComponent(editId), { method: 'PUT', body: JSON.stringify(body) });
            notify('Updated product ' + editId + '.', 'success');
          } else {
            await api('/api/admin/products', { method: 'POST', body: JSON.stringify(body) });
            notify('Created new saree product cleanly.', 'success');
          }
          state.editingProductId = '';
          state.uploadedImageUrl = '';
          await loadModuleData('products');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }

      if (form.id === 'abolii-adm-cat-form') {
        var cfd = new FormData(form);
        try {
          await api('/api/admin/categories', {
            method: 'POST',
            body: JSON.stringify({ title: cfd.get('title'), slug: cfd.get('slug'), kind: cfd.get('kind'), eyebrow: cfd.get('eyebrow'), description: cfd.get('description') })
          });
          notify('Category saved.', 'success');
          await loadModuleData('categories');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }

      var ordNo = form.getAttribute('data-adm-order-form');
      if (ordNo) {
        var ofd = new FormData(form);
        try {
          await api('/api/admin/orders/' + encodeURIComponent(ordNo), {
            method: 'PUT',
            body: JSON.stringify({
              orderStatus: ofd.get('orderStatus'),
              paymentStatus: ofd.get('paymentStatus'),
              courierPartner: ofd.get('courierPartner'),
              trackingCode: ofd.get('trackingCode'),
              trackingUrl: ofd.get('trackingUrl'),
              shipmentNotes: ofd.get('shipmentNotes')
            })
          });
          notify('Order ' + ordNo + ' updated and synced to Order Tracking.', 'success');
          await loadModuleData('orders');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }

      if (form.id === 'abolii-adm-coupon-form') {
        var cpfd = new FormData(form);
        try {
          await api('/api/admin/coupons', {
            method: 'POST',
            body: JSON.stringify({
              code: cpfd.get('code'),
              label: cpfd.get('label'),
              discountType: cpfd.get('discountType'),
              value: Number(cpfd.get('value')),
              maxDiscount: Number(cpfd.get('maxDiscount')),
              minSubtotal: Number(cpfd.get('minSubtotal') || 0)
            })
          });
          notify('Coupon saved.', 'success');
          await loadModuleData('coupons');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }

      if (form.id === 'abolii-adm-ship-form') {
        var sfd = new FormData(form);
        try {
          await api('/api/admin/shipping', {
            method: 'PUT',
            body: JSON.stringify({
              free_shipping_threshold: Number(sfd.get('free_shipping_threshold')),
              standard_fee: Number(sfd.get('standard_fee')),
              express_fee: Number(sfd.get('express_fee')),
              cod_max_limit: Number(sfd.get('cod_max_limit')),
              default_courier: sfd.get('default_courier'),
              dispatch_sla: sfd.get('dispatch_sla'),
              delivery_window_india: sfd.get('delivery_window_india')
            })
          });
          notify('Shipping configuration saved.', 'success');
          await loadModuleData('shipping');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }

      var enqId = form.getAttribute('data-adm-enq-form');
      if (enqId) {
        var efd = new FormData(form);
        try {
          await api('/api/admin/enquiries/' + enqId, {
            method: 'PUT',
            body: JSON.stringify({ status: efd.get('status'), admin_notes: efd.get('admin_notes') })
          });
          notify('Enquiry status updated.', 'success');
          await loadModuleData('content');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }

      if (form.id === 'abolii-adm-blocks-form') {
        var bfd = new FormData(form);
        var blocksObj = {};
        bfd.forEach(function (v, k) { blocksObj[k] = v; });
        try {
          await api('/api/admin/content-blocks', { method: 'PUT', body: JSON.stringify({ blocks: blocksObj }) });
          notify('Storefront banners, announcements & Atelier support blocks published.', 'success');
          await loadModuleData('content');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }

      if (form.id === 'abolii-adm-faq-add') {
        var fafd = new FormData(form);
        try {
          await api('/api/admin/faqs', {
            method: 'POST',
            body: JSON.stringify({ category: fafd.get('category'), sortOrder: Number(fafd.get('sortOrder') || 20), question: fafd.get('question'), answer: fafd.get('answer') })
          });
          notify('New FAQ added cleanly.', 'success');
          await loadModuleData('content');
        } catch (err) { notify(err.message, 'error'); render(); }
        return;
      }

      var faqId = form.getAttribute('data-adm-faq-edit');
      if (faqId) {
        var fefd = new FormData(form);
        try {
          await api('/api/admin/faqs/' + faqId, {
            method: 'PUT',
            body: JSON.stringify({ category: fefd.get('category'), sortOrder: Number(fefd.get('sortOrder') || 1), question: fefd.get('question'), answer: fefd.get('answer') })
          });
          notify('FAQ updated on storefront.', 'success');
          await loadModuleData('content');
        } catch (err) { notify(err.message, 'error'); render(); }
      }
    });

    checkAdminSession();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdminDashboard);
  } else {
    initAdminDashboard();
  }
})();
