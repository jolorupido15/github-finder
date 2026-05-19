import { useState } from 'react'
import { Link } from 'wouter'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Search, ArrowLeft } from 'lucide-react'
import { fetchUser, fetchRepos, LANGUAGE_COLORS } from '../lib/github'
import LanguageBar from '../components/language-bar'

function ProfileColumn({ username }: { username: string }) {
  const userQuery = useQuery({
    queryKey: ['user', username],
    queryFn: () => fetchUser(username),
    enabled: !!username,
  })

  const reposQuery = useQuery({
    queryKey: ['repos', username],
    queryFn: () => fetchRepos(username),
    enabled: !!username,
  })

  const user = userQuery.data
  const repos = reposQuery.data || []

  if (userQuery.isLoading) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="w-32 h-32 rounded-full bg-gray-800 animate-pulse" />
        <div className="h-6 w-40 bg-gray-800 rounded animate-pulse" />
        <div className="h-4 w-24 bg-gray-800 rounded animate-pulse" />
        <div className="grid grid-cols-2 gap-3 w-full">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (userQuery.isError) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-400">
        User not found
      </div>
    )
  }

  if (!user) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-6"
    >
      <img
        src={user.avatar_url}
        alt={user.login}
        className="w-32 h-32 rounded-full border-4 border-gray-700 shadow-xl"
      />
      <div className="text-center">
        <h2 className="text-2xl font-bold">{user.name || user.login}</h2>
        <span className="font-mono text-gray-400 text-sm">@{user.login}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full">
        {[
          { label: 'Repos', value: user.public_repos },
          { label: 'Followers', value: user.followers },
          { label: 'Following', value: user.following },
          { label: 'Gists', value: user.public_gists },
        ].map(stat => (
          <div
            key={stat.label}
            className="flex flex-col items-center gap-1 p-4 bg-[#161b22] border border-gray-800 rounded-lg"
          >
            <span className="text-xl font-bold text-white">
              {stat.value.toLocaleString()}
            </span>
            <span className="text-xs text-gray-400 uppercase tracking-widest">
              {stat.label}
            </span>
          </div>
        ))}
      </div>

      {repos.length > 0 && <LanguageBar repos={repos} />}
    </motion.div>
  )
}

export default function Compare() {
  const [input1, setInput1] = useState('')
  const [input2, setInput2] = useState('')
  const [username1, setUsername1] = useState('')
  const [username2, setUsername2] = useState('')

  function handleKey1(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') setUsername1(input1.trim())
  }

  function handleKey2(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') setUsername2(input2.trim())
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-white px-4 py-8 overflow-x-hidden">
      <div className="max-w-5xl mx-auto">

        <div className="flex items-center justify-between mb-8">
          <Link href="/">
            <a className="flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors text-sm">
              <ArrowLeft size={16} /> Back to search
            </a>
          </Link>
        </div>

        <h1 className="font-mono text-3xl font-bold mb-8 text-center">
          Compare Profiles
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Column 1 */}
          <div className="flex flex-col gap-6">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={input1}
                onChange={e => setInput1(e.target.value)}
                onKeyDown={handleKey1}
                placeholder="Enter username..."
                className="w-full bg-[#161b22] border border-gray-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>
            {username1 && <ProfileColumn username={username1} />}
          </div>

          {/* Column 2 */}
          <div className="flex flex-col gap-6">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={input2}
                onChange={e => setInput2(e.target.value)}
                onKeyDown={handleKey2}
                placeholder="Enter username..."
                className="w-full bg-[#161b22] border border-gray-700 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>
            {username2 && <ProfileColumn username={username2} />}
          </div>
        </div>
      </div>
    </div>
  )
}