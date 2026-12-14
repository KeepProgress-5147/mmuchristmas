# 馬偕醫學大學 3D 聖誕島｜系統維護與交接開發指南（Maintenance Guide）

本文件專為後續接手維護本專案之校內資訊人員、網頁開發者或活動承辦人編寫，說明前端 3D 場景、音樂／網址資料設定與 Google Apps Script 後端資料庫的架構限制與年度維運標準作業程序（SOP）。

---

## 一、專案架構與檔案職責總覽（共 12 個公開建議檔案）

本專案採用 **Zero-Build（免建置、免打包、免 Node.js 執行環境）** 純靜態架構，直接由瀏覽器依序載入全域腳本即可運行，最適合託管於 **GitHub Pages** 並內嵌至 **Google Sites**。

### 1. 網站執行必要檔案（8 個）
| 檔案路徑 | 職責說明 | 修改頻率 |
| :--- | :--- | :--- |
| `index.html` | 網站入口與 UI 骨架（包含載入遮罩、HUD 控制列、島嶼側欄、經文／故事卡彈窗、慶祝視窗、Canvas 賀卡下載與參考聲明）。 | 低（通常僅於 UI 結構調整時修改） |
| `xmas-ui.css` | 全站響應式樣式表（採用 `rem` 相對級距、WCAG AA 高對比配色、手機版 `40px–44px` 觸控目標、`prefers-reduced-motion` 與 `forced-colors` 支援）。 | 低（微調版面或節慶配色時修改） |
| `xmas-data.js` | **純設定與資料檔**：存放 `config.appsScriptUrl`、`tracks` 音樂清單、`cardVerses` 9 句經典聖誕經文與教堂靈修小品（`V01`–`V09`）、`blessings`（`B01`–`B09`）、`chapelIsland`、隱藏任務資料、`stories`、聖家場景經文、12 座島嶼／25 個單位／官網連結與導覽路線。 | **高（每年換歌、調整賀卡經文／靈修小品、換官網網址、更新後端 URL 皆改此檔）** |
| `xmas-app.js` | **Three.js 3D 主程式**：負責 12 島十字架、橋樑與西南角獨立小教堂島（`chapelGroup`）建模、聖家場景與年代裝飾、23 位地上行人與天使群、12 島全數祝福後的 11.5 秒全景大秀（12 道匯流光束、全島震波光圈與 4,200 顆火花 35 發煙火池）、流星雨特別演出、小教堂 3D 翻牌＆PNG 靈修卡匯出、隱藏任務限量兌換＆PNG 特別卡匯出與 Apps Script API 串接。 | 中（調整 3D 效果或互動邏輯時修改） |
| `vendor/three-bundle.js` | 本機打包之 Three.js 核心與 OrbitControls 程式庫（確保校園網路或內嵌環境無外部 CDN 依賴）。 | 極低（勿隨意覆蓋） |
| `A_City_Under_Winter_Light.mp3`、`The_Keeper_s_Dawn.mp3`、`The_Quiet_Shore.mp3` | 三首聖誕純器樂背景配樂（純音樂版；須與 `xmas-data.js` 之 `tracks` 陣列 `src` 檔名一致）。 | 依年度活動曲目更換 |

### 2. 維護與後端必要檔案（4 個）
| 檔案路徑 | 職責說明 | 用途說明 |
| :--- | :--- | :--- |
| `README.md` | 專案首頁說明與 5 分鐘快速部署指南。 | 讓任何人進入 GitHub Repo 即可看懂專案與部署步驟。 |
| `apps-script/Code.gs` | Google Sheets 後端 API 程式碼（`initSheets`、`upgradeSheetsV3`、`doGet`、`doPost`，含 `SecretQuestClaims` 30 名限量兌換控制）。 | 保存後端核心邏輯版本，換帳號重建或升級試算表時直接複製貼上即可。 |
| `.gitignore` | Git 版本控制排除規則。 | 避免日後維護者誤將個人 Office 規劃文件（Word／Excel）或暫存檔推播上公開 Repo。 |
| `docs/MAINTENANCE.md` | 本文件（系統維護與交接開發指南）。 | 記錄重要技術限制與跨年度資料歸零、帳號搬遷 SOP。 |

---

## 二、開發與修改時必須遵守的核心技術不變量（Invariants）

