/**
 * 馬偕醫學大學「伯利恆十字架 3D 聖誕互動島」— Google Sheets 後台統計腳本 (v3.0)
 * 部署與升級方式：
 * 1. 【全新建置】建立新的 Google 試算表 ➔「擴充功能 ➔ Apps Script」➔ 貼上本程式儲存 ➔ 執行「initSheets」授權一次。
 * 2. 【v2 舊表無損升級 v3.0+】若已有舊版試算表與網址，覆蓋貼上本程式儲存後，在上方函式選單執行「upgradeSheetsV3」一次即可：
 *    - 自動保留既有 BlessingLogs 與 SummaryStats 歷史統計，安全擴充 B07～B09 欄位，並建立「SecretQuestClaims」隱藏任務完成紀錄表（無名額上限・純紀錄完成人數與署名）！
 * 3. 部署「網頁應用程式」：執行身分＝「我」、誰可以存取＝「所有人（Anyone）」。
 */

const LOG_SHEET_NAME = 'BlessingLogs';
const STATS_SHEET_NAME = 'SummaryStats';
const SECRET_SHEET_NAME = 'SecretQuestClaims';
const SECRET_QUEST_LIMIT = 0; // 0 代表不設限量，僅於後台靜默統計隱藏任務完成人數與署名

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

// 9 句生活化聖誕互相祝福賀詞白名單（v3.0）
const BLESSINGS_MASTER = {
  B01: '身體健健康康，讓壓力胖、壓力瘦、黑眼圈全都退去！',
  B02: '教育部計畫、國科會計畫、核銷等各種截止日期前，都能順利完成達標！',
  B03: '每天能準時打卡上下班，補休有時間休完！',
  B04: '有溫暖的愛、分享的愛、忍耐的愛來面對工作的人事物',
  B05: '有各樣的智慧-溝通的智慧、規劃的智慧、辦理事情的智慧',
  B06: '有好的同伴、有互補/互相幫助的同事，神隊友讓你上天堂',
  B07: '面對難關不放棄，勇敢突破完成！',
  B08: '關心別人、為別人付出之餘、也能好好照顧自己、愛自己',
  B09: '咖啡能從三杯變成一杯，每天睡滿八小時。'
};

const BLESSING_KEYS = ['B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07', 'B08', 'B09'];

function getUnitMap_() {
  const map = {};
  UNITS_MASTER.forEach((u) => { map[u.targetUnitId] = u; });
  return map;
}

function ensureSecretSheet_(ss) {
  let secretSheet = ss.getSheetByName(SECRET_SHEET_NAME);
  if (!secretSheet) {
    secretSheet = ss.insertSheet(SECRET_SHEET_NAME);
  }
  if (secretSheet.getLastRow() === 0) {
    secretSheet.appendRow([
      'serialNumber', 'redeemCode', 'claimedAt', 'clientTag', 'signerHint', 'redeemedStatus'
    ]);
    secretSheet.setFrozenRows(1);
    secretSheet.getRange(1, 1, 1, 6).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
  }
  return secretSheet;
}

/**
 * 全新初始化三張工作表（BlessingLogs / SummaryStats / SecretQuestClaims）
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
      'unitLevel', 'totalCount', 'B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07', 'B08', 'B09', 'lastUpdated'
    ]);
    statsSheet.setFrozenRows(1);
    statsSheet.getRange(1, 1, 1, 16).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
    const rows = UNITS_MASTER.map((u) => [
      u.targetUnitId, u.islandId, u.parentUnitName, u.targetUnitName,
      u.unitLevel, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ''
    ]);
    statsSheet.getRange(2, 1, rows.length, 16).setValues(rows);
  }

  ensureSecretSheet_(ss);
}

/**
 * v2 既有試算表無損升級 v3.0（保留全部歷史數據，擴充 B07-B09 與建立 SecretQuestClaims）
 */
