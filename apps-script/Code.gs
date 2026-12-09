/**
 * 馬偕醫學大學「伯利恆十字架 3D 聖誕互動島」— Google Sheets 後台統計腳本
 * 部署方式：
 * 1. 建立一份新的 Google 試算表，點選上方選單「擴充功能 ➔ Apps Script」。
 * 2. 將本程式碼全部貼上覆蓋預設的 Code.gs，按下儲存。
 * 3. 在編輯器上方函式下拉選單選擇「initSheets」，按「執行」並授權一次（自動建立雙工作表與 25 筆單位）。
 * 4. 點選右上角「部署 ➔ 新增部署作業 ➔ 類型選『網頁應用程式』」：
 *    - 執行身分：我（試算表擁有者）
 *    - 誰可以存取：所有人（Anyone）
 * 5. 複製取得的 Web App 網址，貼入 xmas-data.js 的 config.appsScriptUrl 即可啟用雲端即時統計！
 */

const LOG_SHEET_NAME = 'BlessingLogs';
const STATS_SHEET_NAME = 'SummaryStats';

// 25 個合法統計單位白名單（17 個一階單位 + 8 個二階系所），與 xmas-data.js 100% 同步
const UNITS_MASTER = [
  { targetUnitId: 'office-board', islandId: 'island-01', parentUnitId: 'office-board', parentUnitName: '董事會', targetUnitName: '董事會', unitLevel: 1 },
  { targetUnitId: 'office-chaplain', islandId: 'island-01', parentUnitId: 'office-chaplain', parentUnitName: '校牧室', targetUnitName: '校牧室', unitLevel: 1 },
  { targetUnitId: 'office-president', islandId: 'island-01', parentUnitId: 'office-president', parentUnitName: '校長室', targetUnitName: '校長室', unitLevel: 1 },
  { targetUnitId: 'office-academic', islandId: 'island-02', parentUnitId: 'office-academic', parentUnitName: '教務處', targetUnitName: '教務處', unitLevel: 1 },
  { targetUnitId: 'office-student', islandId: 'island-03', parentUnitId: 'office-student', parentUnitName: '學務處', targetUnitName: '學務處', unitLevel: 1 },
  { targetUnitId: 'office-general', islandId: 'island-04', parentUnitId: 'office-general', parentUnitName: '總務處', targetUnitName: '總務處', unitLevel: 1 },
  { targetUnitId: 'office-ehs', islandId: 'island-04', parentUnitId: 'office-ehs', parentUnitName: '環境保護暨職業安全衛生室', targetUnitName: '環境保護暨職業安全衛生室', unitLevel: 1 },
  { targetUnitId: 'office-rd', islandId: 'island-05', parentUnitId: 'office-rd', parentUnitName: '研發處', targetUnitName: '研發處', unitLevel: 1 },
  { targetUnitId: 'office-oia', islandId: 'island-06', parentUnitId: 'office-oia', parentUnitName: '國際事務處', targetUnitName: '國際事務處', unitLevel: 1 },
  { targetUnitId: 'office-lis', islandId: 'island-07', parentUnitId: 'office-lis', parentUnitName: '圖書資訊處', targetUnitName: '圖書資訊處', unitLevel: 1 },
  { targetUnitId: 'office-secretariat', islandId: 'island-08', parentUnitId: 'office-secretariat', parentUnitName: '秘書室', targetUnitName: '秘書室', unitLevel: 1 },
  { targetUnitId: 'office-hr', islandId: 'island-08', parentUnitId: 'office-hr', parentUnitName: '人事室', targetUnitName: '人事室', unitLevel: 1 },
  { targetUnitId: 'office-accounting', islandId: 'island-08', parentUnitId: 'office-accounting', parentUnitName: '會計室', targetUnitName: '會計室', unitLevel: 1 },
  { targetUnitId: 'college-med', islandId: 'island-09', parentUnitId: 'college-med', parentUnitName: '醫學院', targetUnitName: '醫學院（全院）', unitLevel: 1 },
  { targetUnitId: 'dept-medicine', islandId: 'island-09', parentUnitId: 'college-med', parentUnitName: '醫學院', targetUnitName: '醫學系', unitLevel: 2 },
  { targetUnitId: 'dept-optometry', islandId: 'island-09', parentUnitId: 'college-med', parentUnitName: '醫學院', targetUnitName: '視光學系', unitLevel: 2 },
  { targetUnitId: 'dept-mlsrm', islandId: 'island-09', parentUnitId: 'college-med', parentUnitName: '醫學院', targetUnitName: '醫學檢驗暨再生醫學學系', unitLevel: 2 },
  { targetUnitId: 'dept-biomed', islandId: 'island-09', parentUnitId: 'college-med', parentUnitName: '醫學院', targetUnitName: '生物醫學研究所', unitLevel: 2 },
  { targetUnitId: 'college-nursing', islandId: 'island-10', parentUnitId: 'college-nursing', parentUnitName: '護理學院', targetUnitName: '護理學院（全院）', unitLevel: 1 },
  { targetUnitId: 'dept-nursing', islandId: 'island-10', parentUnitId: 'college-nursing', parentUnitName: '護理學院', targetUnitName: '護理學系', unitLevel: 2 },
  { targetUnitId: 'college-health', islandId: 'island-11', parentUnitId: 'college-health', parentUnitName: '厚生健康學院', targetUnitName: '厚生健康學院（全院）', unitLevel: 1 },
  { targetUnitId: 'dept-audslp', islandId: 'island-11', parentUnitId: 'college-health', parentUnitName: '厚生健康學院', targetUnitName: '聽力暨語言治療學系', unitLevel: 2 },
  { targetUnitId: 'dept-ltc', islandId: 'island-11', parentUnitId: 'college-health', parentUnitName: '厚生健康學院', targetUnitName: '長期照護研究所', unitLevel: 2 },
  { targetUnitId: 'dept-gerontech', islandId: 'island-11', parentUnitId: 'college-health', parentUnitName: '厚生健康學院', targetUnitName: '高齡福祉科技研究所', unitLevel: 2 },
  { targetUnitId: 'center-holistic', islandId: 'island-12', parentUnitId: 'center-holistic', parentUnitName: '全人教育中心', targetUnitName: '全人教育中心', unitLevel: 1 }
];

