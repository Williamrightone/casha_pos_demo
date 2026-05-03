# Casha POS · Admin Portal Prototype

純前端的 admin-portal 操作 demo — 所有資料寫死，無串接後端，可直接放上 GitHub Pages。

## 內容

| 角色 | 進入路徑 | 可操作頁面 |
| --- | --- | --- |
| 平台管理員 | `#/platform/dashboard` | Health Dashboard、餐廳管理、角色管理 (綁/解權限)、權限列表、功能選單 |
| 餐廳管理員 | `#/restaurant/dashboard` | 餐廳今日總覽、分店管理 (新增分店) |
| 分店管理員 | `#/branch/dashboard` | 分店今日看板、菜單管理、單品/類別、座位/QR Code |

登入頁有「一鍵以指定角色登入」按鈕，密碼可任意輸入。

## 本機預覽

任何靜態檔案伺服器都可以；別用 `file://` 直接開 (CDN 跨域會被擋)：

```sh
cd prototype
python3 -m http.server 8080
# 或
npx serve .
```

打開 http://localhost:8080。

## 部署到 GitHub Pages

兩種做法擇一：

### A. 用 `gh-pages` 分支 (整個 prototype 內容做為 root)

```sh
git checkout --orphan gh-pages
git rm -rf .
git checkout main -- prototype
mv prototype/* .
rmdir prototype
git add -A && git commit -m "deploy prototype"
git push origin gh-pages
```

到 repo Settings → Pages → Source 選 `gh-pages` 分支、`/` 目錄。

### B. 從 `main` 分支的 `/prototype` 子目錄發佈

repo Settings → Pages → Source 選 `main` 分支、`/prototype` 目錄。

兩種做法都不需要 build step，因為這個 prototype 是純靜態的 HTML/CSS/JS。

> 路由使用 hash mode (`#/platform/dashboard` 而非 `/platform/dashboard`)，所以**不需要** GitHub Pages 的 `404.html` rewrite trick — 重新整理任何頁面都不會 404。

## 技術細節

- **Vue 3** (`vue.global.prod.js`) — 使用 Options API + Composition API 混用，無 SFC、無 build。
- **Vue Router 4** — hash history。
- **Element Plus 2.10.5** — 全量 UMD 引入；圖示透過 `@element-plus/icons-vue` IIFE 全域註冊。
- **ECharts 5** — KPI 趨勢圖 / 占用率儀表 / 支付方式圓環圖。
- 全部從 unpkg CDN 載入，無 npm 依賴。

## 檔案結構

```
prototype/
├── index.html       入口；只負責掛載 Vue app + 載入 CDN
├── style.css        客製樣式 (品牌色 / sidebar / KPI 卡)
├── data.js          所有寫死資料 + fake API (帶 200~350ms 延遲模擬網路)
├── app.js           Vue components + router + 整個 SPA 邏輯
├── assets/
│   ├── casha_logo.png   (從 admin-portal 複製)
│   └── casha.svg
└── README.md
```

## 限制

這是 prototype，不要拿來當實作參考：

- 沒有真的 token / session — `setAuth` / `clearAuth` 只是 in-memory ref。
- 重新整理頁面後狀態會清空，會被導回 `/login` (因為沒登入態)。
- 部分操作 (新增餐廳 / 新增分店 / 切換啟用狀態) 會 mutate `data.js` 內存陣列，但只在當下 session 有效，重整即還原。
- 編輯 / 刪除 / 管理版本 / 新增類別等按鈕為示意性 disabled。
