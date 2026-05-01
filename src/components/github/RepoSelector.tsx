import { useState, useEffect } from 'react'
import { useGitHub } from '@/lib/GitHubContext'
import { githubService, GitHubRepo } from '@/lib/github'
import { FolderGit2, ChevronDown, Loader2, Search, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function RepoSelector() {
  const { user, selectedRepo, setSelectedRepo } = useGitHub()
  const [repos, setRepos] = useState<GitHubRepo[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isExpanding, setIsExpanding] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (user && isExpanding) {
      loadRepos()
    }
  }, [user, isExpanding])

  const loadRepos = async () => {
    setIsLoading(true)
    try {
      const data = await githubService.getRepos()
      setRepos(data)
    } finally {
      setIsLoading(false)
    }
  }

  if (!user) return null

  const filteredRepos = repos.filter(r => 
    r.full_name.toLowerCase().includes(search.toLowerCase())
  )


  return (
    <div className="relative">
      <button
        onClick={() => setIsExpanding(!isExpanding)}
        className="flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-2xl text-white transition-all min-w-[200px] justify-between"
      >
        <div className="flex items-center gap-2">
          <FolderGit2 size={18} className="text-brand" />
          <span className="text-sm font-medium truncate max-w-[150px]">
            {selectedRepo ? selectedRepo.split('/')[1] : 'Chọn Repo'}
          </span>
        </div>
        <ChevronDown size={16} className={`transition-transform ${isExpanding ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isExpanding && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsExpanding(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute right-0 mt-3 w-80 glass border border-white/10 rounded-3xl overflow-hidden z-50 shadow-2xl flex flex-col max-h-[400px]"
            >
              <div className="p-4 border-b border-white/10">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm repo..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-brand/30"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
                {isLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 size={24} className="animate-spin text-brand" />
                  </div>
                ) : (
                  filteredRepos.map(repo => (
                    <button
                      key={repo.id}
                      onClick={() => {
                        setSelectedRepo(repo.full_name)
                        setIsExpanding(false)
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors text-left ${selectedRepo === repo.full_name ? 'bg-brand/10 text-brand' : 'text-white/60'}`}
                    >
                      <div>
                        <p className="text-sm font-bold truncate">{repo.name}</p>
                        <p className="text-[10px] opacity-40 truncate">{repo.full_name}</p>
                      </div>
                      {selectedRepo === repo.full_name && <Check size={14} />}
                    </button>
                  ))
                )}
                {!isLoading && filteredRepos.length === 0 && (
                  <p className="text-center py-10 text-xs text-white/20">Không tìm thấy repository nào</p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
