import { ConfigService } from '@nestjs/config';
import Database from 'better-sqlite3';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DatabaseService } from './database.service.js';

const services: DatabaseService[] = [];
const directories: string[] = [];

function createService(path: string, sourcePath?: string): DatabaseService {
  const config = {
    get: vi.fn((key: string) => {
      if (key === 'CHINOOK_DATABASE_PATH') return path;
      if (key === 'CHINOOK_SOURCE_DB') return sourcePath;
      return undefined;
    }),
  } as unknown as ConfigService;
  const service = new DatabaseService(config);
  services.push(service);
  return service;
}

afterEach(() => {
  for (const service of services.splice(0)) {
    service.onModuleDestroy();
  }
  for (const directory of directories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe('DatabaseService', () => {
  it('opens SQLite with foreign key checks enabled', () => {
    const service = createService(':memory:');

    expect(service.connection.prepare('PRAGMA foreign_keys').get()).toEqual({ foreign_keys: 1 });
  });

  it('supports parameterized statements and closes its connection on teardown', () => {
    const service = createService(':memory:');
    const connection = service.connection;
    connection.exec('CREATE TABLE sample (id INTEGER PRIMARY KEY, name TEXT NOT NULL)');
    connection.prepare('INSERT INTO sample (name) VALUES (?)').run('safe value');

    expect(connection.prepare('SELECT name FROM sample WHERE id = ?').get(1)).toEqual({ name: 'safe value' });

    service.onModuleDestroy();
    expect(connection.open).toBe(false);
    services.splice(services.indexOf(service), 1);
  });

  it('creates a persistent working copy without modifying the source seed', () => {
    const directory = mkdtempSync(join(tmpdir(), 'chinook-database-test-'));
    directories.push(directory);
    const sourcePath = join(directory, 'source.db');
    const workingPath = join(directory, 'working.db');
    const seed = new Database(sourcePath);
    seed.exec('CREATE TABLE seed_data (id INTEGER PRIMARY KEY, label TEXT NOT NULL)');
    seed.prepare('INSERT INTO seed_data (label) VALUES (?)').run('original');
    seed.close();

    const service = createService(workingPath, sourcePath);
    expect(service.connection.prepare('SELECT label FROM seed_data').all()).toEqual([
      { label: 'original' },
    ]);
    service.connection.prepare('INSERT INTO seed_data (label) VALUES (?)').run('working change');
    service.onModuleDestroy();
    services.splice(services.indexOf(service), 1);

    const reopened = createService(workingPath, sourcePath);
    expect(reopened.connection.prepare('SELECT label FROM seed_data ORDER BY id').all()).toEqual([
      { label: 'original' },
      { label: 'working change' },
    ]);
    const unchangedSeed = new Database(sourcePath, { readonly: true });
    expect(unchangedSeed.prepare('SELECT label FROM seed_data').all()).toEqual([
      { label: 'original' },
    ]);
    unchangedSeed.close();
  });
});
