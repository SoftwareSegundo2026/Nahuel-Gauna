import { afterAll } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const testDirectory = mkdtempSync(join(tmpdir(), 'nestjs-music-e2e-'));
process.env.CHINOOK_DATABASE_PATH = resolve(testDirectory, 'Chinook.db');
process.env.CHINOOK_SOURCE_DB = resolve(process.cwd(), '../fastAPI-example/instance/Chinook.db');

afterAll(() => {
  rmSync(testDirectory, { recursive: true, force: true });
});
