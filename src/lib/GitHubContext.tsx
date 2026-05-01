import React, { createContext, useContext, useState, useEffect } from 'react'
import { githubService, GitHubUser } from './github'

interface GitHubContextType {
  user: GitHubUser | null
  selectedRepo: string | null
  isLoading: boolean
  login: (token: string) => Promise<void>
  logout: () => void
  setSelectedRepo: (repo: string) => void
}

const GitHubContext = createContext<GitHubContextType | undefined>(undefined)

export const GitHubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<GitHubUser | null>(null)
  const [selectedRepo, setSelectedRepoState] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      if (githubService.isAuthenticated()) {
        try {
          const userData = await githubService.getUser()
          setUser(userData)
          const savedRepo = localStorage.getItem('gh_repo')
          if (savedRepo) setSelectedRepoState(savedRepo)
        } catch (e) {
          githubService.logout()
        }
      }
      setIsLoading(false)
    }
    init()
  }, [])

  const login = async (token: string) => {
    setIsLoading(true)
    try {
      const userData = await githubService.setToken(token)
      setUser(userData)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    githubService.logout()
    setUser(null)
    setSelectedRepoState(null)
  }

  const setSelectedRepo = (repo: string) => {
    setSelectedRepoState(repo)
    localStorage.setItem('gh_repo', repo)
  }

  return (
    <GitHubContext.Provider value={{ user, selectedRepo, isLoading, login, logout, setSelectedRepo }}>
      {children}
    </GitHubContext.Provider>
  )
}

export const useGitHub = () => {
  const context = useContext(GitHubContext)
  if (context === undefined) {
    throw new Error('useGitHub must be used within a GitHubProvider')
  }
  return context
}
