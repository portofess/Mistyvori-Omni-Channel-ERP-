/* ==========================================================================
   Mistyvori Retail — Views: Warehouse Modules A, B, and C (Input-First UX)
   A: Barang Masuk & Cek Kualitas | B: Banyak Gudang & Pameran | C: Lokasi Rak
   ========================================================================== */

window.MistyvoriViewsABC = (function () {
  function h(app) { return app.helpers; }

  // =========================================================================
  // MENU A: BARANG MASUK & PEMERIKSAAN KUALITAS (INBOUND MANAGEMENT)
  // =========================================================================
  function renderInbound(state, ui, app) {
    const { fmt, esc, ico } = h(app);
    const sub = ui.subTab || 'create_po';
    const globalQ = ui.searchQuery.trim().toLowerCase();
    const tableQ = (ui.inboundTableSearch || '').trim().toLowerCase();
    const statusFilter = ui.inboundStatusFilter || 'ALL';
    const vendorFilter = ui.inboundVendorFilter || 'ALL';

    const filtered = state.inboundOrders.filter(o => {
      const matchGlobal = !globalQ || [o.id, o.batchCode, o.vendorName, o.sku, o.productName, o.status].join(' ').toLowerCase().includes(globalQ);
      const matchTable = !tableQ || [o.id, o.batchCode, o.vendorName, o.sku, o.productName, o.receivedDate, o.status].join(' ').toLowerCase().includes(tableQ);
      const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
      const matchVendor = vendorFilter === 'ALL' || o.vendorId === vendorFilter;
      return matchGlobal && matchTable && matchStatus && matchVendor;
    });

    const pendingPoCount = state.inboundOrders.filter(o => o.status === 'Menunggu Barang Datang').length;

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('create_po')" class="submenu-btn ${sub === 'create_po' ? 'is-active' : ''}">
          ${ico('plus', 13)} Buat PO <span class="submenu-count num">${pendingPoCount}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('receive')" class="submenu-btn ${sub === 'receive' ? 'is-active' : ''}">
          ${ico('clipboard-check', 13)} Terima &amp; QC <span class="submenu-count num">${state.inboundOrders.length}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('barcode')" class="submenu-btn ${sub === 'barcode' ? 'is-active' : ''}">
          ${ico('barcode', 13)} Barcode
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('vendors')" class="submenu-btn ${sub === 'vendors' ? 'is-active' : ''}">
          ${ico('alert-triangle', 13)} Vendor
        </button>
      </div>
    `;

    // SUB 1 (TERIMA & QC): REALTIME PENERIMAAN AKTIF + FILTER/SEARCH TABEL + SIMPAN PENERIMAAN & EDIT
    if (sub === 'receive') {
      const activeSim = state.inboundOrders.find(o => o.id === ui.selectedInboundPoId) || filtered[0] || state.inboundOrders[0];
      const statuses = ['Menunggu Barang Datang', 'Selesai Cek Kualitas', 'Selesai Cek (Ada Selisih)', 'Perlu Klaim Vendor'];
      return `
        ${subMenu}

        <!-- REALTIME PENERIMAAN AKTIF (TERHUBUNG LANGSUNG DENGAN TABEL DI BAWAH) -->
        ${activeSim ? `
          <div class="bento-card" style="margin-bottom:16px">
            <div class="card-head">
              <div>
                <div class="flex-row flex-wrap">
                  <span class="input-tag">${ico('refresh-cw', 12)} Realtime</span>
                  <h2 class="card-title">Penerimaan Aktif (${esc(activeSim.id)})</h2>
                  <span class="badge badge-coral mono">${esc(activeSim.batchCode)}</span>
                  <span class="badge ${activeSim.status.includes('Klaim') ? 'badge-red' : activeSim.status.includes('Menunggu') ? 'badge-indigo' : activeSim.status.includes('Selisih') ? 'badge-amber' : 'badge-green'}">${esc(activeSim.status)}</span>
                </div>
                <p class="card-desc">${esc(activeSim.productName)} (${esc(activeSim.variant)}) · Konveksi: <strong>${esc(activeSim.vendorName)}</strong> · Rak: <strong class="mono">${esc(activeSim.targetBin)}</strong>${activeSim.receivedDate !== '-' ? ` · Tgl Terima: <strong>${esc(activeSim.receivedDate)}</strong>` : ''}</p>
              </div>
              <div class="flex-row flex-wrap" style="gap:6px">
                <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.openEditInboundModal('${activeSim.id}')">Edit Data QC</button>
                <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.openInboundDetail('${activeSim.id}')">Lihat Foto &amp; Rincian Cacat</button>
              </div>
            </div>
            <div class="bento-row grid-6" style="gap:10px;margin-bottom:0">
              <div class="sim-tile"><div class="sim-tile-label">PO Produksi</div><div class="sim-tile-val num">${fmt(activeSim.poQty)} pcs</div></div>
              <div class="sim-tile"><div class="sim-tile-label">Barang Diterima</div><div class="sim-tile-val num">${fmt(activeSim.receivedQty)} pcs</div></div>
              <div class="sim-tile is-green"><div class="sim-tile-label">Lolos Cek (QC)</div><div class="sim-tile-val num">${fmt(activeSim.qcPassedQty)} pcs</div></div>
              <div class="sim-tile is-red"><div class="sim-tile-label">Barang Cacat</div><div class="sim-tile-val num">${fmt(activeSim.qcRejectedQty)} pcs</div></div>
              <div class="sim-tile is-amber"><div class="sim-tile-label">Kurang Kirim</div><div class="sim-tile-val num">${fmt(activeSim.shortageQty)} pcs</div></div>
              <div class="sim-tile is-dark"><div class="sim-tile-label">Stok Siap Dijual</div><div class="sim-tile-val num">${fmt(activeSim.sellableQty)} pcs</div></div>
            </div>
          </div>
        ` : ''}

        <!-- TABLE OF RECEIVING & BATCHES WITH SEARCH, FILTER & TANGGAL -->
        <div class="bento-card">
          <div class="card-head flex-wrap" style="gap:10px">
            <div>
              <h2 class="card-title">Daftar Penerimaan Barang &amp; Gelombang Produksi (Batch)</h2>
              <p class="card-desc">Klik baris untuk melihat ringkasan realtime di atas, klik <strong>Edit</strong> bila ada cacat/kurang kirim, atau klik <strong>Simpan Penerimaan</strong> untuk memasukkan stok.</p>
            </div>
            <span class="badge badge-neutral num">${filtered.length} PO</span>
          </div>

          <div class="flex-between flex-wrap" style="gap:10px;margin-bottom:14px">
            <div class="flex-row flex-wrap" style="gap:8px;flex:1">
              <input type="text" value="${esc(ui.inboundTableSearch || '')}" oninput="window.MistyvoriApp.setInboundTableFilter('search', this.value)" placeholder="Cari No. PO (PO2026001), batch, vendor, produk, atau SKU..." class="form-control" style="max-width:320px;height:36px" />
              <select class="form-control" style="width:190px;height:36px" onchange="window.MistyvoriApp.setInboundTableFilter('status', this.value)">
                <option value="ALL">Semua Status</option>
                ${statuses.map(st => `<option value="${esc(st)}" ${statusFilter === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}
              </select>
              <select class="form-control" style="width:200px;height:36px" onchange="window.MistyvoriApp.setInboundTableFilter('vendor', this.value)">
                <option value="ALL">Semua Konveksi</option>
                ${state.vendors.map(v => `<option value="${esc(v.id)}" ${vendorFilter === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Nomor PO &amp; Batch</th>
                  <th>Tanggal</th>
                  <th>Konveksi / Vendor</th>
                  <th>Produk &amp; Kode Varian</th>
                  <th class="text-right">Pesanan</th>
                  <th class="text-right">Datang</th>
                  <th class="text-right">Siap Jual</th>
                  <th class="text-right">Cacat</th>
                  <th class="text-right">Kurang</th>
                  <th>Status</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.length === 0 ? `<tr><td colspan="11" class="text-center text-muted" style="padding:24px">Tidak ada data PO yang cocok dengan filter pencarian.</td></tr>` : filtered.map(o => {
                  const stCls = o.status.includes('Klaim') ? 'badge-red' : o.status.includes('Menunggu') ? 'badge-indigo' : o.status.includes('Selisih') ? 'badge-amber' : 'badge-green';
                  const isPending = o.status === 'Menunggu Barang Datang';
                  const isSelected = activeSim && activeSim.id === o.id;
                  return `
                    <tr onclick="window.MistyvoriApp.selectInboundPo('${o.id}')" style="cursor:pointer;${isSelected ? 'background:#FFF8F6' : ''}">
                      <td><div class="text-bold num">${esc(o.id)}</div><div class="mono text-muted" style="font-size:11px">${esc(o.batchCode)}</div></td>
                      <td class="num" style="white-space:nowrap">${o.receivedDate !== '-' ? `<div class="text-semi">${esc(o.receivedDate)}</div><div class="text-muted" style="font-size:10.5px">PO: ${esc(o.orderDate)}</div>` : `<div class="text-muted">Menunggu</div><div class="text-muted" style="font-size:10.5px">PO: ${esc(o.orderDate)}</div>`}</td>
                      <td><div class="text-semi">${esc(o.vendorName)}</div><div class="text-muted" style="font-size:11px">QC: ${esc(o.inspector)}</div></td>
                      <td><div class="text-semi">${esc(o.productName)} (${esc(o.variant)})</div><div class="mono text-muted" style="font-size:11px">${esc(o.sku)} · Rak ${esc(o.targetBin)}</div></td>
                      <td class="text-right num">${fmt(o.poQty)}</td>
                      <td class="text-right text-semi num">${fmt(o.receivedQty)}</td>
                      <td class="text-right text-bold text-green num">${fmt(o.sellableQty)}</td>
                      <td class="text-right text-semi num ${o.qcRejectedQty > 0 ? 'text-red' : 'text-muted'}">${fmt(o.qcRejectedQty)}</td>
                      <td class="text-right text-semi num ${o.shortageQty > 0 ? 'text-amber' : 'text-muted'}">${fmt(o.shortageQty)}</td>
                      <td><span class="badge ${stCls}">${esc(o.status)}</span></td>
                      <td class="text-right" style="white-space:nowrap" onclick="event.stopPropagation()">
                        ${isPending ? `<button type="button" class="btn btn-xs btn-coral" onclick="window.MistyvoriApp.confirmInboundReceipt('${o.id}')" style="margin-right:4px">Simpan Penerimaan</button>` : ''}
                        <button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriApp.openEditInboundModal('${o.id}')" style="margin-right:4px">Edit</button>
                        ${!isPending ? `<button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.openInboundDetail('${o.id}')" style="margin-right:4px">Bukti Cacat</button>` : ''}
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

    // SUB 2 (PALING KIRI): BUAT PESANAN PEMBELIAN (PO) BARU KE KONVEKSI
    if (sub === 'create_po') {
      const pendingList = state.inboundOrders.filter(o => o.status === 'Menunggu Barang Datang');
      return `
        ${subMenu}
<div class="input-panel">
          <div class="input-panel-head">
            <div class="flex-row"><span class="input-tag">${ico('plus', 12)} Pesanan Pembelian Baru</span><h2 class="card-title">Terbitkan Pesanan Produksi / Pembelian ke Konveksi</h2></div>
          </div>
          <form onsubmit="window.MistyvoriApp.submitNewPOOnly(event)">
            <div class="form-grid-4">
              <div>
                <label class="form-label">Pilih Konveksi / Pemasok</label>
                <select name="vendorId" class="form-control">${state.vendors.map(v => `<option value="${v.id}">${esc(v.name)}</option>`).join('')}</select>
              </div>
              <div>
                <label class="form-label">Pilih Produk &amp; Varian</label>
                <select name="catalogSku" class="form-control">${state.catalog.map(c => `<option value="${c.sku}">${esc(c.name)} (${esc(c.color)} · ${esc(c.size)})</option>`).join('')}</select>
              </div>
              <div>
                <label class="form-label">Jumlah Pesanan (pcs)</label>
                <input name="poQty" type="number" min="1" value="100" required class="form-control text-bold num" />
              </div>
              <div>
                <label class="form-label">Nama Koleksi</label>
                <input name="collection" value="Raya Collections 2027" required class="form-control" />
              </div>
            </div>
            <div class="flex-between flex-wrap" style="margin-top:12px">
              <span class="text-muted">Nomor PO (contoh: PO2026006) &amp; Kode Batch dibuat otomatis; jumlah barang datang awal disamakan dengan PO.</span>
              <button type="submit" class="btn btn-obsidian">${ico('plus', 14)} Terbitkan Pesanan Pembelian (PO)</button>
            </div>
          </form>
        </div>

        <div class="bento-card">
          <div class="card-head"><h2 class="card-title">Daftar Pesanan Pembelian yang Sedang Ditunggu Kedatangannya</h2></div>
          ${pendingList.length === 0 ? `<div class="bento-well text-muted">Belum ada PO yang menunggu kedatangan. Buat PO baru di formulir atas.</div>` : `
            <div style="display:flex;flex-direction:column;gap:10px">
              ${pendingList.map(o => `
                <div style="border:1px solid #ECECEF;border-radius:14px;padding:12px 14px" class="flex-between flex-wrap">
                  <div>
                    <div class="flex-row"><strong class="num">${esc(o.id)}</strong><span class="badge badge-indigo">${esc(o.status)}</span><span class="mono text-muted">${esc(o.batchCode)}</span></div>
                    <div style="margin-top:4px">${esc(o.productName)} (${esc(o.variant)}) · <strong>${fmt(o.poQty)} pcs</strong> · Konveksi: ${esc(o.vendorName)}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-coral" onclick="window.MistyvoriApp.goToReceivePo('${o.id}')">Terima &amp; Cek Kualitas →</button>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
    }

    // SUB 3: CETAK LABEL BARCODE & LACAK BATCH PRODUKSI
    if (sub === 'barcode') {
      const activePo = state.inboundOrders.find(o => o.id === ui.selectedBarcodePoId) || state.inboundOrders[0];
      const codeVal = `${activePo.sku}-${activePo.batchCode.slice(-5)}`;
      return `
        ${subMenu}
<div class="bento-row grid-12">
          <div class="span-5 bento-card">
            <h2 class="card-title" style="margin-bottom:10px">Pilih Gelombang Produksi (Batch)</h2>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${state.inboundOrders.map(o => `
                <button type="button" onclick="window.MistyvoriApp.selectBarcodePo('${o.id}')" class="wh-card ${activePo.id === o.id ? 'is-selected' : ''}" style="padding:11px 13px">
                  <div class="flex-between" style="width:100%"><strong class="num">${esc(o.id)}</strong><span class="badge badge-coral mono">${esc(o.batchCode)}</span></div>
                  <div class="text-muted" style="margin-top:3px">${esc(o.productName)} (${esc(o.variant)}) · Lolos QC: <strong class="num">${fmt(o.qcPassedQty)} pcs</strong></div>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="span-7 bento-card">
            <div class="card-head">
              <div><h2 class="card-title">Pratinjau Stiker Barcode Siap Cetak</h2><p class="card-desc">Digunakan saat pengambilan barang (Picking) dan cek ulang kemas (Packing)</p></div>
              <button type="button" class="btn btn-sm btn-obsidian" onclick="window.print()">${ico('printer', 14)} Cetak Label (${fmt(activePo.qcPassedQty)} pcs)</button>
            </div>
            <div id="barcode-print-area" class="barcode-preview-box">
              <div class="flex-row" style="justify-content:center;margin-bottom:8px"><span class="badge badge-dark">MISTYVORI</span><span class="text-muted text-semi">${esc(activePo.collection)}</span></div>
              <div class="text-bold" style="font-size:17px">${esc(activePo.productName)} — ${esc(activePo.variant)}</div>
              <div class="text-muted num" style="margin:4px 0 14px">Kode Varian: <strong class="mono" style="color:#141414">${esc(activePo.sku)}</strong> · Batch: <strong class="mono" style="color:#141414">${esc(activePo.batchCode)}</strong> · Rak: <strong class="text-coral">${esc(activePo.targetBin)}</strong></div>
              ${window.MistyvoriCharts.renderBarcodeSVG(codeVal)}
              <div class="text-muted num" style="margin-top:12px;font-size:11px">Konveksi: ${esc(activePo.vendorName)} · Tanggal Terima: ${esc(activePo.receivedDate)}</div>
            </div>
          </div>
        </div>
      `;
    }

    // SUB 4: EVALUASI KUALITAS VENDOR (CACAT & KURANG KIRIM TERTINGGI)
    const ranked = [...state.vendors].map(v => {
      const defectRate = v.totalReceived > 0 ? (v.totalRejected / v.totalReceived) * 100 : 0;
      const shortageRate = v.totalPO > 0 ? (v.totalShortage / v.totalPO) * 100 : 0;
      return { ...v, defectRate, shortageRate, issueRate: defectRate + shortageRate };
    }).sort((a, b) => b.issueRate - a.issueRate);

    return `
      ${subMenu}
<div class="bento-row grid-12">
        <div class="span-6 bento-card">
          <div class="card-head"><div><h2 class="card-title">Grafik Persentase Cacat &amp; Kurang Kirim per Vendor</h2></div></div>
          <div class="chart-well">${window.MistyvoriCharts.renderVendorScorecardChart(ranked)}</div>
        </div>
        <div class="span-6 bento-card">
          <div class="card-head"><h2 class="card-title">Peringkat Risiko Konveksi / Pemasok</h2></div>
          <div class="table-scroll">
            <table class="data-table" style="min-width:460px">
              <thead><tr><th>Peringkat &amp; Vendor</th><th class="text-right">Cacat</th><th class="text-right">Kurang</th><th class="text-right">Total Isu</th></tr></thead>
              <tbody>
                ${ranked.map((v, i) => `
                  <tr>
                    <td><div class="text-bold">#${i + 1} ${esc(v.name)}</div><div class="text-muted">${esc(v.city)} · ${esc(v.specialty)}</div></td>
                    <td class="text-right text-red text-bold num">${v.defectRate.toFixed(1)}% <span class="text-muted">(${v.totalRejected})</span></td>
                    <td class="text-right text-amber text-bold num">${v.shortageRate.toFixed(1)}% <span class="text-muted">(${v.totalShortage})</span></td>
                    <td class="text-right"><span class="badge ${v.issueRate >= 7 ? 'badge-red' : v.issueRate >= 3 ? 'badge-amber' : 'badge-green'} num">${v.issueRate.toFixed(1)}%</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // MENU B: BANYAK GUDANG & PAMERAN (MULTI-WAREHOUSE MANAGEMENT)
  // =========================================================================
  function renderMultiWarehouse(state, ui, app) {
    const { fmt, fmtRp, esc, ico } = h(app);
    const sub = ui.subTab || 'transfer';
    const ev = state.activeEvent;
    const expectedReturn = Math.max(0, ev.sentQty - ev.soldQty - ev.damagedQty);
    const variance = expectedReturn - ev.actualReturnQty;
    const pendingTrf = state.transfers.filter(t => t.status.includes('Transit')).length;

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('transfer')" class="submenu-btn ${sub === 'transfer' ? 'is-active' : ''}">
          ${ico('arrow-left-right', 13)} Transfer <span class="submenu-count num">${pendingTrf}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('event')" class="submenu-btn ${sub === 'event' ? 'is-active' : ''}">
          ${ico('scale', 13)} Event <span class="submenu-count num">${variance > 0 ? '-' + variance : 'OK'}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('locations_7')" class="submenu-btn ${sub === 'locations_7' ? 'is-active' : ''}">
          ${ico('warehouse', 13)} 7 Lokasi
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('opname')" class="submenu-btn ${sub === 'opname' ? 'is-active' : ''}">
          ${ico('clipboard-list', 13)} Opname <span class="submenu-count num">${state.opnameSession.items.filter(i => i.physicalQty !== i.systemQty).length}</span>
        </button>
      </div>
    `;

    // SUB 1: FORM TRANSFER ANTAR-GUDANG + KONFIRMASI PENERIMAAN
    if (sub === 'transfer') {
      return `
        ${subMenu}
<div class="input-panel">
          <div class="input-panel-head">
            <div class="flex-row"><span class="input-tag">${ico('arrow-left-right', 12)} Buat Dokumen Transfer</span><h2 class="card-title">Kirim Barang Antar-Gudang / Toko / Pameran</h2></div>
          </div>
          <form onsubmit="window.MistyvoriApp.submitTransferForm(event)">
            <div class="form-grid-4">
              <div>
                <label class="form-label">Dari Lokasi Asal</label>
                <select name="fromWh" class="form-control">${state.warehouses.filter(w => w.id !== 'WH-TRN').map(w => `<option value="${w.id}">${esc(w.name)} (${fmt(w.totalPcs)} pcs)</option>`).join('')}</select>
              </div>
              <div>
                <label class="form-label">Ke Lokasi Tujuan</label>
                <select name="toWh" class="form-control">${state.warehouses.filter(w => w.id !== 'WH-TRN').map((w, i) => `<option value="${w.id}" ${i === 1 ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>
              </div>
              <div>
                <label class="form-label">Produk &amp; Jumlah Kirim</label>
                <div class="form-grid-2" style="gap:6px">
                  <select name="sku" class="form-control mono">${state.catalog.map(c => `<option value="${c.sku}">${c.sku}</option>`).join('')}</select>
                  <input name="sentQty" type="number" min="1" value="80" required class="form-control text-bold num" />
                </div>
              </div>
              <div>
                <label class="form-label">Penanggung Jawab Kirim &amp; Terima</label>
                <div class="form-grid-2" style="gap:6px">
                  <input name="senderPic" required value="Hendra" placeholder="Pengirim" class="form-control" />
                  <input name="receiverPic" required value="Nadia" placeholder="Penerima" class="form-control" />
                </div>
              </div>
            </div>
            <div class="flex-between flex-wrap" style="margin-top:12px;gap:10px">
              <input name="note" value="Pengiriman stok rutin antar-lokasi" class="form-control" style="max-width:420px" placeholder="Catatan surat jalan..." />
              <button type="submit" class="btn btn-coral">${ico('send', 14)} Terbitkan Surat Jalan &amp; Kirim ke Transit</button>
            </div>
          </form>
        </div>

        <div class="bento-card">
          <div class="card-head"><h2 class="card-title">Daftar Dokumen Transfer &amp; Konfirmasi Penerimaan</h2></div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr><th>No. Surat Jalan</th><th>Asal → Tujuan</th><th>Produk</th><th class="text-right">Kirim</th><th class="text-right">Terima</th><th>Penanggung Jawab</th><th>Status</th><th class="text-right">Aksi</th></tr>
              </thead>
              <tbody>
                ${state.transfers.map(t => {
                  const isTransit = t.status.includes('Transit');
                  const isDiff = t.status.includes('Selisih');
                  return `
                    <tr>
                      <td><div class="text-bold num">${esc(t.id)}</div><div class="text-muted" style="font-size:11px">${esc(t.date)}</div></td>
                      <td><div class="flex-row text-semi">${esc(t.fromName)} <span class="text-coral">${ico('arrow-right', 13)}</span> ${esc(t.toName)}</div><div class="text-muted" style="font-size:11px">${esc(t.note)}</div></td>
                      <td><div class="mono text-bold" style="font-size:11.5px">${esc(t.sku)}</div><div class="text-muted">${esc(t.product)}</div></td>
                      <td class="text-right text-semi num">${fmt(t.sentQty)}</td>
                      <td class="text-right text-semi num ${t.receivedQty === null ? 'text-muted' : t.receivedQty < t.sentQty ? 'text-red' : 'text-green'}">${t.receivedQty === null ? 'Menunggu' : fmt(t.receivedQty)}</td>
                      <td style="font-size:11.5px"><div>${esc(t.senderPic)}</div><div class="text-muted">→ ${esc(t.receiverPic)}</div></td>
                      <td><span class="flex-row text-semi"><span class="dot ${isTransit ? 'dot-amber' : isDiff ? 'dot-red' : 'dot-green'}"></span>${esc(t.status)}</span></td>
                      <td class="text-right">${isTransit ? `<button type="button" class="btn btn-xs btn-coral" onclick="window.MistyvoriApp.openConfirmTransferModal('${t.id}')">Konfirmasi Terima</button>` : `<span class="text-muted">Selesai</span>`}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // SUB 2: STOK PAMERAN / BAZAR 7 HARI (INLINE SIMULATOR + SELISIH + RIWAYAT + PIC)
    if (sub === 'event') {
      return `
        ${subMenu}
<div class="input-panel">
          <div class="input-panel-head">
            <div class="flex-row flex-wrap">
              <span class="input-tag">${ico('sliders-horizontal', 12)} Input Hitung Stok Pameran</span>
              <h2 class="card-title">${esc(ev.name)} · Penanggung Jawab: ${esc(ev.pic)}</h2>
            </div>
          </div>
          <form onsubmit="window.MistyvoriApp.submitEventNumbers(event)">
            <div class="form-grid-4">
              <div><label class="form-label">Stok Dikirim ke Pameran</label><input name="sentQty" type="number" min="1" value="${ev.sentQty}" required class="form-control text-bold num" /></div>
              <div><label class="form-label">Terjual Selama Pameran</label><input name="soldQty" type="number" min="0" value="${ev.soldQty}" required class="form-control text-bold num" /></div>
              <div><label class="form-label">Barang Rusak di Lokasi</label><input name="damagedQty" type="number" min="0" value="${ev.damagedQty}" required class="form-control text-bold num" /></div>
              <div><label class="form-label">Aktual Kembali di Gudang</label><input name="actualReturnQty" type="number" min="0" value="${ev.actualReturnQty}" required class="form-control text-bold num" /></div>
            </div>
            <div class="flex-between flex-wrap" style="margin-top:12px">
              <span class="text-muted num">Rumus Otomatis: Seharusnya Kembali = <strong>${fmt(ev.sentQty)} − ${fmt(ev.soldQty)} − ${fmt(ev.damagedQty)} = ${fmt(expectedReturn)} pcs</strong> · Selisih = <strong class="${variance > 0 ? 'text-red' : 'text-green'}">${fmt(variance)} pcs</strong></span>
              <button type="submit" class="btn btn-coral">Perbarui Perhitungan Pameran</button>
            </div>
          </form>
        </div>

        <div class="bento-row grid-12">
          <div class="span-7 bento-card">
            <div class="bento-row grid-3" style="gap:10px;margin-bottom:14px">
              <div class="sim-tile"><div class="sim-tile-label">Stok Dikirim ke Event</div><div class="sim-tile-val num">${fmt(ev.sentQty)} pcs</div></div>
              <div class="sim-tile is-green"><div class="sim-tile-label">Terjual Selama Event</div><div class="sim-tile-val num">${fmt(ev.soldQty)} pcs</div></div>
              <div class="sim-tile is-amber"><div class="sim-tile-label">Barang Rusak</div><div class="sim-tile-val num">${fmt(ev.damagedQty)} pcs</div></div>
              <div class="sim-tile"><div class="sim-tile-label">Seharusnya Kembali</div><div class="sim-tile-val num">${fmt(expectedReturn)} pcs</div></div>
              <div class="sim-tile"><div class="sim-tile-label">Aktual Kembali</div><div class="sim-tile-val num">${fmt(ev.actualReturnQty)} pcs</div></div>
              <div class="sim-tile ${variance > 0 ? 'is-solid-red' : 'is-solid-green'}"><div class="sim-tile-label">Selisih Stok</div><div class="sim-tile-val num">${fmt(variance)} pcs</div></div>
            </div>

            ${variance > 0 ? `
              <div class="audit-box">
                <div class="flex-between flex-wrap">
                  <strong style="color:#991B1B;font-size:12.5px">Rincian Produk Selisih (${fmt(variance)} pcs) &amp; Penanggung Jawab</strong>
                  <span class="text-bold text-red num">Nilai Modal: ${fmtRp(ev.missingBreakdown.reduce((s, m) => s + m.missingQty * m.hpp, 0))}</span>
                </div>
                ${ev.missingBreakdown.map(m => `
                  <div class="audit-row">
                    <div><span class="mono text-bold">${esc(m.sku)}</span> ${esc(m.product)}<div class="text-muted" style="font-size:11px">${esc(m.lastLog)}</div></div>
                    <div class="text-right"><span class="badge badge-red num">-${m.missingQty} pcs</span><div class="text-muted" style="font-size:10.5px;margin-top:2px">PIC: <strong>${esc(m.pic)}</strong></div></div>
                  </div>
                `).join('')}
              </div>
            ` : `<div class="sim-tile is-green text-semi">✓ Tidak ada selisih stok pada pameran ini.</div>`}
          </div>

          <div class="span-5 bento-card">
            <h2 class="card-title" style="margin-bottom:12px">Riwayat Pergerakan Barang &amp; Penanggung Jawab</h2>
            <ol class="timeline">
              ${ev.movementHistory.map(h => {
                const dotBg = h.type === 'variance' ? '#DC2626' : h.type === 'sale' ? '#F45D2F' : h.type === 'damage' ? '#F59E0B' : '#18181B';
                return `
                  <li class="timeline-item">
                    <span class="timeline-dot" style="background:${dotBg}"></span>
                    <div class="flex-between"><span class="text-muted num" style="font-size:11px">${esc(h.time)}</span><span class="badge ${h.type === 'variance' ? 'badge-red' : 'badge-neutral'} num">${esc(h.delta)}</span></div>
                    <div class="text-semi" style="margin-top:2px">${esc(h.action)}</div>
                    <div class="text-muted" style="font-size:11px">Penanggung Jawab: <strong>${esc(h.actor)}</strong></div>
                  </li>
                `;
              }).join('')}
            </ol>
          </div>
        </div>
      `;
    }

    // SUB 4: STOCK OPNAME (HITUNG FISIK & AJUKAN KOREKSI)
    if (sub === 'opname') {
      const op = state.opnameSession;
      return `
        ${subMenu}
        <div class="input-panel">
          <div class="input-panel-head">
            <h2 class="card-title">Sesi Opname Baru</h2>
          </div>
          <form onsubmit="window.MistyvoriApp.startNewOpname(event)">
            <div class="form-grid-3">
              <div>
                <label class="form-label">Lokasi Gudang</label>
                <select name="location" class="form-control">
                  <option>Gudang Pusat</option>
                  <option>Toko Bandung</option>
                  <option>Gudang Pameran</option>
                </select>
              </div>
              <div>
                <label class="form-label">Tanggal</label>
                <input name="date" type="date" value="2026-12-31" required class="form-control num" />
              </div>
              <div style="display:flex;align-items:flex-end;justify-content:flex-end">
                <button type="submit" class="btn btn-coral">${ico('plus', 14)} Mulai Sesi</button>
              </div>
            </div>
          </form>
        </div>

        <div class="bento-card">
          <div class="card-head">
            <div class="flex-row flex-wrap">
              <h2 class="card-title">${esc(op.id)} · ${esc(op.location)}</h2>
              <span class="badge badge-neutral num">${esc(op.date)}</span>
            </div>
            <button type="button" class="btn btn-sm btn-obsidian" onclick="window.MistyvoriApp.applyOpnameAdjustments()">Ajukan Koreksi Selisih</button>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>SKU &amp; Produk</th><th class="text-center">Rak</th><th class="text-right">Sistem</th><th class="text-right">Fisik</th><th class="text-right">Selisih</th><th>Status</th></tr></thead>
              <tbody>
                ${op.items.map((item, idx) => {
                  const diff = item.physicalQty - item.systemQty;
                  const diffCls = diff === 0 ? 'badge-green' : diff < 0 ? 'badge-red' : 'badge-indigo';
                  return `
                    <tr>
                      <td><div class="mono text-bold">${esc(item.sku)}</div><div class="text-muted">${esc(item.product)}</div></td>
                      <td class="text-center mono">${esc(item.bin)}</td>
                      <td class="text-right text-semi num">${fmt(item.systemQty)}</td>
                      <td class="text-right" style="width:110px">
                        <input type="number" min="0" value="${item.physicalQty}" onchange="window.MistyvoriApp.updateOpnameQty(${idx}, this.value)" class="form-control text-bold text-right num" style="height:34px" />
                      </td>
                      <td class="text-right"><span class="badge ${diffCls} num">${diff > 0 ? '+' + diff : diff}</span></td>
                      <td><span class="badge ${diff === 0 ? 'badge-green' : 'badge-amber'}">${diff === 0 ? 'Sesuai' : item.status}</span></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // SUB 3: DAFTAR 7 LOKASI PENYIMPANAN
    return `
      ${subMenu}
<div class="bento-row grid-3" style="gap:14px">
        ${state.warehouses.map(w => {
          const pct = Math.min(100, Math.round((w.totalPcs / w.capacity) * 100));
          return `
            <div class="bento-card">
              <div class="flex-between">
                <span class="badge ${w.sellable ? 'badge-green' : 'badge-amber'}">${w.sellable ? 'Bisa Dijual' : 'Non-Jual / Karantina'}</span>
                <span class="text-muted num" style="font-size:11px">${esc(w.id)}</span>
              </div>
              <h3 class="card-title" style="margin-top:10px">${esc(w.name)}</h3>
              <p class="card-desc">${esc(w.fungsi)} · ${esc(w.address)}</p>
              <div class="flex-between" style="margin-top:14px">
                <span class="kpi-val num" style="font-size:24px;margin:0">${fmt(w.totalPcs)} <span class="kpi-val-unit">pcs</span></span>
                <span class="text-muted num">${pct}% dari kapasitas ${fmt(w.capacity)}</span>
              </div>
              <div class="progress-track progress-track-sm hatch-track-neutral" style="margin-top:8px">
                <div class="${w.id === 'WH-MAIN' ? 'progress-fill-coral' : 'progress-fill-dark'}" style="width:${pct}%"></div>
              </div>
              <div class="text-muted" style="margin-top:10px">Penanggung Jawab: <strong style="color:#141414">${esc(w.pic)}</strong></div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // =========================================================================
  // MENU C: LOKASI RAK & KOTAK GUDANG (WAREHOUSE LOCATION MANAGEMENT)
  // =========================================================================
  function renderLocations(state, ui, app) {
    const { fmt, esc, ico } = h(app);
    const sub = ui.subTab || 'putaway';
    const q = ui.searchQuery.trim().toLowerCase();
    const filteredBins = state.bins.filter(b =>
      !q || [b.id, b.zone, b.rack, b.bin, b.sku || '', b.product, b.color, b.size].join(' ').toLowerCase().includes(q)
    );

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('putaway')" class="submenu-btn ${sub === 'putaway' ? 'is-active' : ''}">
          ${ico('plus', 13)} Atur Rak
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('map')" class="submenu-btn ${sub === 'map' ? 'is-active' : ''}">
          ${ico('grid-3x3', 13)} Peta Rak <span class="submenu-count num">${state.bins.length}</span>
        </button>
      </div>
    `;

    // SUB 1: FORM SIMPAN/ATUR LOKASI DI ATAS + TABEL DIREKTORI
    if (sub === 'putaway') {
      return `
        ${subMenu}
<div class="input-panel">
          <div class="input-panel-head">
            <div class="flex-row"><span class="input-tag">${ico('map-pin', 12)} Input Lokasi Rak</span><h2 class="card-title">Simpan Produk ke Alamat Zona – Rak – Kotak (Bin)</h2></div>
          </div>
          <form onsubmit="window.MistyvoriApp.submitAssignBin(event)">
            <div class="form-grid-4">
              <div>
                <label class="form-label">Pilih Alamat Zona · Rak · Kotak</label>
                <select name="binId" class="form-control mono">
                  ${state.bins.map(b => `<option value="${b.id}">Zona ${b.zone} · Rak ${b.rack} · Kotak ${b.bin} (${b.sku || 'Kosong'})</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">Pilih Produk &amp; Kode Varian (SKU)</label>
                <select name="catalogSku" class="form-control">
                  ${state.catalog.map(c => `<option value="${c.sku}">${c.sku} — ${esc(c.name)} (${esc(c.color)} · ${esc(c.size)})</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">Jumlah Disimpan (pcs)</label>
                <input name="qty" type="number" min="0" max="300" value="120" required class="form-control text-bold num" />
              </div>
              <div>
                <label class="form-label">Kode Batch Produksi</label>
                <input name="batch" value="BTH-2612-AZT-01" class="form-control mono" />
              </div>
            </div>
            <div class="flex-between flex-wrap" style="margin-top:12px">
              <span class="text-muted">Isi jumlah <strong>0</strong> jika ingin mengosongkan kotak rak tersebut.</span>
              <button type="submit" class="btn btn-coral">${ico('check-circle-2', 14)} Simpan Alamat Lokasi Produk</button>
            </div>
          </form>
        </div>

        <div class="bento-card">
          <div class="card-head">
            <div><h2 class="card-title">Daftar Alamat Penyimpanan Produk di Gudang Pusat</h2><p class="card-desc">Terhubung langsung ke panduan pengambilan di menu <strong>D. Ambil, Kemas &amp; Kirim</strong></p></div>
            <button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriApp.switchMenu('fulfillment','picking')">Coba Panduan Ambil di HP →</button>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>Kode Varian (SKU)</th><th>Produk &amp; Varian</th><th class="text-center">Zona</th><th class="text-center">Rak</th><th class="text-center">Kotak (Bin)</th><th class="text-right">Jumlah</th><th>Keterisian</th></tr></thead>
              <tbody>
                ${filteredBins.map(b => {
                  const pct = Math.min(100, Math.round((b.qty / b.capacity) * 100));
                  return `
                    <tr>
                      <td class="mono text-bold">${esc(b.sku || '— KOSONG —')}</td>
                      <td>
                        <div class="flex-row">
                          <span style="width:11px;height:11px;border-radius:9999px;background:${esc(b.colorHex)};border:1px solid rgba(0,0,0,0.16);display:inline-block"></span>
                          <span class="text-semi">${esc(b.product)}</span>
                          ${b.sku ? `<span class="text-muted">(${esc(b.color)} · ${esc(b.size)})</span>` : ''}
                        </div>
                      </td>
                      <td class="text-center"><span class="zone-badge">${esc(b.zone)}</span></td>
                      <td class="text-center text-bold num">${esc(b.rack)}</td>
                      <td class="text-center text-bold num">${esc(b.bin)}</td>
                      <td class="text-right text-bold num">${fmt(b.qty)} pcs</td>
                      <td style="width:170px">
                        <div class="flex-row">
                          <div class="progress-track progress-track-sm hatch-track-neutral" style="flex:1"><div class="${pct > 85 ? 'progress-fill-coral' : 'progress-fill-dark'}" style="width:${pct}%"></div></div>
                          <span class="text-muted num" style="width:34px;text-align:right">${pct}%</span>
                        </div>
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

    // SUB 2: PETA VISUAL RAK GUDANG
    const zoneMap = {};
    filteredBins.forEach(b => {
      if (!zoneMap[b.zone]) zoneMap[b.zone] = {};
      if (!zoneMap[b.zone][b.rack]) zoneMap[b.zone][b.rack] = [];
      zoneMap[b.zone][b.rack].push(b);
    });
    const selectedBin = state.bins.find(b => b.id === ui.selectedBinId) || state.bins[0];
    const heat = (qty, cap) => qty === 0 ? 'heat-0' : qty / cap < 0.4 ? 'heat-1' : qty / cap < 0.68 ? 'heat-2' : qty / cap < 0.88 ? 'heat-3' : 'heat-4';

    return `
      ${subMenu}
      <div class="bento-card">
        <div class="card-head">
          <div><h2 class="card-title">Peta Visual Zona – Rak – Kotak Gudang Pusat</h2><p class="card-desc">Warna lebih pekat berarti kotak rak hampir penuh. Klik kotak mana saja untuk melihat detailnya.</p></div>
          <button type="button" class="btn btn-sm btn-coral" onclick="window.MistyvoriApp.switchSubTab('putaway')">+ Ubah Isi Kotak Rak</button>
        </div>

        ${Object.keys(zoneMap).sort().map(zone => `
          <div class="zone-box">
            <div class="flex-between">
              <span class="flex-row text-bold"><span class="zone-badge">${zone}</span> Zona ${zone} ${zone === 'A' ? '— Tunik & Dress Wanita' : zone === 'B' ? '— Tunik Cream & Koko Pria' : '— Scarf & Mukena'}</span>
              <span class="text-muted num">${Object.keys(zoneMap[zone]).length} Rak</span>
            </div>
            ${Object.keys(zoneMap[zone]).sort().map(rack => `
              <div class="rack-row">
                <div class="rack-label num">RAK ${rack}</div>
                <div class="bin-grid">
                  ${zoneMap[zone][rack].sort((a, b) => a.bin.localeCompare(b.bin)).map(bin => `
                    <button type="button" onclick="window.MistyvoriApp.selectBin('${bin.id}')" class="bin-tile ${heat(bin.qty, bin.capacity)} ${selectedBin.id === bin.id ? 'is-selected' : ''}">
                      <div class="flex-between" style="font-size:11px;font-weight:700"><span class="num">Kotak ${bin.bin}</span><span class="num">${bin.qty}</span></div>
                      <div class="mono text-bold truncate" style="font-size:10.5px;margin-top:4px">${bin.sku || 'KOSONG'}</div>
                      <div class="truncate" style="font-size:9.8px;opacity:0.85">${bin.sku ? bin.color + ' · ' + bin.size : 'Tersedia'}</div>
                    </button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        `).join('')}

        <div class="bin-inspector">
          <div class="flex-row" style="gap:12px">
            <div class="coord-chip"><div style="font-size:9.5px;opacity:0.7">KOORDINAT</div><div class="mono text-bold num" style="font-size:15px">${esc(selectedBin.id)}</div></div>
            <div>
              <div class="text-bold" style="font-size:14px">${selectedBin.sku ? esc(selectedBin.product) + ' (' + esc(selectedBin.color) + ' · ' + esc(selectedBin.size) + ')' : 'Kotak Kosong'}</div>
              <div class="text-muted num">Kode Varian: <strong class="mono" style="color:#141414">${esc(selectedBin.sku || '-')}</strong> · Isi: <strong>${fmt(selectedBin.qty)} / ${fmt(selectedBin.capacity)} pcs</strong> · Batch ${esc(selectedBin.batch)}</div>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-obsidian" onclick="window.MistyvoriApp.switchSubTab('putaway')">Atur / Pindah Stok</button>
        </div>
      </div>
    `;
  }

  return { renderInbound, renderMultiWarehouse, renderLocations };
})();
