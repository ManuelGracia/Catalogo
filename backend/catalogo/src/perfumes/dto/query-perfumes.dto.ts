import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export type SortOption = 'default' | 'precio-asc' | 'precio-desc' | 'marca-asc';
export type StockFilter = 'all' | 'available' | 'unavailable';

export class QueryPerfumesDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 12;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  search?: string;

  @IsOptional()
  @IsIn(['all', 'available', 'unavailable'])
  stock?: StockFilter = 'all';

  @IsOptional()
  @IsIn(['default', 'precio-asc', 'precio-desc', 'marca-asc'])
  sortBy?: SortOption = 'default';
}
