// View: Executive Dashboard (ROLE-01, ROLE-06) — V02
window.CORNOPS_VIEWS = window.CORNOPS_VIEWS || {};

window.CORNOPS_VIEWS.dashboard = function (container) {
  const S = window.CORNOPS_STATE;
  const state = S.getState();
  const role = S.getCurrentRole();

  let startDate = "2026-01-01";
  let endDate = "2026-12-31";
  let cornFilter = "ALL";
  let gradeFilter = "ALL";
  let custFilter = "ALL";

  function getLast12Months(refDateStr) {
    const ref = new Date(refDateStr || S.todayISO());
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(ref.getFullYear(), ref.getMonth() - i, 1);
      const ym = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString("th-TH", { month: "short", year: "2-digit" });
      months.push({ ym, label });
    }
    return months;
  }

  function renderBarChartSVG(monthsData) {
    const w = 520, h = 200, padL = 42, padB = 26, padT = 14, padR = 10;
    const plotW = w - padL - padR, plotH = h - padT - padB;
    const maxVal = Math.max(1000, ...monthsData.map(m => Math.max(m.buyKg, m.sellKg)));
    const groupW = plotW / monthsData.length;
    const barW = Math.max(5, groupW * 0.32);

    const bars = monthsData.map((m, idx) => {
      const x0 = padL + idx * groupW + groupW * 0.14;
      const hBuy = (m.buyKg / maxVal) * plotH;
      const hSell = (m.sellKg / maxVal) * plotH;
      const yBuy = padT + plotH - hBuy;
      const ySell = padT + plotH - hSell;
      return `
        <rect x="${x0}" y="${yBuy}" width="${barW}" height="${hBuy}" rx="2" fill="#16a34a">
          <title>${m.label} รับซื้อ: ${S.fmtNum(m.buyKg)} กก.</title>
        </rect>
        <rect x="${x0 + barW + 2}" y="${ySell}" width="${barW}" height="${hSell}" rx="2" fill="#1d4ed8">
          <title>${m.label} ขายออก: ${S.fmtNum(m.sellKg)} กก.</title>
        </rect>
        <text x="${x0 + barW}" y="${h - 6}" font-size="9.5" fill="#64748b" text-anchor="middle">${m.label}</text>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#cbd5e1"/>
        <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="#cbd5e1"/>
        <text x="${padL - 5}" y="${padT + 8}" font-size="9.5" fill="#64748b" text-anchor="end">${S.fmtNum(Math.round(maxVal / 1000))}t</text>
        <text x="${padL - 5}" y="${padT + plotH}" font-size="9.5" fill="#64748b" text-anchor="end">0</text>
        ${bars}
      </svg>
    `;
  }

  function renderLineChartSVG(monthsData) {
    const w = 520, h = 200, padL = 42, padB = 26, padT = 14, padR = 14;
    const plotW = w - padL - padR, plotH = h - padT - padB;
    const maxP = 16, minP = 6;
    const span = maxP - minP;
    const stepX = plotW / Math.max(1, monthsData.length - 1);

    const ptsCost = monthsData.map((m, i) => {
      const x = padL + i * stepX;
      const y = padT + plotH - ((Math.min(maxP, Math.max(minP, m.avgCost)) - minP) / span) * plotH;
      return `${x},${y}`;
    }).join(" ");

    const ptsSell = monthsData.map((m, i) => {
      const x = padL + i * stepX;
      const y = padT + plotH - ((Math.min(maxP, Math.max(minP, m.avgSell)) - minP) / span) * plotH;
      return `${x},${y}`;
    }).join(" ");

    const dotsAndLabels = monthsData.map((m, i) => {
      const x = padL + i * stepX;
      const yC = padT + plotH - ((Math.min(maxP, Math.max(minP, m.avgCost)) - minP) / span) * plotH;
      const yS = padT + plotH - ((Math.min(maxP, Math.max(minP, m.avgSell)) - minP) / span) * plotH;
      return `
        <circle cx="${x}" cy="${yC}" r="3" fill="#ea580c"><title>${m.label} ต้นทุน: ${m.avgCost.toFixed(2)}</title></circle>
        <circle cx="${x}" cy="${yS}" r="3" fill="#ca8a04"><title>${m.label} ราคาขาย: ${m.avgSell.toFixed(2)}</title></circle>
        <text x="${x}" y="${h - 6}" font-size="9.5" fill="#64748b" text-anchor="middle">${m.label}</text>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#cbd5e1"/>
        <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="#cbd5e1"/>
        <text x="${padL - 5}" y="${padT + 8}" font-size="9.5" fill="#64748b" text-anchor="end">${maxP}฿</text>
        <text x="${padL - 5}" y="${padT + plotH}" font-size="9.5" fill="#64748b" text-anchor="end">${minP}฿</text>
        <polyline fill="none" stroke="#ea580c" stroke-width="2.2" points="${ptsCost}"/>
        <polyline fill="none" stroke="#ca8a04" stroke-width="2.2" points="${ptsSell}"/>
        ${dotsAndLabels}
      </svg>
    `;
  }

  function render() {
    const grades = state.grades || [];
    const customers = state.customers || [];

    const recvFiltered = state.receiving.filter(r =>
      !r.is_deleted &&
      (!r.physical_qc || r.physical_qc === "PASS") &&
      r.recv_date >= startDate &&
      r.recv_date <= endDate &&
      (cornFilter === "ALL" || (cornFilter === "KERNEL" ? S.isKernel(r.corn_type) : S.isCob(r.corn_type)))
    );
    const rmSummary = S.calcWeightedRMCost(recvFiltered);
    const totalReceivingKg = rmSummary.totalRawKg;
    const totalDryEquivKg = rmSummary.totalDryKg;

    const activePOs = state.salesPO.filter(po =>
      !po.is_deleted &&
      (custFilter === "ALL" || po.customer_id === custFilter)
    );
    const openPOs = activePOs.filter(po => po.status !== "CLOSED");
    const committedKg = openPOs.reduce((s, po) => s + (po.remaining_kg || 0), 0);
    const customerCount = new Set(activePOs.map(po => po.customer_id)).size;

    const delivFiltered = state.deliveries.filter(d =>
      !d.is_deleted &&
      d.delivery_status === "DELIVERED" &&
      d.ship_date >= startDate &&
      d.ship_date <= endDate &&
      (custFilter === "ALL" || d.customer_id === custFilter)
    );
    const totalDeliveredKg = delivFiltered.reduce((s, d) => s + (d.origin_weight_kg || 0), 0);

    const avgSellPrice = activePOs.length
      ? activePOs.reduce((s, p) => s + (p.sell_price_kg || 0), 0) / activePOs.length
      : 0;

    const avgCostPrice = rmSummary.rmCostPerKg;
    const totalFgCostPrice = rmSummary.totalFgCostPerKg;

    // 12-Month Chart Series
    const months = getLast12Months(endDate);
    const chartSeries = months.map(m => {
      const mRecvRows = state.receiving.filter(r => !r.is_deleted && (!r.physical_qc || r.physical_qc === "PASS") && r.recv_date.startsWith(m.ym) && (cornFilter === "ALL" || (cornFilter === "KERNEL" ? S.isKernel(r.corn_type) : S.isCob(r.corn_type))));
      const mBuy = mRecvRows.reduce((s, r) => s + (r.net_weight_kg || 0), 0);
      const mSell = state.deliveries
        .filter(d => !d.is_deleted && d.ship_date.startsWith(m.ym) && (custFilter === "ALL" || d.customer_id === custFilter))
        .reduce((s, d) => s + (d.origin_weight_kg || 0), 0);
      const mCostCalc = S.calcWeightedRMCost(mRecvRows);
      const mCost = mCostCalc.totalFgCostPerKg > 0 ? mCostCalc.totalFgCostPerKg : (totalFgCostPrice || 10.01);
      return { ...m, buyKg: mBuy, sellKg: mSell, avgCost: mCost, avgSell: avgSellPrice || 12.75 };
    });

    // 1. Stockcard Table
    const gradeSummary = grades
      .filter(g => gradeFilter === "ALL" || g.grade_code === gradeFilter)
      .map(g => {
        const piles = state.fgWarehouse.filter(p => !p.is_deleted && p.status !== "CLOSED" && p.internal_grade === g.grade_code);
        const cap = piles.reduce((s, p) => s + (p.storage_cap_kg || 0), 0);
        const phys = piles.reduce((s, p) => s + (p.physical_remaining_kg || 0), 0);
        const avail = piles.reduce((s, p) => s + S.calcAvailableKg(p), 0);
        let alert = { text: "NORMAL", cls: "badge-green" };
        if (avail < g.min_stock_kg) alert = { text: "CRITICAL (<MIN)", cls: "badge-red" };
        else if (avail > g.max_stock_kg) alert = { text: "OVERSTOCK (>MAX)", cls: "badge-orange" };
        return { ...g, pileCount: piles.length, cap, phys, avail, alert };
      });

    // 2. Production Efficiency Table
    const wipRows = state.productionWip.filter(w => !w.is_deleted);

    // 3. Quality Table
    const qcRows = state.qcLab.filter(q => !q.is_deleted && (gradeFilter === "ALL" || q.grade === gradeFilter));

    container.innerHTML = `
      <div class="filter-bar">
        <label>ช่วงเวลา:</label>
        <input type="date" id="dashStart" class="input" value="${startDate}">
        <label>ถึง:</label>
        <input type="date" id="dashEnd" class="input" value="${endDate}">
        <label>สินค้า:</label>
        <select id="dashCorn" class="select">
          <option value="ALL" ${cornFilter === "ALL" ? "selected" : ""}>ทั้งหมด (ALL)</option>
          <option value="KERNEL" ${cornFilter === "KERNEL" ? "selected" : ""}>เมล็ด (KERNEL)</option>
          <option value="COB" ${cornFilter === "COB" ? "selected" : ""}>ฝัก (COB)</option>
        </select>
        <label>เกรด:</label>
        <select id="dashGrade" class="select">
          <option value="ALL">ทุกเกรด</option>
          ${grades.map(g => `<option value="${g.grade_code}" ${gradeFilter === g.grade_code ? "selected" : ""}>${g.grade_code}</option>`).join("")}
        </select>
        <label>ลูกค้า:</label>
        <select id="dashCust" class="select">
          <option value="ALL">ลูกค้าทั้งหมด</option>
          ${customers.map(c => `<option value="${c.customer_id}" ${custFilter === c.customer_id ? "selected" : ""}>${c.customer_name}</option>`).join("")}
        </select>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">ปริมาณรับซื้อ (ดิบ / แปลงเม็ดแห้ง)</div>
          <div class="kpi-value">${S.fmtNum(totalReceivingKg)} <span style="font-size:12px">กก.</span></div>
          <div class="kpi-sub">เม็ดแห้งเทียบเท่า <strong>${S.fmtNum(totalDryEquivKg)} กก.</strong> (${recvFiltered.length} เที่ยว)</div>
        </div>
        <div class="kpi-card blue">
          <div class="kpi-label">ปริมาณขายออก</div>
          <div class="kpi-value">${S.fmtNum(totalDeliveredKg)} <span style="font-size:12px">กก.</span></div>
          <div class="kpi-sub">${delivFiltered.length} เที่ยวส่งมอบ</div>
        </div>
        <div class="kpi-card orange">
          <div class="kpi-label">ปริมาณค้างส่ง (PO)</div>
          <div class="kpi-value">${S.fmtNum(committedKg)} <span style="font-size:12px">กก.</span></div>
          <div class="kpi-sub">${openPOs.length} สัญญาที่เปิดอยู่</div>
        </div>
        <div class="kpi-card navy">
          <div class="kpi-label">จำนวนลูกค้า</div>
          <div class="kpi-value">${customerCount} <span style="font-size:12px">ราย</span></div>
          <div class="kpi-sub">คู่ค้าตามสัญญาขาย</div>
        </div>
        <div class="kpi-card gold">
          <div class="kpi-label">ราคาขายเฉลี่ย</div>
          <div class="kpi-value">${S.fmtMoney(avgSellPrice, role.canSeeSellPrice)} <span style="font-size:12px">฿/กก.</span></div>
          <div class="kpi-sub">เฉลี่ยตาม PO</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">ต้นทุนเฉลี่ยเข้าคลัง (รวมลดชื้น + โสหุ้ย)</div>
          <div class="kpi-value">${S.fmtMoney(totalFgCostPrice, role.canSeeCosts)} <span style="font-size:12px">฿/กก.</span></div>
          <div class="kpi-sub">เนื้อเม็ดแห้ง ${S.fmtMoney(avgCostPrice, role.canSeeCosts)} + โสหุ้ย ${rmSummary.processingCostPerKg.toFixed(2)} ฿/กก.</div>
        </div>
      </div>

      <div class="chart-grid">
        <div class="chart-box">
          <div class="card-header" style="margin-bottom:8px">
            <div class="card-title">เปรียบเทียบรับซื้อ vs ขายออก (12 เดือนย้อนหลัง)</div>
            <div class="chart-legend">
              <span><i class="legend-dot" style="background:#16a34a"></i>รับซื้อ</span>
              <span><i class="legend-dot" style="background:#1d4ed8"></i>ขายออก</span>
            </div>
          </div>
          ${renderBarChartSVG(chartSeries)}
        </div>
        <div class="chart-box">
          <div class="card-header" style="margin-bottom:8px">
            <div class="card-title">ราคาต้นทุนเฉลี่ย vs ราคาที่ส่งได้ (12 เดือนย้อนหลัง)</div>
            <div class="chart-legend">
              <span><i class="legend-dot" style="background:#ea580c"></i>ต้นทุนเฉลี่ย</span>
              <span><i class="legend-dot" style="background:#ca8a04"></i>ราคาที่ส่งได้</span>
            </div>
          </div>
          ${renderLineChartSVG(chartSeries)}
        </div>
      </div>

      ${role.canSeeCosts ? `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">โครงสร้างต้นทุนรับซื้อและแปลงเข้าคลัง (แยกตามรูปแบบข้าวโพด)</div>
            <div style="font-size:12px;color:var(--text-muted)">น้ำหนักในคลังคิดเป็นเม็ดแห้งพร้อมขายเท่านั้น | ต้นทุนสุทธิเข้าคลัง = (ยอดซื้อ ÷ น้ำหนักเม็ดแห้ง) + โสหุ้ย ${rmSummary.processingCostPerKg.toFixed(2)} ฿/กก.</div>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รูปแบบการรับซื้อ</th>
                <th class="num">จำนวนเที่ยว</th>
                <th class="num">น้ำหนักรับซื้อ (กก.)</th>
                <th class="num">เม็ดแห้งเข้าคลัง (กก.)</th>
                <th class="num">ยอดซื้อจริง (บาท)</th>
                <th class="num">ต้นทุนซื้อ+ลดชื้น (฿/กก.)</th>
                <th class="num">โสหุ้ย (฿/กก.)</th>
                <th class="num">ต้นทุนสุทธิเข้าคลัง (฿/กก.)</th>
              </tr>
            </thead>
            <tbody>
              ${rmSummary.formBreakdown.map(b => `
                <tr>
                  <td><strong>${b.formNameTH}</strong></td>
                  <td class="num">${S.fmtNum(b.count)}</td>
                  <td class="num">${S.fmtNum(b.rawKg)}</td>
                  <td class="num"><strong style="color:var(--blue-600)">${S.fmtNum(b.dryKg)}</strong></td>
                  <td class="num">${S.fmtMoney(b.buyAmt, true)}</td>
                  <td class="num">${S.fmtMoney(b.rmPerKg, true)}</td>
                  <td class="num">${b.overheadPerKg.toFixed(2)}</td>
                  <td class="num"><strong>${S.fmtMoney(b.totalPerKg, true)}</strong></td>
                </tr>
              `).join("")}
              <tr style="background:var(--bg-subtle);font-weight:700">
                <td>รวมเฉลี่ยถ่วงน้ำหนักทั้งหมด</td>
                <td class="num">${S.fmtNum(recvFiltered.length)}</td>
                <td class="num">${S.fmtNum(rmSummary.totalRawKg)}</td>
                <td class="num" style="color:var(--blue-600)">${S.fmtNum(rmSummary.totalDryKg)}</td>
                <td class="num">${S.fmtMoney(rmSummary.totalAmount, true)}</td>
                <td class="num">${S.fmtMoney(rmSummary.rmCostPerKg, true)}</td>
                <td class="num">${rmSummary.processingCostPerKg.toFixed(2)}</td>
                <td class="num" style="color:var(--green-700)">${S.fmtMoney(rmSummary.totalFgCostPerKg, true)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      ` : ""}

      <div class="card">
        <div class="card-header"><div class="card-title">1. ตาราง Stockcard คงคลังแยกตามเกรด</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>เกรด</th><th>รายละเอียด</th><th class="num">จำนวนกอง</th><th class="num">ความจุ (กก.)</th><th class="num">คงเหลือ (กก.)</th><th class="num">พร้อมขาย (กก.)</th><th class="num">Min / Max</th><th>สถานะ</th></tr></thead>
            <tbody>
              ${gradeSummary.map(g => `
                <tr>
                  <td><strong>${g.grade_code}</strong></td><td>${g.grade_name_th}</td><td class="num">${g.pileCount}</td>
                  <td class="num">${S.fmtNum(g.cap)}</td><td class="num">${S.fmtNum(g.phys)}</td><td class="num"><strong>${S.fmtNum(g.avail)}</strong></td>
                  <td class="num">${S.fmtNum(g.min_stock_kg)} / ${S.fmtNum(g.max_stock_kg)}</td>
                  <td><span class="badge ${g.alert.cls}">${g.alert.text}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">2. สรุปประสิทธิภาพการผลิต / อบ (Production Yield)</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>รหัสผลิต</th><th>วันที่</th><th>ชนิด</th><th>รูปแบบการอบ</th><th class="num">ขาเข้า (กก.)</th><th class="num">ขาออก (กก.)</th><th class="num">% Yield</th><th>สถานะ</th></tr></thead>
            <tbody>
              ${wipRows.slice(0, 10).map(p => `
                <tr>
                  <td><strong>${p.prod_id}</strong></td><td>${p.prod_date}</td><td>${p.corn_type}</td><td>${p.method}</td>
                  <td class="num">${S.fmtNum(p.input_kg)}</td><td class="num">${S.fmtNum(p.output_kg)}</td>
                  <td class="num"><span class="badge ${S.calcYieldPct(p) >= 80 ? "badge-green" : "badge-orange"}">${S.calcYieldPct(p).toFixed(1)}%</span></td>
                  <td><span class="badge ${p.status === "DONE" ? "badge-green" : "badge-blue"}">${p.status}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">3. ตารางคุณภาพสินค้า (T_QC_Lab)</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>รหัส QC</th><th>วันที่</th><th>กองอ้างอิง</th><th class="num">ความชื้น</th><th class="num">Aflatoxin เฉลี่ย</th><th>แมลง</th><th>เกรด</th><th>ผลตรวจ</th></tr></thead>
            <tbody>
              ${qcRows.slice(0, 10).map(q => `
                <tr>
                  <td><strong>${q.qc_id}</strong></td><td>${q.qc_date}</td><td><strong>${q.ref_id}</strong></td>
                  <td class="num">${q.moisture_pct}%</td><td class="num">${S.calcAflatoxinAvg(q).toFixed(2)} ppb</td>
                  <td><span class="badge ${q.insects_status === "ไม่พบ" ? "badge-green" : "badge-red"}">${q.insects_status}</span></td>
                  <td><span class="badge badge-blue">${q.grade || "-"}</span></td>
                  <td><span class="badge ${q.result === "PASS" ? "badge-green" : "badge-red"}">${q.result}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">4. ตารางข้อมูลการขายและสัญญา (T_Sales_PO)</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>เลขที่ PO</th><th>ลูกค้า</th><th>วันสิ้นสุดสัญญา</th><th class="num">ปริมาณสัญญา (กก.)</th><th class="num">ค้างส่ง (กก.)</th><th class="num">% ส่งแล้ว</th><th>แจ้งเตือนต่อสัญญา</th>${role.canSeeSellPrice ? '<th class="num">ราคาขาย/กก.</th>' : ""}</tr></thead>
            <tbody>
              ${activePOs.map(po => {
                const a = S.calcPOAlert(po);
                return `
                  <tr>
                    <td><strong>${po.po_no}</strong></td><td>${po.customer_id}</td><td>${po.contract_end_date || "-"}</td>
                    <td class="num">${S.fmtNum(po.total_qty_kg)}</td><td class="num">${S.fmtNum(po.remaining_kg)}</td>
                    <td class="num">${a.pct.toFixed(1)}%</td><td><span class="badge ${a.cls}">${a.label}</span></td>
                    ${role.canSeeSellPrice ? `<td class="num">${S.fmtMoney(po.sell_price_kg, true)}</td>` : ""}
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector("#dashStart").addEventListener("change", e => { startDate = e.target.value; render(); });
    container.querySelector("#dashEnd").addEventListener("change", e => { endDate = e.target.value; render(); });
    container.querySelector("#dashCorn").addEventListener("change", e => { cornFilter = e.target.value; render(); });
    container.querySelector("#dashGrade").addEventListener("change", e => { gradeFilter = e.target.value; render(); });
    container.querySelector("#dashCust").addEventListener("change", e => { custFilter = e.target.value; render(); });
  }

  render();
};
