CREATE DATABASE catalogo;

CREATE TABLE products (
id SERIAL PRIMARY KEY,
nombre VARCHAR(80) NOT NULL,
marca VARCHAR(80) NOT NULL,
concentracion VARCHAR(10) NOT NULL,
precio DECIMAL(10, 2) NOT NULL CHECK (precio >= 0),
tamano_ml INT NOT NULL CHECK (tamano_ml > 0),
en_stock BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO products (nombre, marca, concentracion, precio, tamano_ml, en_stock) VALUES
('Sauvage', 'Dior', 'Extrait', 4580.00, 50, TRUE),
('Bleu', 'Chanel', 'Parfum', 4370.00, 100, FALSE),
('Born In Roma Uomo', 'Valentino', 'EDT', 2700.00, 100, TRUE),
('Explorer Infinite', 'Montblanc', 'EDP', 2920.00, 100, TRUE),
('Le Male', 'Jean Paul Gaultier', 'EDT', 2490.00, 125, FALSE);

SELECT * FROM products;
