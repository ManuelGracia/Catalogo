import { IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreatePerfumeDto {
    @IsString()
    @MinLength(2)
    @MaxLength(80)
    nombre: string;

    @IsString()
    @MinLength(2)
    @MaxLength(80)
    marca: string;

    @IsIn(['EDT', 'EDP', 'Parfum', 'Extrait'])
    @MaxLength(10)
    concentracion: string;

    @IsNumber()
    @Min(0)
    precio: number;

    @IsInt()
    @Min(10)
    tamano_ml: number;

    @IsBoolean()
    @IsOptional()
    en_stock?: boolean;
}