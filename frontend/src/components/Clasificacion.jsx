import { useEffect, useState } from 'react'
import axios from 'axios'
import './shared.css'

const FORMA = { W: { label: 'W', bg: '#2dc653' }, D: { label: 'D', bg: '#f4a261' }, L: { label: 'L', bg: '#e63946' } }

export default function Clasificacion() {
  const [standings, setStandings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/standings').then(res => {
      const teams = res.data?.response?.[0]?.league?.standings?.[0] || []
      setStandings(teams)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">⚽ Cargando clasificación...</div>

  return (
    <div className="card">
      <p className="card-title">🏆 Ranking de Equipos</p>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f1f3f5', color: 'var(--gray)', textTransform: 'uppercase', fontSize: '0.75rem' }}>
              {['#','Equipo','PJ','G','E','P','GF','GC','DIF','PTS','Forma'].map(h => (
                <th key={h} style={{ padding: '0.75rem 0.5rem', textAlign: h === 'Equipo' ? 'left' : 'center' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {standings.map((t, i) => {
              const forma = (t.form || '').split('').slice(-5)
              const rankColor = i < 4 ? '#2dc653' : i < 6 ? '#f4a261' : i >= standings.length - 3 ? '#e63946' : '#1a1a2e'
              const diff = t.goalsDiff
              return (
                <tr key={t.team.id} style={{ borderBottom: '1px solid #f1f3f5' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8f9ff'}
                  onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                  <td style={{ padding: '0.85rem 0.5rem', textAlign: 'center', fontWeight: 700, color: rankColor }}>{t.rank}</td>
                  <td style={{ padding: '0.85rem 0.5rem', fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <img src={t.team.logo} alt="" width={22} height={22} style={{ objectFit: 'contain' }} />
                      {t.team.name}
                    </div>
                  </td>
                  {[t.all.played, t.all.win, t.all.draw, t.all.lose, t.all.goals.for, t.all.goals.against].map((v, j) => (
                    <td key={j} style={{ textAlign: 'center', padding: '0.85rem 0.5rem' }}>{v}</td>
                  ))}
                  <td style={{ textAlign: 'center', padding: '0.85rem 0.5rem', fontWeight: 700, color: diff > 0 ? '#2dc653' : diff < 0 ? '#e63946' : 'var(--gray)' }}>
                    {diff > 0 ? `+${diff}` : diff}
                  </td>
                  <td style={{ textAlign: 'center', padding: '0.85rem 0.5rem', fontWeight: 800 }}>{t.points}</td>
                  <td style={{ textAlign: 'center', padding: '0.85rem 0.5rem' }}>
                    <div style={{ display: 'flex', gap: 3, justifyContent: 'center' }}>
                      {forma.map((f, j) => (
                        <span key={j} style={{ background: FORMA[f]?.bg || '#adb5bd', color: 'white', borderRadius: 4, padding: '2px 5px', fontSize: '0.7rem', fontWeight: 700 }}>
                          {f}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}