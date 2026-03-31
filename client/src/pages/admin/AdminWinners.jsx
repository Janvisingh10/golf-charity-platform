import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'

const statusColors = {
  pending: 'badge-pending',
  approved: 'badge-approved',
  rejected: 'badge-inactive',
  paid: 'badge-paid'
}

export default function AdminWinners() {
  const [winners, setWinners] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)
  const [filter, setFilter] = useState('all')
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetch = async () => {
    try {
      const { data } = await api.get('/winners')
      setWinners(data.winners || [])
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const updateStatus = async (winnerId, action) => {
    setUpdating(winnerId); setMessage({ type: '', text: '' })
    try {
      await api.post('/winners/verify', { winner_id: winnerId, action })
      setMessage({ type: 'success', text: `Status updated to "${action}"` })
      fetch()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' })
    } finally { setUpdating(null) }
  }

  const filtered = filter === 'all' ? winners : winners.filter(w => w.payment_status === filter)

  return (
    <AdminLayout title="Winner Management">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-bold text-white">All Winners</h3>
            <p className="text-green-400 text-sm">{winners.length} total winner records</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {['all', 'pending', 'approved', 'rejected', 'paid'].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${filter === s ? 'bg-green-600 text-white' : 'bg-green-800/40 text-green-400 hover:bg-green-700/40'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {message.text && (
          <div className={`px-4 py-3 rounded-lg text-sm border ${message.type === 'success' ? 'bg-green-800/40 border-green-600/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'}`}>
            {message.text}
          </div>
        )}

        <div className="card">
          {loading ? (
            <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">🏆</p>
              <p className="text-green-400">No winners found for this filter.</p>
            </div>
          ) : (
            <div className="divide-y divide-green-800/40">
              {filtered.map(w => (
                <div key={w.id} className="p-5 hover:bg-green-800/10 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="font-display font-bold text-white text-lg">{w.users?.name}</span>
                        <span className="text-green-400 text-sm">{w.users?.email}</span>
                        <span className={statusColors[w.payment_status] || 'badge-pending'}>{w.payment_status}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-green-400 flex-wrap">
                        <span>Draw: <span className="text-white">{new Date(w.draws?.draw_date).toLocaleDateString('en-GB')}</span></span>
                        <span>Matches: <span className="text-gold-400 font-mono font-bold">{w.match_count}/5</span></span>
                        <span>Draw numbers:
                          <span className="ml-1 font-mono text-green-300">
                            {(w.draws?.numbers || []).join(', ')}
                          </span>
                        </span>
                      </div>
                      {w.proof_image && (
                        <a href={w.proof_image} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 text-green-400 hover:text-green-300 text-xs transition-colors">
                          🔗 View proof screenshot
                        </a>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 flex-wrap">
                      {w.payment_status === 'pending' && (
                        <>
                          <button onClick={() => updateStatus(w.id, 'approved')} disabled={updating === w.id}
                            className="btn-primary text-xs px-3 py-2">
                            {updating === w.id ? '…' : '✅ Approve'}
                          </button>
                          <button onClick={() => updateStatus(w.id, 'rejected')} disabled={updating === w.id}
                            className="btn-danger text-xs px-3 py-2">
                            {updating === w.id ? '…' : '❌ Reject'}
                          </button>
                        </>
                      )}
                      {w.payment_status === 'approved' && (
                        <button onClick={() => updateStatus(w.id, 'paid')} disabled={updating === w.id}
                          className="btn-gold text-xs px-3 py-2">
                          {updating === w.id ? '…' : '💰 Mark Paid'}
                        </button>
                      )}
                      {w.payment_status === 'rejected' && (
                        <button onClick={() => updateStatus(w.id, 'pending')} disabled={updating === w.id}
                          className="btn-secondary text-xs px-3 py-2">
                          {updating === w.id ? '…' : '↩ Reset'}
                        </button>
                      )}
                      {w.payment_status === 'paid' && (
                        <span className="text-gold-400 text-xs px-3 py-2 font-medium">Completed ✓</span>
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
