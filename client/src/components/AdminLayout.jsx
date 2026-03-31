import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const adminNav = [
  { to: '/admin',           icon: '📊', label: 'Dashboard',  exact: true },
  { to: '/admin/users',     icon: '👥', label: 'Users' },
  { to: '/admin/charities', icon: '❤️', label: 'Charities' },
  { to: '/admin/draws',     icon: '🎲', label: 'Draws' },
  { to: '/admin/winners',   icon: '🏆', label: 'Winners' },
  { to: '/admin/reports',   icon: '📈', label: 'Reports' }
]

export default function AdminLayout({ children, title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="min-h-screen bg-green-950 flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-green-900/95 border-r border-green-800/50 z-30 flex flex-col
        transition-transform duration-300 lg:translate-x-0 backdrop-blur-md
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-green-800/50">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⛳</span>
            <div>
              <h1 className="font-display font-bold text-white text-xl leading-tight">GolfGive</h1>
              <p className="text-gold-400 text-xs font-semibold">Admin Panel</p>
            </div>
          </div>
        </div>

        <div className="px-4 py-4 border-b border-green-800/50">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gold-600 flex items-center justify-center text-green-950 font-bold text-sm flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <span className="badge-paid text-xs">Administrator</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {adminNav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-green-800/50 space-y-1">
          <NavLink to="/dashboard" className="sidebar-link text-green-400">
            <span className="text-lg">👤</span>
            <span>User View</span>
          </NavLink>
          <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-900/30">
            <span className="text-lg">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 bg-green-950/90 border-b border-green-800/50 backdrop-blur-md px-4 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-green-400 hover:text-white p-1">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h2 className="font-display text-xl font-semibold text-white">{title}</h2>
          </div>
          <span className="badge-paid hidden sm:flex">
            <span className="w-1.5 h-1.5 rounded-full bg-gold-400"></span>
            Admin Access
          </span>
        </header>

        <main className="flex-1 p-4 lg:p-8 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  )
}
