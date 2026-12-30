# AGENTS.md

## 專案目標

JustAfish 個人網站，面向繁體中文（台灣）讀者，提供首頁（`home`）、關於我（`about`，整併個人簡介與學歷／比賽／社團／工作／技能）、文章列表與全文（`blog`）、專案列表（`project`）、個人興趣總覽與分類頁（`interest`），以及友站列表與聯絡方式（`friends`，路由 `/contact`）。

網站以 React 19、Vite、TypeScript 與 Tailwind CSS v4 建置，並以 `/afish-web/` 作為 base path 部署於 GitHub Pages。

## 指定技術堆疊

- React 19、Vite、TypeScript、Tailwind CSS v4（CSS-first，`@tailwindcss/vite`）
- pnpm 為唯一允許的套件管理器；禁止使用 npm、yarn、bun，也不要產生或更新其 lockfile。
- Base UI：`@base-ui/react`（`Button`、`Collapsible`、`Dialog`）
- TanStack Router：`@tanstack/react-router` 與 `@tanstack/router-plugin`（檔案式路由）
- `clsx` + `tailwind-merge`：集中包裝為共用 `cn()` helper（`src/lib/utils.ts`）
- `lucide-react`：介面圖示（Discord／GitHub／X 等自訂 SVG 圖示集中於 `SidebarSocials.tsx`）
- `motion`（`motion/react`）：微互動動畫（`DecodeText`、側欄社群複製提示等，須尊重 `prefers-reduced-motion`）
- `yaml` + `zod`：YAML 與 Markdown frontmatter 解析、型別推導與驗證
- `react-markdown` + `remark-gfm`：安全渲染 Markdown 文章

未經需求不要替換上述框架、路由器、元件庫或套件管理器。新增依賴或改建置設定前，先檢查 `package.json`、`pnpm-lock.yaml` 與 `vite.config.ts`，並沿用已鎖定的版本與指令。

## 目前專案架構

```text
.
├─ .github/workflows/
│  └─ deploy.yml                 # GitHub Pages 自動建置與部署流程
├─ public/                       # 不需打包處理的靜態檔案
│  ├─ favicon.svg                # 網站向量小魚圖示
│  ├─ favicon.png                # 網站圖示與 Apple Touch 圖示
│  └─ images/
│     └─ profile/                # 個人照片與網站共用圖片（如 avatar-sketch.jpg、site-background.jpg）
├─ scripts/
│  ├─ validate-content.mjs       # build 前驗證 YAML、frontmatter、slug 與本機素材路徑
│  └─ copy-404.mjs               # build 後複製 dist/index.html 為 dist/404.html 支援 SPA 路由
├─ src/
│  ├─ routes/                    # TanStack Router 檔案式路由
│  │  ├─ __root.tsx              # 根路由、head 設定、全站 shell 與 404 頁面
│  │  ├─ index.tsx               # 首頁（自我介紹、統計卡片、音樂清單、近期動態、最新文章與精選專案）
│  │  ├─ about.tsx               # 關於我（簡介、學歷、比賽、社團、工作、技能）
│  │  ├─ projects.tsx            # 專案列表與五星評分互動
│  │  ├─ articles/
│  │  │  ├─ index.tsx            # 文章列表與標籤篩選
│  │  │  └─ $slug.tsx            # 單篇文章正文與標籤
│  │  ├─ interests/
│  │  │  ├─ index.tsx            # 個人興趣總覽
│  │  │  ├─ $slug.tsx            # 單一興趣分類詳細頁
│  │  │  └─ reading/
│  │  │     └─ $bookId.tsx       # 書櫃單本書籍詳細頁（書中句子與完整書評）
│  │  └─ contact.tsx             # 友站列表（固定副標）與聯絡方式
│  ├─ components/
│  │  ├─ layout/                 # SiteLayout、SiteHeader、SiteNav、SiteFooter、SidebarPlayer、SidebarSocials、SidebarWave
│  │  ├─ ui/                     # button、BusyFish、CursorFish、DecodeText、PlayPauseMorph、SegmentedFilter、SiteStarfield、StarRating、TiltCard
│  │  └─ content/                # ArticleCard、ExperienceSection、InterestZones、MarkdownContent、MusicPlayer、PageHeading
│  ├─ content/
│  │  ├─ articles/               # 文章正文：Markdown（.md）
│  │  ├─ reading/                # 閱讀書櫃個別條目：Markdown（.md）
│  │  ├─ game/                   # 遊戲庫個別條目：Markdown（.md）
│  │  ├─ vtuber/                 # 追 V 專區個別條目：Markdown（.md）
│  │  ├─ interests.yaml          # 個人興趣三大專區標題與簡介設定
│  │  ├─ site.yaml               # 名稱、頭像、別名、標語、簡介、音樂播放清單與側欄社群連結
│  │  ├─ experience.yaml         # 學歷、比賽、社團、工作與技能
│  │  ├─ projects.yaml           # 專案列表與中繼資料
│  │  └─ friends.yaml            # 友站列表資料
│  ├─ lib/
│  │  ├─ content.ts              # 載入、解析、驗證與排序所有 YAML/Markdown 內容
│  │  ├─ content-schema.ts       # Zod schema 與共用 TypeScript 型別
│  │  ├─ music.ts                # Spotify 嵌入連結解析與歌單共用常數
│  │  ├─ music-context.tsx       # 側邊欄與首頁同步播放器狀態與 Spotify Embed IFrame API 控制
│  │  └─ utils.ts                # cn() 等共用工具
│  ├─ styles/
│  │  └─ globals.css             # Tailwind v4 入口、全站 tokens 與樣式
│  ├─ main.tsx                   # React 入口與 Router 掛載
│  ├─ router.tsx                 # Router 建立與 basepath（/afish-web）設定
│  └─ routeTree.gen.ts           # TanStack Router 自動產生；不可手動編輯
├─ index.html
├─ vite.config.ts
├─ tsconfig.json
├─ package.json
└─ pnpm-lock.yaml
```

