import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'

const emptyForm = { name: '', description: '', image_url: '' }

export default function AdminCharities() {
  const [charities, setCharities] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetch = async () => {
    try {
      const { data } = await api.get('/charities')
      setCharities(data.charities || [])
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const startEdit = (c) => {
    setEditing(c.id)
    setForm({ name: c.name, description: c.description || '', image_url: c.image_url || '' })
    setShowForm(true)
    setMessage({ type: '', text: '' })
  }

  const resetForm = () => { setEditing(null); setForm(emptyForm); setShowForm(false) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) return setMessage({ type: 'error', text: 'Charity name is required' })
    setSubmitting(true); setMessage({ type: '', text: '' })
    try {
      if (editing) {
        await api.put(`/charities/${editing}`, form)
        setMessage({ type: 'success', text: 'Charity updated successfully' })
      } else {
        await api.post('/charities', form)
        setMessage({ type: 'success', text: 'Charity created successfully' })
      }
      resetForm(); fetch()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Operation failed' })
    } finally { setSubmitting(false) }
  }

  const deleteCharity = async (id, name) => {
    if (!confirm(`Delete charity "${name}"?`)) return
    try {
      await api.delete(`/charities/${id}`)
      setCharities(charities.filter(c => c.id !== id))
      setMessage({ type: 'success', text: 'Charity deleted' })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' })
    }
  }

  return (
    <AdminLayout title="Charity Management">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-bold text-white">Charities</h3>
            <p className="text-green-400 text-sm">{charities.length} charities registered</p>
          </div>
          <button onClick={() => { resetForm(); setShowForm(true) }} className="btn-primary text-sm">+ Add Charity</button>
        </div>

        {message.text && (
          <div className={`px-4 py-3 rounded-lg text-sm border ${message.type === 'success' ? 'bg-green-800/40 border-green-600/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'}`}>
            {message.text}
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className="card p-6 animate-slide-up">
            <h4 className="font-display text-lg font-bold text-white mb-5">{editing ? 'Edit Charity' : 'Add New Charity'}</h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Charity Name *</label>
                <input type="text" className="input-field" placeholder="e.g. Red Cross"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea rows={3} className="input-field resize-none" placeholder="What does this charity do?"
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="label">Image URL</label>
                <input type="url" className="input-field" placeholder="https://example.com/logo.png"
                  value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={submitting} className="btn-primary">{submitting ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {charities.map(c => (
              <div key={c.id} className="card p-5 flex flex-col">
                <div className="w-full h-24 rounded-lg bg-green-800/50 flex items-center justify-center mb-4 overflow-hidden">
                  {c.image_url ? <img src={c.image_url} alt={c.name} className="w-full h-full object-cover rounded-lg" /> : <span className="text-4xl">❤️</span>}
                </div>
                <h4 className="font-display font-bold text-white text-lg">{c.name}</h4>
                <p className="text-green-400 text-sm mt-1 flex-1 line-clamp-2">{c.description || 'No description'}</p>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => startEdit(c)} className="btn-secondary text-xs flex-1 py-2">✏️ Edit</button>
                  <button onClick={() => deleteCharity(c.id, c.name)} className="btn-danger text-xs flex-1 py-2">🗑️ Delete</button>
                </div>
              </div>
            ))}
            {charities.length === 0 && (
              <div className="col-span-3 text-center py-16 card">
                <p className="text-4xl mb-3">❤️</p>
                <p className="text-green-400">No charities yet. Add the first one!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
