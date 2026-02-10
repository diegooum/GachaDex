# 🔴 GachaDex - Cliente Web

![React](https://img.shields.io/badge/frontend-React_18-blue)
![Vite](https://img.shields.io/badge/build-Vite-purple)
![Tailwind](https://img.shields.io/badge/style-Tailwind-cyan)

La interfaz de usuario moderna y responsiva para **GachaDex**. Construida con React y TailwindCSS, ofrece una experiencia fluida tipo "Single Page Application" (SPA).

## 🚀 Características Clave

* **🔐 Autenticación Segura:** Sistema completo de Login/Registro conectado al Backend.
* **📊 Motor de Análisis Visual:**
    * **Gráficos de Radar:** Visualiza el balance del equipo (Ataque vs Defensa vs Velocidad).
    * **Cartas Dinámicas:** Las imágenes cambian automáticamente si el Pokémon es Shiny.
* **📋 Integración Competitiva:**
    * **Showdown Export:** Copia tu equipo al portapapeles en formato compatible con simuladores.
    * **Editor RPG:** Modifica movimientos, objetos y naturalezas desde el perfil.
* **🎰 Gacha Diario:** Animación y lógica para abrir "sobres" diarios de Pokémon.
* **🎨 UI Retro-Moderna:** Botón para alternar entre modo "HD" (Arte oficial) y "8-BIT" (Pixel Art).

## 🛠️ Stack Tecnológico

* **Framework:** React 18+ con TypeScript
* **Build Tool:** Vite
* **Estilos:** Tailwind CSS
* **Visualización de Datos:** Recharts
* **Cliente HTTP:** Axios
* **Enrutamiento:** React Router Dom

## ⚙️ Instalación Local

Para correr el cliente web:

1.  **Entrar a la carpeta**
    ```bash
    cd pokedex-frontend
    ```

2.  **Instalar Dependencias**
    ```bash
    npm install
    ```

3.  **Configuración de Entorno**
    Crea un archivo `.env` en la raíz de la carpeta frontend:
    ```env
    VITE_API_URL=http://localhost:3000
    ```

4.  **Iniciar Servidor de Desarrollo**
    ```bash
    npm run dev
    ```

Abre tu navegador en `http://localhost:5173`.

---
*Diseñado por Diego.*