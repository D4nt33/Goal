import { useEffect, useState } from 'react'
import axios from 'axios'
import './shared.css'

const FORMA = {
  W: { label: 'W', bg: '#2dc653' },
  D: { label: 'D', bg: '#f4a261' },
  L: { label: 'L', bg: '#e63946' }
}

function H2HStats({ homeId, awayId }) {
  const [h2h, setH2h] = useState(null)

  useEffect(() => {
    if (!homeId || !awayId) return
    axios.get(`/api/headtohead/${homeId}/${awayId}`)
      .then(res => setH2h(res.data?.response || []))
      .catch(() => setH2h([]))
  }, [homeId, awayId])

  if (!h2h) return (
    <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--gray)', fontSize: '0.82rem' }}>
      Cargando historial...
    </div>
  )

  const homeWins = h2h.filter(f => f.teams.home.id === homeId
    ? f.goals.home > f.goals.away
    : f.goals.away > f.goals.home).length
  const draws = h2h.filter(f => f.goals.home === f.goals.away).length
  const awayWins = h2h.length - homeWins - draws

  return (
    <div style={{
      background: '#f8f9ff',
      borderRadius: 12,
      padding: '1rem',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      textAlign: 'center',
      gap: '0.5rem'
    }}>
      <div>
        <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#4361ee' }}>{homeWins}</p>
        <p style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>Victorias</p>
      </div>
      <div>
        <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f4a261' }}>{draws}</p>
        <p style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>Empates</p>
      </div>
      <div>
        <p style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2dc653' }}>{awayWins}</p>
        <p style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>Victorias</p>
      </div>
      <div style={{ gridColumn: '1/-1', fontSize: '0.72rem', color: 'var(--gray)', marginTop: '0.25rem' }}>
        Últimos {h2h.length} Enfrentamientos
      </div>
    </div>
  )
}

function getImportancia(homeRank, awayRank) {
  const diff = Math.abs(homeRank - awayRank)
  if (homeRank <= 4 && awayRank <= 4) return { label: '🔥 Alta Importancia', bg: '#e63946' }
  if (diff <= 3) return { label: '⚡ Importancia Media', bg: '#f4a261' }
  return { label: '📋 Partido Regular', bg: '#6c757d' }
}

export default function Predicciones() {
  const [fixtures, setFixtures] = useState([])
  const [standings, setStandings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      axios.get('/api/fixtures'),
      axios.get('/api/standings')
    ]).then(([f, s]) => {
      setFixtures(f.data?.response || [])
      const teams = s.data?.response?.[0]?.league?.standings?.[0] || []
      setStandings(teams)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const getTeamData = (teamId) =>
    standings.find(t => t.team.id === teamId)

  if (loading) return <div className="loading">⚽ Cargando próximos encuentros...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>

      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #4361ee, #7209b7)',
        borderRadius: '16px 16px 0 0',
        padding: '1.75rem 2rem',
        color: 'white',
        marginBottom: 0
      }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.25rem' }}>
          📅 Próximos Encuentros
        </h2>
        <p style={{ fontSize: '0.85rem', opacity: 0.85 }}>
          Calendario de partidos destacados
        </p>
      </div>

      {/* Lista de partidos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
        {fixtures.length === 0 && (
          <div className="card" style={{ textAlign: 'center', color: 'var(--gray)', padding: '3rem' }}>
            No hay próximos partidos disponibles.
          </div>
        )}

        {fixtures.slice(0, 6).map(f => {
          const homeData = getTeamData(f.teams.home.id)
          const awayData = getTeamData(f.teams.away.id)
          const homeRank = homeData?.rank || 99
          const awayRank = awayData?.rank || 99
          const importancia = getImportancia(homeRank, awayRank)

          const date = new Date(f.fixture.date)
          const dateStr = date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
          const timeStr = date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
          const stadium = f.fixture.venue?.name || 'Estadio por confirmar'

          const homeForma = (homeData?.form || '').split('').slice(-5)
          const awayForma = (awayData?.form || '').split('').slice(-5)

          return (
            <div key={f.fixture.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>

              {/* Info partido */}
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '1rem 1.5rem', background: '#f8f9ff', borderBottom: '1px solid #e9ecef'
              }}>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.82rem', color: 'var(--gray)' }}>
                  <span>📅 {dateStr}</span>
                  <span>🕐 {timeStr}</span>
                  <span>🏟️ {stadium}</span>
                </div>
                <span style={{
                  background: importancia.bg, color: 'white',
                  padding: '4px 14px', borderRadius: 99, fontSize: '0.78rem', fontWeight: 700
                }}>
                  {importancia.label}
                </span>
              </div>

              {/* Equipos */}
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr auto 1fr',
                alignItems: 'center', gap: '1rem', padding: '1.5rem'
              }}>
                {/* Equipo Local */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={f.teams.home.logo} alt="" width={52} height={52} style={{ objectFit: 'contain' }} />
                  <p style={{ fontWeight: 800, fontSize: '1.1rem', textAlign: 'center' }}>{f.teams.home.name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--gray)' }}>
                    Posición:
                    <span style={{
                      background: '#eef2f7', color: '#4361ee',
                      borderRadius: 6, padding: '1px 8px', fontWeight: 700
                    }}>#{homeRank}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: '0.25rem' }}>
                    {homeForma.map((f2, i) => (
                      <span key={i} style={{
                        background: FORMA[f2]?.bg || '#adb5bd',
                        color: 'white', borderRadius: '50%',
                        width: 26, height: 26, display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.7rem', fontWeight: 700
                      }}>{f2}</span>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--gray)' }}>Forma</span>
                </div>

                {/* Centro H2H */}
                <div style={{ minWidth: 180 }}>
                  <p style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 900, color: '#dee2e6', marginBottom: '0.75rem' }}>VS</p>
                  <p style={{ textAlign: 'center', fontSize: '0.78rem', fontWeight: 700, color: 'var(--gray)', marginBottom: '0.5rem' }}>
                    Últimos Enfrentamientos
                  </p>
                  <H2HStats homeId={f.teams.home.id} awayId={f.teams.away.id} />
                  <p style={{
                    textAlign: 'center', fontSize: '0.75rem',
                    color: '#4361ee', fontStyle: 'italic', marginTop: '0.75rem'
                  }}>
                    📈 Análisis y predicción disponible próximamente
                  </p>
                </div>

                {/* Equipo Visitante */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={f.teams.away.logo} alt="" width={52} height={52} style={{ objectFit: 'contain' }} />
                  <p style={{ fontWeight: 800, fontSize: '1.1rem', textAlign: 'center' }}>{f.teams.away.name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--gray)' }}>
                    Posición:
                    <span style={{
                      background: '#eef2f7', color: '#4361ee',
                      borderRadius: 6, padding: '1px 8px', fontWeight: 700
                    }}>#{awayRank}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: '0.25rem' }}>
                    {awayForma.map((f2, i) => (
                      <span key={i} style={{
                        background: FORMA[f2]?.bg || '#adb5bd',
                        color: 'white', borderRadius: '50%',
                        width: 26, height: 26, display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.7rem', fontWeight: 700
                      }}>{f2}</span>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--gray)' }}>Forma</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}