## 內容格式與載入規則

- 可由網站編輯者新增或更新的文案與資料應放在 `src/content/` 的 YAML 或 Markdown 檔，不要把主要內容硬編碼在 React route 或展示元件中；UI 明確規定固定文案者除外（例如 `/contact` 友站列表副標題固定為 `程式小白!努力升級!向各位大老看齊!`）。
- 使用 YAML（`.yaml`）存放結構化資料：
  - `site.yaml`：網站名稱、頭像（`avatar`、`avatarAlt`）、背景圖（`backgroundImage`）、別名（`aliases`）、標語（`tagline` 支援字串或字串陣列）、簡介（`introduction`）、所在地、`contact`、`musicIntro`、`music`（曲目清單，目前以 Spotify 連結搭配播放介面呈現）、`socials`（側邊欄社群圖示，支援 `href` 外部連結或 `copyValue` 點擊複製），以及 `competitions`（首頁「最近在忙...」會彙整此欄與 `experience.yaml` 中含「報名中」的競賽項目）。
  - `projects.yaml`：專案清單（`slug`、`title`、`description`、`date`、`order`、`tags`、`links`、`featured`）。專案卡片目前不顯示標籤（不渲染 `tags`）；首頁「爆肝製作中」會優先顯示 `featured: true` 的專案。
  - `experience.yaml`：工作（`work`）、學歷（`education`）、社團（`clubs`）、比賽（`competitions`）與技能（`skills`），皆於 `/about` 頁呈現。每個經歷項目支援 `id`、`period`、`title`、`organization`、`description`、`details`（字串或 `{ period, text }`）與 `order`。
  - `interests.yaml` 與 `reading/*.md`、`game/*.md`、`vtuber/*.md`：由 `interests.yaml` 定義三大興趣專區標題與簡介，各條目皆為獨立 `.md` 檔（YAML frontmatter 放結構欄位、Markdown 正文放書評／遊玩心得／推坑心得），產生 `/interests` 總覽與 `/interests/$slug` 專區（包含閱讀「書櫃」、遊戲「遊戲庫」與「Vtuber 專區」）。
  - `friends.yaml`：友站清單（`id`、`name`、`description`、`avatar`、`links`、`order`），顯示於 `/contact` 頁的格狀卡片。
