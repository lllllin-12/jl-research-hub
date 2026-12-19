// 建置完成後，在每份講義的角落加上「回總站」和「資料卡」按鈕。講義原檔不會被修改。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog } from '../../scripts/catalog.mjs';

export default function backlink() {
  let base = '/';
  return {
    name: 'explainer-backlink',
    hooks: {
      'astro:config:done': ({ config }) => { base = config.base.replace(/\/?$/, '/'); },
      'astro:build:done': ({ dir }) => {
        const out = fileURLToPath(dir);
        for (const e of loadCatalog().explainers) {
          const file = path.join(out, e.industry, e.folder, 'index.html');
          if (!fs.existsSync(file)) continue;
          let html = fs.readFileSync(file, 'utf8');
          if (html.includes('id="jl-hub-nav"')) continue;
          const nav = `
<div id="jl-hub-nav" style="position:fixed;right:16px;bottom:16px;z-index:2147483647;display:flex;gap:8px;font:14px/1 'Noto Sans TC',sans-serif">
  <a href="${base}" style="padding:10px 14px;border-radius:999px;background:#4a6585;color:#fff;text-decoration:none;box-shadow:0 2px 10px rgb(0 0 0/.18)">← 回總站</a>
  <a href="${base}entry/${e.id}/" style="padding:10px 14px;border-radius:999px;background:#f6f7f8;color:#4a6585;text-decoration:none;border:1px solid #d5dae1;box-shadow:0 2px 10px rgb(0 0 0/.12)">資料卡</a>
</div>
<style>@media print{#jl-hub-nav{display:none}}</style>`;
          // 沿用總站選的深淺色
          const theme = `<script>try{const t=localStorage.getItem('jl-theme');if(t==='light'||t==='dark')document.documentElement.style.colorScheme=t}catch(e){}</script>`;
          html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + theme) : theme + html;
          html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, nav + '\n</body>') : html + nav;
          fs.writeFileSync(file, html);
        }
      },
    },
  };
}
