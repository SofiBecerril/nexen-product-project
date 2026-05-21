# Prueba Práctica para Desarrollador Nexen

Sistema web desarrollado como solución para la prueba técnica de Nexen, orientado a la importación, validación, almacenamiento y visualización dinámica de catálogos de productos.

El sistema permite cargar archivos Excel/CSV, validar su estructura y contenido, almacenar los datos de forma atómica y administrar los productos desde una interfaz moderna e interactiva.

---

# Información del Aspirante

- **Nombre del Aspirante:** Sofía Becerril Pérez
- **Fecha de Entrega:** 21 de Mayo 2026

---

# Tecnologías Utilizadas

## Backend

- PHP 8.3
- Laravel 13
- Laravel Sanctum
- Laravel Excel (Maatwebsite v3.1)
- SQLite
- Laravel Pint
- PHPUnit

## Frontend

- React 19
- Vite
- JavaScript ESModules
- Lucide React
- Fetch API

## Herramientas de Desarrollo

- Composer
- Node.js + npm
- ESLint
- Concurrently
- Laravel Pail

---

# Arquitectura del Proyecto

```text
Frontend React SPA
        ↓
REST API Laravel
        ↓
SQLite Database
```

El proyecto se encuentra dividido en dos directorios principales:

```text
/backend
/frontend
```

---

# Requisitos Previos

Antes de ejecutar el sistema, asegúrate de contar con lo siguiente instalado:

## Requisitos Backend

- PHP 8.3 o superior
- Composer

### Extensiones PHP requeridas

Asegúrate de tener habilitadas las siguientes extensiones en tu archivo `php.ini`:

```text
pdo_sqlite
mbstring
zip
xml
gd
```

## Requisitos Frontend

- Node.js 18 o superior
- npm

# Pasos para la Instalación

## 1. Clonar el proyecto

```bash
git clone <URL_DEL_REPOSITORIO>
```

---

## 2. Configuración del Backend

Abrir una terminal y navegar hacia el directorio backend:

```bash
cd backend
```

### Instalar dependencias

```bash
composer install
```

### Crear archivo de entorno

```bash
cp .env.example .env
```

---

# Configuración de la Base de Datos

El proyecto utiliza SQLite para facilitar la instalación y ejecución rápida del sistema.

Editar el archivo `.env` y establecer:

```env
DB_CONNECTION=sqlite
```

Las demás variables de base de datos pueden permanecer vacías o comentadas.

---

## Crear el archivo SQLite

### Windows (PowerShell)

```powershell
New-Item -Path "database/database.sqlite" -ItemType "file"
```

### Linux / macOS

```bash
touch database/database.sqlite
```

---

## Ejecutar migraciones

```bash
php artisan migrate
```

---

## Generar APP_KEY

```bash
php artisan key:generate
```

---

# Configuración del Frontend

Abrir una nueva terminal y navegar hacia:

```bash
cd frontend
```

---

## Instalar dependencias

```bash
npm install
```

---

# Comandos para Ejecutar el Proyecto

## Backend

Desde el directorio `/backend`:

### Ejecutar únicamente Laravel

```bash
php artisan serve
```

La API quedará disponible normalmente en:

```text
http://127.0.0.1:8000
```

---

### Ejecutar entorno completo de desarrollo

El proyecto incluye un script automatizado que levanta:

- Servidor Laravel
- Queue Listener
- Laravel Pail (logs)
- Servidor Vite

Ejecutar:

```bash
composer run dev
```

---

## Frontend

Desde el directorio `/frontend`:

```bash
npm run dev
```

La aplicación estará disponible normalmente en:

```text
http://localhost:5173
```

---

# 🧪 Instrucciones de Uso

1. Levantar Backend y Frontend.
2. Abrir el navegador en:

```text
http://localhost:5173
```

3. Cargar un archivo Excel o CSV válido.
4. Verificar renderizado automático de productos.
5. Editar productos desde la interfaz.
6. Probar validaciones utilizando:
   - caracteres inválidos
   - columnas incorrectas
   - productos duplicados
   - precios negativos

---

# 📌 Observaciones Importantes

- El sistema utiliza SQLite local mediante el archivo:

```text
/backend/database/database.sqlite
```

- No se requiere instalar MySQL, PostgreSQL u otro motor externo.
- El frontend consume la API mediante Fetch API.
- El proyecto está desacoplado en arquitectura SPA + REST API.
- Para el correcto funcionamiento, Backend y Frontend deben ejecutarse simultáneamente.
