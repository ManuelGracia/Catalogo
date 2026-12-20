import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, } from '@nestjs/common';
import { PerfumesService } from './perfumes.service';
import { CreatePerfumeDto } from './dto/create-perfume.dto';
import { UpdatePerfumeDto } from './dto/update-perfume.dto';

@Controller('perfumes')
export class PerfumesController {
    constructor(private readonly perfumesService: PerfumesService) {}

    @Get()
    findAll() {
        return this.perfumesService.findAll();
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
