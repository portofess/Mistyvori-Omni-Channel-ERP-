/* ==========================================================================
   Mistyvori Retail — Views: Menu 0 (Dashboard Grafik) & Menu 1 (Pesanan Penjualan)
   ========================================================================== */

window.MistyvoriViewsMain = (function () {
  function h(app) { return app.helpers; }

  // =========================================================================
  // MENU 0: RINGKASAN & GRAFIK UTAMA (KHUSUS PANTAUAN OWNER — TERPISAH DARI INPUT)
  // =========================================================================
  function renderDashboard(state, ui, app) {
    const { fmt, fmtRp, esc, ico } = h(app);
    const sub = ui.subTab || 'overview';

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('overview')" class="submenu-btn ${sub === 'overview' ? 'is-active' : ''}">
          ${ico('bar-chart-3', 13)} Ringkasan
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('analytics')" class="submenu-btn ${sub === 'analytics' ? 'is-active' : ''}">
          ${ico('trending-up', 13)} Analitik Jual
        </button>
      </div>
    `;

    // TAB 2: ANALITIK PENJUALAN (AOV, BATAL %, RETUR %, WARNA/SIZE, KOLEKSI)
    if (sub === 'analytics') {
      const a = state.salesAnalytics;
      return `
        ${subMenu}
        <div class="bento-row grid-4">
          <div class="card-hero-coral" style="min-height:132px">
            <div class="flex-between"><span style="font-size:12.5px;font-weight:600">Rata-rata Order (AOV)</span><span class="hero-icon-badge" style="width:30px;height:30px">${ico('wallet', 15)}</span></div>
            <div class="hero-kpi-val num" style="font-size:28px">${fmtRp(a.aov)}</div>
          </div>
          <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:132px">
            <span class="kpi-label">Kanal Terlaris</span>
            <div><div class="kpi-val" style="font-size:24px">${esc(a.topChannel)}</div><div class="kpi-sub-row"><span class="badge badge-coral">40% omzet</span></div></div>
          </div>
          <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:132px">
            <span class="kpi-label">Tingkat Pembatalan</span>
            <div><div class="kpi-val num" style="font-size:28px">${a.cancelRate}%</div><div class="kpi-sub-row"><span class="badge badge-amber">Pantau SLA</span></div></div>
          </div>
          <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:132px">
            <span class="kpi-label">Tingkat Retur</span>
            <div><div class="kpi-val num" style="font-size:28px">${a.returnRate}%</div><div class="kpi-sub-row"><span class="badge badge-green">Di bawah 3%</span></div></div>
          </div>
        </div>

        <div class="bento-row grid-12">
          <div class="span-6 bento-card">
            <div class="card-head"><h2 class="card-title">Omzet per Kanal</h2></div>
            <div style="display:flex;flex-direction:column;gap:12px">
              ${a.revenueByChannel.map(c => `
                <div>
                  <div class="flex-between" style="font-size:12.5px;margin-bottom:5px">
                    <span class="text-semi">${esc(c.name)}</span>
                    <span class="num"><strong>${fmtRp(c.revenue)}</strong> <span class="text-muted">(${c.pct}%)</span></span>
                  </div>
                  <div class="progress-track progress-track-sm hatch-track-neutral">
                    <div class="${c.name === 'Shopee' ? 'progress-fill-coral' : 'progress-fill-dark'}" style="width:${c.pct * 2.2}%"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="span-6 bento-card">
            <div class="card-head"><h2 class="card-title">Warna &amp; Ukuran Terlaris</h2></div>
            <div class="bento-row grid-2" style="gap:14px;margin-bottom:0">
              <div style="display:flex;flex-direction:column;gap:9px">
                <div class="kpi-label" style="font-weight:700">Warna</div>
                ${a.popularColors.map(col => `
                  <div class="bento-well flex-between" style="padding:8px 12px">
                    <span class="flex-row"><span style="width:12px;height:12px;border-radius:9999px;background:${col.hex};border:1px solid rgba(0,0,0,0.16);display:inline-block"></span>${esc(col.label)}</span>
                    <strong class="num">${col.pct}%</strong>
                  </div>
                `).join('')}
              </div>
              <div style="display:flex;flex-direction:column;gap:9px">
                <div class="kpi-label" style="font-weight:700">Ukuran</div>
                ${a.popularSizes.map(sz => `
                  <div class="bento-well" style="padding:8px 12px">
                    <div class="flex-between" style="margin-bottom:5px"><span class="text-bold">${esc(sz.label)}</span><strong class="num">${sz.pct}%</strong></div>
                    <div class="progress-track progress-track-sm hatch-track-neutral">
                      <div class="${sz.label === 'SM' ? 'progress-fill-coral' : 'progress-fill-dark'}" style="width:${sz.pct * 1.9}%"></div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="bento-card">
          <div class="card-head"><h2 class="card-title">Performa Koleksi</h2></div>
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>Koleksi</th><th class="text-right">Terjual</th><th class="text-right">Omzet</th><th class="text-right">Sisa Stok</th></tr></thead>
              <tbody>
                ${a.collectionPerf.map(col => `
                  <tr>
                    <td class="text-bold">${esc(col.name)}</td>
                    <td class="text-right num">${fmt(col.sold)} pcs</td>
                    <td class="text-right text-bold num">${fmtRp(col.revenue)}</td>
                    <td class="text-right num">${fmt(col.stockLeft)} pcs</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    const activeOrders = state.orders.filter(o => o.status !== 'Dibatalkan');
    const totalSalesRp = activeOrders.reduce((s, o) => s + o.total, 0);
    const urgentSla = state.orders.filter(o => o.slaHoursLeft > 0 && o.slaHoursLeft <= 4 && (o.status === 'Pesanan Baru' || o.status === 'Siap Diambil')).length;

    const inboundTot = state.inboundOrders.reduce((a, o) => {
      a.po += o.poQty; a.rec += o.receivedQty; a.pass += o.qcPassedQty; a.rej += o.qcRejectedQty; a.short += o.shortageQty;
      return a;
    }, { po: 0, rec: 0, pass: 0, rej: 0, short: 0 });
    const passRate = inboundTot.rec > 0 ? ((inboundTot.pass / inboundTot.rec) * 100).toFixed(1) : '0.0';
    const recRate = inboundTot.po > 0 ? ((inboundTot.rec / inboundTot.po) * 100).toFixed(1) : '0.0';

    const ev = state.activeEvent;
    const expectedRet = Math.max(0, ev.sentQty - ev.soldQty - ev.damagedQty);
    const evVariance = expectedRet - ev.actualReturnQty;

    const totalCapitalHeld = state.inventoryAgingCore.reduce((s, x) => s + (x.stock * x.hpp), 0);
    const totalAgingPcs = state.inventoryAgingCore.reduce((s, x) => s + x.stock, 0);

    const rankedVendors = [...state.vendors].map(v => {
      const defectRate = v.totalReceived > 0 ? (v.totalRejected / v.totalReceived) * 100 : 0;
      const shortageRate = v.totalPO > 0 ? (v.totalShortage / v.totalPO) * 100 : 0;
      return { ...v, defectRate, shortageRate, issueRate: defectRate + shortageRate };
    }).sort((a, b) => b.issueRate - a.issueRate);

    return `
      ${subMenu}
      <!-- Row 1: 1 Coral Hero Card + 3 Executive KPIs -->
      <div class="bento-row grid-4">
        <div class="card-hero-coral" style="min-height:146px">
          <div class="flex-between">
            <span style="font-size:12.5px;font-weight:600;opacity:0.95">Modal Tertahan di Stok (3 Produk Utama)</span>
            <span class="hero-icon-badge" style="width:32px;height:32px">${ico('wallet', 16)}</span>
          </div>
          <div>
            <div class="hero-kpi-val num" style="font-size:28px">${fmtRp(totalCapitalHeld)}</div>
            <div class="flex-between" style="margin-top:10px;font-size:11px">
              <span class="hero-pill num">${fmt(totalAgingPcs)} potong</span>
              <button type="button" onclick="window.MistyvoriApp.switchMenu('intelligence')" style="background:none;border:none;color:#fff;font-weight:700;text-decoration:underline;font-size:11px">Lihat Analisis →</button>
            </div>
          </div>
        </div>

        <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:146px">
          <div class="flex-between">
            <span class="kpi-label">Pesanan Penjualan Aktif</span>
            <span class="kpi-icon-circle is-neutral">${ico('shopping-bag', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num" style="font-size:24px">${fmtRp(totalSalesRp)}</div>
            <div class="kpi-sub-row">
              <span class="badge ${urgentSla > 0 ? 'badge-red' : 'badge-green'} num">${urgentSla} Mendesak Kirim</span>
              <button type="button" onclick="window.MistyvoriApp.switchMenu('orders')" style="background:none;border:none;color:#141414;font-weight:700;font-size:11px;padding:0">Buka Pesanan →</button>
            </div>
          </div>
        </div>

        <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:146px">
          <div class="flex-between">
            <span class="kpi-label">Stok Lolos Cek Kualitas (QC)</span>
            <span class="kpi-icon-circle is-green">${ico('shield-check', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num">${fmt(inboundTot.pass)} <span class="kpi-val-unit">pcs</span></div>
            <div class="kpi-sub-row">
              <span class="badge badge-green num">${passRate}% Lolos</span>
              <span>Reject ${fmt(inboundTot.rej)} · Kurang ${fmt(inboundTot.short)}</span>
            </div>
          </div>
        </div>

        <div class="bento-card ${evVariance > 0 ? 'is-danger-border' : ''}" style="display:flex;flex-direction:column;justify-content:space-between;min-height:146px">
          <div class="flex-between">
            <span class="kpi-label">Selisih Stok Pameran 7 Hari</span>
            <span class="kpi-icon-circle ${evVariance > 0 ? 'is-red' : 'is-green'}">${ico('scale', 15)}</span>
          </div>
          <div>
            <div class="kpi-val num ${evVariance > 0 ? 'text-red' : 'text-green'}">${evVariance > 0 ? '-' + fmt(evVariance) : '0'} <span class="kpi-val-unit">pcs</span></div>
            <div class="kpi-sub-row">
              <span class="badge ${evVariance > 0 ? 'badge-red' : 'badge-green'}">${evVariance > 0 ? 'Perlu Audit PIC' : 'Seimbang'}</span>
              <button type="button" onclick="window.MistyvoriApp.switchMenu('multiwh','event')" style="background:none;border:none;color:#DC2626;font-weight:700;font-size:11px;padding:0">Cek Pameran →</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 2: Charts Separated Cleanly Here -->
      <div class="bento-row grid-12">
        <div class="span-6 bento-card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Grafik Konveksi / Vendor Cacat &amp; Kurang Kirim Tertinggi</h2>
              <p class="card-desc">Persentase barang cacat (arsir oranye) dan kekurangan kirim (hitam)</p>
            </div>
            <div class="flex-row" style="font-size:11px;font-weight:600;color:#52525B">
              <span class="legend-item"><span class="dot dot-coral"></span>Cacat %</span>
              <span class="legend-item"><span class="dot dot-dark"></span>Kurang %</span>
            </div>
          </div>
          <div class="chart-well">
            ${window.MistyvoriCharts.renderVendorScorecardChart(rankedVendors)}
          </div>
        </div>

        <div class="span-6 bento-card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Tren Barang Masuk vs Lolos Cek Kualitas (6 Bulan)</h2>
              <p class="card-desc">Memantau selisih jumlah pesanan ke konveksi dibanding stok siap jual</p>
            </div>
            <span class="badge badge-green num">Lolos ${passRate}%</span>
          </div>
          <div class="chart-well">
            ${window.MistyvoriCharts.renderInboundBandChart(state.inboundTrend)}
          </div>
        </div>
      </div>

      <!-- Row 3: Quick Shortcut Cards to Every Operational Module -->
      <div class="bento-row grid-12">
        <div class="span-4 bento-card" style="display:flex;flex-direction:column;justify-content:space-between">
          <div class="flex-between">
            <h2 class="card-title">Kualitas Barang Masuk</h2>
            <span class="badge badge-neutral">Des 2026</span>
          </div>
          <div class="gauge-wrap">
            ${window.MistyvoriCharts.renderConcentricGauge(Number(passRate), Number(recRate), 'Kualitas QC', 'Lolos Cek Kualitas')}
          </div>
          <div class="bento-well" style="display:flex;flex-direction:column;gap:6px;font-size:12px">
            <div class="flex-between"><span>Lolos Cek</span><strong class="num">${passRate}%</strong></div>
            <div class="flex-between"><span>Tepat Jumlah PO</span><strong class="num">${recRate}%</strong></div>
          </div>
        </div>

        <div class="span-8 bento-card">
          <div class="card-head">
            <h2 class="card-title">Menu Cepat</h2>
          </div>
          <div class="bento-row grid-2" style="gap:10px;margin-bottom:0">
            ${[
              { m: 'orders', s: 'process', title: 'Pesanan', badge: `${state.orders.filter(o => o.status === 'Pesanan Baru').length} Baru` },
              { m: 'inbound', s: 'receive', title: 'Barang Masuk', badge: `${state.inboundOrders.length} PO` },
              { m: 'multiwh', s: 'event', title: 'Gudang & Event', badge: evVariance > 0 ? `-${evVariance} pcs` : 'Aman' },
              { m: 'locations', s: 'putaway', title: 'Lokasi Rak', badge: `${state.bins.length} Bin` },
              { m: 'fulfillment', s: 'picking', title: 'Kemas & Kirim', badge: `${state.fulfillmentTasks.filter(f => f.stage !== 'shipped').length} Antre` },
              { m: 'exchange', s: 'submit', title: 'Retur & Tukar', badge: `${state.exchanges.length} Data` }
            ].map(item => `
              <button type="button" onclick="window.MistyvoriApp.switchMenu('${item.m}','${item.s}')" class="wh-card" style="padding:14px 16px">
                <div class="flex-between" style="width:100%">
                  <strong style="font-size:13.5px;color:#141414">${item.title}</strong>
                  <span class="badge badge-coral num">${item.badge}</span>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // MENU 1: PESANAN PENJUALAN (SEMUA KANAL / OMNICHANNEL — 8 FITUR LENGKAP)
  // =========================================================================
  function renderOrders(state, ui, app) {
    const { fmt, fmtRp, esc, ico } = h(app);
    const sub = ui.subTab || 'process';
    const q = ui.searchQuery.trim().toLowerCase();

    const filteredOrders = state.orders.filter(o =>
      !q || [o.id, o.channel, o.customer, o.sku, o.product, o.courier, o.awb, o.status].join(' ').toLowerCase().includes(q)
    );

    const newCount = state.orders.filter(o => o.status === 'Pesanan Baru').length;
    const slaUrgentCount = state.orders.filter(o => o.slaHoursLeft > 0 && o.slaHoursLeft <= 4 && (o.status === 'Pesanan Baru' || o.status === 'Siap Diambil')).length;
    const cancelCount = state.orders.filter(o => o.status === 'Dibatalkan').length;

    const subMenuHtml = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('process')" class="submenu-btn ${sub === 'process' ? 'is-active' : ''}">
          ${ico('refresh-cw', 13)} Proses &amp; Resi <span class="submenu-count num">${newCount}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('shipping')" class="submenu-btn ${sub === 'shipping' ? 'is-active' : ''}">
          ${ico('clock', 13)} Pengiriman <span class="submenu-count num">${slaUrgentCount}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('cancel')" class="submenu-btn ${sub === 'cancel' ? 'is-active' : ''}">
          ${ico('ban', 13)} Batal &amp; Refund <span class="submenu-count num">${cancelCount}</span>
        </button>
      </div>
    `;

    // SUB-MENU 1: SINKRONISASI OTOMATIS + INPUT MANUAL + PROSES MASSAL + CETAK RESI MASSAL
    if (sub === 'process') {
      const selectedIds = ui.selectedOrderIds || [];
      return `
        ${subMenuHtml}
<!-- TOP INPUT PANEL -->
        <div class="input-panel">
          <div class="input-panel-head">
            <h2 class="card-title">Input Pesanan</h2>
            <button type="button" class="btn btn-sm btn-coral" onclick="window.MistyvoriApp.syncMarketplaceOrders()">
              ${ico('refresh-cw', 14)} Tarik Otomatis
            </button>
          </div>

          <form onsubmit="window.MistyvoriApp.submitManualOrder(event)">
            <div class="form-grid-4">
              <div>
                <label class="form-label">Kanal Penjualan</label>
                <select name="channel" class="form-control">
                  <option>WhatsApp</option>
                  <option>Instagram</option>
                  <option>Toko Bandung (Offline)</option>
                  <option>Shopee</option>
                  <option>TikTok Shop</option>
                  <option>Website Mistyvori</option>
                </select>
              </div>
              <div>
                <label class="form-label">Nama Pembeli</label>
                <input name="customer" required placeholder="Contoh: Ibu Kartika" class="form-control" />
              </div>
              <div>
                <label class="form-label">Pilih Produk &amp; Varian</label>
                <select name="sku" class="form-control">
                  ${state.catalog.map(c => `<option value="${c.sku}">${esc(c.name)} — ${esc(c.color)} ${esc(c.size)} (${fmtRp(c.sellPrice)})</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">Jumlah &amp; Kurir</label>
                <div class="form-grid-2" style="gap:6px">
                  <input name="qty" type="number" min="1" value="1" required class="form-control text-bold num" />
                  <select name="courier" class="form-control">
                    <option>JNE Reguler</option>
                    <option>J&amp;T Express</option>
                    <option>SPX Express</option>
                    <option>SiCepat</option>
                    <option>Ambil di Toko</option>
                  </select>
                </div>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:12px">
              <button type="submit" class="btn btn-obsidian">${ico('plus', 14)} Simpan Pesanan</button>
            </div>
          </form>
        </div>

        <!-- BULK PROCESSING & MASS LABEL PRINTING ACTION BAR -->
        <div class="bulk-bar">
          <span class="text-bold num">${selectedIds.length} dipilih</span>
          <div class="flex-row flex-wrap">
            <button type="button" class="btn btn-sm btn-outline" onclick="window.MistyvoriApp.selectAllNewOrders()">Pilih Baru</button>
            <button type="button" class="btn btn-sm btn-coral" onclick="window.MistyvoriApp.bulkProcessOrders()">${ico('check-circle-2', 14)} Proses Massal</button>
            <button type="button" class="btn btn-sm btn-outline" onclick="window.MistyvoriApp.bulkPrintWaybills()">${ico('printer', 14)} Cetak Resi</button>
          </div>
        </div>

        <!-- ORDERS TABLE -->
        <div class="bento-card">
          <div class="card-head">
            <h2 class="card-title">Daftar Pesanan</h2>
            <button type="button" class="btn btn-xs btn-coral-soft" onclick="window.MistyvoriApp.switchMenu('exchange','submit')">
              ${ico('repeat', 13)} Retur / Tukar
            </button>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width:36px"><input type="checkbox" class="checkbox-obsidian" onchange="window.MistyvoriApp.toggleSelectAllOrders(this.checked)" /></th>
                  <th>No. Pesanan</th>
                  <th>Kanal &amp; Pembeli</th>
                  <th>Produk &amp; Kode Varian</th>
                  <th class="text-right">Total</th>
                  <th>Batas Kirim</th>
                  <th>Kurir &amp; Nomor Resi</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${filteredOrders.map(o => {
                  const checked = selectedIds.includes(o.id);
                  const stBadge = o.status === 'Pesanan Baru' ? 'badge-coral'
                    : o.status === 'Siap Diambil' ? 'badge-indigo'
                    : o.status === 'Sedang Dikirim' ? 'badge-amber'
                    : o.status === 'Selesai' ? 'badge-green' : 'badge-red';
                  const slaBadge = o.slaHoursLeft > 0 && o.slaHoursLeft <= 4
                    ? `<span class="badge badge-red num">Sisa ${o.slaHoursLeft} jam</span>`
                    : o.slaHoursLeft > 4
                      ? `<span class="badge badge-neutral num">Sisa ${o.slaHoursLeft} jam</span>`
                      : `<span class="text-muted">—</span>`;
                  return `
                    <tr class="${checked ? 'is-highlighted' : ''}">
                      <td><input type="checkbox" class="checkbox-obsidian" ${checked ? 'checked' : ''} onchange="window.MistyvoriApp.toggleOrderSelect('${o.id}')" /></td>
                      <td>
                        <div class="text-bold num">${esc(o.id)}</div>
                        <div class="text-muted" style="font-size:11px">${esc(o.orderTime)}</div>
                      </td>
                      <td>
                        <span class="badge badge-neutral" style="margin-bottom:3px">${esc(o.channel)}</span>
                        <div class="text-semi">${esc(o.customer)}</div>
                      </td>
                      <td>
                        <div class="text-semi">${esc(o.product)} <strong class="num">× ${o.qty}</strong></div>
                        <div class="mono text-muted" style="font-size:11px">${esc(o.sku)} ${o.reserved ? '· Stok Direservasi' : ''}</div>
                      </td>
                      <td class="text-right text-bold num">${fmtRp(o.total)}</td>
                      <td>${slaBadge}</td>
                      <td>
                        <div class="text-semi">${esc(o.courier)}</div>
                        <div class="mono text-muted" style="font-size:11px">${o.awb ? esc(o.awb) : 'Belum cetak resi'}</div>
                      </td>
                      <td><span class="badge ${stBadge}">${esc(o.status)}</span></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // SUB-MENU 2: PANTAU PENGIRIMAN & BATAS WAKTU PENGIRIMAN (SLA)
    if (sub === 'shipping') {
      const pendingSla = state.orders.filter(o => o.status === 'Pesanan Baru' || o.status === 'Siap Diambil').sort((a, b) => a.slaHoursLeft - b.slaHoursLeft);
      const inDelivery = state.orders.filter(o => o.status === 'Sedang Dikirim' || o.status === 'Selesai');
      return `
        ${subMenuHtml}
<div class="bento-row grid-12">
          <div class="span-6 bento-card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Prioritas Batas Waktu Pengiriman (SLA)</h2>
                <p class="card-desc">Urutan otomatis dari batas waktu paling mendesak</p>
              </div>
              <span class="badge badge-red num">${slaUrgentCount} Mendesak (&le; 4 jam)</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${pendingSla.length === 0 ? `<div class="sim-tile is-green">Semua pesanan sudah diserahkan ke kurir tepat waktu!</div>` : pendingSla.map(o => `
                <div class="sim-tile ${o.slaHoursLeft <= 4 ? 'is-red' : 'is-amber'} flex-between flex-wrap">
                  <div>
                    <div class="flex-row">
                      <strong class="num">${esc(o.id)}</strong>
                      <span class="badge badge-neutral" style="background:#fff">${esc(o.channel)}</span>
                    </div>
                    <div style="font-size:12px;margin-top:3px;color:#141414">${esc(o.customer)} — ${esc(o.product)} (${o.qty} pcs)</div>
                  </div>
                  <div class="text-right">
                    <div class="text-bold num" style="font-size:14px">Sisa ${o.slaHoursLeft} jam</div>
                    <button type="button" class="btn btn-xs btn-obsidian" style="margin-top:4px" onclick="window.MistyvoriApp.switchMenu('fulfillment','picking')">Proses di Gudang →</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="span-6 bento-card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Monitoring Pengiriman Paket (Kurir)</h2>
                <p class="card-desc">Lacak paket yang sudah berangkat dan tandai selesai saat diterima pembeli</p>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${inDelivery.map(o => `
                <div style="border:1px solid #ECECEF;border-radius:14px;padding:12px 14px" class="flex-between flex-wrap">
                  <div>
                    <div class="flex-row">
                      <strong class="num">${esc(o.id)}</strong>
                      <span class="badge ${o.status === 'Selesai' ? 'badge-green' : 'badge-amber'}">${esc(o.status)}</span>
                    </div>
                    <div style="font-size:12px;margin-top:3px">${esc(o.customer)} · ${esc(o.courier)} · <strong class="mono">${esc(o.awb)}</strong></div>
                    <div class="text-muted" style="font-size:11px;margin-top:2px">${esc(o.deliveryStep || 'Paket sudah diserahkan ke kurir ekspedisi')}</div>
                  </div>
                  ${o.status === 'Sedang Dikirim' ? `
                    <button type="button" class="btn btn-xs btn-green-soft" onclick="window.MistyvoriApp.markOrderDelivered('${o.id}')">Tandai Diterima Pembeli</button>
                  ` : `<span class="badge badge-green">Selesai ✓</span>`}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // SUB-MENU 3: PEMBATALAN PESANAN & PENGEMBALIAN DANA (REFUND)
    const activeForCancel = state.orders.filter(o => o.status !== 'Dibatalkan' && o.status !== 'Selesai');
    const cancelledOrders = state.orders.filter(o => o.status === 'Dibatalkan');
    return `
      ${subMenuHtml}
<div class="input-panel">
        <div class="input-panel-head">
          <div class="flex-row">
            <span class="input-tag">${ico('ban', 12)} Formulir Pembatalan</span>
            <h2 class="card-title">Catat Pembatalan Pesanan &amp; Pengembalian Dana (Refund)</h2>
          </div>
          <button type="button" class="btn btn-sm btn-coral-soft" onclick="window.MistyvoriApp.switchMenu('exchange','submit')">Butuh Tukar Ukuran / Warna? Buka Menu E →</button>
        </div>

        <form onsubmit="window.MistyvoriApp.submitCancelOrder(event)">
          <div class="form-grid-3">
            <div>
              <label class="form-label">Pilih Pesanan yang Dibatalkan</label>
              <select name="orderId" class="form-control" required>
                ${activeForCancel.length === 0 ? `<option value="">Tidak ada pesanan aktif</option>` : activeForCancel.map(o => `<option value="${o.id}">${esc(o.id)} — ${esc(o.customer)} (${esc(o.channel)} · ${fmtRp(o.total)})</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label">Alasan Pembatalan</label>
              <input name="reason" required placeholder="Contoh: Pembeli ingin ganti alamat / ubah pesanan" class="form-control" />
            </div>
            <div>
              <label class="form-label">Status Pengembalian Dana (Refund)</label>
              <select name="refundStatus" class="form-control">
                <option>Menunggu Proses Transfer Keuangan</option>
                <option>Otomatis Dikembalikan oleh Marketplace</option>
                <option>Dana Dikembalikan (Refund Selesai)</option>
              </select>
            </div>
          </div>
          <div class="flex-between flex-wrap" style="margin-top:12px">
            <span class="text-muted">Stok yang sebelumnya direservasi akan otomatis dilepas kembali agar bisa dibeli pelanggan lain.</span>
            <button type="submit" class="btn btn-coral" ${activeForCancel.length === 0 ? 'disabled' : ''}>Konfirmasi Batalkan &amp; Lepas Stok</button>
          </div>
        </form>
      </div>

      <div class="bento-card">
        <div class="card-head">
          <h2 class="card-title">Riwayat Pembatalan Pesanan &amp; Refund</h2>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Pesanan</th>
                <th>Kanal &amp; Pembeli</th>
                <th>Produk</th>
                <th class="text-right">Nominal Refund</th>
                <th>Alasan Pembatalan</th>
                <th>Status Pengembalian Dana</th>
              </tr>
            </thead>
            <tbody>
              ${cancelledOrders.map(o => `
                <tr>
                  <td class="text-bold num">${esc(o.id)}</td>
                  <td><div class="text-semi">${esc(o.customer)}</div><div class="text-muted">${esc(o.channel)}</div></td>
                  <td>${esc(o.product)} × ${o.qty}</td>
                  <td class="text-right text-bold num">${fmtRp(o.total)}</td>
                  <td>${esc(o.cancelReason)}</td>
                  <td><span class="badge badge-red">${esc(o.refundStatus)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return { renderDashboard, renderOrders };
})();
