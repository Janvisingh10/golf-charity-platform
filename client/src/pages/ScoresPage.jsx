import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import api from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function ScoresPage() {
  const [scores, setScores] = useState([])
  const [form, setForm] = useState({ score: '', date: new Date().toISOString().split('T')[0] })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchScores = async () => {
    try {
      const { data } = await api.get('/scores')
      setScores(data.scores || [])
    } catch { setError('Failed to load scores') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchScores() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setSuccess('')
    const s = parseInt(form.score)
    if (isNaN(s) || s < 1 || s > 45) return setError('Score must be between 1 and 45')
    setSubmitting(true)
    try {
      await api.post('/scores', form)
      setSuccess('Score added successfully!')
      setForm({ score: '', date: new Date().toISOString().split('T')[0] })
      fetchScores()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add score')
    } finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this score?')) return
    try {
      await api.delete(`/scores/${id}`)
      setScores(scores.filter(s => s.id !== id))
      setSuccess('Score deleted')
    } catch { setError('Failed to delete score') }
  }

  return (
    <Layout title="My Scores">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Info banner */}
        <div className="card p-4 border-green-700/40 bg-green-800/20 text-sm text-green-300 flex items-start gap-3">
          <span className="text-xl mt-0.5">ℹ️</span>
          <p>Enter golf scores between <strong className="text-white">1–45</strong>. Only your last <strong className="text-white">5 scores</strong> are kept — the oldest is replaced automatically. Your scores are matched in monthly draws.</p>
        </div>

        {/* Add form */}
        <div className="card p-6">
          <h3 className="font-display text-xl font-bold text-white mb-5">Add New Score</h3>
          {error && <div className="mb-4 px-4 py-3 rounded-lg bg-red-900/40 border border-red-700/50 text-red-300 text-sm">{error}</div>}
          {success && <div className="mb-4 px-4 py-3 rounded-lg bg-green-800/40 border border-green-600/50 text-green-300 text-sm">{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Golf Score (1–45)</label>
                <input type="number" min="1" max="45" className="input-field font-mono text-xl text-center"
                  placeholder="18" value={form.score}
                  onChange={e => setForm({ ...form, score: e.target.value })} required />
              </div>
              <div>
                <label className="label">Date Played</label>
                <input type="date" className="input-field"
                  value={form.date} max={new Date().toISOString().split('T')[0]}
                  onChange={e => setForm({ ...form, date: e.target.value })} required />
              </div>
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Adding…' : '+ Add Score'}
            </button>
          </form>
        </div>

        {/* Scores list */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-xl font-bold text-white">Your Scores</h3>
            <span className="text-green-400 text-sm">{scores.length}/5 slots used</span>
          </div>

          {loading ? (
            <div className="flex justify-center py-10"><LoadingSpinner /></div>
          ) : scores.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-5xl mb-4">⛳</p>
              <p className="text-green-400">No scores yet. Add your first score above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {scores.map((s, i) => (
                <div key={s.id} className="flex items-center justify-between p-4 rounded-xl bg-green-800/30 border border-green-700/30 hover:border-green-600/40 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-green-700/60 flex items-center justify-center text-green-300 text-xs font-bold">
                      #{i + 1}
                    </div>
                    <div>
                      <p className="text-green-300 text-sm">{new Date(s.date).toLocaleDateString('en-GB', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</p>
                      <p className="text-xs text-green-500">Golf Score</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-3xl text-white">{s.score}</span>
                    <button onClick={() => handleDelete(s.id)} className="text-red-400 hover:text-red-300 text-lg transition-colors p-1" title="Delete score">🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Progress bar */}
          {scores.length > 0 && (
            <div className="mt-5">
              <div className="flex justify-between text-xs text-green-500 mb-1.5">
                <span>Score slots</span>
                <span>{scores.length}/5</span>
              </div>
              <div className="w-full bg-green-900 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${(scores.length / 5) * 100}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
