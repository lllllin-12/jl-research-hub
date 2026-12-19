# JL 產業研究總站

把每份產業研究講義集中展示、分類並互相串聯的靜態網站，用 GitHub Pages 免費託管。

## 資料夾

```
explainers/<產業>/<講義>/index.html   講義原檔，照原樣放
catalog/explainers/<產業>--<講義>.yaml 每份講義的資料卡（分類、標籤、連結）
catalog/industries/<產業>.yaml        產業定義（大類、上層產業、價值鏈階段）
catalog/companies.yaml                公司名冊
catalog/taxonomy.yaml                 固定清單（大類、主題、終端市場、地區…）
site/                                 網站程式，平常不用碰
scripts/                              檢查與上架工具
```

## 上架一份新講義（手動版）

1. 把講義放到 `explainers/<產業>/<講義>/index.html`（資料夾名用英文小寫加連字號）。
2. 新產業的話，複製 `catalog/industries/optical.yaml` 改成新產業。
3. 複製 `catalog/explainers/optical--interconnect-map.yaml`，改名成 `<產業>--<講義>.yaml` 並填寫內容。
4. 新公司加到 `catalog/companies.yaml`。
5. 推到 main。GitHub 會自動檢查資料卡，通過後發布。

AI 自動標籤流程與詳細教學會放在 `docs/`。

## 本機預覽（選用）

```
npm install
npm run dev      # 開 http://localhost:4321/jl-research-hub/
npm run validate # 只檢查資料卡
```
