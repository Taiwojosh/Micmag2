import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_SRC = path.join(ROOT, 'micmag_site');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');

const SKIP_ROOT_FILES = new Set(['.htaccess', '_redirects', '_headers', 'vercel.json']);

const LEGACY_PUBLIC_FILES = [
  'company-profile.html',
  'proposal-micmag-interiors.html',
  'showroom-brief.html',
  'MICMAG_Company_Profile.pdf',
  'MICMAG_Product_Catalog.pdf',
  'Logo.png'
];

function copyTree(srcDir, dstDir, isRoot = false) {
  fs.mkdirSync(dstDir, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (isRoot && SKIP_ROOT_FILES.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      count += copyTree(srcPath, dstPath, false);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
      count++;
    }
  }
  return count;
}

if (!fs.existsSync(SITE_SRC)) {
  throw new Error(`Missing source folder: ${SITE_SRC}`);
}

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

const siteFilesCopied = copyTree(SITE_SRC, DIST_DIR, true);

const legacyCopied = [];
for (const name of LEGACY_PUBLIC_FILES) {
  const srcPath = path.join(PUBLIC_DIR, name);
  const dstPath = path.join(DIST_DIR, name);
  if (fs.existsSync(srcPath) && !fs.existsSync(dstPath)) {
    fs.copyFileSync(srcPath, dstPath);
    legacyCopied.push(name);
  }
}

const requiredOutputs = [
  'index.html',
  'sandtex/index.html',
  'sandtex/colours/index.html',
  'roca/index.html',
  'roca/wall-hung-wc/index.html',
  'assets/fonts/archivo.woff2',
  'privacy/index.html',
  '404.html',
  'company-profile.html',
  'MICMAG_Company_Profile.pdf'
];

for (const rel of requiredOutputs) {
  const fp = path.join(DIST_DIR, rel);
  if (!fs.existsSync(fp)) {
    throw new Error(`Required build output missing in dist/: ${rel}`);
  }
}

console.log(`Assembled dist/: ${siteFilesCopied} site files + ${legacyCopied.length} preserved legacy files (${legacyCopied.join(', ')})`);
console.log('Verified required outputs:', requiredOutputs.join(', '));
