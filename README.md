# GachaDex v1.0 - Fullstack Pokémon Manager & Simulator

![Project Banner](./screenshots/pagina-inicio.png)

> **Note:** This project was developed for educational purposes to demonstrate Fullstack capabilities, complex data handling, and architectural patterns using NestJS and React.

## 📖 About The Project

**GachaDex** is not just a Pokédex; it's a comprehensive platform for Pokémon trainers. It combines data management with gamification elements and competitive analysis tools.

The goal of this project was to bridge the gap between a fun user experience and complex backend logic, implementing features like **Recursive Evolution Trees**, **KNN Algorithms for recommendations**, and **Secure Authentication**.

### ✨ Key Features

* **🛡️ Secure Authentication:** Full Login/Register system using **JWT (JSON Web Tokens)** and password hashing (bcrypt).
* **🧬 Advanced Evolution Tree:** Custom **recursive algorithm** to visualize complex, branched evolution chains (e.g., Eevee, Ralts) in a structured column layout.
* **📊 Team Analysis & Builder:**
    * Create and manage teams of 6 Pokémon.
    * Real-time **Radar Charts** for stat balancing.
    * **Showdown Export:** Generates text compatible with Pokémon Showdown.
* **🎲 Gacha Gamification:** Daily reward system with RNG (Random Number Generation) logic, including **Shiny odds**.
* **🧠 Smart Recommendations:** Uses a **K-Nearest Neighbors (KNN)** approach to suggest similar Pokémon based on base stats.
* **🎨 Retro Mode:** A toggle to switch between HD artwork and 8-bit pixel sprites.

## 🛠️ Tech Stack

### Backend
* **Framework:** NestJS (Node.js)
* **Language:** TypeScript
* **Database:** PostgreSQL
* **ORM:** Prisma
* **Authentication:** Passport-JWT
* **API:** RESTful Architecture

### Frontend
* **Library:** React.js (Vite)
* **Styling:** TailwindCSS
* **State Management:** React Hooks
* **Visualization:** Recharts (for Radar/Spider charts)
* **HTTP Client:** Axios

## 📂 Architecture Highlights

### 1. The Recursive Evolution Problem
Handling Pokémon like *Eevee* (8 possible evolutions) or *Ralts* (branched evolution) required a non-linear approach.
* **Solution:** Implemented a recursive Depth-First Search (DFS) parser in the frontend to organize evolutions into visual "stages" or columns, rather than a flat list.

### 2. Team Analysis Algorithm
The backend calculates the synergy of a team by aggregating type weaknesses/strengths and base stats.
* **MVP Calculation:** Determines the "Most Valuable Pokémon" based on total base stats.
* **Type Coverage:** Warns the user if the team shares too many common weaknesses (e.g., "3 Pokémon are weak to Fire").

## 📸 Screenshots

| Dashboard & Gacha | Recursive Evolution Tree |
|:---:|:---:|
| ![Gacha](./screenshots/gacha-regalo.png) | ![Evolution](./screenshots/vista-pokemon-arbol.png) |
| *Daily Shiny System* | *Complex Branching Logic* |

| Battle Simulator | Team Analysis |
|:---:|:---:|
| ![Battle](./screenshots/simulador-de-batalla.png) | ![Profile](./screenshots/perfil-entrenador.png) |
| *Stat Comparison* | *User Profile & Stats* |

## 🚀 Getting Started

This project is designed to run locally. Follow these steps to set it up:

### Prerequisites
* Node.js (v18+)
* PostgreSQL
* npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/diegooum/GachaDex.git](https://github.com/YOUR_GITHUB_USER/GachaDex.git)
    cd GachaDex
    ```

2.  **Backend Setup**
    ```bash
    cd pokedex-backend
    npm install
    # Create a .env file with your DATABASE_URL
    npx prisma migrate dev
    npm run start:dev
    ```

3.  **Frontend Setup**
    ```bash
    cd ../pokedex-frontend
    npm install
    npm run dev
    ```

4.  **Access the App**
    Open `http://localhost:5173` in your browser.

## 🤝 Contributing

This is a personal portfolio project, but suggestions are welcome!

## 👤 Author

**Diego**
* Fullstack Developer | Business Informatics Student
* [LinkedIn Profile](https://www.linkedin.com/in/diego-medina-paredes-a698a8241/)

---
*Built with ❤️ in Talca, Chile.*