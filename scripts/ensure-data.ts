import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';

const FILE = 'src/data/projects.generated.json';

if (!existsSync(FILE)) {
  await mkdir('src/data', { recursive: true });
  await writeFile(FILE, '[]\n');
  console.log(`${FILE} belum ada, dibuat kosong. Jalankan "pnpm sync" untuk mengisinya.`);
}