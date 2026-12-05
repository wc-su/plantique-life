# PLANTIQUE LIFE

## 專案簡介

植感生活是一個植物電商網站：前台可以瀏覽商品、加入購物車、套用優惠券並結帳，後台可以管理商品、訂單和優惠券。

原本是六角學院的團隊專案（[原專案 repo](https://github.com/kira134679/plantique-life)），課程提供的 API 無法區分會員，所有人共用同一個購物車和訂單。我在團隊版本之後獨立延伸，把會員、購物車、訂單、優惠券改用 Supabase，用 RLS（資料庫的權限規則）讓每個會員只看得到自己的資料。

- [開啟線上 Demo](https://wc-su.github.io/plantique-life/)
- 測試帳號（前台會員）：demo@example.com /
  - 公開帳號，資料可能被其他人修改，請勿輸入真實個人資料；也可以自行註冊
- 後台管理員帳號不公開，畫面見下方截圖；需要試用請來信：theblissout@gmail.com

![前台首頁](docs/screenshots/home.webp)

## 技術

## 個人負責範圍

## Supabase 設計

### 資料表與 RLS

### 已知限制

### 遷移紀錄

## 本機執行

### Node.js 版本

- 專案的 Node.js 版本需為 v20.19.4 以上
- 查看自己版本指令：`node -v`

### Clone 專案

```sh
git clone https://github.com/wc-su/plantique-life.git
```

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

若沒有自動開啟瀏覽器，可嘗試手動在瀏覽器上輸入
`http://localhost:5173/<專案名稱>/`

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
├── assets
|  ├── images          // 圖片放置處
|  ├── js              // JS 放置處，每個頁面獨立一個 JS
|  └── scss            // SCSS 的樣式放置處，每個頁面獨立一個 scss
|     ├── base
|     ├── components
|     ├── layout
|     └── utils
├── components         // 元件放置處
├── docs
├── layout             // ejs 模板放置處
├── package-lock.json
├── package.json
├── pages              // 頁面放置處
└── vite.config.js
```

### 注意事項

- 已將 pages 資料夾內的 index.html 預設為首頁，建議不要任意修改 index.html 的檔案名稱
