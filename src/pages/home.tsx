import { useState, useEffect, useMemo } from 'react'
import { useLocation, Link } from 'wouter'
import { Search, History } from 'lucide-react'
import { motion } from 'framer-motion'

const ALL_DEVS = [
  { login: 'sindresorhus', tag: '1000+ OSS packages' },
  { login: 'antirez', tag: 'Redis creator' },
  { login: 'developit', tag: 'Preact · Google' },
  { login: 'jeresig', tag: 'jQuery creator' },
  { login: 'dhh', tag: 'Rails creator' },
  { login: 'mitchellh', tag: 'HashiCorp · Go tools' },
  { login: 'tj', tag: 'Express · many OSS libs' },
  { login: 'gaearon', tag: 'React core team' },
  { login: 'yyx990803', tag: 'Vue.js creator' },
  { login: 'torvalds', tag: 'Linux kernel' },
  { login: 'nicolo-ribaudo', tag: 'Babel · TC39' },
  { login: 'wycats', tag: 'Ember · Cargo · Rails' },
  { login: 'jashkenas', tag: 'CoffeeScript · Backbone' },
  { login: 'addyosmani', tag: 'Chrome · web perf' },
  { login: 'paulirish', tag: 'Chrome DevTools' },
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function Home() {
  const [, setLocation] = useLocation()
  const [query, setQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState<string[]>([])

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('github-recent-searches') || '[]')
      setRecentSearches(stored)
    } catch {
      setRecentSearches([])
    }
  }, [])

  const discoverDevs = useMemo(() => shuffle(ALL_DEVS).slice(0, 6), [])

  function handleSearch(username: string) {
    const name = username.trim().toLowerCase()
    if (!name) return
    const updated = [name, ...recentSearches.filter(u => u !== name)].slice(0, 5)
    setRecentSearches(updated)
    localStorage.setItem('github-recent-searches', JSON.stringify(updated))
    setLocation(`/user/${name}`)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    handleSearch(query)
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-white flex flex-col items-center justify-center px-4 overflow-x-hidden relative">

      <div className="absolute top-4 right-4">
        <Link href="/compare" className="font-mono text-xs text-gray-500 hover:text-green-400 transition-colors">
          Compare Profiles
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg flex flex-col items-center gap-10"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
            <svg height="32" viewBox="0 0 16 16" width="32" fill="currentColor" className="text-green-500">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
          </div>
          <h1 className="font-mono text-3xl font-bold">GitHub Finder</h1>
          <p className="text-gray-400 text-sm text-center">
            Search any GitHub profile, view stats, top repos, and more.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative w-full">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 z-10" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search username..."
            className="w-full bg-[#161b22] border border-gray-700 rounded-lg pl-10 pr-24 py-4 text-lg font-mono text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-xs font-bold rounded-lg tracking-widest transition-colors"
          >
            SEARCH
          </button>
        </form>

        {recentSearches.length > 0 && (
          <div className="w-full flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider">
              <History size={12} />
              <span>Recent</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map(user => (
                <button
                  key={user}
                  onClick={() => handleSearch(user)}
                  className="px-3 py-1 rounded-full bg-gray-800 font-mono text-sm text-gray-300 hover:border-green-500 hover:text-green-400 border border-gray-700 transition-colors"
                >
                  {user}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="w-full flex flex-col gap-3">
          <div className="text-xs text-gray-500 uppercase tracking-wider">
            Popular Now
          </div>
          <div className="grid grid-cols-3 gap-3">
            {discoverDevs.map((dev, i) => (
              <motion.button
                key={dev.login}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                onClick={() => handleSearch(dev.login)}
                className="flex flex-col items-center gap-2 p-3 bg-[#161b22] border border-gray-800 rounded-lg hover:border-green-500 hover:bg-gray-800/20 transition-all"
              >
                <img
                  src={`https://github.com/${dev.login}.png?size=80`}
                  alt={dev.login}
                  className="w-12 h-12 rounded-full border border-gray-700"
                />
                <div className="flex flex-col items-center gap-0.5 w-full">
                  <span className="font-mono text-sm font-medium text-white truncate w-full text-center">
                    {dev.login}
                  </span>
                  <span className="text-[10px] text-gray-500 leading-tight text-center">
                    {dev.tag}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

      </motion.div>
    </div>
  )
}