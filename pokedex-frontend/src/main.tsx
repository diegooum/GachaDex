import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom' // 1. Importamos el Router
import './index.css'
import App from './App.tsx'
import ProfilePage from './pages/ProfilePage.tsx' // 2. Importamos tu nueva página de perfil

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* 3. Envolvemos toda la app en BrowserRouter */}
    <BrowserRouter>
      <Routes>
        
        {/* RUTA 1: La Home (Tu Pokédex completa) */}
        <Route path="/" element={<App />} />
        
        {/* RUTA 2: El Perfil Público (Ej: /profile/uuid-usuario) */}
        <Route path="/profile/:id" element={<ProfilePage />} />

        {/* Opcional: Ruta para manejar páginas no encontradas (404) */}
        <Route path="*" element={
          <div className="flex items-center justify-center h-screen bg-gray-100">
            <h1 className="text-2xl font-black text-gray-400">404 | Página no encontrada</h1>
          </div>
        } />

      </Routes>
    </BrowserRouter>
  </StrictMode>,
)