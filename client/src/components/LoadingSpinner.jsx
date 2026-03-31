export default function LoadingSpinner({ fullscreen = false, size = 'md' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }

  const spinner = (
    <div className={`${sizes[size]} border-2 border-green-700 border-t-green-400 rounded-full animate-spin`} />
  )

  if (fullscreen) {
    return (
      <div className="min-h-screen bg-green-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-green-700 border-t-green-400 rounded-full animate-spin" />
          <p className="text-green-400 font-body text-sm">Loading…</p>
        </div>
      </div>
    )
  }
  return spinner
}
