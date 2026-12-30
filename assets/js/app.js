/* ==========================================================================
   Mistyvori IRS — Warehouse Management System (Modules A, B & C)
   100% Self-Contained Styling & Inline SVG Icons (Zero External CDN)
   ========================================================================== */

window.MistyvoriApp = (function () {
  const STORAGE_KEY = 'mistyvori_wms_state_v1';

  let state = loadState();
  let ui = {
    activeTab: 'inbound',
    searchQuery: '',
    inboundStatusFilter: 'ALL',
    selectedWarehouseId: 'ALL',
    selectedZone: 'ALL',
    selectedBinId: 'A-01-02',
    activePickingIndex: 0,
    lastScanFeedback: null
  };

  function ico(name, size = 15, extra = '') {
    return window.MistyvoriIcons ? window.MistyvoriIcons.icon(name, size, extra) : '';
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) { /* ignore */ }
    return window.MistyvoriData.getInitialState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
  }

  function fmt(n) {
    return new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0));
  }

  function fmtRp(n) {
    return 'Rp' + new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0));
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[m]);
  }

  function showToast(message, type = 'success') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const dotClass = type === 'error' ? 'background:#fff' : type === 'info' ? 'background:#F45D2F' : 'background:#22C55E';
    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;
    toast.innerHTML = `<span style="width:8px;height:8px;border-radius:9999px;${dotClass};flex-shrink:0"></span><span>${esc(message)}</span>`;
    root.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function toggleMobileSidebar(open) {
    const aside = document.getElementById('app-sidebar');
    const overlay = document.getElementById('mobile-sidebar-overlay');
    if (!aside || !overlay) return;
    aside.classList.toggle('is-open', !!open);
    overlay.classList.toggle('is-open', !!open);
  }

  // =========================================================================
  // MODAL CONTROLS
  // =========================================================================
  function openModal(html, small = false) {
    const root = document.getElementById('modal-root');
    const card = document.getElementById('modal-card');
    card.className = small ? 'modal-card is-sm' : 'modal-card';
    card.innerHTML = html;
    root.classList.add('is-open');
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.classList.remove('is-open');
  }

  // =========================================================================
  // NAVIGATION & HEADER SYNC
  // =========================================================================
  const TAB_META = {
    inbound: {
      eyebrow: 'MODULE 02 · SUB-MODUL A',
      title: 'Inbound Management',
      subtitle: 'Purchase Order, penerimaan barang, pencocokan PO vs datang, Quality Control, dokumentasi cacat, barcode & evaluasi vendor.',
      ctaLabel: 'Input PO & QC'
    },
    multiwh: {
      eyebrow: 'MODULE 02 · SUB-MODUL B',
      title: 'Multi-Warehouse & Event Stock',
      subtitle: '7 lokasi gudang & toko terintegrasi, dokumen transfer wajib via Transit, serta rekonsiliasi stok pameran/event 7 hari.',
      ctaLabel: 'Buat Transfer Stok'
    },
    locations: {
      eyebrow: 'MODULE 02 · SUB-MODUL C',
      title: 'Warehouse Location Management',
      subtitle: 'Pemetaan alamat spesifik Zona–Rak–Bin, putaway stok hasil QC, serta panduan pengambilan real-time untuk smartphone/handheld scanner.',
      ctaLabel: 'Assign / Pindah Bin'
    }
  };

  function switchTab(tab) {
    ui.activeTab = tab;
    toggleMobileSidebar(false);
    updateNavigationUI();
    renderWorkspace();
  }

  function updateNavigationUI() {
    const meta = TAB_META[ui.activeTab];
    document.getElementById('module-eyebrow').textContent = meta.eyebrow;
    document.getElementById('page-title').textContent = meta.title;
    document.getElementById('page-subtitle').textContent = meta.subtitle;
    document.getElementById('primary-obsidian-cta-label').textContent = meta.ctaLabel;

    document.querySelectorAll('[data-nav]').forEach(el => el.classList.toggle('is-active', el.dataset.nav === ui.activeTab));
    document.querySelectorAll('[data-pill]').forEach(el => el.classList.toggle('is-active', el.dataset.pill === ui.activeTab));
    document.querySelectorAll('[data-mobile-nav]').forEach(el => el.classList.toggle('is-active', el.dataset.mobileNav === ui.activeTab));

    const badgeInbound = document.getElementById('badge-inbound');
    const badgeVar = document.getElementById('badge-variance');
    const badgeBins = document.getElementById('badge-bins');
    if (badgeInbound) badgeInbound.textContent = state.inboundOrders.length;
    if (badgeBins) badgeBins.textContent = state.bins.length;
    if (badgeVar) {
      const ev = state.activeEvent;
      const expected = ev.sentQty - ev.soldQty - ev.damagedQty;
      const variance = expected - ev.actualReturnQty;
      badgeVar.textContent = variance > 0 ? `-${variance}` : '0';
      badgeVar.className = variance > 0 ? 'nav-counter is-danger num' : 'nav-counter is-success num';
    }
  }

  function triggerContextAction() {
    if (ui.activeTab === 'inbound') openInboundModal();
    else if (ui.activeTab === 'multiwh') openTransferModal();
    else openAssignBinModal();
  }

  function renderWorkspace() {
    const root = document.getElementById('workspace-root');
    if (!root) return;
    if (ui.activeTab === 'inbound') root.innerHTML = renderInboundView();
    else if (ui.activeTab === 'multiwh') root.innerHTML = renderMultiWarehouseView();
    else root.innerHTML = renderLocationsView();
  }

  // =========================================================================
  // VIEW A: INBOUND MANAGEMENT
  // =========================================================================
  function renderInboundView() {
    const q = ui.searchQuery.trim().toLowerCase();
    const filteredOrders = state.inboundOrders.filter(o => {
      const matchesStatus = ui.inboundStatusFilter === 'ALL' || o.status === ui.inboundStatusFilter;
      const matchesQ = !q || [o.id, o.batchCode, o.vendorName, o.sku, o.productName, o.collection].join(' ').toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });

    const totals = state.inboundOrders.reduce((acc, o) => {
      acc.po += o.poQty; acc.rec += o.receivedQty; acc.pass += o.qcPassedQty; acc.rej += o.qcRejectedQty; acc.short += o.shortageQty;
      return acc;
    }, { po: 0, rec: 0, pass: 0, rej: 0, short: 0 });

    const overallPassRate = totals.rec > 0 ? ((totals.pass / totals.rec) * 100).toFixed(1) : '0.0';
    const overallRecRate = totals.po > 0 ? ((totals.rec / totals.po) * 100).toFixed(1) : '0.0';
    const overallDefectRate = totals.rec > 0 ? ((totals.rej / totals.rec) * 100).toFixed(1) : '0.0';

    const sim = state.inboundOrders[0];
    const simPassPct = sim.receivedQty > 0 ? ((sim.qcPassedQty / sim.receivedQty) * 100).toFixed(1) : '0.0';

    const rankedVendors = [...state.vendors].map(v => {
      const defectRate = v.totalReceived > 0 ? (v.totalRejected / v.totalReceived) * 100 : 0;
      const shortageRate = v.totalPO > 0 ? (v.totalShortage / v.totalPO) * 100 : 0;
      return { ...v, defectRate, shortageRate, issueRate: defectRate + shortageRate };
    }).sort((a, b) => b.issueRate - a.issueRate);

    const worstVendor = rankedVendors[0];

    return `
      <!-- Row 1: 1 Coral Hero KPI + Paired 3-Way Split KPI Card -->
      <div class="bento-row grid-12">
        <div class="span-4 card-hero-coral">
          <div class="flex-between" style="align-items:flex-start">
            <div>
              <div style="font-size:12.5px;font-weight:600;opacity:0.95">Stok Siap Dijual (Lolos QC)</div>
              <div style="font-size:11px;opacity:0.78;margin-top:2px">Terverifikasi masuk Main Warehouse</div>
            </div>
            <span class="hero-icon-badge">${ico('shield-check', 17)}</span>
          </div>
          <div style="margin-top:18px">
            <div>
              <span class="hero-kpi-val num">${fmt(totals.pass)}</span>
              <span class="hero-kpi-unit">pcs</span>
            </div>
            <div class="flex-between" style="margin-top:12px;font-size:11.5px">
              <span class="hero-pill num">↑ ${overallPassRate}% Pass Rate</span>
              <span style="opacity:0.85" class="num">dari ${fmt(totals.rec)} diterima</span>
            </div>
          </div>
        </div>

        <div class="span-8 bento-card no-pad paired-kpi">
          <div class="paired-kpi-col">
            <div class="paired-kpi-body flex-between" style="align-items:flex-start">
              <div>
                <div class="kpi-label">Total PO Produksi</div>
                <div class="kpi-val num">${fmt(totals.po)}</div>
                <div class="kpi-sub-row">
                  <span class="badge badge-green num">${overallRecRate}%</span>
                  <span>barang diterima</span>
                </div>
              </div>
              <div class="mini-bars">
                <div class="mini-bar-track"><div class="mini-bar-fill" style="height:86%;background:#F45D2F"></div></div>
                <div class="mini-bar-track"><div class="mini-bar-fill" style="height:66%;background:#F78966"></div></div>
                <div class="mini-bar-track"><div class="mini-bar-fill" style="height:46%;background:#FBB69F"></div></div>
              </div>
            </div>
            <button type="button" class="paired-kpi-foot" onclick="window.MistyvoriApp.openInboundModal()">
              Buat PO Baru ${ico('arrow-right', 13)}
            </button>
          </div>

          <div class="paired-kpi-col">
            <div class="paired-kpi-body">
              <div class="flex-between">
                <span class="kpi-label">Total Reject QC</span>
                <span class="kpi-icon-circle is-red">${ico('alert-octagon', 15)}</span>
              </div>
              <div class="kpi-val num">${fmt(totals.rej)} <span class="kpi-val-unit">pcs</span></div>
              <div class="kpi-sub-row">
                <span class="badge badge-red num">${overallDefectRate}% defect</span>
                <span>→ Reject Area</span>
              </div>
            </div>
            <button type="button" class="paired-kpi-foot" onclick="window.MistyvoriApp.openInboundDetail('${sim.id}')">
              Lihat Bukti Cacat ${ico('arrow-right', 13)}
            </button>
          </div>

          <div class="paired-kpi-col">
            <div class="paired-kpi-body">
              <div class="flex-between">
                <span class="kpi-label">Kekurangan Kirim</span>
                <span class="kpi-icon-circle is-amber">${ico('package-minus', 15)}</span>
              </div>
              <div class="kpi-val num">${fmt(totals.short)} <span class="kpi-val-unit">pcs</span></div>
              <div class="kpi-sub-row">
                <span class="badge badge-amber">PO vs Datang</span>
                <span>Klaim AP Vendor</span>
              </div>
            </div>
            <button type="button" class="paired-kpi-foot" onclick="document.getElementById('vendor-scorecard-panel').scrollIntoView({behavior:'smooth'})">
              Audit Vendor ${ico('arrow-right', 13)}
            </button>
          </div>
        </div>
      </div>

      <!-- Row 2: Simulasi PO 1.000 -> 990 -> 965 / 25 / 10 + Concentric QC Gauge -->
      <div class="bento-row grid-12">
        <div class="span-8 bento-card">
          <div class="card-head">
            <div>
              <div class="flex-row flex-wrap">
                <h2 class="card-title">Simulasi Penerimaan &amp; Pencocokan PO Aktif</h2>
                <span class="badge badge-coral num">${esc(sim.id)}</span>
              </div>
              <p class="card-desc">${esc(sim.productName)} (${esc(sim.variant)}) · Vendor: <strong style="color:#141414">${esc(sim.vendorName)}</strong> · Batch <span class="mono" style="color:#141414;font-weight:600">${esc(sim.batchCode)}</span></p>
            </div>
            <div class="flex-row">
              <button type="button" class="btn btn-sm btn-outline" onclick="window.MistyvoriApp.openBarcodeModal('${sim.id}')">
                ${ico('barcode', 14)} Barcode Batch
              </button>
              <button type="button" class="btn btn-sm btn-obsidian" onclick="window.MistyvoriApp.openInboundDetail('${sim.id}')">
                ${ico('clipboard-check', 14)} Detail QC &amp; Cacat
              </button>
            </div>
          </div>

          <div class="bento-row grid-6" style="gap:10px;margin-bottom:14px">
            <div class="sim-tile">
              <div class="sim-tile-label">PO Produksi</div>
              <div class="sim-tile-val num">${fmt(sim.poQty)}</div>
              <div class="sim-tile-sub">Target pesanan</div>
            </div>
            <div class="sim-tile">
              <div class="sim-tile-label">Barang Diterima</div>
              <div class="sim-tile-val num">${fmt(sim.receivedQty)}</div>
              <div class="sim-tile-sub num">${((sim.receivedQty / sim.poQty) * 100).toFixed(1)}% dari PO</div>
            </div>
            <div class="sim-tile is-green">
              <div class="sim-tile-label">Lolos QC</div>
              <div class="sim-tile-val num">${fmt(sim.qcPassedQty)}</div>
              <div class="sim-tile-sub num">${simPassPct}% layak jual</div>
            </div>
            <div class="sim-tile is-red">
              <div class="sim-tile-label">Reject</div>
              <div class="sim-tile-val num">${fmt(sim.qcRejectedQty)}</div>
              <div class="sim-tile-sub">→ Reject Area</div>
            </div>
            <div class="sim-tile is-amber">
              <div class="sim-tile-label">Kurang Kirim</div>
              <div class="sim-tile-val num">${fmt(sim.shortageQty)}</div>
              <div class="sim-tile-sub">PO − Diterima</div>
            </div>
            <div class="sim-tile is-dark">
              <div class="sim-tile-label">Stok Siap Dijual</div>
              <div class="sim-tile-val num">${fmt(sim.sellableQty)}</div>
              <div class="sim-tile-sub" style="color:#FF8A65">Bin ${esc(sim.targetBin)}</div>
            </div>
          </div>

          <div class="bento-well">
            <div class="flex-between flex-wrap" style="font-size:11.5px;margin-bottom:8px">
              <span class="text-bold">Proporsi Hasil Inspeksi Batch ${esc(sim.batchCode)}</span>
              <span class="text-muted num">Lolos QC <strong style="color:#141414">${fmt(sim.qcPassedQty)}</strong> · Reject <strong class="text-red">${fmt(sim.qcRejectedQty)}</strong> · Kurang <strong class="text-amber">${fmt(sim.shortageQty)}</strong></span>
            </div>
            <div class="progress-track hatch-track-neutral">
              <div class="progress-fill-coral" style="width:${(sim.qcPassedQty / sim.poQty * 100).toFixed(2)}%" title="Lolos QC: ${sim.qcPassedQty} pcs"></div>
              <div class="progress-fill-dark" style="width:${(sim.qcRejectedQty / sim.poQty * 100).toFixed(2)}%" title="Reject: ${sim.qcRejectedQty} pcs"></div>
            </div>
            <div class="legend-row">
              <span class="legend-item"><span class="dot dot-coral"></span>Stok Siap Dijual (${(sim.qcPassedQty / sim.poQty * 100).toFixed(1)}%)</span>
              <span class="legend-item"><span class="dot dot-dark"></span>Reject QC (${(sim.qcRejectedQty / sim.poQty * 100).toFixed(1)}%)</span>
              <span class="legend-item"><span class="dot hatch-track-neutral" style="border:1px solid #D4D4D8"></span>Kekurangan Kirim (${(sim.shortageQty / sim.poQty * 100).toFixed(1)}%)</span>
            </div>
          </div>
        </div>

        <div class="span-4 bento-card" style="display:flex;flex-direction:column;justify-content:space-between">
          <div class="flex-between">
            <h2 class="card-title">Performa Kualitas QC</h2>
            <span class="badge badge-neutral">Des 2026</span>
          </div>
          <div class="gauge-wrap">
            ${window.MistyvoriCharts.renderConcentricGauge(Number(overallPassRate), Number(overallRecRate), 'QC Pass Rate', 'Rata-rata Lolos QC')}
          </div>
          <div class="bento-well" style="display:flex;flex-direction:column;gap:8px;font-size:12px">
            <div class="flex-between">
              <span class="flex-row" style="color:#52525B"><span style="width:12px;height:4px;border-radius:99px;background:#F45D2F;display:inline-block"></span>Tingkat Lolos QC</span>
              <span class="text-bold num">${overallPassRate}%</span>
            </div>
            <div class="flex-between">
              <span class="flex-row" style="color:#52525B"><span style="width:12px;height:4px;border-radius:99px;background:#F9B8A0;display:inline-block"></span>Ketepatan Qty PO</span>
              <span class="text-bold num">${overallRecRate}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 3: Vendor Scorecard Hatched Bar Chart + Inbound Trend Band Chart -->
      <div id="vendor-scorecard-panel" class="bento-row grid-12">
        <div class="span-6 bento-card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Vendor Tingkat Cacat &amp; Kurang Tertinggi</h2>
              <p class="card-desc">Reject QC (arsir coral) &amp; Kurang Kirim (kapsul obsidian)</p>
            </div>
            <div class="flex-row" style="font-size:11px;color:#52525B;font-weight:600">
              <span class="legend-item"><span class="dot dot-coral"></span>Reject %</span>
              <span class="legend-item"><span class="dot dot-dark"></span>Kurang %</span>
            </div>
          </div>

          <div class="chart-well">
            ${window.MistyvoriCharts.renderVendorScorecardChart(rankedVendors)}
          </div>

          <div class="alert-strip">
            <div class="flex-row" style="min-width:0;gap:10px">
              <span class="alert-strip-icon">${ico('alert-triangle', 16)}</span>
              <div class="truncate">
                <div style="font-size:12px;font-weight:700;color:#991B1B" class="truncate">Perhatian Tertinggi: ${esc(worstVendor.name)}</div>
                <div style="font-size:11px;color:#B91C1C" class="num">Reject ${worstVendor.defectRate.toFixed(1)}% (${worstVendor.totalRejected} pcs) · Kurang ${worstVendor.shortageRate.toFixed(1)}% (${worstVendor.totalShortage} pcs)</div>
              </div>
            </div>
            <span class="badge badge-red num" style="background:#fff;border:1px solid #FBCACA">${worstVendor.issueRate.toFixed(1)}% Isu</span>
          </div>
        </div>

        <div class="span-6 bento-card" style="display:flex;flex-direction:column;justify-content:space-between">
          <div>
            <div class="card-head">
              <div>
                <h2 class="card-title">Tren Volume PO vs Lolos QC (6 Bulan)</h2>
                <p class="card-desc">Pita arsir menunjukkan gap antara PO produksi dan unit siap jual</p>
              </div>
              <span class="badge badge-green num">Stabil ≥ 94%</span>
            </div>

            <div class="chart-well" style="margin-bottom:12px">
              ${window.MistyvoriCharts.renderInboundBandChart(state.inboundTrend)}
            </div>
          </div>

          <div class="bento-row grid-3" style="gap:8px;margin-bottom:0">
            ${rankedVendors.slice(0, 3).map((v, i) => `
              <div style="border:1px solid #ECECEF;border-radius:12px;padding:9px 11px;background:#FAFAFB">
                <div class="flex-between" style="font-size:11px">
                  <span class="text-bold truncate">#${i + 1} ${esc(v.name.split(' ').slice(0, 2).join(' '))}</span>
                  <span class="text-bold num ${v.issueRate >= 7 ? 'text-red' : 'text-amber'}">${v.issueRate.toFixed(1)}%</span>
                </div>
                <div class="text-muted num" style="font-size:10.5px;margin-top:3px">Rej ${v.totalRejected} · Krg ${v.totalShortage}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Row 4: Full Purchase Orders & Batch Table -->
      <div class="bento-card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Daftar Purchase Order, Penerimaan &amp; Batch Produksi</h2>
            <p class="card-desc">Klik "Detail QC" untuk melihat dokumentasi cacat &amp; foto, atau "Barcode" untuk cetak label batch</p>
          </div>
          <div class="filter-pills">
            ${['ALL', 'QC Selesai', 'QC Selesai (Selisih)', 'Perlu Klaim Vendor'].map(st => `
              <button type="button" onclick="window.MistyvoriApp.setInboundFilter('${st}')" class="filter-pill ${ui.inboundStatusFilter === st ? 'is-active' : ''}">
                ${st === 'ALL' ? 'Semua Status' : st}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>PO &amp; Batch</th>
                <th>Vendor / Konveksi</th>
                <th>Produk &amp; SKU</th>
                <th class="text-right">PO</th>
                <th class="text-right">Diterima</th>
                <th class="text-right">Lolos QC</th>
                <th class="text-right">Reject</th>
                <th class="text-right">Kurang</th>
                <th>Status</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${filteredOrders.length === 0 ? `
                <tr><td colspan="10" class="text-center text-muted" style="padding:36px">Tidak ada data PO/Batch yang cocok dengan pencarian Anda.</td></tr>
              ` : filteredOrders.map(o => {
                const badgeCls = o.status === 'QC Selesai' ? 'badge-green' : o.status === 'Perlu Klaim Vendor' ? 'badge-red' : 'badge-amber';
                return `
                  <tr>
                    <td>
                      <div class="text-bold num">${esc(o.id)}</div>
                      <div class="mono text-muted" style="font-size:11px;margin-top:2px">${esc(o.batchCode)}</div>
                    </td>
                    <td>
                      <div class="text-semi">${esc(o.vendorName)}</div>
                      <div class="text-muted" style="font-size:11px">Tgl Terima: ${esc(o.receivedDate)}</div>
                    </td>
                    <td>
                      <div class="text-semi">${esc(o.productName)} <span class="text-muted">(${esc(o.variant)})</span></div>
                      <div class="text-muted" style="font-size:11px;margin-top:2px"><span class="mono text-bold" style="color:#141414">${esc(o.sku)}</span> · Bin ${esc(o.targetBin)}</div>
                    </td>
                    <td class="text-right num">${fmt(o.poQty)}</td>
                    <td class="text-right text-semi num">${fmt(o.receivedQty)}</td>
                    <td class="text-right text-bold text-green num">${fmt(o.qcPassedQty)}</td>
                    <td class="text-right text-semi num ${o.qcRejectedQty > 0 ? 'text-red' : 'text-muted'}">${fmt(o.qcRejectedQty)}</td>
                    <td class="text-right text-semi num ${o.shortageQty > 0 ? 'text-amber' : 'text-muted'}">${fmt(o.shortageQty)}</td>
                    <td><span class="badge ${badgeCls}">${esc(o.status)}</span></td>
                    <td class="text-right" style="white-space:nowrap">
                      <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.openInboundDetail('${o.id}')" style="margin-right:4px">Detail QC</button>
                      <button type="button" class="btn btn-xs btn-coral-soft" onclick="window.MistyvoriApp.openBarcodeModal('${o.id}')">Barcode</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // VIEW B: MULTI-WAREHOUSE MANAGEMENT & EVENT STOCK RECONCILIATION
  // =========================================================================
  function renderMultiWarehouseView() {
    const ev = state.activeEvent;
    const expectedReturn = Math.max(0, ev.sentQty - ev.soldQty - ev.damagedQty);
    const variance = expectedReturn - ev.actualReturnQty;
    const sellThrough = ev.sentQty > 0 ? ((ev.soldQty / ev.sentQty) * 100).toFixed(1) : '0.0';
    const returnAccuracy = expectedReturn > 0 ? Math.min(100, (ev.actualReturnQty / expectedReturn) * 100).toFixed(1) : '100.0';

    const totalStockAll = state.warehouses.reduce((s, w) => s + w.totalPcs, 0);
    const inTransitWh = state.warehouses.find(w => w.id === 'WH-TRN');
    const pendingTransfers = state.transfers.filter(t => t.status === 'In Transit').length;

    const q = ui.searchQuery.trim().toLowerCase();
    const filteredTransfers = state.transfers.filter(t => {
      const matchWh = ui.selectedWarehouseId === 'ALL' || t.fromWh === ui.selectedWarehouseId || t.toWh === ui.selectedWarehouseId;
      const matchQ = !q || [t.id, t.fromName, t.toName, t.sku, t.product, t.senderPic, t.receiverPic, t.status].join(' ').toLowerCase().includes(q);
      return matchWh && matchQ;
    });

    return `
      <!-- Row 1: 4 Summary KPIs (1 Coral Hero + 3 Neutral Cards) -->
      <div class="bento-row grid-4">
        <div class="card-hero-coral" style="min-height:142px">
          <div class="flex-between">
            <span style="font-size:12.5px;font-weight:600;opacity:0.94">Total Stok 7 Lokasi</span>
            <span class="hero-icon-badge" style="width:32px;height:32px">${ico('boxes', 16)}</span>
          </div>
          <div>
            <div><span class="hero-kpi-val num" style="font-size:31px">${fmt(totalStockAll)}</span><span class="hero-kpi-unit">pcs</span></div>
            <div class="flex-row" style="margin-top:10px;font-size:11px">
              <span class="hero-pill">7 Lokasi Aktif</span>
              <span style="opacity:0.86">Real-time sync</span>
            </div>
          </div>
        </div>

        <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:142px">
          <div class="flex-between">
            <span class="kpi-label">Stok Dalam Transit</span>
            <span class="kpi-icon-circle is-neutral">${ico('truck', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num">${fmt(inTransitWh ? inTransitWh.totalPcs : 0)} <span class="kpi-val-unit">pcs</span></div>
            <div class="kpi-sub-row">
              <span class="badge badge-indigo num">${pendingTransfers} Surat Jalan</span>
              <span>Menunggu konfirmasi</span>
            </div>
          </div>
        </div>

        <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:142px">
          <div class="flex-between">
            <span class="kpi-label">Sell-Through Event (7 Hari)</span>
            <span class="kpi-icon-circle is-green">${ico('trending-up', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num">${sellThrough}%</div>
            <div class="kpi-sub-row num">
              <span class="badge badge-green">${fmt(ev.soldQty)} terjual</span>
              <span>dari ${fmt(ev.sentQty)} dikirim</span>
            </div>
          </div>
        </div>

        <div class="bento-card ${variance > 0 ? 'is-danger-border' : ''}" style="display:flex;flex-direction:column;justify-content:space-between;min-height:142px">
          <div class="flex-between">
            <span class="kpi-label">Selisih Rekonsiliasi Event</span>
            <span class="kpi-icon-circle ${variance > 0 ? 'is-red' : 'is-green'}">${ico('scale', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num ${variance > 0 ? 'text-red' : 'text-green'}">${variance > 0 ? '-' + fmt(variance) : '0'} <span class="kpi-val-unit">pcs</span></div>
            <div class="kpi-sub-row">
              <span class="badge ${variance > 0 ? 'badge-red' : 'badge-green'}">${variance > 0 ? 'Perlu Audit PIC' : 'Seimbang 100%'}</span>
              <span>${esc(ev.pic.split(' ')[0])}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 2: 7 Warehouse Locations Registry -->
      <div class="bento-card" style="margin-bottom:16px">
        <div class="card-head">
          <div>
            <h2 class="card-title">7 Struktur Lokasi Penyimpanan Mistyvori</h2>
            <p class="card-desc">Klik salah satu lokasi untuk memfilter dokumen transfer antar-gudang di bawah</p>
          </div>
          ${ui.selectedWarehouseId !== 'ALL' ? `<button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriApp.selectWarehouseFilter('ALL')">Tampilkan Semua Lokasi ×</button>` : ''}
        </div>

        <div class="bento-row grid-7" style="gap:11px;margin-bottom:0">
          ${state.warehouses.map(w => {
            const pct = Math.min(100, Math.round((w.totalPcs / w.capacity) * 100));
            const isSelected = ui.selectedWarehouseId === w.id;
            const isAlert = w.id === 'WH-EVENT' && variance > 0;
            const barCls = isAlert ? 'progress-fill-red' : w.id === 'WH-MAIN' ? 'progress-fill-coral' : 'progress-fill-dark';
            return `
              <button type="button" onclick="window.MistyvoriApp.selectWarehouseFilter('${w.id}')" class="wh-card ${isSelected ? 'is-selected' : ''}">
                <div>
                  <div class="flex-between">
                    <span class="badge ${w.sellable ? 'badge-neutral' : 'badge-amber'}" style="font-size:10px;padding:2px 7px">${esc(w.category)}</span>
                    ${isAlert ? `<span class="dot dot-red"></span>` : ''}
                  </div>
                  <div class="wh-card-title">${esc(w.name)}</div>
                  <div class="wh-card-desc">${esc(w.fungsi)}</div>
                </div>
                <div class="wh-card-foot">
                  <div class="flex-between">
                    <span class="text-bold num" style="font-size:18px">${fmt(w.totalPcs)}</span>
                    <span class="text-muted num" style="font-size:10.5px">${pct}% cap</span>
                  </div>
                  <div class="progress-track progress-track-sm hatch-track-neutral" style="margin-top:6px">
                    <div class="${barCls}" style="width:${pct}%"></div>
                  </div>
                  <div class="text-muted truncate" style="font-size:10.5px;margin-top:6px">PIC: ${esc(w.pic)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Row 3: Dedicated 7-Day Event Stock Reconciliation + Movement Audit Timeline -->
      <div class="bento-row grid-12">
        <div class="span-7 bento-card">
          <div class="card-head">
            <div>
              <div class="flex-row" style="margin-bottom:5px">
                <span class="badge badge-dark">FITUR KHUSUS EVENT</span>
                <span class="text-muted">${esc(ev.duration)}</span>
              </div>
              <h2 class="card-title" style="font-size:16px">${esc(ev.name)}</h2>
              <p class="card-desc">Lokasi: ${esc(ev.location)} · Penanggung Jawab: <strong style="color:#141414">${esc(ev.pic)}</strong></p>
            </div>
            <button type="button" class="btn btn-sm btn-outline" onclick="window.MistyvoriApp.openEventEditorModal()">
              ${ico('sliders-horizontal', 14)} Simulasi Ubah Angka
            </button>
          </div>

          <div class="bento-row grid-3" style="gap:10px;margin-bottom:14px">
            <div class="sim-tile">
              <div class="sim-tile-label">Stok Dikirim ke Event</div>
              <div class="sim-tile-val num">${fmt(ev.sentQty)}</div>
              <div class="sim-tile-sub">Ref: ${esc(ev.transferRef)}</div>
            </div>
            <div class="sim-tile is-green">
              <div class="sim-tile-label">Terjual Selama Event</div>
              <div class="sim-tile-val num">${fmt(ev.soldQty)}</div>
              <div class="sim-tile-sub num">Sell-through ${sellThrough}%</div>
            </div>
            <div class="sim-tile is-amber">
              <div class="sim-tile-label">Barang Rusak</div>
              <div class="sim-tile-val num">${fmt(ev.damagedQty)}</div>
              <div class="sim-tile-sub">Masuk Reject Area</div>
            </div>
            <div class="sim-tile">
              <div class="sim-tile-label">Seharusnya Kembali</div>
              <div class="sim-tile-val num">${fmt(expectedReturn)}</div>
              <div class="sim-tile-sub num">${fmt(ev.sentQty)} − ${fmt(ev.soldQty)} − ${fmt(ev.damagedQty)}</div>
            </div>
            <div class="sim-tile">
              <div class="sim-tile-label">Aktual Kembali</div>
              <div class="sim-tile-val num">${fmt(ev.actualReturnQty)}</div>
              <div class="sim-tile-sub num">Akurasi ${returnAccuracy}%</div>
            </div>
            <div class="sim-tile ${variance > 0 ? 'is-solid-red' : 'is-solid-green'}">
              <div class="sim-tile-label">Selisih Stok</div>
              <div class="sim-tile-val num">${variance > 0 ? fmt(variance) + ' pcs' : '0 pcs'}</div>
              <div class="sim-tile-sub">${variance > 0 ? 'Kurang saat kembali' : 'Rekonsiliasi bersih'}</div>
            </div>
          </div>

          <div class="bento-well" style="margin-bottom:14px">
            <div class="flex-between" style="font-size:11.5px;margin-bottom:8px">
              <span class="text-bold">Alokasi Akhir Stok Event (${fmt(ev.sentQty)} pcs)</span>
              <span class="text-muted num">Kembali ${fmt(ev.actualReturnQty)} / ${fmt(expectedReturn)} pcs</span>
            </div>
            <div class="progress-track hatch-track-neutral">
              <div class="progress-fill-coral" style="width:${(ev.soldQty / ev.sentQty * 100).toFixed(2)}%"></div>
              <div class="progress-fill-dark" style="width:${(ev.actualReturnQty / ev.sentQty * 100).toFixed(2)}%"></div>
              <div class="progress-fill-amber" style="width:${(ev.damagedQty / ev.sentQty * 100).toFixed(2)}%"></div>
            </div>
            <div class="legend-row">
              <span class="legend-item"><span class="dot dot-coral"></span>Terjual (${fmt(ev.soldQty)})</span>
              <span class="legend-item"><span class="dot dot-dark"></span>Aktual Kembali (${fmt(ev.actualReturnQty)})</span>
              <span class="legend-item"><span class="dot dot-amber"></span>Rusak (${fmt(ev.damagedQty)})</span>
              <span class="legend-item"><span class="dot dot-red"></span>Selisih (${fmt(Math.max(0, variance))})</span>
            </div>
          </div>

          ${variance > 0 ? `
            <div class="audit-box">
              <div class="flex-between flex-wrap">
                <span style="font-size:12.5px;font-weight:700;color:#991B1B" class="flex-row">${ico('alert-triangle', 15)} Rincian Audit Selisih Stok (${fmt(variance)} pcs) &amp; PIC</span>
                <span class="text-bold text-red num" style="font-size:11.5px">Estimasi HPP: ${fmtRp(ev.missingBreakdown.reduce((s, m) => s + m.missingQty * m.hpp, 0))}</span>
              </div>
              ${ev.missingBreakdown.map(m => `
                <div class="audit-row">
                  <div>
                    <div><span class="mono text-bold">${esc(m.sku)}</span> <span style="color:#52525B;margin-left:4px">${esc(m.product)}</span></div>
                    <div class="text-muted" style="font-size:11px;margin-top:2px">${esc(m.lastLog)}</div>
                  </div>
                  <div class="text-right">
                    <span class="badge badge-red num">-${m.missingQty} pcs</span>
                    <div class="text-muted" style="font-size:10.5px;margin-top:3px">PIC: <strong style="color:#141414">${esc(m.pic)}</strong></div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="sim-tile is-green" style="font-size:12.5px;font-weight:600">
              ✓ Rekonsiliasi Event 100% seimbang — seluruh stok kembali sesuai catatan POS &amp; barang rusak.
            </div>
          `}
        </div>

        <div class="span-5 bento-card" style="display:flex;flex-direction:column;justify-content:space-between">
          <div>
            <div class="card-head">
              <div>
                <h2 class="card-title">Riwayat Pergerakan Stok Event</h2>
                <p class="card-desc">Audit trail lengkap dengan catatan PIC setiap tahapan</p>
              </div>
              <span class="kpi-icon-circle is-neutral">${ico('history', 15)}</span>
            </div>

            <ol class="timeline">
              ${ev.movementHistory.map(h => {
                const dotBg = h.type === 'variance' ? '#DC2626' : h.type === 'sale' ? '#F45D2F' : h.type === 'damage' ? '#F59E0B' : '#18181B';
                const badgeCls = h.type === 'variance' ? 'badge-red' : h.type === 'sale' ? 'badge-coral' : 'badge-neutral';
                return `
                  <li class="timeline-item">
                    <span class="timeline-dot" style="background:${dotBg}"></span>
                    <div class="flex-between">
                      <span class="text-muted num" style="font-size:11px">${esc(h.time)}</span>
                      <span class="badge ${badgeCls} num">${esc(h.delta)}</span>
                    </div>
                    <div class="text-semi" style="margin-top:3px;font-size:12.5px">${esc(h.action)}</div>
                    <div class="flex-between text-muted" style="font-size:11px;margin-top:2px">
                      <span>PIC: <strong style="color:#52525B">${esc(h.actor)}</strong></span>
                      <span class="mono" style="font-size:10.5px">${esc(h.ref)}</span>
                    </div>
                  </li>
                `;
              }).join('')}
            </ol>
          </div>

          <div style="margin-top:16px;padding-top:12px;border-top:1px solid #F0F0F2" class="gauge-wrap">
            ${window.MistyvoriCharts.renderConcentricGauge(Number(sellThrough), Number(returnAccuracy), 'Event Performance', 'Sell-Through Event')}
          </div>
        </div>
      </div>

      <!-- Row 4: Mandatory Transfer Documents Table -->
      <div class="bento-card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Dokumen Transfer Antar-Gudang &amp; Konfirmasi Penerimaan</h2>
            <p class="card-desc">Setiap perpindahan wajib memiliki surat jalan; stok masuk lokasi <strong>Transit</strong> hingga penerima mengonfirmasi</p>
          </div>
          <button type="button" class="btn btn-sm btn-obsidian" onclick="window.MistyvoriApp.openTransferModal()">
            ${ico('arrow-left-right', 14)} Buat Dokumen Transfer
          </button>
        </div>

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Transfer</th>
                <th>Rute Perpindahan</th>
                <th>SKU &amp; Barang</th>
                <th class="text-right">Kirim</th>
                <th class="text-right">Terima</th>
                <th>PIC Pengirim / Penerima</th>
                <th>Status</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${filteredTransfers.map(t => {
                const isTransit = t.status === 'In Transit';
                const isDiff = t.status.includes('Selisih');
                const dotCls = isTransit ? 'dot-amber' : isDiff ? 'dot-red' : 'dot-green';
                return `
                  <tr>
                    <td>
                      <div class="text-bold num">${esc(t.id)}</div>
                      <div class="text-muted num" style="font-size:11px">${esc(t.date)}</div>
                    </td>
                    <td>
                      <div class="flex-row text-semi">${esc(t.fromName)} <span class="text-coral">${ico('arrow-right', 13)}</span> ${esc(t.toName)}</div>
                      <div class="text-muted" style="font-size:11px;margin-top:2px">${esc(t.note)}</div>
                    </td>
                    <td>
                      <div class="mono text-bold" style="font-size:11.5px">${esc(t.sku)}</div>
                      <div class="text-muted">${esc(t.product)}</div>
                    </td>
                    <td class="text-right text-semi num">${fmt(t.sentQty)}</td>
                    <td class="text-right text-semi num ${t.receivedQty === null ? 'text-muted' : t.receivedQty < t.sentQty ? 'text-red' : 'text-green'}">
                      ${t.receivedQty === null ? 'Menunggu' : fmt(t.receivedQty)}
                    </td>
                    <td style="font-size:11.5px">
                      <div class="text-semi">${esc(t.senderPic)}</div>
                      <div class="text-muted">→ ${esc(t.receiverPic)}</div>
                    </td>
                    <td>
                      <span class="flex-row text-semi" style="font-size:12px"><span class="dot ${dotCls}"></span>${esc(t.status)}</span>
                    </td>
                    <td class="text-right">
                      ${isTransit
                        ? `<button type="button" class="btn btn-xs btn-coral" onclick="window.MistyvoriApp.openConfirmTransferModal('${t.id}')">Konfirmasi Terima</button>`
                        : `<span class="text-muted">Terkonfirmasi</span>`}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // VIEW C: WAREHOUSE LOCATION MANAGEMENT (ZONA - RAK - BIN & HANDHELD PICKER)
  // =========================================================================
  function renderLocationsView() {
    const q = ui.searchQuery.trim().toLowerCase();
    const filteredBins = state.bins.filter(b => {
      const matchZone = ui.selectedZone === 'ALL' || b.zone === ui.selectedZone;
      const matchQ = !q || [b.id, b.zone, b.rack, b.bin, b.sku || '', b.product, b.color, b.size, b.batch].join(' ').toLowerCase().includes(q);
      return matchZone && matchQ;
    });

    const totalQty = state.bins.reduce((s, b) => s + b.qty, 0);
    const totalCap = state.bins.reduce((s, b) => s + b.capacity, 0);
    const occPct = totalCap > 0 ? Math.round((totalQty / totalCap) * 100) : 0;
    const occupiedBins = state.bins.filter(b => b.qty > 0).length;
    const emptyBins = state.bins.length - occupiedBins;

    const selectedBin = state.bins.find(b => b.id === ui.selectedBinId) || state.bins[0];
    const activePick = state.pickingTasks[ui.activePickingIndex] || state.pickingTasks[0];
    const completedPicks = state.pickingTasks.filter(p => p.status === 'Terverifikasi').length;

    const zoneMap = {};
    filteredBins.forEach(b => {
      if (!zoneMap[b.zone]) zoneMap[b.zone] = {};
      if (!zoneMap[b.zone][b.rack]) zoneMap[b.zone][b.rack] = [];
      zoneMap[b.zone][b.rack].push(b);
    });

    function getHeatClass(qty, cap) {
      if (qty === 0) return 'heat-0';
      const r = qty / cap;
      if (r < 0.4) return 'heat-1';
      if (r < 0.68) return 'heat-2';
      if (r < 0.88) return 'heat-3';
      return 'heat-4';
    }

    return `
      <!-- Row 1: 4 Location KPIs -->
      <div class="bento-row grid-4">
        <div class="card-hero-coral" style="min-height:136px">
          <div class="flex-between">
            <span style="font-size:12.5px;font-weight:600;opacity:0.94">Okupansi Rak Main Warehouse</span>
            <span class="hero-icon-badge" style="width:32px;height:32px">${ico('layers', 16)}</span>
          </div>
          <div>
            <div class="hero-kpi-val num" style="font-size:32px">${occPct}%</div>
            <div class="flex-row" style="margin-top:10px;font-size:11px">
              <span class="hero-pill num">${fmt(totalQty)} pcs</span>
              <span style="opacity:0.86">kapasitas ${fmt(totalCap)}</span>
            </div>
          </div>
        </div>

        <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:136px">
          <div class="flex-between">
            <span class="kpi-label">Total Alamat Bin Terpetakan</span>
            <span class="kpi-icon-circle is-neutral">${ico('map-pin', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num">${occupiedBins} <span class="kpi-val-unit">/ ${state.bins.length} Bin</span></div>
            <div class="kpi-sub-row">
              <span class="badge badge-green num">${emptyBins} Bin Kosong</span>
              <span>Siap putaway</span>
            </div>
          </div>
        </div>

        <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:136px">
          <div class="flex-between">
            <span class="kpi-label">Zona Penyimpanan Aktif</span>
            <span class="kpi-icon-circle is-neutral">${ico('layout-grid', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num">3 <span class="kpi-val-unit">Zona (A · B · C)</span></div>
            <div class="kpi-sub-row">A: Women · B: Tunik/Koko · C: Scarf/Kids</div>
          </div>
        </div>

        <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:136px">
          <div class="flex-between">
            <span class="kpi-label">Antrean Handheld Picking</span>
            <span class="kpi-icon-circle is-coral">${ico('scan-barcode', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num">${completedPicks} <span class="kpi-val-unit">/ ${state.pickingTasks.length} Order</span></div>
            <div class="kpi-sub-row">
              <span class="badge badge-coral">Zero Wrong-Size</span>
              <span>Validasi scan</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 2: Interactive Zone-Rack-Bin Map + Handheld Scanner Simulator -->
      <div class="bento-row grid-12">
        <div class="span-7 bento-card" style="display:flex;flex-direction:column;justify-content:space-between">
          <div>
            <div class="card-head">
              <div>
                <h2 class="card-title">Peta Penyimpanan Zona – Rak – Bin</h2>
                <p class="card-desc">Klik bin untuk inspeksi SKU, pindah rak, atau putaway dari QC</p>
              </div>
              <div class="filter-pills">
                ${['ALL', 'A', 'B', 'C'].map(z => `
                  <button type="button" onclick="window.MistyvoriApp.selectZoneFilter('${z}')" class="filter-pill ${ui.selectedZone === z ? 'is-active' : ''}">
                    ${z === 'ALL' ? 'Semua Zona' : 'Zona ' + z}
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="bento-well flex-between flex-wrap" style="padding:9px 12px;margin-bottom:14px;font-size:11px;color:#71717A">
              <span class="text-bold" style="color:#141414">Intensitas Okupansi Bin:</span>
              <div class="flex-row flex-wrap" style="gap:10px">
                <span class="legend-item"><span class="heat-0" style="width:12px;height:12px;border-radius:4px;display:inline-block"></span>Kosong</span>
                <span class="legend-item"><span class="heat-1" style="width:12px;height:12px;border-radius:4px;display:inline-block"></span>&lt;40%</span>
                <span class="legend-item"><span class="heat-2" style="width:12px;height:12px;border-radius:4px;display:inline-block"></span>40–68%</span>
                <span class="legend-item"><span class="heat-3" style="width:12px;height:12px;border-radius:4px;display:inline-block"></span>68–88%</span>
                <span class="legend-item"><span class="heat-4" style="width:12px;height:12px;border-radius:4px;display:inline-block"></span>Penuh</span>
              </div>
            </div>

            ${Object.keys(zoneMap).sort().map(zone => `
              <div class="zone-box">
                <div class="flex-between">
                  <span class="flex-row text-bold" style="font-size:12px">
                    <span class="zone-badge">${zone}</span>
                    Zona ${zone} ${zone === 'A' ? '— Women’s Tunik & Dress' : zone === 'B' ? '— Tunik Cream, Koko & Men’s Wear' : '— Scarf, Praying Set & Kids'}
                  </span>
                  <span class="text-muted num">${Object.keys(zoneMap[zone]).length} Rak</span>
                </div>
                ${Object.keys(zoneMap[zone]).sort().map(rack => `
                  <div class="rack-row">
                    <div class="rack-label num">RAK ${rack}</div>
                    <div class="bin-grid">
                      ${zoneMap[zone][rack].sort((a, b) => a.bin.localeCompare(b.bin)).map(bin => {
                        const isSelected = selectedBin && selectedBin.id === bin.id;
                        const isActiveTarget = activePick && activePick.locationCode === bin.id && activePick.status !== 'Terverifikasi';
                        return `
                          <button type="button" onclick="window.MistyvoriApp.selectBin('${bin.id}')" class="bin-tile ${getHeatClass(bin.qty, bin.capacity)} ${isSelected ? 'is-selected' : ''} ${isActiveTarget ? 'pulse-coral' : ''}">
                            <div class="flex-between" style="font-size:11px;font-weight:700">
                              <span class="num">Bin ${bin.bin}</span>
                              <span class="num">${bin.qty}</span>
                            </div>
                            <div class="mono text-bold truncate" style="font-size:10.5px;margin-top:4px">${bin.sku || 'KOSONG'}</div>
                            <div class="truncate" style="font-size:9.8px;opacity:0.82">${bin.sku ? bin.color + ' · ' + bin.size : 'Siap Putaway'}</div>
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `).join('')}
              </div>
            `).join('')}
          </div>

          ${selectedBin ? `
            <div class="bin-inspector">
              <div class="flex-row" style="gap:12px">
                <div class="coord-chip">
                  <div style="font-size:9.5px;opacity:0.65;text-transform:uppercase">Koordinat</div>
                  <div class="mono text-bold num" style="font-size:15px">${esc(selectedBin.id)}</div>
                </div>
                <div>
                  <div class="text-bold" style="font-size:13.5px">${selectedBin.sku ? esc(selectedBin.product) + ' (' + esc(selectedBin.color) + ' · ' + esc(selectedBin.size) + ')' : 'Bin Kosong — Tersedia untuk Putaway'}</div>
                  <div class="text-muted num" style="margin-top:2px">
                    SKU: <strong class="mono" style="color:#141414">${esc(selectedBin.sku || '-')}</strong> · Batch: ${esc(selectedBin.batch)} · Stok: <strong style="color:#141414">${fmt(selectedBin.qty)} / ${fmt(selectedBin.capacity)} pcs</strong>
                  </div>
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-coral" onclick="window.MistyvoriApp.openAssignBinModal('${selectedBin.id}')">
                ${selectedBin.sku ? 'Update / Pindah Stok' : 'Isi Bin (Putaway)'}
              </button>
            </div>
          ` : ''}
        </div>

        <!-- Handheld Scanner Picker Simulator -->
        <div class="span-5 bento-card" style="background:#FCFCFD">
          <div class="card-head">
            <div>
              <h2 class="card-title">Simulasi Handheld / Smartphone Picker</h2>
              <p class="card-desc">Instruksi lokasi rak otomatis + validasi scan barcode</p>
            </div>
            <span class="badge badge-dark">${ico('smartphone', 12)} Live Scanner</span>
          </div>

          <div class="handheld-frame">
            <div class="flex-between" style="padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid #F0F0F2;font-size:11.5px">
              <span class="text-bold">Mistyvori WMS Mobile</span>
              <span class="flex-row text-green text-semi"><span class="dot dot-green"></span>Scanner Siap</span>
            </div>

            <div class="filter-pills" style="margin-bottom:12px">
              ${state.pickingTasks.map((p, idx) => `
                <button type="button" onclick="window.MistyvoriApp.selectPickingTask(${idx})" class="filter-pill ${idx === ui.activePickingIndex ? 'is-active' : ''}" style="${idx !== ui.activePickingIndex && p.status === 'Terverifikasi' ? 'background:#E7F7EE;color:#15803D' : ''}">
                  ${esc(p.orderId)} ${p.status === 'Terverifikasi' ? '✓' : ''}
                </button>
              `).join('')}
            </div>

            <div class="handheld-target">
              <div class="flex-between" style="font-size:11px;margin-bottom:8px">
                <span style="opacity:0.8">Order <strong style="color:#fff">${esc(activePick.orderId)}</strong> · ${esc(activePick.channel)}</span>
                <span class="badge" style="background:${activePick.status === 'Terverifikasi' ? '#16A34A' : '#F45D2F'};color:#fff;font-size:10px">${esc(activePick.status)}</span>
              </div>
              <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.65">Instruksi Lokasi Pengambilan</div>
              <div class="coord-grid">
                <div class="coord-cell">
                  <div style="font-size:10px;opacity:0.68">ZONA</div>
                  <div class="coord-val num" style="color:#FF8A65">${esc(activePick.zone)}</div>
                </div>
                <div class="coord-cell">
                  <div style="font-size:10px;opacity:0.68">RAK</div>
                  <div class="coord-val num">${esc(activePick.rack)}</div>
                </div>
                <div class="coord-cell">
                  <div style="font-size:10px;opacity:0.68">BIN</div>
                  <div class="coord-val num">${esc(activePick.bin)}</div>
                </div>
              </div>
            </div>

            <div class="bento-well flex-between" style="margin-bottom:12px">
              <div>
                <div class="text-bold" style="font-size:13px">${esc(activePick.product)}</div>
                <div class="text-muted" style="margin-top:2px">${esc(activePick.variant)} · SKU <strong class="mono" style="color:#141414">${esc(activePick.sku)}</strong></div>
              </div>
              <div style="background:#fff;border:1px solid #E4E4E7;border-radius:11px;padding:6px 11px;text-align:center">
                <div style="font-size:9.5px;color:#71717A;text-transform:uppercase">Ambil</div>
                <div class="text-bold text-coral num" style="font-size:15px">${activePick.qty} pcs</div>
              </div>
            </div>

            <form onsubmit="window.MistyvoriApp.handleHandheldScan(event)">
              <div class="flex-row" style="margin-bottom:8px">
                <input id="handheld-scan-input" type="text" class="form-control mono" placeholder="Scan / ketik SKU barcode..." style="height:36px;font-size:12px" />
                <button type="submit" class="btn btn-coral" style="height:36px">Verifikasi</button>
              </div>
              <div class="form-grid-2" style="gap:8px">
                <button type="button" class="btn btn-sm btn-green-soft" onclick="window.MistyvoriApp.simulateScan('${activePick.sku}')">✓ Simulasi Scan Benar</button>
                <button type="button" class="btn btn-sm btn-red-soft" onclick="window.MistyvoriApp.simulateScan('AZT-CRM-XXL-SALAH')">✕ Tes Scan Salah Size</button>
              </div>
            </form>

            ${ui.lastScanFeedback ? `
              <div class="scan-feedback ${ui.lastScanFeedback.ok ? 'ok' : 'err'}">
                ${ico(ui.lastScanFeedback.ok ? 'check-circle-2' : 'x-octagon', 16)}
                <span>${esc(ui.lastScanFeedback.msg)}</span>
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- Row 3: Master SKU-to-Location Table -->
      <div class="bento-card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Direktori Alamat Penyimpanan SKU (Zona · Rak · Bin)</h2>
            <p class="card-desc">Menampilkan lokasi spesifik setiap variasi warna &amp; ukuran produk Mistyvori</p>
          </div>
          <button type="button" class="btn btn-sm btn-obsidian" onclick="window.MistyvoriApp.openAssignBinModal()">
            ${ico('plus', 14)} Assign / Relokasi Bin
          </button>
        </div>

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Produk &amp; Varian</th>
                <th class="text-center">Zona</th>
                <th class="text-center">Rak</th>
                <th class="text-center">Bin</th>
                <th class="text-right">Qty</th>
                <th>Okupansi Bin</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${filteredBins.map(b => {
                const pct = Math.min(100, Math.round((b.qty / b.capacity) * 100));
                return `
                  <tr class="${selectedBin && selectedBin.id === b.id ? 'is-highlighted' : ''}">
                    <td class="mono text-bold">${esc(b.sku || '— KOSONG —')}</td>
                    <td>
                      <div class="flex-row">
                        <span style="width:11px;height:11px;border-radius:9999px;background:${esc(b.colorHex)};border:1px solid rgba(0,0,0,0.16);display:inline-block"></span>
                        <span class="text-semi">${esc(b.product)}</span>
                        ${b.sku ? `<span class="text-muted">(${esc(b.color)} · ${esc(b.size)})</span>` : ''}
                      </div>
                    </td>
                    <td class="text-center"><span class="zone-badge">${esc(b.zone)}</span></td>
                    <td class="text-center text-semi num">${esc(b.rack)}</td>
                    <td class="text-center text-semi num">${esc(b.bin)}</td>
                    <td class="text-right text-bold num">${fmt(b.qty)}</td>
                    <td style="width:170px">
                      <div class="flex-row">
                        <div class="progress-track progress-track-sm hatch-track-neutral" style="flex:1">
                          <div class="${pct > 85 ? 'progress-fill-coral' : 'progress-fill-dark'}" style="width:${pct}%"></div>
                        </div>
                        <span class="text-muted num" style="width:32px;text-align:right">${pct}%</span>
                      </div>
                    </td>
                    <td class="text-right" style="white-space:nowrap">
                      <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.selectBin('${b.id}')" style="margin-right:4px">Sorot</button>
                      <button type="button" class="btn btn-xs btn-coral-soft" onclick="window.MistyvoriApp.openAssignBinModal('${b.id}')">Edit</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // MODALS & HANDLERS — MODULE A
  // =========================================================================
  function setInboundFilter(status) { ui.inboundStatusFilter = status; renderWorkspace(); }

  function openInboundModal() {
    openModal(`
      <div class="modal-head">
        <div>
          <h3 class="card-title" style="font-size:17px">Input Penerimaan PO, QC &amp; Dokumentasi Cacat</h3>
          <p class="card-desc">Otomatis menghitung kekurangan kirim, stok siap jual &amp; memperbarui skor vendor</p>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <form onsubmit="window.MistyvoriApp.submitInboundForm(event)">
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Vendor / Konveksi</label>
            <select name="vendorId" class="form-control" required>
              ${state.vendors.map(v => `<option value="${v.id}">${esc(v.name)} (${esc(v.city)})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Nama Produk</label>
            <input name="productName" class="form-control" required value="Aziza Tunik" />
          </div>
          <div class="form-group">
            <label class="form-label">Kode SKU</label>
            <input name="sku" class="form-control mono" required value="AZT-CRM-LXL" />
          </div>
          <div class="form-group">
            <label class="form-label">Varian &amp; Target Bin</label>
            <div class="form-grid-2" style="gap:8px">
              <input name="variant" class="form-control" required value="Cream · LXL" />
              <select name="targetBin" class="form-control mono">${state.bins.map(b => `<option value="${b.id}">${b.id}</option>`).join('')}</select>
            </div>
          </div>
        </div>

        <div class="bento-well" style="margin:6px 0 14px">
          <div class="text-bold" style="font-size:12px;margin-bottom:10px">Pencocokan Jumlah PO, Datang &amp; QC (Auto-Hitung)</div>
          <div class="form-grid-3">
            <div>
              <label class="form-label">Qty PO Produksi</label>
              <input id="in-po" name="poQty" type="number" min="1" value="500" oninput="window.MistyvoriApp.recalcInboundPreview()" required class="form-control text-bold num" />
            </div>
            <div>
              <label class="form-label">Barang Diterima</label>
              <input id="in-rec" name="receivedQty" type="number" min="0" value="492" oninput="window.MistyvoriApp.recalcInboundPreview()" required class="form-control text-bold num" />
            </div>
            <div>
              <label class="form-label text-red">Reject QC</label>
              <input id="in-rej" name="rejectedQty" type="number" min="0" value="12" oninput="window.MistyvoriApp.recalcInboundPreview()" required class="form-control text-bold text-red num" style="border-color:#FBCACA" />
            </div>
          </div>
          <div id="inbound-calc-preview" class="form-grid-3" style="margin-top:10px;text-align:center;font-size:11.5px">
            <div class="sim-tile is-green text-bold num" style="padding:8px">Siap Jual: 480 pcs</div>
            <div class="sim-tile is-amber text-bold num" style="padding:8px">Kurang Kirim: 8 pcs</div>
            <div class="sim-tile is-red text-bold num" style="padding:8px">Defect Rate: 2.4%</div>
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Kategori Cacat Utama</label>
            <select name="defectCategory" class="form-control">
              <option>Jahitan Lepas / Tidak Rapi</option>
              <option>Noda Minyak / Kain</option>
              <option>Ukuran Tidak Sesuai Spec</option>
              <option>Kancing / Aksesori Hilang</option>
              <option>Warna Belang Antar Panel</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Catatan Barang Cacat / Kurang</label>
            <input name="defectNote" class="form-control" value="Dokumentasi foto dilampirkan tim QC saat receiving" />
          </div>
        </div>

        <div class="modal-foot">
          <button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-coral">Simpan PO &amp; Generate Batch</button>
        </div>
      </form>
    `);
  }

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
        <div class="sim-tile is-green text-bold num" style="padding:8px">Siap Jual: ${fmt(pass)} pcs</div>
        <div class="sim-tile is-amber text-bold num" style="padding:8px">Kurang Kirim: ${fmt(short)} pcs</div>
        <div class="sim-tile is-red text-bold num" style="padding:8px">Defect Rate: ${rate}%</div>
      `;
    }
  }

  function submitInboundForm(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const poQty = Number(fd.get('poQty'));
    const receivedQty = Number(fd.get('receivedQty'));
    const rejectedQty = Number(fd.get('rejectedQty'));
    if (rejectedQty > receivedQty) {
      showToast('Jumlah Reject tidak boleh melebihi Barang Diterima!', 'error');
      return;
    }

    const vendor = state.vendors.find(v => v.id === fd.get('vendorId')) || state.vendors[0];
    const qcPassedQty = receivedQty - rejectedQty;
    const shortageQty = Math.max(0, poQty - receivedQty);
    const nextNum = 43 + state.inboundOrders.length;
    const sku = String(fd.get('sku')).trim().toUpperCase();
    const poId = `PO-MV-2026-0${nextNum}`;
    const batchCode = `BTH-2612-${sku.slice(0, 3)}-${String(nextNum).slice(-2)}`;
    const status = (shortageQty > 15 || rejectedQty / Math.max(1, receivedQty) > 0.06)
      ? 'Perlu Klaim Vendor'
      : (shortageQty > 0 || rejectedQty > 0) ? 'QC Selesai (Selisih)' : 'QC Selesai';

    state.inboundOrders.unshift({
      id: poId, batchCode, vendorId: vendor.id, vendorName: vendor.name, sku,
      productName: String(fd.get('productName')).trim(),
      variant: String(fd.get('variant')).trim(),
      collection: 'Raya Collections 2027',
      orderDate: '2026-12-30', receivedDate: '2026-12-30',
      poQty, receivedQty, qcPassedQty, qcRejectedQty: rejectedQty, shortageQty, sellableQty: qcPassedQty,
      hppUnit: 145000, targetBin: fd.get('targetBin'), status, inspector: 'Val · QC Lead',
      defects: rejectedQty > 0 ? [{ category: fd.get('defectCategory'), qty: rejectedQty, disposition: 'Reject Area / Retur Vendor', note: fd.get('defectNote'), photoTag: `IMG_QC_${nextNum}.jpg` }] : [],
      shortageNote: shortageQty > 0 ? `Kekurangan pengiriman ${shortageQty} pcs tercatat otomatis untuk klaim AP vendor.` : 'Pengiriman lengkap sesuai PO.'
    });

    vendor.totalPO += poQty; vendor.totalReceived += receivedQty; vendor.totalPassed += qcPassedQty; vendor.totalRejected += rejectedQty; vendor.totalShortage += shortageQty;
    const mainWh = state.warehouses.find(w => w.id === 'WH-MAIN');
    const rejWh = state.warehouses.find(w => w.id === 'WH-REJ');
    if (mainWh) mainWh.totalPcs += qcPassedQty;
    if (rejWh) rejWh.totalPcs += rejectedQty;

    saveState(); closeModal(); updateNavigationUI(); renderWorkspace();
    showToast(`${poId} tersimpan: ${fmt(qcPassedQty)} pcs siap jual, ${fmt(rejectedQty)} reject, ${fmt(shortageQty)} kurang.`);
  }

  function openInboundDetail(poId) {
    const o = state.inboundOrders.find(x => x.id === poId);
    if (!o) return;
    openModal(`
      <div class="modal-head">
        <div>
          <div class="flex-row" style="margin-bottom:4px">
            <span class="badge badge-coral num">${esc(o.id)}</span>
            <span class="mono text-muted">${esc(o.batchCode)}</span>
          </div>
          <h3 class="card-title" style="font-size:17px">Laporan QC, Dokumentasi Cacat &amp; Batch</h3>
          <p class="card-desc">${esc(o.productName)} (${esc(o.variant)}) · Vendor: <strong style="color:#141414">${esc(o.vendorName)}</strong></p>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>

      <div class="bento-row grid-6" style="gap:8px;margin-bottom:14px;text-align:center">
        <div class="sim-tile" style="padding:9px"><div class="sim-tile-label">PO</div><div class="text-bold num" style="font-size:16px;margin-top:3px">${fmt(o.poQty)}</div></div>
        <div class="sim-tile" style="padding:9px"><div class="sim-tile-label">Terima</div><div class="text-bold num" style="font-size:16px;margin-top:3px">${fmt(o.receivedQty)}</div></div>
        <div class="sim-tile is-green" style="padding:9px"><div class="sim-tile-label">Lolos QC</div><div class="text-bold num" style="font-size:16px;margin-top:3px">${fmt(o.qcPassedQty)}</div></div>
        <div class="sim-tile is-red" style="padding:9px"><div class="sim-tile-label">Reject</div><div class="text-bold num" style="font-size:16px;margin-top:3px">${fmt(o.qcRejectedQty)}</div></div>
        <div class="sim-tile is-amber" style="padding:9px"><div class="sim-tile-label">Kurang</div><div class="text-bold num" style="font-size:16px;margin-top:3px">${fmt(o.shortageQty)}</div></div>
        <div class="sim-tile is-dark" style="padding:9px"><div class="sim-tile-label">Siap Jual</div><div class="text-bold num" style="font-size:16px;margin-top:3px">${fmt(o.sellableQty)}</div></div>
      </div>

      <div style="margin-bottom:14px">
        <div class="text-bold" style="margin-bottom:8px">Dokumentasi Barang Cacat (${fmt(o.qcRejectedQty)} pcs → Reject Area)</div>
        ${o.defects.length === 0 ? `<div class="sim-tile is-green">Tidak ada barang cacat pada batch ini.</div>` : o.defects.map(d => `
          <div style="border:1px solid #ECECEF;border-radius:12px;padding:11px 13px;margin-bottom:8px" class="flex-between">
            <div>
              <div class="text-bold">${esc(d.category)}</div>
              <div class="text-muted" style="margin-top:2px">${esc(d.note)}</div>
              <div class="flex-row flex-wrap" style="margin-top:6px">
                <span class="badge badge-neutral">Tindak lanjut: ${esc(d.disposition)}</span>
                <span class="badge badge-indigo mono">${ico('image', 12)} ${esc(d.photoTag)}</span>
              </div>
            </div>
            <span class="badge badge-red num">${d.qty} pcs</span>
          </div>
        `).join('')}
      </div>

      <div class="sim-tile is-amber" style="font-size:12px">
        <strong>Catatan Kekurangan Pengiriman (${fmt(o.shortageQty)} pcs):</strong> ${esc(o.shortageNote)}
      </div>

      <div class="modal-foot" style="justify-content:space-between">
        <span class="text-muted">Inspektor: <strong style="color:#141414">${esc(o.inspector)}</strong> · Bin <strong class="mono" style="color:#141414">${esc(o.targetBin)}</strong></span>
        <div class="flex-row">
          <button type="button" class="btn btn-sm btn-coral-soft" onclick="window.MistyvoriApp.openBarcodeModal('${o.id}')">Generate Barcode</button>
          <button type="button" class="btn btn-sm btn-obsidian" onclick="window.MistyvoriApp.closeModal()">Tutup</button>
        </div>
      </div>
    `);
  }

  function openBarcodeModal(poId) {
    const o = state.inboundOrders.find(x => x.id === poId) || state.inboundOrders[0];
    const barcodeValue = `${o.sku}-${o.batchCode.slice(-5)}`;
    openModal(`
      <div class="modal-head">
        <div>
          <h3 class="card-title" style="font-size:17px">Barcode &amp; Batch Label Generator</h3>
          <p class="card-desc">Siap tempel pada hangtag produk &amp; karton putaway gudang</p>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>

      <div id="barcode-print-area" class="barcode-preview-box">
        <div class="flex-row" style="justify-content:center;margin-bottom:8px">
          <span class="badge badge-dark">MISTYVORI</span>
          <span class="text-muted text-semi">${esc(o.collection)}</span>
        </div>
        <div class="text-bold" style="font-size:16px">${esc(o.productName)} — ${esc(o.variant)}</div>
        <div class="text-muted num" style="margin:4px 0 12px">SKU: <strong class="mono" style="color:#141414">${esc(o.sku)}</strong> · Batch: <strong class="mono" style="color:#141414">${esc(o.batchCode)}</strong> · Target Bin: <strong class="text-coral">${esc(o.targetBin)}</strong></div>
        ${window.MistyvoriCharts.renderBarcodeSVG(barcodeValue)}
        <div class="text-muted num" style="margin-top:10px;font-size:11px">PO: ${esc(o.id)} · Lolos QC: ${fmt(o.qcPassedQty)} pcs · Vendor: ${esc(o.vendorName)}</div>
      </div>

      <div class="modal-foot">
        <button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Tutup</button>
        <button type="button" class="btn btn-obsidian" onclick="window.print()">${ico('printer', 14)} Cetak Label (${fmt(o.qcPassedQty)} pcs)</button>
      </div>
    `, true);
  }

  // =========================================================================
  // MODALS & HANDLERS — MODULE B
  // =========================================================================
  function selectWarehouseFilter(whId) { ui.selectedWarehouseId = ui.selectedWarehouseId === whId ? 'ALL' : whId; renderWorkspace(); }

  function openEventEditorModal() {
    const ev = state.activeEvent;
    openModal(`
      <div class="modal-head">
        <div>
          <h3 class="card-title" style="font-size:17px">Simulasi Rekonsiliasi Stok Event</h3>
          <p class="card-desc">Ubah angka untuk menguji kalkulasi otomatis Seharusnya Kembali &amp; Selisih</p>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <form onsubmit="window.MistyvoriApp.submitEventNumbers(event)">
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label">Stok Dikirim ke Event</label><input name="sentQty" type="number" min="1" value="${ev.sentQty}" required class="form-control text-bold num" /></div>
          <div class="form-group"><label class="form-label">Terjual Selama Event</label><input name="soldQty" type="number" min="0" value="${ev.soldQty}" required class="form-control text-bold num" /></div>
          <div class="form-group"><label class="form-label">Barang Rusak</label><input name="damagedQty" type="number" min="0" value="${ev.damagedQty}" required class="form-control text-bold num" /></div>
          <div class="form-group"><label class="form-label">Aktual Kembali di Gudang</label><input name="actualReturnQty" type="number" min="0" value="${ev.actualReturnQty}" required class="form-control text-bold num" /></div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-coral">Hitung Ulang Rekonsiliasi</button>
        </div>
      </form>
    `, true);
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
    saveState(); closeModal(); updateNavigationUI(); renderWorkspace();
    showToast('Rekonsiliasi Event diperbarui secara otomatis.');
  }

  function openTransferModal() {
    openModal(`
      <div class="modal-head">
        <div>
          <h3 class="card-title" style="font-size:17px">Buat Dokumen Transfer Antar-Gudang</h3>
          <p class="card-desc">Stok berpindah ke lokasi <strong>Transit</strong> sampai PIC tujuan mengonfirmasi penerimaan</p>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <form onsubmit="window.MistyvoriApp.submitTransferForm(event)">
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label">Gudang Asal</label><select name="fromWh" class="form-control">${state.warehouses.filter(w => w.id !== 'WH-TRN').map(w => `<option value="${w.id}">${esc(w.name)} (${fmt(w.totalPcs)} pcs)</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">Gudang Tujuan</label><select name="toWh" class="form-control">${state.warehouses.filter(w => w.id !== 'WH-TRN').map((w, i) => `<option value="${w.id}" ${i === 1 ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">SKU Produk</label><input name="sku" required value="AZT-BLK-SM" class="form-control mono" /></div>
          <div class="form-group"><label class="form-label">Jumlah Kirim (pcs)</label><input name="sentQty" type="number" min="1" value="80" required class="form-control text-bold num" /></div>
          <div class="form-group"><label class="form-label">PIC Pengirim</label><input name="senderPic" required value="Hendra Wijaya" class="form-control" /></div>
          <div class="form-group"><label class="form-label">PIC Penerima</label><input name="receiverPic" required value="Nadia Putri" class="form-control" /></div>
        </div>
        <div class="form-group"><label class="form-label">Catatan Surat Jalan</label><input name="note" value="Restock mingguan sesuai permintaan cabang" class="form-control" /></div>
        <div class="modal-foot">
          <button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-obsidian">Terbitkan Dokumen Transfer</button>
        </div>
      </form>
    `);
  }

  function submitTransferForm(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fromWhId = fd.get('fromWh'), toWhId = fd.get('toWh'), qty = Number(fd.get('sentQty'));
    if (fromWhId === toWhId) { showToast('Gudang asal dan tujuan tidak boleh sama!', 'error'); return; }
    const fromWh = state.warehouses.find(w => w.id === fromWhId);
    const toWh = state.warehouses.find(w => w.id === toWhId);
    const transitWh = state.warehouses.find(w => w.id === 'WH-TRN');
    if (fromWh.totalPcs < qty) { showToast(`Stok ${fromWh.name} tidak mencukupi.`, 'error'); return; }

    fromWh.totalPcs -= qty;
    transitWh.totalPcs += qty;
    const trfId = `TRF-2026-0${93 + state.transfers.length}`;
    state.transfers.unshift({
      id: trfId, date: '30 Des 2026 · Baru saja', fromWh: fromWh.id, fromName: fromWh.name, toWh: toWh.id, toName: toWh.name,
      sku: String(fd.get('sku')).trim().toUpperCase(), product: 'Transfer Stok Terjadwal', sentQty: qty, receivedQty: null,
      senderPic: fd.get('senderPic'), receiverPic: fd.get('receiverPic'), status: 'In Transit', note: fd.get('note')
    });
    saveState(); closeModal(); renderWorkspace();
    showToast(`${trfId} diterbitkan! ${fmt(qty)} pcs dipindahkan ke lokasi Transit.`);
  }

  function openConfirmTransferModal(trfId) {
    const t = state.transfers.find(x => x.id === trfId);
    if (!t) return;
    openModal(`
      <div class="modal-head">
        <div>
          <h3 class="card-title" style="font-size:17px">Konfirmasi Penerimaan ${esc(t.id)}</h3>
          <p class="card-desc">${esc(t.fromName)} → ${esc(t.toName)} · SKU ${esc(t.sku)}</p>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <form onsubmit="window.MistyvoriApp.submitConfirmTransfer(event, '${t.id}')">
        <div class="bento-well flex-between" style="margin-bottom:14px">
          <span class="text-muted">Jumlah Dikirim (Transit)</span>
          <strong class="num" style="font-size:18px">${fmt(t.sentQty)} pcs</strong>
        </div>
        <div class="form-group">
          <label class="form-label">Jumlah Aktual Diterima oleh ${esc(t.receiverPic)}</label>
          <input name="receivedQty" type="number" min="0" max="${t.sentQty}" value="${t.sentQty}" required class="form-control text-bold num" />
          <div class="text-muted" style="margin-top:4px;font-size:11px">Jika kurang dari jumlah kirim, otomatis ditandai <strong>Diterima Selisih</strong>.</div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-coral">Konfirmasi Penerimaan</button>
        </div>
      </form>
    `, true);
  }

  function submitConfirmTransfer(e, trfId) {
    e.preventDefault();
    const t = state.transfers.find(x => x.id === trfId);
    if (!t) return;
    const recQty = Number(new FormData(e.target).get('receivedQty'));
    const diff = t.sentQty - recQty;
    const transitWh = state.warehouses.find(w => w.id === 'WH-TRN');
    const destWh = state.warehouses.find(w => w.id === t.toWh);
    if (transitWh) transitWh.totalPcs = Math.max(0, transitWh.totalPcs - t.sentQty);
    if (destWh) destWh.totalPcs += recQty;
    t.receivedQty = recQty;
    t.status = diff > 0 ? `Diterima Selisih (-${diff})` : 'Diterima Lengkap';
    saveState(); closeModal(); renderWorkspace();
    showToast(diff > 0 ? `${t.id} diterima dengan selisih -${diff} pcs.` : `${t.id} dikonfirmasi lengkap (${fmt(recQty)} pcs masuk ${t.toName}).`, diff > 0 ? 'warning' : 'success');
  }

  // =========================================================================
  // MODALS & HANDLERS — MODULE C
  // =========================================================================
  function selectZoneFilter(z) { ui.selectedZone = z; renderWorkspace(); }
  function selectBin(binId) { ui.selectedBinId = binId; renderWorkspace(); }
  function selectPickingTask(idx) {
    ui.activePickingIndex = idx;
    ui.lastScanFeedback = null;
    const task = state.pickingTasks[idx];
    if (task) ui.selectedBinId = task.locationCode;
    renderWorkspace();
  }

  function handleHandheldScan(e) {
    e.preventDefault();
    const input = document.getElementById('handheld-scan-input');
    if (input) simulateScan(input.value.trim());
  }

  function simulateScan(scannedCode) {
    const task = state.pickingTasks[ui.activePickingIndex];
    if (!task) return;
    const normalized = String(scannedCode || '').trim().toUpperCase();
    if (!normalized) { showToast('Masukkan atau pilih simulasi kode barcode.', 'info'); return; }
    if (normalized === task.sku.toUpperCase()) {
      task.status = 'Terverifikasi';
      const bin = state.bins.find(b => b.id === task.locationCode);
      if (bin && bin.qty >= task.qty) bin.qty -= task.qty;
      ui.lastScanFeedback = { ok: true, msg: `Cocok! ${task.sku} (${task.qty} pcs) diambil dari Bin ${task.locationCode}. Lanjut ke packing.` };
      saveState(); renderWorkspace();
      showToast(`Barcode ${task.sku} terverifikasi di Bin ${task.locationCode}!`);
    } else {
      ui.lastScanFeedback = { ok: false, msg: `DITOLAK! Barcode "${normalized}" tidak cocok dengan target ${task.sku} (${task.variant}). Periksa warna/ukuran!` };
      renderWorkspace();
      showToast('Konfirmasi ditolak: barcode warna/ukuran tidak sesuai!', 'error');
    }
  }

  function openAssignBinModal(binId) {
    const bin = state.bins.find(b => b.id === (binId || ui.selectedBinId)) || state.bins[0];
    openModal(`
      <div class="modal-head">
        <div>
          <h3 class="card-title" style="font-size:17px">Assign / Update Lokasi Penyimpanan Bin</h3>
          <p class="card-desc">Atur pemetaan SKU, batch &amp; jumlah stok untuk alamat rak gudang</p>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <form onsubmit="window.MistyvoriApp.submitAssignBin(event)">
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label">Pilih Alamat Zona–Rak–Bin</label><select name="binId" class="form-control mono">${state.bins.map(b => `<option value="${b.id}" ${b.id === bin.id ? 'selected' : ''}>Zona ${b.zone} · Rak ${b.rack} · Bin ${b.bin} (${b.sku || 'Kosong'})</option>`).join('')}</select></div>
          <div class="form-group"><label class="form-label">Kode SKU</label><input name="sku" required value="${esc(bin.sku || 'AZT-BLK-SM')}" class="form-control mono" /></div>
          <div class="form-group"><label class="form-label">Nama Produk</label><input name="product" required value="${esc(bin.sku ? bin.product : 'Aziza Tunik')}" class="form-control" /></div>
          <div class="form-group">
            <label class="form-label">Warna &amp; Size</label>
            <div class="form-grid-2" style="gap:8px">
              <input name="color" required value="${esc(bin.sku ? bin.color : 'Cream')}" class="form-control" />
              <input name="size" required value="${esc(bin.sku ? bin.size : 'SM')}" class="form-control" />
            </div>
          </div>
          <div class="form-group"><label class="form-label">Qty di Bin (Maks ${bin.capacity})</label><input name="qty" type="number" min="0" max="${bin.capacity}" value="${bin.qty || 80}" required class="form-control text-bold num" /></div>
          <div class="form-group"><label class="form-label">Kode Batch Produksi</label><input name="batch" value="${esc(bin.batch !== '-' ? bin.batch : 'BTH-2612-AZT-01')}" class="form-control mono" /></div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-outline" onclick="window.MistyvoriApp.closeModal()">Batal</button>
          <button type="submit" class="btn btn-coral">Simpan Lokasi Bin</button>
        </div>
      </form>
    `);
  }

  function submitAssignBin(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const bin = state.bins.find(b => b.id === fd.get('binId'));
    if (!bin) return;
    const qty = Number(fd.get('qty'));
    if (qty === 0) {
      bin.sku = null; bin.product = 'Bin Kosong — Siap Putaway'; bin.color = '-'; bin.size = '-'; bin.qty = 0; bin.batch = '-';
    } else {
      bin.sku = String(fd.get('sku')).trim().toUpperCase();
      bin.product = String(fd.get('product')).trim();
      bin.color = String(fd.get('color')).trim();
      bin.size = String(fd.get('size')).trim().toUpperCase();
      bin.qty = qty;
      bin.batch = String(fd.get('batch')).trim();
    }
    ui.selectedBinId = bin.id;
    saveState(); closeModal(); renderWorkspace();
    showToast(`Lokasi Bin ${bin.id} berhasil diperbarui.`);
  }

  // =========================================================================
  // UTILITIES: ALERTS, PRD MODAL, ROADMAP, EXPORT CSV, RESET
  // =========================================================================
  function openAlertsModal() {
    const ev = state.activeEvent;
    const variance = (ev.sentQty - ev.soldQty - ev.damagedQty) - ev.actualReturnQty;
    const pendingTrf = state.transfers.filter(t => t.status === 'In Transit').length;
    const totalShort = state.inboundOrders.reduce((s, o) => s + o.shortageQty, 0);

    openModal(`
      <div class="modal-head">
        <h3 class="card-title" style="font-size:17px">Peringatan Operasional WMS</h3>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="sim-tile is-red flex-between">
          <div><div class="text-bold">Selisih Stok Event (${variance} pcs)</div><div style="font-size:11.5px;margin-top:2px">${esc(ev.name)} — PIC ${esc(ev.pic)}</div></div>
          <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.closeModal(); window.MistyvoriApp.switchTab('multiwh')">Audit</button>
        </div>
        <div class="sim-tile is-amber flex-between">
          <div><div class="text-bold">Kekurangan Kirim Vendor (${fmt(totalShort)} pcs)</div><div style="font-size:11.5px;margin-top:2px">Selisih PO vs Diterima untuk klaim AP</div></div>
          <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.closeModal(); window.MistyvoriApp.switchTab('inbound')">Cek PO</button>
        </div>
        <div class="sim-tile flex-between">
          <div><div class="text-bold">${pendingTrf} Pengiriman Dalam Transit</div><div class="text-muted" style="margin-top:2px">Menunggu konfirmasi penerimaan fisik PIC</div></div>
          <button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriApp.closeModal(); window.MistyvoriApp.switchTab('multiwh')">Konfirmasi</button>
        </div>
      </div>
    `, true);
  }

  function openPrdModal() {
    openModal(`
      <div class="modal-head">
        <div>
          <span class="eyebrow">PRD-MV-IRS-001 · MASTER BLUEPRINT</span>
          <h3 class="card-title" style="font-size:17px;margin-top:2px">Mistyvori Integrated Retail System</h3>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <p style="color:#52525B;margin-bottom:12px">Dokumen PRD lengkap tersimpan permanen di <code class="mono" style="background:#F6F6F7;padding:2px 6px;border-radius:6px;color:#141414">docs/PRD-Mistyvori-IRS.md</code>.</p>
      <div class="bento-row grid-3" style="gap:10px;margin-bottom:12px">
        <div class="bento-well"><div class="text-bold" style="font-size:12px">01. Omnichannel</div><div class="text-muted" style="margin-top:4px">9 kanal jual, matriks 2.400+ SKU &amp; sinkronisasi stok real-time.</div></div>
        <div class="sim-tile" style="background:#FDF0EB;border-color:#F9DACD"><div class="text-bold text-coral" style="font-size:12px">02. WMS (Aktif)</div><div style="font-size:11px;color:#7C2D12;margin-top:4px">A. Inbound &amp; QC, B. 7 Lokasi Multi-WH + Event, C. Zona–Rak–Bin &amp; Picker.</div></div>
        <div class="bento-well"><div class="text-bold" style="font-size:12px">03. Accounting</div><div class="text-muted" style="margin-top:4px">HPP fashion terperinci, settlement marketplace &amp; Hybrid ERP.</div></div>
      </div>
      <div class="bento-well" style="font-size:12px">
        <strong>Strategi Tahap 1:</strong> Hybrid System (&lt; Rp200 jt) — bangun aset custom VLINT untuk Omnichannel, WMS, Inventory Intelligence &amp; Settlement; integrasikan pembukuan dengan software accounting matang.
      </div>
      <div class="modal-foot"><button type="button" class="btn btn-obsidian" onclick="window.MistyvoriApp.closeModal()">Mengerti</button></div>
    `);
  }

  function openRoadmapPreview(title, phase, desc) {
    openModal(`
      <div class="modal-head">
        <div>
          <span class="eyebrow">${esc(phase)}</span>
          <h3 class="card-title" style="font-size:17px;margin-top:2px">${esc(title)}</h3>
        </div>
        <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.closeModal()">${ico('x', 15)}</button>
      </div>
      <p style="color:#52525B;line-height:1.55;margin-bottom:14px">${esc(desc)}</p>
      <div class="bento-well" style="font-size:12px;color:#52525B">Spesifikasi detail modul ini sudah terdokumentasi di <strong class="mono" style="color:#141414">docs/PRD-Mistyvori-IRS.md</strong>.</div>
      <div class="modal-foot"><button type="button" class="btn btn-obsidian" onclick="window.MistyvoriApp.closeModal()">Tutup</button></div>
    `, true);
  }

  function exportCurrentCSV() {
    let headers = [], rows = [], filename = 'mistyvori-wms.csv';
    if (ui.activeTab === 'inbound') {
      filename = 'mistyvori-inbound-qc.csv';
      headers = ['PO_ID', 'Batch', 'Vendor', 'SKU', 'Produk', 'PO_Qty', 'Diterima', 'Lolos_QC', 'Reject', 'Kurang', 'Siap_Jual', 'Status'];
      rows = state.inboundOrders.map(o => [o.id, o.batchCode, o.vendorName, o.sku, o.productName, o.poQty, o.receivedQty, o.qcPassedQty, o.qcRejectedQty, o.shortageQty, o.sellableQty, o.status]);
    } else if (ui.activeTab === 'multiwh') {
      filename = 'mistyvori-transfers-event.csv';
      headers = ['Transfer_ID', 'Tanggal', 'Asal', 'Tujuan', 'SKU', 'Kirim', 'Terima', 'Pengirim', 'Penerima', 'Status'];
      rows = state.transfers.map(t => [t.id, t.date, t.fromName, t.toName, t.sku, t.sentQty, t.receivedQty ?? '', t.senderPic, t.receiverPic, t.status]);
    } else {
      filename = 'mistyvori-warehouse-bins.csv';
      headers = ['Lokasi', 'Zona', 'Rak', 'Bin', 'SKU', 'Produk', 'Warna', 'Size', 'Qty', 'Kapasitas', 'Batch'];
      rows = state.bins.map(b => [b.id, b.zone, b.rack, b.bin, b.sku || '', b.product, b.color, b.size, b.qty, b.capacity, b.batch]);
    }
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    showToast(`Laporan ${filename} berhasil diunduh.`);
  }

  function resetDemoData() {
    state = window.MistyvoriData.getInitialState();
    saveState();
    ui.inboundStatusFilter = 'ALL'; ui.selectedWarehouseId = 'ALL'; ui.selectedZone = 'ALL';
    ui.selectedBinId = 'A-01-02'; ui.activePickingIndex = 0; ui.lastScanFeedback = null;
    updateNavigationUI(); renderWorkspace();
    showToast('Data simulasi PRD (PO 1.000, Event 2.000, Bin A-01-02) direset ke awal.', 'info');
  }

  function init() {
    if (window.MistyvoriIcons) window.MistyvoriIcons.hydrateStaticIcons();
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
      searchInput.addEventListener('input', e => { ui.searchQuery = e.target.value; renderWorkspace(); });
    }
    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchInput?.focus(); }
      else if (e.key === 'Escape') closeModal();
    });
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) modalRoot.addEventListener('click', e => { if (e.target === modalRoot) closeModal(); });
    updateNavigationUI();
    renderWorkspace();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    switchTab, toggleMobileSidebar, triggerContextAction, closeModal, showToast,
    setInboundFilter, openInboundModal, recalcInboundPreview, submitInboundForm, openInboundDetail, openBarcodeModal,
    selectWarehouseFilter, openEventEditorModal, submitEventNumbers, openTransferModal, submitTransferForm, openConfirmTransferModal, submitConfirmTransfer,
    selectZoneFilter, selectBin, selectPickingTask, handleHandheldScan, simulateScan, openAssignBinModal, submitAssignBin,
    openAlertsModal, openPrdModal, openRoadmapPreview, exportCurrentCSV, resetDemoData
  };
})();
