import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import api from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

const statusColors = {
  pending: 'badge-pending',
  approved: 'badge-approved',
  rejected: 'badge-inactive',
  paid: 'badge-paid'
}

export default function WinningsPage() {
  const [winnings, setWinnings] = useState([])
  const [loading, setLoading] = useState(true)
  const [proofForm, setProofForm] = useState({ winner_id: '', proof_image: '' })
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetch = async () => {
    try {
      const { data } = await api.get('/winners/my')
      setWinnings(data.winners || [])
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const submitProof = async (e) => {
    e.preventDefault()
    if (!proofForm.winner_id || !proofForm.proof_image) return setMessage({ type: 'error', text: 'Please select a winning entry and provide proof URL' })
    setSubmitting(true); setMessage({ type: '', text: '' })
    try {
      await api.post('/winners/proof', proofForm)
      setMessage({ type: 'success', text: 'Proof submitted! Admin will review your claim.' })
      setProofForm({ winner_id: '', proof_image: '' })
      fetch()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to submit proof' })
    } finally { setSubmitting(false) }
  }

  const pendingWinnings = winnings.filter(w => w.payment_status === 'pending' && !w.proof_image)

  return (
    <Layout title="My Winnings">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Entries', value: winnings.length, color: 'text-white' },
            { label: 'Pending Review', value: winnings.filter(w => w.payment_status === 'pending').length, color: 'text-yellow-400' },
            { label: 'Approved', value: winnings.filter(w => w.payment_status === 'approved').length, color: 'text-blue-400' },
            { label: 'Paid Out', value: winnings.filter(w => w.payment_status === 'paid').length, color: 'text-gold-400' }
          ].map(s => (
            <div key={s.label} className="stat-card text-center">
              <p className={`text-3xl font-display font-bold ${s.color}`}>{s.value}</p>
              <p className="text-green-400 text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Submit Proof */}
        {pendingWinnings.length > 0 && (
          <div className="card p-6">
            <h3 className="font-display text-xl font-bold text-white mb-2">Submit Proof of Participation</h3>
            <p className="text-green-400 text-sm mb-5">Upload a screenshot as proof for your winning entry to receive payment.</p>

            {message.text && (
              <div className={`mb-4 px-4 py-3 rounded-lg text-sm border ${message.type === 'success' ? 'bg-green-800/40 border-green-600/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'}`}>
                {message.text}
              </div>
            )}

            <form onSubmit={submitProof} className="space-y-4">
              <div>
                <label className="label">Select Winning Entry</label>
                <select className="input-field"
                  value={proofForm.winner_id} onChange={e => setProofForm({ ...proofForm, winner_id: e.target.value })} required>
                  <option value="">— Choose entry —</option>
                  {pendingWinnings.map(w => (
                    <option key={w.id} value={w.id}>
                      {new Date(w.draws?.draw_date).toLocaleDateString('en-GB')} — {w.match_count}/5 matches
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Proof Screenshot URL</label>
                <input type="url" className="input-field" placeholder="https://your-screenshot-url.com/image.png"
                  value={proofForm.proof_image} onChange={e => setProofForm({ ...proofForm, proof_image: e.target.value })} required />
                <p className="text-green-600 text-xs mt-1">Upload your screenshot to Imgur, Google Drive, or similar and paste the link here.</p>
              </div>
              <button type="submit" disabled={submitting} className="btn-gold">
                {submitting ? 'Submitting…' : '📤 Submit Proof'}
              </button>
            </form>
          </div>
        )}

        {/* Winnings list */}
        <div className="card p-6">
          <h3 className="font-display text-xl font-bold text-white mb-5">All Winnings</h3>
          {loading ? (
            <div className="flex justify-center py-10"><LoadingSpinner /></div>
          ) : winnings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-5xl mb-4">🏆</p>
              <p className="text-green-400">No winnings yet. Enter scores and participate in monthly draws!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {winnings.map(w => (
                <div key={w.id} className="p-4 rounded-xl bg-green-800/30 border border-green-700/30 hover:border-green-600/40 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-mono font-bold text-2xl text-gold-400">{w.match_count}/5</span>
                        <span className="text-green-300 text-sm">matches</span>
                        <span className={statusColors[w.payment_status] || 'badge-pending'}>{w.payment_status}</span>
                      </div>
                      <p className="text-green-400 text-sm">
                        Draw: <span className="text-white">{new Date(w.draws?.draw_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </p>
                      {w.draws?.numbers && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {w.draws.numbers.map(n => (
                            <span key={n} className="w-8 h-8 rounded-full bg-green-700/60 flex items-center justify-center text-xs font-mono font-bold text-green-200">{n}</span>
                          ))}
                        </div>
                      )}
                      {w.proof_image && (
                        <a href={w.proof_image} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:text-green-300 text-xs mt-2 inline-flex items-center gap-1 transition-colors">
                          🔗 View submitted proof
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
