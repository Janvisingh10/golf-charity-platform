import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function AdminDraws() {
  const [draws, setDraws] = useState([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  const [lastResult, setLastResult] = useState(null)
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetchDraws = async () => {
    try {
      const { data } = await api.get('/draw/results')
      setDraws(data.draws || [])
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchDraws() }, [])

  const runDraw = async () => {
    if (!confirm('Run a new monthly draw? This will generate 5 random numbers and match them against all active subscribers\' scores.')) return
    setRunning(true); setMessage({ type: '', text: '' }); setLastResult(null)
    try {
      const { data } = await api.post('/draw/run')
      setLastResult(data)
      setMessage({ type: 'success', text: `Draw completed! ${data.winners?.length || 0} winner(s) found.` })
      fetchDraws()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Draw failed' })
    } finally { setRunning(false) }
  }

  return (
    <AdminLayout title="Draw Management">
      <div className="space-y-6">
        {/* Run Draw */}
        <div className="card p-6 border-gold-500/20 bg-gold-900/5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-bold text-white">Monthly Draw</h3>
              <p className="text-green-300 text-sm mt-1">Generate 5 random numbers and match against subscriber scores. Winners with 3+ matches are recorded.</p>
            </div>
            <button onClick={runDraw} disabled={running} className="btn-gold whitespace-nowrap">
              {running ? '⏳ Running Draw…' : '🎲 Run Draw Now'}
            </button>
          </div>
        </div>

        {message.text && (
          <div className={`px-4 py-3 rounded-lg text-sm border ${message.type === 'success' ? 'bg-green-800/40 border-green-600/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'}`}>
            {message.text}
          </div>
        )}

        {/* Last result */}
        {lastResult && (
          <div className="card p-6 border-green-600/40 animate-slide-up">
            <h4 className="font-display text-lg font-bold text-white mb-4">🎉 Latest Draw Results</h4>
            <div className="mb-4">
              <p className="text-green-400 text-sm mb-2">Winning Numbers:</p>
              <div className="flex gap-3 flex-wrap">
                {lastResult.numbers?.map(n => (
                  <span key={n} className="w-12 h-12 rounded-full bg-gold-500/20 border-2 border-gold-500/40 flex items-center justify-center font-mono font-bold text-gold-400 text-lg">{n}</span>
                ))}
              </div>
            </div>
            {lastResult.winners?.length > 0 ? (
              <div>
                <p className="text-green-400 text-sm mb-3">Winners ({lastResult.winners.length}):</p>
                <div className="space-y-2">
                  {lastResult.winners.map(w => (
                    <div key={w.id} className="flex items-center justify-between p-3 rounded-lg bg-green-800/40">
                      <div>
                        <span className="text-white font-medium">{w.users?.name}</span>
                        <span className="text-green-400 text-sm ml-2">{w.users?.email}</span>
                      </div>
                      <span className="badge-paid font-mono">{w.match_count}/5 matches</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-green-500 text-sm">No winners this draw.</p>
            )}
          </div>
        )}

        {/* History */}
        <div className="card">
          <div className="p-5 border-b border-green-800/40">
            <h3 className="font-display text-lg font-bold text-white">Draw History</h3>
          </div>
          {loading ? (
            <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
          ) : draws.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">🎲</p>
              <p className="text-green-400">No draws yet. Run the first draw!</p>
            </div>
          ) : (
            <div className="divide-y divide-green-800/40">
              {draws.map(draw => (
                <div key={draw.id} className="p-5 hover:bg-green-800/10 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-green-400 text-sm">{new Date(draw.draw_date).toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {(draw.numbers || []).map(n => (
                          <span key={n} className="w-8 h-8 rounded-full bg-green-700/60 flex items-center justify-center text-xs font-mono font-bold text-green-200">{n}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 text-sm">{draw.winners?.length || 0} winners</p>
                      {draw.winners?.length > 0 && (
                        <div className="mt-1 space-y-0.5">
                          {draw.winners.map(w => (
                            <p key={w.id} className="text-xs text-gold-400">{w.users?.name} – {w.match_count}/5</p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