- 使用 Markdown（`.md`）存放文章正文，一篇文章一個檔案，放在 `src/content/articles/`。每篇文章開頭須有 YAML frontmatter，至少包含 `title`、`date`、`description`，可選填 `slug`、`tags`（文章列表 `/articles` 支援依標籤篩選，卡片與內文頁皆顯示標籤）、`order`、`image`、`imageAlt`（有 `image` 時必填）。
- 圖片檔案放在 `public/images/`：共用個人圖片放入 `public/images/profile/`；若有文章圖片，依文章 slug 放入 `public/images/article/<slug>/`。使用描述性、小寫、連字號分隔的檔名，優先使用 WebP、AVIF 或已最佳化的 JPEG/PNG。勿在 `public/` 留下空的 `.gitkeep` 等佔位檔，避免被打包複製至 `dist/`。
- 在 Markdown 中用標準圖片語法插入圖片並提供有意義的替代文字，例如 `![在湖邊拍攝的夕陽](images/article/first-post/sunset.webp)`。所有本機資源路徑須透過 `assetUrl()` 依 `import.meta.env.BASE_URL` 解析；避免寫死 `/images/...`，確保 GitHub Pages 子路徑部署正常顯示。
- 裝飾性圖片使用空替代文字（`![](路徑)`）；承載資訊的圖片須提供具體替代文字。`scripts/validate-content.mjs` 會在建置時檢查本機圖片／素材檔案存在且大小寫完全一致（外部 `http(s)://` 連結會跳過本機檢查）。
- 日期使用 ISO `YYYY-MM-DD` 格式，且須為有效日曆日期。列表排序由 `src/lib/content.ts` 依 `order`、日期與 `id`/`slug` 明確排序，不依賴檔案順序。
- `src/lib/content.ts` 是唯一的內容載入層；`import.meta.glob`、YAML/frontmatter 解析與驗證錯誤格式皆集中於此，React routes 與元件只消費已驗證且型別明確的資料。
- Markdown 正文透過 `MarkdownContent`（`react-markdown` + `remark-gfm`）轉為 React 元素；不直接插入未處理的原始 HTML，本機相對圖片路徑會自動交由 `assetUrl()` 解析。

## 架構規則

- `src/routes/` 只負責路由、頁面 metadata（`head`）與版面組合；共用外框與元件放在 `src/components/`。
- 側欄與行動版導覽順序固定為：`home`（`/`）、`about`（`/about`）、`blog`（`/articles`）、`project`（`/projects`）、`interest`（`/interests`）、`friends`（`/contact`）。底部透過 `SidebarSocials` 呈現社群圖示（包含 Discord ID 點擊複製與下方提示）。
- `/experience` 不作為獨立 App 路由；所有經歷內容統一呈現於 `/about`。
- TanStack Router 的檔案命名須遵循 file-based routing 慣例；`src/routeTree.gen.ts` 由外掛／Vite 自動產生，不可手動修改。
- `components/ui/` 封裝互動與基礎 UI 元件時，須保留 Base UI 的鍵盤操作、焦點管理與 ARIA 行為；`components/content/` 放網站領域專用展示元件。
- `src/lib/utils.ts` 提供 `cn()`，以 `clsx` 與 `tailwind-merge` 合併 class；不要重複建立同功能 helper。
- Tailwind CSS v4 使用 CSS-first 設定；全站 tokens、顏色、字體與版面樣式集中在 `src/styles/globals.css`，延續黑底（`#000000`）、白／灰文字（`#ececec` / `#9ba1a8`）、淺藍強調色（`#8fcbff`）與 Noto Sans TC／Noto Serif TC 視覺識別。
- TypeScript 維持 `strict`、`noUnusedLocals`、`noUnusedParameters`；避免不必要的 `any`。

## 內容原則

- 未經核實的個人經歷、職業、學歷與聯絡資訊不得擅自編造或當作真實事實寫入內容。

## 可存取性與內容

- 使用語意化 HTML，頁面維持清楚的標題階層與繁體中文內容。
- 互動控制項須可用鍵盤操作、具備 `:focus-visible` 焦點樣式與適當的 ARIA 標記（例如文章標籤篩選與近期動態滾輪按鈕的 `aria-pressed`、Discord 複製提示的 `aria-live="polite"`）。
- Lucide 與社群裝飾圖示在有文字標籤或外層按鈕已提供 `aria-label` 時加上 `aria-hidden="true"`。
- 品牌名稱對外呈現維持 `justAfish`／`JustAfish`；避免在使用者介面露出建置工具或框架實作細節。

## 套件與指令

先檢視 `package.json` 中的 scripts 再執行；所有依賴管理與腳本一律使用 pnpm：

- `pnpm dev`：啟動 Vite 本機開發伺服器並同步更新 `src/routeTree.gen.ts`
- `pnpm typecheck`：執行 `tsc --noEmit` 型別檢查
- `pnpm build`：執行 `node scripts/validate-content.mjs && vite build && node scripts/copy-404.mjs`（驗證內容與本機路徑、產生 `dist/` 與 GitHub Pages SPA `404.html`）
- `pnpm preview`：預覽建置後的 `dist/` 靜態產物
