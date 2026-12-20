-- Base de datos
CREATE DATABASE catalogo;

-- Tabla de productos
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  marca VARCHAR(80) NOT NULL,
  concentracion VARCHAR(10) NOT NULL,
  precio DECIMAL(10, 2) NOT NULL CONSTRAINT products_precio_check CHECK (precio >= 0),
  tamano_ml INT NOT NULL CONSTRAINT products_tamano_ml_check CHECK (tamano_ml >= 10),
  en_stock BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL
);

-- Índice de productos únicos activos
CREATE UNIQUE INDEX IF NOT EXISTS idx_perfumes_unicos_activos
ON products (LOWER(nombre), LOWER(marca), tamano_ml)
WHERE deleted_at IS NULL;

-- Datos de ejemplo
INSERT INTO products (nombre, marca, concentracion, precio, tamano_ml, en_stock) VALUES
('Sauvage', 'Dior', 'Extrait', 4580.00, 50, TRUE),
('Bleu', 'Chanel', 'Parfum', 4370.00, 100, FALSE),
('Born In Roma Uomo', 'Valentino', 'EDT', 2700.00, 100, TRUE),
('Explorer Infinite', 'Montblanc', 'EDP', 2920.00, 100, TRUE),
('Le Male', 'Jean Paul Gaultier', 'EDT', 2490.00, 125, FALSE);

SELECT * FROM products;
