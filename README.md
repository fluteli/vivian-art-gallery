# 桂芬的繪畫園地（新版）

桂芬 Vivian 的線上畫廊：油畫、素描、色鉛筆、代針筆。
舊站 https://fluteli.github.io/ 不受影響，本站為另外新建的網站。

## 檔案說明

- `index.html`：網站首頁（畫廊、分類、搜尋、放大欣賞、關於我）
- `styles.css`：版面與色彩
- `app.js`：篩選、搜尋、排序、燈箱邏輯
- `artworks.json`：作品資料（名稱、媒材、日期、主題、照片路徑）
- `data.js`：由 `artworks.json` 產生的前端資料，勿手改
- `images/artworks/`：作品照片
- `images/about.jpg`：作者照片
- `sync_data.py`：新增/修改作品後執行，重新產生 `data.js`

## 新增作品

1. 把照片放進 `images/artworks/`（建議寬度至少 1200px，JPG）。
2. 在 `artworks.json` 加一筆資料（id 不可重複，medium 填 油畫/素描/色鉛筆/代針筆，
   mediumSlug 對應 oil/sketch/color-pencil/technical-pen）。
   新作品加上 `"pinned": true` 和 `"addedAt": "YYYY-MM-DD"`，就會排在首頁作品列表最前面並顯示「新作」標籤。
3. 執行 `python3 sync_data.py`。
4. 重新上架（push 到 GitHub，GitHub Pages 會自動更新）。

## 本機預覽

直接用瀏覽器打開 `index.html` 即可，或執行 `python3 -m http.server` 後開 http://localhost:8000
