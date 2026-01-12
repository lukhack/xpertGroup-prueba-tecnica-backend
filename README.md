# Cat API Backend

Backend Node.js con Express, TypeScript y MongoDB que consume la API de TheCatAPI.

## Características

- **Node.js** con **Express** y **TypeScript**
- **MongoDB** para almacenamiento de usuarios
- Integración con **TheCatAPI** (https://thecatapi.com/)
- Arquitectura limpia con separación de capas
- Autenticación con **JWT**
- Validación con **express-validator**
- Hash de contraseñas con **bcrypt**
- Pruebas unitarias con **Jest**
- Principios **SOLID**

## Estructura del Proyecto

```
src/
├── config/          # Configuración (database, environment)
├── interfaces/      # Interfaces de servicios
├── models/          # Esquemas de MongoDB y DTOs
│   └── dtos/        # Data Transfer Objects
├── middlewares/     # Validaciones, autenticación, manejo de errores
├── services/        # Lógica de negocio y llamadas a APIs externas
├── controllers/     # Controladores de peticiones HTTP
├── routes/          # Definición de endpoints
├── app.ts           # Configuración de Express
└── index.ts         # Punto de entrada del servidor
```

## Requisitos Previos

- **Node.js** >= 18.x
- **MongoDB** >= 6.x
- **npm** o **yarn**

## Instalación

1. Clonar el repositorio e instalar dependencias:

```bash
npm install
```

2. Crear archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

3. Configurar las variables de entorno en `.env`:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/catapi
CAT_API_URL=https://api.thecatapi.com/v1
CAT_API_KEY=live_JBT0Ah0Nt12iyl2IpjQVLDWjcLk0GQwf4zI9wBMfmfejKmcC31mOJp4yJz5TsOUP
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=24h
```

4. Asegurarse de que MongoDB esté ejecutándose.

## Comandos Disponibles

```bash
# Desarrollo (con hot-reload)
npm run dev

# Compilar TypeScript
npm run build

# Producción
npm start

# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch

# Linting
npm run lint
npm run lint:fix
```

## API Endpoints

### Health Check

```
GET /health
```

### Gatos - Breeds

```
GET /api/breeds                    # Lista todas las razas
GET /api/breeds/:breed_id          # Obtiene una raza por ID
GET /api/breeds/search?q={query}   # Busca razas
```

### Gatos - Images

```
GET /api/images/imagesbybreedid?breed_id={id}  # Imágenes por raza
```

### Usuarios

```
POST /api/users/register           # Registrar nuevo usuario
POST /api/users/login              # Iniciar sesión
```

## Ejemplos de Uso

### Registrar Usuario

```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Obtener Razas

```bash
curl http://localhost:3000/api/breeds
```

### Buscar Raza

```bash
curl http://localhost:3000/api/breeds/search?q=bengal
```

### Obtener Imágenes por Raza

```bash
curl "http://localhost:3000/api/images/imagesbybreedid?breed_id=beng"
```

## Arquitectura

El proyecto sigue los principios de arquitectura limpia:

- **Routes**: Definición de endpoints HTTP
- **Controllers**: Manejo de requests/responses HTTP
- **Services**: Lógica de negocio y llamadas a APIs externas
- **Models**: Esquemas de base de datos y DTOs
- **Middlewares**: Validaciones, autenticación y manejo de errores

### Principios SOLID

- **Single Responsibility**: Cada clase tiene una única responsabilidad
- **Open/Closed**: Uso de interfaces para extensibilidad
- **Liskov Substitution**: Inyección de dependencias en controladores
- **Interface Segregation**: Interfaces específicas por servicio
- **Dependency Inversion**: Dependencias mediante interfaces

## Testing

El proyecto incluye pruebas unitarias con Jest:

```bash
npm test                # Ejecutar todos los tests
npm run test:watch      # Modo watch
```

## Seguridad

- Contraseñas hasheadas con bcrypt (10 rounds)
- Autenticación JWT
- Validación de entrada con express-validator
- Manejo centralizado de errores
- CORS habilitado