// 6 句固定聖誕祝福詞白名單
const BLESSINGS_MASTER = {
  B01: '平安喜樂，聖誕蒙恩',
  B02: '願伯利恆之星照亮前程',
  B03: '承襲馬偕精神，愛與光永不熄滅',
  B04: '感謝師長／同仁一整年的辛勞與守護',
  B05: '願學業與研究滿載智慧與祝福',
  B06: '把愛傳出去，暖心同行每一步'
};

const BLESSING_KEYS = ['B01', 'B02', 'B03', 'B04', 'B05', 'B06'];

function getUnitMap_() {
  const map = {};
  UNITS_MASTER.forEach((u) => { map[u.targetUnitId] = u; });
  return map;
}

/**
 * 初始化雙工作表（僅需於第一次建置時手動執行一次）
 */
function initSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let logSheet = ss.getSheetByName(LOG_SHEET_NAME);
  if (!logSheet) {
    logSheet = ss.insertSheet(LOG_SHEET_NAME);
  }
  if (logSheet.getLastRow() === 0) {
    logSheet.appendRow([
      'timestamp', 'islandId', 'parentUnitId', 'parentUnitName',
      'targetUnitId', 'targetUnitName', 'unitLevel',
      'blessingId', 'blessingText', 'clientTag'
    ]);
    logSheet.setFrozenRows(1);
    logSheet.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
  }

  let statsSheet = ss.getSheetByName(STATS_SHEET_NAME);
  if (!statsSheet) {
    statsSheet = ss.insertSheet(STATS_SHEET_NAME);
  }
  if (statsSheet.getLastRow() === 0) {
    statsSheet.appendRow([
      'targetUnitId', 'islandId', 'parentUnitName', 'targetUnitName',
      'unitLevel', 'totalCount', 'B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'lastUpdated'
    ]);
    statsSheet.setFrozenRows(1);
    statsSheet.getRange(1, 1, 1, 13).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
    const rows = UNITS_MASTER.map((u) => [
      u.targetUnitId, u.islandId, u.parentUnitName, u.targetUnitName,
      u.unitLevel, 0, 0, 0, 0, 0, 0, 0, ''
    ]);
    statsSheet.getRange(2, 1, rows.length, 13).setValues(rows);
  }
}

