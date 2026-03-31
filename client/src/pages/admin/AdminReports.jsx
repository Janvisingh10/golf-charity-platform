import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function AdminReports() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/reports').then(({ data }) => setData(data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <AdminLayout title="Reports"><div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div></AdminLayout>

  const { stats, charityBreakdown, recentDraws } = data || {}

  return (
    <AdminLayout title="Reports & Analytics">
      <div className="space-y-6">
        <div className="card p-6 border-gold-500/20">
          <h3 className="font-display text-xl font-bold text-white">Platform Analytics</h3>
          <p className="text-green-400 text-sm mt-1">Comprehensive overview of the GolfGive platform performance.</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: 'Total Registered Users', value: stats?.totalUsers ?? 0, icon: '👥', suffix: 'users', color: 'text-white' },
            { label: 'Active Subscribers', value: stats?.activeSubscriptions ?? 0, icon: '✅', suffix: 'active', color: 'text-green-400' },
            { label: 'Conversion Rate', value: stats?.totalUsers ? Math.round((stats.activeSubscriptions / stats.totalUsers) * 100) : 0, icon: '📈', suffix: '%', color: 'text-blue-400' },
            { label: 'Total Draws Run', value: stats?.totalDraws ?? 0, icon: '🎲', suffix: 'draws', color: 'text-purple-400' },
            { label: 'Total Winners', value: stats?.totalWinners ?? 0, icon: '🏆', suffix: 'winners', color: 'text-gold-400' },
            { label: 'Estimated Prize Pool', value: `£${(stats?.estimatedPrizePool ?? 0).toFixed(2)}`, icon: '💰', suffix: '', color: 'text-green-400', raw: true }
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="flex items-center justify-between mb-1">
                <p className="text-green-400 text-xs uppercase tracking-wider leading-tight">{s.label}</p>
                <span className="text-xl">{s.icon}</span>
              </div>
              <p className={`font-display font-bold mt-1 ${s.color}`} style={{ fontSize: '2rem', lineHeight: 1 }}>
                {s.raw ? s.value : s.value}
              </p>
              {s.suffix && <p className="text-green-500 text-xs mt-1">{s.suffix}</p>}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Financial Report */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold text-white mb-5">💰 Financial Breakdown</h3>
            <div className="space-y-4">
              {[
                { label: 'Monthly Subscription Revenue', value: `£${(stats?.activeSubscriptions * 10).toFixed(2)}`, note: 'estimated' },
                { label: 'Total Prize Pool', value: `£${(stats?.estimatedPrizePool ?? 0).toFixed(2)}`, note: '70% of revenue' },
                { label: 'Charity Fund (30%)', value: `£${(stats?.charityContributions ?? 0).toFixed(2)}`, note: '30% to charities', highlight: true }
              ].map(item => (
                <div key={item.label} className={`flex justify-between items-center p-3 rounded-lg ${item.highlight ? 'bg-gold-900/20 border border-gold-500/20' : 'bg-green-800/20'}`}>
                  <div>
                    <p className={`text-sm font-medium ${item.highlight ? 'text-gold-400' : 'text-green-300'}`}>{item.label}</p>
                    <p className="text-green-500 text-xs">{item.note}</p>
                  </div>
                  <span className={`font-mono font-bold text-lg ${item.highlight ? 'text-gold-400' : 'text-white'}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Charity Breakdown */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold text-white mb-5">❤️ Charity Support Distribution</h3>
            {Object.keys(charityBreakdown || {}).length === 0 ? (
              <div className="text-center py-10">
                <p className="text-3xl mb-2">❤️</p>
                <p className="text-green-500 text-sm">No charity selections yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(charityBreakdown).sort((a, b) => b[1] - a[1]).map(([name, count]) => {
                  const pct = Math.round((count / (stats?.totalUsers || 1)) * 100)
                  return (
                    <div key={name}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-green-300 truncate mr-2">{name}</span>
                        <span className="text-green-400 flex-shrink-0">{count} users ({pct}%)</span>
                      </div>
                      <div className="w-full bg-green-900 rounded-full h-2.5">
                        <div className="bg-gradient-to-r from-green-500 to-green-400 h-2.5 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Recent Draws Report */}
          <div className="card p-6 lg:col-span-2">
            <h3 className="font-display text-lg font-bold text-white mb-5">🎲 Draw Performance</h3>
            {!recentDraws?.length ? (
              <p className="text-green-500 text-sm text-center py-8">No draws have been run yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-green-800/50">
                    <tr>
                      <th className="th">Draw Date</th>
                      <th className="th">Winning Numbers</th>
                      <th className="th">Draw ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentDraws.map(draw => (
                      <tr key={draw.id} className="table-row">
                        <td className="td">{new Date(draw.draw_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                        <td className="td">
                          <div className="flex gap-1.5 flex-wrap">
                            {(draw.numbers || []).map(n => (
                              <span key={n} className="w-7 h-7 rounded-full bg-green-700/60 flex items-center justify-center text-xs font-mono font-bold text-green-200">{n}</span>
                            ))}
                          </div>
                        </td>
                        <td className="td text-green-500 font-mono text-xs">{draw.id?.slice(0, 8)}…</td>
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
