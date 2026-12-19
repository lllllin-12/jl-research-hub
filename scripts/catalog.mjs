// 讀取 catalog/ 裡的所有資料，網站和檢查腳本共用。
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

// 以執行指令的資料夾（repo 根目錄）為準
const ROOT = process.cwd();
const read = (p) => YAML.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const list = (dir) =>
  fs.readdirSync(path.join(ROOT, dir)).filter((f) => /\.ya?ml$/.test(f)).sort();

export function loadCatalog() {
  const taxonomy = read('catalog/taxonomy.yaml');
  const companies = read('catalog/companies.yaml') ?? [];

  const industries = {};
  for (const f of list('catalog/industries')) {
    const id = f.replace(/\.ya?ml$/, '');
    industries[id] = { id, ...read(`catalog/industries/${f}`) };
  }

  const explainers = list('catalog/explainers').map((f) => {
    const id = f.replace(/\.ya?ml$/, '');
    const [industry, folder] = id.split('--');
    const data = read(`catalog/explainers/${f}`);
    for (const k of ['published', 'updated']) {
      if (data[k] instanceof Date) data[k] = data[k].toISOString().slice(0, 10);
      else if (data[k] != null) data[k] = String(data[k]);
    }
    return {
      id,
      industry,
      folder,
      path: `${industry}/${folder}/`,
      tier: [], stages: [], themes: [], markets: [], regions: [],
      topics: [], companies: [], sections: [], links: [],
      ...data,
    };
  });
  explainers.sort((a, b) => (b.published ?? '').localeCompare(a.published ?? ''));

  return { root: ROOT, taxonomy, companies, industries, explainers };
}

// 產業的上層鏈，例如 optical → [semiconductors, optical]
export function industryChain(industries, id) {
  const chain = [];
  let cur = industries[id];
  while (cur && !chain.includes(cur)) {
    chain.unshift(cur);
    cur = cur.parent ? industries[cur.parent] : null;
  }
  return chain;
}

export const allThemes = (t) => [...(t.themes.core ?? []), ...(t.themes.secondary ?? [])];