修改 `xmas-data.js`、`xmas-app.js` 或 `apps-script/Code.gs` 前，請務必留意以下 5 項設計限制：

1. **Zero-Build 全域腳本載入順序**
   - `index.html` 依序以傳統 `<script>` 載入 `vendor/three-bundle.js` ➔ `xmas-data.js` ➔ `xmas-app.js`。
   - **不可**擅自改為 ES Module（`import`/`export`），否則在部分無本地伺服器環境直接以 `file://` 開啟測試或舊版內嵌框架時會觸發 CORS 阻擋。
2. **十字架網格間距與跨島橋樑設計（`gridStep: 26`）**
   - `xmas-data.js` 中的 `config.gridStep`（預設 `26`）決定了 12 座島嶼的座標間距（橫軸 `4–2–1–3–5`、縱軸 `6–7–1–8–9–10–11–12`）。
   - `xmas-app.js` 會依據相鄰島嶼半徑建立 **0.8m 物理重疊** 的連通木橋；若調整島嶼半徑或間距，需同步確認橋端無懸空縫隙。
3. **嚴格貼地行進與效能控制**
   - 地上行人（23 位）與特殊人物（牧羊人、東方三博士、報佳音天使）由 `createStrictPolyline` 搭配 `getGroundSurfaceY` 嚴格計算每一步所處島面與橋面高度，確保不會踏入海面、不會穿牆且不懸空。
   - 若於 `xmas-data.js` 調整建築物位置，需同步檢查步行路線座標是否避開建築碰撞半徑。
   - 高空合唱天使（8 位）採共用幾何體實例化，12 島達標大秀之 4,200 顆火花（7 波 35 發多造型煙火）集中於單一 `THREE.Points` 粒子池運作，震波與極光貼圖採共用材質，以維持低 Draw Call 與流暢的手機瀏覽幀率。
4. **前後端 ID 白名單嚴格同步（25 個單位 + 9 組祝福詞）與 30 名限量交易鎖定**
   - `apps-script/Code.gs` 內的 `UNITS_MASTER`（25 個單位 ID：17 個一階單位 + 8 個二階學系，含 `dept-medicine`、`dept-optometry`、`dept-mlsrm`、`dept-biomed`、`dept-nursing`、`dept-audslp`、`dept-ltc`、`dept-gerontech`）與 `BLESSINGS_MASTER`（`B01`–`B09`）必須與 `xmas-data.js` 完全一致。
   - 任何增刪單位 ID 或祝福語代碼，**必須同時更新 `xmas-data.js` 與 `apps-script/Code.gs`**，並於 Apps Script 重新執行「部署 ➔ 管理部署作業 ➔ 新增版本」，否則後端會拒絕寫入或無法對應統計列。
   - 隱藏尋星特別卡採 `SECRET_QUEST_LIMIT = 30` 上限，並搭配 `LockService.getScriptLock()` 與 `clientTag` 去重，避免高併發超發或重複刷取序號。
   - **西南角小教堂島與隱藏任務定位**：西南角小教堂島（`chapelIsland`）與 3 件隱藏信物皆獨立於「12 島十字架探索進度」與「25 單位祝福統計」之外，不會影響原本的 12 島點燈大秀條件。
5. **Apps Script POST 防 CORS Preflight 協定**
   - 前端送出祝福時刻意使用 `Content-Type: text/plain;charset=utf-8` 寄送 JSON 字串，避免瀏覽器對 Google Apps Script 發出 `OPTIONS` 預檢請求（Preflight）而失敗；後端 `doPost(e)` 以 `JSON.parse(e.postData.contents)` 解析，並搭配 `LockService.getScriptLock()`（`tryLock(8000)`）防止多人同時送出時統計覆蓋。**請勿將前端請求標頭改為 `application/json`。**

---

## 三、年度例行維運操作手冊（SOP）

### 情境 A：更換背景音樂（MP3）
1. 將新曲目 MP3 檔案（如 `track1.mp3` 等，注意檔名避免空白或特殊符號）放回網站根目錄（若需發布至 GitHub Pages，記得同步更新 `deploy/` 並移除舊 MP3）。
2. 開啟 `xmas-data.js`，修改 `tracks` 陣列中每一筆的 `src`、`title`、`enTitle`、`duration`、`styleLabel` 與 `concept`（供頂部播放器標籤與 **`🎵 曲目`** 純音樂清單視窗顯示）。
3. 若日後需擴充曲目卡片欄位，請同步檢查 `#playlist-dialog` 的即時進度條與 `renderPlaylistDialogContent()` 函式欄位對應。
4. 建議每首 MP3 壓縮為 `128kbps–192kbps` 左右（單檔約 3–5 MB），確保 GitHub Pages 與手機網路載入順暢。

