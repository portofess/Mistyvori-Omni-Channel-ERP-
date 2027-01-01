/* ==========================================================================
   Mistyvori Retail — Views: Warehouse Modules D, E, and F (Input-First UX)
   D: Ambil, Kemas & Kirim | E: Retur & Penukaran Produk | F: Analisis Stok & Modal
   ========================================================================== */

window.MistyvoriViewsDEF = (function () {
  function h(app) { return app.helpers; }

  // =========================================================================
  // MENU D: AMBIL BARANG, KEMAS & KIRIM (PICKING, PACKING & SHIPPING — 9 LANGKAH)
  // =========================================================================
  function renderFulfillment(state, ui, app) {
    const { fmt, esc, ico } = h(app);
    const sub = ui.subTab || 'picking';

    const pickingList = state.fulfillmentTasks.filter(t => t.stage === 'picking');
    const packingList = state.fulfillmentTasks.filter(t => t.stage === 'packing');
    const shippingList = state.fulfillmentTasks.filter(t => t.stage === 'shipping');
    const shippedList = state.fulfillmentTasks.filter(t => t.stage === 'shipped');

    const stepHighlight = sub === 'picking' ? [1, 2, 3, 4] : sub === 'packing' ? [5, 6, 7] : sub === 'shipping' ? [8, 9] : [];
    const steps9 = [
      '1. Pesanan Masuk', '2. Reservasi Stok', '3. Daftar & Lokasi Rak', '4. Scan Ambil (Picker)',
      '5. Cek Ulang (Packer)', '6. Tolak Jika Salah', '7. Cetak Resi', '8. Serah Ekspedisi', '9. Stok Keluar & Update'
    ];

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('picking')" class="submenu-btn ${sub === 'picking' ? 'is-active' : ''}">
          ${ico('smartphone', 13)} Ambil <span class="submenu-count num">${pickingList.length}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('packing')" class="submenu-btn ${sub === 'packing' ? 'is-active' : ''}">
          ${ico('package-check', 13)} Kemas <span class="submenu-count num">${packingList.length}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('shipping')" class="submenu-btn ${sub === 'shipping' ? 'is-active' : ''}">
          ${ico('truck', 13)} Ekspedisi <span class="submenu-count num">${shippingList.length}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('staff')" class="submenu-btn ${sub === 'staff' ? 'is-active' : ''}">
          ${ico('users', 13)} Staf
        </button>
      </div>
      <div class="stepper-9">
        ${steps9.map((label, i) => `
          <div class="step-chip ${stepHighlight.includes(i + 1) ? 'is-active' : ''}">
            <span class="step-num">${i + 1}</span><span>${label.replace(/^\d+\.\s*/, '')}</span>
          </div>
        `).join('')}
      </div>
    `;

    // SUB 1: AMBIL BARANG (PICKING VIA HP / HANDHELD SCANNER)
    if (sub === 'picking') {
      const current = pickingList[0];
      return `
        ${subMenu}
<div class="bento-row grid-12">
          <div class="span-6 bento-card">
            <h2 class="card-title" style="margin-bottom:12px">Layar HP / Scanner Staf Pengambil (Picker)</h2>
            ${!current ? `
              <div class="sim-tile is-green" style="padding:20px;text-align:center">
                <div class="text-bold" style="font-size:15px">✓ Semua Antrean Pengambilan Sudah Selesai!</div>
                <p style="margin-top:6px">Lanjutkan ke tab <strong>2. Cek Ulang &amp; Kemas Paket</strong> atau tarik pesanan baru di menu Pesanan Penjualan.</p>
                <button type="button" class="btn btn-sm btn-obsidian" style="margin-top:10px" onclick="window.MistyvoriApp.switchSubTab('packing')">Lanjut ke Cek Ulang &amp; Kemas →</button>
              </div>
            ` : `
              <div class="handheld-frame">
                <div class="handheld-target">
                  <div class="flex-between" style="font-size:11.5px;margin-bottom:8px">
                    <span>Pesanan <strong>${esc(current.orderId)}</strong> · ${esc(current.channel)}</span>
                    <span class="badge badge-coral">Stok Sudah Direservasi</span>
                  </div>
                  <div style="font-size:10px;opacity:0.7;text-transform:uppercase">Ambil Barang di Alamat Rak Berikut:</div>
                  <div class="coord-grid">
                    <div class="coord-cell"><div style="font-size:10px;opacity:0.7">ZONA</div><div class="coord-val num" style="color:#FF8A65">${esc(current.zone)}</div></div>
                    <div class="coord-cell"><div style="font-size:10px;opacity:0.7">RAK</div><div class="coord-val num">${esc(current.rack)}</div></div>
                    <div class="coord-cell"><div style="font-size:10px;opacity:0.7">KOTAK (BIN)</div><div class="coord-val num">${esc(current.bin)}</div></div>
                  </div>
                </div>
                <div class="bento-well flex-between" style="margin-bottom:12px">
                  <div>
                    <div class="text-bold" style="font-size:14px">${esc(current.product)} (${esc(current.color)} · ${esc(current.size)})</div>
                    <div class="text-muted">Kode Varian: <strong class="mono" style="color:#141414">${esc(current.sku)}</strong> · Pembeli: ${esc(current.customer)}</div>
                  </div>
                  <div style="background:#fff;border:1px solid #E4E4E7;border-radius:10px;padding:6px 12px;text-align:center">
                    <div style="font-size:9.5px;color:#71717A">AMBIL</div>
                    <div class="text-bold text-coral num" style="font-size:16px">${current.qty} pcs</div>
                  </div>
                </div>
                <form onsubmit="window.MistyvoriApp.verifyPickScan(event, '${current.id}')">
                  <div class="flex-row" style="margin-bottom:8px">
                    <input id="pick-scan-input" type="text" class="form-control mono" placeholder="Scan atau ketik kode barcode produk..." />
                    <button type="submit" class="btn btn-coral">Scan &amp; Ambil</button>
                  </div>
                  <div class="form-grid-2" style="gap:8px">
                    <button type="button" class="btn btn-sm btn-green-soft" onclick="window.MistyvoriApp.runPickScan('${current.id}', '${current.sku}')">✓ Simulasi Scan Benar (${esc(current.sku)})</button>
                    <button type="button" class="btn btn-sm btn-red-soft" onclick="window.MistyvoriApp.runPickScan('${current.id}', 'AZT-CRM-XXL')">✕ Tes Scan Salah Warna/Size</button>
                  </div>
                </form>
                ${ui.pickFeedback ? `<div class="scan-feedback ${ui.pickFeedback.ok ? 'ok' : 'err'}">${ico(ui.pickFeedback.ok ? 'check-circle-2' : 'x-octagon', 16)}<span>${esc(ui.pickFeedback.msg)}</span></div>` : ''}
              </div>
            `}
          </div>

          <div class="span-6 bento-card">
            <h2 class="card-title" style="margin-bottom:12px">Daftar Antrean Ambil Barang (${pickingList.length} Pesanan)</h2>
            <div style="display:flex;flex-direction:column;gap:9px">
              ${pickingList.length === 0 ? `<div class="bento-well text-muted">Tidak ada antrean pengambilan lagi.</div>` : pickingList.map(t => `
                <div style="border:1px solid #ECECEF;border-radius:14px;padding:12px 14px" class="flex-between">
                  <div>
                    <div class="flex-row"><strong class="num">${esc(t.orderId)}</strong><span class="badge badge-neutral">${esc(t.channel)}</span><span class="badge badge-dark mono">Rak ${esc(t.locationCode)}</span></div>
                    <div style="margin-top:4px">${esc(t.product)} (${esc(t.color)} · ${esc(t.size)}) · <strong class="num">${t.qty} pcs</strong></div>
                    <div class="text-muted" style="font-size:11px">Staf Pengambil: ${esc(t.pickerName)}</div>
                  </div>
                  <span class="badge badge-coral">Menunggu Scan</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // SUB 2: CEK ULANG & KEMAS PAKET (PACKING — TOLAK OTOMATIS JIKA SALAH WARNA/SIZE/JUMLAH + CETAK RESI)
    if (sub === 'packing') {
      const current = packingList[0];
      return `
        ${subMenu}
<div class="bento-row grid-12">
          <div class="span-7 input-panel" style="margin-bottom:0">
            <div class="input-panel-head">
              <div class="flex-row"><span class="input-tag">${ico('package-check', 12)} Verifikasi Ulang Meja Packing</span><h2 class="card-title">Cek Ulang Barcode &amp; Cetak Resi</h2></div>
            </div>
            ${!current ? `
              <div class="sim-tile is-green" style="padding:18px;text-align:center">
                <div class="text-bold">Semua paket di meja packing sudah selesai dikemas!</div>
                <button type="button" class="btn btn-sm btn-obsidian" style="margin-top:10px" onclick="window.MistyvoriApp.switchSubTab('shipping')">Lanjut Serah Ekspedisi →</button>
              </div>
            ` : `
              <div class="bento-well" style="margin-bottom:14px">
                <div class="flex-between flex-wrap">
                  <div>
                    <div class="flex-row"><strong class="num" style="font-size:15px">${esc(current.orderId)}</strong><span class="badge badge-neutral">${esc(current.channel)}</span><span class="badge badge-indigo">Diambil ${esc(current.pickedAt || 'Baru saja')} oleh ${esc(current.pickerName)}</span></div>
                    <div class="text-bold" style="margin-top:6px;font-size:14px">${esc(current.product)} — Warna: ${esc(current.color)} · Ukuran: ${esc(current.size)}</div>
                    <div class="text-muted">Target Verifikasi: Kode <strong class="mono" style="color:#141414">${esc(current.sku)}</strong> · Jumlah: <strong class="num" style="color:#F45D2F">${current.qty} pcs</strong> · Kurir: ${esc(current.courier)}</div>
                  </div>
                </div>
              </div>

              <form onsubmit="window.MistyvoriApp.verifyPackCheck(event, '${current.id}')">
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Scan Ulang Kode Barcode Produk</label>
                    <input id="pack-sku-input" name="sku" required value="${esc(current.sku)}" class="form-control mono text-bold" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Jumlah Fisik Dimasukkan ke Paket (pcs)</label>
                    <input id="pack-qty-input" name="qty" type="number" min="1" required value="${current.qty}" class="form-control text-bold num" />
                  </div>
                </div>
                <div class="flex-row flex-wrap" style="gap:8px;margin-top:4px">
                  <button type="submit" class="btn btn-coral">${ico('printer', 14)} Verifikasi Cocok &amp; Cetak Resi (${esc(current.awb)})</button>
                  <button type="button" class="btn btn-sm btn-red-soft" onclick="window.MistyvoriApp.testPackMismatch('${current.id}', 'color')">✕ Tes Salah Warna/Ukuran</button>
                  <button type="button" class="btn btn-sm btn-red-soft" onclick="window.MistyvoriApp.testPackMismatch('${current.id}', 'qty')">✕ Tes Salah Jumlah</button>
                </div>
              </form>
              ${ui.packFeedback ? `<div class="scan-feedback ${ui.packFeedback.ok ? 'ok' : 'err'}">${ico(ui.packFeedback.ok ? 'check-circle-2' : 'x-octagon', 16)}<span>${esc(ui.packFeedback.msg)}</span></div>` : ''}
            `}
          </div>

          <div class="span-5 bento-card">
            <h2 class="card-title" style="margin-bottom:10px">Antrean Meja Kemas (${packingList.length} Paket)</h2>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${packingList.length === 0 ? `<div class="bento-well text-muted">Belum ada paket menunggu verifikasi kemas.</div>` : packingList.map(t => `
                <div style="border:1px solid #ECECEF;border-radius:12px;padding:10px 12px">
                  <div class="flex-between"><strong class="num">${esc(t.orderId)}</strong><span class="mono text-muted" style="font-size:11px">${esc(t.awb)}</span></div>
                  <div style="margin-top:3px">${esc(t.product)} (${esc(t.color)} · ${esc(t.size)}) × <strong>${t.qty}</strong></div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // SUB 3: SERAH TERIMA EKSPEDISI (LANGKAH 8 & 9)
    if (sub === 'shipping') {
      return `
        ${subMenu}
<div class="bento-row grid-12">
          <div class="span-7 bento-card">
            <div class="card-head">
              <div><h2 class="card-title">Paket Siap Diserahkan ke Ekspedisi (${shippingList.length})</h2><p class="card-desc">Resi sudah tercetak dan lulus cek ulang packer</p></div>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${shippingList.length === 0 ? `<div class="bento-well text-muted">Semua paket siap kirim sudah diserahkan ke kurir ekspedisi.</div>` : shippingList.map(t => `
                <div style="border:1px solid #ECECEF;border-radius:14px;padding:13px 15px" class="flex-between flex-wrap">
                  <div>
                    <div class="flex-row"><strong class="num">${esc(t.orderId)}</strong><span class="badge badge-dark">${esc(t.courier)}</span><span class="mono text-muted">${esc(t.awb)}</span></div>
                    <div style="margin-top:4px">${esc(t.customer)} — ${esc(t.product)} (${esc(t.color)} · ${esc(t.size)}) × <strong>${t.qty} pcs</strong></div>
                    <div class="text-muted" style="font-size:11px">Dikemas oleh ${esc(t.packerName)} pukul ${esc(t.packedAt || 'Baru saja')}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-coral" onclick="window.MistyvoriApp.handoverToCourier('${t.id}')">${ico('send', 14)} Serahkan ke Ekspedisi</button>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="span-5 bento-card">
            <h2 class="card-title" style="margin-bottom:10px">Sudah Diserahkan Hari Ini (${shippedList.length})</h2>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${shippedList.length === 0 ? `<div class="bento-well text-muted">Belum ada paket yang diserahkan ke kurir pada sesi ini.</div>` : shippedList.map(t => `
                <div class="sim-tile is-green">
                  <div class="flex-between"><strong class="num">${esc(t.orderId)}</strong><span class="mono" style="font-size:11px">${esc(t.awb)}</span></div>
                  <div style="font-size:12px;margin-top:3px">${esc(t.product)} × ${t.qty} · ${esc(t.courier)} · Stok fisik berkurang otomatis</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }

    // SUB 4: PRODUKTIVITAS STAF GUDANG
    return `
      ${subMenu}
      <div class="bento-card">
        <div class="card-head">
          <div><h2 class="card-title">Catatan Produktivitas Staf Gudang (Picker &amp; Packer)</h2><p class="card-desc">Diperbarui otomatis setiap kali staf menyelesaikan scan pengambilan dan verifikasi pengemasan</p></div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Nama Staf</th><th>Peran di Gudang</th><th class="text-right">Paket Selesai Hari Ini</th><th class="text-right">Rata-rata Waktu / Paket</th><th class="text-right">Akurasi Scan</th><th class="text-right">Salah Kirim Dicegah</th></tr></thead>
            <tbody>
              ${state.staffProductivity.map(s => `
                <tr>
                  <td class="text-bold">${esc(s.name)}</td>
                  <td><span class="badge ${s.role.includes('Picker') ? 'badge-neutral' : 'badge-coral'}">${esc(s.role)}</span></td>
                  <td class="text-right text-bold num" style="font-size:15px">${fmt(s.completedToday)} paket</td>
                  <td class="text-right num">${s.avgMinutes} menit</td>
                  <td class="text-right"><span class="badge badge-green num">${s.scanAccuracy.toFixed(1)}%</span></td>
                  <td class="text-right text-bold text-coral num">${s.errorsBlocked} kasus</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // MENU E: RETUR & PENUKARAN PRODUK (TERHUBUNG OTOMATIS DENGAN DEFECT MAYOR INBOUND)
  // =========================================================================
  function renderExchange(state, ui, app) {
    const { fmt, fmtRp, esc, ico } = h(app);
    const sub = ui.subTab || 'submit';
    const returDateSort = ui.returDateSort || 'desc';

    // Kumpulkan barang retur otomatis dari Defect MAYOR di Inbound QC
    const returRows = [];
    (state.inboundOrders || []).forEach(o => {
      if (o.status === 'Menunggu Barang Datang' || !Array.isArray(o.defects)) return;
      o.defects.forEach((d, idx) => {
        if (d.severity === 'Mayor') {
          returRows.push({
            id: `${o.id}-D${idx + 1}`,
            poId: o.id,
            defectIdx: idx,
            kind: 'Retur (Cacat Mayor QC)',
            date: o.receivedDate,
            isoDate: o.isoDate || '2026-12-31',
            source: o.vendorName,
            product: `${o.productName} (${o.variant})`,
            sku: o.sku,
            qty: d.qty,
            detail: `${d.category} · ${d.note}`,
            photo: d.photoTag,
            status: 'Masuk Area Retur (Mayor)'
          });
        }
      });
    });

    const tukarRows = (state.exchanges || []).map(x => ({
      id: x.id,
      kind: x.type,
      date: x.requestDate || '31 Des 2026',
      isoDate: x.requestDate || '2026-12-31',
      source: `${x.customer} (${x.channel})`,
      product: `${x.origProduct} → ${x.newProduct}`,
      sku: x.newSku || '-',
      qty: x.qty,
      detail: `Biaya Layanan ${fmtRp(x.serviceFee)} · Total ${fmtRp(x.totalCustomerPay)}`,
      photo: x.photoProof,
      status: x.stage
    }));

    const totalReturPcs = returRows.reduce((s, r) => s + r.qty, 0);
    const totalTukarPcs = tukarRows.reduce((s, r) => s + r.qty, 0);
    const totalAllCount = returRows.length + tukarRows.length;
    const totalAllPcs = totalReturPcs + totalTukarPcs;

    const topSummaryCards = `
      <div class="bento-row grid-3" style="gap:12px;margin-bottom:14px">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('list_all')" class="bento-card" style="text-align:left;cursor:pointer;border:${sub === 'list_all' ? '2px solid #F45D2F' : '1px solid #E4E4E7'}">
          <div class="flex-between"><span class="kpi-label">Total Menu Retur &amp; Tukar</span><span class="badge badge-dark">Lihat Daftar →</span></div>
          <div class="kpi-val num" style="font-size:26px;margin-top:6px">${fmt(totalAllCount)} <span class="kpi-val-unit">data (${fmt(totalAllPcs)} pcs)</span></div>
          <div class="text-muted" style="font-size:11.5px;margin-top:4px">Gabungan Retur Mayor + Penukaran Pelanggan</div>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('list_retur')" class="bento-card" style="text-align:left;cursor:pointer;border:${sub === 'list_retur' ? '2px solid #F45D2F' : '1px solid #FBCACA'};background:#FEF7F7">
          <div class="flex-between"><span class="kpi-label">Total Menu Retur</span><span class="badge badge-red">Lihat Daftar →</span></div>
          <div class="kpi-val text-red num" style="font-size:26px;margin-top:6px">${fmt(returRows.length)} <span class="kpi-val-unit">data (${fmt(totalReturPcs)} pcs)</span></div>
          <div class="text-muted" style="font-size:11.5px;margin-top:4px">Otomatis masuk dari Defect Mayor QC Inbound</div>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('list_tukar')" class="bento-card" style="text-align:left;cursor:pointer;border:${sub === 'list_tukar' ? '2px solid #F45D2F' : '1px solid #FAD3C6'};background:#FFF8F6">
          <div class="flex-between"><span class="kpi-label">Total Menu Tukar</span><span class="badge badge-coral">Lihat Daftar →</span></div>
          <div class="kpi-val text-coral num" style="font-size:26px;margin-top:6px">${fmt(tukarRows.length)} <span class="kpi-val-unit">data (${fmt(totalTukarPcs)} pcs)</span></div>
          <div class="text-muted" style="font-size:11.5px;margin-top:4px">Pengajuan Tukar Ukuran, Warna &amp; Model</div>
        </button>
      </div>
    `;

    const pendingInspect = state.exchanges.filter(e => e.stage !== 'Selesai & Tercatat Pembukuan').length;
    const mainTab = ['list_all', 'list_retur', 'list_tukar'].includes(sub) ? 'submit' : sub;

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('submit')" class="submenu-btn ${mainTab === 'submit' ? 'is-active' : ''}">
          ${ico('plus', 13)} Pengajuan
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('inspect')" class="submenu-btn ${mainTab === 'inspect' ? 'is-active' : ''}">
          ${ico('clipboard-check', 13)} Cek &amp; Kirim <span class="submenu-count num">${pendingInspect}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('rules')" class="submenu-btn ${mainTab === 'rules' ? 'is-active' : ''}">
          ${ico('settings', 13)} Aturan
        </button>
      </div>
    `;

    // HALAMAN BARU 1-3: DAFTAR TOTAL RETUR & TUKAR / KHUSUS RETUR / KHUSUS TUKAR
    if (sub === 'list_all' || sub === 'list_retur' || sub === 'list_tukar') {
      const combined = (sub === 'list_all' ? [...returRows, ...tukarRows] : sub === 'list_retur' ? returRows : tukarRows)
        .sort((a, b) => returDateSort === 'asc'
          ? String(a.isoDate).localeCompare(String(b.isoDate))
          : String(b.isoDate).localeCompare(String(a.isoDate)));
      const heading = sub === 'list_all'
        ? 'Daftar Gabungan Retur &amp; Tukar'
        : sub === 'list_retur'
          ? 'Daftar Barang Retur (Defect Mayor dari QC Inbound)'
          : 'Daftar Pengajuan Tukar Produk (Ukuran, Warna &amp; Model)';

      return `
        ${topSummaryCards}
        ${subMenu}
        <div class="bento-card">
          <div class="card-head flex-wrap" style="gap:10px">
            <div class="flex-row flex-wrap" style="gap:10px">
              <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.switchSubTab('submit')">${ico('arrow-left', 13)} Kembali</button>
              <div>
                <h2 class="card-title">${heading}</h2>
                <p class="card-desc">Total: <strong class="num">${combined.length} data (${fmt(combined.reduce((s, r) => s + r.qty, 0))} pcs)</strong></p>
              </div>
            </div>
            <select class="form-control" style="width:170px;height:34px" onchange="window.MistyvoriApp.setInboundTableFilter('returDateSort', this.value)">
              <option value="desc" ${returDateSort === 'desc' ? 'selected' : ''}>Tanggal: Terbaru</option>
              <option value="asc" ${returDateSort === 'asc' ? 'selected' : ''}>Tanggal: Terlama</option>
            </select>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>ID / Sumber</th>
                  <th>Jenis</th>
                  <th>Produk</th>
                  <th class="text-right">Qty</th>
                  <th>Rincian &amp; Bukti</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${combined.length === 0 ? `<tr><td colspan="7" class="text-center text-muted" style="padding:24px">Belum ada data pada daftar ini.</td></tr>` : combined.map(r => `
                  <tr>
                    <td class="num text-semi">${esc(r.date)}</td>
                    <td><div class="text-bold num">${esc(r.id)}</div><div class="text-muted" style="font-size:11px">${esc(r.source)}</div></td>
                    <td><span class="badge ${r.kind.includes('Retur') ? 'badge-red' : 'badge-coral'}">${esc(r.kind)}</span></td>
                    <td class="text-semi">${esc(r.product)}</td>
                    <td class="text-right text-bold num">${fmt(r.qty)} pcs</td>
                    <td><div>${esc(r.detail)}</div><div class="mono text-muted" style="font-size:10.5px">${esc(r.photo || '-')}</div></td>
                    <td><span class="badge ${r.status.includes('Selesai') ? 'badge-green' : r.status.includes('Mayor') ? 'badge-red' : 'badge-amber'}">${esc(r.status)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // SUB 1: FORMULIR PENGAJUAN PENUKARAN (VALIDASI 2 HARI, VIDEO UNBOXING, TARIF 25K/30K/35K, SELISIH HARGA, RESERVASI)
    if (sub === 'submit') {
      return `
        ${topSummaryCards}
        ${subMenu}
<div class="input-panel">
          <div class="input-panel-head">
            <div class="flex-row flex-wrap">
              <span class="input-tag">${ico('repeat', 12)} Ajukan Penukaran Produk</span>
              <h2 class="card-title">Formulir Pengajuan Penukaran &amp; Kalkulator Biaya Otomatis</h2>
            </div>
            <div class="flex-row flex-wrap" style="font-size:11px">
              <span class="badge badge-neutral">Ukuran: Rp25.000</span>
              <span class="badge badge-neutral">Warna: Rp30.000</span>
              <span class="badge badge-coral">Model: Rp35.000</span>
            </div>
          </div>

          <form onsubmit="window.MistyvoriApp.submitExchangeForm(event)">
            <div class="form-grid-4">
              <div>
                <label class="form-label">Kanal Penjualan (Menentukan Aturan)</label>
                <select id="ex-channel" name="channel" onchange="window.MistyvoriApp.recalcExchangePreview()" class="form-control">
                  ${state.exchangeChannelRules.map(r => `<option value="${esc(r.channel)}">${esc(r.channel)} (Maks. ${r.maxDays} hari)</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">Nama Pembeli &amp; No. Pesanan</label>
                <input name="customer" required placeholder="Contoh: Ibu Nadira (MV-2612-006)" class="form-control" />
              </div>
              <div>
                <label class="form-label">Tanggal Barang Diterima Pembeli</label>
                <input id="ex-received" name="receivedDate" type="date" value="2026-12-30" onchange="window.MistyvoriApp.recalcExchangePreview()" required class="form-control num" />
              </div>
              <div>
                <label class="form-label">Tanggal Pengajuan Penukaran</label>
                <input id="ex-request" name="requestDate" type="date" value="2026-12-31" onchange="window.MistyvoriApp.recalcExchangePreview()" required class="form-control num" />
              </div>
            </div>

            <div class="form-grid-4" style="margin-top:10px">
              <div>
                <label class="form-label">Jenis Penukaran</label>
                <select id="ex-type" name="type" onchange="window.MistyvoriApp.recalcExchangePreview()" class="form-control">
                  <option value="Penukaran Ukuran">Penukaran Ukuran (Size)</option>
                  <option value="Penukaran Warna">Penukaran Warna</option>
                  <option value="Penukaran Model">Penukaran Model</option>
                </select>
              </div>
              <div>
                <label class="form-label">Produk yang Dikembalikan</label>
                <select id="ex-orig" name="origSku" onchange="window.MistyvoriApp.recalcExchangePreview()" class="form-control">
                  ${state.catalog.map(c => `<option value="${c.sku}" data-price="${c.sellPrice}">${esc(c.name)} (${esc(c.color)} · ${esc(c.size)}) — ${fmtRp(c.sellPrice)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">Produk Pengganti (Direservasi Otomatis)</label>
                <select id="ex-new" name="newSku" onchange="window.MistyvoriApp.recalcExchangePreview()" class="form-control">
                  ${state.catalog.map((c, idx) => `<option value="${c.sku}" data-price="${c.sellPrice}" ${idx === 1 ? 'selected' : ''}>${esc(c.name)} (${esc(c.color)} · ${esc(c.size)}) — ${fmtRp(c.sellPrice)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">Jumlah Ditukar (pcs)</label>
                <input id="ex-qty" name="qty" type="number" min="1" value="1" oninput="window.MistyvoriApp.recalcExchangePreview()" required class="form-control text-bold num" />
              </div>
            </div>

            <div class="form-grid-2" style="margin-top:10px">
              <div>
                <label class="form-label">${ico('video', 13)} Upload Bukti Video Unboxing (Wajib tanpa jeda)</label>
                <input name="videoProof" type="text" required value="video_unboxing_pelanggan.mp4" placeholder="Nama file / tautan video unboxing" class="form-control" />
              </div>
              <div>
                <label class="form-label">${ico('image', 13)} Upload Foto Kondisi Barang &amp; Hangtag</label>
                <input name="photoProof" type="text" required value="foto_hangtag_utuh.jpg" placeholder="Nama file / tautan foto bukti" class="form-control" />
              </div>
            </div>

            <!-- LIVE AUTO-CALCULATION SUMMARY -->
            <div id="exchange-calc-box" class="bento-row grid-4" style="gap:10px;margin:14px 0 12px">
              <div class="sim-tile is-green"><div class="sim-tile-label">Validasi Masa Pengajuan</div><div class="text-bold num" style="font-size:15px;margin-top:3px">✓ Lolos (1 dari maks. 2 hari)</div></div>
              <div class="sim-tile"><div class="sim-tile-label">Biaya Pelayanan</div><div class="text-bold num" style="font-size:15px;margin-top:3px">Rp25.000</div></div>
              <div class="sim-tile"><div class="sim-tile-label">Selisih Harga Produk</div><div class="text-bold num" style="font-size:15px;margin-top:3px">Rp0</div></div>
              <div class="sim-tile is-dark"><div class="sim-tile-label">Total Dibayar Pembeli</div><div class="text-bold num" style="font-size:15px;margin-top:3px;color:#FF8A65">Rp25.000</div></div>
            </div>

            <div class="flex-between flex-wrap">
              <span class="text-muted">Saat diajukan, stok <strong>produk pengganti langsung direservasi</strong> dan tiket masuk ke antrean pemeriksaan Area Retur.</span>
              <button type="submit" class="btn btn-coral">${ico('check-circle-2', 14)} Simpan Pengajuan &amp; Reservasi Pengganti</button>
            </div>
          </form>
        </div>

        <div class="bento-card">
          <div class="card-head">
            <h2 class="card-title">Daftar Pengajuan Penukaran Terbaru</h2>
            <button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriApp.switchSubTab('inspect')">Proses Pemeriksaan &amp; Kirim Ulang →</button>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>ID &amp; Pembeli</th><th>Jenis &amp; Validasi Hari</th><th>Asal → Produk Pengganti</th><th class="text-right">Biaya Layanan</th><th class="text-right">Selisih Harga</th><th class="text-right">Total</th><th>Status</th></tr></thead>
              <tbody>
                ${state.exchanges.map(x => `
                  <tr>
                    <td><div class="text-bold num">${esc(x.id)}</div><div class="text-muted">${esc(x.customer)} · ${esc(x.channel)}</div></td>
                    <td>
                      <div class="text-semi">${esc(x.type)} (${x.qty} pcs)</div>
                      <span class="badge ${x.validWindow ? 'badge-green' : 'badge-red'} num" style="margin-top:3px">${x.validWindow ? 'Lolos' : 'Lewat Batas'} (${x.daysElapsed} hari)</span>
                    </td>
                    <td>
                      <div class="text-muted" style="font-size:11.5px">${esc(x.origProduct)}</div>
                      <div class="text-semi">→ ${esc(x.newProduct)} ${x.replacementReserved ? '<span class="badge badge-coral" style="font-size:9.5px">Stok Direservasi</span>' : ''}</div>
                    </td>
                    <td class="text-right num">${fmtRp(x.serviceFee)}</td>
                    <td class="text-right num">${fmtRp(x.priceDiff)}</td>
                    <td class="text-right text-bold num">${fmtRp(x.totalCustomerPay)}</td>
                    <td><span class="badge ${x.accountingSynced ? 'badge-green' : 'badge-amber'}">${esc(x.stage)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // SUB 2: PEMERIKSAAN BARANG KEMBALI, KIRIM ULANG & PENCATATAN KE PEMBUKUAN
    if (sub === 'inspect') {
      return `
        ${topSummaryCards}
        ${subMenu}
<div style="display:flex;flex-direction:column;gap:12px">
          ${state.exchanges.map(x => `
            <div class="bento-card flex-between flex-wrap" style="gap:14px">
              <div style="flex:1;min-width:260px">
                <div class="flex-row flex-wrap">
                  <strong class="num" style="font-size:14px">${esc(x.id)}</strong>
                  <span class="badge badge-neutral">${esc(x.channel)}</span>
                  <span class="badge ${x.accountingSynced ? 'badge-green' : 'badge-coral'}">${esc(x.stage)}</span>
                </div>
                <div style="margin-top:6px"><strong>${esc(x.customer)}</strong> · ${esc(x.type)} (${x.qty} pcs): <span class="text-muted">${esc(x.origProduct)}</span> → <strong>${esc(x.newProduct)}</strong></div>
                <div class="flex-row flex-wrap text-muted" style="margin-top:6px;font-size:11.5px;gap:12px">
                  <span class="badge badge-indigo mono">${ico('video', 12)} ${esc(x.videoProof)}</span>
                  <span class="badge badge-neutral mono">${ico('image', 12)} ${esc(x.photoProof)}</span>
                  <span class="num">Biaya Layanan: <strong>${fmtRp(x.serviceFee)}</strong> · Selisih Harga: <strong>${fmtRp(x.priceDiff)}</strong> · Total: <strong style="color:#141414">${fmtRp(x.totalCustomerPay)}</strong></span>
                </div>
              </div>
              <div class="flex-row flex-wrap">
                ${x.stage === 'Menunggu Pemeriksaan Barang Kembali' ? `
                  <button type="button" class="btn btn-sm btn-obsidian" onclick="window.MistyvoriApp.advanceExchangeStage('${x.id}')">${ico('check-circle-2', 14)} Lolos Pemeriksaan Retur → Siap Kirim Ulang</button>
                ` : x.stage === 'Siap Kirim Ulang' ? `
                  <button type="button" class="btn btn-sm btn-coral" onclick="window.MistyvoriApp.advanceExchangeStage('${x.id}')">${ico('send', 14)} Kirim Ulang &amp; Catat ke Pembukuan</button>
                ` : `
                  <span class="badge badge-green">✓ Terkirim (${esc(x.reshipAwb)}) &amp; Tercatat di Pembukuan</span>
                `}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // SUB 3: PENGATURAN ATURAN FLEKSIBEL PER KANAL
    return `
      ${topSummaryCards}
      ${subMenu}
<div class="bento-card">
        <div class="card-head"><h2 class="card-title">Kebijakan Penukaran Produk per Kanal</h2></div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Kanal Penjualan</th><th class="text-center">Maks. Hari</th><th class="text-right">Tukar Ukuran</th><th class="text-right">Tukar Warna</th><th class="text-right">Tukar Model</th><th class="text-center">Wajib Video Unboxing</th><th>Catatan Kebijakan</th></tr></thead>
            <tbody>
              ${state.exchangeChannelRules.map(r => `
                <tr>
                  <td class="text-bold">${esc(r.channel)}</td>
                  <td class="text-center"><span class="badge badge-dark num">${r.maxDays} hari</span></td>
                  <td class="text-right text-semi num">${fmtRp(r.feeSize)}</td>
                  <td class="text-right text-semi num">${fmtRp(r.feeColor)}</td>
                  <td class="text-right text-semi num">${fmtRp(r.feeModel)}</td>
                  <td class="text-center"><span class="badge ${r.requireVideo ? 'badge-coral' : 'badge-neutral'}">${r.requireVideo ? 'Wajib' : 'Opsional'}</span></td>
                  <td class="text-muted">${esc(r.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // MENU F: ANALISIS KESEHATAN STOK & MODAL (INVENTORY INTELLIGENCE)
  // =========================================================================
  function renderIntelligence(state, ui, app) {
    const { fmt, fmtRp, esc, ico } = h(app);
    const sub = ui.subTab || 'capital';

    const totalStock = state.inventoryAgingCore.reduce((s, x) => s + x.stock, 0);
    const totalCapital = state.inventoryAgingCore.reduce((s, x) => s + (x.stock * x.hpp), 0);
    const slowAndDeadCapital = state.inventoryAgingCore.filter(x => x.ageDays >= 90).reduce((s, x) => s + (x.stock * x.hpp), 0);

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('capital')" class="submenu-btn ${sub === 'capital' ? 'is-active' : ''}">
          ${ico('wallet', 13)} Modal Stok
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('indicators')" class="submenu-btn ${sub === 'indicators' ? 'is-active' : ''}">
          ${ico('flame', 13)} Indikator
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('actions')" class="submenu-btn ${sub === 'actions' ? 'is-active' : ''}">
          ${ico('sparkles', 13)} Rencana <span class="submenu-count num">${state.stockActionPlans.length}</span>
        </button>
      </div>
    `;

    // SUB 1: MODAL TERTAHAN & UMUR STOK (EXACT PROMPT SIMULATION: 500/800/600 = 1.900 pcs = Rp247 jt)
    if (sub === 'capital') {
      return `
        ${subMenu}
<div class="bento-row grid-3" style="margin-bottom:16px">
          <div class="card-hero-coral" style="min-height:132px">
            <div class="flex-between"><span style="font-size:12.5px;font-weight:600">Total Modal Tertahan di Stok</span><span class="hero-icon-badge" style="width:30px;height:30px">${ico('wallet', 15)}</span></div>
            <div><div class="hero-kpi-val num" style="font-size:30px">${fmtRp(totalCapital)}</div><div style="font-size:11.5px;opacity:0.9;margin-top:6px" class="num">Total ${fmt(totalStock)} potong dari ${state.inventoryAgingCore.length} produk utama</div></div>
          </div>
          <div class="bento-card is-danger-border" style="display:flex;flex-direction:column;justify-content:space-between;min-height:132px">
            <div class="flex-between"><span class="kpi-label">Modal Tertahan di Stok Lama (&ge; 90 Hari)</span><span class="kpi-icon-circle is-red">${ico('alert-octagon', 15)}</span></div>
            <div><div class="kpi-val text-red num" style="font-size:26px">${fmtRp(slowAndDeadCapital)}</div><div class="kpi-sub-row"><span class="badge badge-red">Prioritas Cairkan Modal</span><span>Ruma Tunik &amp; Lana Dress</span></div></div>
          </div>
          <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:132px">
            <div class="flex-between"><span class="kpi-label">Rencana Aksi Pencairan Aktif</span><span class="kpi-icon-circle is-neutral">${ico('sparkles', 15)}</span></div>
            <div><div class="kpi-val num" style="font-size:26px">${state.stockActionPlans.length} <span class="kpi-val-unit">Strategi</span></div><div class="kpi-sub-row"><button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriApp.switchSubTab('actions')">Buat Rencana Cuci Gudang →</button></div></div>
          </div>
        </div>

        <div class="bento-card">
          <div class="card-head">
            <div><h2 class="card-title">Simulasi Nilai Modal Tertahan Berdasarkan Umur Stok</h2><p class="card-desc">Modal Tertahan = Jumlah Stok × Harga Pokok Produksi (HPP per potong)</p></div>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr><th>Produk &amp; Koleksi</th><th class="text-right">Stok</th><th class="text-right">Modal (HPP / pcs)</th><th class="text-right">Modal Tertahan</th><th class="text-center">Umur Stok</th><th>Status Kecepatan</th><th>Saran Tindakan</th></tr>
              </thead>
              <tbody>
                ${state.inventoryAgingCore.length === 0 ? `<tr><td colspan="7" class="text-center text-muted" style="padding:24px">Belum ada stok masuk (Rp0). Lakukan <strong>Buat PO → QC</strong> di menu <strong>Inbound</strong> agar nilai modal tertahan terhitung otomatis.</td></tr>` : state.inventoryAgingCore.map(item => {
                  const held = item.stock * item.hpp;
                  const badgeCls = item.ageDays >= 180 ? 'badge-red' : item.ageDays >= 90 ? 'badge-amber' : 'badge-green';
                  return `
                    <tr>
                      <td><div class="text-bold">${esc(item.product)}</div><div class="text-muted">${esc(item.collection)}</div></td>
                      <td class="text-right text-bold num">${fmt(item.stock)} pcs</td>
                      <td class="text-right num">${fmtRp(item.hpp)}</td>
                      <td class="text-right text-bold num" style="font-size:14px;color:${item.ageDays >= 90 ? '#DC2626' : '#141414'}">${fmtRp(held)}</td>
                      <td class="text-center"><span class="badge ${badgeCls} num">${item.ageDays} hari</span></td>
                      <td><span class="badge ${badgeCls}">${esc(item.velocity)}</span></td>
                      <td style="font-size:12px">${esc(item.recommendation)}</td>
                    </tr>
                  `;
                }).join('')}
                <tr style="background:#F6F6F7;font-weight:700">
                  <td>TOTAL KESELURUHAN</td>
                  <td class="text-right num">${fmt(totalStock)} pcs</td>
                  <td class="text-right">—</td>
                  <td class="text-right text-coral num" style="font-size:15px">${fmtRp(totalCapital)}</td>
                  <td colspan="3" class="text-muted" style="font-weight:500">Modal kerja yang tersimpan dalam bentuk persediaan fisik</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // SUB 2: 8 INDIKATOR KESEHATAN STOK DENGAN PENJELASAN AWAM
    if (sub === 'indicators') {
      const glossary = [
        { term: 'Cepat Laku (Fast Moving)', desc: 'Produk yang cepat terjual dan perlu dijaga agar tidak kehabisan stok.', sample: 'Aziza Tunik (78% terjual)' },
        { term: 'Lambat Terjual (Slow Moving)', desc: 'Produk yang penjualannya mulai melambat dan butuh dorongan promo/bundling.', sample: 'Ruma Tunik (34% terjual)' },
        { term: 'Stok Tidak Bergerak (Dead Stock)', desc: 'Produk koleksi lama yang hampir tidak terjual dan menahan modal kerja.', sample: 'Lana Dress (umur 180 hari)' },
        { term: 'Umur Persediaan (Stock Aging)', desc: 'Berapa lama produk mengendap di gudang sejak masuk dari produksi.', sample: '30 / 90 / 180 hari' },
        { term: 'Persentase Terjual (Sell-Through Rate)', desc: 'Perbandingan jumlah barang yang sudah terjual dibanding total stok awal.', sample: 'Rata-rata 41,3%' },
        { term: 'Estimasi Ketahanan Stok (Days of Inventory)', desc: 'Perkiraan berapa hari stok yang ada sekarang akan habis terjual.', sample: 'Aziza: 24 hari lagi habis' },
        { term: 'Batas Pesan Ulang (Reorder Point)', desc: 'Titik batas stok minimum untuk mulai memesan produksi ulang ke konveksi.', sample: 'Aziza: Pesan ulang jika ≤ 300 pcs' },
        { term: 'Nilai Modal Stok (Inventory Value)', desc: 'Total nilai rupiah modal yang saat ini masih tertahan dalam bentuk baju.', sample: fmtRp(totalCapital) }
      ];
      return `
        ${subMenu}
        <div class="bento-row grid-4" style="gap:12px;margin-bottom:16px">
          ${glossary.map(g => `
            <div class="bento-card" style="padding:14px 16px">
              <div class="text-bold" style="font-size:13px">${g.term}</div>
              <p class="text-muted" style="margin-top:4px;font-size:11.5px;min-height:36px">${g.desc}</p>
              <div class="badge badge-coral" style="margin-top:8px">${g.sample}</div>
            </div>
          `).join('')}
        </div>

        <div class="bento-card">
          <div class="card-head"><h2 class="card-title">Rincian Indikator Kesehatan per Produk</h2></div>
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>Produk</th><th>Kategori Kecepatan</th><th class="text-right">Persentase Terjual</th><th class="text-right">Ketahanan Stok</th><th class="text-right">Batas Pesan Ulang</th><th class="text-right">Nilai Modal</th></tr></thead>
              <tbody>
                ${state.inventoryAgingCore.length === 0 ? `<tr><td colspan="6" class="text-center text-muted" style="padding:24px">Belum ada data produk di Analisis Stok.</td></tr>` : state.inventoryAgingCore.map(item => `
                  <tr>
                    <td class="text-bold">${esc(item.product)}</td>
                    <td><span class="badge ${item.ageDays >= 180 ? 'badge-red' : item.ageDays >= 90 ? 'badge-amber' : 'badge-green'}">${esc(item.velocity)}</span></td>
                    <td class="text-right text-bold num">${item.sellThrough}%</td>
                    <td class="text-right num">${item.daysOfInventory} hari</td>
                    <td class="text-right num">${item.reorderPoint > 0 ? fmt(item.reorderPoint) + ' pcs' : 'Jangan Produksi Ulang'}</td>
                    <td class="text-right text-bold num">${fmtRp(item.stock * item.hpp)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // SUB 3: FORM INPUT RENCANA AKSI (CUCI GUDANG / BUNDLING / REDISTRIBUSI / PESAN ULANG)
    return `
      ${subMenu}
      <div class="input-panel">
        <div class="input-panel-head">
          <div class="flex-row"><span class="input-tag">${ico('sparkles', 12)} Keputusan Pemilik</span><h2 class="card-title">Catat Rencana Aksi Stok (Cuci Gudang / Bundling / Produksi Ulang)</h2></div>
        </div>
        <form onsubmit="window.MistyvoriApp.submitStockActionPlan(event)">
          <div class="form-grid-4">
            <div>
              <label class="form-label">Pilih Produk</label>
              <select name="product" class="form-control">${(state.inventoryAgingCore.length > 0 ? state.inventoryAgingCore.map(x => `<option value="${esc(x.product)}">${esc(x.product)} (${fmt(x.stock)} pcs · ${x.ageDays} hari)</option>`) : [...new Set(state.catalog.map(c => c.name))].map(n => `<option value="${esc(n)}">${esc(n)}</option>`)).join('')}</select>
            </div>
            <div>
              <label class="form-label">Strategi Tindakan</label>
              <select name="actionType" class="form-control">
                <option>Cuci Gudang (Clearance Sale)</option>
                <option>Paket Bundling Promo</option>
                <option>Pindah Stok ke Toko / Pameran</option>
                <option>Pesan Ulang Produksi ke Konveksi</option>
              </select>
            </div>
            <div>
              <label class="form-label">Target Jumlah (pcs)</label>
              <input name="targetQty" type="number" min="10" value="300" required class="form-control text-bold num" />
            </div>
            <div>
              <label class="form-label">Penanggung Jawab</label>
              <input name="pic" value="Tim Marketing & Event" required class="form-control" />
            </div>
          </div>
          <div class="flex-between flex-wrap" style="margin-top:12px;gap:10px">
            <input name="note" required placeholder="Catatan strategi (misal: Diskon 35% di Live TikTok akhir pekan ini)" class="form-control" style="max-width:520px" />
            <button type="submit" class="btn btn-coral">${ico('plus', 14)} Simpan Rencana Aksi</button>
          </div>
        </form>
      </div>

      <div class="bento-card">
        <div class="card-head"><h2 class="card-title">Daftar Rencana Tindak Lanjut Stok</h2></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${state.stockActionPlans.length === 0 ? `<div class="bento-well text-muted text-center" style="padding:20px">Belum ada rencana aksi stok. Klik <strong>+ Input</strong> di atas untuk membuat rencana baru.</div>` : state.stockActionPlans.map(a => `
            <div style="border:1px solid #ECECEF;border-radius:14px;padding:13px 15px" class="flex-between flex-wrap">
              <div>
                <div class="flex-row"><strong style="font-size:14px">${esc(a.product)}</strong><span class="badge badge-coral">${esc(a.actionType)}</span><span class="badge badge-neutral num">Target ${fmt(a.targetQty)} pcs</span></div>
                <div class="text-muted" style="margin-top:4px">${esc(a.note)} · Penanggung Jawab: <strong>${esc(a.pic)}</strong></div>
              </div>
              <span class="badge badge-green">${esc(a.status)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  return { renderFulfillment, renderExchange, renderIntelligence };
})();
