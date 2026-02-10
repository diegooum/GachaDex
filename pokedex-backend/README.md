# 🧠 GachaDex API (Backend)

![NestJS](https://img.shields.io/badge/backend-NestJS-red)
![PostgreSQL](https://img.shields.io/badge/database-PostgreSQL-blue)
![Prisma](https://img.shields.io/badge/orm-Prisma-white)

Esta es la **API RESTful** que impulsa la plataforma GachaDex. Maneja la autenticación, la lógica de equipos, la persistencia de datos y el análisis algorítmico matemático.

## 🛠️ Stack Tecnológico

* **Framework:** NestJS (Node.js)
* **Lenguaje:** TypeScript
* **Base de Datos:** PostgreSQL
* **ORM:** Prisma
* **Seguridad:** Passport.js, JWT, BCrypt
* **Integración:** Axios (PokéAPI)

## 🚀 Capacidades de la API

### 🔐 Autenticación (`/auth`)
* `POST /register`: Crea un nuevo usuario con contraseña hasheada.
* `POST /login`: Valida credenciales y retorna un **Bearer Token (JWT)**.

### 🐉 Datos Pokémon (`/pokemon`)
* `GET /search?term=charizard`: Busca en caché local o descarga de PokéAPI si es necesario.
* `GET /:id`: Retorna estadísticas detalladas, cadenas evolutivas y descripciones en 3 idiomas.
* `GET /:id/recommendations`: Utiliza **KNN (K-Nearest Neighbors)** y Distancia Euclidiana para sugerir Pokémon similares.

### 🏆 Gestión de Equipos (`/teams`)
* `POST /`: Guarda un equipo con validación de miembros.
* `PATCH /:id`: Permite **renombrar equipos** y actualizar el estado **Shiny** de los miembros.
* `GET /:id/analysis`: **El "Cerebro" de la App**. Calcula:
    * Promedios de Equipo (Datos para el gráfico de Radar).
    * Estadísticas reales a Nivel 50 (considerando Naturalezas).
    * Distribución de Tipos y advertencias de debilidades.
    * MVP (Jugador Más Valioso).

## ⚙️ Instalación Local

Para correr este servidor en tu máquina:

1.  **Clonar el repositorio y entrar a la carpeta**
    ```bash
    cd pokedex-backend
    ```

2.  **Instalar Dependencias**
    ```bash
    npm install
    ```

3.  **Configuración de Base de Datos**
    Asegúrate de tener PostgreSQL corriendo. Crea un archivo `.env`:
    ```env
    DATABASE_URL="postgresql://usuario:password@localhost:5432/pokedex_db"
    JWT_SECRET="tu_secreto_super_seguro"
    ```

4.  **Correr Migraciones e Iniciar**
    ```bash
    npx prisma migrate dev
    npm run start:dev
    ```

El servidor iniciará en `http://localhost:3000`.