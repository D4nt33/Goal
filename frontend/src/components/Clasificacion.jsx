import { useEffect, useState } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import './shared.css'
import BusquedasRecientes from './BusquedasRecientes'

const FORMA = {
  W: { label: 'W', bg: '#2dc653' },
  D: { label: 'D', bg: '#f4a261' },
  L: { label: 'L', bg: '#e63946' }
}

export default function Clasificacion() {
  const { user } = useAuth()
  const [standings, setStandings]   = useState([])
  const [favoritos, setFavoritos]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [favLoading, setFavLoading] = useState(null)
  const [busqueda, setBusqueda]     = useState('')

  useEffect(() => {
    Promise.all([
      axios.get('/api/standings'),
      axios.get('/api/auth/favoritos')
    ]).then(([s, f]) => {
      const teams = s.data?.response?.[0]?.league?.standings?.[0] || []
      setStandings(teams)
      setFavoritos(f.data.map(fav => fav.team_id))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleBuscar = async (query) => {
    setBusqueda(query)
    if (query.trim().length >= 2) {
      try {
        await axios.post('/api/auth/busquedas', { query: query.trim() })
      } catch (err) {
        console.error('Error guardando búsqueda:', err)
      }
    }
  }

  const toggleFavorito = async (team) => {
    setFavLoading(team.team.id)
    const esFav = favoritos.includes(team.team.id)
    try {
      if (esFav) {
        await axios.delete(`/api/auth/favoritos/${team.team.id}`)
        setFavoritos(prev => prev.filter(id => id !== team.team.id))
      } else {
        await axios.post('/api/auth/favoritos', {
          team_id:   team.team.id,
          team_name: team.team.name,
          team_logo: team.team.logo
        })
        setFavoritos(prev => [...prev, team.team.id])
      }
    } catch (err) {
      console.error('Error favorito:', err)
    } finally {
      setFavLoading(null)
    }
  }

  // Filtrar equipos según búsqueda
  const equiposFiltrados = standings.filter(t =>
    t.team.name.toLowerCase().includes(busqueda.toLowerCase())
  )

  if (loading) return <div className="loading">⚽ Cargando clasificación...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Panel Mis Favoritos */}
      {favoritos.length > 0 && (
        <div className="card">
          <p className="card-title">⭐ Mis Equipos Favoritos</p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {standings
              .filter(t => favoritos.includes(t.team.id))
              .map(t => (
                <div key={t.team.id} style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  background: 'var(--blue-light)', borderRadius: 10,
                  padding: '0.5rem 1rem'
                }}>
                  <img src={t.team.logo} alt="" width={24} height={24}
                    style={{ objectFit: 'contain' }} />
                  <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--blue)' }}>
                    {t.team.name}
                  </span>
                  <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    #{t.rank} · {t.points} pts
                  </span>
                </div>
              ))
            }
          </div>
        </div>
      )}

      {/* Barra de búsqueda */}
      <div className="card">
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ fontSize: '1.1rem' }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar equipo... ej: Barcelona, Madrid"
            value={busqueda}
            onChange={e => handleBuscar(e.target.value)}
            style={{
              flex: 1,
              padding: '0.65rem 1rem',
              border: '1.5px solid var(--border)',
              borderRadius: 10,
              fontSize: '0.95rem',
              background: 'var(--bg)',
              color: 'var(--text)',
              outline: 'none'
            }}
            onFocus={e => e.target.style.borderColor = 'var(--blue)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
          {busqueda && (
            <button
              onClick={() => setBusqueda('')}
              style={{
                background: 'none', border: 'none',
                cursor: 'pointer', fontSize: '1.1rem',
                color: 'var(--text-muted)'
              }}
            >✕</button>
          )}
        </div>

        {/* Resultado del filtro */}
        {busqueda && (
          <p style={{
            fontSize: '0.8rem', color: 'var(--text-muted)',
            marginTop: '0.5rem', paddingLeft: '0.25rem'
          }}>
            {equiposFiltrados.length} equipo{equiposFiltrados.length !== 1 ? 's' : ''} encontrado{equiposFiltrados.length !== 1 ? 's' : ''} para "<strong>{busqueda}</strong>"
          </p>
        )}
      </div>

      {/* Búsquedas recientes */}
      <BusquedasRecientes onBuscar={(q) => {
        setBusqueda(q)
      }} />

      {/* Tabla principal */}
      <div className="card">
        <p className="card-title">🏆 Ranking de Equipos</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{
                borderBottom: '2px solid var(--border)',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                fontSize: '0.72rem'
              }}>
                {['#', 'Equipo', 'PJ', 'G', 'E', 'P', 'GF', 'GC', 'DIF', 'PTS', 'Forma', '⭐'].map(h => (
                  <th key={h} style={{
                    padding: '0.75rem 0.5rem',
                    textAlign: h === 'Equipo' ? 'left' : 'center'
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {equiposFiltrados.length > 0 ? (
                equiposFiltrados.map((t, i) => {
                  const forma     = (t.form || '').split('').slice(-5)
                  const diff      = t.goalsDiff
                  const isFav     = favoritos.includes(t.team.id)
                  const rankColor = i < 4
                    ? '#2dc653' : i < 6
                    ? '#f4a261' : i >= standings.length - 3
                    ? '#e63946' : 'var(--text)'

                  return (
                    <tr key={t.team.id} style={{
                      borderBottom: '1px solid var(--border)',
                      background: isFav ? 'var(--blue-light)' : 'transparent',
                      transition: 'background 0.2s'
                    }}
                      onMouseEnter={e => {
                        if (!isFav) e.currentTarget.style.background = 'var(--bg)'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = isFav
                          ? 'var(--blue-light)' : 'transparent'
                      }}
                    >
                      {/* Posición */}
                      <td style={{
                        padding: '0.85rem 0.5rem', textAlign: 'center',
                        fontWeight: 700, color: rankColor
                      }}>{t.rank}</td>

                      {/* Equipo */}
                      <td style={{ padding: '0.85rem 0.5rem', fontWeight: 600 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <img src={t.team.logo} alt="" width={22} height={22}
                            style={{ objectFit: 'contain' }} />
                          {t.team.name}
                        </div>
                      </td>

                      {/* Estadísticas */}
                      {[t.all.played, t.all.win, t.all.draw, t.all.lose,
                        t.all.goals.for, t.all.goals.against].map((v, j) => (
                        <td key={j} style={{ textAlign: 'center', padding: '0.85rem 0.5rem' }}>
                          {v}
                        </td>
                      ))}

                      {/* Diferencia */}
                      <td style={{
                        textAlign: 'center', padding: '0.85rem 0.5rem', fontWeight: 700,
                        color: diff > 0 ? '#2dc653' : diff < 0 ? '#e63946' : 'var(--text-muted)'
                      }}>
                        {diff > 0 ? `+${diff}` : diff}
                      </td>

                      {/* Puntos */}
                      <td style={{
                        textAlign: 'center', padding: '0.85rem 0.5rem', fontWeight: 800
                      }}>
                        {t.points}
                      </td>

                      {/* Forma */}
                      <td style={{ textAlign: 'center', padding: '0.85rem 0.5rem' }}>
                        <div style={{ display: 'flex', gap: 3, justifyContent: 'center' }}>
                          {forma.map((f, j) => (
                            <span key={j} style={{
                              background: FORMA[f]?.bg || '#adb5bd',
                              color: 'white', borderRadius: 4,
                              padding: '2px 5px', fontSize: '0.68rem', fontWeight: 700
                            }}>{f}</span>
                          ))}
                        </div>
                      </td>

                      {/* Botón favorito */}
                      <td style={{ textAlign: 'center', padding: '0.85rem 0.5rem' }}>
                        <button
                          onClick={() => toggleFavorito(t)}
                          disabled={favLoading === t.team.id}
                          style={{
                            background: 'none', border: 'none',
                            cursor: favLoading === t.team.id ? 'not-allowed' : 'pointer',
                            fontSize: '1.2rem',
                            opacity: favLoading === t.team.id ? 0.4 : 1,
                            transition: 'transform 0.15s'
                          }}
                          title={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.3)'}
                          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                        >
                          {isFav ? '⭐' : '☆'}
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                /* Sin resultados */
                <tr>
                  <td colSpan={12} style={{
                    textAlign: 'center', padding: '2rem',
                    color: 'var(--text-muted)', fontSize: '0.9rem'
                  }}>
                    😕 No se encontró ningún equipo con "<strong>{busqueda}</strong>"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Leyenda */}
        <div style={{
          display: 'flex', gap: '1.5rem', marginTop: '1rem',
          fontSize: '0.78rem', color: 'var(--text-muted)', flexWrap: 'wrap'
        }}>
          <span><span style={{ color: '#2dc653', fontWeight: 700 }}>●</span> Champions League</span>
          <span><span style={{ color: '#f4a261', fontWeight: 700 }}>●</span> Europa League</span>
          <span><span style={{ color: '#e63946', fontWeight: 700 }}>●</span> Descenso</span>
          <span style={{ marginLeft: 'auto' }}>⭐ Click para guardar equipo favorito</span>
        </div>
      </div>
    </div>
  )
}