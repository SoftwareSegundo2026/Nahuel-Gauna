import { DatabaseService } from './database.service.js';

export abstract class SqliteRepository<T extends { id: number }> {
  protected constructor(
    protected readonly database: DatabaseService,
    private readonly tableName: string,
    private readonly idColumn: string,
    private readonly selectFields: string,
  ) {}

  findAll(skip: number, limit: number): T[] {
    const statement = this.database.connection.prepare<[number, number], T>(
      `SELECT ${this.selectFields} FROM ${this.tableName} ORDER BY ${this.idColumn} LIMIT ? OFFSET ?`,
    );
    return statement.all(limit, skip);
  }

  findById(id: number): T | undefined {
    const statement = this.database.connection.prepare<[number], T>(
      `SELECT ${this.selectFields} FROM ${this.tableName} WHERE ${this.idColumn} = ?`,
    );
    return statement.get(id);
  }

  exists(id: number): boolean {
    const statement = this.database.connection.prepare<[number], { found: number }>(
      `SELECT 1 AS found FROM ${this.tableName} WHERE ${this.idColumn} = ? LIMIT 1`,
    );
    return statement.get(id) !== undefined;
  }

  deleteById(id: number): boolean {
    const statement = this.database.connection.prepare<[number]>(
      `DELETE FROM ${this.tableName} WHERE ${this.idColumn} = ?`,
    );
    return statement.run(id).changes > 0;
  }

  protected hasReference(table: string, foreignKey: string, id: number): boolean {
    const statement = this.database.connection.prepare<[number], { found: number }>(
      `SELECT 1 AS found FROM ${table} WHERE ${foreignKey} = ? LIMIT 1`,
    );
    return statement.get(id) !== undefined;
  }
}
