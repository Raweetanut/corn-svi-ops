// View: Production & Drying WIP — 3 Sub-tabs (ROLE-03, ROLE-01) — V02
window.CORNOPS_VIEWS = window.CORNOPS_VIEWS || {};

window.CORNOPS_VIEWS.production = function (container) {
  const S = window.CORNOPS_STATE;
  const state = S.getState();

  let activeTab = "summary"; // summary | manage | record
  let editingRecvId = null;
  let editingProdId = null;
  let recStart = "2026-01-01";
  let recEnd = "2026-12-31";
  let recMethod = "ALL";

  function getDryMethods() {
    return (state.dryMethods || []).filter(m => m.is_active !== false);
  }

  function methodLabel(code) {
    const found = (state.dryMethods || []).find(m => m.code === code);
    return found ? found.name : (code || "เข้าเตาอบ (DRYER)");
  }

  function getLast6Months() {
    const now = new Date();
    const arr = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      arr.push({
        ym: d.toISOString().slice(0, 7),
        label: d.toLocaleDateString("th-TH", { month: "short", year: "2-digit" })
      });
    }
    return arr;
  }

  function renderSummaryTab(pendingLots, inProgWip, doneWip) {
    const pendingKg = pendingLots.reduce((s, r) => s + (r.net_weight_kg || 0), 0);
    const inProgKg = inProgWip.reduce((s, p) => s + (p.input_kg || 0), 0);
    const doneOutKg = doneWip.reduce((s, p) => s + (p.output_kg || 0), 0);

    const months = getLast6Months();
    const metrics = months.map(m => {
      const rMonth = state.receiving.filter(r => !r.is_deleted && r.recv_date.startsWith(m.ym));
      const recvKg = rMonth.reduce((s, r) => s + (r.net_weight_kg || 0), 0);
      const storedKg = state.fgWarehouse.filter(p => !p.is_deleted && (p.created_at || "").startsWith(m.ym)).reduce((s, p) => s + (p.physical_remaining_kg || 0), 0);

      const wMonth = state.productionWip.filter(w => !w.is_deleted && w.prod_date.startsWith(m.ym));
      const dryerIn = wMonth.filter(w => w.method === "DRYER" || w.method === "SHELL_AND_DRY").reduce((s, w) => s + (w.input_kg || 0), 0);
      const dryerOut = wMonth.filter(w => w.method === "DRYER" || w.method === "SHELL_AND_DRY").reduce((s, w) => s + (w.output_kg || 0), 0);
      const sunIn = wMonth.filter(w => w.method === "SUN_DRY").reduce((s, w) => s + (w.input_kg || 0), 0);
      const sunOut = wMonth.filter(w => w.method === "SUN_DRY").reduce((s, w) => s + (w.output_kg || 0), 0);
      const avgMoist = recvKg > 0 ? rMonth.reduce((s, r) => s + (r.moisture_pct || 0) * (r.net_weight_kg || 0), 0) / recvKg : 0;

      return { ...m, recvKg, storedKg, dryerIn, dryerOut, sunIn, sunOut, avgMoist };
    });

    const rowDefs = [
      { label: "น้ำหนักรับเข้า (รวม)", key: "recvKg", fmt: v => S.fmtNum(v) },
      { label: "น้ำหนักจัดเก็บ", key: "storedKg", fmt: v => S.fmtNum(v) },
      { label: "ปริมาณเข้าอบ (เตา)", key: "dryerIn", fmt: v => S.fmtNum(v) },
      { label: "ปริมาณหลังอบ", key: "dryerOut", fmt: v => S.fmtNum(v) },
      { label: "ปริมาณเข้าตากลาน", key: "sunIn", fmt: v => S.fmtNum(v) },
      { label: "ปริมาณหลังตาก", key: "sunOut", fmt: v => S.fmtNum(v) },
      { label: "ความชื้นเฉลี่ย (%)", key: "avgMoist", fmt: v => v.toFixed(1) + "%" }
    ];

    return `
      <div class="kpi-grid">
        <div class="kpi-card orange">
          <div class="kpi-label">คิวรอเข้าอบ (Pending Dry)</div>
          <div class="kpi-value">${pendingLots.length} <span style="font-size:13px">ล็อต</span></div>
          <div class="kpi-sub">จำนวนรอเข้าอบ: <strong>${S.fmtNum(pendingKg)} กก.</strong></div>
        </div>
        <div class="kpi-card blue">
          <div class="kpi-label">กำลังการอบ (In Progress)</div>
          <div class="kpi-value">${inProgWip.length} <span style="font-size:13px">Batch</span></div>
          <div class="kpi-sub">น้ำหนักกำลังอบ: <strong>${S.fmtNum(inProgKg)} กก.</strong></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">อบเสร็จแล้ว (Done)</div>
          <div class="kpi-value">${doneWip.length} <span style="font-size:13px">Batch</span></div>
          <div class="kpi-sub">จำนวนอบเสร็จแล้ว: <strong>${S.fmtNum(doneOutKg)} กก.</strong></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">ตารางเปรียบเทียบการผลิต/อบ ย้อนหลัง 6 เดือน (เดือนปัจจุบันอยู่ขวาสุด)</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รายการข้อมูล (กก. / %)</th>
                ${metrics.map(m => `<th class="num">${m.label}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${rowDefs.map(rd => `
                <tr>
                  <td><strong>${rd.label}</strong></td>
                  ${metrics.map(m => `<td class="num">${rd.fmt(m[rd.key])}</td>`).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderManageTab(pendingLots) {
    const methods = getDryMethods();
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">จัดการการผลิต/อบ — คิวข้าวโพดรอเข้าอบ (Pending Dry Queue)</div>
            <div style="font-size:12px;color:var(--text-muted)">กด "แก้ไข" เพื่อปรับเฉพาะ "ความชื้น (%)" และ "รูปแบบการอบ" (อ้างอิงจากฐานข้อมูล Master) — ข้อมูลอื่นดึงจากข้อมูลรับซื้อ</div>
          </div>
          <button class="btn btn-primary btn-sm" id="btnStartSelected">ส่งล็อตที่เลือกทั้งหมดเข้าเตาอบ</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width:45px">เลือก</th>
                <th>รหัสรับซื้อ</th>
                <th>วันที่รับ</th>
                <th>ประเภทข้าวโพด</th>
                <th class="num">น้ำหนัก (กก.)</th>
                <th class="num">ความชื้น (%)</th>
                <th>รูปแบบการอบ (Master)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${pendingLots.length ? pendingLots.map(r => {
                const isEdit = editingRecvId === r.recv_id;
                const dm = r.dry_method || (r.corn_type === "COB" ? "SHELL_AND_DRY" : "DRYER");
                if (isEdit) {
                  return `
                    <tr style="background:var(--gold-50)">
                      <td>-</td>
                      <td><strong>${r.recv_id}</strong></td>
                      <td>${S.fmtDateTH(r.recv_date)}</td>
                      <td><span class="badge ${S.isCob(r.corn_type) ? "badge-green" : "badge-gold"}">${S.cornTypeTH(r.corn_type)}</span></td>
                      <td class="num"><strong>${S.fmtNum(r.net_weight_kg)}</strong></td>
                      <td class="num"><input type="number" step="0.1" class="input btn-sm edit-moist" data-id="${r.recv_id}" value="${r.moisture_pct}" style="width:75px"></td>
                      <td>
                        <select class="select btn-sm edit-method" data-id="${r.recv_id}">
                          ${methods.map(m => `<option value="${m.code}" ${dm === m.code ? "selected" : ""}>${m.name}</option>`).join("")}
                        </select>
                      </td>
                      <td style="display:flex;gap:6px">
                        <button class="btn btn-primary btn-sm btn-save-recv" data-id="${r.recv_id}">บันทึก</button>
                        <button class="btn btn-outline btn-sm btn-cancel-recv">ยกเลิก</button>
                      </td>
                    </tr>
                  `;
                }
                return `
                  <tr>
                    <td><input type="checkbox" class="wip-check" value="${r.recv_id}" data-kg="${r.net_weight_kg}" data-type="${r.corn_type}" data-method="${dm}"></td>
                    <td><strong>${r.recv_id}</strong></td>
                    <td>${S.fmtDateTH(r.recv_date)}</td>
                    <td><span class="badge ${S.isCob(r.corn_type) ? "badge-green" : "badge-gold"}">${S.cornTypeTH(r.corn_type)}</span></td>
                    <td class="num"><strong>${S.fmtNum(r.net_weight_kg)}</strong></td>
                    <td class="num">${r.moisture_pct}%</td>
                    <td><span class="badge badge-blue">${methodLabel(dm)}</span></td>
                    <td style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm btn-edit-recv" data-id="${r.recv_id}">แก้ไข</button>
                      <button class="btn btn-navy btn-sm btn-send-wip" data-id="${r.recv_id}">ส่งข้อมูล</button>
                    </td>
                  </tr>
                `;
              }).join("") : `<tr><td colspan="8" style="text-align:center;color:var(--text-muted)">ไม่มีคิวรออบในขณะนี้</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderRecordTab() {
    const methods = getDryMethods();
    const list = state.productionWip.filter(p =>
      !p.is_deleted &&
      (!recStart || p.prod_date >= recStart) &&
      (!recEnd || p.prod_date <= recEnd) &&
      (recMethod === "ALL" || p.method === recMethod)
    );

    return `
      <div class="filter-bar">
        <label>ช่วงเวลา:</label>
        <input type="date" id="recStart" class="input" value="${recStart}">
        <label>ถึง:</label>
        <input type="date" id="recEnd" class="input" value="${recEnd}">
        <label>รูปแบบการอบ:</label>
        <select id="recMethod" class="select">
          <option value="ALL">ทุกรูปแบบ</option>
          ${methods.map(m => `<option value="${m.code}" ${recMethod === m.code ? "selected" : ""}>${m.name}</option>`).join("")}
        </select>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">บันทึกการผลิต / อบ (T_Production_WIP — ${list.length} รายการ)</div>
          <span class="badge badge-orange">การปิดรายการเป็น DONE ต้องระบุน้ำหนักออก</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัสผลิต</th>
                <th>วันที่เข้า</th>
                <th>Lot รับเข้า</th>
                <th>ประเภท</th>
                <th>รูปแบบการอบ</th>
                <th class="num">น้ำหนักเข้า (กก.)</th>
                <th class="num">น้ำหนักออก (กก.)</th>
                <th class="num">% Yield</th>
                <th>สถานะ</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(p => {
                const y = S.calcYieldPct(p);
                const isEdit = editingProdId === p.prod_id;
                if (isEdit) {
                  return `
                    <tr style="background:var(--gold-50)">
                      <td><strong>${p.prod_id}</strong></td>
                      <td>${p.prod_date}</td>
                      <td style="font-size:12px">${p.recv_ids}</td>
                      <td>${p.corn_type}</td>
                      <td>
                        <select class="select btn-sm edit-wip-method" data-id="${p.prod_id}">
                          ${methods.map(m => `<option value="${m.code}" ${p.method === m.code ? "selected" : ""}>${m.name}</option>`).join("")}
                        </select>
                      </td>
                      <td class="num">${S.fmtNum(p.input_kg)}</td>
                      <td class="num"><input type="number" class="input btn-sm edit-wip-out" data-id="${p.prod_id}" value="${p.output_kg ? p.output_kg : ""}" style="width:100px" placeholder="ระบุน้ำหนักออก"></td>
                      <td class="num">${p.output_kg ? y.toFixed(1) + "%" : "-"}</td>
                      <td>
                        <select class="select btn-sm edit-wip-status" data-id="${p.prod_id}">
                          <option value="IN_PROGRESS" ${p.status === "IN_PROGRESS" ? "selected" : ""}>IN_PROGRESS</option>
                          <option value="DONE" ${p.status === "DONE" ? "selected" : ""}>DONE (ปิดรายการ)</option>
                        </select>
                      </td>
                      <td style="display:flex;gap:6px">
                        <button class="btn btn-primary btn-sm btn-save-wip" data-id="${p.prod_id}">บันทึก</button>
                        <button class="btn btn-outline btn-sm btn-cancel-wip">ยกเลิก</button>
                      </td>
                    </tr>
                  `;
                }
                return `
                  <tr>
                    <td><strong>${p.prod_id}</strong></td>
                    <td>${p.prod_date}</td>
                    <td style="font-size:12px">${p.recv_ids}</td>
                    <td>${p.corn_type}</td>
                    <td>${methodLabel(p.method)}</td>
                    <td class="num">${S.fmtNum(p.input_kg)}</td>
                    <td class="num"><strong>${p.output_kg ? S.fmtNum(p.output_kg) : "-"}</strong></td>
                    <td class="num">${p.output_kg ? `<span class="badge ${y >= 80 ? "badge-green" : "badge-orange"}">${y.toFixed(1)}%</span>` : "-"}</td>
                    <td><span class="badge ${p.status === "DONE" ? "badge-green" : "badge-blue"}">${p.status}</span></td>
                    <td>
                      <button class="btn btn-outline btn-sm btn-edit-wip" data-id="${p.prod_id}">แก้ไข</button>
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

  function render() {
    const pendingLots = state.receiving.filter(r => !r.is_deleted && r.receiving_status === "PENDING_DRY");
    const activeWip = state.productionWip.filter(p => !p.is_deleted);
    const inProgWip = activeWip.filter(p => p.status === "IN_PROGRESS");
    const doneWip = activeWip.filter(p => p.status === "DONE");

    container.innerHTML = `
      <div class="subtabs">
        <button class="subtab-btn ${activeTab === "summary" ? "active" : ""}" data-tab="summary">1. สรุปการผลิต/อบ</button>
        <button class="subtab-btn ${activeTab === "manage" ? "active" : ""}" data-tab="manage">2. จัดการการผลิต/อบ ${pendingLots.length ? `<span class="badge badge-orange">${pendingLots.length}</span>` : ""}</button>
        <button class="subtab-btn ${activeTab === "record" ? "active" : ""}" data-tab="record">3. บันทึกการผลิต/อบ</button>
      </div>
      <div>
        ${activeTab === "summary" ? renderSummaryTab(pendingLots, inProgWip, doneWip) : activeTab === "manage" ? renderManageTab(pendingLots) : renderRecordTab()}
      </div>
    `;

    container.querySelectorAll(".subtab-btn").forEach(b => {
      b.addEventListener("click", () => { activeTab = b.dataset.tab; editingRecvId = null; editingProdId = null; render(); });
    });

    if (activeTab === "manage") {
      container.querySelectorAll(".btn-edit-recv").forEach(b => {
        b.addEventListener("click", () => { editingRecvId = b.dataset.id; render(); });
      });
      const cancelBtn = container.querySelector(".btn-cancel-recv");
      if (cancelBtn) cancelBtn.addEventListener("click", () => { editingRecvId = null; render(); });

      container.querySelectorAll(".btn-save-recv").forEach(b => {
        b.addEventListener("click", () => {
          const id = b.dataset.id;
          const r = state.receiving.find(x => x.recv_id === id);
          if (r) {
            r.moisture_pct = Number(container.querySelector(`.edit-moist[data-id="${id}"]`).value);
            r.dry_method = container.querySelector(`.edit-method[data-id="${id}"]`).value;
            S.saveState();
            window.CORNOPS_APP.toast(`บันทึกความชื้นและรูปแบบการอบ ${id} เรียบร้อย`, "success");
          }
          editingRecvId = null;
          render();
        });
      });

      function sendRowsToWip(recvObjects) {
        if (!recvObjects.length) return;
        const ids = recvObjects.map(r => r.recv_id);
        const totalKg = recvObjects.reduce((s, r) => s + r.net_weight_kg, 0);
        const cornType = recvObjects[0].corn_type || "KERNEL";
        const method = recvObjects[0].dry_method || "DRYER";
        const prodId = "PRD-" + S.todayISO().replace(/-/g, "") + "-" + String(state.productionWip.length + 1).padStart(3, "0");

        state.productionWip.unshift({
          prod_id: prodId,
          prod_date: S.todayISO(),
          recv_ids: ids.join(", "),
          corn_type: cornType,
          method,
          input_kg: totalKg,
          output_kg: null,
          status: "IN_PROGRESS",
          notes: "ส่งเข้าอบจากหน้าจัดการผลิต",
          is_deleted: false
        });
        recvObjects.forEach(r => { r.receiving_status = "IN_WIP"; });
        S.logAudit("START_WIP", "T_Production_WIP", prodId, `ส่งเข้าอบ ${ids.length} ล็อต รวม ${S.fmtNum(totalKg)} กก.`);
        S.saveState();
        window.CORNOPS_APP.toast(`ส่งข้อมูลเข้าบันทึกการผลิต ${prodId} เรียบร้อย`, "success");
        render();
      }

      container.querySelectorAll(".btn-send-wip").forEach(b => {
        b.addEventListener("click", () => {
          const r = state.receiving.find(x => x.recv_id === b.dataset.id);
          if (r) sendRowsToWip([r]);
        });
      });

      const startSel = container.querySelector("#btnStartSelected");
      if (startSel) {
        startSel.addEventListener("click", () => {
          const ids = Array.from(container.querySelectorAll(".wip-check:checked")).map(c => c.value);
          if (!ids.length) return window.CORNOPS_APP.toast("กรุณาเลือกล็อตที่ต้องการส่งเข้าอบ", "error");
          const objs = state.receiving.filter(r => ids.includes(r.recv_id));
          sendRowsToWip(objs);
        });
      }
    }

    if (activeTab === "record") {
      container.querySelector("#recStart").addEventListener("change", e => { recStart = e.target.value; render(); });
      container.querySelector("#recEnd").addEventListener("change", e => { recEnd = e.target.value; render(); });
      container.querySelector("#recMethod").addEventListener("change", e => { recMethod = e.target.value; render(); });

      container.querySelectorAll(".btn-edit-wip").forEach(b => {
        b.addEventListener("click", () => { editingProdId = b.dataset.id; render(); });
      });
      const cancelWip = container.querySelector(".btn-cancel-wip");
      if (cancelWip) cancelWip.addEventListener("click", () => { editingProdId = null; render(); });

      container.querySelectorAll(".btn-save-wip").forEach(b => {
        b.addEventListener("click", () => {
          const id = b.dataset.id;
          const p = state.productionWip.find(x => x.prod_id === id);
          if (!p) return;
          const outKg = Number(container.querySelector(`.edit-wip-out[data-id="${id}"]`).value);
          const nextStatus = container.querySelector(`.edit-wip-status[data-id="${id}"]`).value;
          const nextMethod = container.querySelector(`.edit-wip-method[data-id="${id}"]`).value;

          if (nextStatus === "DONE" && (isNaN(outKg) || outKg <= 0)) {
            return window.CORNOPS_APP.toast("ต้องระบุน้ำหนักออก (> 0) จึงจะปิดรายการเป็น DONE ได้", "error");
          }

          p.method = nextMethod;
          p.output_kg = outKg;
          p.status = nextStatus;
          if (nextStatus === "DONE") {
            const recvList = p.recv_ids.split(",").map(s => s.trim());
            state.receiving.forEach(r => { if (recvList.includes(r.recv_id)) r.receiving_status = "PROCESSED"; });
          }
          S.logAudit("UPDATE_WIP", "T_Production_WIP", id, `อัปเดต ${id}: น้ำหนักออก ${S.fmtNum(outKg)} กก., สถานะ ${nextStatus}`);
          S.saveState();
          window.CORNOPS_APP.toast(`บันทึก ${id} เรียบร้อย`, "success");
          editingProdId = null;
          render();
        });
      });
    }
  }

  render();
};
