import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Medicamento } from '../entities/medicamento.entity';
import { PrincipioActivo } from '../entities/principio-activo.entity';
import { ListMedicamentosQueryDto } from './dto/list-medicamentos-query.dto';
import { MedicamentosRepository } from './medicamentos.repository';
import { MedicamentosService } from './medicamentos.service';

describe('MedicamentosService', () => {
  let service: MedicamentosService;
  const repository = {
    list: jest.fn(),
    findById: jest.fn(),
    findByName: jest.fn(),
    createPrincipioActivo: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    hasLots: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        MedicamentosService,
        { provide: MedicamentosRepository, useValue: repository },
      ],
    }).compile();
    service = moduleRef.get(MedicamentosService);
  });

  it('maps medicines and pagination metadata to the response DTO', async () => {
    const medicine = Object.assign(new Medicamento(), {
      id: 8,
      nombre: 'Paracetamol 500 mg',
      precio: '1200.00',
      requiereReceta: false,
      principiosActivos: [Object.assign(new PrincipioActivo(), { nombre: 'Paracetamol' })],
      lotes: [],
    });
    repository.list.mockResolvedValue([[medicine], 21]);
    const query = Object.assign(new ListMedicamentosQueryDto(), {
      page: 2,
      limit: 10,
    });

    await expect(service.list(query)).resolves.toEqual({
      items: [
        {
          id: 8,
          nombre: 'Paracetamol 500 mg',
          precio: '1200.00',
          requiereReceta: false,
          principiosActivos: ['Paracetamol'],
          lotes: [],
        },
      ],
      total: 21,
      page: 2,
      limit: 10,
    });
  });

  it('returns 404 for an unknown medicine', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.getById(999)).rejects.toBeInstanceOf(NotFoundException);
  });
});