### 情境 B：更新各單位官網連結、賀卡經文、靈修小品或文案
1. 開啟 `xmas-data.js`，依島嶼編號（`1`–`12`）搜尋對應單位。
   - 9～11 號學院島請注意二階學系設定於各單位的 `departments` 陣列中。
2. 若需調整 9 句聖誕經文與教堂靈修小品，可編輯 `xmas-data.js` 的 `cardVerses` 陣列（`V01`–`V09`，每筆包含 `id`、`ref`、`shortRef`、`text`、`devotional`）：
   - `generateCommemorativeCardPng()`（12 島賀卡，`1200×1500`）與 `generateChapelCardPng()`（小教堂賀卡，`1200×1560`）皆共用 `wrapCjkText()`，其中小教堂圖卡再透過 `fitWrappedCjkFont()` 在框內自動計算不溢出的最大字級（28–48px）呈現經文與靈修小品。
3. 直接修改內容後儲存，並執行 `node --check xmas-data.js` 語法檢查即可。

### 情境 C：修改預設祝福語（`B01`–`B09`）
1. 在 `xmas-data.js` 修改 `blessings` 陣列文字。
2. 若祝福語含意有變動，**同步更新 `apps-script/Code.gs` 中的 `BLESSINGS_MASTER` 對應文字**，並在 Apps Script 編輯器點擊 **「部署 ➔ 管理部署作業 ➔ 編輯（鉛筆）➔ 版本：新增版本 ➔ 部署」**（Web App 網址不變，不需修改 `xmas-data.js`）。
   > **提示**：若由舊版 6 句（v2）試算表原地升級至 9 句（v3），請於 Apps Script 編輯器執行一次 **`upgradeSheetsV3`**，系統會自動補齊 `SummaryStats` `B07`–`B09` 欄位並保留所有歷史資料。

### 情境 D：管理「東方尋星使者」隱藏任務 30 名限量與兌換核銷
1. 後端會於 Google 試算表自動維護 **`SecretQuestClaims`** 工作表（欄位：`serialNumber`、`redeemCode`、`claimedAt`、`clientTag`、`signerHint`、`redeemedStatus`）。
2. 名額上限由 `apps-script/Code.gs` 的常數 `SECRET_QUEST_LIMIT = 30` 控制（序號 `No. 001 / 030`～`No. 030 / 030`，核發格式為 `MMU-STAR-XXXX`）；第 31 名起仍可看見全島流星雨與開啟特別視窗，並下載無序號紀念版特別卡。
3. **署名同步與現場兌換核銷作業**：使用者在特別卡視窗輸入署名後，點擊 **`💾 儲存署名`** 或按 **`📸 下載尋星限量特別卡（PNG）`** 時，前端會透過 `updateSecretSigner`（核對 `clientTag` ＋ `redeemCode`）將實際署名自動回寫至 `SecretQuestClaims` 的 `signerHint` 欄位；承辦人開啟試算表比對領獎者圖卡上的序號與 `redeemCode`（搭配 `signerHint` 領獎人署名），確認無誤後將該列 `redeemedStatus` 欄位由預設的 `未兌換` 改為 `已兌換`，即可防止重複領取。

### 情境 E：正式上線前測試資料歸零 ／ 跨年度活動重啟（手動操作 SOP）
為避免誤刪正式資料，本專案刻意不於後端放置一鍵清空函式；測試完成準備正式上線（或跨年度重啟活動）時，請手動依序清除試算表測試列與測試機本機快取：
1. 開啟連結該 Apps Script 的 Google 試算表。
2. **備份舊資料（跨年度時建議）**：複製整份試算表或匯出為 Excel 檔留存歷史紀錄。
3. **清空明細與尋星兌換紀錄**：
   - 切至 **`BlessingLogs`** 工作表，**保留第 1 列標題列**，選取第 2 列以後所有測試資料列並刪除。
   - 切至 **`SecretQuestClaims`** 工作表，**保留第 1 列標題列**，選取第 2 列以後所有測試領號列並刪除（即可恢復 `0 / 30` 全新限量名額）。
