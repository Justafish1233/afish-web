# AGENTS.md

## 專案目標

JustAfish 個人網站，面向繁體中文（台灣）讀者，提供首頁、關於我、經歷、專案、文章、興趣與聯絡資訊。網站目標架構為 React 19、Vite、TypeScript 與 Tailwind CSS v4；若實際 repo 尚未完成遷移，先檢視實際檔案，不要假設目標架構已安裝或可執行。

## 指定技術堆疊

- React 19、Vite、TypeScript、Tailwind CSS v4
- pnpm 為唯一允許的套件管理器；禁止使用 npm、yarn、bun，也不要產生或更新其 lockfile。
- Base UI：`@base-ui/react`
- TanStack Router：檔案式路由
- `clsx` + `tailwind-merge`：集中包裝為共用 `cn()` helper
- `lucide-react`：圖示

未經需求不要替換上述框架、路由器、元件庫或套件管理器。新增依賴或改建置設定前，先檢查現有 manifest 與 lockfile，並沿用已鎖定的版本。讀取 YAML 與 Markdown 所需的 parser、Vite plugin 或渲染工具，依下方內容規則選用與目前 Vite/TypeScript 相容的方案，並使用 pnpm 管理。

## 目標專案架構

遷移後採用以下分層；若現有專案已有清楚且一致的命名，可沿用而不必為了符合樹狀圖任意搬動檔案。

```text
.
├─ public/                       # 不需打包處理的靜態檔案，如 favicon、音檔、圖片
│  └─ images/
│     ├─ articles/               # 文章圖片，依文章 slug 分子資料夾
│     └─ profile/                # 個人照片與網站共用圖片
├─ src/
│  ├─ routes/                    # TanStack Router 檔案式路由
│  │  ├─ __root.tsx             # 根路由、全站 shell
│  │  ├─ index.tsx              # 首頁
│  │  ├─ about.tsx              # 關於我
│  │  ├─ experience.tsx         # 經歷
│  │  ├─ projects.tsx           # 專案列表
│  │  ├─ articles/
│  │  │  ├─ index.tsx           # 文章列表
│  │  │  └─ $slug.tsx           # 單篇文章
│  │  ├─ interests.tsx          # 個人興趣
│  │  └─ contact.tsx            # 聯絡
│  ├─ components/
│  │  ├─ layout/                # SiteHeader、SiteNav、SiteFooter、頁面容器
│  │  ├─ ui/                    # 封裝 Base UI 的共用基礎元件
│  │  └─ content/               # 專案卡片、文章摘要、時間軸等展示元件
│  ├─ content/
│  │  ├─ articles/              # 文章正文：Markdown（.md）
│  │  ├─ projects.yaml          # 專案列表與中繼資料
│  │  ├─ experience.yaml        # 經歷、學歷、技能
│  │  ├─ interests.yaml         # 興趣項目
│  │  └─ site.yaml              # 個人簡介、聯絡方式與網站設定
│  ├─ lib/
│  │  ├─ content.ts             # 載入、解析及整理內容資料
│  │  ├─ content-schema.ts      # YAML/Markdown 中繼資料的型別與驗證
│  │  └─ utils.ts               # cn() 等共用工具
│  ├─ styles/
│  │  └─ globals.css            # Tailwind v4 入口、全站 tokens 與基礎樣式
│  ├─ router.tsx                # Router 建立與設定
│  └─ routeTree.gen.ts          # 自動產生；不可手動編輯
├─ index.html
├─ vite.config.ts
├─ tsconfig.json
├─ package.json
└─ pnpm-lock.yaml
```

## 內容格式與載入規則

