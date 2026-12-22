// CornOps State & Business Logic Engine (Fast In-Memory + LocalStorage Persistence)
(function () {
  const STORAGE_KEY = "cornops_svi_mvp_state_v1";

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function nowStamp() {
    const d = new Date();
    return d.toISOString().slice(0, 10) + " " + d.toTimeString().slice(0, 5);
  }

  function createSeedState() {
    const C = window.CORNOPS_CONFIG;
    return {
      currentUserId: null,
      users: JSON.parse(JSON.stringify(C.users)),
      dryMethods: JSON.parse(JSON.stringify(C.dryMethods)),
      grades: JSON.parse(JSON.stringify(C.grades)),
      customers: JSON.parse(JSON.stringify(C.customers)),
      mixFormulas: JSON.parse(JSON.stringify(C.mixFormulas)),
      warehouses: JSON.parse(JSON.stringify(C.warehouses)),
      costConfig: JSON.parse(JSON.stringify(C.costConfig)),
      suppliers: [
        { supplier_id: "SUP-WALKIN", supplier_name: "ทั่วไป (Walk-in เกษตรกรรายย่อย)", supplier_type: "ชาวไร่", alias_names: "ทั่วไป", default_corn_type: "KERNEL", total_deliveries: 2450, total_weight_kg: 9850000, is_active: true },
        { supplier_id: "SUP-001", supplier_name: "วิสูตร สว่างแสงทอง", supplier_type: "ชาวไร่", alias_names: "", default_corn_type: "KERNEL", total_deliveries: 142, total_weight_kg: 685400, is_active: true },
        { supplier_id: "SUP-002", supplier_name: "เอนก น่วมภัคดี", supplier_type: "ชาวไร่", alias_names: "เอนก  น่วมภัคดี", default_corn_type: "KERNEL", total_deliveries: 98, total_weight_kg: 492100, is_active: true },
        { supplier_id: "SUP-003", supplier_name: "ลานท่าข้าวชัยรุ่งเรือง", supplier_type: "พ่อค้า", alias_names: "", default_corn_type: "KERNEL", total_deliveries: 24, total_weight_kg: 384000, is_active: true }
      ],
      receiving: [
        { recv_id: "RCV-20261214-003", transaction_key: "2026121404567", ticket_no: "4567", recv_date: "2026-12-14", supplier_id: "SUP-WALKIN", supplier_name: "ทั่วไป", supplier_type: "ชาวไร่", vehicle_code: "โก้", product_code: "002", corn_type: "COB", net_weight_kg: 590, moisture_pct: 14.6, buy_price_net: 7.65, net_amount: 4526, remark_raw: "", physical_qc: "PASS", dry_method: "SHELL_AND_DRY", receiving_status: "PENDING_DRY", is_deleted: false },
        { recv_id: "RCV-20261214-004", transaction_key: "2026121404574", ticket_no: "4574", recv_date: "2026-12-14", supplier_id: "SUP-WALKIN", supplier_name: "ทั่วไป", supplier_type: "ชาวไร่", vehicle_code: "สาโรจน์", product_code: "002", corn_type: "COB", net_weight_kg: 300, moisture_pct: 21.0, buy_price_net: 7.05, net_amount: 2121, remark_raw: "", physical_qc: "PASS", dry_method: "SHELL_AND_DRY", receiving_status: "PENDING_DRY", is_deleted: false },
        { recv_id: "RCV-20261215-001", transaction_key: "2026121504600", ticket_no: "4600", recv_date: "2026-12-15", supplier_id: "SUP-WALKIN", supplier_name: "ทั่วไป", supplier_type: "ชาวไร่", vehicle_code: "แอ็ด", product_code: "002", corn_type: "COB", net_weight_kg: 260, moisture_pct: 10.0, buy_price_net: 8.15, net_amount: 2124, remark_raw: "", physical_qc: "PASS", dry_method: "SUN_DRY", receiving_status: "PENDING_DRY", is_deleted: false },
        { recv_id: "RCV-20261215-002", transaction_key: "2026121504610", ticket_no: "4610", recv_date: "2026-12-15", supplier_id: "SUP-WALKIN", supplier_name: "ทั่วไป", supplier_type: "ชาวไร่", vehicle_code: "เดชา", product_code: "003", corn_type: "KERNEL", net_weight_kg: 3830, moisture_pct: 27.0, buy_price_net: 8.50, net_amount: 32555, remark_raw: "", physical_qc: "PASS", dry_method: "DRYER", receiving_status: "PENDING_DRY", is_deleted: false },
        { recv_id: "RCV-20261215-003", transaction_key: "2026121504612", ticket_no: "4612", recv_date: "2026-12-15", supplier_id: "SUP-001", supplier_name: "วิสูตร สว่างแสงทอง", supplier_type: "ชาวไร่", vehicle_code: "82-4110", product_code: "003", corn_type: "KERNEL", net_weight_kg: 18400, moisture_pct: 28.5, buy_price_net: 8.40, net_amount: 154560, remark_raw: "28.5%", physical_qc: "PASS", dry_method: "DRYER", receiving_status: "PENDING_DRY", is_deleted: false },
        { recv_id: "RCV-20260701-001", transaction_key: "202607010247074", ticket_no: "0247074", recv_date: "2026-07-01", supplier_id: "SUP-001", supplier_name: "วิสูตร สว่างแสงทอง", supplier_type: "ชาวไร่", vehicle_code: "2603", product_code: "003", corn_type: "KERNEL", net_weight_kg: 4020, moisture_pct: 30.0, buy_price_net: 9.60, net_amount: 38592, remark_raw: "30%", physical_qc: "PASS", dry_method: "DRYER", receiving_status: "PROCESSED", is_deleted: false }
      ],
      productionWip: [
        { prod_id: "PRD-20260701-001", prod_date: "2026-07-01", recv_ids: "RCV-20260701-001", corn_type: "KERNEL", method: "DRYER", input_kg: 4020, output_kg: 3417, status: "DONE", notes: "อบเตา Dry 1", is_deleted: false },
        { prod_id: "PRD-20261214-001", prod_date: "2026-12-14", recv_ids: "RCV-20261214-001", corn_type: "KERNEL", method: "DRYER", input_kg: 24600, output_kg: 20418, status: "DONE", notes: "อบเตา Dry 2 เข้ากอง P26-03", is_deleted: false }
      ],
      fgWarehouse: [
        { pile_id: "P26-01", bay_no: "1", prod_ids: "PRD-20260701-001", storage_cap_kg: 250000, physical_remaining_kg: 180000, in_transit_kg: 16230, internal_grade: "GRADE_1", lot_cost_per_kg: 11.88, status: "READY_FOR_SALE", created_at: "2026-07-01", is_deleted: false },
        { pile_id: "P26-02", bay_no: "2", prod_ids: "PRD-20260702-001", storage_cap_kg: 200000, physical_remaining_kg: 65725, in_transit_kg: 0, internal_grade: "GRADE_2", lot_cost_per_kg: 11.45, status: "READY_FOR_SALE", created_at: "2026-07-02", is_deleted: false },
        { pile_id: "P26-03", bay_no: "3", prod_ids: "PRD-20261214-001", storage_cap_kg: 200000, physical_remaining_kg: 20418, in_transit_kg: 0, internal_grade: "GRADE_1", lot_cost_per_kg: 11.95, status: "FUMIGATING", created_at: "2026-12-14", is_deleted: false }
      ],
      qcLab: [
        { qc_id: "QC-20260702-001", qc_date: "2026-07-02 09:00", checkpoint_no: 4, ref_id: "P26-01", moisture_pct: 13.8, broken_pct: 2.1, damaged_pct: 1.2, foreign_matter_pct: 0.5, physical_appearance: "ปกติ", insects_status: "ไม่พบ", aflatoxin_a: 4.2, aflatoxin_b: 5.0, aflatoxin_c: 4.6, result: "PASS", grade: "GRADE_1", inspector: "Pupe", notes: "ผ่านเกณฑ์ Mars", is_deleted: false },
        { qc_id: "QC-20260703-001", qc_date: "2026-07-03 10:15", checkpoint_no: 4, ref_id: "P26-02", moisture_pct: 14.2, broken_pct: 5.5, damaged_pct: 2.4, foreign_matter_pct: 1.1, physical_appearance: "ปกติ", insects_status: "ไม่พบ", aflatoxin_a: 6.1, aflatoxin_b: 5.8, aflatoxin_c: 6.4, result: "PASS", grade: "GRADE_2", inspector: "Pupe", notes: "เมล็ดแตกใกล้เกณฑ์ จัดเป็นเกรด 2", is_deleted: false },
        { qc_id: "QC-20261214-001", qc_date: "2026-12-14 15:00", checkpoint_no: 4, ref_id: "P26-03", moisture_pct: 13.5, broken_pct: 1.8, damaged_pct: 0.9, foreign_matter_pct: 0.4, physical_appearance: "ปกติ", insects_status: "พบ", aflatoxin_a: 3.5, aflatoxin_b: 3.8, aflatoxin_c: 3.2, result: "PASS", grade: "GRADE_1", inspector: "Pupe", notes: "พบมอด ส่งรมยาก่อนขาย", is_deleted: false }
      ],
      fumigation: [
        { fum_id: "FUM-20261214-001", pile_id: "P26-03", start_date: "2026-12-14", open_date: "2026-12-19", chemical: "Phosphine", doc_ref: "FUM-DOC-014", status: "FUMIGATING", notes: "อบ 5 วัน เปิดกอง 19 ธ.ค." }
      ],
      salesPO: [
        { po_no: "3005472042", customer_id: "CUST-MARS", producer_id: "PROD-02", order_date: "2026-07-01", contract_end_date: "2026-12-31", delivery_type: "PARTIAL", total_qty_kg: 1000000, sell_price_kg: 12.75, credit_term_days: 120, remaining_kg: 183770, peak_ref: "PEAK-PO-001", status: "PARTIAL", is_deleted: false },
        { po_no: "4564217186", customer_id: "CUST-NESTLE", producer_id: "PROD-01", order_date: "2026-07-03", contract_end_date: "2026-12-25", delivery_type: "PARTIAL", total_qty_kg: 500000, sell_price_kg: 12.80, credit_term_days: 90, remaining_kg: 484000, peak_ref: "PEAK-PO-002", status: "PARTIAL", is_deleted: false },
        { po_no: "PO-CP-260701", customer_id: "CUST-CP", producer_id: "PROD-02", order_date: "2026-07-05", contract_end_date: "2026-12-20", delivery_type: "FULL", total_qty_kg: 300000, sell_price_kg: 12.40, credit_term_days: 7, remaining_kg: 300000, peak_ref: "PEAK-PO-003", status: "OPEN", is_deleted: false },
        { po_no: "4564288707", customer_id: "CUST-NESTLE", producer_id: "PROD-01", order_date: "2026-12-15", contract_end_date: "2027-01-15", delivery_type: "PARTIAL", total_qty_kg: 120000, sell_price_kg: 12.80, credit_term_days: 90, remaining_kg: 93230, peak_ref: "PEAK-PO-017", status: "PARTIAL", is_deleted: false }
      ],
      deliveries: [
        { ship_id: "SHP-20260701-001", ship_date: "2026-07-01", po_no: "3005472042", customer_id: "CUST-MARS", winweigh_ticket_no: "0247075", mix_formula_id: "MIX-01", pile_id: "P26-01", truck_plate: "82-3030", origin_weight_kg: 16230, dest_weight_kg: 16210, coa_no: "COA-20260701-001", delivery_status: "DELIVERED", bill_date: "2026-07-02", due_date: "2026-10-30", paid_status: "PAID", notes: "", transaction_key: "202607010247075", is_deleted: false },
        { ship_id: "SHP-20261215-004", ship_date: "2026-12-15", po_no: "4564288707", customer_id: "CUST-NESTLE", winweigh_ticket_no: "4616", mix_formula_id: "MIX-01", pile_id: "P26-01", truck_plate: "82-4004/82-4005", origin_weight_kg: 26770, dest_weight_kg: 0, coa_no: "COA-20261215-004", delivery_status: "IN_TRANSIT", bill_date: "", due_date: "", paid_status: "UNPAID", notes: "", transaction_key: "2026121504616", is_deleted: false },
        { ship_id: "SHP-20261217-001", ship_date: "2026-12-17", po_no: "3005472042", customer_id: "CUST-MARS", winweigh_ticket_no: "", mix_formula_id: "MIX-01", pile_id: "", truck_plate: "", origin_weight_kg: 16000, dest_weight_kg: 0, coa_no: "COA-20261217-001", delivery_status: "PENDING_TRUCK", bill_date: "", due_date: "", paid_status: "UNPAID", notes: "ทีมขายแจ้งคิวส่งมอบ 1 เที่ยว รถสิบล้อ", transaction_key: "REQ-20261217-001", is_deleted: false }
      ],
      stockAdjust: [
        { adj_id: "ADJ-20260715-001", adj_date: "2026-07-15", pile_id: "P26-01", adj_kg: -350, reason: "ความชื้นระเหยและฝุ่นหน้ากอง", approved_by: "USR-01", is_deleted: false }
      ],
      auditLog: [
        { log_id: "AUD-20261217-001", timestamp: "2026-12-17 08:30", user_id: "USR-04", action: "WINWEIGH_IMPORT", target_sheet: "ALL_WINWEIGH", target_id: "IMP-20261217-001", detail: "นำเข้า ซื้อสินค้า06.xlsx (3,732 แถว -> 3,362 รับซื้อ / 368 ส่งมอบ / ข้ามยกเลิก 1)", file_name: "ซื้อสินค้า06.xlsx" }
      ]
    };
  }

  let state = null;
  let txKeyIndex = new Set();

  function rebuildIndex() {
    txKeyIndex = new Set();
    state.receiving.forEach(r => { if (r.transaction_key && !r.is_deleted) txKeyIndex.add(String(r.transaction_key)); });
    state.deliveries.forEach(d => { if (d.transaction_key && !d.is_deleted) txKeyIndex.add(String(d.transaction_key)); });
  }

  function loadState() {
    const C = window.CORNOPS_CONFIG;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      state = raw ? JSON.parse(raw) : createSeedState();
    } catch (e) {
      state = createSeedState();
    }
    if (!state.users) state.users = JSON.parse(JSON.stringify(C.users));
    if (!state.dryMethods) state.dryMethods = JSON.parse(JSON.stringify(C.dryMethods));
    if (!state.grades) state.grades = JSON.parse(JSON.stringify(C.grades));
    if (!state.customers) state.customers = JSON.parse(JSON.stringify(C.customers));
    if (!state.mixFormulas) state.mixFormulas = JSON.parse(JSON.stringify(C.mixFormulas));
    if (!state.warehouses) state.warehouses = JSON.parse(JSON.stringify(C.warehouses));
    if (!state.costConfig || !state.costConfig.length) state.costConfig = JSON.parse(JSON.stringify(C.costConfig));
    rebuildIndex();
    return state;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("LocalStorage save failed", e);
    }
  }

  function getState() {
    if (!state) loadState();
    return state;
  }

  function resetDemoData() {
    state = createSeedState();
    rebuildIndex();
    saveState();
  }

  function getCurrentUser() {
    const s = getState();
    if (!s.currentUserId) return null;
    const list = s.users || window.CORNOPS_CONFIG.users;
    return list.find(u => u.user_id === s.currentUserId) || null;
  }

  function getCurrentRole() {
    const u = getCurrentUser();
    if (!u) return window.CORNOPS_CONFIG.roles["ROLE-01"];
    return window.CORNOPS_CONFIG.roles[u.role_id];
  }

  function setCurrentUser(userId) {
    getState().currentUserId = userId;
    saveState();
  }

  async function sha256Hex(text) {
    if (!window.crypto || !window.crypto.subtle) return text;
    const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }

  // ตรวจสอบ Login ด้วย user_id หรือ full_name และรองรับทั้ง user_password และ pin_hash
  async function authenticateUser(identifier, secret) {
    const s = getState();
    const list = s.users || window.CORNOPS_CONFIG.users;
    const idNorm = String(identifier || "").trim().toLowerCase();
    const secStr = String(secret || "").trim();
    if (!idNorm || !secStr) return { ok: false, error: "กรุณากรอกรหัสผู้ใช้และรหัสผ่าน / PIN" };

    const user = list.find(u =>
      String(u.user_id || "").toLowerCase() === idNorm ||
      String(u.full_name || "").toLowerCase().startsWith(idNorm) ||
      String(u.full_name || "").toLowerCase() === idNorm
    );
    if (!user) return { ok: false, error: "ไม่พบบัญชีผู้ใช้งานนี้ในระบบ" };

    const secHash = await sha256Hex(secStr);
    const matchPwd = user.user_password !== undefined && String(user.user_password) === secStr;
    const matchPinRaw = user.pin_hash !== undefined && String(user.pin_hash) === secStr;
    const matchPinHash = user.pin_hash !== undefined && String(user.pin_hash).toLowerCase() === secHash.toLowerCase();

    if (matchPwd || matchPinRaw || matchPinHash) {
      s.currentUserId = user.user_id;
      saveState();
      return { ok: true, user };
    }
    return { ok: false, error: "รหัสผ่านหรือ PIN ไม่ถูกต้อง" };
  }

  function logoutUser() {
    getState().currentUserId = null;
    saveState();
  }

  function toBangkokDate(val) {
    if (!val) return "";
    const s = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    if (s.includes("T")) {
      const d = new Date(s);
      if (!isNaN(d.getTime())) {
        // แปลงเป็นเวลาไทย UTC+7 เพื่อไม่ให้วันถอยหลัง 1 วัน
        const bkk = new Date(d.getTime() + 7 * 3600 * 1000);
        return bkk.toISOString().slice(0, 10);
      }
    }
    return s.slice(0, 10);
  }

  function fmtDateTH(val) {
    const iso = toBangkokDate(val);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return val || "-";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  function isKernel(val) {
    return /KERNEL|เมล็ด|เม็ด|003/i.test(String(val || ""));
  }

  function isCob(val) {
    return /COB|ฝัก|002/i.test(String(val || ""));
  }

  function cornTypeTH(val) {
    if (isCob(val)) return "ข้าวโพดฝัก";
    if (isKernel(val)) return "ข้าวโพดเม็ด";
    return val || "-";
  }

  // ดึงข้อมูลจริงทั้งหมดจาก Google Sheets ผ่าน GAS Web App URL
  async function syncFromSheets() {
    const url = window.CORNOPS_CONFIG.gasWebAppUrl;
    if (!url) return { ok: false, error: "ยังไม่ได้ตั้งค่า gasWebAppUrl ใน config.js" };
    const res = await fetch(`${url}?action=bootstrap`);
    const json = await res.json();
    if (!json.ok || !json.data) return { ok: false, error: json.error || "ดึงข้อมูลจาก Sheets ไม่สำเร็จ" };

    const d = json.data;
    const s = getState();
    if (d.M_Users && d.M_Users.length) s.users = d.M_Users;
    if (d.M_Suppliers && d.M_Suppliers.length) s.suppliers = d.M_Suppliers;
    if (d.M_Grades && d.M_Grades.length) s.grades = d.M_Grades;
    if (d.M_Customers && d.M_Customers.length) s.customers = d.M_Customers;
    if (d.M_Mix_Formulas && d.M_Mix_Formulas.length) s.mixFormulas = d.M_Mix_Formulas;
    if (d.M_Cost_Config && d.M_Cost_Config.length) {
      s.costConfig = d.M_Cost_Config.map(c => {
        const shellLoss = Number(c.cob_shell_loss_pct !== undefined && c.cob_shell_loss_pct !== "" ? c.cob_shell_loss_pct : 17.0);
        const moistLoss = Number(c.wet_moisture_loss_pct !== undefined && c.wet_moisture_loss_pct !== "" ? c.wet_moisture_loss_pct : 20.0);
        const dryThresh = Number(c.dry_moisture_threshold_pct !== undefined && c.dry_moisture_threshold_pct !== "" ? c.dry_moisture_threshold_pct : 15.0);
        return {
          ...c,
          effective_date: toBangkokDate(c.effective_date),
          processing_cost_kg: Number(c.processing_cost_kg || 0),
          logistics_cost_kg: Number(c.logistics_cost_kg || 0),
          interest_rate_month_pct: Number(c.interest_rate_month_pct || 0),
          daily_capacity_ton: Number(c.daily_capacity_ton || 300),
          capacity_alert_pct: Number(c.capacity_alert_pct || 30),
          cob_shell_loss_pct: shellLoss,
          wet_moisture_loss_pct: moistLoss,
          dry_moisture_threshold_pct: dryThresh,
          default_yield_cob_pct: Number(((1 - shellLoss / 100) * (1 - moistLoss / 100) * 100).toFixed(1)),
          default_yield_kernel_pct: Number(((1 - moistLoss / 100) * 100).toFixed(1)),
          base_moisture_pct: Number(c.base_moisture_pct || 30.0),
          max_buy_moisture_pct: Number(c.max_buy_moisture_pct || 35.0)
        };
      });
    }
    if (d.T_Receiving && d.T_Receiving.length) {
      s.receiving = d.T_Receiving.map(r => ({
        ...r,
        recv_date: toBangkokDate(r.recv_date),
        net_weight_kg: Number(r.net_weight_kg || 0),
        moisture_pct: Number(r.moisture_pct || 0),
        buy_price_net: Number(r.buy_price_net || 0),
        net_amount: Number(r.net_amount || 0),
        is_deleted: r.is_deleted === true || String(r.is_deleted).toUpperCase() === "TRUE"
      }));
    }
    if (d.T_Production_WIP && d.T_Production_WIP.length) {
      s.productionWip = d.T_Production_WIP.map(p => ({
        ...p,
        prod_date: toBangkokDate(p.prod_date),
        input_kg: Number(p.input_kg || 0),
        output_kg: p.output_kg ? Number(p.output_kg) : null,
        is_deleted: p.is_deleted === true || String(p.is_deleted).toUpperCase() === "TRUE"
      }));
    }
    if (d.T_FG_WH && d.T_FG_WH.length) {
      s.fgWarehouse = d.T_FG_WH.map(p => ({
        ...p,
        created_at: toBangkokDate(p.created_at),
        storage_cap_kg: Number(p.storage_cap_kg || p.storage_cap || p.est_weight_kg || 0),
        physical_remaining_kg: Number(p.physical_remaining_kg || 0),
        in_transit_kg: Number(p.in_transit_kg || 0),
        lot_cost_per_kg: Number(p.lot_cost_per_kg || 0),
        is_deleted: p.is_deleted === true || String(p.is_deleted).toUpperCase() === "TRUE"
      }));
    }
    if (d.T_QC_Lab && d.T_QC_Lab.length) {
      s.qcLab = d.T_QC_Lab.map(q => ({
        ...q,
        qc_date: toBangkokDate(q.qc_date),
        is_deleted: q.is_deleted === true || String(q.is_deleted).toUpperCase() === "TRUE"
      }));
    }
    if (d.T_Fumigation && d.T_Fumigation.length) s.fumigation = d.T_Fumigation;
    if (d.T_Sales_PO && d.T_Sales_PO.length) {
      s.salesPO = d.T_Sales_PO.map(po => ({
        ...po,
        order_date: toBangkokDate(po.order_date),
        contract_end_date: toBangkokDate(po.contract_end_date),
        total_qty_kg: Number(po.total_qty_kg || 0),
        remaining_kg: Number(po.remaining_kg || 0),
        sell_price_kg: Number(po.sell_price_kg || 0),
        is_deleted: po.is_deleted === true || String(po.is_deleted).toUpperCase() === "TRUE"
      }));
    }
    if (d.T_Deliveries && d.T_Deliveries.length) {
      const poCustMap = {};
      (s.salesPO || []).forEach(po => { poCustMap[String(po.po_no)] = po.customer_id; });
      s.deliveries = d.T_Deliveries.map(dl => ({
        ...dl,
        ship_date: toBangkokDate(dl.ship_date),
        customer_id: dl.customer_id || poCustMap[String(dl.po_no || "")] || "",
        winweigh_ticket_no: dl.winweigh_ticket_no || dl.winweigh_no || "",
        origin_weight_kg: Number(dl.origin_weight_kg || 0),
        dest_weight_kg: Number(dl.dest_weight_kg || 0),
        is_deleted: dl.is_deleted === true || String(dl.is_deleted).toUpperCase() === "TRUE"
      }));
    }
    if (d.T_Stock_Adjust && d.T_Stock_Adjust.length) s.stockAdjust = d.T_Stock_Adjust;
    if (d.SYS_Audit_Log && d.SYS_Audit_Log.length) s.auditLog = d.SYS_Audit_Log;

    rebuildIndex();
    saveState();
    return { ok: true };
  }

  function pushToSheets(sheet, op, payload) {
    const url = window.CORNOPS_CONFIG.gasWebAppUrl;
    if (!url) return;
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ sheet, op, ...payload })
    }).catch(err => console.warn("Sheets sync error:", err));
  }

  function logAudit(action, targetSheet, targetId, detail, fileName = "") {
    const s = getState();
    const u = getCurrentUser();
    s.auditLog.unshift({
      log_id: "AUD-" + Date.now().toString().slice(-8),
      timestamp: nowStamp(),
      user_id: u.user_id,
      action,
      target_sheet: targetSheet,
      target_id: targetId,
      detail,
      file_name: fileName
    });
    if (s.auditLog.length > 300) s.auditLog.length = 300;
    saveState();
  }

  // Business Rule Calculators
  function getActiveCostConfig() {
    const s = getState();
    const list = s.costConfig && s.costConfig.length ? s.costConfig : window.CORNOPS_CONFIG.costConfig;
    const sorted = [...list].sort((a, b) => String(b.effective_date || "").localeCompare(String(a.effective_date || "")));
    const c = sorted[0] || {};
    const shellLoss = Number(c.cob_shell_loss_pct !== undefined && c.cob_shell_loss_pct !== "" ? c.cob_shell_loss_pct : 17.0);
    const moistLoss = Number(c.wet_moisture_loss_pct !== undefined && c.wet_moisture_loss_pct !== "" ? c.wet_moisture_loss_pct : 20.0);
    const dryThresh = Number(c.dry_moisture_threshold_pct !== undefined && c.dry_moisture_threshold_pct !== "" ? c.dry_moisture_threshold_pct : 15.0);
    return {
      effective_date: c.effective_date || todayISO(),
      processing_cost_kg: Number(c.processing_cost_kg || 0.67),
      logistics_cost_kg: Number(c.logistics_cost_kg || 0.35),
      interest_rate_month_pct: Number(c.interest_rate_month_pct || 1.0),
      daily_capacity_ton: Number(c.daily_capacity_ton || 300),
      capacity_alert_pct: Number(c.capacity_alert_pct || 30),
      cob_shell_loss_pct: shellLoss,
      wet_moisture_loss_pct: moistLoss,
      dry_moisture_threshold_pct: dryThresh,
      default_yield_cob_pct: Number(((1 - shellLoss / 100) * (1 - moistLoss / 100) * 100).toFixed(1)),
      default_yield_kernel_pct: Number(((1 - moistLoss / 100) * 100).toFixed(1)),
      base_moisture_pct: Number(c.base_moisture_pct || 30.0),
      max_buy_moisture_pct: Number(c.max_buy_moisture_pct || 35.0),
      notes: c.notes || ""
    };
  }

  // แปลงน้ำหนักดิบเป็นน้ำหนักเม็ดแห้งพร้อมขาย (Dry Equivalent kg) + ต้นทุนสุทธิเข้าคลังตามรูปแบบข้าวโพด 3 ประเภท
  function calcDryEquiv(recvRow) {
    const cfg = getActiveCostConfig();
    const wt = Number(recvRow.net_weight_kg || 0);
    const amt = Number(recvRow.net_amount || 0);
    const overhead = Number(cfg.processing_cost_kg || 0);
    if (wt <= 0) {
      return {
        rawKg: 0, afterShellKg: 0, dryKg: 0, yieldPct: 0,
        formType: "EMPTY", formNameTH: "-", modeLabel: "-",
        rmCostPerDryKg: 0, overheadPerKg: overhead, totalUnitCostKg: 0, totalLotCostThb: 0
      };
    }

    const shellRate = cfg.cob_shell_loss_pct / 100;
    const moistRate = cfg.wet_moisture_loss_pct / 100;

    let afterShellKg = wt;
    let dryKg = wt;
    let formType = "DRY_KERNEL";
    let formNameTH = "ข้าวโพดเม็ดแห้ง";
    let modeLabel = "เม็ดแห้ง (100% + โสหุ้ย)";

    if (isCob(recvRow.corn_type)) {
      afterShellKg = wt - Math.round(wt * shellRate);
      dryKg = afterShellKg - Math.round(afterShellKg * moistRate);
      formType = "COB";
      formNameTH = "ข้าวโพดฝัก";
      modeLabel = `ฝัก (หักซัง ${cfg.cob_shell_loss_pct}% + ลดชื้น ${cfg.wet_moisture_loss_pct}% + โสหุ้ย ${overhead.toFixed(2)})`;
    } else {
      const moist = Number(recvRow.moisture_pct || 0);
      const supName = String(recvRow.supplier_name || "");
      const isPuaDry = /ปั๊ว|ปั้ว/i.test(supName) || (moist > 0 && moist <= cfg.dry_moisture_threshold_pct);
      if (!isPuaDry) {
        dryKg = Math.round(wt * (1 - moistRate));
        formType = "WET_KERNEL";
        formNameTH = "ข้าวโพดเม็ดชื้น";
        modeLabel = `เม็ดชื้น (ลดชื้น ${cfg.wet_moisture_loss_pct}% + โสหุ้ย ${overhead.toFixed(2)})`;
      }
    }

    const yieldPct = (dryKg / wt) * 100;
    const rmCostPerDryKg = dryKg > 0 ? amt / dryKg : 0;
    const totalUnitCostKg = dryKg > 0 ? rmCostPerDryKg + overhead : 0;
    const totalLotCostThb = amt + dryKg * overhead;

    return {
      rawKg: wt,
      afterShellKg,
      dryKg,
      yieldPct,
      formType,
      formNameTH,
      modeLabel,
      rmCostPerDryKg,
      overheadPerKg: overhead,
      totalUnitCostKg,
      totalLotCostThb
    };
  }

  // คำนวณต้นทุนเฉลี่ยถ่วงน้ำหนักในคลัง (แยกตาม 3 รูปแบบ: ฝัก / เม็ดชื้น / เม็ดแห้ง + รวมทั้งหมด)
  function calcWeightedRMCost(recvRows) {
    const cfg = getActiveCostConfig();
    const overhead = Number(cfg.processing_cost_kg || 0);
    let totalRawKg = 0;
    let totalDryKg = 0;
    let totalAmount = 0;
    let totalOverheadThb = 0;

    const byForm = {
      COB: { formNameTH: "ข้าวโพดฝัก", count: 0, rawKg: 0, dryKg: 0, buyAmt: 0, overheadThb: 0 },
      WET_KERNEL: { formNameTH: "ข้าวโพดเม็ดชื้น", count: 0, rawKg: 0, dryKg: 0, buyAmt: 0, overheadThb: 0 },
      DRY_KERNEL: { formNameTH: "ข้าวโพดเม็ดแห้ง", count: 0, rawKg: 0, dryKg: 0, buyAmt: 0, overheadThb: 0 }
    };

    (recvRows || []).forEach(r => {
      const wt = Number(r.net_weight_kg || 0);
      const amt = Number(r.net_amount || 0);
      if (wt <= 0) return;
      const eq = calcDryEquiv(r);
      const ovThb = eq.dryKg * overhead;
      totalRawKg += wt;
      totalDryKg += eq.dryKg;
      totalAmount += amt;
      totalOverheadThb += ovThb;

      const bucket = byForm[eq.formType];
      if (bucket) {
        bucket.count += 1;
        bucket.rawKg += wt;
        bucket.dryKg += eq.dryKg;
        bucket.buyAmt += amt;
        bucket.overheadThb += ovThb;
      }
    });

    const formBreakdown = Object.keys(byForm).map(k => {
      const b = byForm[k];
      const rmPerKg = b.dryKg > 0 ? b.buyAmt / b.dryKg : 0;
      const totalPerKg = b.dryKg > 0 ? (b.buyAmt + b.overheadThb) / b.dryKg : 0;
      return { ...b, formType: k, rmPerKg, overheadPerKg: overhead, totalPerKg };
    });

    const rmCostPerKg = totalDryKg > 0 ? totalAmount / totalDryKg : 0;
    const totalFgCostPerKg = totalDryKg > 0 ? (totalAmount + totalOverheadThb) / totalDryKg : 0;
    return {
      totalRawKg,
      totalDryKg,
      totalAmount,
      totalOverheadThb,
      totalInventoryCostThb: totalAmount + totalOverheadThb,
      rmCostPerKg,
      processingCostPerKg: overhead,
      totalFgCostPerKg,
      formBreakdown
    };
  }

  function calcYieldPct(prod) {
    return prod.input_kg > 0 ? (prod.output_kg / prod.input_kg) * 100 : 0;
  }

  function calcAvailableKg(pile) {
    return Math.max(0, (pile.physical_remaining_kg || 0) - (pile.in_transit_kg || 0));
  }

  function calcAflatoxinAvg(qc) {
    const vals = [qc.aflatoxin_a, qc.aflatoxin_b, qc.aflatoxin_c].filter(v => typeof v === "number" && !isNaN(v));
    if (!vals.length) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }

  function calcPOAlert(po) {
    if (po.status === "CLOSED") return { label: "CLOSED", cls: "badge-gray", daysLeft: 0, pct: 100 };
    const pct = po.total_qty_kg > 0 ? ((po.total_qty_kg - po.remaining_kg) / po.total_qty_kg) * 100 : 0;
    const today = new Date(todayISO());
    const end = po.contract_end_date ? new Date(po.contract_end_date) : null;
    const daysLeft = end ? Math.ceil((end - today) / (1000 * 60 * 60 * 24)) : 999;

    if (daysLeft < 0) return { label: "OVERDUE", cls: "badge-red", daysLeft, pct };
    if (daysLeft <= 15) return { label: "EXPIRING_SOON", cls: "badge-orange", daysLeft, pct };
    if (pct >= 80) return { label: "RENEW_SOON", cls: "badge-gold", daysLeft, pct };
    return { label: "NORMAL", cls: "badge-green", daysLeft, pct };
  }

  // Fast CSV Parser & WinWeigh Smart Cleaner
  function parseCSVLine(line) {
    const res = [];
    let cur = "", inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        res.push(cur); cur = "";
      } else {
        cur += ch;
      }
    }
    res.push(cur);
    return res;
  }

  function normalizeDateStr(val) {
    if (!val) return todayISO();
    const s = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const num = Number(s);
    if (!isNaN(num) && num > 20000) {
      const utc = new Date(Math.round((num - 25569) * 86400 * 1000));
      return utc.toISOString().slice(0, 10);
    }
    return todayISO();
  }

  function parseAndCleanWinWeighRows(rawObjects) {
    const s = getState();
    const preview = {
      totalRows: rawObjects.length,
      newReceiving: [],
      newDeliveries: [],
      skippedDuplicates: 0,
      anomalies: []
    };
    const seenInBatch = new Set();

    rawObjects.forEach(r => {
      const txKey = String(r.TransactionKey || "").trim();
      if (!txKey) return;
      if (txKeyIndex.has(txKey) || seenInBatch.has(txKey)) {
        preview.skippedDuplicates++;
        return;
      }
      seenInBatch.add(txKey);

      const typeCode = String(r.TransactionTypeCode || "").trim();
      const weight = Number(r.cTradingWeight || 0);
      const remark = String(r.Remark1 || "").trim();

      if (weight <= 0 || remark.includes("ยกเลิก")) {
        preview.anomalies.push({ txKey, reason: "ข้ามรายการยกเลิก / น้ำหนัก 0" });
        return;
      }

      const dateStr = normalizeDateStr(r.OutboundDate || r.InboundDate);
      const prodCode = String(r.ProductCode || "").trim();
      const custName = String(r.CustomerName || "").trim();
      const isMiscodedSale = typeCode !== "21" && prodCode === "003-62" && /มาร์ส|เนสท์เล่|ซีพี|Mars|Nestle|CP/i.test(custName);

      if (typeCode === "21" || isMiscodedSale) {
        if (isMiscodedSale) preview.anomalies.push({ txKey, reason: "ย้ายรายการขายลงรหัส 11 ผิด -> จัดส่ง" });
        const poMatch = remark.match(/\b(3005\d+|4564\d+)\b/);
        preview.newDeliveries.push({
          ship_id: "SHP-" + dateStr.replace(/-/g, "") + "-" + String(preview.newDeliveries.length + 1).padStart(3, "0"),
          ship_date: dateStr,
          po_no: poMatch ? poMatch[1] : "",
          winweigh_ticket_no: String(r.TicketCode || "").trim(),
          mix_formula_id: /Dry\s*2/i.test(remark) ? "MIX-02" : "MIX-01",
          pile_id: "P26-01",
          truck_plate: String(r.VehicleCode || "").trim(),
          origin_weight_kg: Math.round(weight),
          dest_weight_kg: 0,
          coa_no: "COA-" + txKey.slice(-6),
          delivery_status: "DELIVERED",
          bill_date: "",
          due_date: "",
          paid_status: "UNPAID",
          transaction_key: txKey,
          is_deleted: false
        });
        return;
      }

      // Inbound (11 / 111)
      let moisture = Number(r.Moisture || 0);
      let remarkOut = remark;
      if (moisture < 0) {
        preview.anomalies.push({ txKey, reason: `ความชื้นติดลบ (${moisture}) -> ปรับเป็น 0` });
        moisture = 0;
        remarkOut += " [Flag: Moisture<0]";
      } else if (moisture === 0) {
        const mMatch = remark.match(/(\d+(?:\.\d+)?)\s*%/);
        if (mMatch) moisture = Number(mMatch[1]);
      }

      let price = Number(r.Price || 0);
      const netAmt = Number(r.cNetAmount || 0);
      if (price > 50 && weight > 0) {
        const oldP = price;
        price = Number((netAmt / weight).toFixed(2));
        preview.anomalies.push({ txKey, reason: `แก้ราคาผิดปกติ ${oldP} -> ${price} บาท/กก.` });
        remarkOut += ` [Auto-fixed Price from ${oldP}]`;
      } else if (price <= 0) {
        preview.anomalies.push({ txKey, reason: "ราคาเป็น 0 (ติด Flag ตรวจสอบ)" });
        remarkOut += " [Flag: Price=0]";
      }

      const normSup = custName.replace(/\s+/g, " ").trim() || "ทั่วไป";
      const matchedSup = s.suppliers.find(sp => sp.supplier_name === normSup || (sp.alias_names || "").split(",").map(x => x.trim()).includes(normSup));
      const supplierId = normSup === "ทั่วไป" ? "SUP-WALKIN" : (matchedSup ? matchedSup.supplier_id : "PENDING_SUP");

      const prodNameRaw = String(r.ProductName || "").trim();
      let normalizedCornType = "ข้าวโพดเม็ด";
      if (/ฝัก/i.test(prodNameRaw) || prodCode === "002" || prodCode === "2") {
        normalizedCornType = "ข้าวโพดฝัก";
      } else if (/เม็ด|เมล็ด/i.test(prodNameRaw) || prodCode === "003" || prodCode === "3") {
        normalizedCornType = "ข้าวโพดเม็ด";
      } else if (prodNameRaw) {
        normalizedCornType = prodNameRaw;
      }

      preview.newReceiving.push({
        recv_id: "RCV-" + dateStr.replace(/-/g, "") + "-" + String(preview.newReceiving.length + 1).padStart(3, "0"),
        transaction_key: txKey,
        ticket_no: String(r.TicketCode || "").trim(),
        recv_date: dateStr,
        supplier_id: supplierId,
        supplier_name: normSup,
        supplier_type: typeCode === "111" ? "พ่อค้า" : "ชาวไร่",
        vehicle_code: String(r.VehicleCode || "").trim(),
        product_code: prodCode,
        corn_type: normalizedCornType,
        net_weight_kg: Math.round(weight),
        moisture_pct: moisture,
        buy_price_net: price,
        net_amount: Math.round(netAmt),
        remark_raw: remarkOut.trim(),
        physical_qc: "PASS",
        receiving_status: "PENDING_DRY",
        is_deleted: false
      });
    });

    return preview;
  }

  function commitWinWeighPreview(preview, fileName) {
    const s = getState();
    let autoAddedSups = 0;

    preview.newReceiving.forEach(r => {
      // กรณีมีรายชื่อผู้ขายใหม่จาก WinWeigh ให้เพิ่มเข้า M_Suppliers อัตโนมัติ (V03)
      let sup = s.suppliers.find(sp =>
        sp.supplier_id === r.supplier_id ||
        sp.supplier_name === r.supplier_name ||
        (sp.alias_names || "").split(",").map(x => x.trim()).includes(r.supplier_name)
      );
      if (!sup && r.supplier_name && r.supplier_name !== "ทั่วไป") {
        const newSupId = "SUP-" + String(s.suppliers.length + 1).padStart(3, "0");
        sup = {
          supplier_id: newSupId,
          supplier_name: r.supplier_name,
          supplier_type: r.supplier_type || "ชาวไร่",
          alias_names: "",
          default_corn_type: r.corn_type || "KERNEL",
          total_deliveries: 0,
          total_weight_kg: 0,
          is_active: true
        };
        s.suppliers.push(sup);
        autoAddedSups++;
      }
      if (sup) {
        r.supplier_id = sup.supplier_id;
        sup.total_deliveries = (sup.total_deliveries || 0) + 1;
        sup.total_weight_kg = (sup.total_weight_kg || 0) + (r.net_weight_kg || 0);
      }
      s.receiving.unshift(r);
    });

    preview.newDeliveries.forEach(d => s.deliveries.unshift(d));
    rebuildIndex();
    const impId = "IMP-" + Date.now().toString().slice(-6);
    const stamp = nowStamp();
    const uid = (getCurrentUser() && getCurrentUser().user_id) || "USR-05";
    logAudit(
      "WINWEIGH_IMPORT",
      "T_Receiving / T_Deliveries",
      impId,
      `นำเข้า ${preview.newReceiving.length} รับซื้อ, ${preview.newDeliveries.length} ส่งมอบ, เพิ่มผู้ขายใหม่ ${autoAddedSups} ราย (ข้ามซ้ำ ${preview.skippedDuplicates}, Flag ${preview.anomalies.length})`,
      fileName
    );
    // ซิงค์ข้อมูลที่นำเข้าใหม่ขึ้น Google Sheets ทันที
    if (preview.newReceiving.length) {
      pushToSheets("T_Receiving", "append", {
        rows: preview.newReceiving.map(r => ({
          ...r,
          created_at: stamp, created_by: uid, updated_at: stamp, updated_by: uid, import_batch_id: impId
        }))
      });
    }
    if (preview.newDeliveries.length) {
      pushToSheets("T_Deliveries", "append", {
        rows: preview.newDeliveries.map(d => ({
          ...d,
          winweigh_no: d.winweigh_ticket_no || "",
          created_at: stamp, created_by: uid, updated_at: stamp, updated_by: uid
        }))
      });
    }
    saveState();
  }

  // Formatters
  function fmtNum(n) {
    return Number(n || 0).toLocaleString("th-TH");
  }

  function fmtMoney(n, allowed = true) {
    if (!allowed) return "••• (จำกัดสิทธิ์)";
    return Number(n || 0).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  window.CORNOPS_STATE = {
    getState,
    saveState,
    resetDemoData,
    getCurrentUser,
    getCurrentRole,
    setCurrentUser,
    authenticateUser,
    logoutUser,
    syncFromSheets,
    pushToSheets,
    logAudit,
    getActiveCostConfig,
    calcDryEquiv,
    calcWeightedRMCost,
    calcYieldPct,
    calcAvailableKg,
    calcAflatoxinAvg,
    calcPOAlert,
    parseCSVLine,
    parseAndCleanWinWeighRows,
    commitWinWeighPreview,
    fmtNum,
    fmtMoney,
    fmtDateTH,
    toBangkokDate,
    isKernel,
    isCob,
    cornTypeTH,
    todayISO,
    nowStamp
  };
})();
