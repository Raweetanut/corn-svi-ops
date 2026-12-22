// CornOps Main Application Controller (Real Login, RBAC, Collapsible Sidebar, Sheets Sync)
(function () {
  const S = window.CORNOPS_STATE;
  const C = window.CORNOPS_CONFIG;

  const MENU_ITEMS = [
    { id: "dashboard", label: "Dashboard & Stockcard", icon: "📊", desc: "ภาพรวม KPI, Stockcard รายเกรด และแจ้งเตือนสัญญา" },
    { id: "receiving", label: "รับซื้อ / ตาชั่ง", icon: "⚖️", desc: "Smart WinWeigh Import และรายการรับซื้อหน้าลาน" },
    { id: "production", label: "ผลิต / เตาอบ WIP", icon: "🔥", desc: "คิวรออบลดความชื้นและคำนวณ % Yield" },
    { id: "qc", label: "QC Lab & COA", icon: "🔬", desc: "ตรวจคุณภาพ 4 จุด, Aflatoxin และออกใบ COA" },
    { id: "warehouse", label: "คลัง FG & จัดส่ง", icon: "🏭", desc: "ผังเบย์/กอง, รมยา, ปิดกอง และปล่อยรถส่งสินค้า" },
    { id: "sales", label: "ขาย PO & วางบิล", icon: "📑", desc: "สัญญาขาย, แจ้งเตือนต่อสัญญา และปิดรับชำระ" },
    { id: "settings", label: "ตั้งค่า Master", icon: "🛠️", desc: "แก้ไข-เพิ่มเติมข้อมูลชุด Master บน Webapp จุดเดียว" },
    { id: "admin", label: "User & Log", icon: "⚙️", desc: "สิทธิ์ผู้ใช้งาน 6 ทีม และประวัติกลาง SYS_Audit_Log" }
  ];

  let currentRoute = null;

  function toast(msg, type = "info") {
    const box = document.getElementById("toastContainer");
    if (!box) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function getBadgeCount(routeId) {
    const st = S.getState();
    if (routeId === "production") {
      return st.receiving.filter(r => !r.is_deleted && r.receiving_status === "PENDING_DRY").length;
    }
    if (routeId === "warehouse") {
      return st.deliveries.filter(d => !d.is_deleted && d.delivery_status === "PENDING_TRUCK").length;
    }
    if (routeId === "sales") {
      return st.salesPO.filter(po => {
        if (po.is_deleted || po.status === "CLOSED") return false;
        const a = S.calcPOAlert(po);
        return a.label === "EXPIRING_SOON" || a.label === "RENEW_SOON" || a.label === "OVERDUE";
      }).length;
    }
    return 0;
  }

  function renderLoginScreen() {
    const loginEl = document.getElementById("loginScreen");
    const shellEl = document.getElementById("appShell");
    shellEl.style.display = "none";
    loginEl.style.display = "block";

    const users = S.getState().users || C.users;
    loginEl.innerHTML = `
      <div class="login-screen">
        <div class="login-card">
          <div class="login-brand">
            <div class="logo">🌽</div>
            <h1>ระบบจัดการข้าวโพด</h1>
            <p>${C.companyName}</p>
          </div>

          <form id="loginForm">
            <div class="form-field" style="margin-bottom:12px">
              <label>รหัสพนักงาน หรือ ชื่อผู้ใช้งาน</label>
              <input type="text" id="loginUser" class="input" placeholder="เช่น USR-01 หรือ Max" required autofocus>
            </div>
            <div class="form-field" style="margin-bottom:16px">
              <label>รหัสผ่าน (Password) หรือ PIN</label>
              <input type="password" id="loginPass" class="input" placeholder="กรอกรหัสผ่าน หรือ PIN (เช่น 1234)" required>
            </div>
            <div id="loginError" style="color:var(--red-600);font-size:12.5px;margin-bottom:10px;display:none"></div>
            <button type="submit" class="btn btn-primary" style="width:100%;justify-content:center;padding:10px">เข้าสู่ระบบ</button>
          </form>

          <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border-light);font-size:12px;color:var(--text-muted)">
            <div style="font-weight:600;margin-bottom:6px;color:var(--navy-900)">คลิกเลือกบัญชีทดสอบด่วน (รหัส/PIN: 1234):</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${users.map(u => `<button type="button" class="btn btn-outline btn-sm quick-login" data-uid="${u.user_id}" style="font-size:11px;padding:3px 8px">${u.user_id} ${u.full_name}</button>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    loginEl.querySelectorAll(".quick-login").forEach(b => {
      b.addEventListener("click", () => {
        loginEl.querySelector("#loginUser").value = b.dataset.uid;
        loginEl.querySelector("#loginPass").value = "1234";
      });
    });

    loginEl.querySelector("#loginForm").addEventListener("submit", async e => {
      e.preventDefault();
      const uid = loginEl.querySelector("#loginUser").value;
      const pwd = loginEl.querySelector("#loginPass").value;
      const res = await S.authenticateUser(uid, pwd);
      if (!res.ok) {
        const errEl = loginEl.querySelector("#loginError");
        errEl.textContent = res.error;
        errEl.style.display = "block";
        return;
      }
      currentRoute = S.getCurrentRole().defaultRoute;
      S.logAudit("LOGIN", "M_Users", res.user.user_id, `เข้าสู่ระบบ (${res.user.role_id})`);
      toast(`ยินดีต้อนรับ ${res.user.full_name}`, "success");
      renderApp();
    });
  }

  function renderSidebar() {
    const user = S.getCurrentUser();
    const role = S.getCurrentRole();
    const navEl = document.getElementById("sidebarNav");
    const visibleItems = MENU_ITEMS.filter(m => role.allowedRoutes.includes(m.id));

    navEl.innerHTML = `
      <div class="sidebar-section-title">เมนูการทำงาน (${role.id})</div>
      ${visibleItems.map(m => {
        const count = getBadgeCount(m.id);
        return `
          <button class="nav-item ${currentRoute === m.id ? "active" : ""}" data-route="${m.id}" title="${m.label}">
            <span class="nav-icon">${m.icon}</span>
            <span class="nav-label">${m.label}</span>
            ${count > 0 ? `<span class="nav-badge">${count}</span>` : ""}
          </button>
        `;
      }).join("")}
    `;

    navEl.querySelectorAll(".nav-item").forEach(btn => {
      btn.addEventListener("click", () => {
        currentRoute = btn.dataset.route;
        renderApp();
      });
    });

    document.getElementById("userAvatar").textContent = user.full_name.slice(0, 2).toUpperCase();
    document.getElementById("userName").textContent = user.full_name;
    document.getElementById("userRole").textContent = role.name;
  }

  function renderTopbar() {
    const user = S.getCurrentUser();
    const role = S.getCurrentRole();
    const item = MENU_ITEMS.find(m => m.id === currentRoute) || MENU_ITEMS[0];
    document.getElementById("pageTitle").textContent = item.label;
    document.getElementById("pageDesc").textContent = item.desc;

    // เฉพาะ ROLE-01 (Admin) ที่สามารถสลับดูมุมมองของทีมอื่นได้
    const sel = document.getElementById("roleSwitcher");
    if (user.role_id === "ROLE-01") {
      sel.style.display = "inline-block";
      const users = S.getState().users || C.users;
      sel.innerHTML = users.map(u => {
        const r = C.roles[u.role_id];
        return `<option value="${u.user_id}">${u.full_name} — ${r.name}</option>`;
      }).join("");
      sel.value = user.user_id;
    } else {
      sel.style.display = "none";
    }
  }

  function renderApp() {
    const user = S.getCurrentUser();
    if (!user) {
      renderLoginScreen();
      return;
    }

    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("appShell").style.display = "flex";

    const role = S.getCurrentRole();
    if (!currentRoute || !role.allowedRoutes.includes(currentRoute)) {
      currentRoute = role.defaultRoute;
    }
    renderSidebar();
    renderTopbar();

    const main = document.getElementById("mainContent");
    const viewFn = window.CORNOPS_VIEWS && window.CORNOPS_VIEWS[currentRoute];
    if (viewFn) {
      viewFn(main);
    } else {
      main.innerHTML = `<div class="card">ไม่พบหน้าจอสำหรับ ${currentRoute}</div>`;
    }
  }

  function init() {
    const sidebar = document.getElementById("sidebar");
    const toggleBtn = document.getElementById("sidebarToggle");
    if (localStorage.getItem("cornops_sidebar_collapsed") === "1") {
      sidebar.classList.add("collapsed");
    }
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      localStorage.setItem("cornops_sidebar_collapsed", sidebar.classList.contains("collapsed") ? "1" : "0");
    });

    document.getElementById("roleSwitcher").addEventListener("change", e => {
      S.setCurrentUser(e.target.value);
      currentRoute = S.getCurrentRole().defaultRoute;
      toast(`สลับมุมมองเป็น: ${S.getCurrentUser().full_name}`, "info");
      renderApp();
    });

    document.getElementById("btnLogout").addEventListener("click", () => {
      S.logoutUser();
      currentRoute = null;
      toast("ออกจากระบบเรียบร้อย", "info");
      renderApp();
    });

    document.getElementById("btnSyncSheets").addEventListener("click", async () => {
      toast("กำลังซิงค์ข้อมูลกับ Google Sheets...", "info");
      const res = await S.syncFromSheets();
      if (!res.ok) {
        toast(res.error, "error");
      } else {
        toast("ซิงค์ข้อมูลล่าสุดจาก Google Sheets สำเร็จ!", "success");
        renderApp();
      }
    });

    document.getElementById("footerCredit").textContent = C.footerText;
    renderApp();

    // ซิงค์ข้อมูลล่าสุดจาก Google Sheets อัตโนมัติตอนเปิดเว็บ (ป้องกันข้อมูล Demo ค้างใน localStorage)
    if (C.gasWebAppUrl) {
      S.syncFromSheets().then(res => {
        if (res && res.ok) {
          renderApp();
        }
      }).catch(() => {});
    }
  }

  window.CORNOPS_APP = { renderApp, toast };
  document.addEventListener("DOMContentLoaded", init);
})();
