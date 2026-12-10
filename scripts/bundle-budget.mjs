// web 构建产物 gzip 预算按 2026-11-20 实测 714KiB 留 12% 余量。
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const KiB = 1024;

function walk(dir, onFile) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, onFile);
    } else if (entry.isFile()) {
      onFile(full);
    }
  }
}

function gzipSize(dir) {
  let total = 0;
  walk(dir, (file) => {
    if (/\.(js|css)$/.test(file)) {
      total += gzipSync(readFileSync(file)).length;
    }
  });
  return total;
}

const targets = [
  { name: 'web js+css (gzip)', dir: 'apps/web/dist/assets', limit: 800 * KiB, measure: gzipSize },
];

let failed = false;
for (const target of targets) {
  if (!existsSync(target.dir)) {
    console.error(`[size] 缺少构建产物 ${target.dir}，先执行 pnpm build`);
    failed = true;
    continue;
  }
  const size = target.measure(target.dir);
  const detail = `${(size / KiB).toFixed(1)} KiB / ${target.limit / KiB} KiB`;
  if (size > target.limit) {
    console.error(`[size] 超预算 ${target.name}: ${detail}`);
    failed = true;
  } else {
    console.log(`[size] ok ${target.name}: ${detail}`);
  }
}
process.exit(failed ? 1 : 0);
