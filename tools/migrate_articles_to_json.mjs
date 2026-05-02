import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const dataDir = path.join(root, 'src', 'data');
const outDir = path.join(root, 'src', 'content', 'articles');

fs.mkdirSync(outDir, { recursive: true });

for (let day = 1; day <= 7; day += 1) {
  const file = path.join(dataDir, `day${day}Article.ts`);
  const source = fs.readFileSync(file, 'utf8');
  const marker = 'export const day';
  const exportPos = source.indexOf(marker);
  const eqPos = source.indexOf('=', exportPos);
  const start = source.indexOf('{', eqPos);
  const end = source.lastIndexOf('};');
  if (exportPos === -1 || eqPos === -1 || start === -1 || end === -1) {
    throw new Error(`Unable to parse ${file}`);
  }

  const objectLiteral = source.slice(start, end + 1);
  const article = vm.runInNewContext(`(${objectLiteral})`);
  const out = path.join(outDir, `day-${day}.json`);
  fs.writeFileSync(out, `${JSON.stringify(article, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${path.relative(root, out)}`);
}
