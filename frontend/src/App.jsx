import { useState, useEffect } from 'react'
import { useAuth } from './context/AuthContext'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import Predicciones from './components/Predicciones'
import Clasificacion from './components/Clasificacion'
import './App.css'

export default function App() {
  const { user, loading, logout } = useAuth()
  const [tab, setTab] = useState('dashboard')
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    if (saved === 'dark') {
      setDark(true)
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    const theme = next ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem('theme', theme)
  // Debug: verificar que se aplicó
  console.log('Tema aplicado:', document.documentElement.getAttribute('data-theme'))
}

  // Pantalla de carga inicial
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', fontSize:'1.5rem' }}>
      ⚽ Cargando...
    </div>
  )

  // Si no hay usuario → mostrar Login
  if (!user) return <Login />

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <div>
              <h1>Análisis Deportivo</h1>
              <p>Predicciones y estadísticas de fútbol</p>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            {/* Usuario logueado */}
            <span style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>
              👤 {user.nombre}
            </span>
            <button className="theme-toggle" onClick={toggleTheme}>
              {dark ? '☀️ Claro' : '🌙 Oscuro'}
            </button>
            <button className="theme-toggle" onClick={logout}
              style={{ borderColor:'var(--red)', color:'var(--red)' }}>
              🚪 Salir
            </button>
          </div>
        </div>
      </header>

      <div className="tabs-wrapper">
        <div className="tabs">
          <button className={`tab ${tab==='dashboard' ? 'active':''}`} onClick={() => setTab('dashboard')}>
            📊 Dashboard
          </button>
          <button className={`tab ${tab==='predicciones' ? 'active':''}`} onClick={() => setTab('predicciones')}>
            📈 Predicciones
          </button>
          <button className={`tab ${tab==='clasificacion' ? 'active':''}`} onClick={() => setTab('clasificacion')}>
            🏆 Clasificación
          </button>
        </div>
      </div>

      <main className="main-content">
        {tab === 'dashboard'    && <Dashboard />}
        {tab === 'predicciones' && <Predicciones />}
        {tab === 'clasificacion' && <Clasificacion />}
      </main>

      <footer className="footer">
        © 2026 Análisis Deportivo · Datos actualizados de La Liga
      </footer>
    </div>
  )
}