- 可由網站編輯者新增或更新的文案與資料應放在 `src/content/` 的 YAML 或 Markdown 檔，不要把主要內容硬編碼在 React route 或展示元件中。
- 使用 YAML（`.yaml`）存放欄位固定、需要列表或排序的結構化資料：`site.yaml` 存個人簡介、聯絡方式及網站設定；`projects.yaml` 存專案；`experience.yaml` 存工作、學歷與技能；`interests.yaml` 存興趣。每筆資料需有穩定且唯一的 `id` 或 `slug`，欄位結構須由 schema 定義。
- 使用 Markdown（`.md`）存文章正文，一篇文章一個檔案，放在 `src/content/articles/`。每篇文章開頭使用 YAML frontmatter，至少包含 `title`、`date`、`description`，並使用 `slug` 或以檔名作為唯一 slug。正文可使用標題、段落、清單、連結與圖片等支援的 Markdown 語法。
- 圖片檔案放在 `public/images/`：文章圖片依文章 slug 放入 `public/images/articles/<slug>/`，共用個人照片或網站圖片放入 `public/images/profile/` 或合適的子資料夾。使用描述性、小寫、以連字號分隔的檔名；優先使用適合網頁的壓縮格式（如 WebP、AVIF 或已最佳化的 JPEG/PNG）。
- 在 Markdown 中用標準圖片語法插入圖片並提供有意義的替代文字，例如 `![在湖邊拍攝的夕陽](images/articles/first-post/sunset.webp)`。內容載入/渲染層須依網站部署 base path 將相對圖片路徑解析到 `public/`；避免寫死網域或以 `/images/...` 假設網站部署在網域根目錄，確保 GitHub Pages 專案路徑部署可正常顯示。
- 裝飾性圖片使用空替代文字（`![](路徑)`）；若圖片承載資訊，替代文字須描述其內容或用途。圖片連結要檢查目標檔案存在、大小寫一致；不可只加入無效路徑。
- 日期使用 ISO `YYYY-MM-DD` 格式。列表排序由程式明確依日期或 `order` 欄位排序，不依賴 YAML 檔案中的偶然排列或作業系統檔案順序。
- 建立單一內容載入層（`src/lib/content.ts`），由它載入 YAML 與 Markdown、解析 frontmatter、產生文章列表和單篇文章資料。React routes/components 只消費已解析且型別明確的資料，不在多個頁面重複讀檔或解析。
- Vite 對 YAML/Markdown 的載入須使用明確設定且與 production build 相容的 parser/plugin。Markdown 顯示前須經可信任的 Markdown renderer 轉為 React 可呈現內容；不要直接把未處理的原始字串插入 HTML。若支援 HTML，預設關閉或使用可靠的清理流程。
- 在載入時驗證 YAML 欄位、frontmatter、日期、必要字串與唯一 slug；錯誤訊息應指出來源檔名和欄位，讓編輯者容易修正。新增內容格式或欄位時，同步更新 schema 與必要文件。
- Vite 的 glob 匯入或 plugin 設定應集中在內容載入層；不要在每個 route 自行使用 `import.meta.glob`、檔案讀取或 YAML/Markdown parser。
- 新增文章時只需新增 Markdown 檔；文章列表與單篇文章路由應由同一內容來源產生。新增專案、經歷、興趣或基本資料時修改相應 YAML 檔，不需複製 JSX 卡片。

## 架構規則

- `src/routes/` 只負責路由、載入頁面資料與組合頁面；共用版面和可重用 UI 放在 `components/`。
- TanStack Router 的路徑和檔名需遵循 file-based routing 慣例。`routeTree.gen.ts` 由工具產生；修改路由後透過既有 pnpm script 更新，不直接手改產生檔。
- 重複的導覽列和頁尾由根路由共用 shell 提供。個別 route 設定正確的頁面標題、導覽目前狀態與必要的 metadata。
- `components/ui/` 封裝 Base UI 元件時保留其鍵盤操作、焦點管理與 ARIA 行為。`components/content/` 放網站領域專用的展示元件，不與基礎 UI 混在一起。
- `lib/utils.ts` 提供 `cn()`，以 `clsx` 組合條件 class 並交由 `tailwind-merge` 解決 Tailwind 衝突；不要重複建立 helper。
- Tailwind CSS v4 使用 CSS-first 設定；全站顏色、字體與共用樣式集中在 `globals.css`。延續黑底、白／灰文字、淺藍強調色，以及 Noto Sans TC／Noto Serif TC 的視覺識別。
- TypeScript 避免不必要的 `any`；共用資料結構明確定型，元件 props 應可讀且範圍精簡。

## 現有網站內容與遷移參考

目前 `C:\afish-web\` 根目錄仍是靜態網站，尚未建立 React/Vite 檔案：

- `index.html`：首頁、自我介紹、音樂播放清單、統計與最新內容。
- `about me.html`：關於我、經歷、學歷與技能。
- `project.html`：專案列表。
- `artisles.html`：文章列表；檔名有拼字錯誤。新路由可用正確的 `/articles`，但遷移時要保留舊網址的相容導向。
- `articles/`：個別文章，目前包含 `first-post.html`。
- `interest.html`：個人興趣。
- `contact.html`：聯絡方式。
- `home.html`：轉址至 `index.html` 的舊首頁別名。
- `experience.html`：目前空白預留頁。
- `style.css`、`script.js`：目前網站的外觀和互動參考。

遷移時保留網站內容和品牌識別。原首頁有年份、專案數、文章數、競賽數、音樂播放清單等互動；逐項確認哪些要保留並在新架構實作。音樂引用 `music/` 下的音檔，但目前專案未包含該資料夾或音檔，不要假設素材存在。範例職業、學經歷和聯絡資料不是已核實的個人事實，不得擅自改成真實陳述。

## 可存取性與內容

- 使用語意化 HTML，頁面維持清楚的標題階層與繁體中文內容。
- 互動控制項須可用鍵盤操作、有可見焦點和可存取名稱；保留 Base UI 的可存取行為。
- Lucide 裝飾圖示對輔助科技隱藏；具有操作意義的圖示須提供名稱。
- 品牌名稱維持 `JustAfish`。避免在使用者介面加入建置、框架等實作細節。

## 套件與指令

- 套件安裝、移除、執行 scripts 一律使用 pnpm。
- 先讀 `package.json`、`pnpm-lock.yaml` 與 Vite 設定，再使用 repo 已定義的指令；不要猜測 scripts。
- 若目標架構尚未落地，先確認遷移範圍並逐步建立必要設定；套件管理檔只能是 pnpm 格式。


