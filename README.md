# GachaDex v1.0 - Fullstack Pokémon Manager & Simulator

![Project Banner](./screenshots/pagina-inicio.png)

> **Note:** This project was developed as a personal "Learning by Doing" challenge to master Fullstack architecture, complex algorithms, and secure authentication using NestJS and React.

## 📖 About The Project

**GachaDex** is a comprehensive platform for Pokémon trainers that bridges the gap between a game and a management tool.

The goal was to simulate a real-world production environment, solving complex engineering problems such as **Recursive Data Structures** for evolution trees, **RNG logic** for gacha mechanics, and **JWT Authentication** for user security.

### ✨ Key Features

* **🛡️ Secure Authentication:** Robust Login/Register system using **JWT (JSON Web Tokens)**, Bcrypt hashing, and protected routes.
* **🧬 Recursive Evolution Engine:** Custom algorithm (DFS) to visualize complex, branched evolution chains (e.g., *Ralts*, *Eevee*) in a structured column layout.
* **🎲 Gacha Gamification (RNG):** Daily reward system with calculated probabilities for drops, including a rare **Shiny** mechanic.
* **📊 Team Analysis & Showdown:**
    * Real-time **Radar Charts** for stat balancing.
    * **Export to Showdown:** Generates competitive-ready text formats.
* **🧠 Smart Recommendations:** Implements a **K-Nearest Neighbors (KNN)** approach to suggest similar Pokémon based on base stats.
* **🎨 Retro Mode:** A toggle to switch the entire UI between HD official artwork and 8-bit pixel sprites.

## 🛠️ Tech Stack

### Backend
* **Framework:** NestJS (Node.js)
* **Language:** TypeScript
* **Database:** PostgreSQL
* **ORM:** Prisma
* **Architecture:** Modular REST API

### Frontend
* **Library:** React.js (Vite)
* **Styling:** TailwindCSS
* **State Management:** React Hooks
* **Visualization:** Recharts (Radar/Spider charts)
* **HTTP Client:** Axios

## 📸 Screenshots & User Flow

### 1. Authentication & Dashboard
*Secure entry point and main dashboard management.*

| **Login / Register (JWT)** | **Main Dashboard** |
|:---:|:---:|
| ![Login](./screenshots/inicio-sesion.png) | ![Home](./screenshots/pagina-inicio.png) |
| *Secure Authentication* | *Team Management Interface* |

### 2. Data Visualization (Standard vs. Recursive)
*Handling linear vs. complex branched data structures.*

| **Standard Detail View** | **Recursive Evolution Tree** |
|:---:|:---:|
| ![Standard View](./screenshots/vista-pokemon.png) | ![Evolution Tree](./screenshots/vista-pokemon-arbol.png) |
| *Standard display (Lucario)* | *Complex Branching Logic (Ralts)* |

### 3. The Gacha Mechanic (Gamification & RNG)
*The backend calculates daily probabilities to determine if a Pokémon is Shiny.*

| **Step 1: The Daily Loot Box** | **Step 2: The Reward (Shiny Logic)** |
|:---:|:---:|
| ![Daily Gift](./screenshots/gacha-regalo.png) | ![Shiny Capture](./screenshots/shiny-capturado.png) |
| *Users receive a daily sealed box* | *Result: A Shiny Charizard (Black Variant)* |

### 4. Simulation & Analytics
*Real-time math calculations and user stats.*

| **Battle Simulator** | **Trainer Profile** |
|:---:|:---:|
| ![Battle](./screenshots/simulador-de-batalla.png) | ![Profile](./screenshots/perfil-entrenador.png) |
| *Stat Comparison & Win Probability* | *User Stats & Collection Management* |

## 🚀 Getting Started

This project is designed to run locally.

### Prerequisites
* Node.js (v18+)
* PostgreSQL
* npm

### Installation

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/diegooum/GachaDex.git](https://github.com/diegooum/GachaDex.git)
    cd GachaDex
    ```

2.  **Backend Setup**
    ```bash
    cd pokedex-backend
    npm install
    # Configure .env
    npx prisma migrate dev
    npm run start:dev
    ```

3.  **Frontend Setup**
    ```bash
    cd ../pokedex-frontend
    npm install
    npm run dev
    ```

## 👤 Author

**Diego**
* Fullstack Developer | Business Informatics Student
* [LinkedIn Profile](https://www.linkedin.com/in/diego-medina-paredes-a698a8241/)

---
*Built with ❤️ in Talca, Chile.*