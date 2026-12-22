// View: FG Warehouse (จัดการคลัง / Stockcard / จัดส่งสินค้า) — V02
window.CORNOPS_VIEWS = window.CORNOPS_VIEWS || {};

window.CORNOPS_VIEWS.warehouse = function (container) {
  const S = window.CORNOPS_STATE;
  const state = S.getState();

  let activeTab = "manage"; // manage | stockcard | dispatch
  let pileStatusFilter = "ALL";
  let editingInProdId = null;
  let editingOutShipId = null;
  let scStart = "2026-07-01";
  let scEnd = "2026-12-31";
  let scGrade = "ALL";
  let trackStart = "2026-01-01";
  let trackEnd = "2026-12-31";
  let trackCustomer = "ALL";

  function renderManageTab(piles) {
    const doneBatches = state.productionWip.filter(w => !w.is_deleted && w.status === "DONE");
    const outDeliveries = state.deliveries.filter(d => !d.is_deleted && d.delivery_status !== "PENDING_TRUCK");

    // รวม bay_code จากข้อมูล gsheets (T_FG_WH) + เบย์มาตรฐาน BAY-01..BAY-06
    const baySet = new Set(["BAY-01", "BAY-02", "BAY-03", "BAY-04", "BAY-05", "BAY-06"]);
    piles.forEach(p => { if (p.bay_no) baySet.add(String(p.bay_no)); });
    const bayRows = Array.from(baySet).sort().map(bayCode => {
      const pile = piles.find(p => String(p.bay_no) === bayCode && p.status !== "CLOSED");
      return { bayCode, pile };
    }).filter(b => {
      if (pileStatusFilter === "ALL") return true;
      if (pileStatusFilter === "EMPTY") return !b.pile;
      return b.pile && b.pile.status === pileStatusFilter;
    });

    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">ผังคลังสินค้าแยกตามโกดัง (Warehouse Map — อ้างอิง bay_code จากฐานข้อมูล)</div>
          <div style="display:flex;gap:8px;align-items:center">
            <label style="font-size:12px;font-weight:600">สถานะกอง:</label>
            <select id="pileStatusFilter" class="select btn-sm">
              <option value="ALL" ${pileStatusFilter === "ALL" ? "selected" : ""}>ทั้งหมด</option>
              <option value="READY_FOR_SALE" ${pileStatusFilter === "READY_FOR_SALE" ? "selected" : ""}>พร้อมขาย (READY_FOR_SALE)</option>
              <option value="FUMIGATING" ${pileStatusFilter === "FUMIGATING" ? "selected" : ""}>กำลังรมยา (FUMIGATING)</option>
              <option value="EMPTY" ${pileStatusFilter === "EMPTY" ? "selected" : ""}>ว่าง (Empty)</option>
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>โกดัง (bay_code)</th>
                <th>รหัสกอง</th>
                <th>เกรด</th>
                <th class="num">ความจุ (กก.)</th>
                <th class="num">คงเหลือจริง (กก.)</th>
                <th class="num">พร้อมขาย (กก.)</th>
                <th>สถานะ</th>
                <th>จัดการกอง</th>
              </tr>
            </thead>
            <tbody>
              ${bayRows.map(b => {
                const p = b.pile;
                if (!p) {
                  return `<tr><td><strong>${b.bayCode}</strong></td><td colspan="6" style="color:var(--text-muted)">ว่าง (Empty — พร้อมรับกองใหม่)</td><td>-</td></tr>`;
                }
                const avail = S.calcAvailableKg(p);
                return `
                  <tr>
                    <td><strong>${b.bayCode}</strong></td>
                    <td><strong>${p.pile_id}</strong></td>
                    <td><span class="badge badge-blue">${p.internal_grade}</span></td>
                    <td class="num">${S.fmtNum(p.storage_cap_kg)}</td>
                    <td class="num">${S.fmtNum(p.physical_remaining_kg)}</td>
                    <td class="num"><strong>${S.fmtNum(avail)}</strong></td>
                    <td><span class="badge ${p.status === "READY_FOR_SALE" ? "badge-green" : "badge-orange"}">${p.status}</span></td>
                    <td style="display:flex;gap:6px;flex-wrap:wrap">
                      ${p.status === "FUMIGATING"
                        ? `<button class="btn btn-primary btn-sm btn-open-fum" data-id="${p.pile_id}">เปิดกอง</button>`
                        : `<button class="btn btn-gold btn-sm btn-start-fum" data-id="${p.pile_id}">ส่งรมยา</button>`}
                      <button class="btn btn-outline btn-sm btn-close-pile" data-id="${p.pile_id}">ปิดกอง</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <!-- แยกพื้นที่ทำข้อมูลเป็น 2 ส่วนในรูปแบบตาราง: รับเข้า (Input FG) กับ จ่ายออก (FG Output) -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">ส่วนที่ 1: รับเข้าคลัง (Input FG — ดึงข้อมูลจากบันทึกผลิต/อบ)</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>เบย์</th><th>รหัสกอง</th><th>Batch ผลิต</th><th class="num">น้ำหนักรับเข้า (กก.)</th><th>เกรด</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${doneBatches.map(b => {
                const isEdit = editingInProdId === b.prod_id;
                const linkedPile = piles.find(p => (p.prod_ids || "").includes(b.prod_id));
                const bayVal = linkedPile ? linkedPile.bay_no : "1";
                const pileVal = linkedPile ? linkedPile.pile_id : "P26-04";
                const gradeVal = linkedPile ? linkedPile.internal_grade : "GRADE_1";
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : ""}">
                    <td>
                      ${isEdit ? `<select class="select btn-sm in-bay" data-id="${b.prod_id}">${[1,2,3,4,5,6].map(n => `<option value="${n}" ${String(bayVal)===String(n)?"selected":""}>Bay ${n}</option>`).join("")}</select>` : `Bay ${bayVal}`}
                    </td>
                    <td>
                      ${isEdit ? `<input type="text" class="input btn-sm in-pile" data-id="${b.prod_id}" value="${pileVal}" style="width:95px">` : `<strong>${pileVal}</strong>`}
                    </td>
                    <td><strong>${b.prod_id}</strong></td>
                    <td class="num">
                      ${isEdit ? `<input type="number" class="input btn-sm in-wt" data-id="${b.prod_id}" value="${b.output_kg}" style="width:100px">` : S.fmtNum(b.output_kg)}
                    </td>
                    <td>
                      ${isEdit ? `<select class="select btn-sm in-grade" data-id="${b.prod_id}">${(state.grades||[]).map(g => `<option value="${g.grade_code}" ${gradeVal===g.grade_code?"selected":""}>${g.grade_code}</option>`).join("")}</select>` : `<span class="badge badge-blue">${gradeVal}</span>`}
                    </td>
                    <td style="display:flex;gap:6px">
                      ${isEdit
                        ? `<button class="btn btn-primary btn-sm btn-save-in" data-id="${b.prod_id}">บันทึก</button><button class="btn btn-outline btn-sm btn-cancel-in">ยกเลิก</button>`
                        : `<button class="btn btn-outline btn-sm btn-edit-in" data-id="${b.prod_id}">แก้ไข</button><button class="btn btn-primary btn-sm btn-save-in-direct" data-id="${b.prod_id}" data-bay="${bayVal}" data-pile="${pileVal}" data-wt="${b.output_kg}" data-grade="${gradeVal}">บันทึก</button>`}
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
          <div>
            <div class="card-title">ส่วนที่ 2: จ่ายออกคลัง (FG Output — ดึงข้อมูลจากขายและจัดส่ง)</div>
            <div style="font-size:12px;color:var(--text-muted)">สถานะ <strong>IN_TRANSIT</strong> = มีน้ำหนักเบิกกับน้ำหนักชั่ง | <strong>DELIVERED</strong> = มีน้ำหนักขายแล้ว</div>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>วันที่ออก</th><th>เลขที่ PO</th><th>ลูกค้า</th><th class="num">น้ำหนักเบิก (กก.)</th><th class="num">น้ำหนักชั่ง (กก.)</th><th class="num">น้ำหนักขาย (กก.)</th><th>เกรด</th><th>สถานะ</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${outDeliveries.slice(0, 30).map(d => {
                const isEdit = editingOutShipId === d.ship_id;
                const pile = piles.find(p => p.pile_id === d.pile_id);
                const gradeTxt = pile ? pile.internal_grade : "GRADE_1";
                const weighKg = d.weigh_weight_kg || d.origin_weight_kg;
                const saleKg = d.dest_weight_kg || 0;
                const effStatus = saleKg > 0 ? "DELIVERED" : "IN_TRANSIT";
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : ""}">
                    <td>${S.fmtDateTH(d.ship_date)}</td>
                    <td><strong>${d.po_no}</strong></td>
                    <td>${d.customer_id || "-"}</td>
                    <td class="num">${S.fmtNum(d.origin_weight_kg)}</td>
                    <td class="num">${S.fmtNum(weighKg)}</td>
                    <td class="num">
                      ${isEdit ? `<input type="number" class="input btn-sm out-dest" data-id="${d.ship_id}" value="${saleKg || weighKg}" style="width:105px">` : (saleKg > 0 ? `<strong>${S.fmtNum(saleKg)}</strong>` : "-")}
                    </td>
                    <td><span class="badge badge-blue">${gradeTxt}</span></td>
                    <td><span class="badge ${effStatus === "DELIVERED" ? "badge-green" : "badge-orange"}">${effStatus}</span></td>
                    <td style="display:flex;gap:6px">
                      ${isEdit
                        ? `<button class="btn btn-primary btn-sm btn-save-out" data-id="${d.ship_id}">บันทึก</button><button class="btn btn-outline btn-sm btn-cancel-out">ยกเลิก</button>`
                        : `<button class="btn btn-outline btn-sm btn-edit-out" data-id="${d.ship_id}">แก้ไข</button>`}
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

  function renderStockcardTab(piles) {
    const grades = state.grades || [];
    const activePOs = state.salesPO.filter(po => !po.is_deleted && po.status !== "CLOSED");
    const totalCommitted = activePOs.reduce((s, p) => s + (p.remaining_kg || 0), 0);

    const delivSpan = state.deliveries.filter(d => !d.is_deleted && d.delivery_status === "DELIVERED" && (!scStart || d.ship_date >= scStart) && (!scEnd || d.ship_date <= scEnd));
    const daysSpan = Math.max(1, Math.ceil((new Date(scEnd) - new Date(scStart)) / 86400000) + 1);
    const totalDelivKg = delivSpan.reduce((s, d) => s + (d.origin_weight_kg || 0), 0);
    const avgDailyOut = totalDelivKg / daysSpan;

    const totalAvail = piles.filter(p => p.status !== "CLOSED").reduce((s, p) => s + S.calcAvailableKg(p), 0);
    const liveAvgFgCost = S.calcWeightedRMCost(state.receiving.filter(r => !r.is_deleted)).totalFgCostPerKg || 10.5;
    const totalValue = piles.filter(p => p.status !== "CLOSED").reduce((s, p) => s + S.calcAvailableKg(p) * (liveAvgFgCost || p.lot_cost_per_kg || 10.5), 0);
    const overallDos = avgDailyOut > 0 ? (totalAvail / avgDailyOut).toFixed(1) : "999";

    const gradeRows = grades
      .filter(g => scGrade === "ALL" || g.grade_code === scGrade)
      .map(g => {
        const gPiles = piles.filter(p => p.status !== "CLOSED" && p.internal_grade === g.grade_code);
        const totalQty = gPiles.reduce((s, p) => s + (p.physical_remaining_kg || 0), 0);
        const availQty = gPiles.reduce((s, p) => s + S.calcAvailableKg(p), 0);
        const committedGrade = g.grade_code === "GRADE_1" ? totalCommitted : 0;
        const dos = avgDailyOut > 0 ? (availQty / avgDailyOut).toFixed(1) : "999";
        return { ...g, totalQty, committedGrade, availQty, dos };
      });

    return `
      <div class="filter-bar">
        <label>ช่วงเวลา:</label>
        <input type="date" id="scStart" class="input" value="${scStart}">
        <label>ถึง:</label>
        <input type="date" id="scEnd" class="input" value="${scEnd}">
        <label>สินค้า/เกรด:</label>
        <select id="scGrade" class="select">
          <option value="ALL">ทุกเกรด</option>
          ${grades.map(g => `<option value="${g.grade_code}" ${scGrade === g.grade_code ? "selected" : ""}>${g.grade_code}</option>`).join("")}
        </select>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">จำนวนพร้อมขาย</div><div class="kpi-value">${S.fmtNum(totalAvail)} <span style="font-size:12px">กก.</span></div></div>
        <div class="kpi-card blue"><div class="kpi-label">ยอดค้างส่ง (PO)</div><div class="kpi-value">${S.fmtNum(totalCommitted)} <span style="font-size:12px">กก.</span></div></div>
        <div class="kpi-card orange"><div class="kpi-label">ปริมาณส่งออก (เฉลี่ย/วัน)</div><div class="kpi-value">${S.fmtNum(Math.round(avgDailyOut))} <span style="font-size:12px">กก./วัน</span></div></div>
        <div class="kpi-card gold"><div class="kpi-label">สถานะวันการเก็บ</div><div class="kpi-value">${overallDos} <span style="font-size:12px">วัน</span></div></div>
        <div class="kpi-card navy"><div class="kpi-label">มูลค่าคงคลัง</div><div class="kpi-value">${S.fmtNum(Math.round(totalValue))} <span style="font-size:12px">บาท</span></div></div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">ตารางสถานะการจัดเก็บแยกตามรายการสินค้า (Stockcard)</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>สินค้า</th><th>รายละเอียด</th><th class="num">ปริมาณรวม (กก.)</th><th class="num">ปริมาณค้างส่ง (กก.)</th><th class="num">ปริมาณพร้อมขาย (กก.)</th><th class="num">วันการเก็บ (วัน)</th></tr></thead>
            <tbody>
              ${gradeRows.map(g => `
                <tr>
                  <td><strong>${g.grade_code}</strong></td>
                  <td>${g.grade_name_th}</td>
                  <td class="num">${S.fmtNum(g.totalQty)}</td>
                  <td class="num">${S.fmtNum(g.committedGrade)}</td>
                  <td class="num"><strong>${S.fmtNum(g.availQty)}</strong></td>
                  <td class="num"><span class="badge badge-blue">${g.dos} วัน</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderDispatchTab(piles) {
    const pendingTruck = state.deliveries.filter(d => !d.is_deleted && d.delivery_status === "PENDING_TRUCK");
    const readyPiles = piles.filter(p => p.status === "READY_FOR_SALE");
    const tracked = state.deliveries.filter(d =>
      !d.is_deleted &&
      d.delivery_status !== "PENDING_TRUCK" &&
      (!trackStart || d.ship_date >= trackStart) &&
      (!trackEnd || d.ship_date <= trackEnd) &&
      (trackCustomer === "ALL" || d.customer_id === trackCustomer)
    );

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">ส่วนทำงาน: คิวรอจัดรถจากทีมขาย (Pending Truck Queue — ${pendingTruck.length} คิว)</div>
            <div style="font-size:12px;color:var(--text-muted)">จับคู่รายการจากทีมขายกับทะเบียนรถและกองสินค้า เพื่อเตรียมตัดออกจากคลัง</div>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>รหัสคิว</th><th>วันที่นัดส่ง</th><th>PO No.</th><th>ลูกค้า</th><th class="num">จำนวนสั่ง (กก.)</th><th>เลือกกอง</th><th>ทะเบียนรถ</th><th class="num">ชั่งออก (กก.)</th><th>ดำเนินการ</th></tr></thead>
            <tbody>
              ${pendingTruck.length ? pendingTruck.map(d => `
                <tr>
                  <td><strong>${d.ship_id}</strong></td><td>${d.ship_date}</td><td>${d.po_no}</td><td>${d.customer_id || "-"}</td>
                  <td class="num">${S.fmtNum(d.origin_weight_kg)}</td>
                  <td><select class="select btn-sm req-pile" data-id="${d.ship_id}">${readyPiles.map(p => `<option value="${p.pile_id}">${p.pile_id}</option>`).join("")}</select></td>
                  <td><input type="text" class="input btn-sm req-plate" data-id="${d.ship_id}" placeholder="ทะเบียนรถ" style="width:105px"></td>
                  <td><input type="number" class="input btn-sm req-weight" data-id="${d.ship_id}" value="${d.origin_weight_kg}" style="width:95px"></td>
                  <td><button class="btn btn-navy btn-sm btn-dispatch-req" data-id="${d.ship_id}">ปล่อยรถ (IN_TRANSIT)</button></td>
                </tr>
              `).join("") : `<tr><td colspan="9" style="text-align:center;color:var(--text-muted)">ไม่มีคิวรอจัดรถ</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">ส่วนติดตาม: ประวัติและสถานะรถขนส่ง (${tracked.length} เที่ยว)</div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <input type="date" id="trackStart" class="input" value="${trackStart}">
            <input type="date" id="trackEnd" class="input" value="${trackEnd}">
            <select id="trackCust" class="select">
              <option value="ALL">ลูกค้าทั้งหมด</option>
              ${(state.customers || []).map(c => `<option value="${c.customer_id}" ${trackCustomer === c.customer_id ? "selected" : ""}>${c.customer_name}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>รหัสส่งมอบ</th><th>วันที่ส่ง</th><th>PO No.</th><th>ลูกค้า</th><th>กอง</th><th>ทะเบียนรถ</th><th class="num">ต้นทาง (กก.)</th><th class="num">ปลายทาง (กก.)</th><th>สถานะ</th></tr></thead>
            <tbody>
              ${tracked.map(d => `
                <tr>
                  <td><strong>${d.ship_id}</strong></td><td>${d.ship_date}</td><td>${d.po_no}</td><td>${d.customer_id || "-"}</td>
                  <td>${d.pile_id || "-"}</td><td>${d.truck_plate || "-"}</td>
                  <td class="num">${S.fmtNum(d.origin_weight_kg)}</td><td class="num">${d.dest_weight_kg ? S.fmtNum(d.dest_weight_kg) : "-"}</td>
                  <td><span class="badge ${d.delivery_status === "DELIVERED" ? "badge-green" : "badge-orange"}">${d.delivery_status}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function render() {
    const piles = state.fgWarehouse.filter(p => !p.is_deleted);
    const pendingTruckCount = state.deliveries.filter(d => !d.is_deleted && d.delivery_status === "PENDING_TRUCK").length;

    container.innerHTML = `
      <div class="subtabs">
        <button class="subtab-btn ${activeTab === "manage" ? "active" : ""}" data-tab="manage">1. จัดการคลัง</button>
        <button class="subtab-btn ${activeTab === "stockcard" ? "active" : ""}" data-tab="stockcard">2. Stockcard</button>
        <button class="subtab-btn ${activeTab === "dispatch" ? "active" : ""}" data-tab="dispatch">3. จัดส่งสินค้า ${pendingTruckCount ? `<span class="badge badge-orange">${pendingTruckCount}</span>` : ""}</button>
      </div>
      <div>
        ${activeTab === "manage" ? renderManageTab(piles) : activeTab === "stockcard" ? renderStockcardTab(piles) : renderDispatchTab(piles)}
      </div>
    `;

    container.querySelectorAll(".subtab-btn").forEach(b => {
      b.addEventListener("click", () => { activeTab = b.dataset.tab; render(); });
    });

    if (activeTab === "manage") {
      container.querySelectorAll(".btn-edit-in").forEach(b => b.addEventListener("click", () => { editingInProdId = b.dataset.id; render(); }));
      const cancelIn = container.querySelector(".btn-cancel-in");
      if (cancelIn) cancelIn.addEventListener("click", () => { editingInProdId = null; render(); });

      function commitInputFG(prodId, bay, pileId, wt, grade) {
        const existing = state.fgWarehouse.find(p => p.pile_id === pileId && !p.is_deleted);
        if (existing) {
          existing.bay_no = bay;
          existing.physical_remaining_kg += wt;
          existing.internal_grade = grade;
          existing.status = "READY_FOR_SALE";
        } else {
          const calcCost = S.calcWeightedRMCost(state.receiving.filter(r => !r.is_deleted)).totalFgCostPerKg || 10.50;
          state.fgWarehouse.unshift({ pile_id: pileId, bay_no: bay, prod_ids: prodId, storage_cap_kg: 200000, physical_remaining_kg: wt, in_transit_kg: 0, internal_grade: grade, lot_cost_per_kg: Number(calcCost.toFixed(2)), status: "READY_FOR_SALE", created_at: S.todayISO(), is_deleted: false });
        }
        S.logAudit("WH_INPUT_FG", "T_FG_WH", pileId, `รับเข้ากอง ${pileId} (Bay ${bay}) จาก ${prodId} จำนวน ${S.fmtNum(wt)} กก.`);
        S.saveState();
        window.CORNOPS_APP.toast(`บันทึก Input FG เข้ากอง ${pileId} เรียบร้อย`, "success");
        editingInProdId = null;
        render();
      }

      container.querySelectorAll(".btn-save-in").forEach(b => b.addEventListener("click", () => {
        const id = b.dataset.id;
        commitInputFG(
          id,
          container.querySelector(`.in-bay[data-id="${id}"]`).value,
          container.querySelector(`.in-pile[data-id="${id}"]`).value.trim(),
          Number(container.querySelector(`.in-wt[data-id="${id}"]`).value),
          container.querySelector(`.in-grade[data-id="${id}"]`).value
        );
      }));

      container.querySelectorAll(".btn-save-in-direct").forEach(b => b.addEventListener("click", () => {
        commitInputFG(b.dataset.id, b.dataset.bay, b.dataset.pile, Number(b.dataset.wt), b.dataset.grade);
      }));

      container.querySelectorAll(".btn-edit-out").forEach(b => b.addEventListener("click", () => { editingOutShipId = b.dataset.id; render(); }));
      const cancelOut = container.querySelector(".btn-cancel-out");
      if (cancelOut) cancelOut.addEventListener("click", () => { editingOutShipId = null; render(); });

      container.querySelectorAll(".btn-save-out").forEach(b => b.addEventListener("click", () => {
        const id = b.dataset.id;
        const d = state.deliveries.find(x => x.ship_id === id);
        const destKg = Number(container.querySelector(`.out-dest[data-id="${id}"]`).value);
        if (!d || isNaN(destKg) || destKg <= 0) return window.CORNOPS_APP.toast("กรุณาระบุน้ำหนักปลายทาง (>0)", "error");
        d.dest_weight_kg = destKg;
        d.delivery_status = "DELIVERED";
        const pile = state.fgWarehouse.find(p => p.pile_id === d.pile_id);
        if (pile) {
          pile.physical_remaining_kg = Math.max(0, pile.physical_remaining_kg - d.origin_weight_kg);
          pile.in_transit_kg = Math.max(0, pile.in_transit_kg - d.origin_weight_kg);
        }
        S.logAudit("WH_OUTPUT_FG", "T_Deliveries", id, `ปิดรายการจ่ายออก ปลายทาง ${S.fmtNum(destKg)} กก.`);
        S.saveState();
        window.CORNOPS_APP.toast(`บันทึกรายการจ่ายออก ${id} เรียบร้อย`, "success");
        editingOutShipId = null;
        render();
      }));

      const psf = container.querySelector("#pileStatusFilter");
      if (psf) psf.addEventListener("change", e => { pileStatusFilter = e.target.value; render(); });

      container.querySelectorAll(".btn-start-fum").forEach(b => b.addEventListener("click", () => {
        const pileId = b.dataset.id;
        const p = state.fgWarehouse.find(x => x.pile_id === pileId);
        if (!p) return;
        const openDate = prompt(`ส่งกอง ${pileId} เข้าการรมยา\nระบุวันที่คาดว่าจะเปิดกอง (YYYY-MM-DD):`, S.todayISO());
        if (openDate === null) return;
        p.status = "FUMIGATING";
        state.fumigation.unshift({
          fum_id: "FUM-" + Date.now().toString().slice(-6),
          pile_id: pileId,
          start_date: S.todayISO(),
          open_date: openDate.trim() || S.todayISO(),
          chemical: "Phosphine",
          doc_ref: "FUM-DOC-" + Date.now().toString().slice(-4),
          status: "FUMIGATING",
          notes: "ส่งรมยาจากหน้าคลัง FG"
        });
        S.logAudit("START_FUMIGATION", "T_Fumigation", pileId, `ส่งกอง ${pileId} รมยา (เปิดกอง ${openDate})`);
        S.saveState();
        window.CORNOPS_APP.toast(`ส่งกอง ${pileId} เข้ารมยาแล้ว`, "success");
        render();
      }));

      container.querySelectorAll(".btn-open-fum").forEach(b => b.addEventListener("click", () => {
        const p = state.fgWarehouse.find(x => x.pile_id === b.dataset.id);
        if (p) {
          p.status = "READY_FOR_SALE";
          const fum = state.fumigation.find(f => f.pile_id === p.pile_id && f.status === "FUMIGATING");
          if (fum) { fum.status = "DONE"; fum.open_date = S.todayISO(); }
          S.logAudit("OPEN_FUMIGATION", "T_FG_WH", p.pile_id, "เปิดกองหลังรมยาเป็น READY_FOR_SALE");
          S.saveState();
          window.CORNOPS_APP.toast(`เปิดกอง ${p.pile_id} พร้อมขายแล้ว`, "success");
          render();
        }
      }));
      container.querySelectorAll(".btn-close-pile").forEach(b => b.addEventListener("click", () => {
        const p = state.fgWarehouse.find(x => x.pile_id === b.dataset.id);
        if (p && confirm(`ยืนยันปิดกอง ${p.pile_id}?`)) {
          p.physical_remaining_kg = 0; p.in_transit_kg = 0; p.status = "CLOSED"; S.saveState(); render();
        }
      }));
    }

    if (activeTab === "stockcard") {
      container.querySelector("#scStart").addEventListener("change", e => { scStart = e.target.value; render(); });
      container.querySelector("#scEnd").addEventListener("change", e => { scEnd = e.target.value; render(); });
      container.querySelector("#scGrade").addEventListener("change", e => { scGrade = e.target.value; render(); });
    }

    if (activeTab === "dispatch") {
      container.querySelectorAll(".btn-dispatch-req").forEach(btn => btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const d = state.deliveries.find(x => x.ship_id === id);
        const pileId = container.querySelector(`.req-pile[data-id="${id}"]`).value;
        const plate = container.querySelector(`.req-plate[data-id="${id}"]`).value.trim();
        const wt = Number(container.querySelector(`.req-weight[data-id="${id}"]`).value);
        if (!plate) return window.CORNOPS_APP.toast("กรุณาระบุทะเบียนรถ", "error");
        const pile = state.fgWarehouse.find(p => p.pile_id === pileId);
        if (!pile || S.calcAvailableKg(pile) < wt) return window.CORNOPS_APP.toast("สต็อกในกองไม่เพียงพอ", "error");
        pile.in_transit_kg = (pile.in_transit_kg || 0) + wt;
        d.pile_id = pileId; d.truck_plate = plate; d.origin_weight_kg = wt; d.delivery_status = "IN_TRANSIT";
        S.logAudit("DISPATCH_TRUCK", "T_Deliveries", id, `จัดรถ ${plate} ตักจาก ${pileId} ${S.fmtNum(wt)} กก.`);
        S.saveState();
        window.CORNOPS_APP.toast(`ปล่อยรถ ${id} เรียบร้อย`, "success");
        render();
      }));
      container.querySelector("#trackStart").addEventListener("change", e => { trackStart = e.target.value; render(); });
      container.querySelector("#trackEnd").addEventListener("change", e => { trackEnd = e.target.value; render(); });
      container.querySelector("#trackCust").addEventListener("change", e => { trackCustomer = e.target.value; render(); });
    }
  }

  render();
};
