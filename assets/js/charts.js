/* ==========================================================================
   Mistyvori WMS — Signature SVG Charts & Barcode Renderer
   Style: Diagonal Hatch Textures (#coralHatch, #blushHatch), Obsidian Base
   Capsules, Concentric Semi-Circle Arc Gauges & Code-128 Style Barcode
   ========================================================================== */

window.MistyvoriCharts = (function () {
  /**
   * 1. Vendor Defect & Shortage Stacked Capsule Bar Chart (Shell B Signature)
   * Bottom capsule: Solid Obsidian (#1C1C1C) = Shortage Rate (%)
   * Top capsule (separated by clean gap): Coral Diagonal Hatch = Reject/Defect Rate (%)
   */
  function renderVendorScorecardChart(vendors) {
    const scored = vendors.map(v => {
      const defectRate = v.totalReceived > 0 ? +(v.totalRejected / v.totalReceived * 100).toFixed(1) : 0;
      const shortageRate = v.totalPO > 0 ? +(v.totalShortage / v.totalPO * 100).toFixed(1) : 0;
      return {
        shortName: v.name.replace(/^(Konveksi|CV|Atelier|Sentra)\s+/i, '').split(' ')[0],
        fullName: v.name,
        defectRate,
        shortageRate,
        totalIssue: +(defectRate + shortageRate).toFixed(1)
      };
    });

    const maxVal = Math.max(12, ...scored.map(s => s.totalIssue + 1.5));
    const W = 440;
    const H = 205;
    const padL = 34;
    const padR = 14;
    const padT = 18;
    const padB = 34;
    const chartH = H - padT - padB;
    const chartW = W - padL - padR;
    const slotW = chartW / scored.length;
    const barW = Math.min(34, slotW * 0.48);

    const gridSteps = [0, 3, 6, 9, 12];
    const gridLines = gridSteps.map(val => {
      const y = padT + chartH - (val / maxVal) * chartH;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E4E4E7" stroke-dasharray="3 3" stroke-width="1" />
        <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#A1A1AA" font-size="10" class="num">${val}%</text>
      `;
    }).join('');

    const bars = scored.map((item, idx) => {
      const cx = padL + idx * slotW + slotW / 2;
      const x = cx - barW / 2;

      const bottomH = Math.max(item.shortageRate > 0 ? 8 : 0, (item.shortageRate / maxVal) * chartH);
      const topH = Math.max(item.defectRate > 0 ? 10 : 0, (item.defectRate / maxVal) * chartH);
      const gap = (bottomH > 0 && topH > 0) ? 4 : 0;

      const bottomY = padT + chartH - bottomH;
      const topY = bottomY - gap - topH;

      return `
        <g class="vendor-bar-group cursor-pointer">
          <title>${item.fullName}&#10;Defect QC: ${item.defectRate}%&#10;Kurang Kirim: ${item.shortageRate}%&#10;Total Isu: ${item.totalIssue}%</title>
          ${bottomH > 0 ? `<rect x="${x.toFixed(1)}" y="${bottomY.toFixed(1)}" width="${barW}" height="${bottomH.toFixed(1)}" rx="6" fill="#1C1C1C" />` : ''}
          ${topH > 0 ? `<rect x="${x.toFixed(1)}" y="${topY.toFixed(1)}" width="${barW}" height="${topH.toFixed(1)}" rx="6" fill="url(#coralHatch)" />` : ''}
          <text x="${cx.toFixed(1)}" y="${Math.max(11, topY - 6).toFixed(1)}" text-anchor="middle" fill="${item.totalIssue >= 7 ? '#DC2626' : '#52525B'}" font-size="10" font-weight="600" class="num">${item.totalIssue}%</text>
          <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="#71717A" font-size="10.5" font-weight="500">${item.shortName}</text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;overflow:visible" role="img" aria-label="Grafik Tingkat Kecacatan dan Kekurangan Kirim Vendor">
        ${gridLines}
        ${bars}
      </svg>
    `;
  }

  /**
   * 2. Dual-Line Hatched Band Area Chart (Shell A Signature — Analytics)
   * Plots PO Produksi (upper line) vs Lolos QC (lower line) with diagonal blush hatch between them
   * Highlights latest active month with vertical coral pill capsule & Obsidian tooltip
   */
  function renderInboundBandChart(trend) {
    const W = 540;
    const H = 195;
    const padL = 40;
    const padR = 26;
    const padT = 22;
    const padB = 30;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const peak = Math.max(500, ...trend.map(d => Math.max(d.po || 0, d.passed || 0)));
    const maxVal = Math.ceil(peak / 500) * 500;
    const minVal = 0;

    const getX = i => padL + (i / Math.max(1, trend.length - 1)) * chartW;
    const getY = v => padT + chartH - ((v - minVal) / Math.max(1, maxVal - minVal)) * chartH;

    const upperPts = trend.map((d, i) => [getX(i), getY(d.po || 0)]);
    const lowerPts = trend.map((d, i) => [getX(i), getY(d.passed || 0)]);

    const upperLine = upperPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const lowerLine = lowerPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    const bandPath = upperLine + ' ' + [...lowerPts].reverse().map(p => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + ' Z';

    // Area under passed curve (very light soft coral hatch)
    const lowerFill = lowerLine + ` L ${getX(trend.length - 1).toFixed(1)} ${(padT + chartH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padT + chartH).toFixed(1)} Z`;

    const yTicks = [0, Math.round(maxVal * 0.33), Math.round(maxVal * 0.66), maxVal];
    const grid = yTicks.map(t => {
      const y = getY(t);
      const lbl = t >= 1000 ? `${(t / 1000).toFixed(1)}k` : String(t);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#F0F0F2" stroke-width="1" />
        <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="#A1A1AA" font-size="10" class="num">${lbl}</text>
      `;
    }).join('');

    const activeIdx = trend.length - 1;
    const ax = getX(activeIdx);
    const activePo = trend[activeIdx].po || 0;
    const activePassed = trend[activeIdx].passed || 0;
    const ayTop = Math.min(padT + chartH - 28, getY(activePo) - 6);
    const ayBot = padT + chartH - 4;
    const passPct = activePo > 0 ? ((activePassed / activePo) * 100).toFixed(1) : '0.0';

    const dots = trend.map((d, i) => `
      <circle cx="${getX(i).toFixed(1)}" cy="${getY(d.po).toFixed(1)}" r="2.8" fill="#F45D2F" />
      <circle cx="${getX(i).toFixed(1)}" cy="${getY(d.passed).toFixed(1)}" r="2.8" fill="#18181B" />
      <text x="${getX(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="${i === activeIdx ? '#141414' : '#A1A1AA'}" font-size="10.5" font-weight="${i === activeIdx ? '700' : '500'}">${d.month}</text>
    `).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;overflow:visible" role="img" aria-label="Tren PO vs Lolos QC Bulanan">
        ${grid}
        <path d="${lowerFill}" fill="url(#blushHatch)" opacity="0.65" />
        <path d="${bandPath}" fill="rgba(244,93,47,0.22)" />
        <path d="${upperLine}" fill="none" stroke="#F45D2F" stroke-width="1.6" stroke-dasharray="3 2" />
        <path d="${lowerLine}" fill="none" stroke="#18181B" stroke-width="1.8" />

        <!-- Highlighted Active Vertical Capsule -->
        <rect x="${(ax - 11).toFixed(1)}" y="${ayTop.toFixed(1)}" width="22" height="${Math.max(24, ayBot - ayTop).toFixed(1)}" rx="11" fill="rgba(244,93,47,0.24)" stroke="#F45D2F" stroke-width="1.6" />

        <!-- Obsidian Floating Tooltip Pill -->
        <g transform="translate(${(activeIdx === trend.length - 1 ? ax - 74 : ax + 16).toFixed(1)}, ${(ayTop + 2).toFixed(1)})">
          <rect x="0" y="0" width="60" height="24" rx="7" fill="#141414" />
          <text x="30" y="15.5" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="600" class="num">${passPct}% QC</text>
        </g>

        ${dots}
      </svg>
    `;
  }

  /**
   * 3. Concentric Semi-Circle Radial Arc Gauge (Shell A Signature — Sales Performance)
   */
  function renderConcentricGauge(outerPct, innerPct, mainLabel, subLabel) {
    const cx = 115;
    const cy = 104;
    const rOuter = 82;
    const rInner = 64;

    const circOuter = Math.PI * rOuter;
    const circInner = Math.PI * rInner;
    const dashOuter = (Math.min(100, Math.max(0, outerPct)) / 100) * circOuter;
    const dashInner = (Math.min(100, Math.max(0, innerPct)) / 100) * circInner;

    const arcPath = r => `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

    return `
      <svg viewBox="0 0 230 120" style="width:100%;max-width:230px;height:auto;margin:0 auto;display:block;overflow:visible" role="img" aria-label="${mainLabel}">
        <!-- Background tracks -->
        <path d="${arcPath(rOuter)}" fill="none" stroke="#F0F0F2" stroke-width="11" stroke-linecap="round" />
        <path d="${arcPath(rInner)}" fill="none" stroke="#F4F4F6" stroke-width="9" stroke-linecap="round" />

        <!-- Active arcs -->
        <path d="${arcPath(rOuter)}" fill="none" stroke="#F45D2F" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${dashOuter.toFixed(1)} ${circOuter.toFixed(1)}" />
        <path d="${arcPath(rInner)}" fill="none" stroke="#F9B8A0" stroke-width="9" stroke-linecap="round"
              stroke-dasharray="${dashInner.toFixed(1)} ${circInner.toFixed(1)}" />

        <!-- Center Value -->
        <text x="${cx}" y="${cy - 14}" text-anchor="middle" fill="#141414" font-size="24" font-weight="700" class="num">${outerPct}%</text>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#71717A" font-size="11">${subLabel}</text>
      </svg>
    `;
  }

  /**
   * 4. Deterministic Code-128 Style Crisp SVG Barcode Generator
   */
  function renderBarcodeSVG(codeText) {
    let hash = 2166136261;
    for (let i = 0; i < codeText.length; i++) {
      hash ^= codeText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const bars = [];
    // Start guard
    bars.push({ w: 2, dark: true }, { w: 1, dark: false }, { w: 2, dark: true }, { w: 2, dark: false });
    for (let i = 0; i < codeText.length; i++) {
      const ch = codeText.charCodeAt(i);
      const pattern = [
        ((ch >> 0) & 3) + 1,
        ((ch >> 2) & 1) + 1,
        (((ch + i) >> 1) & 2) + 1,
        ((ch >> 4) & 1) + 1
      ];
      pattern.forEach((w, idx) => {
        bars.push({ w, dark: idx % 2 === 0 });
      });
    }
    // Checksum + Stop guard
    bars.push({ w: 2, dark: true }, { w: 1, dark: false }, { w: 3, dark: true }, { w: 1, dark: false }, { w: 2, dark: true });

    let x = 10;
    const rects = bars.map(b => {
      const r = b.dark ? `<rect x="${x}" y="8" width="${b.w * 1.6}" height="56" fill="#141414" />` : '';
      x += b.w * 1.6;
      return r;
    }).join('');

    const totalW = Math.ceil(x + 10);
    return `
      <svg viewBox="0 0 ${totalW} 82" style="width:100%;max-width:290px;height:auto;margin:0 auto;display:block" role="img" aria-label="Barcode ${codeText}">
        <rect x="0" y="0" width="${totalW}" height="82" rx="8" fill="#FFFFFF" />
        ${rects}
        <text x="${(totalW / 2).toFixed(1)}" y="77" text-anchor="middle" fill="#141414" font-size="11" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-weight="600" letter-spacing="1.6">${codeText}</text>
      </svg>
    `;
  }

  return {
    renderVendorScorecardChart,
    renderInboundBandChart,
    renderConcentricGauge,
    renderBarcodeSVG
  };
})();
