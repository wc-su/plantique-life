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

| 資料表         | 內容                               | 一般會員       | 管理員         |
| -------------- | ---------------------------------- | -------------- | -------------- |
| `profiles`     | 會員名稱、角色                     | 讀、改自己的   | 讀、改全部     |
| `cart_items`   | 購物車（只存 `product_id`、`qty`） | 讀寫自己的     | —              |
| `cart_coupons` | 購物車套用的優惠券                 | 讀、刪除自己的 | —              |
| `coupons`      | 優惠券                             | 不能直接讀取   | 讀寫全部       |
| `orders`       | 訂單、付款狀態                     | 讀自己的       | 讀、改、刪全部 |
| `order_items`  | 訂單品項（商品快照）               | 讀自己的       | 讀全部         |

需要跨表、一次處理多筆，或超出一般會員權限的操作，用資料庫函式（RPC）處理：

- `add_to_cart`：一次加入多筆商品，已有的商品把數量加上去（訪客購物車登入後合併時使用）
- `get_cart`：一次取得購物車和套用中的優惠券，並刪除已失效的優惠券
- `apply_coupon`：檢查優惠碼並套用到購物車，不必開放讀取整張 `coupons`
- `create_order`：在同一個交易裡建立訂單、寫入品項快照、清空購物車
- `pay_order`：把自己的訂單改成已付款

`add_to_cart` 只寫入自己的購物車，RLS 本來就允許，所以用一般權限執行。其他四個函式用 `security definer`（以建立者的身分執行、略過 RLS），因為它們要做一般會員沒有權限的事：`get_cart`、`apply_coupon` 要讀取 `coupons`，`create_order` 要新增訂單，`pay_order` 要修改付款狀態。函式裡都會用 `auth.uid()` 篩選，只能處理自己的資料。

### 已知限制

- **商品單價由前端送出**：商品仍在課程 API，Supabase 查不到價格，所以建立訂單時，商品的名稱、單價、圖片由前端送出存成快照。數量和優惠券是從資料庫讀取，總金額也在資料庫計算，改 request 裡的這些值不會生效；但單價本身可以被竄改（例如用 DevTools 修改請求）。改善方式是把商品也搬到 Supabase，由 `create_order` 直接查詢表格取得價格。
- **免費方案閒置會暫停**：Supabase 免費專案一週沒有使用會自動暫停，暫停期間 Demo 無法登入、讀不到購物車和訂單。
- **後台只有桌機版面**：後台沒有做 RWD，表格和側邊面板在手機上會擠在一起，建議使用桌機瀏覽；前台有支援手機。

### 遷移紀錄

- **讀取、修改、刪除被 RLS 擋下時不會報錯**：只會回傳空陣列，看不出是沒有資料還是被擋下。修改、刪除時加上 `.select()`，確認實際調整的資料。
- **只靠 RLS，管理員在前台會看到別人的訂單**：訂單的 policy 讓管理員可以看到全部資料。管理員帳號在查詢前台「我的訂單」時，如果只靠 RLS 過濾，會拿到所有會員的訂單。所以前台查詢一律自己加上 `user_id` 條件。
- **前後台同帳號會互相登出**：`signOut()` 預設會撤銷這個帳號所有的登入。前後台用不同的 `storageKey` 分開存，登出改用 `scope: 'local'`，只登出目前這一邊。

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

`.env` 已經在 repo 裡，clone 下來就能直接執行。主要的變數：

| 變數                                          | 說明                                       |
| --------------------------------------------- | ------------------------------------------ |
| `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY` | Supabase 專案的網址和 anon key             |
| `VITE_BASE_URL`、`VITE_API_PATH`              | 課程 API 的網址和 API path（商品資料）     |
| `VITE_REPO`                                   | 部署的路徑，對應 GitHub Pages 的 repo 名稱 |

其他變數（網頁標題、分享預覽圖等）只影響 `index.html` 的網頁標題和 meta 標籤。

要接自己的 Supabase 時，在根目錄新增 `.env.local`，只寫要覆寫的變數：

```sh
VITE_SUPABASE_URL=你的 Supabase 專案網址
VITE_SUPABASE_ANON_KEY=你的 anon key
```

值在 Supabase Dashboard 的 Project Settings 取得：Data API 的網址（只取到 `.supabase.co`，不含後面的 `/rest/v1/`）、API Keys 的 anon key。anon key 會出現在前端，安全靠 RLS 保護；`service_role` key 會略過 RLS，不能放進前端或 commit。

### 建立資料庫

接自己的 Supabase 時，需要先建立資料表：

1. 依檔名順序執行 SQL

   在新的 Supabase 專案中，打開 Dashboard 的 SQL Editor，依序貼上 `supabase/schema/01_` ~ `06_` 的內容並執行。後面的檔案會用到前面建立的資料表和函式，順序不能調換；RLS 也會在執行時一併開啟。

2. 註冊帳號，再改成管理員

   先在前台註冊一個帳號，再到 SQL Editor 執行以下 SQL，把這個帳號改成管理員。`profiles` 有 trigger 會擋下非管理員修改角色，所以要在交易裡暫時關掉：

   ```sql
   begin;
   alter table public.profiles disable trigger before_profile_update;
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = '你的 email');
   alter table public.profiles enable trigger before_profile_update;
   commit;
   ```

3. 準備課程 API 的帳號

   後台登入時會同時登入課程 API，所以還需要六角學院課程 API 的帳號（和 Supabase 管理員使用同一組 email、密碼），並把 `VITE_API_PATH` 改成自己的 API path。

### Supabase 設定

Dashboard 的設定不在 SQL 程式碼中，接自己的 Supabase 時要手動調整：

1. 密碼規則

   在 Dashboard 的 Authentication → Sign In / Providers → Email，設定：
   - Minimum password length 確認為 6（最短 6 個字元）
   - Password Requirements 選「Lowercase, uppercase letters and digits」（大小寫字母和數字都要有）

   這個規則和前台註冊、後台登入的驗證規則一致；Supabase 預設只檢查長度，沒有調整的話，繞過前端直接呼叫 API 就能用弱密碼註冊。

2. 關閉 Confirm email

   同樣在 Sign In / Providers，將 Confirm email 關閉（註冊後直接登入，省略收驗證信的步驟）。

   為什麼關閉：Supabase 內建的寄信服務限制很多（寄送數量少，只適合測試），開啟後使用者可能收不到驗證信、無法登入。若要正式上線，要開啟並設定自己的 SMTP（寄信伺服器）。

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
