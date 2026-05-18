import { useParams, useLocation } from 'wouter'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MapPin, Building, Link2, Users, BookOpen, ArrowLeft } from 'lucide-react'
import { fetchUser, fetchRepos, fetchOrgs } from '../lib/github'
import RepoCard from '../components/repo-card'
import LanguageBar from '../components/language-bar'
import StatBadge from '../components/stat-badge'

function saveRecent(username: string) {
  try {
    const recent: string[] = JSON.parse(
      localStorage.getItem('github-finder-recent') || '[]'
    )
    const updated = [username, ...recent.filter(u => u !== username)].slice(0, 5)
    localStorage.setItem('github-finder-recent', JSON.stringify(updated))
  } catch {}
}

export default function Profile() {
  const { username } = useParams<{ username: string }>()
  const [, navigate] = useLocation()

  const userQuery = useQuery({
    queryKey: ['user', username],
    queryFn: () => fetchUser(username!),
    enabled: !!username,
  })

  const reposQuery = useQuery({
    queryKey: ['repos', username],
    queryFn: () => fetchRepos(username!),
    enabled: !!username,
  })

  const orgsQuery = useQuery({
    queryKey: ['orgs', username],
    queryFn: () => fetchOrgs(username!),
    enabled: !!username,
  })

  if (userQuery.isSuccess) saveRecent(username!)

  if (userQuery.isError) {
    const msg = (userQuery.error as Error).message
    return (
      <div className="min-h-screen bg-[#0d1117] text-white flex flex-col items-center justify-center gap-4">
        <span className="text-6xl">404</span>
        <p className="text-gray-400">{msg}</p>
        <button
          onClick={() => navigate('/')}
          className="text-green-400 hover:text-green-300 flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Back to search
        </button>
      </div>
    )
  }

  const user = userQuery.data
  const repos = reposQuery.data || []
  const orgs = orgsQuery.data || []

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#0d1117] text-white px-4 py-8"
    >
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors mb-6 text-sm"
        >
          <ArrowLeft size={16} /> Back to search
        </button>

        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-64 flex flex-col gap-4">

            {userQuery.isLoading
              ? <div className="w-48 h-48 bg-gray-800 rounded-full animate-pulse" />
              : <img src={user?.avatar_url} alt={user?.login} className="w-48 h-48 rounded-full border-2 border-gray-700" />
            }

            {userQuery.isLoading
              ? (
                <div className="flex flex-col gap-2">
                  <div className="h-6 bg-gray-800 rounded animate-pulse w-3/4" />
                  <div className="h-4 bg-gray-800 rounded animate-pulse w-1/2" />
                </div>
              )
              : (
                <div className="flex flex-col gap-1">
                  <h1 className="text-xl font-bold">{user?.name || user?.login}</h1>
                  <span className="text-gray-400 font-mono text-sm">@{user?.login}</span>
                  {user?.bio && <p className="text-gray-300 text-sm mt-2">{user.bio}</p>}
                </div>
              )
            }

            <div className="flex gap-4 flex-wrap">
              <StatBadge label="Followers" value={user?.followers || 0} icon={<Users size={12} />} />
              <StatBadge label="Following" value={user?.following || 0} icon={<Users size={12} />} />
              <StatBadge label="Repos" value={user?.public_repos || 0} icon={<BookOpen size={12} />} />
            </div>

            <div className="flex flex-col gap-2 text-sm text-gray-400">
              {user?.location && (
                <div className="flex items-center gap-2">
                  <MapPin size={14} />
                  <span>{user.location}</span>
                </div>
              )}
              {user?.company && (
                <div className="flex items-center gap-2">
                  <Building size={14} />
                  <span>{user.company}</span>
                </div>
              )}
              {user?.blog && (
                <div className="flex items-center gap-2">
                  <Link2 size={14} />
                  <a href={user.blog} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline truncate">
                    {user.blog}
                  </a>
                </div>
              )}
              {user?.twitter_username && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 font-bold text-sm">X</span>
                  <a href={`https://twitter.com/${user.twitter_username}`} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline">
                    @{user.twitter_username}
                  </a>
                </div>
              )}
            </div>

            {orgs.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-xs text-gray-500 uppercase tracking-widest">Organizations</h3>
                <div className="flex flex-wrap gap-2">
                  {orgs.map(org => (
                    <img key={org.login} src={org.avatar_url} alt={org.login} title={org.login} className="w-8 h-8 rounded-full border border-gray-700" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col gap-8">
            {repos.length > 0 && <LanguageBar repos={repos} />}

            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">
                Top Repositories
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {reposQuery.isLoading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-24 bg-gray-800 rounded-lg animate-pulse" />
                    ))
                  : repos.map((repo, i) => (
                      <RepoCard key={repo.id} repo={repo} index={i} />
                    ))
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}