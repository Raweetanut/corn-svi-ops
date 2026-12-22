// CornOps Configuration & Master Data Definitions (บจก. ส.วิริยะ)
window.CORNOPS_CONFIG = {
  appName: "ระบบจัดการข้าวโพด",
  companyName: "บริษัท ส.วิริยะ อินเตอร์เทรด จำกัด",
  footerText: "Developed by Raweetanut Aj.Por",
  // เชื่อมต่อ Google Apps Script Web App สำหรับซิงค์ข้อมูลกับ Google Sheets แบบ Real-time
  gasWebAppUrl: "https://script.google.com/macros/s/AKfycbwNFbbseasF4inxXQIejSIsDRjfziaYL65UkBvYwh-TKQisj16dla8gE7xSbmlFkIun9Q/exec",

  // 6 Roles จากตาราง M_Users พร้อมสิทธิ์การเข้าถึงหน้าจอและข้อมูล (RBAC)
  roles: {
    "ROLE-01": {
      id: "ROLE-01",
      name: "Master/Admin & Executive",
      defaultRoute: "dashboard",
      allowedRoutes: ["dashboard", "receiving", "production", "qc", "warehouse", "sales", "settings", "admin"],
      canSeeCosts: true,
      canSeeSellPrice: true,
      canSeeBuyPrice: true
    },
    "ROLE-02": {
      id: "ROLE-02",
      name: "Receiving Operator (ตาชั่ง)",
      defaultRoute: "receiving",
      allowedRoutes: ["receiving"],
      canSeeCosts: false,
      canSeeSellPrice: false,
      canSeeBuyPrice: true
    },
    "ROLE-03": {
      id: "ROLE-03",
      name: "Production Supervisor (ผลิต)",
      defaultRoute: "production",
      allowedRoutes: ["production"],
      canSeeCosts: false,
      canSeeSellPrice: false,
      canSeeBuyPrice: false
    },
    "ROLE-04": {
      id: "ROLE-04",
      name: "QC & Lab Officer (คุณภาพ)",
      defaultRoute: "qc",
      allowedRoutes: ["qc"],
      canSeeCosts: false,
      canSeeSellPrice: false,
      canSeeBuyPrice: false
    },
    "ROLE-05": {
      id: "ROLE-05",
      name: "Warehouse & Logistics (คลัง)",
      defaultRoute: "warehouse",
      allowedRoutes: ["warehouse"],
      canSeeCosts: false,
      canSeeSellPrice: false,
      canSeeBuyPrice: false
    },
    "ROLE-06": {
      id: "ROLE-06",
      name: "Sales & Ops Accounting (ขาย/บัญชี)",
      defaultRoute: "sales",
      allowedRoutes: ["sales", "dashboard"],
      canSeeCosts: false,
      canSeeSellPrice: true,
      canSeeBuyPrice: false
    }
  },

  users: [
    { user_id: "USR-01", full_name: "Raweetanut", role_id: "ROLE-01", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" },
    { user_id: "USR-02", full_name: "Araya", role_id: "ROLE-01", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" },
    { user_id: "USR-03", full_name: "Rujira", role_id: "ROLE-01", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" },
    { user_id: "USR-04", full_name: "Bell", role_id: "ROLE-01", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" },
    { user_id: "USR-05", full_name: "Max (ตาชั่ง)", role_id: "ROLE-02", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" },
    { user_id: "USR-06", full_name: "Nap (ผลิต)", role_id: "ROLE-03", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" },
    { user_id: "USR-07", full_name: "Pupe (QC/Lab)", role_id: "ROLE-04", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" },
    { user_id: "USR-08", full_name: "Suchada (คลัง)", role_id: "ROLE-05", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" },
    { user_id: "USR-09", full_name: "Oom (ขาย/บัญชี)", role_id: "ROLE-06", user_password: "1234", pin_hash: "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4" }
  ],

  grades: [
    { grade_code: "GRADE_1", grade_name_th: "ข้าวโพดคุณภาพเกรด A", allowed_customers: "Mars, Nestle, CP", min_stock_kg: 150000, max_stock_kg: 500000 },
    { grade_code: "GRADE_2", grade_name_th: "ข้าวโพดคุณภาพดี", allowed_customers: "Mix, CP", min_stock_kg: 50000, max_stock_kg: 200000 },
    { grade_code: "GRADE_3", grade_name_th: "ข้าวโพดคุณภาพทั่วไป", allowed_customers: "CP, อาหารสัตว์", min_stock_kg: 20000, max_stock_kg: 100000 }
  ],

  customers: [
    { customer_id: "CUST-MARS", customer_name: "บจก. มาร์ส เพ็ดแคร์ (ประเทศไทย)", credit_term_days: 120, default_price: 12.75, spec_moisture: 14.5, spec_broken: 6.0, spec_damaged: 3.0, spec_aflatoxin: 10 },
    { customer_id: "CUST-NESTLE", customer_name: "บจก. เนสท์เล่ (ไทย)", credit_term_days: 90, default_price: 12.80, spec_moisture: 14.5, spec_broken: 5.0, spec_damaged: 2.5, spec_aflatoxin: 10 },
    { customer_id: "CUST-CP", customer_name: "บมจ. กรุงเทพโปรดิ๊วส (CP)", credit_term_days: 7, default_price: 12.40, spec_moisture: 14.5, spec_broken: 8.0, spec_damaged: 4.0, spec_aflatoxin: 20 }
  ],

  mixFormulas: [
    { mix_formula_id: "MIX-01", formula_name: "Mars/Nestle Pure Grade 1", grade1_pct: 100, grade2_pct: 0, grade3_pct: 0 },
    { mix_formula_id: "MIX-02", formula_name: "Nestle Blend 70/30", grade1_pct: 70, grade2_pct: 30, grade3_pct: 0 },
    { mix_formula_id: "MIX-03", formula_name: "CP Standard Mix 50/50", grade1_pct: 50, grade2_pct: 50, grade3_pct: 0 }
  ],

  dryMethods: [
    { code: "DRYER", name: "เข้าเตาอบ (DRYER)", is_active: true },
    { code: "SUN_DRY", name: "ลานตากแดด (SUN_DRY)", is_active: true },
    { code: "SHELL_AND_DRY", name: "กะเทาะ + อบ (SHELL_AND_DRY)", is_active: true }
  ],

  warehouses: [
    { warehouse_id: "WH-01", warehouse_name: "โกดัง 1 (ลพบุรี)", bays: ["1", "2", "3"] },
    { warehouse_id: "WH-02", warehouse_name: "โกดัง 2 (ลานขยาย)", bays: ["4", "5", "6"] }
  ],

  // พารามิเตอร์ต้นทุนและอัตราแปลงค่า (M_Cost_Config — อ้างอิงสูตรทำงานจริง SVI)
  costConfig: [
    {
      effective_date: "2026-12-01",
      processing_cost_kg: 0.67,
      logistics_cost_kg: 0.35,
      interest_rate_month_pct: 1.00,
      daily_capacity_ton: 300,
      capacity_alert_pct: 30,
      cob_shell_loss_pct: 17.0,
      wet_moisture_loss_pct: 20.0,
      dry_moisture_threshold_pct: 15.0,
      default_yield_cob_pct: 66.4,
      default_yield_kernel_pct: 80.0,
      base_moisture_pct: 30.0,
      max_buy_moisture_pct: 35.0,
      notes: "อ้างอิงสูตรทำงานจริง SVI (หักซัง 17%, หักความชื้น 20%, เม็ดแห้ง <=15% คงเหลือ 100%)"
    }
  ]
};
