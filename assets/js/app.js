/* ==========================================================================
   Mistyvori Retail — Main Application Controller (All 8 Main Menus)
   Input-First UX · Plain Indonesian Language · Zero External CDN
   ========================================================================== */

window.MistyvoriApp = (function () {
  const STORAGE_KEY = 'mistyvori_retail_v3_clean_state';
  const ROLE_KEY = 'mistyvori_active_role_v1';
  const COLLAPSE_KEY = 'mistyvori_sidebar_collapsed_v1';

  let state = loadState();
  let ui = {
    activeMenu: 'orders',
    activeRole: loadRole(),
    sidebarCollapsed: loadCollapsed(),
    subTab: 'process',
    searchQuery: '',
    selectedOrderIds: [],
    selectedBarcodePoId: null,
    selectedInboundPoId: null,
    inboundTableSearch: '',
    inboundStatusFilter: 'ALL',
    inboundVendorFilter: 'ALL',
    inboundDateSort: 'desc',
    inboundDefectFilter: 'ALL',
    whDateSort: 'desc',
    returDateSort: 'desc',
    selectedBinId: 'A-01-02',
    skuCategoryFilter: 'ALL',
    skuCollectionFilter: 'ALL',
    posLocation: 'Toko Bandung',
    posPayment: 'QRIS',
    posCart: [],
    openPanels: {},
    pickFeedback: null,
    packFeedback: null
  };

  function loadCollapsed() {
    try { return localStorage.getItem(COLLAPSE_KEY) === '1'; } catch (e) { return false; }
  }

  function saveCollapsed(val) {
    try { localStorage.setItem(COLLAPSE_KEY, val ? '1' : '0'); } catch (e) { /* ignore */ }
  }

  function toggleSidebarCollapse() {
    // On mobile / tablet drawer mode, close the slide-over drawer
    if (typeof window !== 'undefined' && window.innerWidth && window.innerWidth <= 1024) {
      toggleMobileSidebar(false);
      return;
    }
    ui.sidebarCollapsed = !ui.sidebarCollapsed;
    saveCollapsed(ui.sidebarCollapsed);
    const frame = document.getElementById('app-frame');
    const btn = document.getElementById('sidebar-collapse-btn');
    if (frame) frame.classList.toggle('is-sidebar-collapsed', ui.sidebarCollapsed);
    if (btn) {
      const tip = ui.sidebarCollapsed ? 'Perluas Menu' : 'Perkecil Menu';
      btn.title = tip;
      btn.setAttribute('aria-label', tip);
      btn.innerHTML = ico(ui.sidebarCollapsed ? 'chevrons-right' : 'chevrons-left', 14);
    }
  }

  function loadRole() {
    try { return localStorage.getItem(ROLE_KEY) || 'all'; } catch (e) { return 'all'; }
  }

  function saveRole(roleId) {
    try { localStorage.setItem(ROLE_KEY, roleId); } catch (e) { /* ignore */ }
  }

  function toggleRoleMenu(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    const menu = document.getElementById('role-menu');
    if (menu) menu.classList.toggle('is-open');
  }

  function closeRoleMenu() {
    const menu = document.getElementById('role-menu');
    if (menu) menu.classList.remove('is-open');
  }

  function setRole(roleId) {
    ui.activeRole = roleId;
    saveRole(roleId);
    closeRoleMenu();
    const roleObj = window.MistyvoriShell ? window.MistyvoriShell.getRoleObj(roleId) : null;
    if (roleObj && !roleObj.menus.includes(ui.activeMenu)) {
      const target = roleObj.home || roleObj.menus[0];
      if (target && window.MistyvoriShell.PAGE_FILES[target] && typeof window.location !== 'undefined' && window.location && window.location.protocol !== 'about:') {
        window.location.href = window.MistyvoriShell.PAGE_FILES[target];
        return;
      }
      ui.activeMenu = target;
      ui.subTab = MENU_META[target].defaultSub;
    }
    if (window.MistyvoriShell) {
      window.MistyvoriShell.renderShell(ui.activeMenu, ui.activeRole, ui.sidebarCollapsed);
      bindShellEvents();
    }
    updateNavigationUI();
    renderWorkspace();
    showToast(`Peran aktif: ${roleObj ? roleObj.label : roleId}`, 'info');
  }

  function ico(name, size = 15, extra = '') {
    return window.MistyvoriIcons ? window.MistyvoriIcons.icon(name, size, extra) : '';
  }
  function fmt(n) { return new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0)); }
  function fmtRp(n) { return 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0)); }
  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
  }

  const helpers = { ico, fmt, fmtRp, esc };

  function loadState() {
    const defaults = window.MistyvoriData.getInitialState();
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw);
        if (saved && typeof saved === 'object') {
          const merged = { ...defaults, ...saved };
          merged.meta = { ...defaults.meta, ...(saved.meta || {}) };
          // Ensure newly added arrays/objects always exist when upgrading from older localStorage
          Object.keys(defaults).forEach(k => {
            if (Array.isArray(defaults[k]) && !Array.isArray(merged[k])) merged[k] = defaults[k];
            else if (defaults[k] && typeof defaults[k] === 'object' && !Array.isArray(defaults[k]) && (!merged[k] || typeof merged[k] !== 'object')) {
              merged[k] = defaults[k];
            }
          });
          // Backfill newly added default image URLs onto older saved skuList items
          if (Array.isArray(merged.skuList) && Array.isArray(defaults.skuList)) {
            const imgMap = {};
            defaults.skuList.forEach(d => { if (d.image) imgMap[d.sku] = d.image; });
            merged.skuList = merged.skuList.map(item => (item.image && item.image.endsWith('.jpg') || (item.image && item.image.startsWith('data:'))) ? item : { ...item, image: imgMap[item.sku] || 'assets/img/products/aziza-tunik-cream.jpg' });
          }
          // Normalize legacy PO-MV-2026-XXX IDs + backfill Vendor / Defect severity / History
          if (Array.isArray(merged.vendors)) {
            const addrMap = {
              'VND-01': { address: 'Jl. Cisirung No. 48, Dayeuhkolot, Kab. Bandung', phone: '0812-2211-4401' },
              'VND-02': { address: 'Jl. Leuwigajah No. 112, Cimahi Selatan', phone: '0813-9400-8821' },
              'VND-03': { address: 'Jl. Soekarno Hatta No. 305, Bandung Kidul', phone: '0811-2244-7790' },
              'VND-04': { address: 'Jl. Raya Laswi No. 19, Majalaya, Kab. Bandung', phone: '0857-2009-3318' },
              'VND-05': { address: 'Jl. Ahmad Yani No. 74, Garut Kota', phone: '0821-1880-5502' }
            };
            merged.vendors = merged.vendors.map(v => ({
              ...v,
              address: v.address || (addrMap[v.id] && addrMap[v.id].address) || 'Bandung, Jawa Barat',
              phone: v.phone || (addrMap[v.id] && addrMap[v.id].phone) || '0812-0000-0000',
              blacklisted: !!v.blacklisted,
              blacklistReason: v.blacklistReason || ''
            }));
          }
          if (!Array.isArray(merged.inboundHistory)) merged.inboundHistory = [];
          if (Array.isArray(merged.inboundOrders)) {
            const legacyMap = {
              'PO-MV-2026-038': 'PO2026001',
              'PO-MV-2026-039': 'PO2026002',
              'PO-MV-2026-040': 'PO2026003',
              'PO-MV-2026-041': 'PO2026004',
              'PO-MV-2026-043': 'PO2026005'
            };
            const isoMap = { 'PO2026001': '2026-12-26', 'PO2026002': '2026-12-27', 'PO2026003': '2026-12-28', 'PO2026004': '2026-12-30', 'PO2026005': '2026-12-30' };
            merged.inboundOrders = merged.inboundOrders.map(po => {
              const id = legacyMap[po.id] || String(po.id).replace(/^PO-MV-(\d{4})-0*(\d+)$/, (_, y, n) => `PO${y}${String(n).padStart(3, '0')}`);
              const defects = Array.isArray(po.defects) ? po.defects.map(d => ({
                ...d,
                severity: d.severity || ((/jahitan|ukuran|belang|gosong/i.test(d.category || '')) ? 'Mayor' : 'Minor'),
                disposition: d.severity === 'Mayor' ? 'Retur & Tukar (Konveksi)' : (d.severity === 'Minor' ? 'Gudang Masuk (Minor)' : d.disposition)
              })) : [];
              const isoDate = po.isoDate || isoMap[id] || '2026-12-31';
              if (po.status === 'Menunggu Barang Datang' && po.receivedQty === 0) {
                return { ...po, id, isoDate, defects, receivedQty: po.poQty, qcPassedQty: po.poQty, sellableQty: po.poQty, qcRejectedQty: 0, shortageQty: 0 };
              }
              return { ...po, id, isoDate, defects };
            });
          }
          return merged;
        }
      }
    } catch (e) { /* ignore corrupt storage */ }
    return defaults;
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function showToast(message, type = 'success') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const dot = type === 'error' ? 'background:#fff' : type === 'info' ? 'background:#F45D2F' : 'background:#22C55E';
    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;
    toast.innerHTML = `<span style="width:8px;height:8px;border-radius:9999px;${dot};flex-shrink:0"></span><span>${esc(message)}</span>`;
    root.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  function toggleMobileSidebar(open) {
    document.getElementById('app-sidebar')?.classList.toggle('is-open', !!open);
    document.getElementById('mobile-sidebar-overlay')?.classList.toggle('is-open', !!open);
  }

  function openModal(html, small = false) {
    const root = document.getElementById('modal-root');
    const card = document.getElementById('modal-card');
    if (!root || !card) return;
    card.className = small ? 'modal-card is-sm' : 'modal-card';
    card.innerHTML = html;
    root.classList.add('is-open');
  }

  function closeModal() {
    document.getElementById('modal-root')?.classList.remove('is-open');
  }

  // =========================================================================
  // MENU METADATA (PLAIN INDONESIAN — NO CRYPTIC ABBREVIATIONS)
  // =========================================================================
  const MENU_META = {
    dashboard: {
      defaultSub: 'overview',
      title: 'Dashboard',
      subtitle: ''
    },
    orders: {
      defaultSub: 'process',
      title: 'Pesanan',
      subtitle: ''
    },
    products: {
      defaultSub: 'sku',
      title: 'Produk & Stok',
      subtitle: ''
    },
    pos: {
      defaultSub: 'pos',
      title: 'Kasir (POS)',
      subtitle: ''
    },
    inbound: {
      defaultSub: 'create_po',
      title: 'Inbound',
      subtitle: ''
    },
    multiwh: {
      defaultSub: 'transfer',
      title: 'Gudang & Event',
      subtitle: ''
    },
    locations: {
      defaultSub: 'putaway',
      title: 'Lokasi Rak',
      subtitle: ''
    },
    fulfillment: {
      defaultSub: 'picking',
      title: 'Kemas & Kirim',
      subtitle: ''
    },
    exchange: {
      defaultSub: 'submit',
      title: 'Retur & Tukar',
      subtitle: ''
    },
    intelligence: {
      defaultSub: 'capital',
      title: 'Analisis Stok',
      subtitle: ''
    },
    finance: {
      defaultSub: 'placeholder',
      title: 'Keuangan',
      subtitle: ''
    }
  };

  function switchMenu(menu, subTab) {
    const targetMenu = MENU_META[menu] ? menu : 'orders';
    const targetSub = subTab || MENU_META[targetMenu].defaultSub;
    const files = window.MistyvoriShell ? window.MistyvoriShell.PAGE_FILES : null;

    // If navigating to a different dedicated HTML page in a real browser, jump to its own URL!
    if (files && targetMenu !== ui.activeMenu && typeof window.location !== 'undefined' && window.location && window.location.protocol !== 'about:') {
      const targetUrl = files[targetMenu] + (subTab ? `?tab=${encodeURIComponent(subTab)}` : '');
      window.location.href = targetUrl;
      return;
    }

    ui.activeMenu = targetMenu;
    ui.subTab = targetSub;
    ui.pickFeedback = null;
    ui.packFeedback = null;
    toggleMobileSidebar(false);
    updateNavigationUI();
    renderWorkspace();
  }

  function switchSubTab(subTab) {
    ui.subTab = subTab;
    ui.pickFeedback = null;
    ui.packFeedback = null;
    try {
      if (window.history && window.history.replaceState && window.location && window.location.protocol !== 'file:') {
        const url = new URL(window.location.href);
        url.searchParams.set('tab', subTab);
        window.history.replaceState({}, '', url.toString());
      }
    } catch (e) { /* ignore */ }
    renderWorkspace();
  }

  function updateNavigationUI() {
    const meta = MENU_META[ui.activeMenu];
    const eyebrowEl = document.getElementById('module-eyebrow');
    const titleEl = document.getElementById('page-title');
    const subEl = document.getElementById('page-subtitle');
    if (eyebrowEl) eyebrowEl.textContent = meta.eyebrow || '';
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) {
      subEl.textContent = meta.subtitle || '';
      subEl.style.display = meta.subtitle ? '' : 'none';
    }

    document.querySelectorAll('[data-nav]').forEach(el => el.classList.toggle('is-active', el.dataset.nav === ui.activeMenu));
    document.querySelectorAll('[data-mobile-nav]').forEach(el => el.classList.toggle('is-active', el.dataset.mobileNav === ui.activeMenu));

    const bOrders = document.getElementById('badge-orders');
    const bVar = document.getElementById('badge-variance');
    const bFul = document.getElementById('badge-fulfill');
    const bExg = document.getElementById('badge-exchange');

    if (bOrders) bOrders.textContent = state.orders.filter(o => o.status === 'Pesanan Baru').length;
    if (bFul) bFul.textContent = state.fulfillmentTasks.filter(t => t.stage !== 'shipped').length;
    if (bExg) bExg.textContent = state.exchanges.filter(e => e.stage !== 'Selesai & Tercatat Pembukuan').length;
    if (bVar) {
      const ev = state.activeEvent;
      const diff = (ev.sentQty - ev.soldQty - ev.damagedQty) - ev.actualReturnQty;
      bVar.textContent = diff > 0 ? `-${diff}` : '0';
      bVar.className = diff > 0 ? 'nav-counter is-danger num' : 'nav-counter is-success num';
    }
  }

  function renderWorkspace() {
    const root = document.getElementById('workspace-root');
    if (!root) return;
    const appCtx = { helpers };
    switch (ui.activeMenu) {
      case 'dashboard': root.innerHTML = window.MistyvoriViewsMain.renderDashboard(state, ui, appCtx); break;
      case 'orders': root.innerHTML = window.MistyvoriViewsMain.renderOrders(state, ui, appCtx); break;
      case 'products': root.innerHTML = window.MistyvoriViewsProdukKasir.renderProducts(state, ui, appCtx); break;
      case 'pos': root.innerHTML = window.MistyvoriViewsProdukKasir.renderPos(state, ui, appCtx); break;
      case 'inbound': root.innerHTML = window.MistyvoriViewsABC.renderInbound(state, ui, appCtx); break;
      case 'multiwh': root.innerHTML = window.MistyvoriViewsABC.renderMultiWarehouse(state, ui, appCtx); break;
      case 'locations': root.innerHTML = window.MistyvoriViewsABC.renderLocations(state, ui, appCtx); break;
      case 'fulfillment': root.innerHTML = window.MistyvoriViewsDEF.renderFulfillment(state, ui, appCtx); break;
      case 'exchange': root.innerHTML = window.MistyvoriViewsDEF.renderExchange(state, ui, appCtx); break;
      case 'intelligence': root.innerHTML = window.MistyvoriViewsDEF.renderIntelligence(state, ui, appCtx); break;
      case 'finance':
        root.innerHTML = `
          <div class="bento-card" style="padding:56px 24px;text-align:center">
            <div style="width:52px;height:52px;border-radius:16px;background:#F6F6F7;color:#18181B;display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px">
              ${ico('landmark', 24)}
            </div>
            <div style="margin-bottom:8px"><span class="badge badge-neutral">Menyusul</span></div>
            <h2 class="card-title" style="font-size:18px">Keuangan &amp; Akuntansi</h2>
            <p class="card-desc" style="max-width:420px;margin:6px auto 0">Isi modul keuangan &amp; akuntansi sedang dikerjakan terpisah dan akan diintegrasikan ke halaman ini.</p>
          </div>
        `;
        break;
    }
    enhanceCollapsiblePanels(root);
  }

  function enhanceCollapsiblePanels(root) {
    if (!root || !root.querySelectorAll) return;
    const panels = root.querySelectorAll('.input-panel');
    panels.forEach((panel, idx) => {
      const form = panel.querySelector('form');
      const head = panel.querySelector('.input-panel-head');
      if (!form || !head) return; // Leave non-form panels (e.g. live packing card) untouched
      const key = `${ui.activeMenu}:${ui.subTab}:${idx}`;
      const isOpen = !!ui.openPanels[key];
      panel.classList.toggle('is-collapsed', !isOpen);

      const oldBtn = head.querySelector('.panel-toggle-btn');
      if (oldBtn) oldBtn.remove();

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isOpen ? 'btn btn-sm btn-outline panel-toggle-btn' : 'btn btn-sm btn-obsidian panel-toggle-btn';
      btn.innerHTML = isOpen ? `${ico('x', 13)} Tutup` : `${ico('plus', 13)} Input`;
      btn.addEventListener('click', () => {
        ui.openPanels[key] = !ui.openPanels[key];
        const nowOpen = !!ui.openPanels[key];
        panel.classList.toggle('is-collapsed', !nowOpen);
        btn.className = nowOpen ? 'btn btn-sm btn-outline panel-toggle-btn' : 'btn btn-sm btn-obsidian panel-toggle-btn';
        btn.innerHTML = nowOpen ? `${ico('x', 13)} Tutup` : `${ico('plus', 13)} Input`;
      });

      const existingRight = head.querySelector('.btn, .badge, .flex-row');
      if (existingRight && existingRight !== head.firstElementChild) {
        const wrap = document.createElement('div');
        wrap.className = 'panel-head-actions';
        const siblings = [];
        for (let i = 1; i < head.children.length; i++) siblings.push(head.children[i]);
        siblings.forEach(el => wrap.appendChild(el));
        wrap.appendChild(btn);
        head.appendChild(wrap);
      } else {
        head.appendChild(btn);
      }
    });
  }

  // =========================================================================
  // HANDLERS: MENU 1 (PESANAN PENJUALAN — 8 FITUR OMNICHANNEL)
  // =========================================================================
  function syncMarketplaceOrders() {
    const tpl = state.syncQueueTemplates[state.orders.length % state.syncQueueTemplates.length];
    const nextNo = String(state.orders.length + 1).padStart(3, '0');
    const newId = `MV-2612-${nextNo}`;
    state.orders.unshift({
      id: newId, channel: tpl.channel, customer: tpl.customer, phone: tpl.phone,
      sku: tpl.sku, product: tpl.product, qty: tpl.qty, total: tpl.total,
      status: 'Pesanan Baru', courier: tpl.courier, awb: '', slaHoursLeft: tpl.slaHoursLeft,
      orderTime: 'Baru saja (Sinkron Otomatis)', reserved: true, cancelReason: '', refundStatus: '-'
    });
    state.meta.lastSyncAt = 'Baru saja';
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`Sinkronisasi otomatis berhasil! Pesanan baru ${newId} (${tpl.channel}) masuk & stok direservasi.`);
  }

  function submitManualOrder(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const sku = fd.get('sku');
    const item = state.catalog.find(c => c.sku === sku) || state.catalog[0];
    const qty = Number(fd.get('qty')) || 1;
    const nextNo = String(state.orders.length + 1).padStart(3, '0');
    const newId = `MV-2612-${nextNo}`;
    state.orders.unshift({
      id: newId, channel: fd.get('channel'), customer: String(fd.get('customer')).trim(), phone: '-',
      sku: item.sku, product: `${item.name} (${item.color} · ${item.size})`, qty, total: item.sellPrice * qty,
      status: 'Pesanan Baru', courier: fd.get('courier'), awb: '', slaHoursLeft: 8.0,
      orderTime: 'Baru saja (Input Manual)', reserved: true, cancelReason: '', refundStatus: '-'
    });
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`Pesanan ${newId} berhasil disimpan & stok ${item.sku} (${qty} pcs) otomatis direservasi.`);
  }

  function toggleOrderSelect(orderId) {
    if (ui.selectedOrderIds.includes(orderId)) ui.selectedOrderIds = ui.selectedOrderIds.filter(id => id !== orderId);
    else ui.selectedOrderIds.push(orderId);
    renderWorkspace();
  }

  function toggleSelectAllOrders(checked) {
    ui.selectedOrderIds = checked ? state.orders.map(o => o.id) : [];
    renderWorkspace();
  }

  function selectAllNewOrders() {
    ui.selectedOrderIds = state.orders.filter(o => o.status === 'Pesanan Baru').map(o => o.id);
    renderWorkspace();
    showToast(`${ui.selectedOrderIds.length} pesanan baru dipilih.`, 'info');
  }

  function bulkProcessOrders() {
    if (ui.selectedOrderIds.length === 0) { showToast('Centang minimal 1 pesanan di tabel terlebih dahulu.', 'warning'); return; }
    let processed = 0;
    ui.selectedOrderIds.forEach(id => {
      const o = state.orders.find(x => x.id === id);
      if (o && o.status === 'Pesanan Baru') {
        o.status = 'Siap Diambil';
        if (!o.awb) o.awb = `RESI-${o.channel.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`;
        // Push to Warehouse Fulfillment queue (Menu D) if not already there
        if (!state.fulfillmentTasks.some(f => f.orderId === o.id)) {
          const cat = state.catalog.find(c => c.sku === o.sku) || state.catalog[0];
          const [z, r, b] = (cat.defaultBin || 'A-01-02').split('-');
          state.fulfillmentTasks.unshift({
            id: 'FLF-' + String(state.fulfillmentTasks.length + 1).padStart(3, '0'),
            orderId: o.id, channel: o.channel, customer: o.customer, sku: o.sku,
            product: cat.name, color: cat.color, size: cat.size, qty: o.qty,
            zone: z, rack: r, bin: b, locationCode: cat.defaultBin || 'A-01-02',
            courier: o.courier, awb: o.awb, stage: 'picking',
            pickerName: 'Rizky Pratama', packerName: 'Siti Aisyah', pickedAt: null, packedAt: null, shippedAt: null
          });
        }
        processed++;
      }
    });
    ui.selectedOrderIds = [];
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(processed > 0 ? `${processed} pesanan diproses massal & otomatis masuk antrean Ambil Barang di Gudang (Menu D)!` : 'Pesanan yang dicentang sudah diproses sebelumnya.');
  }

  function bulkPrintWaybills() {
    if (ui.selectedOrderIds.length === 0) { showToast('Centang pesanan yang ingin dicetak resinya.', 'warning'); return; }
    const list = state.orders.filter(o => ui.selectedOrderIds.includes(o.id) && o.status !== 'Dibatalkan');
    list.forEach(o => {
      if (!o.awb) o.awb = `RESI-${o.channel.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`;
    });
    saveState(); renderWorkspace();
    openModal(`
      <div class="modal-head">
        <div><h3 class="card-title">Cetak Resi Massal (${list.length} Paket)</h3><p class="card-desc">Siap cetak langsung ke printer thermal label</p></div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <div id="barcode-print-area" style="display:flex;flex-direction:column;gap:10px">
        ${list.map(o => `
          <div style="border:1.5px dashed #18181B;border-radius:14px;padding:12px 14px;background:#FAFAFB">
            <div class="flex-between"><strong>MISTYVORI · ${esc(o.courier)}</strong><span class="mono text-bold">${esc(o.awb)}</span></div>
            <div style="margin:6px 0;font-size:12.5px">Penerima: <strong>${esc(o.customer)}</strong> (${esc(o.channel)}) · ${esc(o.product)} × <strong>${o.qty}</strong></div>
            ${window.MistyvoriCharts.renderBarcodeSVG(o.awb)}
          </div>
        `).join('')}
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Tutup</button>
        <button type="button" class="btn btn-obsidian" onclick="window.print()">${ico('printer', 14)} Cetak Semua Resi</button>
      </div>
    `);
  }

  function markOrderDelivered(orderId) {
    const o = state.orders.find(x => x.id === orderId);
    if (!o) return;
    o.status = 'Selesai';
    o.deliveryStep = 'Diterima Pembeli · Terkonfirmasi hari ini';
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`Pesanan ${orderId} ditandai Selesai diterima pembeli.`);
  }

  function submitCancelOrder(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const o = state.orders.find(x => x.id === fd.get('orderId'));
    if (!o) return;
    o.status = 'Dibatalkan';
    o.reserved = false;
    o.slaHoursLeft = 0;
    o.cancelReason = String(fd.get('reason')).trim();
    o.refundStatus = fd.get('refundStatus');
    state.fulfillmentTasks = state.fulfillmentTasks.filter(t => t.orderId !== o.id);
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`Pesanan ${o.id} dibatalkan. Stok reservasi dilepas kembali & catatan refund tersimpan.`, 'warning');
  }

  // =========================================================================
  // HANDLERS: MENU A (BARANG MASUK & CEK KUALITAS / INBOUND)
  // =========================================================================
  function recalcInboundPreview() {
    const po = Number(document.getElementById('in-po')?.value) || 0;
    const rec = Number(document.getElementById('in-rec')?.value) || 0;
    const rej = Number(document.getElementById('in-rej')?.value) || 0;
    const pass = Math.max(0, rec - rej);
    const short = Math.max(0, po - rec);
    const rate = rec > 0 ? ((rej / rec) * 100).toFixed(1) : '0.0';
    const box = document.getElementById('inbound-calc-preview');
    if (box) {
      box.innerHTML = `
        <div class="sim-tile is-green text-bold num" style="padding:8px">Lolos Cek / Stok Siap Dijual: ${fmt(pass)} pcs</div>
        <div class="sim-tile is-amber text-bold num" style="padding:8px">Kekurangan Pengiriman: ${fmt(short)} pcs</div>
        <div class="sim-tile is-red text-bold num" style="padding:8px">Tingkat Cacat (Reject): ${rate}%</div>
      `;
    }
  }

  function recalcEditInboundModal() {
    const po = Number(document.getElementById('edit-in-po')?.value) || 0;
    const rec = Number(document.getElementById('edit-in-rec')?.value) || 0;
    const rej = Number(document.getElementById('edit-in-rej')?.value) || 0;
    const pass = Math.max(0, rec - rej);
    const short = Math.max(0, po - rec);
    const rate = rec > 0 ? ((rej / rec) * 100).toFixed(1) : '0.0';
    const box = document.getElementById('edit-inbound-calc-preview');
    if (box) {
      box.innerHTML = `
        <div class="sim-tile is-green text-bold num" style="padding:8px">Lolos Cek / Siap Dijual: ${fmt(pass)} pcs</div>
        <div class="sim-tile is-amber text-bold num" style="padding:8px">Kekurangan Pengiriman: ${fmt(short)} pcs</div>
        <div class="sim-tile is-red text-bold num" style="padding:8px">Tingkat Cacat: ${rate}%</div>
      `;
    }
  }

  function formatTodayId() {
    const d = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function formatTodayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatNowStamp() {
    const d = new Date();
    return `${formatTodayId()} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} WIB`;
  }

  function nextPoNumber() {
    const maxOrder = state.inboundOrders.reduce((max, o) => {
      const m = String(o.id).match(/(\d{3})$/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, state.inboundOrders.length);
    const maxHist = (state.inboundHistory || []).reduce((max, h) => {
      const m = String(h.poId).match(/(\d{3})$/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    return `PO2026${String(Math.max(maxOrder, maxHist) + 1).padStart(3, '0')}`;
  }

  function selectInboundPo(poId) {
    ui.selectedInboundPoId = poId;
    renderWorkspace();
  }

  function goToReceivePo(poId) {
    ui.selectedInboundPoId = poId;
    switchSubTab('receive');
  }

  function setInboundTableFilter(kind, value) {
    if (kind === 'search') ui.inboundTableSearch = value;
    else if (kind === 'status') ui.inboundStatusFilter = value;
    else if (kind === 'vendor') ui.inboundVendorFilter = value;
    else if (kind === 'dateSort') ui.inboundDateSort = value;
    else if (kind === 'defectFilter') ui.inboundDefectFilter = value;
    else if (kind === 'whDateSort') ui.whDateSort = value;
    else if (kind === 'returDateSort') ui.returDateSort = value;
    renderWorkspace();
  }

  function computeInboundStatus(poQty, receivedQty, rejectedQty) {
    const shortageQty = Math.max(0, poQty - receivedQty);
    if (shortageQty > 15 || rejectedQty / Math.max(1, receivedQty) > 0.06) return 'Perlu Klaim Vendor';
    if (shortageQty > 0 || rejectedQty > 0) return 'Selesai Cek (Ada Selisih)';
    return 'Selesai Cek Kualitas';
  }

  // Buka popup Quality Control (QC) baik untuk tombol "QC" (awal) maupun tombol "Edit" (sesudahnya)
  function openEditInboundModal(poId) {
    const o = state.inboundOrders.find(x => x.id === poId);
    if (!o) return;
    const defCat = (o.defects && o.defects[0] && o.defects[0].category) || 'Jahitan Lepas / Tidak Rapi';
    const defSev = (o.defects && o.defects[0] && o.defects[0].severity) || 'Minor';
    const defNote = (o.defects && o.defects[0] && o.defects[0].note) || '';
    const defPhoto = (o.defects && o.defects[0] && o.defects[0].photoTag) || `FOTO_CACAT_${o.id}.jpg`;
    const pass = Math.max(0, o.receivedQty - o.qcRejectedQty);
    const short = Math.max(0, o.poQty - o.receivedQty);
    const rate = o.receivedQty > 0 ? ((o.qcRejectedQty / o.receivedQty) * 100).toFixed(1) : '0.0';

    openModal(`
      <div class="modal-head">
        <div>
          <span class="badge badge-coral num">${esc(o.id)}</span> <span class="mono text-muted">${esc(o.batchCode)}</span>
          <h3 class="card-title" style="margin-top:4px">Quality Control (QC)</h3>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <form onsubmit="window.MistyvoriApp.submitEditInboundModal(event, '${esc(o.id)}')">
        <div class="form-grid-2" style="gap:10px">
          <div>
            <label class="form-label">Konveksi / Pemasok (Vendor)</label>
            <select name="vendorId" class="form-control">
              ${state.vendors.map(v => `<option value="${v.id}" ${v.id === o.vendorId ? 'selected' : ''}>${esc(v.name)} (${esc(v.city)})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">Pilih Produk &amp; Kode Varian</label>
            <select name="catalogSku" class="form-control">
              ${state.catalog.map(c => `<option value="${c.sku}" ${c.sku === o.sku ? 'selected' : ''}>${esc(c.name)} — ${esc(c.color)} ${esc(c.size)} (${c.sku})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">Simpan ke Kotak Rak</label>
            <select name="targetBin" class="form-control mono">
              ${state.bins.map(b => `<option value="${b.id}" ${b.id === o.targetBin ? 'selected' : ''}>Zona ${b.zone} · Rak ${b.rack} · Kotak ${b.bin}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">Nama Pemeriksa (Tim QC)</label>
            <input name="inspector" value="${esc(o.inspector !== '-' ? o.inspector : 'Dina Rahmawati')}" required class="form-control" />
          </div>
        </div>

        <div class="bento-well" style="margin:12px 0">
          <div class="form-grid-3" style="gap:10px">
            <div>
              <label class="form-label">Jumlah Pesanan (PO Produksi — Tetap)</label>
              <input id="edit-in-po" name="poQty" type="number" value="${o.poQty}" readonly class="form-control text-bold num" style="background:#ECECEF;color:#52525B;cursor:not-allowed" />
            </div>
            <div>
              <label class="form-label">Jumlah Barang Datang (Fisik)</label>
              <input id="edit-in-rec" name="receivedQty" type="number" min="0" max="${o.poQty * 2}" value="${o.receivedQty}" oninput="window.MistyvoriApp.recalcEditInboundModal()" required class="form-control text-bold num" />
            </div>
            <div>
              <label class="form-label text-red">Jumlah Barang Cacat (Reject)</label>
              <input id="edit-in-rej" name="rejectedQty" type="number" min="0" value="${o.qcRejectedQty}" oninput="window.MistyvoriApp.recalcEditInboundModal()" required class="form-control text-bold text-red num" style="border-color:#FBCACA" />
            </div>
          </div>
          <div id="edit-inbound-calc-preview" class="form-grid-3" style="margin-top:10px;text-align:center;font-size:12px">
            <div class="sim-tile is-green text-bold num" style="padding:8px">Lolos Cek / Siap Dijual: ${fmt(pass)} pcs</div>
            <div class="sim-tile is-amber text-bold num" style="padding:8px">Kekurangan Pengiriman: ${fmt(short)} pcs</div>
            <div class="sim-tile is-red text-bold num" style="padding:8px">Tingkat Cacat: ${rate}%</div>
          </div>
        </div>

        <div class="form-grid-3" style="gap:10px">
          <div>
            <label class="form-label">Jenis Cacat</label>
            <select name="defectCategory" class="form-control">
              ${['Jahitan Lepas / Tidak Rapi', 'Noda Minyak / Kain', 'Ukuran Tidak Sesuai Standar', 'Kancing / Aksesori Hilang', 'Warna Belang Antar Kain'].map(opt => `<option ${opt === defCat ? 'selected' : ''}>${opt}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">Kategori Defect</label>
            <select name="defectSeverity" class="form-control">
              <option value="Minor" ${defSev === 'Minor' ? 'selected' : ''}>Minor (Masuk Gudang Masuk)</option>
              <option value="Mayor" ${defSev === 'Mayor' ? 'selected' : ''}>Mayor (Masuk Retur &amp; Tukar)</option>
            </select>
          </div>
          <div>
            <label class="form-label">Bukti Foto Cacat</label>
            <input name="photoTag" type="text" value="${esc(defPhoto)}" placeholder="Nama file / kode foto bukti" class="form-control mono" />
          </div>
        </div>
        <div class="form-group" style="margin-top:10px">
          <label class="form-label">Catatan Cacat / Kurang Kirim</label>
          <input name="defectNote" value="${esc(defNote)}" placeholder="Contoh: Jahitan lengan lepas, foto terlampir" class="form-control" />
        </div>

        <div class="modal-foot">
          <button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-coral">${ico('check-circle-2', 14)} Simpan &amp; Perbarui Stok</button>
        </div>
      </form>
    `);
  }

  function submitEditInboundModal(e, poId) {
    e.preventDefault();
    const o = state.inboundOrders.find(x => x.id === poId);
    if (!o) return;
    const fd = new FormData(e.target);
    const receivedQty = Number(fd.get('receivedQty'));
    const rejectedQty = Number(fd.get('rejectedQty'));
    if (rejectedQty > receivedQty) {
      showToast('Jumlah barang cacat tidak boleh lebih besar dari barang datang!', 'error');
      return;
    }

    const wasPending = o.status === 'Menunggu Barang Datang';
    // HANYA aksi Edit (setelah QC pertama tersimpan) yang masuk ke Riwayat; simpan QC awal TIDAK masuk Riwayat
    if (!wasPending) {
      state.inboundHistory = state.inboundHistory || [];
      state.inboundHistory.unshift({
        histId: 'HIS-' + Date.now(),
        action: 'Edit',
        timestamp: formatNowStamp(),
        isoDate: formatTodayIso(),
        poId: o.id,
        batchCode: o.batchCode,
        summary: `Sebelum edit: Datang ${fmt(o.receivedQty)}, Lolos ${fmt(o.qcPassedQty)}, Cacat ${fmt(o.qcRejectedQty)} → Diubah ke Datang ${fmt(receivedQty)}, Cacat ${fmt(rejectedQty)}`,
        snapshot: JSON.parse(JSON.stringify(o))
      });
    }

    const vendor = state.vendors.find(v => v.id === fd.get('vendorId')) || state.vendors[0];
    const cat = state.catalog.find(c => c.sku === fd.get('catalogSku')) || state.catalog[0];
    const oldPass = wasPending ? 0 : o.qcPassedQty;
    const oldRej = wasPending ? 0 : o.qcRejectedQty;
    const oldShort = wasPending ? 0 : o.shortageQty;
    const oldRec = wasPending ? 0 : o.receivedQty;
    const oldMinor = wasPending ? 0 : (o.defects || []).filter(d => d.severity !== 'Mayor').reduce((s, d) => s + (d.qty || 0), 0);
    const oldMayor = wasPending ? 0 : (o.defects || []).filter(d => d.severity === 'Mayor').reduce((s, d) => s + (d.qty || 0), 0);

    const pass = Math.max(0, receivedQty - rejectedQty);
    const short = Math.max(0, o.poQty - receivedQty);
    const sev = fd.get('defectSeverity') === 'Mayor' ? 'Mayor' : 'Minor';

    o.vendorId = vendor.id;
    o.vendorName = vendor.name;
    o.sku = cat.sku;
    o.productName = cat.name;
    o.variant = `${cat.color} · ${cat.size}`;
    o.targetBin = fd.get('targetBin');
    o.inspector = String(fd.get('inspector')).trim() || 'Dina Rahmawati';
    o.receivedQty = receivedQty;
    o.qcRejectedQty = rejectedQty;
    o.qcPassedQty = pass;
    o.sellableQty = pass;
    o.shortageQty = short;
    if (wasPending || o.receivedDate === '-') {
      o.receivedDate = formatTodayId();
      o.isoDate = formatTodayIso();
    }
    o.status = computeInboundStatus(o.poQty, receivedQty, rejectedQty);
    o.defects = rejectedQty > 0
      ? [{
        category: fd.get('defectCategory'),
        severity: sev,
        qty: rejectedQty,
        disposition: sev === 'Mayor' ? 'Retur & Tukar (Konveksi)' : 'Gudang Masuk (Minor)',
        note: fd.get('defectNote') || 'Dicatat saat QC',
        photoTag: fd.get('photoTag') || `FOTO_CACAT_${o.id}.jpg`
      }]
      : [];
    o.shortageNote = short > 0 ? `Kekurangan ${short} pcs otomatis dicatat untuk klaim/susulan vendor.` : 'Pengiriman lengkap sesuai pesanan.';

    const mainWh = state.warehouses.find(w => w.id === 'WH-MAIN');
    const rejWh = state.warehouses.find(w => w.id === 'WH-REJ');
    const retWh = state.warehouses.find(w => w.id === 'WH-RET');
    const newMinor = sev === 'Minor' ? rejectedQty : 0;
    const newMayor = sev === 'Mayor' ? rejectedQty : 0;

    if (mainWh) mainWh.totalPcs = Math.max(0, mainWh.totalPcs + (pass - oldPass));
    if (rejWh) rejWh.totalPcs = Math.max(0, rejWh.totalPcs + (newMinor - oldMinor));
    if (retWh) retWh.totalPcs = Math.max(0, retWh.totalPcs + (newMayor - oldMayor));

    // Sinkron otomatis ke Lokasi Rak (targetBin) agar terlihat langsung di menu Lokasi Rak
    const bin = state.bins.find(b => b.id === o.targetBin);
    if (bin) {
      bin.sku = cat.sku;
      bin.product = cat.name;
      bin.color = cat.color;
      bin.size = cat.size;
      bin.batch = o.batchCode;
      bin.qty = Math.max(0, bin.qty + (pass - oldPass));
    }

    const skuItem = state.skuList.find(s => s.sku === o.sku);
    if (skuItem) {
      skuItem.stock = Math.max(0, skuItem.stock + (pass - oldPass));
      skuItem.bin = o.targetBin;
      if (wasPending && pass > 0) skuItem.history.unshift(`+${pass} Masuk QC ${o.id}`);
    }

    // Sinkron otomatis ke Analisis Stok (Modal Tertahan) & Grafik Tren Dashboard
    const passDelta = pass - oldPass;
    if (passDelta !== 0) {
      let inv = state.inventoryAgingCore.find(x => x.product === cat.name);
      if (!inv && passDelta > 0) {
        state.inventoryAgingCore.push({
          id: 'INV-' + String(state.inventoryAgingCore.length + 1).padStart(2, '0'),
          product: cat.name, collection: o.collection || 'Raya Collections', stock: passDelta, hpp: cat.hpp, ageDays: 1,
          velocity: 'Baru Masuk (Aktif)', sellThrough: 0, daysOfInventory: 30, reorderPoint: 100,
          recommendation: 'Stok baru lolos QC — siap dijual lintas kanal'
        });
      } else if (inv) {
        inv.stock = Math.max(0, inv.stock + passDelta);
      }
    }
    if (state.inboundTrend && state.inboundTrend.length > 0) {
      const lastM = state.inboundTrend[state.inboundTrend.length - 1];
      if (wasPending) lastM.po += o.poQty;
      lastM.passed = Math.max(0, lastM.passed + passDelta);
    }

    if (vendor) {
      if (wasPending) vendor.totalPO += o.poQty;
      vendor.totalReceived += (receivedQty - oldRec);
      vendor.totalPassed += (pass - oldPass);
      vendor.totalRejected += (rejectedQty - oldRej);
      vendor.totalShortage += (short - oldShort);
    }

    ui.selectedInboundPoId = o.id;
    saveState(); closeModal(); updateNavigationUI(); renderWorkspace();
    showToast(wasPending
      ? `QC ${o.id} tersimpan (${o.receivedDate}): ${fmt(pass)} pcs Finish Good masuk Rak ${o.targetBin} & Gudang!`
      : `Edit QC ${o.id} tersimpan & dicatat ke Riwayat.`);
  }

  function deleteInboundPo(poId) {
    const idx = state.inboundOrders.findIndex(x => x.id === poId);
    if (idx === -1) return;
    const o = state.inboundOrders[idx];
    const wasConfirmed = o.status !== 'Menunggu Barang Datang';
    state.inboundHistory = state.inboundHistory || [];
    state.inboundHistory.unshift({
      histId: 'HIS-' + Date.now(),
      action: 'Hapus',
      timestamp: formatNowStamp(),
      isoDate: formatTodayIso(),
      poId: o.id,
      batchCode: o.batchCode,
      summary: `${o.productName} (${o.variant}) · ${fmt(o.poQty)} pcs · ${o.vendorName} (${o.status})`,
      snapshot: JSON.parse(JSON.stringify(o))
    });
    if (wasConfirmed) {
      const mainWh = state.warehouses.find(w => w.id === 'WH-MAIN');
      const rejWh = state.warehouses.find(w => w.id === 'WH-REJ');
      if (mainWh) mainWh.totalPcs = Math.max(0, mainWh.totalPcs - o.qcPassedQty);
      if (rejWh) rejWh.totalPcs = Math.max(0, rejWh.totalPcs - o.qcRejectedQty);
      const skuItem = state.skuList.find(s => s.sku === o.sku);
      if (skuItem) skuItem.stock = Math.max(0, skuItem.stock - o.qcPassedQty);
    }
    state.inboundOrders.splice(idx, 1);
    if (ui.selectedInboundPoId === poId) ui.selectedInboundPoId = (state.inboundOrders[0] && state.inboundOrders[0].id) || null;
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`${o.id} dihapus dan masuk ke Riwayat (bisa di-restore kapan saja).`, 'warning');
  }

  function restoreInboundHistory(histId) {
    const hIdx = (state.inboundHistory || []).findIndex(h => h.histId === histId);
    if (hIdx === -1) return;
    const hEntry = state.inboundHistory[hIdx];
    const snap = JSON.parse(JSON.stringify(hEntry.snapshot));

    if (hEntry.action === 'Hapus') {
      state.inboundOrders.unshift(snap);
      if (snap.status !== 'Menunggu Barang Datang') {
        const mainWh = state.warehouses.find(w => w.id === 'WH-MAIN');
        const rejWh = state.warehouses.find(w => w.id === 'WH-REJ');
        if (mainWh) mainWh.totalPcs += snap.qcPassedQty;
        if (rejWh) rejWh.totalPcs += snap.qcRejectedQty;
        const skuItem = state.skuList.find(s => s.sku === snap.sku);
        if (skuItem) skuItem.stock += snap.qcPassedQty;
      }
      showToast(`Data terhapus ${snap.id} berhasil di-restore kembali!`);
    } else if (hEntry.action === 'Edit') {
      const curIdx = state.inboundOrders.findIndex(x => x.id === snap.id);
      if (curIdx !== -1) {
        const cur = state.inboundOrders[curIdx];
        const passDiff = snap.qcPassedQty - (cur.status === 'Menunggu Barang Datang' ? 0 : cur.qcPassedQty);
        const rejDiff = snap.qcRejectedQty - (cur.status === 'Menunggu Barang Datang' ? 0 : cur.qcRejectedQty);
        const mainWh = state.warehouses.find(w => w.id === 'WH-MAIN');
        const rejWh = state.warehouses.find(w => w.id === 'WH-REJ');
        if (mainWh) mainWh.totalPcs = Math.max(0, mainWh.totalPcs + passDiff);
        if (rejWh) rejWh.totalPcs = Math.max(0, rejWh.totalPcs + rejDiff);
        const skuItem = state.skuList.find(s => s.sku === snap.sku);
        if (skuItem) skuItem.stock = Math.max(0, skuItem.stock + passDiff);
        state.inboundOrders[curIdx] = snap;
      } else {
        state.inboundOrders.unshift(snap);
      }
      showToast(`Versi sebelum edit untuk ${snap.id} berhasil di-restore!`);
    }
    state.inboundHistory.splice(hIdx, 1);
    ui.selectedInboundPoId = snap.id;
    saveState(); updateNavigationUI(); renderWorkspace();
  }

  function deleteDefectEntry(poId, defectIdx) {
    const o = state.inboundOrders.find(x => x.id === poId);
    if (!o) return;
    state.inboundHistory = state.inboundHistory || [];
    state.inboundHistory.unshift({
      histId: 'HIS-' + Date.now(),
      action: 'Hapus',
      timestamp: formatNowStamp(),
      isoDate: formatTodayIso(),
      poId: o.id,
      batchCode: o.batchCode,
      summary: `Hapus catatan cacat pada ${o.id} (${o.productName})`,
      snapshot: JSON.parse(JSON.stringify(o))
    });

    let removedQty = 0;
    if (Array.isArray(o.defects) && o.defects[defectIdx]) {
      removedQty = Number(o.defects[defectIdx].qty) || 0;
      o.defects.splice(defectIdx, 1);
      o.qcRejectedQty = Math.max(0, o.qcRejectedQty - removedQty);
    } else {
      removedQty = o.qcRejectedQty;
      o.defects = [];
      o.qcRejectedQty = 0;
    }

    const rejWh = state.warehouses.find(w => w.id === 'WH-REJ');
    if (rejWh) rejWh.totalPcs = Math.max(0, rejWh.totalPcs - removedQty);
    o.status = computeInboundStatus(o.poQty, o.receivedQty, o.qcRejectedQty);

    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`Data cacat pada ${o.id} dihapus (${fmt(removedQty)} pcs) & dicatat ke Riwayat.`, 'warning');
  }

  function changeDefectSeverity(poId, defectIdx, severity) {
    const o = state.inboundOrders.find(x => x.id === poId);
    if (!o || !o.defects || !o.defects[defectIdx]) return;
    const prevSev = o.defects[defectIdx].severity === 'Mayor' ? 'Mayor' : 'Minor';
    const sev = severity === 'Mayor' ? 'Mayor' : 'Minor';
    const qty = Number(o.defects[defectIdx].qty) || 0;
    if (prevSev !== sev) {
      const rejWh = state.warehouses.find(w => w.id === 'WH-REJ');
      const retWh = state.warehouses.find(w => w.id === 'WH-RET');
      if (sev === 'Mayor') {
        if (rejWh) rejWh.totalPcs = Math.max(0, rejWh.totalPcs - qty);
        if (retWh) retWh.totalPcs += qty;
      } else {
        if (retWh) retWh.totalPcs = Math.max(0, retWh.totalPcs - qty);
        if (rejWh) rejWh.totalPcs += qty;
      }
    }
    o.defects[defectIdx].severity = sev;
    o.defects[defectIdx].disposition = sev === 'Mayor' ? 'Retur & Tukar (Konveksi)' : 'Gudang Masuk (Minor)';
    saveState(); renderWorkspace();
    showToast(`${o.id} (${o.defects[defectIdx].category}) diset ${sev} → ${sev === 'Minor' ? 'Gudang Masuk' : 'Retur & Tukar'}.`);
  }

  function submitNewVendor(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = 'VND-' + String(state.vendors.length + 1).padStart(2, '0');
    state.vendors.unshift({
      id,
      name: String(fd.get('name')).trim(),
      city: String(fd.get('city')).trim(),
      specialty: String(fd.get('specialty')).trim(),
      address: String(fd.get('address')).trim(),
      phone: String(fd.get('phone')).trim(),
      blacklisted: false,
      blacklistReason: '',
      totalPO: 0, totalReceived: 0, totalPassed: 0, totalRejected: 0, totalShortage: 0
    });
    saveState(); renderWorkspace();
    showToast(`Vendor baru ${fd.get('name')} berhasil ditambahkan!`);
  }

  function toggleVendorBlacklist(vendorId) {
    const v = state.vendors.find(x => x.id === vendorId);
    if (!v) return;
    v.blacklisted = !v.blacklisted;
    v.blacklistReason = v.blacklisted ? `Diblacklist pada ${formatTodayId()}` : '';
    saveState(); renderWorkspace();
    showToast(v.blacklisted ? `${v.name} dimasukkan ke daftar BLACKLIST.` : `${v.name} dipulihkan dari blacklist.`, v.blacklisted ? 'error' : 'success');
  }

  function submitNewPOOnly(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const vendor = state.vendors.find(v => v.id === fd.get('vendorId')) || state.vendors[0];
    if (vendor && vendor.blacklisted) {
      showToast(`Vendor ${vendor.name} sedang BLACKLIST! Buka blacklist atau pilih vendor lain.`, 'error');
      return;
    }
    const cat = state.catalog.find(c => c.sku === fd.get('catalogSku')) || state.catalog[0];
    const poId = nextPoNumber();
    const poQty = Number(fd.get('poQty')) || 100;
    const suffix = poId.slice(-2);
    state.inboundOrders.unshift({
      id: poId, batchCode: `BTH-2612-${cat.sku.slice(0, 3)}-${suffix}`,
      vendorId: vendor.id, vendorName: vendor.name, sku: cat.sku, productName: cat.name, variant: `${cat.color} · ${cat.size}`,
      collection: fd.get('collection'), orderDate: formatTodayId(), receivedDate: '-', isoDate: formatTodayIso(),
      poQty, receivedQty: poQty, qcPassedQty: poQty, qcRejectedQty: 0, shortageQty: 0, sellableQty: poQty,
      hppUnit: cat.hpp, targetBin: cat.defaultBin, status: 'Menunggu Barang Datang', inspector: '-', defects: [],
      shortageNote: 'Menunggu kedatangan barang dari konveksi.'
    });
    ui.selectedInboundPoId = poId;
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`Pesanan Pembelian ${poId} (${fmt(poQty)} pcs) ke ${vendor.name} berhasil diterbitkan!`);
  }

  function selectBarcodePo(poId) { ui.selectedBarcodePoId = poId; renderWorkspace(); }

  function openInboundDetail(poId) {
    const o = state.inboundOrders.find(x => x.id === poId);
    if (!o) return;
    openModal(`
      <div class="modal-head">
        <div><span class="badge badge-coral num">${esc(o.id)}</span> <span class="mono text-muted">${esc(o.batchCode)}</span><h3 class="card-title" style="margin-top:4px">Dokumentasi Barang Cacat &amp; Hasil Cek Kualitas</h3></div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <div class="bento-row grid-6" style="gap:8px;margin-bottom:14px;text-align:center">
        <div class="sim-tile" style="padding:8px"><div class="sim-tile-label">PO</div><div class="text-bold num">${fmt(o.poQty)}</div></div>
        <div class="sim-tile" style="padding:8px"><div class="sim-tile-label">Datang</div><div class="text-bold num">${fmt(o.receivedQty)}</div></div>
        <div class="sim-tile is-green" style="padding:8px"><div class="sim-tile-label">Lolos</div><div class="text-bold num">${fmt(o.qcPassedQty)}</div></div>
        <div class="sim-tile is-red" style="padding:8px"><div class="sim-tile-label">Cacat</div><div class="text-bold num">${fmt(o.qcRejectedQty)}</div></div>
        <div class="sim-tile is-amber" style="padding:8px"><div class="sim-tile-label">Kurang</div><div class="text-bold num">${fmt(o.shortageQty)}</div></div>
        <div class="sim-tile is-dark" style="padding:8px"><div class="sim-tile-label">Siap Jual</div><div class="text-bold num">${fmt(o.sellableQty)}</div></div>
      </div>
      ${o.defects.length === 0 ? `<div class="sim-tile is-green">Tidak ada barang cacat pada batch ini.</div>` : o.defects.map(d => `
        <div style="border:1px solid #ECECEF;border-radius:12px;padding:10px 12px;margin-bottom:8px" class="flex-between">
          <div><div class="text-bold">${esc(d.category)}</div><div class="text-muted">${esc(d.note)}</div><div class="flex-row" style="margin-top:5px"><span class="badge badge-neutral">${esc(d.disposition)}</span><span class="badge badge-indigo mono">${ico('image', 12)} ${esc(d.photoTag)}</span></div></div>
          <span class="badge badge-red num">${d.qty} pcs</span>
        </div>
      `).join('')}
      <div class="sim-tile is-amber" style="margin-top:10px;font-size:12px"><strong>Catatan Kurang Kirim:</strong> ${esc(o.shortageNote)}</div>
      <div class="modal-foot"><button type="button" class="btn btn-obsidian" onclick="window.MistyvoriApp.closeModal()">Tutup</button></div>
    `);
  }

  function openBarcodeModal(poId) {
    ui.selectedBarcodePoId = poId;
    switchMenu('inbound', 'barcode');
  }

  // =========================================================================
  // HANDLERS: MENU B (BANYAK GUDANG & PAMERAN)
  // =========================================================================
  function submitTransferForm(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fromId = fd.get('fromWh'), toId = fd.get('toWh'), qty = Number(fd.get('sentQty'));
    if (fromId === toId) { showToast('Lokasi asal dan tujuan tidak boleh sama!', 'error'); return; }
    const fromWh = state.warehouses.find(w => w.id === fromId);
    const toWh = state.warehouses.find(w => w.id === toId);
    const trnWh = state.warehouses.find(w => w.id === 'WH-TRN');
    if (fromWh.totalPcs < qty) { showToast(`Stok di ${fromWh.name} tidak mencukupi.`, 'error'); return; }
    fromWh.totalPcs -= qty; trnWh.totalPcs += qty;
    const cat = state.catalog.find(c => c.sku === fd.get('sku')) || state.catalog[0];
    const id = `TRF-2026-0${93 + state.transfers.length}`;
    state.transfers.unshift({
      id, date: 'Baru saja', fromWh: fromWh.id, fromName: fromWh.name.split(' (')[0], toWh: toWh.id, toName: toWh.name.split(' (')[0],
      sku: cat.sku, product: `${cat.name} (${cat.color} · ${cat.size})`, sentQty: qty, receivedQty: null,
      senderPic: fd.get('senderPic'), receiverPic: fd.get('receiverPic'), status: 'Dalam Perjalanan (Transit)', note: fd.get('note')
    });
    saveState(); renderWorkspace();
    showToast(`Surat jalan ${id} terbit! ${fmt(qty)} pcs dipindah ke Dalam Perjalanan (Transit).`);
  }

  function openConfirmTransferModal(trfId) {
    const t = state.transfers.find(x => x.id === trfId);
    if (!t) return;
    openModal(`
      <div class="modal-head">
        <div><h3 class="card-title">Konfirmasi Penerimaan ${esc(t.id)}</h3><p class="card-desc">${esc(t.fromName)} → ${esc(t.toName)} · ${esc(t.product)}</p></div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <form onsubmit="window.MistyvoriApp.submitConfirmTransfer(event, '${t.id}')">
        <div class="bento-well flex-between" style="margin-bottom:12px"><span class="text-muted">Jumlah Dikirim (Transit)</span><strong class="num" style="font-size:18px">${fmt(t.sentQty)} pcs</strong></div>
        <div class="form-group"><label class="form-label">Jumlah Fisik Diterima oleh ${esc(t.receiverPic)}</label><input name="receivedQty" type="number" min="0" max="${t.sentQty}" value="${t.sentQty}" required class="form-control text-bold num" /></div>
        <div class="modal-foot"><button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Batal</button><button type="submit" class="btn btn-coral">Konfirmasi Terima Barang</button></div>
      </form>
    `, true);
  }

  function submitConfirmTransfer(e, trfId) {
    e.preventDefault();
    const t = state.transfers.find(x => x.id === trfId);
    if (!t) return;
    const rec = Number(new FormData(e.target).get('receivedQty'));
    const diff = t.sentQty - rec;
    const trnWh = state.warehouses.find(w => w.id === 'WH-TRN');
    const dstWh = state.warehouses.find(w => w.id === t.toWh);
    if (trnWh) trnWh.totalPcs = Math.max(0, trnWh.totalPcs - t.sentQty);
    if (dstWh) dstWh.totalPcs += rec;
    t.receivedQty = rec;
    t.status = diff > 0 ? `Diterima Selisih (-${diff})` : 'Diterima Lengkap';
    saveState(); closeModal(); renderWorkspace();
    showToast(diff > 0 ? `${t.id} diterima dengan selisih -${diff} pcs.` : `${t.id} diterima lengkap (${fmt(rec)} pcs).`, diff > 0 ? 'warning' : 'success');
  }

  function submitEventNumbers(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.activeEvent.sentQty = Number(fd.get('sentQty'));
    state.activeEvent.soldQty = Number(fd.get('soldQty'));
    state.activeEvent.damagedQty = Number(fd.get('damagedQty'));
    state.activeEvent.actualReturnQty = Number(fd.get('actualReturnQty'));
    const evWh = state.warehouses.find(w => w.id === 'WH-EVENT');
    if (evWh) evWh.totalPcs = state.activeEvent.actualReturnQty;
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast('Perhitungan stok pameran & selisih berhasil diperbarui!');
  }

  // =========================================================================
  // HANDLERS: MENU C (LOKASI RAK & KOTAK)
  // =========================================================================
  function selectBin(binId) { ui.selectedBinId = binId; renderWorkspace(); }

  function submitAssignBin(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const bin = state.bins.find(b => b.id === fd.get('binId'));
    const cat = state.catalog.find(c => c.sku === fd.get('catalogSku')) || state.catalog[0];
    if (!bin) return;
    const qty = Number(fd.get('qty'));
    if (qty === 0) {
      bin.sku = null; bin.product = 'Kotak Kosong — Siap Diisi'; bin.color = '-'; bin.size = '-'; bin.qty = 0; bin.batch = '-';
    } else {
      bin.sku = cat.sku; bin.product = cat.name; bin.color = cat.color; bin.size = cat.size; bin.qty = qty; bin.batch = fd.get('batch');
    }
    ui.selectedBinId = bin.id;
    saveState(); renderWorkspace();
    showToast(`Lokasi ${bin.id} berhasil diperbarui (${bin.sku || 'Kosong'} · ${fmt(bin.qty)} pcs).`);
  }

  // =========================================================================
  // HANDLERS: MENU D (AMBIL, KEMAS & KIRIM — 9 LANGKAH + PRODUKTIVITAS)
  // =========================================================================
  function verifyPickScan(e, taskId) {
    e.preventDefault();
    const val = document.getElementById('pick-scan-input')?.value || '';
    runPickScan(taskId, val);
  }

  function runPickScan(taskId, scannedSku) {
    const task = state.fulfillmentTasks.find(t => t.id === taskId);
    if (!task) return;
    const code = String(scannedSku || '').trim().toUpperCase();
    if (code === task.sku.toUpperCase()) {
      task.stage = 'packing';
      task.pickedAt = 'Baru saja';
      const st = state.staffProductivity.find(s => s.name === task.pickerName);
      if (st) st.completedToday += 1;
      ui.pickFeedback = { ok: true, msg: `Cocok! ${task.sku} (${task.qty} pcs) diambil dari Rak ${task.locationCode}. Paket dipindahkan ke meja Cek Ulang & Kemas.` };
      saveState(); updateNavigationUI(); renderWorkspace();
      showToast(`Scan pengambilan ${task.orderId} cocok — lanjut ke meja Cek Ulang & Kemas!`);
    } else {
      const st = state.staffProductivity.find(s => s.name === task.pickerName);
      if (st) st.errorsBlocked += 1;
      ui.pickFeedback = { ok: false, msg: `DITOLAK! Barcode "${code || '(kosong)'}" tidak cocok dengan ${task.sku} (${task.color} · ${task.size}). Periksa warna/ukuran barang!` };
      saveState(); renderWorkspace();
      showToast('Konfirmasi ditolak: warna/ukuran barang salah!', 'error');
    }
  }

  function verifyPackCheck(e, taskId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    checkPack(taskId, fd.get('sku'), Number(fd.get('qty')));
  }

  function testPackMismatch(taskId, mode) {
    const task = state.fulfillmentTasks.find(t => t.id === taskId);
    if (!task) return;
    if (mode === 'color') checkPack(taskId, 'AZT-CRM-XXL-SALAH', task.qty);
    else checkPack(taskId, task.sku, task.qty + 1);
  }

  function checkPack(taskId, scannedSku, scannedQty) {
    const task = state.fulfillmentTasks.find(t => t.id === taskId);
    if (!task) return;
    const code = String(scannedSku || '').trim().toUpperCase();
    if (code !== task.sku.toUpperCase()) {
      const st = state.staffProductivity.find(s => s.name === task.packerName);
      if (st) st.errorsBlocked += 1;
      ui.packFeedback = { ok: false, msg: `DITOLAK PACKER! Kode "${code}" salah warna/ukuran — seharusnya ${task.sku} (${task.color} · ${task.size}). Paket tidak boleh ditutup!` };
      saveState(); renderWorkspace();
      showToast('Verifikasi Kemas DITOLAK: salah warna/ukuran!', 'error');
      return;
    }
    if (scannedQty !== task.qty) {
      const st = state.staffProductivity.find(s => s.name === task.packerName);
      if (st) st.errorsBlocked += 1;
      ui.packFeedback = { ok: false, msg: `DITOLAK PACKER! Jumlah fisik (${scannedQty} pcs) tidak cocok dengan pesanan (${task.qty} pcs).` };
      saveState(); renderWorkspace();
      showToast('Verifikasi Kemas DITOLAK: jumlah tidak cocok!', 'error');
      return;
    }
    task.stage = 'shipping';
    task.packedAt = 'Baru saja';
    const st = state.staffProductivity.find(s => s.name === task.packerName);
    if (st) st.completedToday += 1;
    ui.packFeedback = { ok: true, msg: `Verifikasi cocok! Resi ${task.awb} dicetak. Paket siap diserahkan ke kurir ${task.courier}.` };
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`Paket ${task.orderId} lulus cek ulang & resi ${task.awb} siap serah ekspedisi!`);
  }

  function handoverToCourier(taskId) {
    const task = state.fulfillmentTasks.find(t => t.id === taskId);
    if (!task) return;
    task.stage = 'shipped';
    task.shippedAt = 'Baru saja';
    // Deduct physical bin stock & update omnichannel order status
    const bin = state.bins.find(b => b.id === task.locationCode);
    if (bin && bin.qty >= task.qty) bin.qty -= task.qty;
    const mainWh = state.warehouses.find(w => w.id === 'WH-MAIN');
    if (mainWh && mainWh.totalPcs >= task.qty) mainWh.totalPcs -= task.qty;
    const order = state.orders.find(o => o.id === task.orderId);
    if (order) {
      order.status = 'Sedang Dikirim';
      order.awb = task.awb;
      order.slaHoursLeft = 0;
      order.reserved = false;
      order.deliveryStep = `Diserahkan ke kurir ${task.courier} · Baru saja`;
    }
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`${task.orderId} diserahkan ke ${task.courier}! Stok fisik berkurang & status pesanan diperbarui.`);
  }

  // =========================================================================
  // HANDLERS: MENU E (RETUR & PENUKARAN PRODUK MISTYVORI)
  // =========================================================================
  function getExchangeCalcValues() {
    const ch = document.getElementById('ex-channel')?.value || 'Website Mistyvori';
    const rule = state.exchangeChannelRules.find(r => r.channel === ch) || state.exchangeChannelRules[0];
    const dRec = new Date(document.getElementById('ex-received')?.value || '2026-12-30');
    const dReq = new Date(document.getElementById('ex-request')?.value || '2026-12-31');
    const days = Math.max(0, Math.round((dReq - dRec) / (1000 * 60 * 60 * 24)));
    const valid = days <= rule.maxDays;
    const type = document.getElementById('ex-type')?.value || 'Penukaran Ukuran';
    const qty = Math.max(1, Number(document.getElementById('ex-qty')?.value) || 1);
    const feePerPcs = type.includes('Ukuran') ? rule.feeSize : type.includes('Warna') ? rule.feeColor : rule.feeModel;
    const serviceFee = feePerPcs * qty;
    const origOpt = state.catalog.find(c => c.sku === document.getElementById('ex-orig')?.value) || state.catalog[0];
    const newOpt = state.catalog.find(c => c.sku === document.getElementById('ex-new')?.value) || state.catalog[1];
    const priceDiff = (newOpt.sellPrice - origOpt.sellPrice) * qty;
    const total = serviceFee + priceDiff;
    return { rule, days, valid, type, qty, serviceFee, origOpt, newOpt, priceDiff, total };
  }

  function recalcExchangePreview() {
    const box = document.getElementById('exchange-calc-box');
    if (!box) return;
    const c = getExchangeCalcValues();
    box.innerHTML = `
      <div class="sim-tile ${c.valid ? 'is-green' : 'is-red'}"><div class="sim-tile-label">Validasi Masa Pengajuan</div><div class="text-bold num" style="font-size:14.5px;margin-top:3px">${c.valid ? '✓ Lolos' : '✕ Lewat Batas'} (${c.days} dari maks. ${c.rule.maxDays} hari)</div></div>
      <div class="sim-tile"><div class="sim-tile-label">Biaya Pelayanan (${c.qty} pcs)</div><div class="text-bold num" style="font-size:15px;margin-top:3px">${fmtRp(c.serviceFee)}</div></div>
      <div class="sim-tile"><div class="sim-tile-label">Selisih Harga Produk</div><div class="text-bold num" style="font-size:15px;margin-top:3px">${c.priceDiff >= 0 ? fmtRp(c.priceDiff) : '-' + fmtRp(Math.abs(c.priceDiff))}</div></div>
      <div class="sim-tile is-dark"><div class="sim-tile-label">Total Dibayar Pembeli</div><div class="text-bold num" style="font-size:15px;margin-top:3px;color:#FF8A65">${fmtRp(c.total)}</div></div>
    `;
  }

  function submitExchangeForm(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const c = getExchangeCalcValues();
    const id = `EXG-2612-0${state.exchanges.length + 1}`;
    state.exchanges.unshift({
      id, orderId: 'MANUAL', channel: c.rule.channel, customer: String(fd.get('customer')).trim(),
      receivedDate: fd.get('receivedDate'), requestDate: fd.get('requestDate'), daysElapsed: c.days, validWindow: c.valid,
      type: c.type, qty: c.qty, serviceFee: c.serviceFee,
      origSku: c.origOpt.sku, origProduct: `${c.origOpt.name} (${c.origOpt.color} · ${c.origOpt.size})`, origPrice: c.origOpt.sellPrice,
      newSku: c.newOpt.sku, newProduct: `${c.newOpt.name} (${c.newOpt.color} · ${c.newOpt.size})`, newPrice: c.newOpt.sellPrice,
      priceDiff: c.priceDiff, totalCustomerPay: c.total,
      videoProof: fd.get('videoProof'), photoProof: fd.get('photoProof'),
      replacementReserved: true, stage: 'Menunggu Pemeriksaan Barang Kembali', accountingSynced: false, reshipAwb: ''
    });
    const retWh = state.warehouses.find(w => w.id === 'WH-RET');
    if (retWh) retWh.totalPcs += c.qty;
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`${id} tersimpan! Produk pengganti ${c.newOpt.sku} otomatis direservasi (Total ${fmtRp(c.total)}).`, c.valid ? 'success' : 'warning');
  }

  function advanceExchangeStage(exgId) {
    const x = state.exchanges.find(e => e.id === exgId);
    if (!x) return;
    if (x.stage === 'Menunggu Pemeriksaan Barang Kembali') {
      x.stage = 'Siap Kirim Ulang';
      showToast(`${x.id} lulus pemeriksaan di Area Retur — siap kirim ulang produk pengganti.`);
    } else if (x.stage === 'Siap Kirim Ulang') {
      x.stage = 'Selesai & Tercatat Pembukuan';
      x.accountingSynced = true;
      x.replacementReserved = false;
      x.reshipAwb = `RESHIP-${Math.floor(10000 + Math.random() * 89999)}`;
      showToast(`${x.id} dikirim ulang (${x.reshipAwb}) & biaya ${fmtRp(x.totalCustomerPay)} otomatis dicatat ke Pembukuan!`);
    }
    saveState(); updateNavigationUI(); renderWorkspace();
  }

  // =========================================================================
  // HANDLERS: MENU F (ANALISIS STOK & MODAL)
  // =========================================================================
  function submitStockActionPlan(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.stockActionPlans.unshift({
      id: `ACT-0${state.stockActionPlans.length + 1}`,
      product: fd.get('product'),
      actionType: fd.get('actionType'),
      targetQty: Number(fd.get('targetQty')),
      note: String(fd.get('note')).trim(),
      pic: String(fd.get('pic')).trim(),
      status: 'Direncanakan'
    });
    saveState(); renderWorkspace();
    showToast(`Rencana aksi ${fd.get('actionType')} untuk ${fd.get('product')} berhasil disimpan!`);
  }

  // =========================================================================
  // HANDLERS: GELOMBANG 1 — PRODUK & SKU, SINKRON STOK, KANAL, POS, OPNAME
  // =========================================================================
  function setSkuFilter(kind, val) {
    if (kind === 'cat') ui.skuCategoryFilter = val;
    else ui.skuCollectionFilter = val;
    renderWorkspace();
  }

  function submitSkuMatrix(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get('name')).trim();
    const category = fd.get('category');
    const collection = fd.get('collection');
    const hpp = Number(fd.get('hpp')) || 140000;
    const price = Number(fd.get('price')) || 359000;
    const colors = String(fd.get('colors')).split(',').map(s => s.trim()).filter(Boolean);
    const sizes = String(fd.get('sizes')).split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
    const prefix = name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'PRD';
    let created = 0;

    colors.forEach(col => {
      const colCode = col.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'CLR';
      sizes.forEach(sz => {
        const sku = `${prefix}-${colCode}-${sz}`;
        if (!state.skuList.some(x => x.sku === sku)) {
          state.skuList.unshift({
            sku, name, category, collection, color: col, size: sz,
            stock: 0, hpp,
            priceShopee: price, priceTiktok: Math.max(0, price - 5000), priceWeb: Math.max(0, price - 15000), priceStore: price,
            bin: 'A-02-03', history: ['SKU dibuat otomatis via Matriks']
          });
          created++;
        }
      });
    });

    ui.openPanels[`${ui.activeMenu}:${ui.subTab}:0`] = false;
    saveState(); renderWorkspace();
    showToast(`${created} SKU baru untuk "${name}" berhasil dibuat otomatis!`);
  }

  function openSkuHistory(sku) {
    const item = state.skuList.find(s => s.sku === sku);
    if (!item) return;
    openModal(`
      <div class="modal-head">
        <div><span class="badge badge-dark mono">${esc(item.sku)}</span><h3 class="card-title" style="margin-top:4px">${esc(item.name)} (${esc(item.color)} · ${esc(item.size)})</h3></div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${item.history.map(h => `<div class="bento-well" style="padding:10px 12px;font-size:12.5px">${esc(h)}</div>`).join('')}
      </div>
      <div class="modal-foot"><button type="button" class="btn btn-obsidian" onclick="window.MistyvoriApp.closeModal()">Tutup</button></div>
    `, true);
  }

  function openSkuPriceModal(sku) {
    const item = state.skuList.find(s => s.sku === sku);
    if (!item) return;
    openModal(`
      <div class="modal-head">
        <div><h3 class="card-title">Edit Harga · ${esc(item.sku)}</h3><p class="card-desc">${esc(item.name)} (${esc(item.color)} · ${esc(item.size)})</p></div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <form onsubmit="window.MistyvoriApp.submitSkuPrice(event, '${esc(item.sku)}')">
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label">Shopee</label><input name="priceShopee" type="number" value="${item.priceShopee}" class="form-control num text-bold" /></div>
          <div class="form-group"><label class="form-label">TikTok Shop</label><input name="priceTiktok" type="number" value="${item.priceTiktok}" class="form-control num text-bold" /></div>
          <div class="form-group"><label class="form-label">Website</label><input name="priceWeb" type="number" value="${item.priceWeb}" class="form-control num text-bold" /></div>
          <div class="form-group"><label class="form-label">Toko / Event</label><input name="priceStore" type="number" value="${item.priceStore}" class="form-control num text-bold" /></div>
        </div>
        <div class="modal-foot"><button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Batal</button><button type="submit" class="btn btn-coral">Simpan Harga</button></div>
      </form>
    `, true);
  }

  function submitSkuPrice(e, sku) {
    e.preventDefault();
    const item = state.skuList.find(s => s.sku === sku);
    if (!item) return;
    const fd = new FormData(e.target);
    item.priceShopee = Number(fd.get('priceShopee')) || 0;
    item.priceTiktok = Number(fd.get('priceTiktok')) || 0;
    item.priceWeb = Number(fd.get('priceWeb')) || 0;
    item.priceStore = Number(fd.get('priceStore')) || 0;
    saveState(); closeModal(); renderWorkspace();
    showToast(`Harga per kanal untuk ${sku} diperbarui.`);
  }

  function simSharedSale(channel) {
    const sd = state.sharedStockDemo;
    if (channel === 'cancel') {
      if (sd.soldShopee > 0) sd.soldShopee -= 1;
      showToast('Pesanan batal — 1 pcs dikembalikan ke semua kanal!', 'info');
    } else {
      const rem = sd.initial - sd.soldShopee - sd.soldTiktok - sd.soldWeb - sd.soldOffline;
      if (rem <= sd.safetyStock) {
        showToast(`Tertahan Stok Aman (Safety Stock ${sd.safetyStock} pcs) — mencegah overselling!`, 'warning');
        return;
      }
      if (channel === 'shopee') sd.soldShopee += 1;
      if (channel === 'tiktok') sd.soldTiktok += 1;
      if (channel === 'web') sd.soldWeb += 1;
      if (channel === 'offline') sd.soldOffline += 1;
      showToast(`Terjual 1 pcs di ${channel} — stok serentak diperbarui di semua kanal.`);
    }
    saveState(); renderWorkspace();
  }

  function submitSafetyStock(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.sharedStockDemo.safetyStock = Math.max(0, Number(fd.get('safetyStock')) || 0);
    state.sharedStockDemo.quotas.shopee = Number(fd.get('qShopee')) || 0;
    state.sharedStockDemo.quotas.tiktok = Number(fd.get('qTiktok')) || 0;
    const qRem = Number(fd.get('qWeb')) || 0;
    state.sharedStockDemo.quotas.web = Math.round(qRem * 0.65);
    state.sharedStockDemo.quotas.offline = qRem - state.sharedStockDemo.quotas.web;
    ui.openPanels[`${ui.activeMenu}:${ui.subTab}:0`] = false;
    saveState(); renderWorkspace();
    showToast('Aturan stok aman & kuota kanal berhasil disimpan.');
  }

  function retrySyncLog(id) {
    const log = state.syncLogs.find(l => l.id === id);
    if (!log) return;
    log.status = 'Berhasil';
    log.time = 'Baru saja';
    log.message = 'Sinkronisasi ulang berhasil — stok kembali selaras';
    saveState(); renderWorkspace();
    showToast(`${log.channel} berhasil disinkron ulang!`);
  }

  function syncSingleChannel(id) {
    const ch = state.salesChannels.find(c => c.id === id);
    if (!ch) return;
    if (ch.status !== 'Manual') {
      ch.status = 'Terhubung';
      ch.lastSync = 'Baru saja';
    }
    saveState(); renderWorkspace();
    showToast(`Kanal ${ch.name} selesai diperiksa.`);
  }

  // KASIR (POS)
  function setPosLocation(loc) { ui.posLocation = loc; renderWorkspace(); }
  function setPosPayment(method) { ui.posPayment = method; renderWorkspace(); }

  function addToPosCart(sku) {
    const prod = state.skuList.find(s => s.sku === sku);
    if (!prod) return;
    const existing = ui.posCart.find(c => c.sku === sku);
    if (existing) existing.qty += 1;
    else ui.posCart.push({ sku: prod.sku, name: `${prod.name} (${prod.color} · ${prod.size})`, price: prod.priceStore, image: prod.image || 'assets/img/products/aziza-tunik-cream.jpg', qty: 1 });
    renderWorkspace();
  }

  function submitPosProduct(e) {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const name = String(fd.get('name')).trim();
    const color = String(fd.get('color')).trim();
    const size = String(fd.get('size')).trim().toUpperCase();
    const category = fd.get('category') || "Women's Wear";
    const price = Number(fd.get('price')) || 299000;
    const stock = Math.max(0, Number(fd.get('stock')) || 0);
    const presetImg = fd.get('presetImage') || 'assets/img/products/aziza-tunik-cream.jpg';
    const fileInput = form.querySelector('input[name="photoFile"]');
    const file = fileInput && fileInput.files && fileInput.files[0];

    const finalize = (imageSrc) => {
      const pfx = name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'PRD';
      const cfx = color.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'CLR';
      let sku = `${pfx}-${cfx}-${size}`;
      if (state.skuList.some(x => x.sku === sku)) sku = `${sku}-${Math.floor(10 + Math.random() * 89)}`;

      state.skuList.unshift({
        sku, name, category, collection: 'Raya Collections', color, size, stock,
        hpp: Math.round(price * 0.42),
        priceShopee: price, priceTiktok: Math.max(0, price - 5000), priceWeb: Math.max(0, price - 15000), priceStore: price,
        bin: 'A-02-03', image: imageSrc,
        history: [`+${stock} Ditambahkan dari Kasir (POS)`]
      });
      ui.openPanels[`${ui.activeMenu}:${ui.subTab}:0`] = false;
      saveState(); renderWorkspace();
      showToast(`Produk "${name}" (${sku}) berhasil ditambahkan ke katalog!`);
    };

    if (file && typeof FileReader !== 'undefined') {
      const reader = new FileReader();
      reader.onload = () => finalize(reader.result);
      reader.onerror = () => finalize(presetImg);
      reader.readAsDataURL(file);
    } else {
      finalize(presetImg);
    }
  }

  function changePosQty(sku, delta) {
    const item = ui.posCart.find(c => c.sku === sku);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) ui.posCart = ui.posCart.filter(c => c.sku !== sku);
    renderWorkspace();
  }

  function clearPosCart() { ui.posCart = []; renderWorkspace(); }

  function checkoutPos() {
    if (ui.posCart.length === 0) { showToast('Keranjang masih kosong.', 'warning'); return; }
    const total = ui.posCart.reduce((s, i) => s + i.price * i.qty, 0);
    const totalQty = ui.posCart.reduce((s, i) => s + i.qty, 0);
    const summary = ui.posCart.map(i => `${i.name} × ${i.qty}`).join(', ');

    // Deduct SKU stock & sync to Toko Bandung / Event Sold!
    ui.posCart.forEach(item => {
      const s = state.skuList.find(x => x.sku === item.sku);
      if (s && s.stock >= item.qty) s.stock -= item.qty;
    });
    if (ui.posLocation === 'Toko Bandung') {
      const wh = state.warehouses.find(w => w.id === 'WH-STR-BDG');
      if (wh && wh.totalPcs >= totalQty) wh.totalPcs -= totalQty;
    } else {
      state.activeEvent.soldQty += totalQty;
    }

    const id = `POS-2612-0${state.posTransactions.length + 1}`;
    state.posTransactions.unshift({ id, location: ui.posLocation, items: summary, total, method: ui.posPayment, time: 'Baru saja' });
    ui.posCart = [];
    saveState(); updateNavigationUI(); renderWorkspace();
    showToast(`Pembayaran ${id} (${fmtRp(total)}) berhasil — stok ${ui.posLocation} otomatis diperbarui!`);
  }

  // STOCK OPNAME (DI DALAM GUDANG & EVENT)
  function startNewOpname(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.opnameSession.id = `OPN-2701-0${Math.floor(1 + Math.random() * 9)}`;
    state.opnameSession.location = fd.get('location');
    state.opnameSession.date = fd.get('date');
    const filledBins = state.bins.filter(b => b.sku && b.qty > 0);
    state.opnameSession.items = filledBins.map(b => ({
      sku: b.sku,
      product: `${b.product} (${b.color} · ${b.size})`,
      bin: b.id,
      systemQty: b.qty,
      physicalQty: b.qty,
      status: 'Sesuai'
    }));
    ui.openPanels[`${ui.activeMenu}:${ui.subTab}:0`] = false;
    saveState(); renderWorkspace();
    showToast(`Sesi ${state.opnameSession.id} di ${state.opnameSession.location} dimulai (${state.opnameSession.items.length} item dari rak).`);
  }

  function updateOpnameQty(idx, val) {
    const item = state.opnameSession.items[idx];
    if (!item) return;
    item.physicalQty = Math.max(0, Number(val) || 0);
    item.status = item.physicalQty === item.systemQty ? 'Sesuai' : 'Selisih';
    saveState(); renderWorkspace();
  }

  function applyOpnameAdjustments() {
    const diffs = state.opnameSession.items.filter(i => i.physicalQty !== i.systemQty);
    if (diffs.length === 0) { showToast('Semua stok sudah sesuai, tidak ada selisih.', 'info'); return; }
    diffs.forEach(i => { i.status = 'Menunggu ACC Owner'; });
    saveState(); renderWorkspace();
    showToast(`${diffs.length} item selisih diajukan untuk persetujuan koreksi stok Owner.`);
  }

  function getState() { return state; }

  // =========================================================================
  // UTILITIES: ALERTS, KAMUS ISTILAH & PRD MODAL, EXPORT CSV, RESET
  // =========================================================================
  function openAlertsModal() {
    const ev = state.activeEvent;
    const evDiff = (ev.sentQty - ev.soldQty - ev.damagedQty) - ev.actualReturnQty;
    const slaUrgent = state.orders.filter(o => o.slaHoursLeft > 0 && o.slaHoursLeft <= 4 && o.status === 'Pesanan Baru').length;
    const slowCap = state.inventoryAgingCore.filter(x => x.ageDays >= 90).reduce((s, x) => s + (x.stock * x.hpp), 0);
    openModal(`
      <div class="modal-head"><h3 class="card-title">Peringatan Penting Hari Ini</h3><button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button></div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="sim-tile is-red flex-between"><div><div class="text-bold">${slaUrgent} Pesanan Mendekati Batas Kirim (&le; 4 jam)</div><div style="font-size:11.5px">Segera proses &amp; cetak resi agar tidak batal otomatis</div></div><button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.closeModal();window.MistyvoriApp.switchMenu('orders','shipping')">Cek</button></div>
        <div class="sim-tile is-red flex-between"><div><div class="text-bold">Selisih Stok Pameran 7 Hari (${evDiff} pcs)</div><div style="font-size:11.5px">Penanggung Jawab: ${esc(ev.pic)}</div></div><button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.closeModal();window.MistyvoriApp.switchMenu('multiwh','event')">Audit</button></div>
        <div class="sim-tile is-amber flex-between"><div><div class="text-bold">Modal Tertahan di Stok Lama (&ge; 90 Hari): ${fmtRp(slowCap)}</div><div style="font-size:11.5px">Cek umur persediaan di Analisis Stok</div></div><button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.closeModal();window.MistyvoriApp.switchMenu('intelligence','capital')">Analisis</button></div>
      </div>
    `, true);
  }

  function openGuideModal() {
    openModal(`
      <div class="modal-head">
        <div><span class="eyebrow">PANDUAN ORANG AWAM &amp; KAMUS ISTILAH</span><h3 class="card-title" style="margin-top:2px">Arti Setiap Menu &amp; Istilah di Mistyvori</h3></div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:12.3px">
        <div class="bento-well"><strong>Ringkasan &amp; Grafik:</strong> Khusus Pemilik melihat total angka &amp; grafik. Terpisah dari form input harian.</div>
        <div class="bento-well"><strong>Pesanan Penjualan:</strong> Tarik pesanan otomatis dari semua marketplace, proses massal, cetak resi massal, pantau batas waktu kirim, dan pembatalan/refund.</div>
        <div class="bento-well"><strong>A. Barang Masuk &amp; QC:</strong> Pesan ke konveksi (PO), terima barang, cek cacat + foto, cetak barcode, dan pantau vendor cacat tertinggi.</div>
        <div class="bento-well"><strong>B. Banyak Gudang &amp; Event:</strong> 7 lokasi penyimpanan, surat jalan transfer antar-gudang via Transit, dan hitung selisih pameran 7 hari.</div>
        <div class="bento-well"><strong>C. Lokasi Rak &amp; Kotak:</strong> Alamat pasti Zona–Rak–Kotak untuk tiap warna &amp; ukuran.</div>
        <div class="bento-well"><strong>D. Ambil, Kemas &amp; Kirim:</strong> Scan ambil lewat HP, cek ulang anti salah ukuran/jumlah, serah ekspedisi &amp; produktivitas staf.</div>
        <div class="bento-well"><strong>E. Retur &amp; Penukaran:</strong> Aturan tukar Mistyvori (maks. 2 hari, video unboxing, biaya Rp25rb/30rb/35rb + selisih harga).</div>
        <div class="bento-well"><strong>F. Analisis Stok &amp; Modal:</strong> Menghitung berapa ratus juta modal tertahan di produk lambat/mati untuk rencana cuci gudang &amp; bundling.</div>
      </div>
      <div class="modal-foot"><span class="text-muted" style="margin-right:auto">PRD Lengkap: <strong class="mono">docs/RENCANA-MENU-DAN-SKENARIO.md</strong></span><button type="button" class="btn btn-obsidian" onclick="window.MistyvoriApp.closeModal()">Paham</button></div>
    `);
  }

  function exportCurrentCSV() {
    let headers = ['Menu', 'Info'], rows = [[ui.activeMenu, 'Data diekspor']], filename = `mistyvori-${ui.activeMenu}.csv`;
    if (ui.activeMenu === 'orders') {
      headers = ['No_Pesanan', 'Kanal', 'Pembeli', 'SKU', 'Produk', 'Qty', 'Total', 'Kurir', 'Resi', 'Status'];
      rows = state.orders.map(o => [o.id, o.channel, o.customer, o.sku, o.product, o.qty, o.total, o.courier, o.awb, o.status]);
    } else if (ui.activeMenu === 'inbound') {
      headers = ['PO', 'Batch', 'Vendor', 'SKU', 'Pesanan', 'Datang', 'Lolos_QC', 'Cacat', 'Kurang', 'Status'];
      rows = state.inboundOrders.map(o => [o.id, o.batchCode, o.vendorName, o.sku, o.poQty, o.receivedQty, o.qcPassedQty, o.qcRejectedQty, o.shortageQty, o.status]);
    } else if (ui.activeMenu === 'intelligence') {
      headers = ['Produk', 'Stok', 'HPP', 'Modal_Tertahan', 'Umur_Hari', 'Kategori', 'Saran'];
      rows = state.inventoryAgingCore.map(x => [x.product, x.stock, x.hpp, x.stock * x.hpp, x.ageDays, x.velocity, x.recommendation]);
    } else if (ui.activeMenu === 'products') {
      headers = ['SKU', 'Produk', 'Kategori', 'Koleksi', 'Warna', 'Ukuran', 'Stok', 'Shopee', 'Web', 'Rak'];
      rows = state.skuList.map(s => [s.sku, s.name, s.category, s.collection, s.color, s.size, s.stock, s.priceShopee, s.priceWeb, s.bin]);
    } else if (ui.activeMenu === 'pos') {
      headers = ['ID', 'Lokasi', 'Item', 'Pembayaran', 'Waktu', 'Total'];
      rows = state.posTransactions.map(t => [t.id, t.location, t.items, t.method, t.time, t.total]);
    }
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    showToast(`File ${filename} berhasil diunduh!`);
  }

  function resetDemoData() {
    state = window.MistyvoriData.getInitialState();
    saveState();
    ui.selectedOrderIds = []; ui.pickFeedback = null; ui.packFeedback = null;
    updateNavigationUI(); renderWorkspace();
    showToast('Seluruh data simulasi direset ke kondisi awal.', 'info');
  }

  function init() {
    const bodyPage = document.body && document.body.getAttribute ? document.body.getAttribute('data-page') : null;
    if (bodyPage && MENU_META[bodyPage]) {
      ui.activeMenu = bodyPage;
      ui.subTab = MENU_META[bodyPage].defaultSub;
    }
    try {
      if (window.location && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab');
        if (tabParam) ui.subTab = tabParam;
      }
    } catch (e) { /* ignore */ }

    if (window.MistyvoriShell) {
      window.MistyvoriShell.renderShell(ui.activeMenu, ui.activeRole, ui.sidebarCollapsed);
    }
    bindShellEvents();
    if (window.MistyvoriAI) window.MistyvoriAI.mount();
    updateNavigationUI();
    renderWorkspace();
  }

  function bindShellEvents() {
    if (window.MistyvoriIcons) window.MistyvoriIcons.hydrateStaticIcons();
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
      searchInput.value = ui.searchQuery || '';
      searchInput.addEventListener('input', e => { ui.searchQuery = e.target.value; renderWorkspace(); });
    }
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) modalRoot.addEventListener('click', e => { if (e.target === modalRoot) closeModal(); });
  }

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      document.getElementById('global-search')?.focus();
    } else if (e.key === 'Escape') {
      closeModal();
      closeRoleMenu();
    }
  });
  document.addEventListener('click', e => {
    const wrap = e.target && e.target.closest ? e.target.closest('.role-switcher-wrap, .profile-card') : null;
    if (!wrap) closeRoleMenu();
  });

  document.addEventListener('DOMContentLoaded', init);

  // =========================================================================
  // AI ACTION EXECUTOR — Shared by Background Auto-Fill & Visual Agent
  // =========================================================================
  function aiFindVendor(query) {
    const q = String(query || '').toLowerCase().trim();
    if (!q) return null;
    return state.vendors.find(v => v.id.toLowerCase() === q || v.name.toLowerCase().includes(q) || q.includes(v.name.toLowerCase())) || null;
  }

  function aiFindCatalog(query) {
    const q = String(query || '').toLowerCase().trim();
    if (!q) return null;
    const exact = state.catalog.find(c => c.sku.toLowerCase() === q);
    if (exact) return exact;
    const words = q.split(/\s+/).filter(Boolean);
    let best = null, bestScore = 0;
    state.catalog.forEach(c => {
      const hay = `${c.name} ${c.color} ${c.size} ${c.sku}`.toLowerCase();
      let score = 0;
      words.forEach(w => { if (hay.includes(w)) score += w.length + 2; });
      if (score > bestScore) { bestScore = score; best = c; }
    });
    return bestScore >= 4 ? best : null;
  }

  function aiFindWarehouse(query) {
    const q = String(query || '').toLowerCase().trim();
    if (!q) return null;
    return state.warehouses.find(w => w.id.toLowerCase() === q || w.name.toLowerCase().includes(q)) || null;
  }

  function aiResolveFormFields(action, fields = {}) {
    if (action === 'create_po') {
      const vendor = aiFindVendor(fields.vendorId || fields.vendorName) || state.vendors.find(v => !v.blacklisted) || state.vendors[0];
      const cat = aiFindCatalog(fields.catalogSku || fields.sku || fields.productName) || state.catalog[0];
      return {
        menu: 'inbound', tab: 'create_po',
        domFields: {
          vendorId: vendor ? vendor.id : '',
          catalogSku: cat ? cat.sku : '',
          poQty: String(Math.max(1, Number(fields.qty || fields.poQty) || 100)),
          collection: String(fields.collection || 'Raya Collections 2027')
        },
        vendor, cat
      };
    }
    if (action === 'create_order') {
      const cat = aiFindCatalog(fields.sku || fields.productName) || state.catalog[0];
      const validChannels = ['Shopee', 'TikTok Shop', 'Tokopedia', 'WhatsApp', 'Instagram', 'Website', 'Toko Offline'];
      const rawCh = String(fields.channel || 'WhatsApp').toLowerCase();
      const channel = validChannels.find(c => c.toLowerCase().includes(rawCh) || rawCh.includes(c.toLowerCase().split(' ')[0])) || 'WhatsApp';
      return {
        menu: 'orders', tab: 'process',
        domFields: {
          channel,
          customer: String(fields.customer || fields.buyerName || 'Pelanggan Baru').trim(),
          sku: cat ? cat.sku : '',
          qty: String(Math.max(1, Number(fields.qty) || 1)),
          courier: String(fields.courier || 'J&T Express')
        },
        cat
      };
    }
    if (action === 'add_vendor') {
      return {
        menu: 'inbound', tab: 'vendors',
        domFields: {
          name: String(fields.name || fields.vendorName || '').trim(),
          city: String(fields.city || 'Bandung').trim(),
          specialty: String(fields.specialty || 'Tunik & Dress').trim(),
          address: String(fields.address || 'Bandung, Jawa Barat').trim(),
          phone: String(fields.phone || '0812-0000-0000').trim()
        }
      };
    }
    if (action === 'cancel_order') {
      const ord = state.orders.find(o => o.id.toLowerCase() === String(fields.orderId || '').toLowerCase() && o.status !== 'Dibatalkan')
        || state.orders.find(o => o.status !== 'Dibatalkan');
      return {
        menu: 'orders', tab: 'cancel',
        domFields: {
          orderId: ord ? ord.id : '',
          reason: String(fields.reason || 'Permintaan pembatalan pelanggan').trim()
        },
        ord
      };
    }
    if (action === 'create_transfer') {
      const fromWh = aiFindWarehouse(fields.fromWh || fields.fromLocation) || state.warehouses.find(w => w.id === 'WH-MAIN') || state.warehouses[0];
      const toWh = aiFindWarehouse(fields.toWh || fields.toLocation) || state.warehouses.find(w => w.id !== fromWh.id && w.id !== 'WH-TRN') || state.warehouses[1];
      const cat = aiFindCatalog(fields.sku || fields.productName) || state.catalog[0];
      return {
        menu: 'multiwh', tab: 'transfer',
        domFields: {
          fromWh: fromWh ? fromWh.id : '',
          toWh: toWh ? toWh.id : '',
          sku: cat ? cat.sku : '',
          sentQty: String(Math.max(1, Number(fields.qty || fields.sentQty) || 10))
        },
        fromWh, toWh, cat
      };
    }
    if (action === 'assign_bin') {
      const binId = String(fields.binId || 'A-01-02').toUpperCase();
      const bin = state.bins.find(b => b.id.toUpperCase() === binId) || state.bins[0];
      const cat = aiFindCatalog(fields.catalogSku || fields.sku || fields.productName) || state.catalog[0];
      return {
        menu: 'locations', tab: 'putaway',
        domFields: {
          binId: bin ? bin.id : 'A-01-02',
          catalogSku: cat ? cat.sku : '',
          qty: String(Math.max(0, Number(fields.qty) || 50)),
          batch: String(fields.batch || 'BTH-2612-AI-01')
        },
        bin, cat
      };
    }
    if (action === 'create_exchange') {
      const cat = aiFindCatalog(fields.newSku || fields.sku || fields.productName) || state.catalog[0];
      const validTypes = ['Penukaran size', 'Penukaran warna', 'Penukaran model'];
      const rawT = String(fields.exchangeType || fields.type || 'size').toLowerCase();
      const exType = rawT.includes('warna') ? validTypes[1] : (rawT.includes('model') ? validTypes[2] : validTypes[0]);
      return {
        menu: 'exchange', tab: 'submit',
        domFields: {
          channel: String(fields.channel || 'Website'),
          customer: String(fields.customer || fields.buyerName || 'Pelanggan Retur').trim(),
          type: exType,
          newSku: cat ? cat.sku : '',
          qty: String(Math.max(1, Number(fields.qty) || 1))
        },
        cat
      };
    }
    return null;
  }

  function aiExecuteAction(action, fields = {}) {
    const resolved = aiResolveFormFields(action, fields);
    if (!resolved) return { ok: false, error: `Aksi "${action}" tidak dikenali.` };

    if (action === 'create_po') {
      const { vendor, cat, domFields } = resolved;
      if (!vendor) return { ok: false, error: 'Vendor tidak ditemukan.' };
      if (vendor.blacklisted) return { ok: false, error: `Vendor ${vendor.name} sedang BLACKLIST! Pilih vendor lain.` };
      const poQty = Number(domFields.poQty) || 100;
      const poId = nextPoNumber();
      state.inboundOrders.unshift({
        id: poId, batchCode: `BTH-2612-${cat.sku.slice(0, 3)}-${poId.slice(-2)}`,
        vendorId: vendor.id, vendorName: vendor.name, sku: cat.sku, productName: cat.name, variant: `${cat.color} · ${cat.size}`,
        collection: domFields.collection, orderDate: formatTodayId(), receivedDate: '-', isoDate: formatTodayIso(),
        poQty, receivedQty: poQty, qcPassedQty: poQty, qcRejectedQty: 0, shortageQty: 0, sellableQty: poQty,
        hppUnit: cat.hpp, targetBin: cat.defaultBin, status: 'Menunggu Barang Datang', inspector: '-', defects: [],
        shortageNote: 'Dibuat otomatis melalui Tanya AI.'
      });
      ui.selectedInboundPoId = poId;
      saveState(); updateNavigationUI(); renderWorkspace();
      return {
        ok: true, menu: 'inbound', tab: 'create_po', recordId: poId,
        summary: `PO ${poId} berhasil diterbitkan!`,
        details: [
          ['Nomor PO', poId],
          ['Konveksi / Vendor', vendor.name],
          ['Produk & SKU', `${cat.name} (${cat.color} · ${cat.size}) · ${cat.sku}`],
          ['Jumlah PO', `${fmt(poQty)} pcs`],
          ['Rak Tujuan', cat.defaultBin]
        ]
      };
    }

    if (action === 'create_order') {
      const { cat, domFields } = resolved;
      const qty = Number(domFields.qty) || 1;
      const nextNo = String(state.orders.length + 1).padStart(3, '0');
      const newId = `MV-2612-${nextNo}`;
      state.orders.unshift({
        id: newId, channel: domFields.channel, customer: domFields.customer, phone: '-',
        sku: cat.sku, product: `${cat.name} (${cat.color} · ${cat.size})`, qty, total: cat.sellPrice * qty,
        status: 'Pesanan Baru', courier: domFields.courier, awb: '', slaHoursLeft: 8.0,
        orderTime: 'Baru saja (Via Tanya AI)', reserved: true, cancelReason: '', refundStatus: '-'
      });
      saveState(); updateNavigationUI(); renderWorkspace();
      return {
        ok: true, menu: 'orders', tab: 'process', recordId: newId,
        summary: `Pesanan ${newId} berhasil disimpan!`,
        details: [
          ['No. Pesanan', newId],
          ['Pembeli', domFields.customer],
          ['Kanal', domFields.channel],
          ['Produk & SKU', `${cat.name} (${cat.color} · ${cat.size}) · ${cat.sku}`],
          ['Jumlah & Total', `${fmt(qty)} pcs · ${fmtRp(cat.sellPrice * qty)}`]
        ]
      };
    }

    if (action === 'add_vendor') {
      const { domFields } = resolved;
      if (!domFields.name) return { ok: false, error: 'Nama vendor belum diisi.' };
      const id = 'VND-' + String(state.vendors.length + 1).padStart(2, '0');
      state.vendors.unshift({
        id, name: domFields.name, city: domFields.city, specialty: domFields.specialty,
        address: domFields.address, phone: domFields.phone, blacklisted: false, blacklistReason: '',
        totalPO: 0, totalReceived: 0, totalPassed: 0, totalRejected: 0, totalShortage: 0
      });
      saveState(); updateNavigationUI(); renderWorkspace();
      return {
        ok: true, menu: 'inbound', tab: 'vendors', recordId: id,
        summary: `Vendor baru ${domFields.name} berhasil ditambahkan!`,
        details: [
          ['Kode Vendor', id],
          ['Nama Konveksi', domFields.name],
          ['Kota / Spesialis', `${domFields.city} · ${domFields.specialty}`],
          ['Alamat', domFields.address],
          ['Nomor HP', domFields.phone]
        ]
      };
    }

    if (action === 'cancel_order') {
      const { ord, domFields } = resolved;
      if (!ord) return { ok: false, error: 'Tidak ada pesanan aktif yang bisa dibatalkan.' };
      ord.status = 'Dibatalkan'; ord.reserved = false; ord.slaHoursLeft = 0;
      ord.cancelReason = domFields.reason; ord.refundStatus = 'Menunggu Refund';
      state.fulfillmentTasks = state.fulfillmentTasks.filter(t => t.orderId !== ord.id);
      saveState(); updateNavigationUI(); renderWorkspace();
      return {
        ok: true, menu: 'orders', tab: 'cancel', recordId: ord.id,
        summary: `Pesanan ${ord.id} berhasil dibatalkan.`,
        details: [['No. Pesanan', ord.id], ['Alasan', domFields.reason], ['Status Stok', 'Reservasi dilepas otomatis']]
      };
    }

    if (action === 'create_transfer') {
      const { fromWh, toWh, cat, domFields } = resolved;
      const qty = Number(domFields.sentQty) || 1;
      if (fromWh.id === toWh.id) return { ok: false, error: 'Lokasi asal dan tujuan tidak boleh sama.' };
      if (fromWh.totalPcs < qty) return { ok: false, error: `Stok di ${fromWh.name} (${fmt(fromWh.totalPcs)} pcs) belum cukup untuk transfer ${fmt(qty)} pcs.` };
      fromWh.totalPcs -= qty;
      const trnWh = state.warehouses.find(w => w.id === 'WH-TRN');
      if (trnWh) trnWh.totalPcs += qty;
      const id = `TRF-2026-0${93 + state.transfers.length}`;
      state.transfers.unshift({
        id, date: 'Baru saja', fromWh: fromWh.id, fromName: fromWh.name.split(' (')[0], toWh: toWh.id, toName: toWh.name.split(' (')[0],
        sku: cat.sku, product: `${cat.name} (${cat.color} · ${cat.size})`, sentQty: qty, receivedQty: null,
        senderPic: 'Via Tanya AI', receiverPic: 'Tim Lokasi Tujuan', status: 'Dalam Perjalanan (Transit)', note: 'Input otomatis melalui Tanya AI'
      });
      saveState(); updateNavigationUI(); renderWorkspace();
      return {
        ok: true, menu: 'multiwh', tab: 'transfer', recordId: id,
        summary: `Transfer ${id} (${fmt(qty)} pcs) masuk ke Transit!`,
        details: [['No. Surat Jalan', id], ['Rute', `${fromWh.name.split(' (')[0]} → ${toWh.name.split(' (')[0]}`], ['Produk', `${cat.sku}`], ['Jumlah', `${fmt(qty)} pcs`]]
      };
    }

    if (action === 'assign_bin') {
      const { bin, cat, domFields } = resolved;
      const qty = Number(domFields.qty) || 0;
      if (qty === 0) {
        bin.sku = null; bin.product = 'Kotak Kosong — Siap Diisi'; bin.color = '-'; bin.size = '-'; bin.qty = 0; bin.batch = '-';
      } else {
        bin.sku = cat.sku; bin.product = cat.name; bin.color = cat.color; bin.size = cat.size; bin.qty = qty; bin.batch = domFields.batch;
      }
      ui.selectedBinId = bin.id;
      saveState(); updateNavigationUI(); renderWorkspace();
      return {
        ok: true, menu: 'locations', tab: 'putaway', recordId: bin.id,
        summary: `Lokasi Rak ${bin.id} berhasil diperbarui!`,
        details: [['Kode Rak', bin.id], ['Produk & SKU', bin.sku ? `${bin.product} (${bin.sku})` : 'Kosong'], ['Jumlah', `${fmt(qty)} pcs`]]
      };
    }

    if (action === 'create_exchange') {
      const { cat, domFields } = resolved;
      const qty = Number(domFields.qty) || 1;
      const feeMap = { 'Penukaran size': 25000, 'Penukaran warna': 30000, 'Penukaran model': 35000 };
      const fee = (feeMap[domFields.type] || 25000) * qty;
      const id = `EXG-2612-0${state.exchanges.length + 1}`;
      state.exchanges.unshift({
        id, orderId: 'MANUAL', channel: domFields.channel, customer: domFields.customer,
        receivedDate: formatTodayIso(), requestDate: formatTodayIso(), daysElapsed: 0, validWindow: true,
        type: domFields.type, qty, serviceFee: fee,
        origSku: cat.sku, origProduct: `${cat.name} (${cat.color} · ${cat.size})`, origPrice: cat.sellPrice,
        newSku: cat.sku, newProduct: `${cat.name} (${cat.color} · ${cat.size})`, newPrice: cat.sellPrice,
        priceDiff: 0, totalCustomerPay: fee, videoProof: 'Menunggu unggah video unboxing', photoProof: '-',
        replacementReserved: true, stage: 'Menunggu Pemeriksaan Barang Kembali', accountingSynced: false, reshipAwb: ''
      });
      const retWh = state.warehouses.find(w => w.id === 'WH-RET');
      if (retWh) retWh.totalPcs += qty;
      saveState(); updateNavigationUI(); renderWorkspace();
      return {
        ok: true, menu: 'exchange', tab: 'submit', recordId: id,
        summary: `Pengajuan ${id} berhasil dibuat!`,
        details: [['No. Pengajuan', id], ['Pelanggan', domFields.customer], ['Jenis', domFields.type], ['Jumlah', `${fmt(qty)} pcs`], ['Biaya Layanan', fmtRp(fee)]]
      };
    }

    return { ok: false, error: 'Aksi tidak didukung.' };
  }

  return {
    switchMenu, switchSubTab, toggleMobileSidebar, toggleSidebarCollapse, closeModal, showToast,
    toggleRoleMenu, setRole,
    syncMarketplaceOrders, submitManualOrder, toggleOrderSelect, toggleSelectAllOrders, selectAllNewOrders, bulkProcessOrders, bulkPrintWaybills, markOrderDelivered, submitCancelOrder,
    recalcInboundPreview, recalcEditInboundModal, selectInboundPo, goToReceivePo, setInboundTableFilter, openEditInboundModal, submitEditInboundModal, deleteInboundPo, deleteDefectEntry, restoreInboundHistory, changeDefectSeverity, submitNewVendor, toggleVendorBlacklist, submitNewPOOnly, selectBarcodePo, openInboundDetail, openBarcodeModal,
    submitTransferForm, openConfirmTransferModal, submitConfirmTransfer, submitEventNumbers,
    selectBin, submitAssignBin,
    verifyPickScan, runPickScan, verifyPackCheck, testPackMismatch, handoverToCourier,
    recalcExchangePreview, submitExchangeForm, advanceExchangeStage,
    submitStockActionPlan,
    setSkuFilter, submitSkuMatrix, openSkuHistory, openSkuPriceModal, submitSkuPrice,
    simSharedSale, submitSafetyStock, retrySyncLog, syncSingleChannel,
    setPosLocation, setPosPayment, addToPosCart, changePosQty, clearPosCart, checkoutPos, submitPosProduct,
    startNewOpname, updateOpnameQty, applyOpnameAdjustments,
    getState, aiExecuteAction, aiResolveFormFields,
    openAlertsModal, openGuideModal, exportCurrentCSV, resetDemoData
  };
})();
