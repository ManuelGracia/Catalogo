import { Injectable,NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Perfume } from './entities/perfume.entity';
import { CreatePerfumeDto } from './dto/create-perfume.dto';
import { UpdatePerfumeDto } from './dto/update-perfume.dto';

@Injectable()
export class PerfumesService {
  constructor(
    @InjectRepository(Perfume)
    private readonly perfumeRepo: Repository<Perfume>,
  ) {}

  findAll(): Promise<Perfume[]> {
    return this.perfumeRepo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Perfume> {
    const perfume = await this.perfumeRepo.findOneBy( { id } );
    if (!perfume) {
      throw new NotFoundException(`No se encontró el perfume con ID ${id}`);
    }
    return perfume;
}

create(dto: CreatePerfumeDto): Promise<Perfume> {
    const nuevo = this.perfumeRepo.create(dto);
    nuevo.en_stock = dto.en_stock ?? true;
    return this.perfumeRepo.save(nuevo);
  }

async update(id: number, dto: UpdatePerfumeDto): Promise<Perfume> {
    const perfume = await this.findOne(id);
    this.perfumeRepo.merge(perfume, dto);
    return this.perfumeRepo.save(perfume);
  }

async remove(id: number): Promise<{ deleted: boolean ; id: number }> {
    const perfume = await this.findOne(id);
    await this.perfumeRepo.remove(perfume);
    return { deleted: true, id };
  }
}