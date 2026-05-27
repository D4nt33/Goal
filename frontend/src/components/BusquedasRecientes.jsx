import { useState, useEffect } from 'react'
import axios from 'axios'
import './shared.css'

export default function BusquedasRecientes({ onBuscar }) {
  const [busquedas, setBusquedas] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    cargarBusquedas()
  }, [])

  const cargarBusquedas = () => {
    axios.get('/api/auth/busquedas')
      .then(res => {
        setBusquedas(res.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }

  const limpiarHistorial = async () => {
    await axios.delete('/api/auth/busquedas')
    setBusquedas([])
  }

  if (loading) return null
  if (busquedas.length === 0) return null

  return (
    <div className="card" style={{ marginBottom: '1rem' }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '1rem'
      }}>
        <p className="card-title" style={{ margin: 0 }}>
          🕐 Búsquedas Recientes
        </p>
        <button
          onClick={limpiarHistorial}
          style={{
            background: 'none', border: '1px solid var(--border)',
            borderRadius: 8, padding: '4px 12px',
            fontSize: '0.78rem', color: 'var(--text-muted)',
            cursor: 'pointer'
          }}
        >
          🗑️ Limpiar
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {busquedas.map((b, i) => (
          <button
            key={b.id}
            onClick={() => onBuscar(b.query)}
            style={{
              background: 'var(--blue-light)',
              border: 'none',
              borderRadius: 99,
              padding: '4px 14px',
              fontSize: '0.82rem',
              color: 'var(--blue)',
              cursor: 'pointer',
              fontWeight: 500,
              transition: 'opacity 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            🔍 {b.query}
          </button>
        ))}
      </div>
    </div>
  )
}