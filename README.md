# PLANTIQUE LIFE

## 專案簡介

植感生活是一個多肉植物電商網站：前台可以瀏覽商品、加入購物車、套用優惠券並結帳，後台可以管理商品、訂單和優惠券。

原本是六角學院的團隊專案（[原專案 repo](https://github.com/kira134679/plantique-life)），課程提供的 API 無法區分會員，所有人共用同一個購物車和訂單。我在團隊版本之後獨立延伸，把會員、購物車、訂單、優惠券改用 Supabase，用 RLS（資料庫的權限規則）讓每個會員只看得到自己的資料。

- [開啟線上 Demo](https://wc-su.github.io/plantique-life/)
- 測試帳號（前台會員）：demo@example.com /
  - 公開帳號，資料可能被其他人修改，請勿輸入真實個人資料；也可以自行註冊
- 後台管理員帳號不公開，畫面見下方截圖；需要試用請來信：theblissout@gmail.com

![前台首頁](docs/screenshots/home.webp)

## 技術

- 核心：React 19、Vite 7、React Router v7、Redux Toolkit
- 表單：react-hook-form + zod
- 樣式：Bootstrap 5、react-bootstrap、SCSS
- 資料：Supabase（會員、購物車、訂單、優惠券）、axios（商品）
- 開發與部署：ESLint、Prettier、husky、GitHub Actions → GitHub Pages

## 個人負責範圍

### 六角學院團隊專案（2025/07-2026/04）

專案分兩個階段：先用 EJS 切版（2025/07-11，5 人），之後改寫成 React（2025/12-2026/04，4 人）。

- 結帳流程：EJS 階段負責切版，React 階段改寫並完成表單驗證（react-hook-form + zod）、建立訂單、付款
- 會員中心：訂單列表、訂單明細、重新付款
- 後台訂單管理：訂單列表、分頁、修改、刪除
- About 頁面

### 個人延伸：遷移到 Supabase（2026/09-12）

課程 API 無法區分會員，所有人共用同一個購物車和訂單，所以把以下資料改用 Supabase，商品維持使用課程 API：

- 會員：Supabase Auth 註冊登入，表格 `profiles` 用來記錄角色（一般會員／管理員）
- 購物車：每個會員一份，訪客購物車登入後合併
- 訂單、付款：用資料庫函式（RPC）建立訂單，存商品快照
- 優惠券：前台用資料庫函式查詢，避免洩漏所有優惠碼
- 後台：同時登入課程 API 和 Supabase，只有管理員能管理全部資料
- 權限：每張表都設定 RLS，詳見 [Supabase 設計](#supabase-設計)

## Supabase 設計

### 資料表與 RLS

### 已知限制

### 遷移紀錄

## 本機執行

### Clone 專案

```sh
git clone https://github.com/wc-su/plantique-life.git
cd plantique-life
```

### Node.js 版本

- 專案的 Node.js 版本需為 v20.19.4 以上
- 查看自己版本指令：`node -v`
- 有安裝 nvm 的話，在專案資料夾執行 `nvm use` 即可切換到指定版本（版本記錄在 `.nvmrc`，若沒安裝這個版本，可執行 `nvm install`）

### 環境變數

### 建立資料庫

### Supabase 設定

### 安裝套件

```sh
npm install
```

### 執行開發模式

```sh
npm run dev
```

其他指令見 `package.json` 的 `scripts`。

若沒有自動開啟瀏覽器，可嘗試手動在瀏覽器上輸入
`http://localhost:5173/plantique-life/`

## 開發

### 安裝擴充功能

#### 必須安裝

- [EditorConfig for VS Code](https://marketplace.visualstudio.com/items?itemName=EditorConfig.EditorConfig)
- [Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

#### 建議安裝

- [Bootstrap IntelliSense](https://marketplace.visualstudio.com/items?itemName=hossaini.bootstrap-intellisense)

### 資料夾結構

```
plantique-life/
├── src/
|  ├── api/            // clients：axios 和 Supabase 的連線；services：各功能的 API
|  ├── assets/         // 圖片、SCSS
|  ├── components/     // 共用元件
|  ├── const/          // 常數
|  ├── hook/           // 自訂 hook（例如訪客購物車登入後合併）
|  ├── layout/         // 前台 Navbar、Footer，後台版面
|  ├── middleware/     // Redux middleware（訪客購物車存進 localStorage）
|  ├── router/         // 路由設定
|  ├── slice/          // Redux slice
|  ├── store/          // Redux store
|  ├── utils/          // 共用函式（錯誤訊息、日期格式等）
|  └── views/          // 頁面（前台、member、shopping-cart、後台 admin）
├── supabase/schema/   // 資料表、RLS、函式的 SQL，依檔名順序執行
├── docs/              // README 用的截圖、團隊文件
└── .github/workflows/ // CI、自動部署
```
