import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'user' })
  const [message, setMessage] = useState({ type: '', text: '' })
  const [search, setSearch] = useState('')

  const fetch = async () => {
    try {
      const { data } = await api.get('/users')
      setUsers(data.users || [])
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const startEdit = (user) => {
    setEditing(user.id)
    setForm({ name: user.name, email: user.email, role: user.role })
    setMessage({ type: '', text: '' })
  }

  const saveEdit = async () => {
    try {
      await api.put(`/users/${editing}`, form)
      setMessage({ type: 'success', text: 'User updated successfully' })
      setEditing(null)
      fetch()
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' })
    }
  }

  const deleteUser = async (id, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return
    try {
      await api.delete(`/users/${id}`)
      setUsers(users.filter(u => u.id !== id))
      setMessage({ type: 'success', text: 'User deleted' })
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' })
    }
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <AdminLayout title="User Management">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-bold text-white">All Users</h3>
            <p className="text-green-400 text-sm">{users.length} total users registered</p>
          </div>
          <input type="text" className="input-field w-full sm:w-64" placeholder="🔍 Search users…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {message.text && (
          <div className={`px-4 py-3 rounded-lg text-sm border ${message.type === 'success' ? 'bg-green-800/40 border-green-600/50 text-green-300' : 'bg-red-900/40 border-red-700/50 text-red-300'}`}>
            {message.text}
          </div>
        )}

        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-green-800/50 bg-green-900/40">
                  <tr>
                    <th className="th">User</th>
                    <th className="th">Email</th>
                    <th className="th">Role</th>
                    <th className="th">Joined</th>
                    <th className="th">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(user => (
                    <tr key={user.id} className="table-row">
                      {editing === user.id ? (
                        <>
                          <td className="td"><input className="input-field py-1.5 text-sm" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></td>
                          <td className="td"><input className="input-field py-1.5 text-sm" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></td>
                          <td className="td">
                            <select className="input-field py-1.5 text-sm" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="td text-green-500 text-xs">{new Date(user.created_at).toLocaleDateString('en-GB')}</td>
                          <td className="td">
                            <div className="flex gap-2">
                              <button onClick={saveEdit} className="btn-primary text-xs px-3 py-1.5">Save</button>
                              <button onClick={() => setEditing(null)} className="btn-secondary text-xs px-3 py-1.5">Cancel</button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="td">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-white font-medium">{user.name}</span>
                            </div>
                          </td>
                          <td className="td text-green-300">{user.email}</td>
                          <td className="td">
                            <span className={user.role === 'admin' ? 'badge-paid' : 'badge-active'}>{user.role}</span>
                          </td>
                          <td className="td text-green-500 text-xs">{new Date(user.created_at).toLocaleDateString('en-GB')}</td>
                          <td className="td">
                            <div className="flex gap-2">
                              <button onClick={() => startEdit(user)} className="text-green-400 hover:text-green-300 text-sm transition-colors px-2 py-1">✏️ Edit</button>
                              <button onClick={() => deleteUser(user.id, user.name)} className="text-red-400 hover:text-red-300 text-sm transition-colors px-2 py-1">🗑️ Del</button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={5} className="td text-center text-green-500 py-10">No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
