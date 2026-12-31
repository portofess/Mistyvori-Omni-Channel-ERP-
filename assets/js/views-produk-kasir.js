/* ==========================================================================
   Mistyvori Retail — Views: Produk & Stok (Katalog SKU, Sinkron, 9 Kanal)
   and Standalone Kasir (POS Toko Bandung & Pameran)
   ========================================================================== */

window.MistyvoriViewsProdukKasir = (function () {
  function h(app) { return app.helpers; }

  // =========================================================================
  // MENU BARU: PRODUK & STOK (produk-stok.html)
  // =========================================================================
  function renderProducts(state, ui, app) {
    const { fmt, fmtRp, esc, ico } = h(app);
    const sub = ui.subTab || 'sku';
    const q = ui.searchQuery.trim().toLowerCase();

    const subMenu = `
      <div class="submenu-bar" role="tablist">
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('sku')" class="submenu-btn ${sub === 'sku' ? 'is-active' : ''}">
          ${ico('tag', 13)} Katalog SKU <span class="submenu-count num">${state.skuList.length}</span>
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('sync')" class="submenu-btn ${sub === 'sync' ? 'is-active' : ''}">
          ${ico('refresh-cw', 13)} Sinkron Stok
        </button>
        <button type="button" onclick="window.MistyvoriApp.switchSubTab('channels')" class="submenu-btn ${sub === 'channels' ? 'is-active' : ''}">
          ${ico('store', 13)} Kanal Jual <span class="submenu-count num">${state.salesChannels.length}</span>
        </button>
      </div>
    `;

    // TAB 1: KATALOG & GENERATOR MATRIKS SKU
    if (sub === 'sku') {
      const catFilter = ui.skuCategoryFilter || 'ALL';
      const colFilter = ui.skuCollectionFilter || 'ALL';
      const categories = [...new Set(state.skuList.map(x => x.category))];
      const collections = [...new Set(state.skuList.map(x => x.collection))];

      const filtered = state.skuList.filter(x => {
        const mc = catFilter === 'ALL' || x.category === catFilter;
        const ml = colFilter === 'ALL' || x.collection === colFilter;
        const mq = !q || [x.sku, x.name, x.color, x.size, x.collection, x.category, x.bin].join(' ').toLowerCase().includes(q);
        return mc && ml && mq;
      });

      return `
        ${subMenu}
        <div class="input-panel">
          <div class="input-panel-head">
            <h2 class="card-title">Buat Produk &amp; Varian SKU</h2>
          </div>
          <form onsubmit="window.MistyvoriApp.submitSkuMatrix(event)">
            <div class="form-grid-4">
              <div>
                <label class="form-label">Nama Produk</label>
                <input name="name" required placeholder="Contoh: Naya Tunik" class="form-control" />
              </div>
              <div>
                <label class="form-label">Kategori</label>
                <select name="category" class="form-control">
                  <option>Women's Wear</option>
                  <option>Men's Wear</option>
                  <option>Kids Wear</option>
                  <option>Family Series</option>
                  <option>Outerwear</option>
                  <option>Activewear</option>
                  <option>Muslim Essentials</option>
                  <option>Accessories</option>
                </select>
              </div>
              <div>
                <label class="form-label">Koleksi</label>
                <select name="collection" class="form-control">
                  <option>Raya Collections</option>
                  <option>Menyapa Kembali</option>
                  <option>Somewhere</option>
                  <option>Meraih</option>
                  <option>Hajj &amp; Umrah</option>
                </select>
              </div>
              <div>
                <label class="form-label">HPP &amp; Harga Jual Dasar</label>
                <div class="form-grid-2" style="gap:6px">
                  <input name="hpp" type="number" value="140000" required class="form-control num" placeholder="HPP" />
                  <input name="price" type="number" value="359000" required class="form-control num text-bold" placeholder="Jual" />
                </div>
              </div>
            </div>
            <div class="form-grid-2" style="margin-top:10px">
              <div>
                <label class="form-label">Warna (pisahkan koma)</label>
                <input name="colors" value="Hitam, Cream" required class="form-control" />
              </div>
              <div>
                <label class="form-label">Ukuran (pisahkan koma)</label>
                <input name="sizes" value="SM, LXL, XXL" required class="form-control" />
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:12px">
              <button type="submit" class="btn btn-coral">${ico('plus', 14)} Generate SKU</button>
            </div>
          </form>
        </div>

        <div class="bento-card">
          <div class="card-head">
            <div class="flex-row flex-wrap">
              <select class="form-control" style="width:170px;height:34px" onchange="window.MistyvoriApp.setSkuFilter('cat', this.value)">
                <option value="ALL">Semua Kategori</option>
                ${categories.map(c => `<option value="${esc(c)}" ${catFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
              <select class="form-control" style="width:170px;height:34px" onchange="window.MistyvoriApp.setSkuFilter('col', this.value)">
                <option value="ALL">Semua Koleksi</option>
                ${collections.map(c => `<option value="${esc(c)}" ${colFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
            </div>
            <span class="badge badge-neutral num">${filtered.length} SKU</span>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kode SKU</th>
                  <th>Produk</th>
                  <th>Varian</th>
                  <th>Koleksi</th>
                  <th class="text-right">Stok</th>
                  <th class="text-right">Shopee</th>
                  <th class="text-right">Web</th>
                  <th class="text-center">Rak</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(s => `
                  <tr>
                    <td class="mono text-bold">${esc(s.sku)}</td>
                    <td>
                      <div class="flex-row" style="gap:10px">
                        <img src="${esc(s.image || 'assets/img/products/aziza-tunik-cream.jpg')}" alt="${esc(s.name)}" class="sku-thumb" />
                        <div><div class="text-semi">${esc(s.name)}</div><div class="text-muted">${esc(s.category)}</div></div>
                      </div>
                    </td>
                    <td>${esc(s.color)} · ${esc(s.size)}</td>
                    <td><span class="badge badge-neutral">${esc(s.collection)}</span></td>
                    <td class="text-right text-bold num ${s.stock < 65 ? 'text-amber' : 'text-green'}">${fmt(s.stock)}</td>
                    <td class="text-right num">${fmtRp(s.priceShopee)}</td>
                    <td class="text-right num">${fmtRp(s.priceWeb)}</td>
                    <td class="text-center mono text-semi">${esc(s.bin)}</td>
                    <td class="text-right" style="white-space:nowrap">
                      <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.openSkuHistory('${s.sku}')" style="margin-right:4px">Riwayat</button>
                      <button type="button" class="btn btn-xs btn-coral-soft" onclick="window.MistyvoriApp.openSkuPriceModal('${s.sku}')">Harga</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // TAB 2: SINKRON STOK REAL-TIME ANTAR-KANAL
    if (sub === 'sync') {
      const sd = state.sharedStockDemo;
      const available = Math.max(0, sd.initial - sd.soldShopee - sd.soldTiktok - sd.soldWeb - sd.soldOffline);
      const sellableOnline = Math.max(0, available - sd.safetyStock);
      const failedCount = state.syncLogs.filter(l => l.status === 'Gagal').length;

      return `
        ${subMenu}
        <div class="bento-card" style="margin-bottom:14px">
          <div class="card-head">
            <div>
              <div class="flex-row">
                <h2 class="card-title">Stok Bersama · ${esc(sd.product)}</h2>
                <span class="badge badge-dark mono">${esc(sd.sku)}</span>
              </div>
            </div>
            <div class="flex-row flex-wrap">
              <button type="button" class="btn btn-xs btn-coral" onclick="window.MistyvoriApp.simSharedSale('shopee')">-1 Shopee</button>
              <button type="button" class="btn btn-xs btn-obsidian" onclick="window.MistyvoriApp.simSharedSale('tiktok')">-1 TikTok</button>
              <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.simSharedSale('web')">-1 Web</button>
              <button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.simSharedSale('offline')">-1 Toko</button>
              <button type="button" class="btn btn-xs btn-green-soft" onclick="window.MistyvoriApp.simSharedSale('cancel')">+1 Batal</button>
            </div>
          </div>

          <div class="bento-row grid-6" style="gap:10px;margin-bottom:12px">
            <div class="sim-tile"><div class="sim-tile-label">Stok Awal</div><div class="sim-tile-val num">${sd.initial}</div></div>
            <div class="sim-tile"><div class="sim-tile-label">Shopee</div><div class="sim-tile-val text-coral num">-${sd.soldShopee}</div></div>
            <div class="sim-tile"><div class="sim-tile-label">TikTok</div><div class="sim-tile-val text-coral num">-${sd.soldTiktok}</div></div>
            <div class="sim-tile"><div class="sim-tile-label">Website</div><div class="sim-tile-val text-coral num">-${sd.soldWeb}</div></div>
            <div class="sim-tile"><div class="sim-tile-label">Toko</div><div class="sim-tile-val text-coral num">-${sd.soldOffline}</div></div>
            <div class="sim-tile is-dark"><div class="sim-tile-label">Tersedia</div><div class="sim-tile-val num" style="color:#FF8A65">${available}</div></div>
          </div>

          <div class="progress-track hatch-track-neutral">
            <div class="progress-fill-coral" style="width:${Math.min(100, (available / sd.initial) * 100)}%"></div>
          </div>
          <div class="legend-row">
            <span class="legend-item"><span class="dot dot-coral"></span>Stok Jual Online: <strong class="num">${sellableOnline} pcs</strong></span>
            <span class="legend-item"><span class="dot dot-dark"></span>Stok Aman (Safety Stock): <strong class="num">${sd.safetyStock} pcs</strong></span>
            <span class="legend-item"><span class="dot dot-green"></span>Anti Pesanan Ganda: <strong>${sd.preventDouble ? 'Aktif' : 'Nonaktif'}</strong></span>
          </div>
        </div>

        <div class="input-panel">
          <div class="input-panel-head">
            <h2 class="card-title">Atur Stok Aman &amp; Kuota</h2>
          </div>
          <form onsubmit="window.MistyvoriApp.submitSafetyStock(event)">
            <div class="form-grid-4">
              <div><label class="form-label">Stok Aman (pcs)</label><input name="safetyStock" type="number" min="0" value="${sd.safetyStock}" class="form-control num text-bold" /></div>
              <div><label class="form-label">Kuota Shopee (%)</label><input name="qShopee" type="number" min="0" max="100" value="${sd.quotas.shopee}" class="form-control num" /></div>
              <div><label class="form-label">Kuota TikTok (%)</label><input name="qTiktok" type="number" min="0" max="100" value="${sd.quotas.tiktok}" class="form-control num" /></div>
              <div><label class="form-label">Kuota Web + Toko (%)</label><input name="qWeb" type="number" min="0" max="100" value="${sd.quotas.web + sd.quotas.offline}" class="form-control num" /></div>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-top:12px">
              <button type="submit" class="btn btn-obsidian">Simpan Aturan</button>
            </div>
          </form>
        </div>

        <div class="bento-card">
          <div class="card-head">
            <h2 class="card-title">Log Sinkronisasi</h2>
            <span class="badge ${failedCount > 0 ? 'badge-red' : 'badge-green'} num">${failedCount} Gagal</span>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>Kanal</th><th>SKU</th><th>Keterangan</th><th>Waktu</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
              <tbody>
                ${state.syncLogs.map(l => `
                  <tr>
                    <td class="text-bold">${esc(l.channel)}</td>
                    <td class="mono">${esc(l.sku)}</td>
                    <td>${esc(l.message)}</td>
                    <td class="text-muted num">${esc(l.time)}</td>
                    <td><span class="badge ${l.status === 'Gagal' ? 'badge-red' : 'badge-green'}">${esc(l.status)}</span></td>
                    <td class="text-right">${l.status === 'Gagal' ? `<button type="button" class="btn btn-xs btn-coral" onclick="window.MistyvoriApp.retrySyncLog('${l.id}')">Sinkron Ulang</button>` : `<span class="text-muted">OK</span>`}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // TAB 3: 9 KANAL PENJUALAN
    return `
      ${subMenu}
      <div class="bento-row grid-3" style="gap:14px">
        ${state.salesChannels.map(ch => {
          const badgeCls = ch.status === 'Terhubung' ? 'badge-green' : ch.status === 'Perlu Cek' ? 'badge-amber' : 'badge-neutral';
          return `
            <div class="bento-card" style="display:flex;flex-direction:column;justify-content:space-between;min-height:132px">
              <div>
                <div class="flex-between">
                  <span class="badge ${badgeCls}">${esc(ch.status)}</span>
                  <span class="text-muted num" style="font-size:11px">${ch.accounts} akun</span>
                </div>
                <h3 class="card-title" style="margin-top:10px">${esc(ch.name)}</h3>
                <div class="text-muted">${esc(ch.type)} · ${esc(ch.lastSync)}</div>
              </div>
              <div style="margin-top:12px;display:flex;justify-content:flex-end">
                <button type="button" class="btn btn-xs ${ch.status === 'Manual' ? 'btn-outline' : 'btn-obsidian'}" onclick="window.MistyvoriApp.syncSingleChannel('${ch.id}')">
                  ${ico('refresh-cw', 12)} ${ch.status === 'Manual' ? 'Cek' : 'Sinkron'}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // =========================================================================
  // MENU BARU TERPISAH: KASIR (POS) — VISUAL CATALOG + TAMBAH PRODUK & FOTO
  // =========================================================================
  function renderPos(state, ui, app) {
    const { fmt, fmtRp, esc, ico } = h(app);
    const posLoc = ui.posLocation || 'Toko Bandung';
    const posPay = ui.posPayment || 'QRIS';
    const cart = ui.posCart || [];
    const q = ui.searchQuery.trim().toLowerCase();

    const products = state.skuList.filter(s => !q || [s.sku, s.name, s.color, s.size, s.category].join(' ').toLowerCase().includes(q));
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    return `
      <!-- Collapsible Add Product Panel right at top -->
      <div class="input-panel">
        <div class="input-panel-head">
          <h2 class="card-title">Tambah Produk Katalog</h2>
        </div>
        <form onsubmit="window.MistyvoriApp.submitPosProduct(event)">
          <div class="form-grid-4">
            <div>
              <label class="form-label">Nama Produk</label>
              <input name="name" required placeholder="Contoh: Naya Tunik" class="form-control" />
            </div>
            <div>
              <label class="form-label">Kategori</label>
              <select name="category" class="form-control">
                <option>Women's Wear</option>
                <option>Muslim Essentials</option>
                <option>Outerwear</option>
                <option>Men's Wear</option>
                <option>Kids Wear</option>
              </select>
            </div>
            <div>
              <label class="form-label">Warna &amp; Ukuran</label>
              <div class="form-grid-2" style="gap:6px">
                <input name="color" required value="Sage" class="form-control" placeholder="Warna" />
                <input name="size" required value="SM" class="form-control" placeholder="Size" />
              </div>
            </div>
            <div>
              <label class="form-label">Harga &amp; Stok</label>
              <div class="form-grid-2" style="gap:6px">
                <input name="price" type="number" min="0" value="329000" required class="form-control num text-bold" placeholder="Harga" />
                <input name="stock" type="number" min="0" value="50" required class="form-control num" placeholder="Stok" />
              </div>
            </div>
          </div>
          <div class="form-grid-2" style="margin-top:10px">
            <div>
              <label class="form-label">Pilih Foto Studio Bawaan</label>
              <select name="presetImage" class="form-control">
                <option value="assets/img/products/aziza-tunik-black.jpg">Tunik Hitam</option>
                <option value="assets/img/products/aziza-tunik-cream.jpg">Tunik Cream</option>
                <option value="assets/img/products/ruma-tunik-mocha.jpg">Tunik Mocha</option>
                <option value="assets/img/products/lana-dress-sage.jpg">Dress Sage</option>
                <option value="assets/img/products/voal-scarf-cream.jpg">Voal Scarf Cream</option>
                <option value="assets/img/products/zea-koko-navy.jpg">Koko Navy</option>
                <option value="assets/img/products/fara-koko-white.jpg">Koko Putih</option>
              </select>
            </div>
            <div>
              <label class="form-label">Atau Upload Foto Sendiri (Opsional)</label>
              <input name="photoFile" type="file" accept="image/*" class="form-control" style="padding-top:7px" />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:12px">
            <button type="submit" class="btn btn-coral">${ico('plus', 14)} Simpan ke Katalog</button>
          </div>
        </form>
      </div>

      <div class="bento-row grid-12">
        <!-- Left 8 Cols: Location Switch + Visual Product Catalog Grid -->
        <div class="span-8 bento-card">
          <div class="card-head">
            <div class="submenu-bar" style="margin-bottom:0">
              <button type="button" onclick="window.MistyvoriApp.setPosLocation('Toko Bandung')" class="submenu-btn ${posLoc === 'Toko Bandung' ? 'is-active' : ''}">
                ${ico('store', 13)} Toko Bandung
              </button>
              <button type="button" onclick="window.MistyvoriApp.setPosLocation('Pameran 7 Hari')" class="submenu-btn ${posLoc === 'Pameran 7 Hari' ? 'is-active' : ''}">
                ${ico('flame', 13)} Pameran 7 Hari
              </button>
            </div>
            <span class="badge badge-neutral num">${products.length} Produk</span>
          </div>

          <div class="pos-catalog-grid">
            ${products.map(p => `
              <button type="button" onclick="window.MistyvoriApp.addToPosCart('${esc(p.sku)}')" class="pos-product-card">
                <div class="pos-img-wrap">
                  <img src="${esc(p.image || 'assets/img/products/aziza-tunik-cream.jpg')}" alt="${esc(p.name)}" class="pos-img" loading="lazy" />
                  <span class="pos-stock-pill num">${fmt(p.stock)} pcs</span>
                </div>
                <div style="padding:0 2px;display:flex;flex-direction:column;flex:1;justify-content:space-between;width:100%">
                  <div>
                    <div class="text-bold truncate" style="font-size:13.5px;color:#141414">${esc(p.name)}</div>
                    <div class="text-muted truncate" style="font-size:11px;margin-top:2px">${esc(p.color)} · ${esc(p.size)} · <span class="mono">${esc(p.sku)}</span></div>
                  </div>
                  <div class="flex-between" style="margin-top:10px">
                    <span class="text-bold num" style="font-size:14.5px;color:#141414">${fmtRp(p.priceStore)}</span>
                    <span class="pos-add-circle" aria-hidden="true">${ico('plus', 14)}</span>
                  </div>
                </div>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Right 4 Cols: Cart & Checkout -->
        <div class="span-4 bento-card" style="display:flex;flex-direction:column;justify-content:space-between">
          <div>
            <div class="card-head">
              <h2 class="card-title">Keranjang · ${esc(posLoc)}</h2>
              ${cart.length > 0 ? `<button type="button" class="btn btn-xs btn-outline" onclick="window.MistyvoriApp.clearPosCart()">Kosongkan</button>` : ''}
            </div>

            ${cart.length === 0 ? `
              <div class="bento-well text-center text-muted" style="padding:36px 14px">Klik produk di kiri untuk menambahkan.</div>
            ` : `
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">
                ${cart.map(item => `
                  <div class="bento-well flex-between" style="padding:8px 10px">
                    <div class="flex-row" style="min-width:0;gap:9px">
                      <img src="${esc(item.image || 'assets/img/products/aziza-tunik-cream.jpg')}" alt="" class="pos-cart-thumb" />
                      <div style="min-width:0">
                        <div class="text-semi truncate">${esc(item.name)}</div>
                        <div class="text-muted num" style="font-size:11px">${fmtRp(item.price)}</div>
                      </div>
                    </div>
                    <div class="flex-row" style="gap:5px">
                      <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.changePosQty('${esc(item.sku)}', -1)">${ico('minus', 12)}</button>
                      <span class="text-bold num" style="min-width:18px;text-align:center">${item.qty}</span>
                      <button type="button" class="icon-btn-sm" onclick="window.MistyvoriApp.changePosQty('${esc(item.sku)}', 1)">${ico('plus', 12)}</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <div style="padding-top:12px;border-top:1px solid #F0F0F2">
            <div class="filter-pills" style="margin-bottom:12px">
              ${['QRIS', 'Tunai', 'Kartu / Transfer'].map(m => `
                <button type="button" onclick="window.MistyvoriApp.setPosPayment('${m}')" class="filter-pill ${posPay === m ? 'is-active' : ''}">${m}</button>
              `).join('')}
            </div>
            <div class="flex-between" style="margin-bottom:12px">
              <span class="text-muted text-semi">Total</span>
              <strong class="num" style="font-size:22px">${fmtRp(total)}</strong>
            </div>
            <button type="button" class="btn btn-coral" style="width:100%;height:42px" onclick="window.MistyvoriApp.checkoutPos()">
              ${ico('credit-card', 15)} Bayar &amp; Potong Stok
            </button>
          </div>
        </div>
      </div>

      <div class="bento-card">
        <div class="card-head"><h2 class="card-title">Transaksi Kasir (POS) Hari Ini</h2></div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>No. Struk</th><th>Lokasi</th><th>Item</th><th>Pembayaran</th><th>Waktu</th><th class="text-right">Total</th></tr></thead>
            <tbody>
              ${state.posTransactions.map(tx => `
                <tr>
                  <td class="text-bold num">${esc(tx.id)}</td>
                  <td><span class="badge badge-neutral">${esc(tx.location)}</span></td>
                  <td>${esc(tx.items)}</td>
                  <td><span class="badge badge-dark">${esc(tx.method)}</span></td>
                  <td class="text-muted num">${esc(tx.time)}</td>
                  <td class="text-right text-bold num">${fmtRp(tx.total)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return { renderProducts, renderPos };
})();
