import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialPerfumesSchema1766220000000 implements MigrationInterface {
  name = 'InitialPerfumesSchema1766220000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(80) NOT NULL,
        marca VARCHAR(80) NOT NULL,
        concentracion VARCHAR(10) NOT NULL,
        precio DECIMAL(10, 2) NOT NULL CONSTRAINT products_precio_check CHECK (precio >= 0),
        tamano_ml INT NOT NULL CONSTRAINT products_tamano_ml_check CHECK (tamano_ml >= 10),
        en_stock BOOLEAN NOT NULL DEFAULT TRUE
      );
    `);

    await queryRunner.query(`
      ALTER TABLE products
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ NULL;
    `);

    await queryRunner.query(`
      ALTER TABLE products DROP CONSTRAINT IF EXISTS products_tamano_ml_check;
      ALTER TABLE products ADD CONSTRAINT products_tamano_ml_check CHECK (tamano_ml >= 10);
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_perfumes_unicos_activos
      ON products (LOWER(nombre), LOWER(marca), tamano_ml)
      WHERE deleted_at IS NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_perfumes_unicos_activos;
    `);

    await queryRunner.query(`
      ALTER TABLE products DROP CONSTRAINT IF EXISTS products_tamano_ml_check;
      ALTER TABLE products ADD CONSTRAINT products_tamano_ml_check CHECK (tamano_ml > 0);
    `);

    await queryRunner.query(`
      ALTER TABLE products
        DROP COLUMN IF EXISTS deleted_at,
        DROP COLUMN IF EXISTS updated_at,
        DROP COLUMN IF EXISTS created_at;
    `);
  }
}
