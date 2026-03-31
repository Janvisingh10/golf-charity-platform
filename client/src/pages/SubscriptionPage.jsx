import { useState, useEffect } from 'react'
import Layout from '../components/Layout'
import api from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

const plans = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: '£10',
    period: 'per month',
    features: ['Full platform access', 'Monthly draw entry', 'Charity donation', 'Score tracking', 'Winner verification']
  },
  {
    id: 'yearly',
    name: 'Yearly',
    price: '£99',
    period: 'per year',
    badge: 'Best Value – Save 17%',
    features: ['Everything in Monthly', '2 months free', 'Priority support', 'Yearly jackpot entry', 'Premium badge']
  }
]

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [acting, setActing] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetchSubscription = async () => {
    try {
      const { data } = await api.get('/subscriptions')
      setSubscription(data.subscription)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchSubscription() }, [])

  const activate = async (plan) => {
    setActing(true); setMessage({ type: '', text: '' })
    try {
      const { data } = await api.post('/subscriptions/activate', { plan })
      setSubscription(data.subscription)
      setMessage({ type: 'success', text: `${plan.charAt(0).toUpperCase() + plan.slice(1)} subscription activated! You're now entered in draws.` })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to activate subscription' })
    } finally { setActing(false) }
  }

  const cancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return
    setActing(true); setMessage({ type: '', text: '' })
    try {
      await api.post('/subscriptions/cancel')
      setSubscription(prev => ({ ...prev, status: 'cancelled' }))
      setMessage({ type: 'success', text: 'Subscription cancelled. You can reactivate anytime.' })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to cancel' })
    } finally { setActing(false) }
  }

  const isActive = subscription?.status === 'active'

  if (loading) return <Layout title="Subscription"><div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div></Layout>

  return (
    <Layout title="Subscription">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Current status */}
        <div className="card p-6">
          <h3 className="font-display text-xl font-bold text-white mb-4">Current Status</h3>
          {isActive ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge-active text-sm px-3 py-1.5">✅ Active</span>
                  <span className="text-green-300 font-medium capitalize">{subscription.plan} Plan</span>
                </div>
                <p className="text-green-400 text-sm">
                  Renews: <span className="text-white">{new Date(subscription.end_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </p>
                <p className="text-green-400 text-sm">
                  Started: <span className="text-white">{new Date(subscription.start_date).toLocaleDateString('en-GB')}</span>
                </p>
              </div>
              <button onClick={cancel} disabled={acting} className="btn-danger text-sm">
                {acting ? 'Cancelling…' : 'Cancel Subscription'}
              </button>
            </div>
          ) : (
            <div>
              <span className="badge-inactive text-sm px-3 py-1.5 mb-2">❌ No Active Subscription</span>
              <p className="text-green-400 text-sm mt-2">Choose a plan below to start participating in monthly draws.</p>
            </div>
          )}
        </div>

        {message.text && (
          <div className={`px-4 py-3 rounded-lg text-sm border ${message.type === 'success' ? 'bg-green-800/40 border-green-600/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'}`}>
            {message.text}
          </div>
        )}

        {/* Plans */}
        <div>
          <h3 className="font-display text-xl font-bold text-white mb-4">
            {isActive ? 'Switch Plan' : 'Choose a Plan'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {plans.map(plan => {
              const isCurrent = isActive && subscription?.plan === plan.id
              return (
                <div key={plan.id} className={`card p-6 flex flex-col transition-all hover:border-green-600/50 ${plan.badge ? 'border-gold-500/30 bg-gold-900/5' : ''} ${isCurrent ? 'border-green-500/60' : ''}`}>
                  {plan.badge && (
                    <span className="inline-block px-3 py-1 rounded-full bg-gold-500/20 text-gold-400 text-xs font-semibold border border-gold-500/30 mb-3 self-start">
                      {plan.badge}
                    </span>
                  )}
                  <h4 className="font-display text-2xl font-bold text-white">{plan.name}</h4>
                  <div className="mt-2 mb-5">
                    <span className="text-4xl font-bold text-green-400">{plan.price}</span>
                    <span className="text-green-500 text-sm ml-1">{plan.period}</span>
                  </div>
                  <ul className="space-y-2.5 text-sm text-green-300 flex-1 mb-6">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-2">
                        <span className="text-green-400 text-base">✓</span>{f}
                      </li>
                    ))}
                  </ul>
                  {isCurrent ? (
                    <div className="text-center py-2 text-green-400 text-sm border border-green-700/40 rounded-lg">✓ Current Plan</div>
                  ) : (
                    <button
                      onClick={() => activate(plan.id)}
                      disabled={acting}
                      className={plan.badge ? 'btn-gold' : 'btn-primary'}
                    >
                      {acting ? 'Processing…' : isActive ? `Switch to ${plan.name}` : `Subscribe – ${plan.price}`}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Payment note */}
        <div className="card p-4 text-center text-green-500 text-sm">
          🔒 Payment is simulated for demonstration. No real charges are made.
        </div>
      </div>
    </Layout>
  )
}
