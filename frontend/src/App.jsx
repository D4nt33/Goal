import { useState } from 'react'
import Dashboard from './components/Dashboard'
import Predicciones from './components/Predicciones'
import Clasificacion from './components/Clasificacion'
import './App.css'

export default function App() {
  const [tab, setTab] = useState('dashboard')

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <div>
              <h1>Análisis Deportivo</h1>
              <p>Predicciones y estadísticas de fútbol</p>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="tabs-wrapper">
        <div className="tabs">
          <button
            className={`tab ${tab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button
            className={`tab ${tab === 'predicciones' ? 'active' : ''}`}
            onClick={() => setTab('predicciones')}
          >
            📈 Predicciones
          </button>
          <button
            className={`tab ${tab === 'clasificacion' ? 'active' : ''}`}
            onClick={() => setTab('clasificacion')}
          >
            🏆 Clasificación
          </button>
        </div>
      </div>

      {/* Contenido */}
      <main className="main-content">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'predicciones' && <Predicciones />}
        {tab === 'clasificacion' && <Clasificacion />}
      </main>

      <footer className="footer">
        © 2026 Análisis Deportivo · Datos actualizados de La Liga
      </footer>
    </div>
  )
}