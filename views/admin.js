// View: User & Log (ROLE-01)
window.CORNOPS_VIEWS = window.CORNOPS_VIEWS || {};

window.CORNOPS_VIEWS.admin = function (container) {
  const S = window.CORNOPS_STATE;
  const C = window.CORNOPS_CONFIG;
  const state = S.getState();

  function render() {
    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div class="card-title">สิทธิ์ผู้ใช้งานแยกตามทีม (M_Users — 6 Roles)</div>
          <button class="btn btn-outline btn-sm" id="btnResetDemo">รีเซ็ตข้อมูลทดลอง (Reset Demo)</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User ID</th>
                <th>ชื่อผู้ใช้งาน</th>
                <th>Role ID</th>
                <th>บทบาท / ทีมรับผิดชอบ</th>
                <th>หน้าจอหลัก</th>
              </tr>
            </thead>
            <tbody>
              ${C.users.map(u => {
                const r = C.roles[u.role_id];
                return `
                  <tr>
                    <td><strong>${u.user_id}</strong></td>
                    <td>${u.full_name}</td>
                    <td><span class="badge badge-blue">${u.role_id}</span></td>
                    <td>${r.name}</td>
                    <td><code>/${r.defaultRoute}</code></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">ประวัติการทำงานและการนำเข้าไฟล์กลาง (SYS_Audit_Log รวม Import Log)</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Log ID</th>
                <th>วัน-เวลา</th>
                <th>ผู้ทำรายการ</th>
                <th>Action</th>
                <th>ตาราง / เป้าหมาย</th>
                <th>รายละเอียด</th>
                <th>ไฟล์แนบ</th>
              </tr>
            </thead>
            <tbody>
              ${state.auditLog.slice(0, 60).map(l => `
                <tr>
                  <td><strong>${l.log_id}</strong></td>
                  <td style="white-space:nowrap">${l.timestamp}</td>
                  <td>${l.user_id}</td>
                  <td><span class="badge badge-navy" style="background:var(--blue-50);color:var(--navy-900)">${l.action}</span></td>
                  <td>${l.target_sheet} (${l.target_id})</td>
                  <td>${l.detail}</td>
                  <td style="font-size:12px;color:var(--text-muted)">${l.file_name || "-"}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector("#btnResetDemo").addEventListener("click", () => {
      if (confirm("ต้องการรีเซ็ตข้อมูลทดลองทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?")) {
        S.resetDemoData();
        window.CORNOPS_APP.toast("รีเซ็ตข้อมูลเรียบร้อยแล้ว", "success");
        window.CORNOPS_APP.renderApp();
      }
    });
  }

  render();
};