4. **歸零統計總表**：切至 **`SummaryStats`** 工作表，**務必保留第 1 列標題與第 2–26 列 A～E 欄單位基本資料**，將 `F2:O26`（`F` 欄 `totalCount` 與 `G`–`O` 欄 `B01`–`B09`）全部填入 `0`，並清空 `P2:P26`（`lastUpdated`）。
5. **清除測試瀏覽器本機紀錄**：於參與測試的瀏覽器開啟 DevTools（`F12` ➔ `Application` / `應用程式` ➔ `Local Storage`）清除該網站的 `mmu_xmas_*` 鍵值（或改用無痕視窗重新開啟），即可從 0 座島嶼與完整 30 名額正式開跑。

### 情境 F：更換 Google 帳號或重建全新試算表後端
1. 使用新帳號建立一張空白 **Google 試算表**，點選上方 **「擴充功能 ➔ Apps Script」**。
2. 清空預設程式碼，將本專案 `apps-script/Code.gs` 完整貼入並儲存（`Ctrl + S`）。
3. 於編輯器上方函式選單選擇 **`initSheets`** 並點擊 **「執行」**，依提示完成 Google 授權（同意存取試算表）；執行成功後試算表會自動建立 `BlessingLogs`、`SummaryStats`（含 25 筆預設單位列 × 9 句祝福）與 `SecretQuestClaims`（限量 30 名表）。
4. 點擊右上角 **「部署 ➔ 新增部署作業」** ➔ 類型選擇 **「網頁應用程式」**：
   - **執行身分**：`我`
   - **誰可以存取**：`所有人`（**必須設定為所有人**，校外／未登入瀏覽器才可寫入）
5. 複製產生的 `/exec` 網頁應用程式網址，覆蓋貼入 `xmas-data.js` 的 `config.appsScriptUrl` 欄位，提交至 GitHub 即完成切換。

---

## 四、修改後與上線前檢查清單（Pre-Release Checklist）

每次修改程式碼或設定檔後，建議依序執行以下檢查：

1. **JavaScript 語法檢查**（需本機有 Node.js）：
   ```bash
   node --check xmas-data.js
   node --check xmas-app.js
   ```
   兩者皆無錯誤輸出代表語法正確。
2. **免全島收集直接測試大秀、小教堂賀卡與隱藏限量特別卡**：
   - 啟動本地靜態伺服器後，於網址列後方加上 **`?previewFinale=1`**（例如 `http://localhost:8080/?previewFinale=1`），即可直接預覽 12 島全數點亮之 11.5 秒全景匯流光束、覆蓋全島震波、3 層極光與 35 發跨島煙火大秀、常駐「Replay」重播鈕與 `1200×1500` PNG 紀念賀卡下載功能，不會污染正式線上 `BlessingLogs` 資料。
   - 若要快速驗收隱藏尋星特別任務視覺效果，可加上 **`?previewSecret=1`**，立即播放 22 道全島流星雨並開啟示範版特別卡（顯示示範序號與 `MMU-STAR-DEMO` 驗證碼、支援下載 `1200×1500` PNG 範例圖卡），**不消耗正式試算表 30 名限量名額**。
3. **雙裝置閱讀性與介面檢查**：
   - 電腦版（`1280×720` 以上）與手機版（如 `375×667` / `390×844`）各開啟一次，確認 HUD 控制列單列橫向可滑動、按鈕好點擊，以及高對比模式與降低動態效果模式正常。
4. **線上環境 HTTPS 檢查**：
   - 推播至 GitHub Pages 後以無痕視窗測試點擊任一單位送出祝福，確認試算表 `BlessingLogs` 與 `SummaryStats` 即時更新無誤。

---

## 五、技術參考與致謝

本專案之 3D 微縮島嶼視覺構想與純程式碼程序化建模架構，參考 **沈柏洋（Puma）「HEART 政策島」**（<https://puma.taipei/heart-island>）之設計理念，並針對馬偕醫學大學聖誕校園慶典主題進行十字架島嶼群、聖家與聖經故事人物、Web Audio 音響與 Google Apps Script 即時統計架構之重新開發實作。
