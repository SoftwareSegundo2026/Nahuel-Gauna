import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Database from 'better-sqlite3';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  readonly connection: Database.Database;

  constructor(config: ConfigService) {
    const configuredPath = config.get<string>('CHINOOK_DATABASE_PATH');
    const databasePath = configuredPath ?? resolve(process.cwd(), 'data/Chinook.db');

    if (databasePath !== ':memory:' && !existsSync(databasePath)) {
      const sourcePath = config.get<string>('CHINOOK_SOURCE_DB')
        ?? resolve(process.cwd(), '../fastAPI-example/instance/Chinook.db');
      if (!existsSync(sourcePath)) {
        throw new Error(`No se encontró la base Chinook de origen: ${sourcePath}`);
      }
      mkdirSync(dirname(databasePath), { recursive: true });
      copyFileSync(sourcePath, databasePath);
      this.logger.log(`Se creó una copia de trabajo de Chinook en ${databasePath}`);
    }

    this.connection = new Database(databasePath);
    this.connection.pragma('foreign_keys = ON');
  }

  onModuleDestroy(): void {
    if (this.connection.open) {
      this.connection.close();
    }
  }
}
