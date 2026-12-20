import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { Perfume } from './entities/perfume.entity';
import { PerfumesService } from './perfumes.service';

function crearPerfumeMock(overrides: Partial<Perfume> = {}): Perfume {
  return Object.assign(new Perfume(), {
    id: 1,
    nombre: 'Sauvage',
    marca: 'Dior',
    concentracion: 'EDP',
    precio: 2800,
    tamano_ml: 100,
    en_stock: true,
    created_at: new Date('2026-01-01T00:00:00Z'),
    updated_at: new Date('2026-01-01T00:00:00Z'),
    deleted_at: null,
    ...overrides,
  });
}

const perfumeMock = crearPerfumeMock();

function createUniqueError(): QueryFailedError {
  const driverError = Object.assign(new Error('duplicate key value'), {
    code: '23505',
  });
  return new QueryFailedError('INSERT', [], driverError);
}

describe('PerfumesService', () => {
  let service: PerfumesService;
  let qbMock: {
    andWhere: jest.Mock;
    orderBy: jest.Mock;
    addOrderBy: jest.Mock;
    skip: jest.Mock;
    take: jest.Mock;
    getManyAndCount: jest.Mock;
  };
  let repoMock: {
    createQueryBuilder: jest.Mock;
    countBy: jest.Mock;
    findOneBy: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    merge: jest.Mock;
    softDelete: jest.Mock;
  };

  beforeEach(async () => {
    qbMock = {
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn(),
    };

    repoMock = {
      createQueryBuilder: jest.fn().mockReturnValue(qbMock),
      countBy: jest.fn(),
      findOneBy: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      merge: jest.fn(),
      softDelete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PerfumesService,
        {
          provide: getRepositoryToken(Perfume),
          useValue: repoMock,
        },
      ],
    }).compile();

    service = module.get<PerfumesService>(PerfumesService);
  });

  describe('findAll', () => {
    it('debe devolver datos paginados con valores por defecto', async () => {
      qbMock.getManyAndCount.mockResolvedValue([[perfumeMock], 1]);
      repoMock.countBy.mockResolvedValueOnce(1).mockResolvedValueOnce(0);

      const resultado = await service.findAll();

      expect(repoMock.createQueryBuilder).toHaveBeenCalledWith('perfume');
      expect(qbMock.orderBy).toHaveBeenCalledWith('perfume.id', 'ASC');
      expect(qbMock.skip).toHaveBeenCalledWith(0);
      expect(qbMock.take).toHaveBeenCalledWith(12);
      expect(resultado).toEqual({
        data: [perfumeMock],
        meta: {
          total: 1,
          page: 1,
          limit: 12,
          totalPages: 1,
          disponibles: 1,
          agotados: 0,
        },
      });
    });

    it('debe aplicar búsqueda, filtro de stock, orden y paginación', async () => {
      qbMock.getManyAndCount.mockResolvedValue([[perfumeMock], 15]);
      repoMock.countBy.mockResolvedValueOnce(10).mockResolvedValueOnce(5);

      const resultado = await service.findAll({
        page: 2,
        limit: 6,
        search: '  Dior ',
        stock: 'available',
        sortBy: 'precio-desc',
      });

      expect(qbMock.andWhere).toHaveBeenCalledWith(
        '(perfume.nombre ILIKE :search OR perfume.marca ILIKE :search)',
        { search: '%Dior%' },
      );
      expect(qbMock.andWhere).toHaveBeenCalledWith(
        'perfume.en_stock = :enStock',
        { enStock: true },
      );
      expect(qbMock.orderBy).toHaveBeenCalledWith('perfume.precio', 'DESC');
      expect(qbMock.addOrderBy).toHaveBeenCalledWith('perfume.id', 'ASC');
      expect(qbMock.skip).toHaveBeenCalledWith(6);
      expect(qbMock.take).toHaveBeenCalledWith(6);
      expect(resultado.meta).toEqual({
        total: 15,
        page: 2,
        limit: 6,
        totalPages: 3,
        disponibles: 10,
        agotados: 5,
      });
    });
  });

  describe('findOne', () => {
    it('debe devolver un perfume cuando existe', async () => {
      repoMock.findOneBy.mockResolvedValue(perfumeMock);

      const resultado = await service.findOne(1);

      expect(repoMock.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(resultado).toEqual(perfumeMock);
    });

    it('debe lanzar NotFoundException si no existe', async () => {
      repoMock.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('debe crear un perfume, recortar espacios y asignar en_stock en true', async () => {
      const dto = {
        nombre: '  Sauvage  ',
        marca: '  Dior ',
        concentracion: 'EDP',
        precio: 2800,
        tamano_ml: 100,
      };
      const entidadCreada = { ...dto } as Perfume;
      repoMock.create.mockReturnValue(entidadCreada);
      repoMock.save.mockResolvedValue(perfumeMock);

      const resultado = await service.create(dto);

      expect(entidadCreada.nombre).toBe('Sauvage');
      expect(entidadCreada.marca).toBe('Dior');
      expect(entidadCreada.en_stock).toBe(true);
      expect(repoMock.save).toHaveBeenCalledWith(entidadCreada);
      expect(resultado).toEqual(perfumeMock);
    });

    it('debe lanzar ConflictException si ya existe un perfume duplicado activo', async () => {
      const dto = {
        nombre: 'Sauvage',
        marca: 'Dior',
        concentracion: 'EDP',
        precio: 2800,
        tamano_ml: 100,
      };
      repoMock.create.mockReturnValue({ ...dto } as Perfume);
      repoMock.save.mockRejectedValue(createUniqueError());

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('debe actualizar y guardar el perfume si existe', async () => {
      const dto = { precio: 3100 };
      const actualizado = crearPerfumeMock({ precio: 3100 });
      repoMock.findOneBy.mockResolvedValue(crearPerfumeMock());
      repoMock.merge.mockImplementation((entity, changes) =>
        Object.assign(entity, changes),
      );
      repoMock.save.mockResolvedValue(actualizado);

      const resultado = await service.update(1, dto);

      expect(repoMock.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(repoMock.merge).toHaveBeenCalled();
      expect(repoMock.save).toHaveBeenCalledWith(actualizado);
      expect(resultado).toEqual(actualizado);
    });

    it('debe lanzar NotFoundException si el perfume a editar no existe', async () => {
      repoMock.findOneBy.mockResolvedValue(null);

      await expect(service.update(999, { precio: 3100 })).rejects.toThrow(
        NotFoundException,
      );
      expect(repoMock.save).not.toHaveBeenCalled();
    });

    it('debe lanzar ConflictException si la actualización genera un duplicado', async () => {
      repoMock.findOneBy.mockResolvedValue(crearPerfumeMock());
      repoMock.merge.mockImplementation((entity, changes) =>
        Object.assign(entity, changes),
      );
      repoMock.save.mockRejectedValue(createUniqueError());

      await expect(service.update(1, { nombre: 'Bleu' })).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('remove', () => {
    it('debe aplicar borrado lógico si el perfume existe', async () => {
      repoMock.findOneBy.mockResolvedValue(perfumeMock);
      repoMock.softDelete.mockResolvedValue({ affected: 1 });

      const resultado = await service.remove(1);

      expect(repoMock.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(repoMock.softDelete).toHaveBeenCalledWith(1);
      expect(resultado).toEqual({ deleted: true, id: 1 });
    });

    it('debe lanzar NotFoundException si el perfume a eliminar no existe', async () => {
      repoMock.findOneBy.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
      expect(repoMock.softDelete).not.toHaveBeenCalled(); 
    });
  });
});
