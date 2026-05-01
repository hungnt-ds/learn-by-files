import { useState } from 'react'
import { useGitHub } from '@/lib/GitHubContext'
import { Github, LogOut, Key, Loader2, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function GithubAuth() {
  const { user, login, logout, isLoading } = useGitHub()
  const [isExpanding, setIsExpanding] = useState(false)
  const [token, setToken] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async () => {
    if (!token) return
    setError(null)
    try {
      await login(token)
      setIsExpanding(false)
      setToken('')
    } catch (err) {
      setError('Token không hợp lệ hoặc đã hết hạn')
    }
  }

  if (user) {
    return (
      <div className="flex items-center gap-3 glass px-4 py-2 rounded-2xl border border-white/10">
        <img src={user.avatar_url} alt={user.login} className="w-8 h-8 rounded-full border border-white/20" />
        <div className="hidden sm:block">
          <p className="text-sm font-bold text-white leading-none">{user.name || user.login}</p>
          <p className="text-xs text-white/40">{user.login}</p>
        </div>
        <button 
          onClick={logout}
          className="ml-2 p-2 hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-all rounded-lg"
          title="Đăng xuất"
        >
          <LogOut size={16} />
        </button>
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsExpanding(!isExpanding)}
        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-2xl text-white transition-all"
      >
        <Github size={20} />
        <span className="hidden sm:inline">Kết nối GitHub</span>
      </button>

      <AnimatePresence>
        {isExpanding && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsExpanding(false)} 
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-3 w-80 glass border border-white/10 rounded-3xl p-6 z-50 shadow-2xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-brand/20 rounded-xl">
                  <Key size={20} className="text-brand" />
                </div>
                <h4 className="font-bold text-white text-lg">GitHub PAT</h4>
              </div>
              
              <p className="text-sm text-white/40 mb-4 leading-relaxed">
                Nhập <a href="https://github.com/settings/tokens" target="_blank" rel="noreferrer" className="text-brand hover:underline">Personal Access Token</a> với quyền <strong>repo</strong> để lưu trữ dữ liệu.
              </p>

              <div className="space-y-4">
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxx"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all"
                />
                
                {error && <p className="text-xs text-red-400">{error}</p>}

                <button
                  onClick={handleLogin}
                  disabled={isLoading || !token}
                  className="w-full py-3 bg-brand text-brand-foreground rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-50"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                  Xác nhận Token
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
