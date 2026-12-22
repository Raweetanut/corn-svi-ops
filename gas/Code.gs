/**
 * CornOps SVI — Google Apps Script Backend API (สำหรับ CornOps_SVI Database_MVP)
 * วิธีติดตั้ง:
 * 1. เปิด Google Sheets -> Extensions -> Apps Script
 * 2. วางโค้ดนี้ลงใน Code.gs แล้วกด Save
 * 3. กด Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone)
 * 4. นำ Web App URL ที่ได้ไปใส่ใน cornops-svi/config.js (gasWebAppUrl)
 */
const SHEET_ID = "1BDEJ6H0Kde1yWtwdQSalFzjE5ZJqQPfILWidmVIbVI4";

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "bootstrap";
  const ss = SpreadsheetApp.openById(SHEET_ID);

  if (action === "bootstrap") {
    const sheets = [
      "M_Users", "M_Suppliers", "M_Grades", "M_Customers", "M_Mix_Formulas", "M_Cost_Config",
      "T_Receiving", "T_Production_WIP", "T_FG_WH", "T_QC_Lab", "T_Fumigation",
      "T_Sales_PO", "T_Deliveries", "T_Stock_Adjust", "SYS_Audit_Log"
    ];
    const data = {};
    sheets.forEach(function (name) {
      const sh = ss.getSheetByName(name);
      if (sh) {
        data[name] = sheetToObjects_(sh);
      }
    });
    return jsonOut_({ ok: true, timestamp: new Date().toISOString(), data: data });
  }

  const sheetName = e && e.parameter && e.parameter.sheet;
  if (sheetName) {
    const sh = ss.getSheetByName(sheetName);
    if (!sh) return jsonOut_({ ok: false, error: "Sheet not found: " + sheetName });
    return jsonOut_({ ok: true, rows: sheetToObjects_(sh) });
  }

  return jsonOut_({ ok: false, error: "Unknown action" });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sh = ss.getSheetByName(body.sheet);
    if (!sh) return jsonOut_({ ok: false, error: "Sheet not found: " + body.sheet });

    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];

    // 1. Append new rows (รับ array of objects หรือ array of arrays)
    if (body.op === "append" && Array.isArray(body.rows) && body.rows.length) {
      const matrix = body.rows.map(function (r) {
        return Array.isArray(r) ? r : headers.map(function (h) { return r[h] !== undefined ? r[h] : ""; });
      });
      const startRow = sh.getLastRow() + 1;
      sh.getRange(startRow, 1, matrix.length, headers.length).setValues(matrix);
      return jsonOut_({ ok: true, inserted: matrix.length });
    }

    // 2. Upsert row by primary key column (เช่น prod_id, pile_id, po_no, ship_id, recv_id)
    if (body.op === "upsert" && body.keyCol && body.row) {
      const keyIdx = headers.indexOf(body.keyCol);
      if (keyIdx === -1) return jsonOut_({ ok: false, error: "Key column not found: " + body.keyCol });

      const keyVal = String(body.row[body.keyCol] || "");
      const lastRow = sh.getLastRow();
      let targetRow = -1;

      if (lastRow >= 2) {
        const keys = sh.getRange(2, keyIdx + 1, lastRow - 1, 1).getValues();
        for (var i = 0; i < keys.length; i++) {
          if (String(keys[i][0]) === keyVal) {
            targetRow = i + 2;
            break;
          }
        }
      }

      const rowArr = headers.map(function (h) {
        return body.row[h] !== undefined ? body.row[h] : "";
      });

      if (targetRow > 0) {
        sh.getRange(targetRow, 1, 1, headers.length).setValues([rowArr]);
        return jsonOut_({ ok: true, updated: targetRow });
      } else {
        sh.getRange(lastRow + 1, 1, 1, headers.length).setValues([rowArr]);
        return jsonOut_({ ok: true, inserted: 1 });
      }
    }

    return jsonOut_({ ok: false, error: "Unsupported operation" });
  } finally {
    lock.releaseLock();
  }
}

function sheetToObjects_(sh) {
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0];
  const out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (row[0] === "" && row[1] === "") continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var val = row[c];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, "Asia/Bangkok", "yyyy-MM-dd");
      }
      obj[headers[c]] = val;
    }
    out.push(obj);
  }
  return out;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
