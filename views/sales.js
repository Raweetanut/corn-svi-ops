// View: Sales PO, Dispatch Queue & Billing Sub-tabs (ROLE-06, ROLE-01) — V01
window.CORNOPS_VIEWS = window.CORNOPS_VIEWS || {};

window.CORNOPS_VIEWS.sales = function (container) {
  const S = window.CORNOPS_STATE;
  const C = window.CORNOPS_CONFIG;
  const state = S.getState();

  let activeTab = "summary"; // summary | open_po | dispatch_req
  let startDate = "2026-07-01";
  let endDate = "2027-02-28";
  let custFilter = "ALL";
  let statusFilter = "ACTIVE"; // ค่าเริ่มต้นแสดงเฉพาะสัญญาที่ Active (V04)
  let editDelivId = null;
  let detailDelivId = null;
  let editPoNo = null;
  let rolloverPoNo = null;

  function renderSummaryTab() {
    const pos = state.salesPO.filter(po =>
      !po.is_deleted &&
      (!startDate || po.order_date >= startDate) &&
      (!endDate || po.order_date <= endDate) &&
      (custFilter === "ALL" || po.customer_id === custFilter) &&
      (statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" ? po.status !== "CLOSED" : po.status === statusFilter))
    );

    const deliveries = state.deliveries.filter(d =>
      !d.is_deleted &&
      (custFilter === "ALL" || d.customer_id === custFilter)
    );

    return `
      <div class="filter-bar">
        <label>ช่วงเวลา:</label>
        <input type="date" id="salesStart" class="input" value="${startDate}">
        <label>ถึง:</label>
        <input type="date" id="salesEnd" class="input" value="${endDate}">
        <label>ลูกค้า:</label>
        <select id="salesCust" class="select">
          <option value="ALL">ลูกค้าทั้งหมด</option>
          ${C.customers.map(c => `<option value="${c.customer_id}" ${custFilter === c.customer_id ? "selected" : ""}>${c.customer_name}</option>`).join("")}
        </select>
        <label>สถานะ PO:</label>
        <select id="salesStatus" class="select">
          <option value="ACTIVE" ${statusFilter === "ACTIVE" ? "selected" : ""}>เฉพาะที่ Active (ไม่รวม CLOSED)</option>
          <option value="ALL" ${statusFilter === "ALL" ? "selected" : ""}>ทั้งหมด</option>
          <option value="OPEN" ${statusFilter === "OPEN" ? "selected" : ""}>OPEN</option>
          <option value="PARTIAL" ${statusFilter === "PARTIAL" ? "selected" : ""}>PARTIAL</option>
          <option value="IN_PROGRESS" ${statusFilter === "IN_PROGRESS" ? "selected" : ""}>IN_PROGRESS</option>
          <option value="CLOSED" ${statusFilter === "CLOSED" ? "selected" : ""}>CLOSED</option>
        </select>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">สรุปสัญญาขายและสถานะต่อสัญญา (T_Sales_PO — ${pos.length} สัญญา)</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>เลขที่ PO</th>
                <th>ลูกค้า</th>
                <th>รูปแบบส่ง</th>
                <th>วันสิ้นสุดสัญญา</th>
                <th class="num">ปริมาณรวม (กก.)</th>
                <th class="num">คงเหลือส่ง (กก.)</th>
                <th class="num">ราคาขาย</th>
                <th>สถานะ PO</th>
                <th>แจ้งเตือนต่อสัญญา</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              ${pos.map(po => {
                const a = S.calcPOAlert(po);
                const isEdit = editPoNo === String(po.po_no);
                const isOver = Number(po.remaining_kg) < 0;
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : isOver ? "background:var(--red-50)" : ""}">
                    <td><strong>${po.po_no}</strong></td>
                    <td>${po.customer_id}</td>
                    <td><span class="badge badge-gray">${po.delivery_type === "FULL" ? "ส่งเต็มจำนวน" : "ทยอยส่งมอบ"}</span></td>
                    <td>${S.fmtDateTH(po.contract_end_date)}</td>
                    <td class="num">${S.fmtNum(po.total_qty_kg)}</td>
                    <td class="num">
                      ${isEdit
                        ? `<input type="number" class="input btn-sm po-rem-inp" data-po="${po.po_no}" value="${po.remaining_kg}" style="width:105px">`
                        : `<strong style="color:${isOver ? "var(--red-600)" : "inherit"}">${S.fmtNum(po.remaining_kg)}</strong>`}
                      ${!isEdit && isOver ? `<div><button class="btn btn-orange btn-sm btn-open-rollover" data-po="${po.po_no}" style="margin-top:3px;font-size:11px;padding:2px 7px">จัดการส่วนเกิน</button></div>` : ""}
                    </td>
                    <td class="num">${S.fmtMoney(po.sell_price_kg, true)}</td>
                    <td><span class="badge ${po.status === "CLOSED" ? "badge-gray" : isOver ? "badge-red" : "badge-blue"}">${isOver ? "OVER_CONTRACT" : po.status}</span></td>
                    <td><span class="badge ${a.cls}">${a.label} (${a.pct.toFixed(0)}%)</span></td>
                    <td style="display:flex;gap:5px">
                      <button class="btn btn-outline btn-sm btn-edit-po" data-po="${po.po_no}" title="แก้ไขจำนวนคงเหลือ">✏️</button>
                      ${isEdit ? `<button class="btn btn-primary btn-sm btn-save-po" data-po="${po.po_no}" title="บันทึก">💾</button>` : ""}
                      <button class="btn btn-outline btn-sm btn-toggle-po" data-po="${po.po_no}" title="${po.status === "CLOSED" ? "เปิดใช้สัญญาอีกครั้ง" : "ปิดสัญญา"}">${po.status === "CLOSED" ? "🔓" : "🔒"}</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">ติดตามการส่งมอบ วางบิล และรับชำระ (T_Deliveries)</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัสส่งมอบ</th>
                <th>วันที่</th>
                <th>PO No.</th>
                <th>ทะเบียนรถ</th>
                <th class="num">ต้นทาง (กก.)</th>
                <th class="num">ปลายทาง (กก.)</th>
                <th>สถานะส่ง</th>
                <th>การชำระเงิน</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              ${deliveries.slice(0, 60).map(d => {
                const isEdit = editDelivId === d.ship_id;
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : ""}">
                    <td><strong>${d.ship_id}</strong></td>
                    <td>${S.fmtDateTH(d.ship_date)}</td>
                    <td>${d.po_no || "-"}</td>
                    <td>${d.truck_plate || "รอจัดรถ"}</td>
                    <td class="num">${S.fmtNum(d.origin_weight_kg)}</td>
                    <td class="num">${d.dest_weight_kg ? S.fmtNum(d.dest_weight_kg) : "-"}</td>
                    <td>
                      ${isEdit
                        ? `<select class="select btn-sm dl-status" data-id="${d.ship_id}">
                            <option value="PENDING_TRUCK" ${d.delivery_status === "PENDING_TRUCK" ? "selected" : ""}>PENDING_TRUCK</option>
                            <option value="IN_TRANSIT" ${d.delivery_status === "IN_TRANSIT" ? "selected" : ""}>IN_TRANSIT</option>
                            <option value="DELIVERED" ${d.delivery_status === "DELIVERED" ? "selected" : ""}>DELIVERED</option>
                          </select>`
                        : `<span class="badge ${d.delivery_status === "DELIVERED" ? "badge-green" : d.delivery_status === "PENDING_TRUCK" ? "badge-blue" : "badge-orange"}">${d.delivery_status}</span>`}
                    </td>
                    <td>
                      ${isEdit
                        ? `<select class="select btn-sm dl-paid" data-id="${d.ship_id}">
                            <option value="UNPAID" ${d.paid_status !== "PAID" ? "selected" : ""}>UNPAID</option>
                            <option value="PAID" ${d.paid_status === "PAID" ? "selected" : ""}>PAID</option>
                          </select>`
                        : `<span class="badge ${d.paid_status === "PAID" ? "badge-green" : "badge-gold"}">${d.paid_status || "UNPAID"}</span>`}
                    </td>
                    <td style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm btn-edit-deliv" data-id="${d.ship_id}" title="แก้ไขสถานะ">✏️</button>
                      <button class="btn btn-primary btn-sm btn-save-deliv" data-id="${d.ship_id}" title="บันทึก" ${!isEdit ? "disabled style=\"opacity:0.45;cursor:not-allowed\"" : ""}>💾</button>
                      <button class="btn btn-outline btn-sm btn-view-deliv" data-id="${d.ship_id}" title="ดูรายละเอียด">👁️</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderOpenPOTab() {
    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">เปิดสัญญาขาย PO ใหม่ (รองรับส่งจำนวนเต็ม และ ทยอยส่งมอบ)</div>
        </div>
        <form id="newPoForm" class="form-grid">
          <div class="form-field">
            <label>เลขที่ PO ใหม่</label>
            <input type="text" id="poNo" class="input" placeholder="เช่น 3005800001" required>
          </div>
          <div class="form-field">
            <label>ลูกค้า</label>
            <select id="poCust" class="select">
              ${C.customers.map(c => `<option value="${c.customer_id}">${c.customer_name}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label>รูปแบบการส่งมอบ</label>
            <select id="poDelivType" class="select">
              <option value="PARTIAL">ทยอยส่งมอบ (ตัดยอดตาม PO)</option>
              <option value="FULL">เปิดขายจำนวนเต็มครั้งเดียว</option>
            </select>
          </div>
          <div class="form-field">
            <label>ปริมาณสัญญา (กก.)</label>
            <input type="number" id="poQty" class="input" value="300000" min="1000" required>
          </div>
          <div class="form-field">
            <label>ราคาขาย (บาท/กก.)</label>
            <input type="number" step="0.01" id="poPrice" class="input" value="12.75" required>
          </div>
          <div class="form-field">
            <label>วันสิ้นสุดสัญญา</label>
            <input type="date" id="poEnd" class="input" value="2027-02-28" required>
          </div>
          <div class="form-field" style="display:flex;align-items:flex-end">
            <button type="submit" class="btn btn-primary" style="width:100%">+ บันทึกเปิด PO ใหม่</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderDispatchReqTab() {
    const activePOs = state.salesPO.filter(po => !po.is_deleted && po.status !== "CLOSED");
    const pendingList = state.deliveries.filter(d => !d.is_deleted && d.delivery_status === "PENDING_TRUCK");

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">แจ้งคิวส่งมอบสินค้า (ส่งข้อมูลให้ทีมคลัง/จัดส่งจัดรถ)</div>
            <div style="font-size:12px;color:var(--text-muted)">รายการที่แจ้งจะขึ้นสถานะ PENDING_TRUCK ที่หน้าเมนู "คลัง FG & จัดส่ง" ทันที</div>
          </div>
        </div>
        <form id="reqDispatchForm" class="form-grid">
          <div class="form-field">
            <label>เลือกเลขที่ PO ที่จะตัดส่ง</label>
            <select id="reqPo" class="select" required>
              ${activePOs.map(po => `<option value="${po.po_no}">${po.po_no} (${po.customer_id} — ค้าง ${S.fmtNum(po.remaining_kg)} กก.)</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label>วันที่นัดส่ง</label>
            <input type="date" id="reqDate" class="input" value="${S.todayISO()}" required>
          </div>
          <div class="form-field">
            <label>ปริมาณที่แจ้งส่ง (กก.)</label>
            <input type="number" id="reqQty" class="input" value="16000" min="100" required>
          </div>
          <div class="form-field">
            <label>สูตรผสม (Mix Formula)</label>
            <select id="reqMix" class="select">
              ${C.mixFormulas.map(m => `<option value="${m.mix_formula_id}">${m.mix_formula_id} — ${m.formula_name}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label>หมายเหตุถึงทีมจัดรถ</label>
            <input type="text" id="reqNotes" class="input" placeholder="เช่น รถพ่วง / เข้าโรงงานช่วงเช้า">
          </div>
          <div class="form-field" style="display:flex;align-items:flex-end">
            <button type="submit" class="btn btn-navy" style="width:100%">ส่งคิวให้ทีมจัดส่ง</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">คิวที่แจ้งไปแล้ว (รอทีมคลังจัดรถ — ${pendingList.length} รายการ)</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>รหัสคิว</th><th>วันที่นัดส่ง</th><th>PO No.</th><th>ลูกค้า</th><th class="num">ปริมาณ (กก.)</th><th>สูตรผสม</th><th>หมายเหตุ</th><th>สถานะ</th></tr>
            </thead>
            <tbody>
              ${pendingList.map(d => `
                <tr>
                  <td><strong>${d.ship_id}</strong></td>
                  <td>${d.ship_date}</td>
                  <td>${d.po_no}</td>
                  <td>${d.customer_id}</td>
                  <td class="num">${S.fmtNum(d.origin_weight_kg)}</td>
                  <td>${d.mix_formula_id}</td>
                  <td>${d.notes || "-"}</td>
                  <td><span class="badge badge-blue">${d.delivery_status}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function render() {
    container.innerHTML = `
      <div class="subtabs">
        <button class="subtab-btn ${activeTab === "summary" ? "active" : ""}" data-tab="summary">1. สรุปข้อมูล & ติดตามส่งมอบ</button>
        <button class="subtab-btn ${activeTab === "open_po" ? "active" : ""}" data-tab="open_po">2. เปิดขาย PO (เต็ม/ทยอย)</button>
        <button class="subtab-btn ${activeTab === "dispatch_req" ? "active" : ""}" data-tab="dispatch_req">3. แจ้งคิวส่งมอบให้ทีมจัดส่ง</button>
      </div>
      <div>
        ${activeTab === "summary" ? renderSummaryTab() : activeTab === "open_po" ? renderOpenPOTab() : renderDispatchReqTab()}
      </div>
      ${rolloverPoNo ? (() => {
        const po = state.salesPO.find(x => String(x.po_no) === String(rolloverPoNo));
        if (!po) return "";
        const excessKg = Math.abs(Number(po.remaining_kg || 0));
        const otherActive = state.salesPO.filter(x => !x.is_deleted && x.status !== "CLOSED" && String(x.po_no) !== String(po.po_no));
        return `
          <div class="modal-backdrop">
            <div class="modal-box" style="max-width:520px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
                <strong>จัดการส่วนเกินสัญญา: PO ${po.po_no}</strong>
                <button class="btn btn-outline btn-sm" id="btnCloseRollover">ปิด</button>
              </div>
              <div style="padding:10px;background:var(--red-50);border-radius:8px;margin-bottom:12px;font-size:13px">
                จำนวนส่งเกินสัญญา: <strong style="color:var(--red-600)">${S.fmtNum(excessKg)} กก.</strong> (แสดงในระบบเป็น ${S.fmtNum(po.remaining_kg)} กก.)
              </div>
              <div class="form-field" style="margin-bottom:12px">
                <label>เลือกรูปแบบจัดการส่วนเกิน</label>
                <select id="rollMode" class="select">
                  <option value="OUT_OF_CONTRACT">1. นอกสัญญา (คิดราคาขายเฉพาะจำนวนส่วนเกิน)</option>
                  <option value="NEXT_PO">2. ต่อสัญญา (นำไปหักจากเลขที่สัญญาใหม่)</option>
                </select>
              </div>
              <div id="rollOutBox" style="margin-bottom:12px">
                <div class="form-field">
                  <label>ราคานอกสัญญา (บาท/กก.)</label>
                  <input type="number" step="0.01" id="rollPrice" class="input" value="${po.sell_price_kg || 12.50}">
                </div>
                <div style="margin-top:8px;font-size:13px">มูลค่าส่วนเกิน: <strong id="rollAmt">${S.fmtMoney(excessKg * (po.sell_price_kg || 12.50), true)}</strong> บาท</div>
              </div>
              <div id="rollNextBox" style="display:none;margin-bottom:12px">
                <div class="form-field">
                  <label>เลือกสัญญาที่ต้องการนำจำนวนส่วนเกินไปหัก</label>
                  <select id="rollTargetPo" class="select">
                    ${otherActive.map(o => `<option value="${o.po_no}">${o.po_no} (${o.customer_id} — คงเหลือ ${S.fmtNum(o.remaining_kg)} กก.)</option>`).join("")}
                  </select>
                </div>
              </div>
              <button class="btn btn-primary" id="btnConfirmRollover" style="width:100%">ยืนยันดำเนินการส่วนเกิน</button>
            </div>
          </div>
        `;
      })() : ""}
      ${detailDelivId ? (() => {
        const d = state.deliveries.find(x => x.ship_id === detailDelivId);
        if (!d) return "";
        return `
          <div class="modal-backdrop">
            <div class="modal-box" style="max-width:520px">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
                <strong>รายละเอียดการจัดส่ง: ${d.ship_id}</strong>
                <button class="btn btn-outline btn-sm" id="btnCloseDelivDetail">ปิด</button>
              </div>
              <table class="coa-table">
                <tr><td><strong>วันที่ส่งมอบ</strong></td><td>${S.fmtDateTH(d.ship_date)}</td></tr>
                <tr><td><strong>เลขที่ PO</strong></td><td>${d.po_no || "-"}</td></tr>
                <tr><td><strong>ลูกค้า</strong></td><td>${d.customer_id || "-"}</td></tr>
                <tr><td><strong>เลขบัตร WinWeigh</strong></td><td>${d.winweigh_ticket_no || "-"}</td></tr>
                <tr><td><strong>ทะเบียนรถ / กอง</strong></td><td>${d.truck_plate || "-"} / ${d.pile_id || "-"}</td></tr>
                <tr><td><strong>น้ำหนักต้นทาง / ปลายทาง</strong></td><td>${S.fmtNum(d.origin_weight_kg)} / ${d.dest_weight_kg ? S.fmtNum(d.dest_weight_kg) : "-"} กก.</td></tr>
                <tr><td><strong>เลขที่ COA</strong></td><td>${d.coa_no || "-"}</td></tr>
                <tr><td><strong>สถานะส่ง / การชำระเงิน</strong></td><td>${d.delivery_status} / ${d.paid_status || "UNPAID"}</td></tr>
                <tr><td><strong>วันที่วางบิล / ครบกำหนด</strong></td><td>${d.bill_date || "-"} / ${d.due_date || "-"}</td></tr>
              </table>
            </div>
          </div>
        `;
      })() : ""}
    `;

    container.querySelectorAll(".subtab-btn").forEach(b => {
      b.addEventListener("click", () => { activeTab = b.dataset.tab; render(); });
    });

    if (activeTab === "summary") {
      container.querySelector("#salesStart").addEventListener("change", e => { startDate = e.target.value; render(); });
      container.querySelector("#salesEnd").addEventListener("change", e => { endDate = e.target.value; render(); });
      container.querySelector("#salesCust").addEventListener("change", e => { custFilter = e.target.value; render(); });
      container.querySelector("#salesStatus").addEventListener("change", e => { statusFilter = e.target.value; render(); });

      // PO Edit / Save / Close-Reopen / Rollover
      container.querySelectorAll(".btn-edit-po").forEach(btn => {
        btn.addEventListener("click", () => { editPoNo = editPoNo === btn.dataset.po ? null : btn.dataset.po; render(); });
      });
      container.querySelectorAll(".btn-save-po").forEach(btn => {
        btn.addEventListener("click", () => {
          const poNo = btn.dataset.po;
          const po = state.salesPO.find(x => String(x.po_no) === String(poNo));
          if (!po) return;
          const rem = Number(container.querySelector(`.po-rem-inp[data-po="${poNo}"]`).value);
          po.remaining_kg = rem;
          S.logAudit("EDIT_PO_REM", "T_Sales_PO", poNo, `แก้ไขจำนวนคงเหลือเป็น ${S.fmtNum(rem)} กก.`);
          S.saveState();
          editPoNo = null;
          window.CORNOPS_APP.toast(`บันทึกจำนวนคงเหลือ PO ${poNo} เรียบร้อย`, "success");
          render();
        });
      });
      container.querySelectorAll(".btn-toggle-po").forEach(btn => {
        btn.addEventListener("click", () => {
          const poNo = btn.dataset.po;
          const po = state.salesPO.find(x => String(x.po_no) === String(poNo));
          if (!po) return;
          const reopening = po.status === "CLOSED";
          po.status = reopening ? "PARTIAL" : "CLOSED";
          S.logAudit(reopening ? "REOPEN_PO" : "CLOSE_PO", "T_Sales_PO", poNo, reopening ? "เปิดใช้สัญญาอีกครั้ง" : "ปิดสัญญา");
          S.saveState();
          window.CORNOPS_APP.toast(reopening ? `เปิดใช้สัญญา PO ${poNo} อีกครั้งแล้ว` : `ปิดสัญญา PO ${poNo} เรียบร้อย`, "success");
          render();
        });
      });
      container.querySelectorAll(".btn-open-rollover").forEach(btn => {
        btn.addEventListener("click", () => { rolloverPoNo = btn.dataset.po; render(); });
      });
      const closeRoll = container.querySelector("#btnCloseRollover");
      if (closeRoll) closeRoll.addEventListener("click", () => { rolloverPoNo = null; render(); });
      const rollMode = container.querySelector("#rollMode");
      if (rollMode) {
        const po = state.salesPO.find(x => String(x.po_no) === String(rolloverPoNo));
        const excessKg = po ? Math.abs(Number(po.remaining_kg || 0)) : 0;
        rollMode.addEventListener("change", () => {
          container.querySelector("#rollOutBox").style.display = rollMode.value === "OUT_OF_CONTRACT" ? "block" : "none";
          container.querySelector("#rollNextBox").style.display = rollMode.value === "NEXT_PO" ? "block" : "none";
        });
        const rollPrice = container.querySelector("#rollPrice");
        if (rollPrice) rollPrice.addEventListener("input", () => {
          container.querySelector("#rollAmt").textContent = S.fmtMoney(excessKg * Number(rollPrice.value || 0), true);
        });
        container.querySelector("#btnConfirmRollover").addEventListener("click", () => {
          if (!po) return;
          if (rollMode.value === "OUT_OF_CONTRACT") {
            const p = Number(container.querySelector("#rollPrice").value || 0);
            S.logAudit("PO_OVER_OUT", "T_Sales_PO", po.po_no, `คิดส่วนเกินนอกสัญญา ${S.fmtNum(excessKg)} กก. @ ${p.toFixed(2)} = ${S.fmtMoney(excessKg * p, true)} บาท`);
            po.remaining_kg = 0;
            po.status = "CLOSED";
            window.CORNOPS_APP.toast(`บันทึกส่วนเกินนอกสัญญา PO ${po.po_no} เรียบร้อย`, "success");
          } else {
            const targetNo = container.querySelector("#rollTargetPo").value;
            const target = state.salesPO.find(x => String(x.po_no) === String(targetNo));
            if (!target) return window.CORNOPS_APP.toast("ไม่พบสัญญาปลายทาง", "error");
            target.remaining_kg = Number(target.remaining_kg || 0) - excessKg;
            po.remaining_kg = 0;
            po.status = "CLOSED";
            S.logAudit("PO_ROLLOVER", "T_Sales_PO", po.po_no, `ยกส่วนเกิน ${S.fmtNum(excessKg)} กก. ไปหัก PO ${target.po_no}`);
            window.CORNOPS_APP.toast(`หักส่วนเกิน ${S.fmtNum(excessKg)} กก. จาก PO ${target.po_no} เรียบร้อย`, "success");
          }
          S.saveState();
          rolloverPoNo = null;
          render();
        });
      }

      container.querySelectorAll(".btn-edit-deliv").forEach(btn => {
        btn.addEventListener("click", () => { editDelivId = btn.dataset.id; render(); });
      });

      container.querySelectorAll(".btn-save-deliv").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          const d = state.deliveries.find(x => x.ship_id === id);
          if (!d) return;
          const nextStatus = container.querySelector(`.dl-status[data-id="${id}"]`).value;
          const nextPaid = container.querySelector(`.dl-paid[data-id="${id}"]`).value;
          const prevStatus = d.delivery_status;

          d.delivery_status = nextStatus;
          d.paid_status = nextPaid;
          if (nextStatus === "DELIVERED" && prevStatus !== "DELIVERED") {
            if (!d.dest_weight_kg) d.dest_weight_kg = d.origin_weight_kg;
            d.bill_date = d.bill_date || S.todayISO();
            const pile = state.fgWarehouse.find(p => p.pile_id === d.pile_id);
            if (pile) {
              pile.physical_remaining_kg = Math.max(0, pile.physical_remaining_kg - d.origin_weight_kg);
              pile.in_transit_kg = Math.max(0, pile.in_transit_kg - d.origin_weight_kg);
            }
            const po = state.salesPO.find(p => p.po_no === d.po_no);
            if (po) {
              po.remaining_kg = Math.max(0, po.remaining_kg - d.origin_weight_kg);
              po.status = po.remaining_kg === 0 ? "CLOSED" : "PARTIAL";
            }
          }

          S.logAudit("UPDATE_DELIVERY", "T_Deliveries", id, `ปรับสถานะส่ง: ${nextStatus}, การชำระเงิน: ${nextPaid}`);
          S.saveState();
          editDelivId = null;
          window.CORNOPS_APP.toast(`บันทึกสถานะ ${id} เรียบร้อย`, "success");
          render();
        });
      });

      container.querySelectorAll(".btn-view-deliv").forEach(btn => {
        btn.addEventListener("click", () => { detailDelivId = btn.dataset.id; render(); });
      });
      const closeDetail = container.querySelector("#btnCloseDelivDetail");
      if (closeDetail) closeDetail.addEventListener("click", () => { detailDelivId = null; render(); });
    }

    if (activeTab === "open_po") {
      container.querySelector("#newPoForm").addEventListener("submit", e => {
        e.preventDefault();
        const poNo = container.querySelector("#poNo").value.trim();
        const custId = container.querySelector("#poCust").value;
        const delivType = container.querySelector("#poDelivType").value;
        const cust = C.customers.find(c => c.customer_id === custId);
        const qty = Number(container.querySelector("#poQty").value);
        const price = Number(container.querySelector("#poPrice").value);
        const endDate = container.querySelector("#poEnd").value;

        state.salesPO.unshift({
          po_no: poNo,
          customer_id: custId,
          producer_id: "PROD-02",
          order_date: S.todayISO(),
          contract_end_date: endDate,
          delivery_type: delivType,
          total_qty_kg: qty,
          sell_price_kg: price,
          credit_term_days: cust ? cust.credit_term_days : 30,
          remaining_kg: qty,
          peak_ref: "PEAK-NEW",
          status: "OPEN",
          is_deleted: false
        });
        S.logAudit("CREATE_PO", "T_Sales_PO", poNo, `เปิด PO ใหม่ (${delivType}) ${custId} ${S.fmtNum(qty)} กก.`);
        S.saveState();
        window.CORNOPS_APP.toast(`เปิด PO ${poNo} เรียบร้อย`, "success");
        activeTab = "summary";
        render();
      });
    }

    if (activeTab === "dispatch_req") {
      container.querySelector("#reqDispatchForm").addEventListener("submit", e => {
        e.preventDefault();
        const poNo = container.querySelector("#reqPo").value;
        const po = state.salesPO.find(p => p.po_no === poNo);
        const reqDate = container.querySelector("#reqDate").value;
        const qty = Number(container.querySelector("#reqQty").value);
        const mix = container.querySelector("#reqMix").value;
        const notes = container.querySelector("#reqNotes").value.trim();
        const shipId = "SHP-" + reqDate.replace(/-/g, "") + "-" + String(state.deliveries.length + 1).padStart(3, "0");

        state.deliveries.unshift({
          ship_id: shipId,
          ship_date: reqDate,
          po_no: poNo,
          customer_id: po ? po.customer_id : "",
          winweigh_ticket_no: "",
          mix_formula_id: mix,
          pile_id: "",
          truck_plate: "",
          origin_weight_kg: qty,
          dest_weight_kg: 0,
          coa_no: "COA-" + shipId.slice(4),
          delivery_status: "PENDING_TRUCK",
          bill_date: "",
          due_date: "",
          paid_status: "UNPAID",
          notes,
          transaction_key: "REQ-" + Date.now(),
          is_deleted: false
        });
        S.logAudit("REQUEST_DISPATCH", "T_Deliveries", shipId, `ทีมขายแจ้งคิวส่ง PO ${poNo} จำนวน ${S.fmtNum(qty)} กก.`);
        S.saveState();
        window.CORNOPS_APP.toast(`ส่งคิว ${shipId} ให้ทีมจัดรถเรียบร้อย`, "success");
        render();
      });
    }
  }

  render();
};
