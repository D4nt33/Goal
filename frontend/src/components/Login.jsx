import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import './Login.css'

export default function Login() {
  const { login, register } = useAuth()
  const [tab, setTab]       = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const [form, setForm] = useState({
    nombre: '', email: '', password: ''
  })

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (tab === 'login') {
        await login(form.email, form.password)
      } else {
        if (!form.nombre.trim()) {
          setError('El nombre es requerido')
          setLoading(false)
          return
        }
        await register(form.nombre, form.email, form.password)
      }
    } catch (err) {
      const msg = err.response?.data?.detail
      setError(msg || 'Error al procesar la solicitud')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">

        {/* Logo */}
        <div className="login-logo">
          <span className="icon">⚡</span>
          <h1>Análisis Deportivo</h1>
          <p>Predicciones y estadísticas de fútbol</p>
        </div>

        {/* Tabs */}
        <div className="login-tabs">
          <button
            className={`login-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => { setTab('login'); setError('') }}
          >
            🔑 Iniciar Sesión
          </button>
          <button
            className={`login-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => { setTab('register'); setError('') }}
          >
            📝 Registrarse
          </button>
        </div>

        {/* Error */}
        {error && <div className="login-error">⚠️ {error}</div>}

        {/* Formulario */}
        <form onSubmit={handleSubmit}>
          {tab === 'register' && (
            <div className="form-group">
              <label>Nombre completo</label>
              <input
                type="text"
                name="nombre"
                placeholder="Ej: Josue Cortez"
                value={form.nombre}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Correo electrónico</label>
            <input
              type="email"
              name="email"
              placeholder="correo@ejemplo.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              name="password"
              placeholder={tab === 'register' ? 'Mínimo 6 caracteres' : '••••••••'}
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading
              ? '⏳ Procesando...'
              : tab === 'login' ? '🔑 Entrar' : '🚀 Crear cuenta'
            }
          </button>
        </form>

        <div className="login-footer">
          {tab === 'login'
            ? '¿No tienes cuenta? Haz click en Registrarse'
            : '¿Ya tienes cuenta? Haz click en Iniciar Sesión'
          }
        </div>
      </div>
    </div>
  )
}