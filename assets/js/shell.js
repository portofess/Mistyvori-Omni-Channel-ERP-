/* ==========================================================================
   Mistyvori Retail — Clean Shared Multi-Page Shell + Role Switcher
   Division-based roles only (no personal names), single-line crisp sidebar
   ========================================================================== */

window.MistyvoriShell = (function () {
  const PAGE_FILES = {
    dashboard: 'dashboard.html',
    orders: 'index.html',
    products: 'produk-stok.html',
    pos: 'kasir.html',
    inbound: 'a-barang-masuk.html',
    multiwh: 'b-banyak-gudang.html',
    locations: 'c-lokasi-rak.html',
    fulfillment: 'd-ambil-kemas-kirim.html',
    exchange: 'e-retur-penukaran.html',
    intelligence: 'f-analisis-stok.html',
    finance: 'keuangan.html'
  };

  // Division / Role definitions (4 core roles + Semua Akses, NO personal names)
  const ROLES = [
    {
      id: 'all',
      code: 'SM',
      label: 'Semua Akses',
      short: 'Semua',
      color: '#18181B',
      home: 'orders',
      menus: ['dashboard', 'orders', 'products', 'pos', 'inbound', 'multiwh', 'locations', 'fulfillment', 'exchange', 'intelligence', 'finance']
    },
    {
      id: 'owner',
      code: 'OW',
      label: 'Owner',
      short: 'Owner',
      color: '#141414',
      home: 'dashboard',
      menus: ['dashboard', 'products', 'intelligence', 'multiwh', 'finance']
    },
    {
      id: 'sales',
      code: 'PN',
      label: 'Penjualan',
      short: 'Penjualan',
      color: '#F45D2F',
      home: 'orders',
      menus: ['orders', 'products', 'pos', 'exchange', 'locations']
    },
    {
      id: 'warehouse',
      code: 'GD',
      label: 'Gudang',
      short: 'Gudang',
      color: '#3F3F46',
      home: 'fulfillment',
      menus: ['products', 'inbound', 'multiwh', 'locations', 'fulfillment']
    },
    {
      id: 'event',
      code: 'EV',
      label: 'Tim Event',
      short: 'Event',
      color: '#EA580C',
      home: 'pos',
      menus: ['pos', 'multiwh', 'locations']
    }
  ];

  function getRoleObj(roleId) {
    return ROLES.find(r => r.id === roleId) || ROLES[0];
  }

  function renderShell(activePage, activeRoleId = 'all', isCollapsed = false) {
    const root = document.getElementById('app-root');
    if (!root) return;

    const role = getRoleObj(activeRoleId);
    const can = key => role.menus.includes(key);
    const ico = (name, size = 16) => (window.MistyvoriIcons ? window.MistyvoriIcons.icon(name, size) : '');
    const navCls = key => (key === activePage ? 'nav-item is-active' : 'nav-item');
    const mobCls = key => (key === activePage ? 'mobile-nav-btn is-active' : 'mobile-nav-btn');

    const mainLinks = [
      can('dashboard') ? `<a href="${PAGE_FILES.dashboard}" data-nav="dashboard" class="${navCls('dashboard')}" title="Dashboard">${ico('bar-chart-3', 17)}<span class="nav-label truncate">Dashboard</span></a>` : '',
      can('orders') ? `<a href="${PAGE_FILES.orders}" data-nav="orders" class="${navCls('orders')}" title="Pesanan">${ico('shopping-bag', 17)}<span class="nav-label truncate">Pesanan</span><span id="badge-orders" class="nav-counter is-coral num">3</span></a>` : '',
      can('products') ? `<a href="${PAGE_FILES.products}" data-nav="products" class="${navCls('products')}" title="Produk & Stok">${ico('tag', 17)}<span class="nav-label truncate">Produk &amp; Stok</span></a>` : '',
      can('finance') ? `<a href="${PAGE_FILES.finance}" data-nav="finance" class="${navCls('finance')}" title="Keuangan">${ico('landmark', 17)}<span class="nav-label truncate">Keuangan</span><span class="nav-counter">Soon</span></a>` : ''
    ].filter(Boolean).join('');

    const posLinks = can('pos')
      ? `<a href="${PAGE_FILES.pos}" data-nav="pos" class="${navCls('pos')}" title="Kasir (POS)">${ico('credit-card', 17)}<span class="nav-label truncate">Kasir</span></a>`
      : '';

    const warehouseLinks = [
      can('inbound') ? `<a href="${PAGE_FILES.inbound}" data-nav="inbound" class="${navCls('inbound')}" title="Barang Masuk">${ico('package-check', 17)}<span class="nav-label truncate">Barang Masuk</span></a>` : '',
      can('multiwh') ? `<a href="${PAGE_FILES.multiwh}" data-nav="multiwh" class="${navCls('multiwh')}" title="Gudang & Event">${ico('warehouse', 17)}<span class="nav-label truncate">Gudang &amp; Event</span><span id="badge-variance" class="nav-counter is-danger num">-5</span></a>` : '',
      can('locations') ? `<a href="${PAGE_FILES.locations}" data-nav="locations" class="${navCls('locations')}" title="Lokasi Rak">${ico('grid-3x3', 17)}<span class="nav-label truncate">Lokasi Rak</span></a>` : '',
      can('fulfillment') ? `<a href="${PAGE_FILES.fulfillment}" data-nav="fulfillment" class="${navCls('fulfillment')}" title="Kemas & Kirim">${ico('truck', 17)}<span class="nav-label truncate">Kemas &amp; Kirim</span><span id="badge-fulfill" class="nav-counter num">4</span></a>` : '',
      can('exchange') ? `<a href="${PAGE_FILES.exchange}" data-nav="exchange" class="${navCls('exchange')}" title="Retur & Tukar">${ico('repeat', 17)}<span class="nav-label truncate">Retur &amp; Tukar</span><span id="badge-exchange" class="nav-counter num">2</span></a>` : '',
      can('intelligence') ? `<a href="${PAGE_FILES.intelligence}" data-nav="intelligence" class="${navCls('intelligence')}" title="Analisis Stok">${ico('wallet', 17)}<span class="nav-label truncate">Analisis Stok</span></a>` : ''
    ].filter(Boolean).join('');

    root.innerHTML = `
      <svg width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true">
        <defs>
          <pattern id="coralHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="8" fill="#F45D2F" />
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,255,255,0.44)" stroke-width="2.5" />
          </pattern>
          <pattern id="blushHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="9" height="9" fill="rgba(244,93,47,0.06)" />
            <line x1="0" y1="0" x2="0" y2="9" stroke="rgba(244,93,47,0.42)" stroke-width="1.8" />
          </pattern>
        </defs>
      </svg>

      <div class="app-outer">
        <div id="app-frame" class="app-frame${isCollapsed ? ' is-sidebar-collapsed' : ''}">

          <div id="mobile-sidebar-overlay" class="mobile-overlay" onclick="window.MistyvoriApp.toggleMobileSidebar(false)"></div>

          <aside id="app-sidebar" class="sidebar">
            <div>
              <div class="workspace-card">
                <div class="workspace-brand-logo">
                  <img src="assets/img/mistyvori-logo.png" alt="Mistyvori" class="brand-logo-img" />
                  <div class="workspace-sub nav-label truncate">${role.label}</div>
                </div>
                <button type="button" id="sidebar-collapse-btn" class="icon-btn-sm" onclick="window.MistyvoriApp.toggleSidebarCollapse()" title="${isCollapsed ? 'Perluas Menu' : 'Perkecil Menu'}" aria-label="${isCollapsed ? 'Perluas Menu' : 'Perkecil Menu'}">
                  ${ico(isCollapsed ? 'chevrons-right' : 'chevrons-left', 14)}
                </button>
              </div>

              ${mainLinks ? `
                <div class="nav-section">
                  <div class="nav-section-label">Utama</div>
                  <nav class="nav-list">${mainLinks}</nav>
                </div>
              ` : ''}

              ${posLinks ? `
                <div class="nav-section">
                  <div class="nav-section-label">Kasir</div>
                  <nav class="nav-list">${posLinks}</nav>
                </div>
              ` : ''}

              ${warehouseLinks ? `
                <div class="nav-section">
                  <div class="nav-section-label">Gudang</div>
                  <nav class="nav-list">${warehouseLinks}</nav>
                </div>
              ` : ''}

              <div class="nav-section">
                <div class="nav-section-label">Lainnya</div>
                <nav class="nav-list">
                  <button type="button" onclick="window.MistyvoriApp.openGuideModal()" class="nav-item" title="Kamus Istilah">
                    ${ico('file-text', 17)}
                    <span class="nav-label truncate">Kamus Istilah</span>
                  </button>
                  <button type="button" onclick="window.MistyvoriApp.resetDemoData()" class="nav-item" title="Reset Data">
                    ${ico('rotate-ccw', 17)}
                    <span class="nav-label truncate">Reset Data</span>
                  </button>
                </nav>
              </div>
            </div>

            <div class="sidebar-footer">
              <button type="button" class="profile-card" style="width:100%;text-align:left;cursor:pointer" onclick="window.MistyvoriApp.toggleRoleMenu(event)" title="Ganti Peran (${role.label})">
                <div class="workspace-brand">
                  <div class="avatar-sq" style="background:${role.color}">${role.code}</div>
                  <div class="nav-label truncate">
                    <div style="font-size:12.5px;font-weight:700;color:#141414" class="truncate">${role.label}</div>
                    <div style="font-size:10.5px;color:#71717A" class="truncate">Ganti peran</div>
                  </div>
                </div>
                <span class="profile-btn nav-label" style="background:#F6F6F7;color:#52525B">
                  ${ico('arrow-left-right', 13)}
                </span>
              </button>
            </div>
          </aside>

          <div class="main-col">
            <header class="topbar">
              <div class="topbar-left">
                <button type="button" class="mobile-menu-btn" onclick="window.MistyvoriApp.toggleMobileSidebar(true)" aria-label="Menu">
                  ${ico('menu', 17)}
                </button>
                <div class="search-wrap">
                  <span class="search-ico">${ico('search', 15)}</span>
                  <input id="global-search" class="search-input" type="text" placeholder="Cari pesanan, produk, SKU, vendor..." />
                  <span class="kbd-chip hide-sm">⌘ K</span>
                </div>
              </div>

              <div class="topbar-right">
                <!-- Role Switcher (Overlapping division badges — no personal names) -->
                <div class="role-switcher-wrap">
                  <button type="button" class="role-trigger" onclick="window.MistyvoriApp.toggleRoleMenu(event)" aria-label="Ganti Peran">
                    <span class="role-stack hide-sm">
                      <span class="avatar-circle" style="background:#141414">OW</span>
                      <span class="avatar-circle" style="background:#F45D2F">PN</span>
                      <span class="avatar-circle" style="background:#3F3F46">GD</span>
                    </span>
                    <span class="role-active-label">
                      <span class="role-dot" style="background:${role.color}"></span>
                      ${role.short}
                    </span>
                  </button>

                  <div id="role-menu" class="role-menu" role="menu">
                    <div class="role-menu-head">Pilih Peran</div>
                    ${ROLES.map(r => `
                      <button type="button" class="role-option ${r.id === role.id ? 'is-active' : ''}" onclick="window.MistyvoriApp.setRole('${r.id}')">
                        <span class="role-opt-badge" style="background:${r.color}">${r.code}</span>
                        <span class="role-opt-label">${r.label}</span>
                        <span class="role-opt-count num">${r.menus.length} menu</span>
                      </button>
                    `).join('')}
                  </div>
                </div>

                <div class="v-divider hide-sm"></div>

                <button type="button" class="bell-btn" onclick="window.MistyvoriApp.openAlertsModal()" title="Notifikasi">
                  ${ico('bell', 16)}
                  <span class="bell-dot"></span>
                </button>
                <button type="button" class="btn btn-coral" onclick="window.MistyvoriApp.exportCurrentCSV()">
                  ${ico('download', 14)}
                  <span>Export</span>
                </button>
              </div>
            </header>

            <section class="page-header">
              <div>
                <h1 id="page-title" class="page-title"></h1>
                <p id="page-subtitle" class="page-subtitle"></p>
              </div>
            </section>

            <main id="workspace-root" class="workspace"></main>
          </div>
        </div>
      </div>

      <nav class="mobile-bottom-nav" aria-label="Navigasi Mobile">
        <a href="${PAGE_FILES[role.menus[0] || 'orders']}" class="${mobCls(role.menus[0])}">${ico('bar-chart-3', 14)} Utama</a>
        ${role.menus[1] ? `<a href="${PAGE_FILES[role.menus[1]]}" class="${mobCls(role.menus[1])}">${ico('package-check', 14)} Kerja</a>` : ''}
        <button type="button" class="mobile-nav-btn" onclick="window.MistyvoriApp.toggleRoleMenu(event)">${ico('users', 14)} ${role.short}</button>
      </nav>

      <div id="modal-root" class="modal-backdrop">
        <div id="modal-card" class="modal-card"></div>
      </div>
      <div id="toast-root" class="toast-root"></div>
    `;
  }

  return { PAGE_FILES, ROLES, getRoleObj, renderShell };
})();
