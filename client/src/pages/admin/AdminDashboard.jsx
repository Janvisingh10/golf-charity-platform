import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/reports').then(({ data }) => {
      setStats(data)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <AdminLayout title="Admin Dashboard"><div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div></AdminLayout>

  return (
    <AdminLayout title="Admin Dashboard">
      <div className="space-y-6">
        {/* Welcome */}
        <div className="card p-6 border-gold-500/20 bg-gold-900/5">
          <h2 className="font-display text-2xl font-bold text-white">Platform Overview</h2>
          <p className="text-green-400 mt-1 text-sm">Real-time summary of the GolfGive platform.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Users', value: stats?.stats?.totalUsers ?? 0, icon: '👥', color: 'text-white' },
            { label: 'Active Subscribers', value: stats?.stats?.activeSubscriptions ?? 0, icon: '✅', color: 'text-green-400' },
            { label: 'Total Draws', value: stats?.stats?.totalDraws ?? 0, icon: '🎲', color: 'text-blue-400' },
            { label: 'Total Winners', value: stats?.stats?.totalWinners ?? 0, icon: '🏆', color: 'text-gold-400' }
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="flex items-center justify-between">
                <p className="text-green-400 text-xs uppercase tracking-wider">{s.label}</p>
                <span className="text-2xl">{s.icon}</span>
              </div>
              <p className={`text-4xl font-display font-bold mt-2 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Prize Pool */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold text-white mb-4">💰 Financial Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-green-800/40">
                <span className="text-green-400 text-sm">Estimated Prize Pool</span>
                <span className="text-white font-bold font-mono">£{stats?.stats?.estimatedPrizePool?.toFixed(2) ?? '0.00'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-green-800/40">
                <span className="text-green-400 text-sm">Charity Contributions (30%)</span>
                <span className="text-gold-400 font-bold font-mono">£{stats?.stats?.charityContributions?.toFixed(2) ?? '0.00'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-green-400 text-sm">Active Subscriptions</span>
                <span className="text-green-300 font-bold">{stats?.stats?.activeSubscriptions ?? 0} users</span>
              </div>
            </div>
          </div>

          {/* Charity Breakdown */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold text-white mb-4">❤️ Charity Support</h3>
            {Object.keys(stats?.charityBreakdown || {}).length === 0 ? (
              <p className="text-green-500 text-sm text-center py-8">No charity selections yet.</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(stats.charityBreakdown).map(([name, count]) => (
                  <div key={name} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-green-300 truncate">{name}</span>
                        <span className="text-green-400 ml-2">{count} users</span>
                      </div>
                      <div className="w-full bg-green-900 rounded-full h-1.5">
                        <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${Math.min((count / (stats?.stats?.totalUsers || 1)) * 100, 100)}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Draws */}
          <div className="card p-6 lg:col-span-2">
            <h3 className="font-display text-lg font-bold text-white mb-4">🎲 Recent Draws</h3>
            {!stats?.recentDraws?.length ? (
              <p className="text-green-500 text-sm text-center py-8">No draws have been run yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr>
                    <th className="th">Date</th>
                    <th className="th">Numbers</th>
                    <th className="th">Winners</th>
                  </tr></thead>
                  <tbody>
                    {stats.recentDraws.map(draw => (
                      <tr key={draw.id} className="table-row">
                        <td className="td">{new Date(draw.draw_date).toLocaleDateString('en-GB')}</td>
                        <td className="td">
                          <div className="flex gap-1.5 flex-wrap">
                            {(draw.numbers || []).map(n => (
                              <span key={n} className="w-7 h-7 rounded-full bg-green-700/60 flex items-center justify-center text-xs font-mono font-bold text-green-200">{n}</span>
                            ))}
                          </div>
                        </td>
                        <td className="td text-gold-400 font-semibold">—</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
