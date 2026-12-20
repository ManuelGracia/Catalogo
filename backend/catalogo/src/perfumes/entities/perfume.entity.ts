import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('products')
export class Perfume {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 80 })
    nombre: string;

    @Column({ length: 80 })
    marca: string;

    @Column({ length: 10 })
    concentracion: string;

    @Column('decimal', { precision: 10, scale: 2 })
    precio: number;

    @Column('int')
    tamano_ml: number;

    @Column('boolean', { default: true })
    en_stock: boolean;  

}