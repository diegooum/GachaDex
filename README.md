# 🔴 GachaDex (Beta v1.0)

> **La plataforma definitiva que combina colección Gacha, gestión de equipos y análisis competitivo.**

![Estado](https://img.shields.io/badge/Estado-Beta_Estable-green)
![Stack](https://img.shields.io/badge/Stack-PERN-blue) (Postgres, NestJS, React, Node)
![Licencia](https://img.shields.io/badge/licencia-MIT-grey)

## 📖 Descripción General

**GachaDex** va más allá de una enciclopedia estándar. Es una aplicación completa diseñada para entrenadores Pokémon que aman tanto el coleccionismo como el combate competitivo.

La plataforma simula una economía digital donde los usuarios "cazan" Pokémon diariamente (Gacha), construyen equipos con cálculos de estadísticas reales y analizan sus estrategias mediante visualización de datos. Incluye una función de **Exportación a Showdown**, permitiendo una integración fluida con simuladores profesionales.

🔗 **Demo en Vivo:** [Inserta aquí tu link de Vercel/Render si lo tienes]

---

## ✨ Características Principales

### 🎰 Sistema Gacha y Colección
* **Mecánica de Captura Diaria:** Los usuarios tienen una oportunidad diaria de "atrapar" un Pokémon aleatorio. El sistema utiliza un algoritmo RNG ponderado.
* **Caza de Shinys:** Lógica integrada para variantes variocolor (Shiny). Si un usuario tiene suerte (baja probabilidad), el sistema persiste esta rareza en la base de datos y actualiza la interfaz dinámicamente.
* **Álbum Digital:** Un registro persistente de la colección vinculado a la cuenta del usuario.

### ⚔️ Constructor de Equipos Competitivo
* **Personalización RPG:** Edita parámetros detallados incluyendo **Objetos**, **Naturalezas**, **Habilidades** y **Sets de Movimientos**.
* **Cálculo de Estadísticas Reales:** El backend calcula los stats reales (HP, Atk, Def, etc.) a Nivel 50 basándose en los stats base del Pokémon y la Naturaleza seleccionada.
* **Integración con Showdown:** Botón de exportación de un clic que genera el formato de texto exacto requerido para *Pokémon Showdown*.
* **Análisis Algorítmico:** Utiliza **Distancia Euclidiana (KNN)** para sugerir miembros del equipo y crea Gráficos de Radar para visualizar el equilibrio del equipo.

### 👤 Social y Plataforma
* **Perfiles Públicos:** URLs compartibles para que los usuarios presuman sus "Capturas Diarias" y equipos construidos.
* **Autenticación Segura:** Autenticación JWT robusta con encriptación de contraseñas (BCrypt).
* **Interfaz Dual:** Cambia entre una interfaz moderna "HD" y un modo nostálgico de pixel-art "8-BIT".

---

## 🚀 Comenzando

Este proyecto está dividido en dos módulos principales. Por favor, consulta su documentación específica para las instrucciones de instalación:

### 👉 [Documentación del Backend (Servidor)](./pokedex-backend/README.md)
* *Configuración de Base de Datos (PostgreSQL)*
* *Ejecutar Migraciones (Prisma)*
* *Iniciar Servidor API*

### 👉 [Documentación del Frontend (Cliente)](./pokedex-frontend/README.md)
* *Configuración de Entorno*
* *Iniciar Cliente React*

---

## 👨‍💻 Autor

**Diego**
*Estudiante de Ingeniería Civil Informática y Desarrollador Fullstack*

---
*Hecho con ❤️ y TypeScript.*