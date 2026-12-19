// 上架前的檢查：確認每張資料卡的欄位、標籤和連結都正確。
// 用法：npm run validate
import fs from 'node:fs';
import path from 'node:path';
import { loadCatalog, allThemes } from './catalog.mjs';

const { root, taxonomy, companies, industries, explainers } = loadCatalog();
const errors = [];
const warns = [];
const RESERVED = new Set(['explainers', 'industries', 'tags', 'map', 'entry', 'assets', '_astro']);
const companyNames = new Set(companies.flatMap((c) => [c.name, ...(c.aliases ?? [])]));
const ids = new Set(explainers.map((e) => e.id));

for (const [id, ind] of Object.entries(industries)) {
  const where = `產業 ${id}`;
  if (RESERVED.has(id)) errors.push(`${where}：id 不能用保留字 ${id}`);
  if (!/^[a-z0-9-]+$/.test(id)) errors.push(`${where}：id 只能用英文小寫、數字和連字號`);
  if (!ind.name) errors.push(`${where}：缺少 name`);
  if (!taxonomy.sectors.includes(ind.sector)) errors.push(`${where}：sector「${ind.sector}」不在大類清單`);
  if (ind.parent && !industries[ind.parent]) errors.push(`${where}：parent「${ind.parent}」不存在`);
  if (!Array.isArray(ind.stages) || !ind.stages.length) errors.push(`${where}：stages 至少要一個階段`);
  const parent = ind.parent ? industries[ind.parent] : null;
  if (parent) {
    if (!ind.parent_stages?.length) warns.push(`${where}：沒有設定 parent_stages，地圖會放在上層價值鏈的全部階段`);
    for (const s of ind.parent_stages ?? [])
      if (!parent.stages?.includes(s)) errors.push(`${where}：parent_stages「${s}」不在 ${ind.parent} 的 stages`);
    if (parent.sector !== ind.sector) errors.push(`${where}：sector 要和上層產業 ${ind.parent} 相同`);
  }
  let depth = 1, cur = ind, seen = new Set([id]);
  while (cur.parent && industries[cur.parent]) {
    if (seen.has(cur.parent)) { errors.push(`${where}：parent 形成循環`); break; }
    seen.add(cur.parent); cur = industries[cur.parent]; depth++;
  }
  if (depth > 3) errors.push(`${where}：產業最多 3 層（主、次、子）`);
  for (const t of ind.supplies_to ?? []) if (!industries[t]) errors.push(`${where}：supplies_to「${t}」不存在`);
}

const checkList = (where, field, values, allowed) => {
  for (const v of values ?? []) if (!allowed.includes(v)) errors.push(`${where}：${field}「${v}」不在清單`);
};

for (const e of explainers) {
  const where = `講義 ${e.id}`;
  if (!e.id.includes('--')) { errors.push(`${where}：檔名要是「產業--講義資料夾」`); continue; }
  const ind = industries[e.industry];
  if (!ind) errors.push(`${where}：產業「${e.industry}」沒有定義檔 catalog/industries/${e.industry}.yaml`);
  if (!/^[a-z0-9-]+$/.test(e.folder)) errors.push(`${where}：資料夾名只能用英文小寫、數字和連字號`);
  const html = path.join(root, 'explainers', e.industry, e.folder, 'index.html');
  if (!fs.existsSync(html)) errors.push(`${where}：找不到講義原檔 explainers/${e.industry}/${e.folder}/index.html`);
  for (const k of ['title', 'published', 'summary']) if (!e[k]) errors.push(`${where}：缺少 ${k}`);
  if (e.published && !/^\d{4}-\d{2}-\d{2}$/.test(e.published)) errors.push(`${where}：published 格式要是 YYYY-MM-DD`);
  checkList(where, 'tier', e.tier, taxonomy.tiers);
  checkList(where, 'themes', e.themes, allThemes(taxonomy));
  checkList(where, 'markets', e.markets, taxonomy.markets);
  checkList(where, 'regions', e.regions, taxonomy.regions);
  if (ind) checkList(where, 'stages', e.stages, ind.stages);
  if ((e.themes ?? []).length > 3) warns.push(`${where}：themes 建議最多 3 個`);
  for (const c of e.companies) if (!companyNames.has(c)) errors.push(`${where}：公司「${c}」不在 catalog/companies.yaml`);
  for (const l of e.links) {
    if (!ids.has(l.to)) errors.push(`${where}：連結對象「${l.to}」不存在`);
    if (!taxonomy.link_types[l.type]) errors.push(`${where}：連結類型「${l.type}」不在清單`);
    if (l.from_section && !e.sections.some((s) => s.id === l.from_section))
      errors.push(`${where}：from_section「${l.from_section}」不在 sections`);
    const target = explainers.find((x) => x.id === l.to);
    if (target && l.to_section && !target.sections.some((s) => s.id === l.to_section))
      errors.push(`${where}：to_section「${l.to_section}」不在 ${l.to} 的 sections`);
  }
}

// 有講義原檔但沒有資料卡
const expDir = path.join(root, 'explainers');
for (const ind of fs.readdirSync(expDir)) {
  const d = path.join(expDir, ind);
  if (!fs.statSync(d).isDirectory()) continue;
  for (const folder of fs.readdirSync(d)) {
    if (fs.statSync(path.join(d, folder)).isDirectory() && !ids.has(`${ind}--${folder}`))
      warns.push(`explainers/${ind}/${folder}/ 還沒有資料卡（catalog/explainers/${ind}--${folder}.yaml）`);
  }
}

for (const w of warns) console.warn('⚠️  ' + w);
if (errors.length) {
  for (const e of errors) console.error('❌ ' + e);
  console.error(`\n檢查失敗：${errors.length} 個錯誤`);
  process.exit(1);
}
console.log(`✅ 檢查通過：${explainers.length} 份講義、${Object.keys(industries).length} 個產業、${companies.length} 家公司`);
