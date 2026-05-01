import { Outlet, NavLink } from 'react-router-dom'
import { BookOpen, PencilLine, FileCode } from 'lucide-react'
import GithubAuth from '@/components/auth/GithubAuth'
import RepoSelector from '@/components/github/RepoSelector'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

export default function Layout() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center p-4 md:p-8">
      <header className="w-full max-w-6xl mb-8 relative z-50">
        <motion.nav
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="glass rounded-2xl p-2 flex items-center justify-between"
        >
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="bg-brand w-8 h-8 rounded-lg flex items-center justify-center text-brand-foreground shadow-[0_0_15px_rgba(var(--color-brand),0.5)]">
              <FileCode size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
              Postify
            </span>
          </div>

          <div className="flex items-center gap-4 p-1">
            <div className="flex items-center gap-2">
              <NavItem to="/knowledge" icon={<BookOpen size={18} />} label="Kiến thức" />
              <NavItem to="/exercise" icon={<PencilLine size={18} />} label="Làm bài tập" />
            </div>

            <div className="h-6 w-px bg-white/10 mx-2" />

            <div className="flex items-center gap-3">
              <RepoSelector />
              <GithubAuth />
            </div>
          </div>
        </motion.nav>
      </header>

      <main className="w-full max-w-6xl flex-1">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full h-full"
        >
          <Outlet />
        </motion.div>
      </main>

      <footer className="w-full max-w-6xl mt-12 py-6 border-t border-white/5 text-center text-white/40 text-sm">
        &copy; 2026 Postify. Build with React, Vite & Shadcn UI.
      </footer>
    </div>
  )
}

function NavItem({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        "flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 relative group",
        isActive ? "text-white" : "text-white/50 hover:text-white/80"
      )}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.div
              layoutId="nav-pill"
              className="absolute inset-0 bg-white/10 rounded-xl"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <span className="relative z-10">{icon}</span>
          <span className="relative z-10 font-medium">{label}</span>
        </>
      )}
    </NavLink>
  )
}
