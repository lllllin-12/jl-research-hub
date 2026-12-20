// 建置完成後，在每份講義右下角加上導覽按鈕（回總站、回上頁、回頂端）。講義原檔不會被修改。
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
<div id="jl-hub-nav">
  <div class="jl-menu" role="menu">
    <a role="menuitem" href="${base}">回總站</a>
    <a role="menuitem" href="${base}" data-back>回上頁</a>
    <a role="menuitem" href="#" data-top aria-label="回到頁面頂端">回頂端</a>
  </div>
  <button type="button" class="jl-btn" aria-label="導覽選單" aria-haspopup="true">≡</button>
</div>
<style>
#jl-hub-nav{position:fixed;right:16px;bottom:16px;z-index:2147483647;font:14px/1 'Noto Sans TC',Inter,sans-serif;
  --c:light-dark(#faf8f3,#1a1e23);--l:light-dark(#ddd7ca,#2c3138);--i:light-dark(#33302b,#dfe2e6);--a:light-dark(#526a84,#8eaacb);--s:light-dark(#e8e4da,#232c37)}
#jl-hub-nav .jl-btn{width:40px;height:40px;border-radius:3px;border:1px solid var(--l);background:var(--c);color:var(--a);font-size:18px;cursor:pointer;display:block}
#jl-hub-nav .jl-menu{position:absolute;right:0;bottom:100%;padding-bottom:8px;display:flex;flex-direction:column;gap:0;opacity:0;visibility:hidden;transform:translateY(4px);transition:opacity .15s,transform .15s,visibility .15s}
#jl-hub-nav .jl-menu a{display:block;white-space:nowrap;padding:10px 14px;min-width:96px;background:var(--c);color:var(--i);text-decoration:none;border:1px solid var(--l);border-top-width:0}
#jl-hub-nav .jl-menu a:first-child{border-top-width:1px;border-radius:3px 3px 0 0}
#jl-hub-nav .jl-menu a:last-child{border-radius:0 0 3px 3px}
#jl-hub-nav .jl-menu a:hover,#jl-hub-nav .jl-menu a:focus-visible{background:var(--s);color:var(--a)}
#jl-hub-nav:hover .jl-menu,#jl-hub-nav:focus-within .jl-menu,#jl-hub-nav.open .jl-menu{opacity:1;visibility:visible;transform:none}
@media print{#jl-hub-nav{display:none}}
</style>
<script>(()=>{const n=document.getElementById('jl-hub-nav');
n.querySelector('.jl-btn').onclick=()=>n.classList.toggle('open');
document.addEventListener('click',e=>{if(!n.contains(e.target))n.classList.remove('open')});
n.querySelector('[data-back]').onclick=e=>{if(history.length>1&&document.referrer){e.preventDefault();history.back()}};
n.querySelector('[data-top]').onclick=e=>{e.preventDefault();scrollTo({top:0,behavior:'smooth'});n.classList.remove('open')};})()</script>`;
          // 沿用總站選的深淺色
          const theme = `<script>try{const t=localStorage.getItem('jl-theme');if(t==='light'||t==='dark')document.documentElement.style.colorScheme=t}catch(e){}</script>`;
          // 不讓搜尋引擎收錄
          const robots = /<meta[^>]+name=["']robots["']/i.test(html) ? '' : '<meta name="robots" content="noindex, nofollow">';
          html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + robots + theme) : robots + theme + html;
          html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, nav + '\n</body>') : html + nav;
          fs.writeFileSync(file, html);
        }
      },
    },
  };
}
