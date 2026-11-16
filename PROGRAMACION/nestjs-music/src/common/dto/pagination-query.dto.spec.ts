import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { PaginationQueryDto } from './pagination-query.dto.js';

describe('PaginationQueryDto', () => {
  it('uses the default window and transforms numeric query strings', async () => {
    const defaults = plainToInstance(PaginationQueryDto, {});
    expect(defaults.skip).toBe(0);
    expect(defaults.limit).toBe(100);
    expect(await validate(defaults)).toHaveLength(0);

    const query = plainToInstance(PaginationQueryDto, { skip: '3', limit: '10' });
    expect(query.skip).toBe(3);
    expect(query.limit).toBe(10);
    expect(await validate(query)).toHaveLength(0);
  });

  it.each([
    { skip: '-1', limit: '10' },
    { skip: '1.5', limit: '10' },
    { skip: '0', limit: '0' },
    { skip: '0', limit: '101' },
    { skip: 'invalid', limit: '10' },
  ])('rejects invalid pagination values: %o', async (values) => {
    const query = plainToInstance(PaginationQueryDto, values);
    expect(await validate(query)).not.toHaveLength(0);
  });
});
