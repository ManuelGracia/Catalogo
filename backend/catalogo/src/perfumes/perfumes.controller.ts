import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { PerfumesService } from './perfumes.service';
import { CreatePerfumeDto } from './dto/create-perfume.dto';
import { QueryPerfumesDto } from './dto/query-perfumes.dto';
import { UpdatePerfumeDto } from './dto/update-perfume.dto';

@Controller('perfumes')
export class PerfumesController {
  constructor(private readonly perfumesService: PerfumesService) {}

  @Get()
  findAll(@Query() query: QueryPerfumesDto) {
    return this.perfumesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.perfumesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreatePerfumeDto) {
    return this.perfumesService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePerfumeDto) {
    return this.perfumesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.perfumesService.remove(id);
  }
}
