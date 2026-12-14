import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateVentaDto } from './create-venta.dto';

describe('CreateVentaDto', () => {
  it('accepts a sale line without recetaPresentada', async () => {
    const dto = plainToInstance(CreateVentaDto, {
      items: [{ medicamentoId: 1, cantidad: 2 }],
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('accepts a boolean prescription flag and rejects non-boolean values', async () => {
    const validDto = plainToInstance(CreateVentaDto, {
      items: [{ medicamentoId: 1, cantidad: 1, recetaPresentada: false }],
    });
    const invalidDto = plainToInstance(CreateVentaDto, {
      items: [{ medicamentoId: 1, cantidad: 1, recetaPresentada: 'false' }],
    });

    await expect(validate(validDto)).resolves.toHaveLength(0);
    await expect(validate(invalidDto)).resolves.not.toHaveLength(0);
  });

  it('rejects duplicate medicine lines and non-positive quantities', async () => {
    const dto = plainToInstance(CreateVentaDto, {
      items: [
        { medicamentoId: 1, cantidad: 0 },
        { medicamentoId: 1, cantidad: 2 },
      ],
    });

    const errors = await validate(dto);
    expect(errors).not.toHaveLength(0);
    expect(errors.some((error) => error.constraints?.arrayUnique)).toBe(true);
  });
});
