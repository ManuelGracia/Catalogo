# Catalogo de perfumes

Aplicacion web para consultar, agregar, editar y eliminar perfumes. El proyecto esta dividido en dos partes:

- `frontend/`: React, TypeScript y Vite.
- `backend/catalogo/`: NestJS, TypeORM y PostgreSQL.



## Dependencias principales

### Frontend

- React 19
- React Router DOM 7
- TypeScript
- Vite

### Backend

- NestJS 12
- TypeORM
- PostgreSQL driver
- class-validator y class-transformer

## Base de datos

Creada en PostgreSQL (Archivo .SQL en el repositorio)

```sql
CREATE DATABASE catalogo;
```

```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  marca VARCHAR(80) NOT NULL,
  concentracion VARCHAR(10) NOT NULL,
  precio DECIMAL(10, 2) NOT NULL CHECK (precio >= 0),
  tamano_ml INT NOT NULL CHECK (tamano_ml >= 10),
  en_stock BOOLEAN NOT NULL DEFAULT TRUE
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL
);
```

```sql
CREATE UNIQUE INDEX IF NOT EXISTS idx_perfumes_unicos_activos
ON products (LOWER(nombre), LOWER(marca), tamano_ml)
WHERE deleted_at IS NULL;
```

Dentro del .SQL también vienen algunos inserts para que al conectar la base de datos se carguen en la app.

## Backend .env

La configuración de ejemplo también está dentro del .env.example.

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=contraseña
DB_NAME=catalogo
PORT=3000
CORS_ORIGIN=http://direccion-ip:puerto
```

## Frontend .env

La configuración de ejemplo también está dentro del .env.example.

```env
VITE_API_URL=http://direccion-ip:puerto
```
## Estructura

```text
Catalogo/
├── backend/
│   └── catalogo/
│       ├── src/
│       ├── test/
│       ├── package.json
│       ├── package-lock.json
│       └── .env
├── frontend/
│    ├── src/
│    ├── public/
│    ├── package.json
│    └── package-lock.json
└── products.sql
```