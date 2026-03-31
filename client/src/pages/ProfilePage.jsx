import { useState } from 'react'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setMessage({ type: '', text: '' })
    try {
      await api.put('/auth/profile', form)
      await refreshUser()
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' })
    } finally { setLoading(false) }
  }

  return (
    <Layout title="Profile">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Avatar */}
        <div className="card p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-4xl mb-4">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <h3 className="font-display text-2xl font-bold text-white">{user?.name}</h3>
          <p className="text-green-400 mt-1">{user?.email}</p>
          <span className={`mt-3 ${user?.role === 'admin' ? 'badge-paid' : 'badge-active'}`}>
            {user?.role === 'admin' ? '⭐ Administrator' : '🟢 Member'}
          </span>
          <p className="text-green-500 text-xs mt-2">
            Member since {new Date(user?.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        {/* Edit form */}
        <div className="card p-6">
          <h3 className="font-display text-xl font-bold text-white mb-5">Edit Profile</h3>

          {message.text && (
            <div className={`mb-4 px-4 py-3 rounded-lg text-sm border ${message.type === 'success' ? 'bg-green-800/40 border-green-600/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'}`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input type="text" className="input-field"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" className="input-field"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Account info */}
        <div className="card p-6">
          <h3 className="font-display text-lg font-bold text-white mb-4">Account Details</h3>
          <div className="space-y-3 text-sm">
            {[
              { label: 'User ID', value: user?.id?.slice(0, 8) + '…' },
              { label: 'Role', value: user?.role },
              { label: 'Selected Charity', value: user?.selected_charity_id ? 'Chosen ✓' : 'None selected' },
              { label: 'Contribution %', value: `${user?.contribution_percentage || 10}%` }
            ].map(item => (
              <div key={item.label} className="flex justify-between py-2 border-b border-green-800/40 last:border-0">
                <span className="text-green-400">{item.label}</span>
                <span className="text-white font-medium capitalize">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
