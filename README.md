# 馬偕醫學大學「伯利恆十字架 3D 聖誕互動島」
**(MMU Bethlehem Cross 3D Interactive Christmas Island)**

以 **12 座十字架島嶼** 與 **古伯利恆降生夜** 為主軸的 3D 互動聖誕慶典網站。保留輕量化純程式建模（Zero-Build Three.js r160），融合聖誕馬槽故事、聖經時代人物巡禮、3 首聖誕純音樂背景配樂（`A_City_Under_Winter_Light.mp3`、`The_Keeper_s_Dawn.mp3`、`The_Quiet_Shore.mp3`），以及可串接 **Google Sheets** 的各單位聖誕祝福統計系統。

---

## ✨ 網站特色亮點

1. **12 座十字架島嶼與 17 棟古伯利恆單位建築（涵蓋 25 個一、二階校務與學術單位）**：
   - 橫軸 `4（總務／環安）- 2（教務）- 1（馬槽＋董事／校牧／校長）- 3（學務）- 5（研發）`
   - 縱軸 `6（國際）- 7（圖資）- 1（中心）- 8（秘書／人事／會計）- 9（醫學院）- 10（護理）- 11（厚生健康）- 12（全人）`
   - **9、10、11 號學院島**：以「主塔＋放射狀翼樓」單一複合建築呈現二階系所，支援切換祝福「整個學院」或指定「單一系所」。
2. **1 號島中心「耶穌降生馬槽」與聖經時代人物十字架動線**：
   - 1 號島中心配置木棚馬槽、發光聖嬰、約瑟與馬利亞、綿羊小驢與高懸伯利恆之星光柱。
   - 牧羊人、東方三博士、伯利恆居民沿 11 座跨島石拱橋移動，天使群沿十字架上空盤旋，並支援一鍵播放 **「伯利恆之夜」4 幕自動運鏡導覽**。
3. **6 顆固定聖誕祝福按鈕 ＋ 全島星光大秀與賀卡匯出**：
   - 點擊各單位送出祝福後，屋頂發射星光粒子飛向 1 號島伯利恆之星並點亮進度；集滿 12 座島嶼即觸發 **11.5 秒全景極光煙火大秀（12 道發光匯流光束、覆蓋全島震波光圈與 7 波 35 發跨島煙火）**（可使用網址參數 `?previewFinale=1` 直接預覽），祝福賀卡支援隨機推薦 **10 句精選聖誕經文（附「🔄 換一句經文」手動切換）** 並一鍵下載 `1200×1500` PNG 紀念賀卡。
4. **3 首聖誕純音樂背景配樂與曲目清單視窗**：
   - 歡迎開場卡片解鎖播放 `A_City_Under_Winter_Light.mp3`（01《冬光下的城》）、`The_Keeper_s_Dawn.mp3`（02《守望者的晨曦》）、`The_Quiet_Shore.mp3`（03《靜謐彼岸》）；頂部播放器可隨時切換曲目，點擊 **`🎵 曲目`** 可開啟純音樂清單與播放進度條視窗。

---

## 🧪 第一階段：本機免伺服器直接測試

本專案為純靜態零建構網頁，未綁定 Google Sheets 前會自動啟動 **「本機展示模式（localStorage）」**：
1. 直接在資料夾雙擊開啟 [`index.html`](./index.html)（推薦使用 Chrome、Edge 或 Safari）。
2. 點擊歡迎卡片上的 **「✨ 點亮伯利恆之星・開啟音樂進入」**，測試 3 首音樂切換、3D 十字架旋轉、4 幕導覽、角色故事與各單位祝福按鈕。

---

## 📊 第二階段：Google Sheets ＋ Apps Script 雲端後台 5 分鐘串接教學

若要正式統計全校訪客點選各單位的次數與祝福內容，請依以下步驟操作：

