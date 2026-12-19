import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/** Builds a fresh SQLite database from the Prisma schema once per test run. */
export default function globalSetup(): void {
  const dbFile = path.join(__dirname, 'test.db');
  for (const suffix of ['', '-journal']) {
    fs.rmSync(`${dbFile}${suffix}`, { force: true });
  }
  execSync('npx prisma migrate deploy', {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: `file:${dbFile.replace(/\\/g, '/')}` },
    stdio: 'inherit',
  });
}
