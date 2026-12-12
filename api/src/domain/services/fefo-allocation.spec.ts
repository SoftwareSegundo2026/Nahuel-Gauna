import { ConflictException } from '@nestjs/common';
import { allocateFefo } from './fefo-allocation';

describe('allocateFefo', () => {
  const lots = [
    { id: 1, cantidad: 2, fechaVencimiento: '2027-06-01' },
    { id: 2, cantidad: 4, fechaVencimiento: '2027-01-15' },
    { id: 3, cantidad: 10, fechaVencimiento: '2026-12-11' },
  ];

  it('uses the earliest valid expiration first and splits across lots', () => {
    expect(allocateFefo(lots, 5, '2026-12-12')).toEqual([
      { lotId: 2, cantidad: 4 },
      { lotId: 1, cantidad: 1 },
    ]);
  });

  it('rejects a request exceeding non-expired available stock', () => {
    expect(() => allocateFefo(lots, 17, '2026-12-12')).toThrow(ConflictException);
  });

  it('rejects a non-positive quantity', () => {
    expect(() => allocateFefo(lots, 0, '2026-12-12')).toThrow(ConflictException);
  });
});
