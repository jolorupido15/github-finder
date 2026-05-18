import { useState } from 'react'
import { useLocation } from 'wouter'
import { motion } from 'framer-motion'
import { Search, Clock, TrendingUp } from 'lucide-react'
import SearchBar from '../components/search-bar.tsx'

const POPULAR_USERS = ['torvalds', 'gaearon', 'tj', 'yyx990803']

function getRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem('github-finder-recent') || '[]')
  } catch {
    return []
  }
}

export default function Home() {
  const [, navigate] = useLocation()
  const [query, setQuery] = useState('')
  const recent = getRecent()

  function handleSearch(username: string) {
    if (!username.trim()) return
    navigate(`/user/${username.trim()}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#0d1117] text-white flex flex-col items-center justify-center px-4"
    >
      <div className="w-full max-w-xl flex flex-col items-center gap-6">

        {/* Icon + Title */}
        <div className="flex flex-col items-center gap-2">
          <svg height="64" viewBox="0 0 16 16" width="64" fill="#22c55e">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
          </svg>
          <h1 className="text-4xl font-bold tracking-tight">GitHub Finder</h1>
          <p className="text-gray-400 text-sm">Search any GitHub profile instantly</p>
        </div>

        {/* Search Bar */}
        <SearchBar
          value={query}
          onChange={setQuery}
          onSearch={handleSearch}
        />

        {/* Popular */}
        <div className="w-full">
          <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-widest mb-2">
            <TrendingUp size={12} />
            <span>Popular</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {POPULAR_USERS.map(user => (
              <button
                key={user}
                onClick={() => handleSearch(user)}
                className="px-3 py-1 rounded-full border border-gray-700 text-sm font-mono text-gray-300 hover:border-green-500 hover:text-green-400 transition-colors"
              >
                {user}
              </button>
            ))}
          </div>
        </div>

        {/* Recent */}
        {recent.length > 0 && (
          <div className="w-full">
            <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-widest mb-2">
              <Clock size={12} />
              <span>Recent</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recent.map(user => (
                <button
                  key={user}
                  onClick={() => handleSearch(user)}
                  className="px-3 py-1 rounded-full border border-gray-700 text-sm font-mono text-gray-300 hover:border-green-500 hover:text-green-400 transition-colors"
                >
                  {user}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}