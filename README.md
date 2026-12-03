# JustAfish 個人網站

以 React 19、Vite、TypeScript 與 Tailwind CSS v4 建立，部署目標為 GitHub Pages。

## 本機預覽

```sh
pnpm install
pnpm dev
```

## 修改網站內容

網站文字與列表資料放在 `src/content/`，不必修改 React 元件：

- `site.yaml`：名稱、簡介、所在地、聯絡方式、音樂與競賽。
- `projects.yaml`：專案清單（可選填 `order` 整數與 `YYYY-MM-DD` 格式的 `date` 控制排序）。
- `experience.yaml`：學歷、工作、社團、比賽和技能（各項目可選填 `order` 整數控制排序，並可用 `details` 條列細項）。
- `interests/*.yaml`：各個人興趣獨立設定檔（`reading.yaml` 閱讀與書櫃、`games.yaml` 遊戲與遊戲庫、`vtuber.yaml` 追 V 專區；可選填 `order`、`paragraphs`、`details`、`links`）。
- `friends.yaml`：友站列表（每筆含 `id`、`name`、`description`、`avatar`、`links`、`order`）。
- `articles/*.md`：文章。每篇文章使用 YAML frontmatter，至少填入 `title`、`date`（`YYYY-MM-DD`）和 `description`（可選填 `slug`、`tags`、`order`、`image`、`imageAlt`）；新增 Markdown 檔會自動加入文章列表並建立文章頁。

文章圖片放在 `public/images/articles/<slug>/`，Markdown 寫法：

```md
![圖片的替代文字](images/articles/first-post/sunset.webp)
```

請提供能描述圖片內容或用途的替代文字；裝飾性圖片可使用空替代文字（`![](...)`）。建置時會驗證 YAML schema、frontmatter、唯一 `id`/`slug`，以及本機圖片與非外部連結素材路徑是否存在且大小寫一致。圖片與靜態資源網址會依 `/afish-web/` 部署路徑解析。

## 指令

- `pnpm dev`：本機開發伺服器。
- `pnpm build`：檢查內容並建置網站，產生 GitHub Pages 路由 fallback。
- `pnpm preview`：預覽建置結果。
- `pnpm typecheck`：TypeScript 型別檢查。

## 部署

推送至 `main` 分支會觸發 `.github/workflows/deploy.yml`。請在 GitHub repository 的 **Settings → Pages** 將 Source 設為 **GitHub Actions**。


## revert

我在這次作業中用revert回復側邊攔波浪，因為效果後來跟改的幾版效果我覺得都沒有第一版的好

## pull request

ver backround與ver2 backround比較  
ver backround畫面比較集中在中間  
ver2 backround畫面橫向拓展至兩邊  
最後選擇ver2 backround比較不會有畫面擁擠與浪費空間的感覺
