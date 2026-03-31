import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState({ subscription: null, scores: [], charity: null, winnings: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [subRes, scoresRes, winRes] = await Promise.all([
          api.get('/subscriptions'),
          api.get('/scores'),
          api.get('/winners/my')
        ])
        let charity = null
        if (user?.selected_charity_id) {
          try {
            const cRes = await api.get(`/charities/${user.selected_charity_id}`)
            charity = cRes.data.charity
          } catch {}
        }
        setData({
          subscription: subRes.data.subscription,
          scores: scoresRes.data.scores || [],
          charity,
          winnings: winRes.data.winners || []
        })
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [user])

  const isActive = data.subscription?.status === 'active'
  const totalWon = data.winnings.filter(w => w.payment_status === 'paid').length

  if (loading) return <Layout title="Dashboard"><div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div></Layout>

  return (
    <Layout title="Dashboard">
      <div className="space-y-6">
        {/* Welcome */}
        <div className="card p-6 border-green-700/40 bg-green-900/40">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
              <p className="text-green-400 text-sm mt-1">
                {isActive ? '✅ Your subscription is active — you\'re entered in the next draw.' : '⚠️ Activate a subscription to enter the monthly draw.'}
              </p>
            </div>
          </div>
        </div>

        {/* Subscription banner if inactive */}
        {!isActive && (
          <div className="card p-5 border-gold-500/30 bg-gold-900/10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-gold-400 text-lg">🎯 No Active Subscription</h3>
                <p className="text-green-300 text-sm mt-1">Subscribe to enter the monthly draw and support your chosen charity.</p>
              </div>
              <Link to="/subscription" className="btn-gold whitespace-nowrap">Subscribe Now</Link>
            </div>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="stat-card">
            <p className="text-green-400 text-xs uppercase tracking-wider">Subscription</p>
            <div className="mt-1">
              {isActive
                ? <span className="badge-active">Active – {data.subscription.plan}</span>
                : <span className="badge-inactive">Inactive</span>
              }
            </div>
          </div>
          <div className="stat-card">
            <p className="text-green-400 text-xs uppercase tracking-wider">Scores Entered</p>
            <p className="text-3xl font-display font-bold text-white mt-1">{data.scores.length}</p>
            <p className="text-green-500 text-xs">of 5 max</p>
          </div>
          <div className="stat-card">
            <p className="text-green-400 text-xs uppercase tracking-wider">Draw Entries</p>
            <p className="text-3xl font-display font-bold text-white mt-1">{data.winnings.length}</p>
            <p className="text-green-500 text-xs">total</p>
          </div>
          <div className="stat-card">
            <p className="text-green-400 text-xs uppercase tracking-wider">Prizes Won</p>
            <p className="text-3xl font-display font-bold text-gold-400 mt-1">{totalWon}</p>
            <p className="text-green-500 text-xs">paid out</p>
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scores */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-white">Recent Scores</h3>
              <Link to="/scores" className="text-green-400 hover:text-green-300 text-sm transition-colors">Manage →</Link>
            </div>
            {data.scores.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-4xl mb-3">⛳</p>
                <p className="text-green-400 text-sm">No scores yet. Add your first golf score!</p>
                <Link to="/scores" className="btn-primary text-sm px-4 py-2 mt-3 inline-block">Add Score</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {data.scores.map((s, i) => (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-green-800/30">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-green-700 flex items-center justify-center text-xs font-bold text-green-200">{i + 1}</span>
                      <span className="text-green-300 text-sm">{new Date(s.date).toLocaleDateString('en-GB')}</span>
                    </div>
                    <span className="font-mono font-bold text-white text-lg">{s.score}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Charity */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-white">My Charity</h3>
              <Link to="/charities" className="text-green-400 hover:text-green-300 text-sm transition-colors">Change →</Link>
            </div>
            {data.charity ? (
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-green-800 flex items-center justify-center text-3xl flex-shrink-0 overflow-hidden">
                  {data.charity.image_url
                    ? <img src={data.charity.image_url} alt={data.charity.name} className="w-full h-full object-cover" />
                    : '❤️'}
                </div>
                <div>
                  <h4 className="text-white font-semibold">{data.charity.name}</h4>
                  <p className="text-green-400 text-sm mt-1 line-clamp-2">{data.charity.description}</p>
                  <p className="text-gold-400 text-xs mt-2 font-medium">
                    Contributing {user?.contribution_percentage || 10}% of winnings
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-4xl mb-3">❤️</p>
                <p className="text-green-400 text-sm">No charity selected yet. Choose one to support.</p>
                <Link to="/charities" className="btn-primary text-sm px-4 py-2 mt-3 inline-block">Choose Charity</Link>
              </div>
            )}
          </div>

          {/* Winnings */}
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-white">Recent Winnings</h3>
              <Link to="/winnings" className="text-green-400 hover:text-green-300 text-sm transition-colors">View all →</Link>
            </div>
            {data.winnings.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-4xl mb-3">🏆</p>
                <p className="text-green-400 text-sm">No winnings yet. Enter scores and participate in the monthly draw!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead><tr>
                    <th className="th">Draw Date</th>
                    <th className="th">Matches</th>
                    <th className="th">Status</th>
                  </tr></thead>
                  <tbody>
                    {data.winnings.slice(0, 5).map(w => (
                      <tr key={w.id} className="table-row">
                        <td className="td">{new Date(w.draws?.draw_date).toLocaleDateString('en-GB')}</td>
                        <td className="td"><span className="font-mono font-bold text-gold-400">{w.match_count}/5</span></td>
                        <td className="td">
                          <span className={`badge-${w.payment_status}`}>{w.payment_status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
