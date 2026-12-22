// View: Receiving & WinWeigh Smart Drag & Drop + Suppliers Sub-tab (ROLE-02, ROLE-01) — V04
window.CORNOPS_VIEWS = window.CORNOPS_VIEWS || {};

window.CORNOPS_VIEWS.receiving = function (container) {
  const S = window.CORNOPS_STATE;
  const state = S.getState();
  const role = S.getCurrentRole();

  const PAGE_SIZE = 300;
  let activeTab = "inbound"; // inbound | suppliers
  let currentPage = 1;
  let currentPreview = null;
  let currentFileName = "";
  let startDate = S.todayISO();
  let endDate = S.todayISO();
  let supplierFilter = "ALL";
  let statusFilter = "ALL";
  let searchText = "";

  // Filter สำหรับแท็บฐานข้อมูลผู้ขาย (M_Suppliers)
  let supSearch = "";
  let supTypeFilter = "ALL";
  let supCornFilter = "ALL";

  function handleFile(file) {
    currentFileName = file.name;
    const ext = file.name.split(".").pop().toLowerCase();

    if (ext === "csv") {
      const reader = new FileReader();
      reader.onload = ev => {
        const lines = ev.target.result.split(/\r?\n/).filter(l => l.trim());
        if (lines.length < 2) return window.CORNOPS_APP.toast("ไม่พบข้อมูลในไฟล์ CSV", "error");
        const headers = S.parseCSVLine(lines[0]).map(h => h.trim());
        const objects = lines.slice(1).map(l => {
          const vals = S.parseCSVLine(l);
          const obj = {};
          headers.forEach((h, i) => { obj[h] = vals[i] || ""; });
          return obj;
        });
        currentPreview = S.parseAndCleanWinWeighRows(objects);
        render();
      };
      reader.readAsText(file, "UTF-8");
    } else if ((ext === "xlsx" || ext === "xls") && window.XLSX) {
      const reader = new FileReader();
      reader.onload = ev => {
        const wb = window.XLSX.read(ev.target.result, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const objects = window.XLSX.utils.sheet_to_json(ws, { defval: "" });
        currentPreview = S.parseAndCleanWinWeighRows(objects);
        render();
      };
      reader.readAsArrayBuffer(file);
    } else {
      window.CORNOPS_APP.toast("กรุณาอัปโหลดไฟล์ .csv หรือ .xlsx จากระบบ WinWeigh", "error");
    }
  }

  function renderInboundTab() {
    const uniqueSuppliers = Array.from(new Set(state.receiving.filter(r => !r.is_deleted).map(r => r.supplier_name)));
    const filtered = state.receiving.filter(r => {
      if (r.is_deleted) return false;
      const d = S.toBangkokDate(r.recv_date);
      return (!startDate || d >= startDate) &&
        (!endDate || d <= endDate) &&
        (supplierFilter === "ALL" || r.supplier_name === supplierFilter) &&
        (statusFilter === "ALL" || r.receiving_status === statusFilter) &&
        (!searchText || String(r.supplier_name || "").includes(searchText) || String(r.ticket_no || "").includes(searchText) || String(r.recv_id || "").includes(searchText));
    });

    const rmCalc = S.calcWeightedRMCost(filtered);
    const totalKg = rmCalc.totalRawKg;
    const totalDryEquivKg = rmCalc.totalDryKg;
    const kernelKg = filtered.filter(r => S.isKernel(r.corn_type)).reduce((s, r) => s + Number(r.net_weight_kg || 0), 0);
    const cobKg = filtered.filter(r => S.isCob(r.corn_type)).reduce((s, r) => s + Number(r.net_weight_kg || 0), 0);
    const sellerCount = new Set(filtered.map(r => r.supplier_name)).size;
    const avgMoisture = totalKg > 0
      ? filtered.reduce((s, r) => s + Number(r.moisture_pct || 0) * Number(r.net_weight_kg || 0), 0) / totalKg
      : 0;

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const pageStartIdx = (currentPage - 1) * PAGE_SIZE;
    const pageRows = filtered.slice(pageStartIdx, pageStartIdx + PAGE_SIZE);

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">Smart WinWeigh Drag & Drop Import (ส่วนนำเข้าไฟล์ตาชั่ง)</div>
            <div style="font-size:12px;color:var(--text-muted)">ลากวางไฟล์ Export จาก WinWeigh (.xlsx / .csv) — ระบบกันซ้ำ, ทำความสะอาดข้อมูล และเพิ่มผู้ขายใหม่อัตโนมัติ</div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-outline btn-sm" id="btnAllDates">ดูข้อมูลย้อนหลังทั้งหมด</button>
            <button class="btn btn-outline btn-sm" id="btnSampleCsv">จำลองนำเข้า WinWeigh ตัวอย่าง</button>
          </div>
        </div>

        <div class="dropzone" id="dropzone" style="padding:18px">
          <div style="font-size:22px;margin-bottom:2px">📥</div>
          <strong>ลากไฟล์ WinWeigh (.xlsx หรือ .csv) มาวางที่นี่</strong>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px">หรือคลิกเพื่อเลือกไฟล์จากเครื่อง</div>
          <input type="file" id="fileInput" accept=".csv,.xlsx,.xls" style="display:none">
        </div>

        ${currentPreview ? `
          <div style="margin-top:12px;padding:12px;background:var(--bg-subtle);border-radius:8px;border:1px solid var(--border-medium)">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
              <div>
                <strong>สรุปผลก่อนบันทึก (${currentFileName}):</strong>
                <span class="badge badge-green">รับซื้อใหม่ ${currentPreview.newReceiving.length} แถว</span>
                <span class="badge badge-blue">ส่งมอบใหม่ ${currentPreview.newDeliveries.length} แถว</span>
                <span class="badge badge-gray">ข้ามซ้ำ ${currentPreview.skippedDuplicates} แถว</span>
                <span class="badge badge-orange">แจ้งเตือน ${currentPreview.anomalies.length} รายการ</span>
              </div>
              <div style="display:flex;gap:8px">
                <button class="btn btn-outline btn-sm" id="btnCancelPreview">ยกเลิก</button>
                <button class="btn btn-primary btn-sm" id="btnCommitImport">ยืนยันนำเข้าสู่ฐานข้อมูล</button>
              </div>
            </div>
          </div>
        ` : ""}
      </div>

      <div class="filter-bar">
        <label>ช่วงเวลา (ว/ด/ป): <span style="color:var(--blue-600)">${S.fmtDateTH(startDate)} - ${S.fmtDateTH(endDate)}</span></label>
        <input type="date" id="recvStart" class="input" value="${startDate}">
        <label>ถึง:</label>
        <input type="date" id="recvEnd" class="input" value="${endDate}">
        <label>ผู้ขาย:</label>
        <select id="recvSupplier" class="select">
          <option value="ALL" ${supplierFilter === "ALL" ? "selected" : ""}>ผู้ขายทั้งหมด</option>
          ${uniqueSuppliers.map(sp => `<option value="${sp}" ${supplierFilter === sp ? "selected" : ""}>${sp}</option>`).join("")}
        </select>
        <label>สถานะ:</label>
        <select id="recvStatus" class="select">
          <option value="ALL" ${statusFilter === "ALL" ? "selected" : ""}>ทุกสถานะ</option>
          <option value="PENDING_DRY" ${statusFilter === "PENDING_DRY" ? "selected" : ""}>รออบ (PENDING_DRY)</option>
          <option value="IN_WIP" ${statusFilter === "IN_WIP" ? "selected" : ""}>กำลังอบ (IN_WIP)</option>
          <option value="PROCESSED" ${statusFilter === "PROCESSED" ? "selected" : ""}>อบแล้ว (PROCESSED)</option>
        </select>
        <input type="text" id="recvSearch" class="input" placeholder="ค้นหาเลขบัตร/รหัส..." value="${searchText}">
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">จำนวนรับซื้อรวม (ดิบ)</div><div class="kpi-value">${S.fmtNum(totalKg)} <span style="font-size:13px;font-weight:500">กก.</span></div><div class="kpi-sub">${S.fmtNum(filtered.length)} เที่ยวรับซื้อ</div></div>
        <div class="kpi-card blue"><div class="kpi-label">แปลงเป็นเม็ดแห้ง (Dry Equiv.)</div><div class="kpi-value">${S.fmtNum(totalDryEquivKg)} <span style="font-size:13px;font-weight:500">กก.</span></div><div class="kpi-sub">Yield เฉลี่ย ${totalKg > 0 ? ((totalDryEquivKg / totalKg) * 100).toFixed(1) : 0}% (ตาม M_Cost_Config)</div></div>
        <div class="kpi-card gold"><div class="kpi-label">น้ำหนักข้าวโพดเม็ด</div><div class="kpi-value">${S.fmtNum(kernelKg)} <span style="font-size:13px;font-weight:500">กก.</span></div><div class="kpi-sub">${totalKg > 0 ? ((kernelKg / totalKg) * 100).toFixed(1) : 0}% ของทั้งหมด</div></div>
        <div class="kpi-card orange"><div class="kpi-label">น้ำหนักข้าวโพดฝัก</div><div class="kpi-value">${S.fmtNum(cobKg)} <span style="font-size:13px;font-weight:500">กก.</span></div><div class="kpi-sub">${totalKg > 0 ? ((cobKg / totalKg) * 100).toFixed(1) : 0}% ของทั้งหมด</div></div>
        <div class="kpi-card navy"><div class="kpi-label">ความชื้นเฉลี่ย / ผู้ขาย</div><div class="kpi-value">${avgMoisture.toFixed(1)}<span style="font-size:14px;font-weight:600">%</span></div><div class="kpi-sub">${S.fmtNum(sellerCount)} ราย ไม่ซ้ำชื่อ</div></div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">รายการรับซื้อหน้าลาน (T_Receiving — ทั้งหมด ${S.fmtNum(filtered.length)} รายการ | หน้าละ ${PAGE_SIZE})</div>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="btn btn-outline btn-sm" id="btnPrevPage" ${currentPage <= 1 ? "disabled" : ""}>◀ ก่อนหน้า</button>
            <span style="font-size:12.5px;font-weight:600">หน้า ${currentPage} / ${totalPages}</span>
            <button class="btn btn-outline btn-sm" id="btnNextPage" ${currentPage >= totalPages ? "disabled" : ""}>ถัดไป ▶</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัสรับซื้อ</th><th>วันที่ (ว/ด/ป)</th><th>ผู้ขาย (Supplier)</th><th>ประเภท</th><th>ชนิด</th>
                <th class="num">น้ำหนักรับซื้อ (กก.)</th><th class="num">แปลงเม็ดแห้ง (กก.)</th><th class="num">ความชื้น (%)</th>
                ${role.canSeeBuyPrice ? '<th class="num">ราคา/กก.</th><th class="num">ยอดเงิน (บาท)</th>' : ""}
                <th>สถานะคิวอบ</th><th>หมายเหตุ</th>
              </tr>
            </thead>
            <tbody>
              ${pageRows.length ? pageRows.map(r => {
                const eq = S.calcDryEquiv(r);
                return `
                <tr>
                  <td><strong>${r.recv_id}</strong></td><td>${S.fmtDateTH(r.recv_date)}</td>
                  <td>${r.supplier_name} <span style="font-size:11px;color:var(--text-muted)">(${r.supplier_id || "-"})</span></td>
                  <td><span class="badge ${r.supplier_type === "พ่อค้า" ? "badge-gold" : "badge-gray"}">${r.supplier_type}</span></td>
                  <td>${S.cornTypeTH(r.corn_type)}</td><td class="num"><strong>${S.fmtNum(r.net_weight_kg)}</strong></td>
                  <td class="num" title="${eq.modeLabel}"><strong style="color:var(--blue-600)">${S.fmtNum(eq.dryKg)}</strong></td>
                  <td class="num">${r.moisture_pct}%</td>
                  ${role.canSeeBuyPrice ? `<td class="num">${S.fmtMoney(r.buy_price_net, true)}</td><td class="num">${S.fmtMoney(r.net_amount, true)}</td>` : ""}
                  <td><span class="badge ${r.receiving_status === "PENDING_DRY" ? "badge-orange" : r.receiving_status === "IN_WIP" ? "badge-blue" : "badge-green"}">${r.receiving_status}</span></td>
                  <td style="font-size:12px;color:var(--text-secondary)">${r.remark_raw || "-"}</td>
                </tr>
              `;
              }).join("") : `<tr><td colspan="12" style="text-align:center;color:var(--text-muted);padding:20px">ไม่มีรายการรับซื้อในวันที่เลือก (กดปุ่ม "ดูข้อมูลย้อนหลังทั้งหมด" หรือเลือกวันที่อื่น)</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderSuppliersTab() {
    const allSups = state.suppliers || [];
    const filteredSups = allSups
      .filter(sp =>
        (supTypeFilter === "ALL" || sp.supplier_type === supTypeFilter) &&
        (supCornFilter === "ALL" || (supCornFilter === "KERNEL" ? S.isKernel(sp.default_corn_type) : S.isCob(sp.default_corn_type))) &&
        (!supSearch || String(sp.supplier_name || "").includes(supSearch) || String(sp.supplier_id || "").includes(supSearch) || String(sp.alias_names || "").includes(supSearch))
      )
      .sort((a, b) => Number(b.total_weight_kg || 0) - Number(a.total_weight_kg || 0));

    const totalSupWeight = filteredSups.reduce((s, sp) => s + Number(sp.total_weight_kg || 0), 0);

    return `
      <div class="filter-bar">
        <label>ค้นหาผู้ขาย:</label>
        <input type="text" id="supSearch" class="input" placeholder="ชื่อ, รหัส, หรือ Alias..." value="${supSearch}">
        <label>ประเภท:</label>
        <select id="supTypeFilter" class="select">
          <option value="ALL" ${supTypeFilter === "ALL" ? "selected" : ""}>ทั้งหมด</option>
          <option value="ชาวไร่" ${supTypeFilter === "ชาวไร่" ? "selected" : ""}>ชาวไร่ (11)</option>
          <option value="พ่อค้า" ${supTypeFilter === "พ่อค้า" ? "selected" : ""}>พ่อค้า (111)</option>
        </select>
        <label>ชนิดหลัก:</label>
        <select id="supCornFilter" class="select">
          <option value="ALL" ${supCornFilter === "ALL" ? "selected" : ""}>ทุกชนิด</option>
          <option value="KERNEL" ${supCornFilter === "KERNEL" ? "selected" : ""}>ข้าวโพดเมล็ด</option>
          <option value="COB" ${supCornFilter === "COB" ? "selected" : ""}>ข้าวโพดฝัก</option>
        </select>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">ฐานข้อมูลผู้ขายข้าวโพด (M_Suppliers — แสดง ${filteredSups.length} จาก ${allSups.length} ราย)</div>
            <div style="font-size:12px;color:var(--text-muted)">น้ำหนักสะสมกลุ่มที่กรอง: <strong>${S.fmtNum(totalSupWeight)} กก.</strong> (เรียงจากปริมาณส่งสูงสุด)</div>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัสคู่ค้า</th>
                <th>ชื่อผู้ขาย / ลาน</th>
                <th>ประเภท</th>
                <th>ชื่อเดิมใน WinWeigh (Alias)</th>
                <th>ชนิดหลัก</th>
                <th class="num">จำนวนเที่ยว</th>
                <th class="num">น้ำหนักรวม (กก.)</th>
              </tr>
            </thead>
            <tbody>
              ${filteredSups.map(sp => `
                <tr>
                  <td><strong>${sp.supplier_id}</strong></td>
                  <td>${sp.supplier_name}</td>
                  <td><span class="badge ${sp.supplier_type === "พ่อค้า" ? "badge-gold" : "badge-green"}">${sp.supplier_type}</span></td>
                  <td style="font-size:12px;color:var(--text-muted)">${sp.alias_names || "-"}</td>
                  <td><span class="badge ${S.isCob(sp.default_corn_type) ? "badge-green" : "badge-gold"}">${S.cornTypeTH(sp.default_corn_type)}</span></td>
                  <td class="num">${S.fmtNum(sp.total_deliveries)}</td>
                  <td class="num"><strong>${S.fmtNum(sp.total_weight_kg)}</strong></td>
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
        <button class="subtab-btn ${activeTab === "inbound" ? "active" : ""}" data-tab="inbound">1. รับซื้อ & นำเข้า WinWeigh</button>
        <button class="subtab-btn ${activeTab === "suppliers" ? "active" : ""}" data-tab="suppliers">2. ฐานข้อมูลผู้ขายข้าวโพด (${(state.suppliers || []).length})</button>
      </div>
      <div>
        ${activeTab === "inbound" ? renderInboundTab() : renderSuppliersTab()}
      </div>
    `;

    container.querySelectorAll(".subtab-btn").forEach(b => b.addEventListener("click", () => {
      activeTab = b.dataset.tab;
      render();
    }));

    if (activeTab === "inbound") {
      const dz = container.querySelector("#dropzone");
      const fi = container.querySelector("#fileInput");
      dz.addEventListener("click", () => fi.click());
      dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("dragover"); });
      dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
      dz.addEventListener("drop", e => {
        e.preventDefault();
        dz.classList.remove("dragover");
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
      fi.addEventListener("change", e => { if (e.target.files[0]) handleFile(e.target.files[0]); });

      container.querySelector("#btnAllDates").addEventListener("click", () => {
        startDate = "2026-01-01";
        endDate = "2026-12-31";
        currentPage = 1;
        render();
      });

      container.querySelector("#btnSampleCsv").addEventListener("click", () => {
        const today = S.todayISO();
        const sampleRows = [
          { TransactionKey: "2026121805001", TicketCode: "5001", TransactionTypeCode: "11", VehicleCode: "82-9911", ProductCode: "003", OutboundDate: today, Moisture: "0", Price: "8.60", cTradingWeight: "14500", cNetAmount: "124700", CustomerName: "วิสูตร สว่างแสงทอง", Remark1: "29%" },
          { TransactionKey: "2026121805002", TicketCode: "5002", TransactionTypeCode: "11", VehicleCode: "83-1122", ProductCode: "003-62", OutboundDate: today, Moisture: "13.5", Price: "0", cTradingWeight: "16000", cNetAmount: "0", CustomerName: "บริษัท มาร์ส เพ็ดแคร์(ประเทศไทย) จำกัด", Remark1: "Dry 1 PO 3005472042" }
        ];
        currentFileName = `WinWeigh_Demo_${today}.csv`;
        currentPreview = S.parseAndCleanWinWeighRows(sampleRows);
        render();
      });

      if (currentPreview) {
        container.querySelector("#btnCancelPreview").addEventListener("click", () => { currentPreview = null; render(); });
        container.querySelector("#btnCommitImport").addEventListener("click", () => {
          S.commitWinWeighPreview(currentPreview, currentFileName);
          window.CORNOPS_APP.toast(`นำเข้าข้อมูลสำเร็จ (${currentPreview.newReceiving.length} รับซื้อ / ${currentPreview.newDeliveries.length} ส่งมอบ)`, "success");
          currentPreview = null;
          render();
        });
      }

      container.querySelector("#recvStart").addEventListener("change", e => { startDate = e.target.value; currentPage = 1; render(); });
      container.querySelector("#recvEnd").addEventListener("change", e => { endDate = e.target.value; currentPage = 1; render(); });
      container.querySelector("#recvSupplier").addEventListener("change", e => { supplierFilter = e.target.value; currentPage = 1; render(); });
      container.querySelector("#recvStatus").addEventListener("change", e => { statusFilter = e.target.value; currentPage = 1; render(); });
      container.querySelector("#recvSearch").addEventListener("input", e => { searchText = e.target.value.trim(); currentPage = 1; render(); });

      const prevBtn = container.querySelector("#btnPrevPage");
      const nextBtn = container.querySelector("#btnNextPage");
      if (prevBtn) prevBtn.addEventListener("click", () => { if (currentPage > 1) { currentPage--; render(); } });
      if (nextBtn) nextBtn.addEventListener("click", () => { currentPage++; render(); });
    }

    if (activeTab === "suppliers") {
      container.querySelector("#supSearch").addEventListener("input", e => { supSearch = e.target.value.trim(); render(); });
      container.querySelector("#supTypeFilter").addEventListener("change", e => { supTypeFilter = e.target.value; render(); });
      container.querySelector("#supCornFilter").addEventListener("change", e => { supCornFilter = e.target.value; render(); });
    }
  }

  render();
};
