import { defineConfig } from 'astro/config';
import backlink from './site/lib/backlink.mjs';

// 網站程式在 site/，講義原檔在 explainers/（原封不動複製到網站根目錄）。
export default defineConfig({
  site: 'https://lllllin-12.github.io',
  base: '/jl-research-hub',
  srcDir: './site',
  publicDir: './explainers',
  outDir: './dist',
  trailingSlash: 'always',
  build: { assets: 'assets' },
  integrations: [backlink()],
});
