/* ==========================================================================
   Mistyvori Retail — Views: Warehouse Modules A, B, and C (Input-First UX)
   A: Barang Masuk & Cek Kualitas | B: Banyak Gudang & Pameran | C: Lokasi Rak
   ========================================================================== */

window.MistyvoriViewsABC = (function () {
  function h(app) { return app.helpers; }

  // =========================================================================
  // MENU A: INBOUND (PO, TERIMA & QC, BARCODE, VENDOR, RIWAYAT, DETAIL LOLOS/CACAT)
  // =========================================================================
  function renderInbound(state, ui, app) {
    const { fmt, esc, ico } = h(app);
    const sub = ui.subTab || 'create_po';
    const globalQ = ui.searchQuery.trim().toLowerCase();
    const tableQ = (ui.inboundTableSearch || '').trim().toLowerCase();
    const statusFilter = ui.inboundStatusFilter || 'ALL';
    const vendorFilter = ui.inboundVendorFilter || 'ALL';
    const dateSort = ui.inboundDateSort || 'desc';
    const defectFilter = ui.inboundDefectFilter || 'ALL';

    const filtered = state.inboundOrders.filter(o => {
      const matchGlobal = !globalQ || [o.id, o.batchCode, o.vendorName, o.sku, o.productName, o.status].join(' ').toLowerCase().includes(globalQ);
      const matchTable = !tableQ || [o.id, o.batchCode, o.vendorName, o.sku, o.productName, o.receivedDate, o.status].join(' ').toLowerCase().includes(tableQ);
      const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
      const matchVendor = vendorFilter === 'ALL' || o.vendorId === vendorFilter;
      return matchGlobal && matchTable && matchStatus && matchVendor;
    });

    const pendingPoCount = state.inboundOrders.filter(o => o.status === 'Menunggu Barang Datang').length;
    const historyList = state.inboundHistory || [];
    const mainTab = ['qc_passed_list', 'qc_defect_list', 'history'].includes(sub) ? 'receive' : sub;

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('create_po')" class="submenu-btn ${mainTab === 'create_po' ? 'is-active' : ''}">
          ${ico('plus', 13)} Buat PO <span class="submenu-count num">${pendingPoCount}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('receive')" class="submenu-btn ${mainTab === 'receive' ? 'is-active' : ''}">
          ${ico('clipboard-check', 13)} Terima &amp; QC <span class="submenu-count num">${state.inboundOrders.length}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('barcode')" class="submenu-btn ${mainTab === 'barcode' ? 'is-active' : ''}">
          ${ico('barcode', 13)} Barcode
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('vendors')" class="submenu-btn ${mainTab === 'vendors' ? 'is-active' : ''}">
          ${ico('alert-triangle', 13)} Vendor
        </button>
      </div>
    `;

    // HALAMAN BARU 1: RINCIAN BARANG LOLOS QC (DARI KLIK KOTAK LOLOS QC)
    if (sub === 'qc_passed_list') {
      const passedOrders = state.inboundOrders
        .filter(o => o.status !== 'Menunggu Barang Datang' && o.qcPassedQty > 0)
        .filter(o => !tableQ || [o.id, o.batchCode, o.vendorName, o.sku, o.productName, o.receivedDate].join(' ').toLowerCase().includes(tableQ))
        .sort((a, b) => dateSort === 'asc'
          ? String(a.isoDate || '').localeCompare(String(b.isoDate || ''))
          : String(b.isoDate || '').localeCompare(String(a.isoDate || '')));
      const totalPassed = passedOrders.reduce((s, o) => s + o.qcPassedQty, 0);

      return `
        ${subMenu}
        <div class="bento-card">
          <div class="card-head flex-wrap" style="gap:10px">
            <div class="flex-row flex-wrap" style="gap:10px">
              <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.switchSubTab('receive')">${ico('arrow-left', 13)} Kembali</button>
              <div>
                <h2 class="card-title">Daftar Barang Lolos Quality Control (Finish Good)</h2>
                <p class="card-desc">Total lolos QC: <strong class="text-green num">${fmt(totalPassed)} pcs</strong> dari ${passedOrders.length} gelombang produksi</p>
              </div>
            </div>
            <div class="flex-row flex-wrap" style="gap:8px">
              <input type="text" value="${esc(ui.inboundTableSearch || '')}" oninput="window.MistyvoriApp.setInboundTableFilter('search', this.value)" placeholder="Cari PO, produk, SKU, vendor..." class="form-control" style="width:230px;height:34px" />
              <select class="form-control" style="width:170px;height:34px" onchange="window.MistyvoriApp.setInboundTableFilter('dateSort', this.value)">
                <option value="desc" ${dateSort === 'desc' ? 'selected' : ''}>Tanggal: Terbaru</option>
                <option value="asc" ${dateSort === 'asc' ? 'selected' : ''}>Tanggal: Terlama</option>
              </select>
            </div>
          </div>

          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Tanggal QC</th>
                  <th>Nomor PO &amp; Batch</th>
                  <th>Produk &amp; Kode Varian</th>
                  <th>Konveksi / Vendor</th>
                  <th class="text-center">Kotak Rak</th>
                  <th>Pemeriksa QC</th>
                  <th class="text-right">Jumlah Lolos QC</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${passedOrders.length === 0 ? `<tr><td colspan="8" class="text-center text-muted" style="padding:24px">Belum ada barang lolos QC.</td></tr>` : passedOrders.map(o => `
                  <tr>
                    <td class="num text-semi">${esc(o.receivedDate)}</td>
                    <td><div class="text-bold num">${esc(o.id)}</div><div class="mono text-muted" style="font-size:11px">${esc(o.batchCode)}</div></td>
                    <td><div class="text-semi">${esc(o.productName)} (${esc(o.variant)})</div><div class="mono text-muted" style="font-size:11px">${esc(o.sku)}</div></td>
                    <td>${esc(o.vendorName)}</td>
                    <td class="text-center mono"><span class="badge badge-neutral">${esc(o.targetBin)}</span></td>
                    <td>${esc(o.inspector)}</td>
                    <td class="text-right text-bold text-green num" style="font-size:14px">${fmt(o.qcPassedQty)} pcs</td>
                    <td class="text-right">
                      <button type="button" class="btn btn-xs btn-red-soft" onclick="window.MistyvoriApp.deleteInboundPo('${esc(o.id)}')" title="Hapus &amp; pindahkan ke Riwayat">${ico('trash-2', 13)} Hapus</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // HALAMAN BARU 2: RINCIAN BARANG CACAT + KOLOM DEFECT (MINOR -> GUDANG MASUK | MAYOR -> RETUR & TUKAR)
    if (sub === 'qc_defect_list') {
      const defectRows = [];
      state.inboundOrders.forEach(o => {
        if (o.status === 'Menunggu Barang Datang') return;
        const list = (o.defects && o.defects.length > 0)
          ? o.defects
          : (o.qcRejectedQty > 0 ? [{ category: 'Cacat Produksi', severity: 'Minor', qty: o.qcRejectedQty, note: '-', photoTag: `FOTO_CACAT_${o.id}.jpg` }] : []);
        list.forEach((d, idx) => {
          const sev = d.severity === 'Mayor' ? 'Mayor' : 'Minor';
          defectRows.push({
            poId: o.id, batchCode: o.batchCode, receivedDate: o.receivedDate, isoDate: o.isoDate || '',
            vendorName: o.vendorName, sku: o.sku, productName: o.productName, variant: o.variant,
            defectIdx: idx, category: d.category, severity: sev, qty: d.qty,
            note: d.note, photoTag: d.photoTag
          });
        });
      });

      const filteredDefects = defectRows
        .filter(r => defectFilter === 'ALL' || r.severity === defectFilter)
        .filter(r => !tableQ || [r.poId, r.vendorName, r.sku, r.productName, r.category, r.severity].join(' ').toLowerCase().includes(tableQ))
        .sort((a, b) => dateSort === 'asc'
          ? String(a.isoDate).localeCompare(String(b.isoDate))
          : String(b.isoDate).localeCompare(String(a.isoDate)));

      const minorSum = defectRows.filter(r => r.severity === 'Minor').reduce((s, r) => s + r.qty, 0);
      const mayorSum = defectRows.filter(r => r.severity === 'Mayor').reduce((s, r) => s + r.qty, 0);

      return `
        ${subMenu}
        <div class="bento-card">
          <div class="card-head flex-wrap" style="gap:10px">
            <div class="flex-row flex-wrap" style="gap:10px">
              <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.switchSubTab('receive')">${ico('arrow-left', 13)} Kembali</button>
              <div>
                <h2 class="card-title">Daftar Barang Cacat (Reject) &amp; Penentuan Defect</h2>
                <p class="card-desc">Pilih <strong>Minor</strong> (otomatis masuk <strong>Gudang Masuk</strong>) atau <strong>Mayor</strong> (otomatis masuk <strong>Retur &amp; Tukar</strong>)</p>
              </div>
            </div>
            <div class="flex-row flex-wrap" style="gap:8px">
              <span class="badge badge-amber num">Minor: ${fmt(minorSum)} pcs → Gudang</span>
              <span class="badge badge-red num">Mayor: ${fmt(mayorSum)} pcs → Retur &amp; Tukar</span>
            </div>
          </div>

          <div class="flex-row flex-wrap" style="gap:8px;margin-bottom:14px">
            <input type="text" value="${esc(ui.inboundTableSearch || '')}" oninput="window.MistyvoriApp.setInboundTableFilter('search', this.value)" placeholder="Cari PO, produk, jenis cacat, vendor..." class="form-control" style="max-width:260px;height:34px" />
            <select class="form-control" style="width:170px;height:34px" onchange="window.MistyvoriApp.setInboundTableFilter('defectFilter', this.value)">
              <option value="ALL" ${defectFilter === 'ALL' ? 'selected' : ''}>Semua Defect</option>
              <option value="Minor" ${defectFilter === 'Minor' ? 'selected' : ''}>Defect Minor (Gudang)</option>
              <option value="Mayor" ${defectFilter === 'Mayor' ? 'selected' : ''}>Defect Mayor (Retur)</option>
            </select>
            <select class="form-control" style="width:170px;height:34px" onchange="window.MistyvoriApp.setInboundTableFilter('dateSort', this.value)">
              <option value="desc" ${dateSort === 'desc' ? 'selected' : ''}>Tanggal: Terbaru</option>
              <option value="asc" ${dateSort === 'asc' ? 'selected' : ''}>Tanggal: Terlama</option>
            </select>
          </div>

          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Tanggal QC</th>
                  <th>No. PO &amp; Vendor</th>
                  <th>Produk &amp; Kode Varian</th>
                  <th>Jenis Cacat &amp; Bukti</th>
                  <th class="text-right">Qty Cacat</th>
                  <th>Defect (Minor / Mayor)</th>
                  <th>Tujuan Otomatis</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${filteredDefects.length === 0 ? `<tr><td colspan="8" class="text-center text-muted" style="padding:24px">Tidak ada barang cacat yang cocok.</td></tr>` : filteredDefects.map(r => `
                  <tr>
                    <td class="num text-semi">${esc(r.receivedDate)}</td>
                    <td><div class="text-bold num">${esc(r.poId)}</div><div class="text-muted" style="font-size:11px">${esc(r.vendorName)}</div></td>
                    <td><div class="text-semi">${esc(r.productName)} (${esc(r.variant)})</div><div class="mono text-muted" style="font-size:11px">${esc(r.sku)}</div></td>
                    <td>
                      <div class="text-bold">${esc(r.category)}</div>
                      <div class="text-muted" style="font-size:11px">${esc(r.note)} · <span class="mono">${esc(r.photoTag)}</span></div>
                    </td>
                    <td class="text-right text-bold text-red num">${fmt(r.qty)} pcs</td>
                    <td>
                      <select class="form-control" style="width:115px;height:32px;font-weight:700" onchange="window.MistyvoriApp.changeDefectSeverity('${esc(r.poId)}', ${r.defectIdx}, this.value)">
                        <option value="Minor" ${r.severity === 'Minor' ? 'selected' : ''}>Minor</option>
                        <option value="Mayor" ${r.severity === 'Mayor' ? 'selected' : ''}>Mayor</option>
                      </select>
                    </td>
                    <td>
                      ${r.severity === 'Minor'
                        ? `<span class="badge badge-amber">Gudang Masuk (Minor)</span>`
                        : `<span class="badge badge-red">Retur &amp; Tukar</span>`}
                    </td>
                    <td class="text-right">
                      <button type="button" class="btn btn-xs btn-red-soft" onclick="window.MistyvoriApp.deleteDefectEntry('${esc(r.poId)}', ${r.defectIdx})" title="Hapus catatan cacat">${ico('trash-2', 13)} Hapus</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // HALAMAN BARU 3: RIWAYAT EDIT & HAPUS (DENGAN RESTORE)
    if (sub === 'history') {
      return `
        ${subMenu}
        <div class="bento-card">
          <div class="card-head flex-wrap" style="gap:10px">
            <div class="flex-row flex-wrap" style="gap:10px">
              <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.switchSubTab('receive')">${ico('arrow-left', 13)} Kembali</button>
              <div>
                <h2 class="card-title">Riwayat Edit &amp; Hapus Data Penerimaan (${historyList.length})</h2>
                <p class="card-desc">Hanya mencatat perubahan <strong>Edit</strong> setelah QC tersimpan dan aksi <strong>Hapus</strong> (simpan QC awal tidak dicatat di sini). Klik <strong>Restore</strong> untuk mengembalikan.</p>
              </div>
            </div>
          </div>
          ${historyList.length === 0 ? `
            <div class="bento-well text-center text-muted" style="padding:32px">Belum ada riwayat Edit atau Hapus.</div>
          ` : `
            <div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr><th>Tanggal &amp; Waktu</th><th>Aksi</th><th>Nomor PO &amp; Batch</th><th>Ringkasan Perubahan / Data</th><th class="text-right">Kembalikan</th></tr>
                </thead>
                <tbody>
                  ${historyList.map(hist => `
                    <tr>
                      <td class="num text-semi">${esc(hist.timestamp)}</td>
                      <td><span class="badge ${hist.action === 'Hapus' ? 'badge-red' : 'badge-amber'}">${esc(hist.action)}</span></td>
                      <td><div class="text-bold num">${esc(hist.poId)}</div><div class="mono text-muted" style="font-size:11px">${esc(hist.batchCode)}</div></td>
                      <td>${esc(hist.summary)}</td>
                      <td class="text-right">
                        <button type="button" class="btn btn-xs btn-coral" onclick="window.MistyvoriApp.restoreInboundHistory('${esc(hist.histId)}')">${ico('rotate-ccw', 12)} Restore</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      `;
    }

    // SUB 1 (TERIMA & QC): REALTIME PENERIMAAN AKTIF + FILTER/SEARCH/RIWAYAT + TOMBOL QC -> EDIT + HAPUS
    if (sub === 'receive') {
      const activeSim = state.inboundOrders.find(o => o.id === ui.selectedInboundPoId) || filtered[0] || state.inboundOrders[0];
      const statuses = ['Menunggu Barang Datang', 'Selesai Cek Kualitas', 'Selesai Cek (Ada Selisih)', 'Perlu Klaim Vendor'];
      return `
        ${subMenu}

        <!-- REALTIME PENERIMAAN AKTIF (KOTAK LOLOS QC & BARANG CACAT BISA DIKLIK) -->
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
              <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.openInboundDetail('${activeSim.id}')">Lihat Foto &amp; Rincian Cacat</button>
            </div>
            <div class="bento-row grid-6" style="gap:10px;margin-bottom:0">
              <div class="sim-tile"><div class="sim-tile-label">PO Produksi</div><div class="sim-tile-val num">${fmt(activeSim.poQty)} pcs</div></div>
              <div class="sim-tile"><div class="sim-tile-label">Barang Diterima</div><div class="sim-tile-val num">${fmt(activeSim.receivedQty)} pcs</div></div>
              <button type="button" onclick="window.MistyvoriApp.switchSubTab('qc_passed_list')" class="sim-tile is-green" style="text-align:left;border:1.5px solid #86EFAC;cursor:pointer" title="Klik untuk melihat semua barang lolos QC">
                <div class="flex-between"><span class="sim-tile-label">Lolos Cek (QC)</span><span style="font-size:10px;font-weight:700">Lihat →</span></div>
                <div class="sim-tile-val num">${fmt(activeSim.qcPassedQty)} pcs</div>
              </button>
              <button type="button" onclick="window.MistyvoriApp.switchSubTab('qc_defect_list')" class="sim-tile is-red" style="text-align:left;border:1.5px solid #FCA5A5;cursor:pointer" title="Klik untuk melihat daftar barang cacat & pilih Minor/Mayor">
                <div class="flex-between"><span class="sim-tile-label">Barang Cacat</span><span style="font-size:10px;font-weight:700">Detail →</span></div>
                <div class="sim-tile-val num">${fmt(activeSim.qcRejectedQty)} pcs</div>
              </button>
              <div class="sim-tile is-amber"><div class="sim-tile-label">Kurang Kirim</div><div class="sim-tile-val num">${fmt(activeSim.shortageQty)} pcs</div></div>
              <div class="sim-tile is-dark"><div class="sim-tile-label">Stok Siap Dijual</div><div class="sim-tile-val num">${fmt(activeSim.sellableQty)} pcs</div></div>
            </div>
          </div>
        ` : `
          <div class="bento-card" style="margin-bottom:16px">
            <div class="card-head">
              <div>
                <div class="flex-row flex-wrap">
                  <span class="input-tag">${ico('refresh-cw', 12)} Realtime</span>
                  <h2 class="card-title">Penerimaan Aktif (Belum Ada PO)</h2>
                </div>
                <p class="card-desc">Mulai dari 0 — terbitkan PO terlebih dahulu di tab <strong>Buat PO</strong> lalu lakukan <strong>QC</strong> di tabel bawah.</p>
              </div>
              <button type="button" class="btn btn-xs btn-coral" onclick="window.MistyvoriApp.switchSubTab('create_po')">+ Buat PO Baru</button>
            </div>
            <div class="bento-row grid-6" style="gap:10px;margin-bottom:0">
              <div class="sim-tile"><div class="sim-tile-label">PO Produksi</div><div class="sim-tile-val num">0 pcs</div></div>
              <div class="sim-tile"><div class="sim-tile-label">Barang Diterima</div><div class="sim-tile-val num">0 pcs</div></div>
              <button type="button" onclick="window.MistyvoriApp.switchSubTab('qc_passed_list')" class="sim-tile is-green" style="text-align:left;border:1.5px solid #86EFAC;cursor:pointer">
                <div class="flex-between"><span class="sim-tile-label">Lolos Cek (QC)</span><span style="font-size:10px;font-weight:700">Lihat →</span></div>
                <div class="sim-tile-val num">0 pcs</div>
              </button>
              <button type="button" onclick="window.MistyvoriApp.switchSubTab('qc_defect_list')" class="sim-tile is-red" style="text-align:left;border:1.5px solid #FCA5A5;cursor:pointer">
                <div class="flex-between"><span class="sim-tile-label">Barang Cacat</span><span style="font-size:10px;font-weight:700">Detail →</span></div>
                <div class="sim-tile-val num">0 pcs</div>
              </button>
              <div class="sim-tile is-amber"><div class="sim-tile-label">Kurang Kirim</div><div class="sim-tile-val num">0 pcs</div></div>
              <div class="sim-tile is-dark"><div class="sim-tile-label">Stok Siap Dijual</div><div class="sim-tile-val num">0 pcs</div></div>
            </div>
          </div>
        `}

        <!-- TABLE OF RECEIVING & BATCHES -->
        <div class="bento-card">
          <div class="card-head flex-wrap" style="gap:10px">
            <div>
              <h2 class="card-title">Daftar Penerimaan Barang &amp; Gelombang Produksi (Batch)</h2>
              <p class="card-desc">Klik <strong>QC</strong> untuk periksa barang datang (tombol otomatis berubah menjadi <strong>Edit</strong> setelah disimpan), atau klik baris untuk melihat ringkasan realtime.</p>
            </div>
            <span class="badge badge-neutral num">${filtered.length} PO</span>
          </div>

          <div class="flex-between flex-wrap" style="gap:10px;margin-bottom:14px">
            <div class="flex-row flex-wrap" style="gap:8px;flex:1">
              <input type="text" value="${esc(ui.inboundTableSearch || '')}" oninput="window.MistyvoriApp.setInboundTableFilter('search', this.value)" placeholder="Cari No. PO (PO2026001), batch, vendor, produk, atau SKU..." class="form-control" style="max-width:300px;height:36px" />
              <select class="form-control" style="width:185px;height:36px" onchange="window.MistyvoriApp.setInboundTableFilter('status', this.value)">
                <option value="ALL">Semua Status</option>
                ${statuses.map(st => `<option value="${esc(st)}" ${statusFilter === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}
              </select>
              <select class="form-control" style="width:190px;height:36px" onchange="window.MistyvoriApp.setInboundTableFilter('vendor', this.value)">
                <option value="ALL">Semua Konveksi</option>
                ${state.vendors.map(v => `<option value="${esc(v.id)}" ${vendorFilter === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}
              </select>
            </div>
            <button type="button" class="btn btn-sm btn-outline" onclick="window.MistyvoriApp.switchSubTab('history')">
              ${ico('history', 14)} Riwayat <span class="badge badge-neutral num" style="margin-left:4px">${historyList.length}</span>
            </button>
          </div>

          <div class="table-scroll">
            <table class="data-table is-compact">
              <thead>
                <tr>
                  <th>PO &amp; Batch</th>
                  <th>Tanggal</th>
                  <th>Konveksi</th>
                  <th>Produk &amp; SKU</th>
                  <th class="text-right">PO</th>
                  <th class="text-right">Datang</th>
                  <th class="text-right">Lolos</th>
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
                        ${isPending
                          ? `<button type="button" class="btn btn-xs btn-coral" onclick="window.MistyvoriApp.openEditInboundModal('${o.id}')" style="margin-right:4px">QC</button>`
                          : `<button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriApp.openEditInboundModal('${o.id}')" style="margin-right:4px">Edit</button>`}
                        <button type="button" class="btn btn-xs btn-red-soft" onclick="window.MistyvoriApp.deleteInboundPo('${o.id}')" title="Hapus &amp; pindahkan ke Riwayat" style="margin-right:4px">${ico('trash-2', 13)}</button>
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
      if (!activePo) {
        return `
          ${subMenu}
          <div class="bento-card" style="padding:40px 24px;text-align:center">
            <h2 class="card-title">Belum Ada Batch Produksi untuk Dicetak Barcode</h2>
            <p class="card-desc" style="margin:6px auto 14px;max-width:440px">Buat Pesanan Pembelian (PO) terlebih dahulu di tab <strong>Buat PO</strong>, lalu lakukan pemeriksaan di <strong>Terima &amp; QC</strong> untuk mencetak label barcode.</p>
            <button type="button" class="btn btn-sm btn-coral" onclick="window.MistyvoriApp.switchSubTab('create_po')">+ Buat PO Baru</button>
          </div>
        `;
      }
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

    // SUB 4: EVALUASI VENDOR, TAMBAH VENDOR, BLACKLIST, ALAMAT & NOMOR HP AKTIF
    const ranked = [...state.vendors].map(v => {
      const defectRate = v.totalReceived > 0 ? (v.totalRejected / v.totalReceived) * 100 : 0;
      const shortageRate = v.totalPO > 0 ? (v.totalShortage / v.totalPO) * 100 : 0;
      return { ...v, defectRate, shortageRate, issueRate: defectRate + shortageRate };
    }).sort((a, b) => b.issueRate - a.issueRate);

    const waHref = raw => {
      const digits = String(raw || '').replace(/\D/g, '');
      const normalized = digits.startsWith('0') ? '62' + digits.slice(1) : digits;
      return `https://wa.me/${normalized}`;
    };

    return `
      ${subMenu}
      <div class="input-panel">
        <div class="input-panel-head">
          <div class="flex-row"><span class="input-tag">${ico('plus', 12)} Vendor / Konveksi</span><h2 class="card-title">Tambah Vendor / Pemasok Baru</h2></div>
        </div>
        <form onsubmit="window.MistyvoriApp.submitNewVendor(event)">
          <div class="form-grid-4">
            <div>
              <label class="form-label">Nama Konveksi / Vendor</label>
              <input name="name" required placeholder="Contoh: CV Busana Mulia" class="form-control" />
            </div>
            <div>
              <label class="form-label">Kota &amp; Spesialisasi</label>
              <div class="form-grid-2" style="gap:6px">
                <input name="city" required value="Bandung" placeholder="Kota" class="form-control" />
                <input name="specialty" required value="Tunik &amp; Dress" placeholder="Produk" class="form-control" />
              </div>
            </div>
            <div>
              <label class="form-label">Alamat Lengkap Vendor</label>
              <input name="address" required placeholder="Jl. Raya Kopo No. 120, Bandung" class="form-control" />
            </div>
            <div>
              <label class="form-label">Nomor HP Aktif (WA / Telepon)</label>
              <input name="phone" required placeholder="0812-3456-7890" class="form-control num" />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:12px">
            <button type="submit" class="btn btn-coral">${ico('plus', 14)} Simpan Vendor Baru</button>
          </div>
        </form>
      </div>

      <div class="bento-card" style="margin-bottom:16px">
        <div class="card-head">
          <div>
            <h2 class="card-title">Daftar Konveksi / Pemasok (${ranked.length})</h2>
            <p class="card-desc">Klik tombol telepon pada Nomor HP untuk langsung menghubungi vendor melalui WhatsApp atau Telepon</p>
          </div>
          <span class="badge badge-red num">${ranked.filter(v => v.blacklisted).length} Blacklist</span>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Vendor &amp; Status</th>
                <th>Alamat Vendor</th>
                <th>Nomor HP Aktif</th>
                <th class="text-right">Cacat</th>
                <th class="text-right">Kurang</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${ranked.map((v, i) => `
                <tr style="${v.blacklisted ? 'background:#FEF2F2' : ''}">
                  <td>
                    <div class="flex-row flex-wrap">
                      <strong>#${i + 1} ${esc(v.name)}</strong>
                      ${v.blacklisted ? '<span class="badge badge-red">BLACKLIST</span>' : '<span class="badge badge-green">Aktif</span>'}
                    </div>
                    <div class="text-muted" style="font-size:11px">${esc(v.city)} · ${esc(v.specialty)}</div>
                  </td>
                  <td style="max-width:240px">${esc(v.address || '-')}</td>
                  <td style="white-space:nowrap">
                    <div class="flex-row" style="gap:6px">
                      <a href="${waHref(v.phone)}" target="_blank" rel="noopener" class="btn btn-xs btn-green-soft num" title="Hubungi via WhatsApp">
                        ${ico('phone', 12)} ${esc(v.phone || '-')}
                      </a>
                      <a href="tel:${esc(String(v.phone || '').replace(/[^0-9+]/g, ''))}" class="btn btn-xs btn-outline" title="Telepon langsung">Telp</a>
                    </div>
                  </td>
                  <td class="text-right text-red text-bold num">${v.defectRate.toFixed(1)}% <span class="text-muted">(${v.totalRejected})</span></td>
                  <td class="text-right text-amber text-bold num">${v.shortageRate.toFixed(1)}% <span class="text-muted">(${v.totalShortage})</span></td>
                  <td class="text-right">
                    <button type="button" class="btn btn-xs ${v.blacklisted ? 'btn-obsidian' : 'btn-red-soft'}" onclick="window.MistyvoriApp.toggleVendorBlacklist('${esc(v.id)}')">
                      ${ico('ban', 12)} ${v.blacklisted ? 'Buka Blacklist' : 'Blacklist'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="bento-card">
        <div class="card-head"><div><h2 class="card-title">Grafik Persentase Cacat &amp; Kurang Kirim per Vendor</h2></div></div>
        <div class="chart-well">${window.MistyvoriCharts.renderVendorScorecardChart(ranked)}</div>
      </div>
    `;
  }

  // =========================================================================
  // MENU B: BANYAK GUDANG & PAMERAN (GUDANG MASUK: TOTAL GUDANG / MINOR / FINISH GOOD)
  // =========================================================================
  function renderMultiWarehouse(state, ui, app) {
    const { fmt, fmtRp, esc, ico } = h(app);
    const sub = ui.subTab || 'transfer';
    const whDateSort = ui.whDateSort || 'desc';
    const ev = state.activeEvent;
    const expectedReturn = Math.max(0, ev.sentQty - ev.soldQty - ev.damagedQty);
    const variance = expectedReturn - ev.actualReturnQty;
    const pendingTrf = state.transfers.filter(t => t.status.includes('Transit')).length;

    // Kumpulkan barang Finish Good (Lolos QC) & Barang Minor (dari Defect Inbound)
    const finishGoodRows = state.inboundOrders
      .filter(o => o.status !== 'Menunggu Barang Datang' && o.qcPassedQty > 0)
      .map(o => ({
        date: o.receivedDate, isoDate: o.isoDate || '', poId: o.id, batchCode: o.batchCode,
        sku: o.sku, product: `${o.productName} (${o.variant})`, vendor: o.vendorName,
        bin: o.targetBin, qty: o.qcPassedQty, category: 'Finish Good', detail: 'Lolos Quality Control (Siap Jual)'
      }));

    const minorRows = [];
    state.inboundOrders.forEach(o => {
      if (o.status === 'Menunggu Barang Datang' || !Array.isArray(o.defects)) return;
      o.defects.forEach(d => {
        if ((d.severity || 'Minor') === 'Minor') {
          minorRows.push({
            date: o.receivedDate, isoDate: o.isoDate || '', poId: o.id, batchCode: o.batchCode,
            sku: o.sku, product: `${o.productName} (${o.variant})`, vendor: o.vendorName,
            bin: 'Gudang Minor', qty: d.qty, category: 'Minor', detail: `${d.category} — ${d.note}`
          });
        }
      });
    });

    const totalFinishGood = finishGoodRows.reduce((s, r) => s + r.qty, 0);
    const totalMinor = minorRows.reduce((s, r) => s + r.qty, 0);
    const totalGudangMasuk = totalFinishGood + totalMinor;

    const topSummaryCards = `
      <div class="bento-row grid-3" style="gap:12px;margin-bottom:14px">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('wh_all_items')" class="bento-card" style="text-align:left;cursor:pointer;border:${sub === 'wh_all_items' ? '2px solid #F45D2F' : '1px solid #E4E4E7'}">
          <div class="flex-between"><span class="kpi-label">Total Barang Gudang</span><span class="badge badge-dark">Lihat Daftar →</span></div>
          <div class="kpi-val num" style="font-size:26px;margin-top:6px">${fmt(totalGudangMasuk)} <span class="kpi-val-unit">pcs</span></div>
          <div class="text-muted" style="font-size:11.5px;margin-top:4px">Gabungan Finish Good + Barang Minor</div>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('wh_minor_items')" class="bento-card" style="text-align:left;cursor:pointer;border:${sub === 'wh_minor_items' ? '2px solid #F45D2F' : '1px solid #FDE6B8'};background:#FFFDF7">
          <div class="flex-between"><span class="kpi-label">Total Barang Minor</span><span class="badge badge-amber">Lihat Daftar →</span></div>
          <div class="kpi-val num" style="font-size:26px;color:#B45309;margin-top:6px">${fmt(totalMinor)} <span class="kpi-val-unit">pcs</span></div>
          <div class="text-muted" style="font-size:11.5px;margin-top:4px">Otomatis masuk dari Defect Minor QC</div>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('wh_finish_items')" class="bento-card" style="text-align:left;cursor:pointer;border:${sub === 'wh_finish_items' ? '2px solid #F45D2F' : '1px solid #C6F0D8'};background:#F6FEF9">
          <div class="flex-between"><span class="kpi-label">Total Barang Finish Good</span><span class="badge badge-green">Lihat Daftar →</span></div>
          <div class="kpi-val text-green num" style="font-size:26px;margin-top:6px">${fmt(totalFinishGood)} <span class="kpi-val-unit">pcs</span></div>
          <div class="text-muted" style="font-size:11.5px;margin-top:4px">Barang Lolos QC Inbound Siap Jual</div>
        </button>
      </div>
    `;

    const mainTab = ['wh_all_items', 'wh_minor_items', 'wh_finish_items'].includes(sub) ? 'transfer' : sub;
    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('transfer')" class="submenu-btn ${mainTab === 'transfer' ? 'is-active' : ''}">
          ${ico('arrow-left-right', 13)} Transfer <span class="submenu-count num">${pendingTrf}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('event')" class="submenu-btn ${mainTab === 'event' ? 'is-active' : ''}">
          ${ico('scale', 13)} Event <span class="submenu-count num">${variance > 0 ? '-' + variance : 'OK'}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('locations_7')" class="submenu-btn ${mainTab === 'locations_7' ? 'is-active' : ''}">
          ${ico('warehouse', 13)} 7 Lokasi
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('opname')" class="submenu-btn ${mainTab === 'opname' ? 'is-active' : ''}">
          ${ico('clipboard-list', 13)} Opname <span class="submenu-count num">${state.opnameSession.items.filter(i => i.physicalQty !== i.systemQty).length}</span>
        </button>
      </div>
    `;

    // HALAMAN BARU GUDANG: DAFTAR TOTAL GUDANG / MINOR / FINISH GOOD
    if (sub === 'wh_all_items' || sub === 'wh_minor_items' || sub === 'wh_finish_items') {
      const list = (sub === 'wh_all_items' ? [...finishGoodRows, ...minorRows] : sub === 'wh_minor_items' ? minorRows : finishGoodRows)
        .sort((a, b) => whDateSort === 'asc'
          ? String(a.isoDate).localeCompare(String(b.isoDate))
          : String(b.isoDate).localeCompare(String(a.isoDate)));
      const heading = sub === 'wh_all_items'
        ? 'Daftar Semua Barang Gudang Masuk (Finish Good + Minor)'
        : sub === 'wh_minor_items'
          ? 'Daftar Barang Defect Minor di Gudang Masuk'
          : 'Daftar Barang Finish Good (Lolos QC Inbound)';

      return `
        ${topSummaryCards}
        ${subMenu}
        <div class="bento-card">
          <div class="card-head flex-wrap" style="gap:10px">
            <div class="flex-row flex-wrap" style="gap:10px">
              <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.switchSubTab('transfer')">${ico('arrow-left', 13)} Kembali</button>
              <div>
                <h2 class="card-title">${heading}</h2>
                <p class="card-desc">Total: <strong class="num">${fmt(list.reduce((s, r) => s + r.qty, 0))} pcs</strong> (${list.length} item catatan masuk)</p>
              </div>
            </div>
            <select class="form-control" style="width:170px;height:34px" onchange="window.MistyvoriApp.setInboundTableFilter('whDateSort', this.value)">
              <option value="desc" ${whDateSort === 'desc' ? 'selected' : ''}>Tanggal: Terbaru</option>
              <option value="asc" ${whDateSort === 'asc' ? 'selected' : ''}>Tanggal: Terlama</option>
            </select>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Tanggal Masuk</th>
                  <th>No. PO &amp; Vendor</th>
                  <th>Produk &amp; Kode Varian</th>
                  <th>Kategori</th>
                  <th>Keterangan</th>
                  <th>Rak / Area</th>
                  <th class="text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `<tr><td colspan="7" class="text-center text-muted" style="padding:24px">Belum ada data barang pada kategori ini.</td></tr>` : list.map(r => `
                  <tr>
                    <td class="num text-semi">${esc(r.date)}</td>
                    <td><div class="text-bold num">${esc(r.poId)}</div><div class="text-muted" style="font-size:11px">${esc(r.vendor)}</div></td>
                    <td><div class="text-semi">${esc(r.product)}</div><div class="mono text-muted" style="font-size:11px">${esc(r.sku)}</div></td>
                    <td><span class="badge ${r.category === 'Minor' ? 'badge-amber' : 'badge-green'}">${esc(r.category)}</span></td>
                    <td>${esc(r.detail)}</td>
                    <td class="mono">${esc(r.bin)}</td>
                    <td class="text-right text-bold num">${fmt(r.qty)} pcs</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // SUB 1: FORM TRANSFER ANTAR-GUDANG + KONFIRMASI PENERIMAAN
    if (sub === 'transfer') {
      return `
        ${topSummaryCards}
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
        ${topSummaryCards}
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
        ${topSummaryCards}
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
                ${op.items.length === 0 ? `<tr><td colspan="6" class="text-center text-muted" style="padding:24px">Belum ada data opname. Klik <strong>+ Input → Mulai Sesi</strong> setelah ada barang tersimpan di Lokasi Rak.</td></tr>` : op.items.map((item, idx) => {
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
      ${topSummaryCards}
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
