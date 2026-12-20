// 建一份預覽用的網站（連結改成相對路徑），並列出要上傳的檔案。
// 用法：npm run preview:build
// 結果：dist-preview/ 資料夾，以及 dist-preview-files.json（建預覽頁用）
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
execSync('npx astro build --outDir dist-preview', { stdio: 'inherit' });
execSync('python3 -I scripts/relativize-preview.py dist-preview', { stdio: 'inherit' });
const out = path.join(root, 'dist-preview');
const files = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else files.push({ as: path.relative(out, p).split(path.sep).join('/'), path: p });
  }
};
walk(out);
fs.writeFileSync(path.join(root, 'dist-preview-files.json'), JSON.stringify(files, null, 0));
console.log(`預覽檔案 ${files.length} 個，清單在 dist-preview-files.json`);
