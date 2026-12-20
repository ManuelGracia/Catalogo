import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PerfumesController } from './perfumes.controller';
import { PerfumesService } from './perfumes.service';
import { Perfume } from './entities/perfume.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Perfume])],
  controllers: [PerfumesController],
  providers: [PerfumesService]
})
export class PerfumesModule {}
