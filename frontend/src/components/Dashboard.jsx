import { useEffect, useState } from 'react'
import axios from 'axios'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts'
import './shared.css'

const COLORS = ['#4361ee','#2dc653','#f4a261','#e63946','#7209b7','#adb5bd']

export default function Dashboard() {
  const [standings, setStandings] = useState([])
  const [loading, setLoading] = useState(true)

  // =====================================
  // CARGAR DATOS
  // =====================================
  useEffect(() => {

    axios.get('/api/standings')
      .then(res => {

        const teams =
          res.data?.response?.[0]?.league?.standings?.[0] || []

        setStandings(teams)
        setLoading(false)

      })
      .catch(() => setLoading(false))

  }, [])

  
  
  useEffect(() => {
    axios.get('/api/standings').then(res => {
      const teams = res.data?.response?.[0]?.league?.standings?.[0] || []
      setStandings(teams)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading">⚽ Cargando datos...</div>

  const top5 = standings.slice(0, 5)

  const barData = top5.map(t => ({
    name: t.team.name.replace('Real ', 'R.').replace('Atlético', 'Atlético'),
    Local: t.home.win,
    Visitante: t.away.win,
  }))

  const pieData = top5.map(t => ({
    name: t.team.name.replace('Real ', 'R.'),
    value: t.all.goals.for,
  }))
  const otrosGoles = standings.slice(5).reduce((acc, t) => acc + t.all.goals.for, 0)
  pieData.push({ name: 'Otros', value: otrosGoles })

  const totalPartidos = standings.reduce((a, t) => a + t.all.played, 0)
  const totalGoles = standings.reduce((a, t) => a + t.all.goals.for, 0)
  const promedio = totalPartidos > 0 ? (totalGoles / totalPartidos).toFixed(2) : 0
  const mejorAtaque = [...standings].sort((a, b) => b.all.goals.for - a.all.goals.for)[0]
  const mejorDefensa = [...standings].sort((a, b) => a.all.goals.against - b.all.goals.against)[0]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
        {[
          { label: 'Total de Partidos', value: totalPartidos, icon: '📊', sub: '↑ La Liga 2024', color: '#4361ee' },
          { label: 'Goles Promedio', value: promedio, icon: '🎯', sub: 'por partido', color: '#2dc653' },
          { label: 'Mejor Ataque', value: mejorAtaque?.team.name, icon: '🏆', sub: `↑ ${mejorAtaque?.all.goals.for} goles`, color: '#f4a261' },
          { label: 'Mejor Defensa', value: mejorDefensa?.team.name, icon: '🛡️', sub: `↑ ${mejorDefensa?.all.goals.against} goles recibidos`, color: '#e63946' },
        ].map((k, i) => (
          <div key={i} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--gray)', marginBottom: '0.4rem' }}>{k.label}</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 800 }}>{k.value}</p>
              <p style={{ fontSize: '0.75rem', color: k.color, marginTop: '0.3rem' }}>{k.sub}</p>
            </div>
            <div style={{ background: '#eef2f7', borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
              {k.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Gráficas */}
      <div className="grid-2">
        <div className="card">
          <p className="card-title">📊 Rendimiento Local vs Visitante</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Local" fill="#4361ee" radius={[4,4,0,0]} />
              <Bar dataKey="Visitante" fill="#2dc653" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <p className="card-title">🥧 Distribución de Goles por Equipo</p>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name}: ${(percent*100).toFixed(0)}%`}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Mejores Ataques y Defensas */}
      <div className="grid-2">
        <div className="card">
          <p className="card-title">🎯 Mejores Ataques</p>
          {[...standings].sort((a,b) => b.all.goals.for - a.all.goals.for).slice(0,5).map((t, i) => {
            const max = standings[0]?.all.goals.for || 1
            const pct = (t.all.goals.for / max) * 100
            return (
              <div key={t.team.id} style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span><strong style={{ color: '#e63946' }}>#{i+1}</strong> {t.team.name}</span>
                  <span><strong>{t.all.goals.for}</strong> <small style={{ color: 'var(--gray)' }}>{(t.all.goals.for / t.all.played).toFixed(2)} por partido</small></span>
                </div>
                <div style={{ background: '#f1f3f5', borderRadius: 99, height: 8 }}>
                  <div style={{ width: `${pct}%`, background: '#e63946', borderRadius: 99, height: 8 }} />
                </div>
              </div>
            )
          })}
        </div>

        <div className="card">
          <p className="card-title">🛡️ Mejores Defensas</p>
          {[...standings].sort((a,b) => a.all.goals.against - b.all.goals.against).slice(0,5).map((t, i) => {
            const min = [...standings].sort((a,b) => a.all.goals.against - b.all.goals.against)[0]?.all.goals.against || 1
            const max = [...standings].sort((a,b) => b.all.goals.against - a.all.goals.against)[0]?.all.goals.against || 1
            const pct = 100 - ((t.all.goals.against - min) / (max - min)) * 100
            return (
              <div key={t.team.id} style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span><strong style={{ color: '#4361ee' }}>#{i+1}</strong> {t.team.name}</span>
                  <span><strong>{t.all.goals.against}</strong> <small style={{ color: 'var(--gray)' }}>{(t.all.goals.against / t.all.played).toFixed(2)} por partido</small></span>
                </div>
                <div style={{ background: '#f1f3f5', borderRadius: 99, height: 8 }}>
                  <div style={{ width: `${pct}%`, background: '#4361ee', borderRadius: 99, height: 8 }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}