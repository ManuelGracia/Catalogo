import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Perfume } from './entities/perfume.entity';
import { CreatePerfumeDto } from './dto/create-perfume.dto';
import { QueryPerfumesDto } from './dto/query-perfumes.dto';
import { UpdatePerfumeDto } from './dto/update-perfume.dto';

export interface PaginatedPerfumes {
  data: Perfume[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    disponibles: number;
    agotados: number;
  };
}

function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) return false;
  const driverError = error.driverError as { code?: string } | undefined;
  return driverError?.code === '23505';
}

@Injectable()
export class PerfumesService {
  constructor(
    @InjectRepository(Perfume)
    private readonly perfumeRepo: Repository<Perfume>,
  ) {}

  async findAll(query: QueryPerfumesDto = {}): Promise<PaginatedPerfumes> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const search = query.search?.trim();
    const stock = query.stock ?? 'all';
    const sortBy = query.sortBy ?? 'default';

    const qb = this.perfumeRepo.createQueryBuilder('perfume');

    if (search) {
      qb.andWhere(
        '(perfume.nombre ILIKE :search OR perfume.marca ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (stock === 'available') {
      qb.andWhere('perfume.en_stock = :enStock', { enStock: true });
    } else if (stock === 'unavailable') {
      qb.andWhere('perfume.en_stock = :enStock', { enStock: false });
    }

    switch (sortBy) {
      case 'precio-asc':
        qb.orderBy('perfume.precio', 'ASC').addOrderBy('perfume.id', 'ASC');
        break;
      case 'precio-desc':
        qb.orderBy('perfume.precio', 'DESC').addOrderBy('perfume.id', 'ASC');
        break;
      case 'marca-asc':
        qb.orderBy('LOWER(perfume.marca)', 'ASC').addOrderBy(
          'LOWER(perfume.nombre)',
          'ASC',
        );
        break;
      default:
        qb.orderBy('perfume.id', 'ASC');
        break;
    }

    qb.skip((page - 1) * limit).take(limit);

    const [[data, total], disponibles, agotados] = await Promise.all([
      qb.getManyAndCount(),
      this.perfumeRepo.countBy({ en_stock: true }),
      this.perfumeRepo.countBy({ en_stock: false }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        disponibles,
        agotados,
      },
    };
  }

  async findOne(id: number): Promise<Perfume> {
    const perfume = await this.perfumeRepo.findOneBy({ id });
    if (!perfume) {
      throw new NotFoundException(`No se encontró el perfume con ID ${id}`);
    }
    return perfume;
  }

  async create(dto: CreatePerfumeDto): Promise<Perfume> {
    const nuevo = this.perfumeRepo.create(dto);
    nuevo.nombre = dto.nombre.trim();
    nuevo.marca = dto.marca.trim();
    nuevo.en_stock = dto.en_stock ?? true;

    try {
      return await this.perfumeRepo.save(nuevo);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          'Ya existe un perfume activo con ese nombre, marca y tamaño.',
        );
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdatePerfumeDto): Promise<Perfume> {
    const perfume = await this.findOne(id);
    this.perfumeRepo.merge(perfume, dto);
    if (dto.nombre !== undefined) perfume.nombre = dto.nombre.trim();
    if (dto.marca !== undefined) perfume.marca = dto.marca.trim();

    try {
      return await this.perfumeRepo.save(perfume);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          'Ya existe un perfume activo con ese nombre, marca y tamaño.',
        );
      }
      throw error;
    }
  }

  async remove(id: number): Promise<{ deleted: boolean; id: number }> {
    await this.findOne(id);
    await this.perfumeRepo.softDelete(id);
    return { deleted: true, id };
  }
}
