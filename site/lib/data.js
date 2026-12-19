import { loadCatalog, industryChain, allThemes } from '../../scripts/catalog.mjs';

export const catalog = loadCatalog();
export const { taxonomy, industries, explainers, companies } = catalog;
export { industryChain, allThemes };

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const u = (p = '') => `${BASE}/${p.replace(/^\//, '')}`;

export const slug = (v) => String(v).trim().replace(/\s+/g, '-').replace(/[\/?#%]/g, '-');

// 標籤軸：欄位 → 中文名稱
export const AXES = {
  themes: '主題趨勢',
  topics: '技術',
  companies: '公司',
  markets: '終端市場',
  regions: '地區',
  tier: '價值鏈層級',
};

export const tagUrl = (axis, v) => u(`tags/${axis}/${slug(v)}/`);
export const entryUrl = (e) => u(`entry/${e.id}/`);
export const explainerUrl = (e, section) => u(e.path) + (section ? `#${section}` : '');

export const companyInfo = (name) =>
  companies.find((c) => c.name === name || (c.aliases ?? []).includes(name));

// 相關講義：手動連結優先（雙向），再依共用標籤計分
export function related(e) {
  const out = new Map();
  const types = taxonomy.link_types;
  for (const l of e.links) {
    const t = explainers.find((x) => x.id === l.to);
    if (t) out.set(t.id, { e: t, label: types[l.type], note: l.note, section: l.to_section, strong: true });
  }
  const reverse = { upstream: 'downstream', downstream: 'upstream', related: 'related', prerequisite: 'prerequisite' };
  for (const o of explainers) {
    for (const l of o.links) {
      if (l.to === e.id && !out.has(o.id)) {
        const label = l.type === 'prerequisite' ? '延伸閱讀' : types[reverse[l.type]];
        out.set(o.id, { e: o, label, note: l.note, section: l.from_section, strong: true });
      }
    }
  }
  const scored = [];
  for (const o of explainers) {
    if (o.id === e.id || out.has(o.id)) continue;
    const shared = (k) => o[k].filter((v) => e[k].includes(v));
    const t = shared('topics'), c = shared('companies'), th = shared('themes');
    const score = t.length * 2 + c.length + th.length + (o.industry === e.industry ? 1 : 0);
    if (score >= 2) scored.push({ e: o, label: '共用標籤', note: [...t, ...c, ...th].slice(0, 5).join('、'), score });
  }
  scored.sort((a, b) => b.score - a.score);
  return [...out.values(), ...scored.slice(0, 6)];
}

// 所有標籤值與出現次數
export function tagIndex() {
  const idx = {};
  for (const axis of Object.keys(AXES)) {
    const m = new Map();
    for (const e of explainers) for (const v of e[axis]) m.set(v, (m.get(v) ?? 0) + 1);
    idx[axis] = [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hant'));
  }
  return idx;
}
