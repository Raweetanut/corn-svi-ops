// View: Master Data Settings (ROLE-01) — V03
// แก้ไข-เพิ่มเติมข้อมูลชุด Master บน Webapp จุดเดียว ไม่กระทบการทำงานใน Google Sheets
window.CORNOPS_VIEWS = window.CORNOPS_VIEWS || {};

window.CORNOPS_VIEWS.settings = function (container) {
  const S = window.CORNOPS_STATE;
  const state = S.getState();

  let activeTab = "cost"; // cost | dry | grades | customers | suppliers
  let editCostIdx = null;
  let editDryIdx = null;
  let editGradeIdx = null;
  let editCustIdx = null;
  let editSupIdx = null;

  function renderCostTab() {
    const list = state.costConfig || [];
    const activeCfg = S.getActiveCostConfig();
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">ตั้งค่าต้นทุน & อัตราแปลงน้ำหนัก (M_Cost_Config — ซิงค์ Google Sheets อัตโนมัติ)</div>
            <div style="font-size:12px;color:var(--text-muted)">
              ค่าปัจจุบันที่มีผล (${S.fmtDateTH(activeCfg.effective_date)}):
              <strong>ข้าวโพดฝัก</strong> หักซัง ${activeCfg.cob_shell_loss_pct}% + หักความชื้น ${activeCfg.wet_moisture_loss_pct}% = <strong>คงเหลือ ${activeCfg.default_yield_cob_pct}%</strong> |
              <strong>เม็ดเปียก</strong> หักความชื้น ${activeCfg.wet_moisture_loss_pct}% = <strong>คงเหลือ ${activeCfg.default_yield_kernel_pct}%</strong> |
              <strong>เม็ดแห้ง (≤${activeCfg.dry_moisture_threshold_pct}% / ปั๊ว)</strong> = <strong>100%</strong> |
              ค่าแปรรูป/อบ <strong>${activeCfg.processing_cost_kg.toFixed(2)} ฿/กก.</strong>
            </div>
          </div>
        </div>

        <form id="addCostForm" class="form-grid" style="margin-bottom:14px">
          <div class="form-field"><label>วันที่มีผล (Effective Date)</label><input type="date" id="ccDate" class="input" value="${S.todayISO()}" required></div>
          <div class="form-field"><label>หักกะเทาะซัง (%)</label><input type="number" step="0.1" id="ccShell" class="input" value="${activeCfg.cob_shell_loss_pct}" required></div>
          <div class="form-field"><label>หักความชื้นอบ (%)</label><input type="number" step="0.1" id="ccMoist" class="input" value="${activeCfg.wet_moisture_loss_pct}" required></div>
          <div class="form-field"><label>เกณฑ์เม็ดแห้ง ≤ (%)</label><input type="number" step="0.1" id="ccDryTh" class="input" value="${activeCfg.dry_moisture_threshold_pct}" required></div>
          <div class="form-field"><label>ค่าแปรรูป/อบ (฿/กก.)</label><input type="number" step="0.01" id="ccProc" class="input" value="${activeCfg.processing_cost_kg}" required></div>
          <div class="form-field"><label>ค่าขนส่ง (฿/กก.)</label><input type="number" step="0.01" id="ccLogi" class="input" value="${activeCfg.logistics_cost_kg}" required></div>
          <div class="form-field"><label>ดอกเบี้ย (%/เดือน)</label><input type="number" step="0.01" id="ccInt" class="input" value="${activeCfg.interest_rate_month_pct}" required></div>
          <div class="form-field"><label>กำลังอบ/วัน (ตัน)</label><input type="number" id="ccCap" class="input" value="${activeCfg.daily_capacity_ton}" required></div>
          <div class="form-field"><label>หมายเหตุ</label><input type="text" id="ccNotes" class="input" placeholder="เช่น ปรับตามฤดูเก็บเกี่ยว"></div>
          <div class="form-field" style="display:flex;align-items:flex-end"><button type="submit" class="btn btn-primary" style="width:100%">+ บันทึกงวดตั้งค่าใหม่</button></div>
        </form>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>วันที่มีผล</th>
                <th class="num">หักซัง (%)</th>
                <th class="num">หักชื้น (%)</th>
                <th class="num">เม็ดแห้ง ≤ (%)</th>
                <th class="num">Yield ฝัก (%)</th>
                <th class="num">Yield เม็ดเปียก (%)</th>
                <th class="num">ค่าอบ (฿/กก.)</th>
                <th class="num">ค่าขนส่ง (฿/กก.)</th>
                <th class="num">ดอกเบี้ย (%)</th>
                <th class="num">กำลังอบ (ตัน)</th>
                <th>หมายเหตุ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((c, idx) => {
                const isEdit = editCostIdx === idx;
                const sh = Number(c.cob_shell_loss_pct ?? 17);
                const mo = Number(c.wet_moisture_loss_pct ?? 20);
                const yCob = ((1 - sh / 100) * (1 - mo / 100) * 100).toFixed(1);
                const yKer = ((1 - mo / 100) * 100).toFixed(1);
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : ""}">
                    <td><strong>${S.fmtDateTH(c.effective_date)}</strong></td>
                    <td class="num">${isEdit ? `<input type="number" step="0.1" class="input btn-sm cc-shell" data-idx="${idx}" value="${sh}" style="width:65px">` : `${sh}%`}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.1" class="input btn-sm cc-moist" data-idx="${idx}" value="${mo}" style="width:65px">` : `${mo}%`}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.1" class="input btn-sm cc-dryth" data-idx="${idx}" value="${c.dry_moisture_threshold_pct ?? 15}" style="width:65px">` : `${c.dry_moisture_threshold_pct ?? 15}%`}</td>
                    <td class="num"><span class="badge badge-green">${yCob}%</span></td>
                    <td class="num"><span class="badge badge-gold">${yKer}%</span></td>
                    <td class="num">${isEdit ? `<input type="number" step="0.01" class="input btn-sm cc-proc" data-idx="${idx}" value="${c.processing_cost_kg}" style="width:70px">` : Number(c.processing_cost_kg || 0).toFixed(2)}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.01" class="input btn-sm cc-logi" data-idx="${idx}" value="${c.logistics_cost_kg}" style="width:70px">` : Number(c.logistics_cost_kg || 0).toFixed(2)}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.01" class="input btn-sm cc-int" data-idx="${idx}" value="${c.interest_rate_month_pct}" style="width:65px">` : Number(c.interest_rate_month_pct || 0).toFixed(2)}</td>
                    <td class="num">${isEdit ? `<input type="number" class="input btn-sm cc-cap" data-idx="${idx}" value="${c.daily_capacity_ton}" style="width:70px">` : S.fmtNum(c.daily_capacity_ton)}</td>
                    <td style="font-size:12px">${isEdit ? `<input type="text" class="input btn-sm cc-notes" data-idx="${idx}" value="${c.notes || ""}" style="width:160px">` : (c.notes || "-")}</td>
                    <td style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm btn-edit-cost" data-idx="${idx}" title="แก้ไข">✏️</button>
                      <button class="btn btn-primary btn-sm btn-save-cost" data-idx="${idx}" title="บันทึก" ${!isEdit ? "disabled style=\"opacity:0.45;cursor:not-allowed\"" : ""}>💾</button>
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

  function renderDryTab() {
    const list = state.dryMethods || [];
    return `
      <div class="card">
        <div class="card-header"><div class="card-title">ตั้งค่ารูปแบบการอบ (Dry Methods — ใช้ในหน้าผลิต/เตาอบ)</div></div>
        <form id="addDryForm" class="form-grid" style="margin-bottom:14px">
          <div class="form-field"><label>รหัสรูปแบบ (Code)</label><input type="text" id="dryCode" class="input" placeholder="เช่น SILO_DRY" required></div>
          <div class="form-field"><label>ชื่อรูปแบบการอบ</label><input type="text" id="dryName" class="input" placeholder="เช่น อบไซโล (SILO_DRY)" required></div>
          <div class="form-field" style="display:flex;align-items:flex-end"><button type="submit" class="btn btn-primary" style="width:100%">+ เพิ่มรูปแบบการอบ</button></div>
        </form>
        <div class="table-wrap">
          <table>
            <thead><tr><th>รหัส</th><th>ชื่อรูปแบบการอบ</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
            <tbody>
              ${list.map((m, idx) => {
                const isEdit = editDryIdx === idx;
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : ""}">
                    <td><strong>${m.code}</strong></td>
                    <td>${isEdit ? `<input type="text" class="input btn-sm d-name" data-idx="${idx}" value="${m.name}" style="width:220px">` : m.name}</td>
                    <td>
                      ${isEdit
                        ? `<select class="select btn-sm d-active" data-idx="${idx}"><option value="1" ${m.is_active !== false ? "selected" : ""}>ACTIVE</option><option value="0" ${m.is_active === false ? "selected" : ""}>INACTIVE</option></select>`
                        : `<span class="badge ${m.is_active !== false ? "badge-green" : "badge-gray"}">${m.is_active !== false ? "ACTIVE" : "INACTIVE"}</span>`}
                    </td>
                    <td style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm btn-edit-dry" data-idx="${idx}" title="แก้ไข">✏️</button>
                      <button class="btn btn-primary btn-sm btn-save-dry" data-idx="${idx}" title="บันทึก" ${!isEdit ? "disabled style=\"opacity:0.45;cursor:not-allowed\"" : ""}>💾</button>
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

  function renderGradesTab() {
    const list = state.grades || [];
    return `
      <div class="card">
        <div class="card-header"><div class="card-title">ตั้งค่าเกรดสินค้า & เกณฑ์ Min/Max Stock (M_Grades)</div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>รหัสเกรด</th><th>ชื่อเกรด</th><th>ลูกค้าที่ส่งได้</th><th class="num">Min Stock (กก.)</th><th class="num">Max Stock (กก.)</th><th>จัดการ</th></tr></thead>
            <tbody>
              ${list.map((g, idx) => {
                const isEdit = editGradeIdx === idx;
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : ""}">
                    <td><strong>${g.grade_code}</strong></td>
                    <td>${isEdit ? `<input type="text" class="input btn-sm gr-name" data-idx="${idx}" value="${g.grade_name_th}" style="width:170px">` : g.grade_name_th}</td>
                    <td>${isEdit ? `<input type="text" class="input btn-sm gr-cust" data-idx="${idx}" value="${g.allowed_customers}" style="width:150px">` : g.allowed_customers}</td>
                    <td class="num">${isEdit ? `<input type="number" class="input btn-sm gr-min" data-idx="${idx}" value="${g.min_stock_kg}" style="width:105px">` : S.fmtNum(g.min_stock_kg)}</td>
                    <td class="num">${isEdit ? `<input type="number" class="input btn-sm gr-max" data-idx="${idx}" value="${g.max_stock_kg}" style="width:105px">` : S.fmtNum(g.max_stock_kg)}</td>
                    <td style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm btn-edit-grade" data-idx="${idx}" title="แก้ไข">✏️</button>
                      <button class="btn btn-primary btn-sm btn-save-grade" data-idx="${idx}" title="บันทึก" ${!isEdit ? "disabled style=\"opacity:0.45;cursor:not-allowed\"" : ""}>💾</button>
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

  function renderCustomersTab() {
    const list = state.customers || [];
    return `
      <div class="card">
        <div class="card-header"><div class="card-title">ตั้งค่าข้อมูลลูกค้า เครดิตเทอม และสเปกมาตรฐาน (M_Customers)</div></div>
        <form id="addCustForm" class="form-grid" style="margin-bottom:14px">
          <div class="form-field"><label>รหัสลูกค้า</label><input type="text" id="cId" class="input" placeholder="เช่น CUST-BF" required></div>
          <div class="form-field"><label>ชื่อบริษัทลูกค้า</label><input type="text" id="cName" class="input" placeholder="ชื่อบริษัท" required></div>
          <div class="form-field"><label>เครดิต (วัน)</label><input type="number" id="cCredit" class="input" value="30" required></div>
          <div class="form-field"><label>ราคาขายมาตรฐาน (฿/กก.)</label><input type="number" step="0.01" id="cPrice" class="input" value="12.50" required></div>
          <div class="form-field"><label>ความชื้นไม่เกิน (%)</label><input type="number" step="0.1" id="cMoist" class="input" value="14.5" required></div>
          <div class="form-field"><label>เม็ดแตกไม่เกิน (%)</label><input type="number" step="0.1" id="cBroken" class="input" value="6.0" required></div>
          <div class="form-field"><label>เม็ดเสียไม่เกิน (%)</label><input type="number" step="0.1" id="cDamaged" class="input" value="3.0" required></div>
          <div class="form-field"><label>AF ไม่เกิน (ppb)</label><input type="number" step="0.1" id="cAf" class="input" value="10" required></div>
          <div class="form-field" style="display:flex;align-items:flex-end"><button type="submit" class="btn btn-primary" style="width:100%">+ เพิ่มลูกค้า</button></div>
        </form>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัสลูกค้า</th>
                <th>ชื่อลูกค้า</th>
                <th class="num">เครดิต (วัน)</th>
                <th class="num">ราคามาตรฐาน (฿)</th>
                <th class="num">ความชื้น (%)</th>
                <th class="num">เม็ดแตก (%)</th>
                <th class="num">เม็ดเสีย (%)</th>
                <th class="num">AF (ppb)</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((c, idx) => {
                const isEdit = editCustIdx === idx;
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : ""}">
                    <td><strong>${c.customer_id}</strong></td>
                    <td>${isEdit ? `<input type="text" class="input btn-sm cu-name" data-idx="${idx}" value="${c.customer_name}" style="width:180px">` : c.customer_name}</td>
                    <td class="num">${isEdit ? `<input type="number" class="input btn-sm cu-credit" data-idx="${idx}" value="${c.credit_term_days}" style="width:65px">` : c.credit_term_days}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.01" class="input btn-sm cu-price" data-idx="${idx}" value="${c.default_price}" style="width:70px">` : Number(c.default_price).toFixed(2)}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.1" class="input btn-sm cu-moist" data-idx="${idx}" value="${c.spec_moisture ?? 14.5}" style="width:65px">` : (c.spec_moisture ?? 14.5)}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.1" class="input btn-sm cu-broken" data-idx="${idx}" value="${c.spec_broken ?? 6.0}" style="width:65px">` : (c.spec_broken ?? 6.0)}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.1" class="input btn-sm cu-damaged" data-idx="${idx}" value="${c.spec_damaged ?? 3.0}" style="width:65px">` : (c.spec_damaged ?? 3.0)}</td>
                    <td class="num">${isEdit ? `<input type="number" step="0.1" class="input btn-sm cu-af" data-idx="${idx}" value="${c.spec_aflatoxin ?? 10}" style="width:65px">` : (c.spec_aflatoxin ?? 10)}</td>
                    <td style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm btn-edit-cust" data-idx="${idx}" title="แก้ไข">✏️</button>
                      <button class="btn btn-primary btn-sm btn-save-cust" data-idx="${idx}" title="บันทึก" ${!isEdit ? "disabled style=\"opacity:0.45;cursor:not-allowed\"" : ""}>💾</button>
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

  function renderSuppliersTab() {
    const list = state.suppliers || [];
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">ตั้งค่าฐานข้อมูลผู้ขายข้าวโพด (M_Suppliers — ${list.length} ราย)</div>
            <div style="font-size:12px;color:var(--text-muted)">ดึงข้อมูลจากฐานข้อมูล และเมื่อ Upload ไฟล์จาก WinWeigh ที่มีรายชื่อใหม่ ระบบจะเพิ่มเข้าฐานข้อมูลให้อัตโนมัติ</div>
          </div>
        </div>
        <form id="addSupForm" class="form-grid" style="margin-bottom:14px">
          <div class="form-field"><label>ชื่อผู้ขาย / ลาน</label><input type="text" id="sName" class="input" placeholder="ชื่อ-นามสกุล / ชื่อร้าน" required></div>
          <div class="form-field"><label>ประเภท</label><select id="sType" class="select"><option value="ชาวไร่">ชาวไร่</option><option value="พ่อค้า">พ่อค้า</option></select></div>
          <div class="form-field"><label>ชื่อเดิมใน WinWeigh (Alias)</label><input type="text" id="sAlias" class="input" placeholder="คั่นด้วย , ถ้ามี"></div>
          <div class="form-field" style="display:flex;align-items:flex-end"><button type="submit" class="btn btn-primary" style="width:100%">+ เพิ่มผู้ขาย</button></div>
        </form>
        <div class="table-wrap">
          <table>
            <thead><tr><th>รหัสคู่ค้า</th><th>ชื่อผู้ขาย</th><th>ประเภท</th><th>Alias</th><th class="num">น้ำหนักสะสม (กก.)</th><th>จัดการ</th></tr></thead>
            <tbody>
              ${list.map((sp, idx) => {
                const isEdit = editSupIdx === idx;
                return `
                  <tr style="${isEdit ? "background:var(--gold-50)" : ""}">
                    <td><strong>${sp.supplier_id}</strong></td>
                    <td>${isEdit ? `<input type="text" class="input btn-sm sp-name" data-idx="${idx}" value="${sp.supplier_name}" style="width:200px">` : sp.supplier_name}</td>
                    <td>
                      ${isEdit
                        ? `<select class="select btn-sm sp-type" data-idx="${idx}"><option value="ชาวไร่" ${sp.supplier_type === "ชาวไร่" ? "selected" : ""}>ชาวไร่</option><option value="พ่อค้า" ${sp.supplier_type === "พ่อค้า" ? "selected" : ""}>พ่อค้า</option></select>`
                        : `<span class="badge ${sp.supplier_type === "พ่อค้า" ? "badge-gold" : "badge-green"}">${sp.supplier_type}</span>`}
                    </td>
                    <td>${isEdit ? `<input type="text" class="input btn-sm sp-alias" data-idx="${idx}" value="${sp.alias_names || ""}" style="width:150px">` : (sp.alias_names || "-")}</td>
                    <td class="num">${S.fmtNum(sp.total_weight_kg)}</td>
                    <td style="display:flex;gap:6px">
                      <button class="btn btn-outline btn-sm btn-edit-sup" data-idx="${idx}" title="แก้ไข">✏️</button>
                      <button class="btn btn-primary btn-sm btn-save-sup" data-idx="${idx}" title="บันทึก" ${!isEdit ? "disabled style=\"opacity:0.45;cursor:not-allowed\"" : ""}>💾</button>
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
    container.innerHTML = `
      <div class="subtabs">
        <button class="subtab-btn ${activeTab === "cost" ? "active" : ""}" data-tab="cost">1. ต้นทุน & อัตราแปลง (M_Cost_Config)</button>
        <button class="subtab-btn ${activeTab === "dry" ? "active" : ""}" data-tab="dry">2. รูปแบบการอบ</button>
        <button class="subtab-btn ${activeTab === "grades" ? "active" : ""}" data-tab="grades">3. เกรด & Min/Max</button>
        <button class="subtab-btn ${activeTab === "customers" ? "active" : ""}" data-tab="customers">4. ลูกค้า & เครดิต</button>
        <button class="subtab-btn ${activeTab === "suppliers" ? "active" : ""}" data-tab="suppliers">5. ผู้ขายข้าวโพด (Supplier)</button>
      </div>
      <div>
        ${activeTab === "cost" ? renderCostTab() : activeTab === "dry" ? renderDryTab() : activeTab === "grades" ? renderGradesTab() : activeTab === "customers" ? renderCustomersTab() : renderSuppliersTab()}
      </div>
    `;

    container.querySelectorAll(".subtab-btn").forEach(b => b.addEventListener("click", () => {
      activeTab = b.dataset.tab;
      editCostIdx = editDryIdx = editGradeIdx = editCustIdx = editSupIdx = null;
      render();
    }));

    if (activeTab === "cost") {
      container.querySelector("#addCostForm").addEventListener("submit", e => {
        e.preventDefault();
        const sh = Number(container.querySelector("#ccShell").value);
        const mo = Number(container.querySelector("#ccMoist").value);
        const dryTh = Number(container.querySelector("#ccDryTh").value);
        const activeCfg = S.getActiveCostConfig();
        const row = {
          effective_date: container.querySelector("#ccDate").value,
          processing_cost_kg: Number(container.querySelector("#ccProc").value),
          logistics_cost_kg: Number(container.querySelector("#ccLogi").value),
          interest_rate_month_pct: Number(container.querySelector("#ccInt").value),
          daily_capacity_ton: Number(container.querySelector("#ccCap").value),
          capacity_alert_pct: activeCfg.capacity_alert_pct || 30,
          default_yield_cob_pct: Number(((1 - sh / 100) * (1 - mo / 100) * 100).toFixed(1)),
          default_yield_kernel_pct: Number(((1 - mo / 100) * 100).toFixed(1)),
          base_moisture_pct: activeCfg.base_moisture_pct || 30.0,
          max_buy_moisture_pct: activeCfg.max_buy_moisture_pct || 35.0,
          notes: container.querySelector("#ccNotes").value.trim(),
          cob_shell_loss_pct: sh,
          wet_moisture_loss_pct: mo,
          dry_moisture_threshold_pct: dryTh
        };
        const existIdx = state.costConfig.findIndex(x => String(x.effective_date) === String(row.effective_date));
        if (existIdx >= 0) state.costConfig[existIdx] = row;
        else state.costConfig.unshift(row);
        S.pushToSheets("M_Cost_Config", "upsert", { keyCol: "effective_date", row });
        S.logAudit("MASTER_UPDATE", "M_Cost_Config", row.effective_date, `ตั้งค่าหักซัง ${sh}%, หักชื้น ${mo}%, ค่าอบ ${row.processing_cost_kg} ฿/กก.`);
        S.saveState();
        window.CORNOPS_APP.toast(`บันทึก M_Cost_Config (${row.effective_date}) และซิงค์ Sheets เรียบร้อย`, "success");
        render();
      });
      container.querySelectorAll(".btn-edit-cost").forEach(b => b.addEventListener("click", () => { editCostIdx = Number(b.dataset.idx); render(); }));
      container.querySelectorAll(".btn-save-cost").forEach(b => b.addEventListener("click", () => {
        const idx = Number(b.dataset.idx);
        const c = state.costConfig[idx];
        const sh = Number(container.querySelector(`.cc-shell[data-idx="${idx}"]`).value);
        const mo = Number(container.querySelector(`.cc-moist[data-idx="${idx}"]`).value);
        const dryTh = Number(container.querySelector(`.cc-dryth[data-idx="${idx}"]`).value);
        c.cob_shell_loss_pct = sh;
        c.wet_moisture_loss_pct = mo;
        c.dry_moisture_threshold_pct = dryTh;
        c.default_yield_cob_pct = Number(((1 - sh / 100) * (1 - mo / 100) * 100).toFixed(1));
        c.default_yield_kernel_pct = Number(((1 - mo / 100) * 100).toFixed(1));
        c.processing_cost_kg = Number(container.querySelector(`.cc-proc[data-idx="${idx}"]`).value);
        c.logistics_cost_kg = Number(container.querySelector(`.cc-logi[data-idx="${idx}"]`).value);
        c.interest_rate_month_pct = Number(container.querySelector(`.cc-int[data-idx="${idx}"]`).value);
        c.daily_capacity_ton = Number(container.querySelector(`.cc-cap[data-idx="${idx}"]`).value);
        c.notes = container.querySelector(`.cc-notes[data-idx="${idx}"]`).value.trim();
        S.pushToSheets("M_Cost_Config", "upsert", { keyCol: "effective_date", row: c });
        S.logAudit("MASTER_UPDATE", "M_Cost_Config", c.effective_date, `แก้ไขหักซัง ${sh}%, หักชื้น ${mo}%, ค่าอบ ${c.processing_cost_kg} ฿/กก.`);
        S.saveState();
        editCostIdx = null;
        window.CORNOPS_APP.toast(`อัปเดต M_Cost_Config (${c.effective_date}) ลง Sheets เรียบร้อย`, "success");
        render();
      }));
    }

    if (activeTab === "dry") {
      container.querySelector("#addDryForm").addEventListener("submit", e => {
        e.preventDefault();
        state.dryMethods.push({ code: container.querySelector("#dryCode").value.trim().toUpperCase(), name: container.querySelector("#dryName").value.trim(), is_active: true });
        S.logAudit("MASTER_UPDATE", "M_Dry_Methods", "ADD", "เพิ่มรูปแบบการอบใหม่ใน Master Webapp");
        S.saveState();
        window.CORNOPS_APP.toast("เพิ่มรูปแบบการอบเรียบร้อย", "success");
        render();
      });
      container.querySelectorAll(".btn-edit-dry").forEach(b => b.addEventListener("click", () => { editDryIdx = Number(b.dataset.idx); render(); }));
      container.querySelectorAll(".btn-save-dry").forEach(b => b.addEventListener("click", () => {
        const idx = Number(b.dataset.idx);
        state.dryMethods[idx].name = container.querySelector(`.d-name[data-idx="${idx}"]`).value.trim();
        state.dryMethods[idx].is_active = container.querySelector(`.d-active[data-idx="${idx}"]`).value === "1";
        S.logAudit("MASTER_UPDATE", "M_Dry_Methods", state.dryMethods[idx].code, "แก้ไขรูปแบบการอบ");
        S.saveState();
        editDryIdx = null;
        window.CORNOPS_APP.toast("บันทึกรูปแบบการอบเรียบร้อย", "success");
        render();
      }));
    }

    if (activeTab === "grades") {
      container.querySelectorAll(".btn-edit-grade").forEach(b => b.addEventListener("click", () => { editGradeIdx = Number(b.dataset.idx); render(); }));
      container.querySelectorAll(".btn-save-grade").forEach(b => b.addEventListener("click", () => {
        const idx = Number(b.dataset.idx);
        state.grades[idx].grade_name_th = container.querySelector(`.gr-name[data-idx="${idx}"]`).value.trim();
        state.grades[idx].allowed_customers = container.querySelector(`.gr-cust[data-idx="${idx}"]`).value.trim();
        state.grades[idx].min_stock_kg = Number(container.querySelector(`.gr-min[data-idx="${idx}"]`).value);
        state.grades[idx].max_stock_kg = Number(container.querySelector(`.gr-max[data-idx="${idx}"]`).value);
        S.logAudit("MASTER_UPDATE", "M_Grades", state.grades[idx].grade_code, "แก้ไขเกรดและ Min/Max Stock");
        S.saveState();
        editGradeIdx = null;
        window.CORNOPS_APP.toast(`บันทึกเกณฑ์ ${state.grades[idx].grade_code} เรียบร้อย`, "success");
        render();
      }));
    }

    if (activeTab === "customers") {
      container.querySelector("#addCustForm").addEventListener("submit", e => {
        e.preventDefault();
        state.customers.push({
          customer_id: container.querySelector("#cId").value.trim().toUpperCase(),
          customer_name: container.querySelector("#cName").value.trim(),
          credit_term_days: Number(container.querySelector("#cCredit").value),
          default_price: Number(container.querySelector("#cPrice").value),
          spec_moisture: Number(container.querySelector("#cMoist").value),
          spec_broken: Number(container.querySelector("#cBroken").value),
          spec_damaged: Number(container.querySelector("#cDamaged").value),
          spec_aflatoxin: Number(container.querySelector("#cAf").value)
        });
        S.saveState();
        window.CORNOPS_APP.toast("เพิ่มข้อมูลลูกค้าเรียบร้อย", "success");
        render();
      });
      container.querySelectorAll(".btn-edit-cust").forEach(b => b.addEventListener("click", () => { editCustIdx = Number(b.dataset.idx); render(); }));
      container.querySelectorAll(".btn-save-cust").forEach(b => b.addEventListener("click", () => {
        const idx = Number(b.dataset.idx);
        const c = state.customers[idx];
        c.customer_name = container.querySelector(`.cu-name[data-idx="${idx}"]`).value.trim();
        c.credit_term_days = Number(container.querySelector(`.cu-credit[data-idx="${idx}"]`).value);
        c.default_price = Number(container.querySelector(`.cu-price[data-idx="${idx}"]`).value);
        c.spec_moisture = Number(container.querySelector(`.cu-moist[data-idx="${idx}"]`).value);
        c.spec_broken = Number(container.querySelector(`.cu-broken[data-idx="${idx}"]`).value);
        c.spec_damaged = Number(container.querySelector(`.cu-damaged[data-idx="${idx}"]`).value);
        c.spec_aflatoxin = Number(container.querySelector(`.cu-af[data-idx="${idx}"]`).value);
        S.logAudit("MASTER_UPDATE", "M_Customers", c.customer_id, "แก้ไขข้อมูลลูกค้าและสเปกมาตรฐาน");
        S.saveState();
        editCustIdx = null;
        window.CORNOPS_APP.toast(`บันทึกข้อมูลลูกค้า ${c.customer_id} เรียบร้อย`, "success");
        render();
      }));
    }

    if (activeTab === "suppliers") {
      container.querySelector("#addSupForm").addEventListener("submit", e => {
        e.preventDefault();
        const supId = "SUP-" + String(state.suppliers.length + 1).padStart(3, "0");
        state.suppliers.push({
          supplier_id: supId,
          supplier_name: container.querySelector("#sName").value.trim(),
          supplier_type: container.querySelector("#sType").value,
          alias_names: container.querySelector("#sAlias").value.trim(),
          default_corn_type: "KERNEL",
          total_deliveries: 0,
          total_weight_kg: 0,
          is_active: true
        });
        S.saveState();
        window.CORNOPS_APP.toast(`เพิ่มผู้ขาย ${supId} เรียบร้อย`, "success");
        render();
      });
      container.querySelectorAll(".btn-edit-sup").forEach(b => b.addEventListener("click", () => { editSupIdx = Number(b.dataset.idx); render(); }));
      container.querySelectorAll(".btn-save-sup").forEach(b => b.addEventListener("click", () => {
        const idx = Number(b.dataset.idx);
        const sp = state.suppliers[idx];
        sp.supplier_name = container.querySelector(`.sp-name[data-idx="${idx}"]`).value.trim();
        sp.supplier_type = container.querySelector(`.sp-type[data-idx="${idx}"]`).value;
        sp.alias_names = container.querySelector(`.sp-alias[data-idx="${idx}"]`).value.trim();
        S.logAudit("MASTER_UPDATE", "M_Suppliers", sp.supplier_id, "แก้ไขข้อมูลผู้ขายข้าวโพด");
        S.saveState();
        editSupIdx = null;
        window.CORNOPS_APP.toast(`บันทึกข้อมูล ${sp.supplier_id} เรียบร้อย`, "success");
        render();
      }));
    }
  }

  render();
};
