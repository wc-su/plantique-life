# PLANTIQUE LIFE

## 專案簡介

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