function jsonOut_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 讀取全校祝福統計資料：GET ?action=stats
 */
function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const statsSheet = ss.getSheetByName(STATS_SHEET_NAME);
  if (!statsSheet) {
    return jsonOut_({ ok: false, error: 'SummaryStats sheet not initialized. Run initSheets() first.' });
  }

  const lastRow = statsSheet.getLastRow();
  const units = {};
  let totalBlessings = 0;

  if (lastRow >= 2) {
    const values = statsSheet.getRange(2, 1, lastRow - 1, 13).getValues();
    values.forEach((row) => {
      const uid = String(row[0] || '').trim();
      if (!uid) return;
      const cnt = Number(row[5] || 0);
      totalBlessings += cnt;
      const breakdown = {};
      BLESSING_KEYS.forEach((k, idx) => {
        breakdown[k] = Number(row[6 + idx] || 0);
      });
      units[uid] = { count: cnt, breakdown: breakdown };
    });
  }

  return jsonOut_({
    ok: true,
    totalBlessings: totalBlessings,
    units: units,
    updatedAt: new Date().toISOString()
  });
}

/**
 * 寫入一筆固定祝福詞：POST text/plain JSON { targetUnitId, blessingId, clientTag }
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) {
    return jsonOut_({ ok: false, error: 'Server busy, please retry.' });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonOut_({ ok: false, error: 'Missing request body.' });
    }
    const body = JSON.parse(e.postData.contents);
    const targetUnitId = String(body.targetUnitId || '').trim();
    const blessingId = String(body.blessingId || '').trim();
    const clientTag = String(body.clientTag || 'anon').slice(0, 32);

    const unitMap = getUnitMap_();
    const unit = unitMap[targetUnitId];
    const blessingText = BLESSINGS_MASTER[blessingId];

    if (!unit || !blessingText) {
      return jsonOut_({ ok: false, error: 'Invalid targetUnitId or blessingId.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const logSheet = ss.getSheetByName(LOG_SHEET_NAME);
    const statsSheet = ss.getSheetByName(STATS_SHEET_NAME);
    if (!logSheet || !statsSheet) {
      return jsonOut_({ ok: false, error: 'Sheets not initialized. Run initSheets() first.' });
    }

    const nowIso = Utilities.formatDate(new Date(), 'Asia/Taipei', "yyyy-MM-dd'T'HH:mm:ssXXX");

    // 1. Append detailed log row
    logSheet.appendRow([
      nowIso,
      unit.islandId,
      unit.parentUnitId,
      unit.parentUnitName,
      unit.targetUnitId,
      unit.targetUnitName,
      unit.unitLevel,
      blessingId,
      blessingText,
      clientTag
    ]);

    // 2. Atomically increment SummaryStats row
    const lastRow = statsSheet.getLastRow();
    const ids = statsSheet.getRange(2, 1, lastRow - 1, 1).getValues().map((r) => String(r[0]));
    const idx = ids.indexOf(targetUnitId);
    let updatedUnitCount = 1;

    if (idx !== -1) {
      const rowNum = idx + 2;
      const rowRange = statsSheet.getRange(rowNum, 6, 1, 8); // totalCount, B01..B06, lastUpdated
      const rowVals = rowRange.getValues()[0];
      rowVals[0] = Number(rowVals[0] || 0) + 1;
      updatedUnitCount = rowVals[0];
      const bIdx = BLESSING_KEYS.indexOf(blessingId);
      if (bIdx !== -1) {
        rowVals[1 + bIdx] = Number(rowVals[1 + bIdx] || 0) + 1;
      }
      rowVals[7] = nowIso;
      rowRange.setValues([rowVals]);
    }

    // Compute updated total blessings
    const allCounts = statsSheet.getRange(2, 6, lastRow - 1, 1).getValues();
    const totalBlessings = allCounts.reduce((acc, r) => acc + Number(r[0] || 0), 0);

    return jsonOut_({
      ok: true,
      targetUnitId: targetUnitId,
      unitCount: updatedUnitCount,
      totalBlessings: totalBlessings,
      updatedAt: nowIso
    });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
