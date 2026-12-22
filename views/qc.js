// View: QC Lab & COA — 3 Sub-tabs (ROLE-04, ROLE-01) — V02
window.CORNOPS_VIEWS = window.CORNOPS_VIEWS || {};

window.CORNOPS_VIEWS.qc = function (container) {
  const S = window.CORNOPS_STATE;
  const state = S.getState();

  let activeTab = "record"; // record | history | coa
  let dashStart = "2026-01-01";
  let dashEnd = "2026-12-31";
  let filterDate = "";
  let filterInspector = "ALL";
  let filterCp = "ALL";
  let filterArea = "ALL";
  let coaStart = "2026-01-01";
  let coaEnd = "2026-12-31";
  let coaModalShipId = null;
  let coaEditMode = false;
  let coaDraft = null;

  function gradeLabel(g) {
    if (g === "GRADE_1") return "เบอร์ 1 (Grade 1)";
    if (g === "GRADE_2") return "เบอร์ 2 (Grade 2)";
    if (g === "GRADE_3") return "เบอร์ 3 (Grade 3)";
    return "-";
  }

  function initCoaDraft(shipId) {
    const ship = state.deliveries.find(d => d.ship_id === shipId);
    const qc = ship ? (state.qcLab.find(q => !q.is_deleted && q.ref_id === ship.pile_id) || state.qcLab[0]) : null;
    const fum = ship ? (state.fumigation.find(f => f.pile_id === ship.pile_id) || { start_date: "", open_date: "", doc_ref: "" }) : { start_date: "", open_date: "", doc_ref: "" };
    coaDraft = {
      weight: ship ? ship.origin_weight_kg : "",
      moisture: qc ? qc.moisture_pct : "",
      broken: qc ? qc.broken_pct : "",
      damaged: qc ? qc.damaged_pct : "",
      foreign: qc ? qc.foreign_matter_pct : "",
      physical: qc && qc.physical_appearance && qc.physical_appearance !== "ปกติ" ? qc.physical_appearance : "",
      insects: qc ? qc.insects_status : "",
      aflaA: qc ? Number(qc.aflatoxin_a || 0) : 0,
      aflaB: qc ? Number(qc.aflatoxin_b || 0) : 0,
      aflaC: qc ? Number(qc.aflatoxin_c || 0) : 0,
      openDate: fum.open_date ? S.fmtDateTH(fum.open_date) : "",
      docRef: fum.doc_ref || ""
    };
  }

  function renderCOAModal(shipId) {
    const ship = state.deliveries.find(d => d.ship_id === shipId);
    if (!ship) return "";
    if (!coaDraft) initCoaDraft(shipId);
    const qc = state.qcLab.find(q => !q.is_deleted && q.ref_id === ship.pile_id) || state.qcLab[0];
    const pile = state.fgWarehouse.find(p => p.pile_id === ship.pile_id);
    const fum = state.fumigation.find(f => f.pile_id === ship.pile_id) || { start_date: "", open_date: "", doc_ref: "" };
    const avgVal = ((Number(coaDraft.aflaA || 0) + Number(coaDraft.aflaB || 0) + Number(coaDraft.aflaC || 0)) / 3).toFixed(2);

    return `
      <div class="modal-backdrop" id="coaModal">
        <div class="modal-box">
          <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">
            <div>
              <strong>ตัวอย่างแบบฟอร์มใบรับรองคุณภาพ (COA Print Preview)</strong>
              <span style="display:block;font-size:11px;color:var(--orange-600)">* การแก้ไขในหน้านี้ใช้สำหรับพิมพ์ชั่วคราวเท่านั้น ไม่บันทึกลงฐานข้อมูล</span>
            </div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-primary btn-sm" onclick="window.print()">พิมพ์เอกสาร (Print)</button>
              <button class="btn ${coaEditMode ? "btn-gold" : "btn-outline"} btn-sm" id="btnToggleCoaEdit" title="แก้ไขข้อมูลชั่วคราวสำหรับพิมพ์">✏️</button>
              <button class="btn btn-outline btn-sm" id="btnCloseCoaModal">ปิดหน้าต่าง</button>
            </div>
          </div>

          <div class="coa-sheet coa-print-area">
            <div class="coa-header-banner">
              <div style="font-size:15px;font-weight:800">S.viriya Intertrade Co.,Ltd.</div>
              <div style="font-size:11px">49 Moo 4 T.Hualum A.Taluang, Lopburi 15220 | Tel: (036)789633-4 Fax: (036)789-635 Warehouse: (036)789-666</div>
              <div style="font-size:13px;font-weight:700;margin-top:4px">Certificate of Analysis (COA) / หนังสือรับรองการตรวจคุณภาพ</div>
              <div style="font-size:11px">ข้าวโพดเมล็ด (1192607) | เลขที่ COA: ${ship.coa_no}</div>
            </div>

            <table class="coa-table">
              <tr>
                <td style="width:20%"><strong>ชื่อผู้ผลิต (Producer)</strong></td>
                <td style="width:30%">บจก. ส.วิริยะ อินเตอร์เทรด (15203662)</td>
                <td style="width:20%"><strong>วันที่ส่งสินค้า (Ship Date)</strong></td>
                <td style="width:30%">${S.fmtDateTH(ship.ship_date)}</td>
              </tr>
              <tr>
                <td><strong>ทะเบียนรถ (Truck Plate)</strong></td>
                <td>${ship.truck_plate || "-"}</td>
                <td><strong>วันที่ผลิต (Prod Date)</strong></td>
                <td>${pile ? S.fmtDateTH(pile.created_at) : "-"}</td>
              </tr>
              <tr>
                <td><strong>เลขที่ใบสั่งซื้อ (PO No.)</strong></td>
                <td>${ship.po_no || "-"}</td>
                <td><strong>แหล่งที่มา (Origin)</strong></td>
                <td>บจก. ส.วิริยะ อินเตอร์เทรด</td>
              </tr>
              <tr>
                <td><strong>น้ำหนักสินค้า (กก.)</strong></td>
                <td>${coaEditMode ? `<input type="number" class="input btn-sm coa-inp" data-k="weight" value="${coaDraft.weight}" style="width:110px"> กก.` : `${S.fmtNum(coaDraft.weight)} กก.`}</td>
                <td><strong>กองที่ (Pile ID)</strong></td>
                <td>${ship.pile_id || "-"} (${qc ? gradeLabel(qc.grade) : "-"})</td>
              </tr>
            </table>

            <table class="coa-table">
              <thead>
                <tr>
                  <th style="width:55px;text-align:center">ลำดับ</th>
                  <th>รายละเอียดการตรวจสอบ (Analysis Result)</th>
                  <th style="width:140px;text-align:center">ค่ามาตรฐาน (Standard)</th>
                  <th style="width:120px;text-align:center">ผลวิเคราะห์ (Result)</th>
                  <th style="width:65px;text-align:center">หน่วย</th>
                </tr>
              </thead>
              <tbody>
                <tr><td style="text-align:center">1</td><td>Moisture (ความชื้น)</td><td style="text-align:center">ไม่มากกว่า 14.5%</td><td style="text-align:center">${coaEditMode ? `<input type="number" step="0.1" class="input btn-sm coa-inp" data-k="moisture" value="${coaDraft.moisture}" style="width:75px">` : coaDraft.moisture}</td><td style="text-align:center">%</td></tr>
                <tr><td style="text-align:center">2</td><td>เมล็ดแตก (Broken)</td><td style="text-align:center">ไม่มากกว่า 6.0%</td><td style="text-align:center">${coaEditMode ? `<input type="number" step="0.1" class="input btn-sm coa-inp" data-k="broken" value="${coaDraft.broken}" style="width:75px">` : coaDraft.broken}</td><td style="text-align:center">%</td></tr>
                <tr><td style="text-align:center">3</td><td>เมล็ดเสีย (Damaged)</td><td style="text-align:center">ไม่มากกว่า 3.0%</td><td style="text-align:center">${coaEditMode ? `<input type="number" step="0.1" class="input btn-sm coa-inp" data-k="damaged" value="${coaDraft.damaged}" style="width:75px">` : coaDraft.damaged}</td><td style="text-align:center">%</td></tr>
                <tr><td style="text-align:center">4</td><td>สิ่งเจือปนอื่น ๆ (Foreign Matter)</td><td style="text-align:center">ไม่มากกว่า 3.0%</td><td style="text-align:center">${coaEditMode ? `<input type="number" step="0.1" class="input btn-sm coa-inp" data-k="foreign" value="${coaDraft.foreign}" style="width:75px">` : coaDraft.foreign}</td><td style="text-align:center">%</td></tr>
                <tr><td style="text-align:center">5</td><td>ลักษณะทางกายภาพด้านสี, ขนาด</td><td style="text-align:center">&nbsp;</td><td style="text-align:center">${coaEditMode ? `<input type="text" class="input btn-sm coa-inp" data-k="physical" value="${coaDraft.physical}" style="width:85px">` : (coaDraft.physical || "&nbsp;")}</td><td style="text-align:center">-</td></tr>
                <tr><td style="text-align:center">6</td><td>มอดและแมลงมีชีวิต (Insects)</td><td style="text-align:center">ต้องไม่พบ</td><td style="text-align:center">${coaEditMode ? `<input type="text" class="input btn-sm coa-inp" data-k="insects" value="${coaDraft.insects}" style="width:85px">` : (coaDraft.insects || "&nbsp;")}</td><td style="text-align:center">-</td></tr>
              </tbody>
            </table>

            <table class="coa-table">
              <thead><tr><th colspan="2">การตรวจสอบสภาพรถขนส่ง (Truck Condition)</th><th style="width:120px;text-align:center">ผลตรวจ</th></tr></thead>
              <tbody>
                <tr><td style="width:45px;text-align:center">1</td><td>สภาพภายในรถต้องสะอาด ปราศจากสิ่งปนเปื้อนใดๆ (Pre-Loading)</td><td style="text-align:center">&nbsp;</td></tr>
                <tr><td style="text-align:center">2</td><td>สภาพพื้นรถและภายในห้องบรรจุวัตถุดิบสมบูรณ์ ไม่แตกร้าว</td><td style="text-align:center">&nbsp;</td></tr>
                <tr><td style="text-align:center">3</td><td>รถบรรทุกปกคลุมมิดชิดและสะอาด ปราศจากรูรั่วในผ้าใบ (Post-Loading)</td><td style="text-align:center">&nbsp;</td></tr>
              </tbody>
            </table>

            <table class="coa-table">
              <thead><tr><th colspan="2">ข้อมูลการรมยา (Fumigation Record)</th><th colspan="2">ผลตรวจสารพิษจากเชื้อรา (Aflatoxin - ppb)</th></tr></thead>
              <tbody>
                <tr><td>วันที่เริ่มรมยา</td><td>${fum.start_date ? S.fmtDateTH(fum.start_date) : "&nbsp;"}</td><td>Aflatoxin A</td><td>${coaEditMode ? `<input type="number" step="0.1" class="input btn-sm coa-inp" data-k="aflaA" value="${coaDraft.aflaA}" style="width:75px">` : Number(coaDraft.aflaA).toFixed(2)}</td></tr>
                <tr><td>วันที่เปิดกอง</td><td>${coaEditMode ? `<input type="text" class="input btn-sm coa-inp" data-k="openDate" value="${coaDraft.openDate}" placeholder="วว/ดด/ปปปป" style="width:105px">` : (coaDraft.openDate || "&nbsp;")}</td><td>Aflatoxin B</td><td>${coaEditMode ? `<input type="number" step="0.1" class="input btn-sm coa-inp" data-k="aflaB" value="${coaDraft.aflaB}" style="width:75px">` : Number(coaDraft.aflaB).toFixed(2)}</td></tr>
                <tr><td>เอกสารอ้างอิง</td><td>${coaEditMode ? `<input type="text" class="input btn-sm coa-inp" data-k="docRef" value="${coaDraft.docRef}" style="width:120px">` : (coaDraft.docRef || "&nbsp;")}</td><td>Aflatoxin C</td><td>${coaEditMode ? `<input type="number" step="0.1" class="input btn-sm coa-inp" data-k="aflaC" value="${coaDraft.aflaC}" style="width:75px">` : Number(coaDraft.aflaC).toFixed(2)}</td></tr>
                <tr><td colspan="2">หมายเหตุ: √ หมายถึงผ่านเกณฑ์มาตรฐาน</td><td><strong>Average (ค่าเฉลี่ย)</strong></td><td id="coaAvgCell"><strong>${avgVal} ppb</strong></td></tr>
              </tbody>
            </table>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:16px;text-align:center;font-size:12px">
              <div style="border:1px solid #cbd5e1;padding:10px;border-radius:6px">
                <div><strong>ผู้บันทึกข้อมูล (Recorded By)</strong></div>
                <div style="margin-top:26px">ลงชื่อ ....................................................</div>
                <div>วันที่ ........... / ........... / ...........</div>
              </div>
              <div style="border:1px solid #cbd5e1;padding:10px;border-radius:6px">
                <div><strong>ตรวจสอบโดย (Reviewed By)</strong></div>
                <div style="margin-top:26px">ลงชื่อ ....................................................</div>
                <div>วันที่ ........... / ........... / ...........</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderRecordTab(allQc, activePiles) {
    const qcFiltered = allQc.filter(q => {
      const d = (q.qc_date || "").slice(0, 10);
      return (!dashStart || d >= dashStart) && (!dashEnd || d <= dashEnd);
    });
    const passCount = qcFiltered.filter(q => q.result === "PASS").length;
    const failCount = qcFiltered.filter(q => q.result === "FAIL").length;
    const afHighCount = qcFiltered.filter(q => S.calcAflatoxinAvg(q) > 10).length;
    const custReturnCount = qcFiltered.filter(q => q.customer_rejected).length;

    // สรุปรายวัน
    const byDate = {};
    qcFiltered.forEach(q => {
      const d = (q.qc_date || "").slice(0, 10);
      if (!byDate[d]) byDate[d] = { date: d, total: 0, pass: 0, fail: 0, afHigh: 0, ret: 0 };
      byDate[d].total++;
      if (q.result === "PASS") byDate[d].pass++; else byDate[d].fail++;
      if (S.calcAflatoxinAvg(q) > 10) byDate[d].afHigh++;
      if (q.customer_rejected) byDate[d].ret++;
    });
    const dailyRows = Object.values(byDate).sort((a, b) => b.date.localeCompare(a.date));

    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">บันทึกผลตรวจคุณภาพห้องปฏิบัติการ (T_QC_Lab — 4 Checkpoints)</div>
        </div>
        <form id="qcForm" class="form-grid">
          <div class="form-field">
            <label>จุดตรวจ (Checkpoint)</label>
            <select id="qcCheckpoint" class="select">
              <option value="1">1 - รับซื้อหน้าลาน</option>
              <option value="2">2 - หลังอบลดความชื้น</option>
              <option value="3">3 - ระหว่างเก็บรักษา</option>
              <option value="4" selected>4 - ตรวจกองก่อนขาย / ออก COA</option>
            </select>
          </div>
          <div class="form-field">
            <label>พื้นที่ / กองอ้างอิง (Pile ID)</label>
            <select id="qcRef" class="select">
              ${activePiles.map(p => `<option value="${p.pile_id}">${p.pile_id} (เบย์ ${p.bay_no})</option>`).join("")}
            </select>
          </div>
          <div class="form-field"><label>ความชื้น (%)</label><input type="number" step="0.1" id="qcMoist" class="input" value="13.8" required></div>
          <div class="form-field"><label>เมล็ดแตก (%)</label><input type="number" step="0.1" id="qcBroken" class="input" value="2.0" required></div>
          <div class="form-field"><label>เมล็ดเสีย (%)</label><input type="number" step="0.1" id="qcDamaged" class="input" value="1.0" required></div>
          <div class="form-field"><label>สิ่งเจือปน (%)</label><input type="number" step="0.1" id="qcForeign" class="input" value="0.5" required></div>
          <div class="form-field">
            <label>พบแมลง/มอด</label>
            <select id="qcInsects" class="select"><option value="ไม่พบ">ไม่พบ</option><option value="พบ">พบ (ส่งรมยาอัตโนมัติ)</option></select>
          </div>
          <div class="form-field">
            <label>Aflatoxin A / B / C (ppb)</label>
            <div style="display:flex;gap:4px">
              <input type="number" step="0.1" id="qcAflaA" class="input" value="4.0">
              <input type="number" step="0.1" id="qcAflaB" class="input" value="4.2">
              <input type="number" step="0.1" id="qcAflaC" class="input" value="4.1">
            </div>
          </div>
          <div class="form-field">
            <label>สรุปผล (ผ่าน/ไม่ผ่าน)</label>
            <select id="qcResult" class="select"><option value="PASS">ผ่าน (PASS)</option><option value="FAIL">ไม่ผ่าน (FAIL)</option></select>
          </div>
          <div class="form-field">
            <label>เกรด (เบอร์ 1 / 2 / 3)</label>
            <select id="qcGrade" class="select">
              <option value="GRADE_1">เบอร์ 1 (GRADE_1)</option>
              <option value="GRADE_2">เบอร์ 2 (GRADE_2)</option>
              <option value="GRADE_3">เบอร์ 3 (GRADE_3)</option>
            </select>
          </div>
          <div class="form-field">
            <label>ตีกลับจากลูกค้า?</label>
            <select id="qcRejected" class="select"><option value="0">ปกติ (ไม่ตีกลับ)</option><option value="1">ตีกลับ (Customer Return)</option></select>
          </div>
          <div class="form-field" style="display:flex;align-items:flex-end">
            <button type="submit" class="btn btn-primary" style="width:100%">บันทึกผล QC</button>
          </div>
        </form>
      </div>

      <div class="filter-bar">
        <label>สรุปคุณภาพช่วงเวลา:</label>
        <input type="date" id="qcDashStart" class="input" value="${dashStart}">
        <label>ถึง:</label>
        <input type="date" id="qcDashEnd" class="input" value="${dashEnd}">
      </div>

      <div class="kpi-grid">
        <div class="kpi-card blue"><div class="kpi-label">จำนวนการ QC</div><div class="kpi-value">${qcFiltered.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">จำนวนผ่าน (รวม)</div><div class="kpi-value">${passCount}</div></div>
        <div class="kpi-card orange"><div class="kpi-label">จำนวนไม่ผ่าน (รวม)</div><div class="kpi-value">${failCount}</div></div>
        <div class="kpi-card gold"><div class="kpi-label">จำนวนที่เจอ AF (&gt;10 ppb)</div><div class="kpi-value">${afHighCount}</div></div>
        <div class="kpi-card navy"><div class="kpi-label">จำนวนตีกลับ (ลูกค้า)</div><div class="kpi-value">${custReturnCount}</div></div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">ตารางสรุปผลคุณภาพตามวันที่</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>วันที่ตรวจ</th><th class="num">จำนวนตรวจรวม</th><th class="num">ผ่าน</th><th class="num">ไม่ผ่าน</th><th class="num">เจอ AF (&gt;10 ppb)</th><th class="num">ตีกลับ (ลูกค้า)</th></tr></thead>
            <tbody>
              ${dailyRows.map(d => `
                <tr>
                  <td><strong>${d.date}</strong></td><td class="num">${d.total}</td>
                  <td class="num" style="color:var(--green-700)">${d.pass}</td>
                  <td class="num" style="color:var(--red-600)">${d.fail}</td>
                  <td class="num">${d.afHigh}</td><td class="num">${d.ret}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderHistoryTab(allQc) {
    const inspectors = Array.from(new Set(allQc.map(q => q.inspector).filter(Boolean)));
    const areas = Array.from(new Set(allQc.map(q => q.ref_id).filter(Boolean)));
    const filteredQc = allQc.filter(q =>
      (!filterDate || q.qc_date.startsWith(filterDate)) &&
      (filterInspector === "ALL" || q.inspector === filterInspector) &&
      (filterCp === "ALL" || String(q.checkpoint_no) === filterCp) &&
      (filterArea === "ALL" || q.ref_id === filterArea)
    );

    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">ประวัติผลตรวจ Lab (T_QC_Lab — ${filteredQc.length} รายการ)</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <input type="date" id="qcFilterDate" class="input" value="${filterDate}">
            <select id="qcFilterInspector" class="select">
              <option value="ALL">ผู้ตรวจ/ผู้ขายทั้งหมด</option>
              ${inspectors.map(i => `<option value="${i}" ${filterInspector === i ? "selected" : ""}>${i}</option>`).join("")}
            </select>
            <select id="qcFilterCp" class="select">
              <option value="ALL">ทุกจุดตรวจ</option>
              <option value="1" ${filterCp === "1" ? "selected" : ""}>CP-1 รับซื้อ</option>
              <option value="2" ${filterCp === "2" ? "selected" : ""}>CP-2 หลังอบ</option>
              <option value="3" ${filterCp === "3" ? "selected" : ""}>CP-3 ระหว่างเก็บ</option>
              <option value="4" ${filterCp === "4" ? "selected" : ""}>CP-4 ก่อนขาย</option>
            </select>
            <select id="qcFilterArea" class="select">
              <option value="ALL">ทุกพื้นที่ (กอง)</option>
              ${areas.map(a => `<option value="${a}" ${filterArea === a ? "selected" : ""}>${a}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>รหัส QC</th><th>วันที่ตรวจ</th><th>จุดตรวจ</th><th>พื้นที่ (กอง)</th><th>ผู้ตรวจ</th><th class="num">ความชื้น</th><th class="num">แตก/เสีย</th><th>แมลง</th><th class="num">Aflatoxin เฉลี่ย</th><th>เกรด (เบอร์)</th><th>สถานะ</th></tr>
            </thead>
            <tbody>
              ${filteredQc.map(q => `
                <tr>
                  <td><strong>${q.qc_id}</strong></td><td>${q.qc_date}</td><td>CP-${q.checkpoint_no}</td><td><strong>${q.ref_id}</strong></td><td>${q.inspector}</td>
                  <td class="num">${q.moisture_pct}%</td><td class="num">${q.broken_pct}% / ${q.damaged_pct}%</td>
                  <td><span class="badge ${q.insects_status === "ไม่พบ" ? "badge-green" : "badge-red"}">${q.insects_status}</span></td>
                  <td class="num">${S.calcAflatoxinAvg(q).toFixed(2)} ppb</td>
                  <td><span class="badge badge-blue">${gradeLabel(q.grade)}</span></td>
                  <td><span class="badge ${q.result === "PASS" ? "badge-green" : "badge-red"}">${q.result === "PASS" ? "ผ่าน" : "ไม่ผ่าน"}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCoaTab() {
    const coaDeliveries = state.deliveries.filter(d =>
      !d.is_deleted &&
      d.delivery_status !== "PENDING_TRUCK" &&
      (!coaStart || d.ship_date >= coaStart) &&
      (!coaEnd || d.ship_date <= coaEnd)
    );

    return `
      <div class="filter-bar">
        <label>กรองช่วงเวลาส่งมอบ:</label>
        <input type="date" id="coaStart" class="input" value="${coaStart}">
        <label>ถึง:</label>
        <input type="date" id="coaEnd" class="input" value="${coaEnd}">
      </div>
      <div class="card">
        <div class="card-header">
          <div class="card-title">ตารางใบรับรองคุณภาพเพื่อส่งลูกค้า (COA List — ${coaDeliveries.length} รายการ)</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>เลขที่ COA</th><th>รหัสจัดส่ง</th><th>วันที่ส่ง</th><th>PO No.</th><th>ทะเบียนรถ</th><th>กองอ้างอิง</th><th class="num">น้ำหนัก (กก.)</th><th>สถานะจัดส่ง</th><th>พิมพ์เอกสาร</th></tr></thead>
            <tbody>
              ${coaDeliveries.map(d => `
                <tr>
                  <td><strong>${d.coa_no}</strong></td><td>${d.ship_id}</td><td>${d.ship_date}</td><td>${d.po_no}</td>
                  <td>${d.truck_plate || "-"}</td><td><strong>${d.pile_id || "-"}</strong></td>
                  <td class="num">${S.fmtNum(d.origin_weight_kg)}</td>
                  <td><span class="badge ${d.delivery_status === "DELIVERED" ? "badge-green" : "badge-orange"}">${d.delivery_status}</span></td>
                  <td><button class="btn btn-navy btn-sm btn-preview-coa" data-ship="${d.ship_id}">พิมพ์ COA</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function render() {
    const allQc = state.qcLab.filter(q => !q.is_deleted);
    const activePiles = state.fgWarehouse.filter(p => !p.is_deleted && p.status !== "CLOSED");

    container.innerHTML = `
      <div class="subtabs">
        <button class="subtab-btn ${activeTab === "record" ? "active" : ""}" data-tab="record">1. บันทึกผล & สรุป QC</button>
        <button class="subtab-btn ${activeTab === "history" ? "active" : ""}" data-tab="history">2. ประวัติผลตรวจ Lab</button>
        <button class="subtab-btn ${activeTab === "coa" ? "active" : ""}" data-tab="coa">3. ตารางใบรับรอง (COA)</button>
      </div>
      <div>
        ${activeTab === "record" ? renderRecordTab(allQc, activePiles) : activeTab === "history" ? renderHistoryTab(allQc) : renderCoaTab()}
      </div>
      ${coaModalShipId ? renderCOAModal(coaModalShipId) : ""}
    `;

    container.querySelectorAll(".subtab-btn").forEach(b => {
      b.addEventListener("click", () => { activeTab = b.dataset.tab; render(); });
    });

    if (activeTab === "record") {
      container.querySelector("#qcForm").addEventListener("submit", e => {
        e.preventDefault();
        const refId = container.querySelector("#qcRef").value;
        const insects = container.querySelector("#qcInsects").value;
        const grade = container.querySelector("#qcGrade").value;
        const result = container.querySelector("#qcResult").value;
        const customerRejected = container.querySelector("#qcRejected").value === "1";
        const qcId = "QC-" + S.todayISO().replace(/-/g, "") + "-" + String(state.qcLab.length + 1).padStart(3, "0");

        state.qcLab.unshift({
          qc_id: qcId,
          qc_date: S.nowStamp(),
          checkpoint_no: Number(container.querySelector("#qcCheckpoint").value),
          ref_id: refId,
          moisture_pct: Number(container.querySelector("#qcMoist").value),
          broken_pct: Number(container.querySelector("#qcBroken").value),
          damaged_pct: Number(container.querySelector("#qcDamaged").value),
          foreign_matter_pct: Number(container.querySelector("#qcForeign").value),
          physical_appearance: "ปกติ",
          insects_status: insects,
          aflatoxin_a: Number(container.querySelector("#qcAflaA").value),
          aflatoxin_b: Number(container.querySelector("#qcAflaB").value),
          aflatoxin_c: Number(container.querySelector("#qcAflaC").value),
          result,
          grade,
          customer_rejected: customerRejected,
          inspector: S.getCurrentUser().full_name,
          notes: insects === "พบ" ? "พบมอด ส่งรมยาอัตโนมัติ" : "",
          is_deleted: false
        });

        const pile = state.fgWarehouse.find(p => p.pile_id === refId);
        if (pile) {
          pile.internal_grade = grade;
          if (insects === "พบ") pile.status = "FUMIGATING";
        }
        S.logAudit("ADD_QC", "T_QC_Lab", qcId, `ตรวจ ${refId}: ${result} (${gradeLabel(grade)})`);
        S.saveState();
        window.CORNOPS_APP.toast(`บันทึกผล QC ${qcId} เรียบร้อย`, "success");
        render();
      });

      container.querySelector("#qcDashStart").addEventListener("change", e => { dashStart = e.target.value; render(); });
      container.querySelector("#qcDashEnd").addEventListener("change", e => { dashEnd = e.target.value; render(); });
    }

    if (activeTab === "history") {
      container.querySelector("#qcFilterDate").addEventListener("change", e => { filterDate = e.target.value; render(); });
      container.querySelector("#qcFilterInspector").addEventListener("change", e => { filterInspector = e.target.value; render(); });
      container.querySelector("#qcFilterCp").addEventListener("change", e => { filterCp = e.target.value; render(); });
      container.querySelector("#qcFilterArea").addEventListener("change", e => { filterArea = e.target.value; render(); });
    }

    if (activeTab === "coa") {
      container.querySelector("#coaStart").addEventListener("change", e => { coaStart = e.target.value; render(); });
      container.querySelector("#coaEnd").addEventListener("change", e => { coaEnd = e.target.value; render(); });
      container.querySelectorAll(".btn-preview-coa").forEach(btn => {
        btn.addEventListener("click", () => {
          coaModalShipId = btn.dataset.ship;
          coaEditMode = false;
          initCoaDraft(coaModalShipId);
          render();
        });
      });
    }

    const toggleEditBtn = container.querySelector("#btnToggleCoaEdit");
    if (toggleEditBtn) {
      toggleEditBtn.addEventListener("click", () => {
        coaEditMode = !coaEditMode;
        render();
      });
    }

    container.querySelectorAll(".coa-inp").forEach(inp => {
      inp.addEventListener("input", e => {
        const k = e.target.dataset.k;
        if (coaDraft && k) {
          coaDraft[k] = e.target.value;
          const avgCell = container.querySelector("#coaAvgCell");
          if (avgCell && (k === "aflaA" || k === "aflaB" || k === "aflaC")) {
            const avg = ((Number(coaDraft.aflaA || 0) + Number(coaDraft.aflaB || 0) + Number(coaDraft.aflaC || 0)) / 3).toFixed(2);
            avgCell.innerHTML = `<strong>${avg} ppb</strong>`;
          }
        }
      });
    });

    const closeBtn = container.querySelector("#btnCloseCoaModal");
    if (closeBtn) closeBtn.addEventListener("click", () => { coaModalShipId = null; coaEditMode = false; coaDraft = null; render(); });
  }

  render();
};