1. **建立試算表**：登入您的 Google 雲端硬碟，新增一份「Google 試算表」（例如命名為 `馬偕聖誕島祝福統計`）。
2. **貼上後端腳本**：
   - 點選試算表上方選單 **「擴充功能 ➔ Apps Script」**。
   - 將專案內的 [`apps-script/Code.gs`](./apps-script/Code.gs) 內容完整複製貼上並覆蓋原有內容，按 **Ctrl+S** 儲存。
3. **初始化工作表**：
   - 在 Apps Script 編輯器上方函式選單選擇 **`initSheets`**，點擊 **「執行」** 並依畫面完成一次權限授權。
   - 回到試算表，會看到自動產生的 **`BlessingLogs`**（逐筆明細）與 **`SummaryStats`**（25 個一、二階單位統計總表）。
4. **部署為網路應用程式 (Web App)**：
   - 點擊 Apps Script 右上角 **「部署 ➔ 新增部署作業」**。
   - 類型選擇 **「網頁應用程式」**：
     - **執行身分**：`我`
     - **誰可以存取**：`所有人`
   - 按下「部署」後，複製產生的 `https://script.google.com/macros/s/.../exec` 網址。
5. **填入前端設定**：
   - 打開 [`xmas-data.js`](./xmas-data.js)，將該網址貼入 `config.appsScriptUrl: '您的網址'`，儲存後重新整理網頁，側欄標題旁顯示 **`雲端即時統計中`** 即串接成功！

---

## 🌐 部署至 GitHub Pages 與嵌入 Google Sites

### GitHub Pages 上傳清單（共 12 個公開檔案，已整理於 `deploy/`）
可直接將 **`deploy/`** 資料夾內所有檔案推播／拖曳上傳至 GitHub Public Repository 的 `main` 分支，並於 Repository **Settings ➔ Pages** 設定 `Deploy from a branch`（`main` / `/(root)`）：

1. **網站執行檔（8 個）**：`index.html`、`xmas-ui.css`、`xmas-data.js`、`xmas-app.js`、`vendor/three-bundle.js`、`A_City_Under_Winter_Light.mp3`、`The_Keeper_s_Dawn.mp3`、`The_Quiet_Shore.mp3`
2. **維護與後端必要檔（4 個）**：
   - [`README.md`](./README.md)：專案簡介與 Google Sheets 串接說明
   - [`apps-script/Code.gs`](./apps-script/Code.gs)：Google Sheets 後端程式原始碼（換帳號重建或年度重置時必備）
   - [`docs/MAINTENANCE.md`](./docs/MAINTENANCE.md)：技術不變量說明與年度換歌／改網址／統計歸零 SOP
   - [`.gitignore`](./.gitignore)：防止誤將內部 Office 規劃文件推上公開儲存庫

*(已排除內部規劃文件與開發歷史紀錄，不會外流或產生失效連結)*

### 嵌入至 Google Sites
部署取得 `https://<您的帳號>.github.io/<repo>/` 公開網址後，在 Google Sites 頁面點擊右側 **「插入 ➔ 內嵌 ➔ 依網址」** 貼上該網址即可顯示完整 3D 聖誕島與音樂播放器。

---

## 🔧 維護與跨年度調整

若後續需更換音樂曲目、更新 25 個單位官網連結、調整 6 組祝福語、重設年度祝福統計或搬遷至新的 Google 帳號，請參閱 [**系統維護與交接開發指南（`docs/MAINTENANCE.md`）**](./docs/MAINTENANCE.md)。

---

## 🙏 設計參考與致謝
本專案之 3D 微縮島嶼互動視覺與純程式碼程序化建模架構，參考 **沈柏洋（Puma）「HEART 政策島」**（<https://puma.taipei/heart-island>）之技術設計理念，並結合馬偕醫學大學公開校務與各單位官網資訊重新設計製作，僅供校園聖誕慶祝、教育推廣與技術交流展示使用。
