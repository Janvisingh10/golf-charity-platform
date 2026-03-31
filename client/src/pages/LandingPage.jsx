import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-green-950 overflow-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 lg:px-16 py-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl">⛳</span>
          <span className="font-display font-bold text-white text-2xl">GolfGive</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-green-300 hover:text-white font-medium transition-colors px-4 py-2">Sign In</Link>
          <Link to="/register" className="btn-gold text-sm px-5 py-2.5">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative px-6 lg:px-16 pt-16 pb-24 text-center">
        {/* Background glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] rounded-full bg-green-600/10 blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-800/60 border border-green-700/50 text-green-300 text-sm font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
            Golf meets charity — the game with purpose
          </div>

          <h1 className="font-display text-5xl lg:text-7xl font-bold text-white leading-tight mb-6">
            Play Golf.<br />
            <span className="text-green-400">Support Charities.</span><br />
            Win Prizes.
          </h1>

          <p className="text-green-300 text-lg lg:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Subscribe, enter your golf scores, choose your charity, and compete in monthly draws. Every swing counts — for you and the causes you care about.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-gold text-lg px-8 py-4">Start Playing Free</Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-4">Sign In</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 lg:px-16 py-20 border-t border-green-800/40">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '⛳', title: 'Track Your Scores', desc: 'Enter and track your last 5 golf scores. Every score is your lottery ticket to prizes.' },
            { icon: '❤️', title: 'Support Charities', desc: 'Choose from verified charities. A portion of every subscription goes directly to your chosen cause.' },
            { icon: '🏆', title: 'Win Monthly Prizes', desc: 'Draw numbers are matched against your scores. Match 3, 4, or all 5 to win cash prizes.' }
          ].map(f => (
            <div key={f.title} className="card p-6 hover:border-green-600/50 transition-colors">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-display text-xl font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-green-300 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 lg:px-16 py-20 border-t border-green-800/40">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h2 className="font-display text-4xl font-bold text-white mb-4">Simple Pricing</h2>
          <p className="text-green-300">No hidden fees. Cancel anytime.</p>
        </div>
        <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            { name: 'Monthly', price: '£10', period: '/month', features: ['Full platform access', 'Monthly draw entry', 'Charity selection', 'Score tracking'] },
            { name: 'Yearly', price: '£99', period: '/year', badge: 'Save 17%', features: ['Everything in Monthly', '2 months free', 'Priority support', 'Yearly jackpot entry'] }
          ].map(plan => (
            <div key={plan.name} className={`card p-6 ${plan.badge ? 'border-gold-500/40 bg-gold-900/10' : ''}`}>
              {plan.badge && (
                <span className="inline-block px-3 py-1 rounded-full bg-gold-500/20 text-gold-400 text-xs font-semibold border border-gold-500/30 mb-3">
                  {plan.badge}
                </span>
              )}
              <h3 className="font-display text-2xl font-bold text-white">{plan.name}</h3>
              <div className="mt-2 mb-4">
                <span className="text-4xl font-bold text-green-400">{plan.price}</span>
                <span className="text-green-500 text-sm">{plan.period}</span>
              </div>
              <ul className="space-y-2 text-sm text-green-300">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-green-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link to="/register" className={`mt-6 block text-center ${plan.badge ? 'btn-gold' : 'btn-primary'}`}>
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-green-800/40 px-6 lg:px-16 py-8 text-center text-green-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span>⛳</span>
          <span className="font-display font-semibold text-green-400">GolfGive</span>
        </div>
        <p>© {new Date().getFullYear()} GolfGive. Play responsibly. Support good causes.</p>
      </footer>
    </div>
  )
}