function upgradeSheetsV3() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  initSheets();

  const statsSheet = ss.getSheetByName(STATS_SHEET_NAME);
  if (statsSheet) {
    const col13Header = String(statsSheet.getRange(1, 13).getValue() || '').trim();
    if (col13Header === 'lastUpdated' || col13Header === '') {
      const lastRow = Math.max(2, statsSheet.getLastRow());
      const rowCount = lastRow - 1;
      const oldLastUpdated = statsSheet.getRange(2, 13, rowCount, 1).getValues();
      statsSheet.getRange(1, 13, 1, 4).setValues([['B07', 'B08', 'B09', 'lastUpdated']]);
      statsSheet.getRange(1, 13, 1, 4).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
      const expanded = oldLastUpdated.map((r) => [0, 0, 0, r[0] || '']);
      statsSheet.getRange(2, 13, rowCount, 4).setValues(expanded);
    }
  }

  ensureSecretSheet_(ss);
}

function generateRedeemCode_(existingSet) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 50; attempt++) {
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const code = 'MMU-REC-' + suffix;
    if (!existingSet[code]) return code;
  }
  return 'MMU-REC-' + String(Date.now()).slice(-4);
}

function jsonOut_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 讀取全校祝福統計與隱藏任務完成累計：GET ?action=stats 或 ?action=secretStatus
 */
function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const action = e && e.parameter && e.parameter.action ? String(e.parameter.action) : 'stats';

  const secretSheet = ss.getSheetByName(SECRET_SHEET_NAME);
  const claimed = secretSheet ? Math.max(0, secretSheet.getLastRow() - 1) : 0;
  const secretQuest = {
    claimed: claimed,
    limit: SECRET_QUEST_LIMIT,
    unlimited: true
  };

  if (action === 'secretStatus') {
    return jsonOut_({
      ok: true,
      secretQuest: secretQuest,
      updatedAt: new Date().toISOString()
    });
  }

  const statsSheet = ss.getSheetByName(STATS_SHEET_NAME);
  if (!statsSheet) {
    return jsonOut_({ ok: false, error: 'SummaryStats sheet not initialized. Run initSheets() first.' });
  }

  const lastRow = statsSheet.getLastRow();
  const lastCol = Math.min(16, Math.max(13, statsSheet.getLastColumn()));
  const units = {};
  let totalBlessings = 0;

  if (lastRow >= 2) {
    const values = statsSheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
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
    secretQuest: secretQuest,
    updatedAt: new Date().toISOString()
  });
}

