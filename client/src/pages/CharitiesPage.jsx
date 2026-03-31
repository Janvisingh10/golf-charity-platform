import { useState, useEffect, useCallback } from 'react'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function CharitiesPage() {
  const { user, refreshUser } = useAuth()
  const [charities, setCharities] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [selecting, setSelecting] = useState(null)
  const [contribution, setContribution] = useState(user?.contribution_percentage || 10)
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetchCharities = useCallback(async () => {
    try {
      const { data } = await api.get('/charities', { params: search ? { search } : {} })
      setCharities(data.charities || [])
    } catch { } finally { setLoading(false) }
  }, [search])

  useEffect(() => {
    setLoading(true)
    const t = setTimeout(fetchCharities, 300)
    return () => clearTimeout(t)
  }, [fetchCharities])

  const handleSelect = async (charityId) => {
    setSelecting(charityId)
    setMessage({ type: '', text: '' })
    try {
      await api.put('/charities/select', { charity_id: charityId, contribution_percentage: contribution })
      await refreshUser()
      setMessage({ type: 'success', text: 'Charity selected successfully!' })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to select charity' })
    } finally { setSelecting(null) }
  }

  return (
    <Layout title="Charities">
      <div className="space-y-6">
        {/* Header */}
        <div className="card p-6">
          <h3 className="font-display text-xl font-bold text-white mb-2">Choose Your Charity</h3>
          <p className="text-green-300 text-sm">Select the charity you want to support. A percentage of your winnings will be donated to them.</p>

          {user?.selected_charity_id && (
            <div className="mt-3 flex items-center gap-2 text-sm">
              <span className="badge-active">Currently selected</span>
              <span className="text-green-400">Contributing {user.contribution_percentage || 10}%</span>
            </div>
          )}
        </div>

        {message.text && (
          <div className={`px-4 py-3 rounded-lg text-sm border ${message.type === 'success' ? 'bg-green-800/40 border-green-600/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'}`}>
            {message.text}
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500">🔍</span>
            <input type="text" className="input-field pl-10" placeholder="Search charities…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-3 card px-4 py-2">
            <label className="text-green-400 text-sm whitespace-nowrap">Contribution %</label>
            <input type="number" min="1" max="100" className="input-field w-20 text-center py-1.5 text-sm"
              value={contribution} onChange={e => setContribution(parseInt(e.target.value) || 10)} />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
        ) : charities.length === 0 ? (
          <div className="text-center py-16 card">
            <p className="text-5xl mb-4">❤️</p>
            <p className="text-green-400">No charities found{search ? ` for "${search}"` : ''}.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {charities.map(charity => {
              const isSelected = user?.selected_charity_id === charity.id
              return (
                <div key={charity.id} className={`card p-5 flex flex-col transition-all duration-200 hover:border-green-600/60 ${isSelected ? 'border-green-500/60 bg-green-800/40' : ''}`}>
                  <div className="w-full h-28 rounded-lg bg-green-800/50 flex items-center justify-center mb-4 overflow-hidden">
                    {charity.image_url
                      ? <img src={charity.image_url} alt={charity.name} className="w-full h-full object-cover rounded-lg" />
                      : <span className="text-5xl">❤️</span>}
                  </div>
                  <h4 className="font-display font-bold text-white text-lg leading-tight">{charity.name}</h4>
                  <p className="text-green-400 text-sm mt-2 flex-1 line-clamp-3">{charity.description || 'Supporting a great cause.'}</p>

                  {isSelected ? (
                    <div className="mt-4 flex items-center gap-2">
                      <span className="badge-active flex-1 justify-center py-2">✓ Currently Selected</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSelect(charity.id)}
                      disabled={selecting === charity.id}
                      className="btn-primary mt-4 text-sm py-2"
                    >
                      {selecting === charity.id ? 'Selecting…' : 'Select This Charity'}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}
