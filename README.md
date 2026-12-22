# CornOps SVI — ระบบจัดการข้าวโพด (บจก. ส.วิริยะ อินเตอร์เทรด)

เว็บแอปพลิเคชันบริหารจัดการธุรกิจข้าวโพดแบบครบวงจร (V05 Final) เชื่อมต่อกับ Google Sheets ผ่าน Google Apps Script Web App API

## โครงสร้างโปรเจกต์
- `index.html`, `styles.css`, `app.js`, `config.js`, `state.js` — หน้าหลัก ระบบ Login (`user_password` / `pin_hash`) RBAC 6 ทีม และตัวซิงค์ข้อมูลกับ Google Sheets
- `views/` — โมดูลแยกตามหน้าที่ของแต่ละทีม (`dashboard.js`, `receiving.js`, `production.js`, `qc.js`, `warehouse.js`, `sales.js`, `settings.js`, `admin.js`)
- `gas/Code.gs` — Google Apps Script Backend API สำหรับติดตั้งใน Google Sheets (`CornOps_SVI Database_MVP`)
- `netlify.toml` — การตั้งค่า Publish Static Site บน Netlify

---
**Developed by Raweetanut Aj.Por**