/**
 * 寫入單位祝福或申請隱藏任務限量序號：POST text/plain JSON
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
    const action = String(body.action || 'bless').trim();
    const clientTag = String(body.clientTag || 'anon').slice(0, 32);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const nowIso = Utilities.formatDate(new Date(), 'Asia/Taipei', "yyyy-MM-dd'T'HH:mm:ssXXX");

    if (action === 'claimSecret') {
      const secretSheet = ensureSecretSheet_(ss);
      const lastRow = secretSheet.getLastRow();
      const existingCodes = {};
      const incomingSigner = String(body.signerHint || '').trim().slice(0, 24);

      if (lastRow >= 2) {
        const rows = secretSheet.getRange(2, 1, lastRow - 1, 6).getValues();
        for (let i = 0; i < rows.length; i++) {
          const code = String(rows[i][1] || '').trim();
          const rowTag = String(rows[i][3] || '').trim();
          if (code) existingCodes[code] = true;
          if (clientTag && clientTag !== 'anon' && rowTag === clientTag) {
            let currentSigner = String(rows[i][4] || '東方尋星使者');
            if (incomingSigner && incomingSigner !== '東方尋星使者') {
              currentSigner = incomingSigner;
              secretSheet.getRange(i + 2, 5).setValue(currentSigner);
            }
            return jsonOut_({
              ok: true,
              status: 'recorded',
              serial: Number(rows[i][0] || (i + 1)),
              recordId: code,
              signerHint: currentSigner,
              claimedAt: String(rows[i][2] || nowIso),
              duplicate: true
            });
          }
        }
      }

      const currentRecorded = Math.max(0, lastRow - 1);
      const serial = currentRecorded + 1;
      const recordId = generateRedeemCode_(existingCodes);
      const signerHint = incomingSigner || '東方尋星使者';
      secretSheet.appendRow([serial, recordId, nowIso, clientTag, signerHint, '純紀念完成']);

      return jsonOut_({
        ok: true,
        status: 'recorded',
        serial: serial,
        recordId: recordId,
        signerHint: signerHint,
        claimedAt: nowIso
      });
    }

    if (action === 'updateSecretSigner') {
      const recordId = String(body.recordId || body.redeemCode || '').trim();
      const signerHint = String(body.signerHint || '').trim().slice(0, 24);
      if (!clientTag || clientTag === 'anon' || !signerHint) {
        return jsonOut_({ ok: false, error: 'Missing required fields for updateSecretSigner.' });
      }
      const secretSheet = ensureSecretSheet_(ss);
      const lastRow = secretSheet.getLastRow();
      const existingCodes = {};
      let matchRowIdx = -1;

      if (lastRow >= 2) {
        const rows = secretSheet.getRange(2, 1, lastRow - 1, 6).getValues();
        for (let i = 0; i < rows.length; i++) {
          const rowCode = String(rows[i][1] || '').trim();
          const rowTag = String(rows[i][3] || '').trim();
          if (rowCode) existingCodes[rowCode] = true;
          if (rowTag === clientTag) {
            if (recordId && rowCode === recordId) {
              matchRowIdx = i;
              break;
            }
            if (matchRowIdx === -1) matchRowIdx = i;
          }
        }
        if (matchRowIdx !== -1) {
          secretSheet.getRange(matchRowIdx + 2, 5).setValue(signerHint);
          return jsonOut_({
            ok: true,
            status: 'updated',
            serial: Number(rows[matchRowIdx][0] || (matchRowIdx + 1)),
            recordId: String(rows[matchRowIdx][1] || recordId),
            signerHint: signerHint
          });
        }
      }

      const nextSerial = Math.max(0, lastRow - 1) + 1;
      const newRecordId = generateRedeemCode_(existingCodes);
      secretSheet.appendRow([nextSerial, newRecordId, nowIso, clientTag, signerHint, '純紀念完成']);
      return jsonOut_({
        ok: true,
        status: 'updated',
        serial: nextSerial,
        recordId: newRecordId,
        signerHint: signerHint
      });
    }

    // Default: Unit blessing submission
    const targetUnitId = String(body.targetUnitId || '').trim();
    const blessingId = String(body.blessingId || '').trim();
    const unitMap = getUnitMap_();
    const unit = unitMap[targetUnitId];
    const blessingText = BLESSINGS_MASTER[blessingId];

    if (!unit || !blessingText) {
      return jsonOut_({ ok: false, error: 'Invalid targetUnitId or blessingId.' });
    }

    const logSheet = ss.getSheetByName(LOG_SHEET_NAME);
    const statsSheet = ss.getSheetByName(STATS_SHEET_NAME);
    if (!logSheet || !statsSheet) {
      return jsonOut_({ ok: false, error: 'Sheets not initialized. Run initSheets() first.' });
    }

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
      const statsLastCol = Math.min(16, Math.max(13, statsSheet.getLastColumn()));
      if (statsLastCol < 16) {
        statsSheet.getRange(1, 13, 1, 4).setValues([['B07', 'B08', 'B09', 'lastUpdated']]);
      }
      const rowRange = statsSheet.getRange(rowNum, 6, 1, 11); // totalCount, B01..B09, lastUpdated
      const rowVals = rowRange.getValues()[0];
      rowVals[0] = (Number(rowVals[0]) || 0) + 1;
      updatedUnitCount = rowVals[0];
      const bIdx = BLESSING_KEYS.indexOf(blessingId);
      if (bIdx !== -1) {
        rowVals[1 + bIdx] = (Number(rowVals[1 + bIdx]) || 0) + 1;
      }
      rowVals[10] = nowIso;
      rowRange.setValues([rowVals]);
    }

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
