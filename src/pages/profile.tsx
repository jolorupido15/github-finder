import { useState, useMemo } from 'react'
import { useParams, useLocation, Link } from 'wouter'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MapPin, Building, Link2, Users, BookOpen, ArrowLeft, Share2, Search } from 'lucide-react'
import { fetchUser, fetchRepos, fetchOrgs, fetchFollowers, fetchFollowing, fetchStarred } from '../lib/github'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { toast } from 'sonner'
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
  const [search, setSearch] = useState('')
  const [langFilter, setLangFilter] = useState('all')
  const [sortBy, setSortBy] = useState('stars')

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

  const followersQuery = useQuery({
    queryKey: ['followers', username],
    queryFn: () => fetchFollowers(username!),
    enabled: !!username,
  })

  const followingQuery = useQuery({
    queryKey: ['following', username],
    queryFn: () => fetchFollowing(username!),
    enabled: !!username,
  })

  const starredQuery = useQuery({
    queryKey: ['starred', username],
    queryFn: () => fetchStarred(username!),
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
  const followers = followersQuery.data || []
  const following = followingQuery.data || []
  const starred = starredQuery.data || []

  const languages = useMemo(() => {
    const langs = new Set(repos.map(r => r.language).filter(Boolean) as string[])
    return Array.from(langs)
  }, [repos])

  const filteredRepos = useMemo(() => {
    let result = [...repos]
    if (search) result = result.filter(r => r.name.toLowerCase().includes(search.toLowerCase()))
    if (langFilter !== 'all') result = result.filter(r => r.language === langFilter)
    if (sortBy === 'stars') result.sort((a, b) => b.stargazers_count - a.stargazers_count)
    else if (sortBy === 'forks') result.sort((a, b) => b.forks_count - a.forks_count)
    else if (sortBy === 'updated') result.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name))
    return result
  }, [repos, search, langFilter, sortBy])

  function handleShare() {
    navigator.clipboard.writeText(window.location.href)
    toast('Link copied to clipboard!')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#0d1117] text-white px-4 py-8 overflow-x-hidden"
    >
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors text-sm"
          >
            <ArrowLeft size={16} /> Back to search
          </button>
          <Link href="/compare">
            <a className="font-mono text-xs text-gray-500 hover:text-green-400 transition-colors">
              Compare Profiles
            </a>
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-8">

          {/* Sidebar */}
          <div className="w-full md:w-64 flex flex-col gap-4 shrink-0">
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
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold">{user?.name || user?.login}</h1>
                    <button onClick={handleShare} className="text-gray-400 hover:text-green-400 transition-colors">
                      <Share2 size={16} />
                    </button>
                  </div>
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

          {/* Main Content */}
          <div className="flex-1 flex flex-col gap-6 min-w-0">
            {repos.length > 0 && <LanguageBar repos={repos} />}

            <Tabs defaultValue="repos">
              <TabsList className="bg-transparent border-b border-gray-800 rounded-none w-full justify-start gap-4 px-0 h-auto pb-0">
                <TabsTrigger value="repos" className="rounded-none bg-transparent data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-500 data-[state=active]:text-white text-gray-400 pb-2">
                  Repositories ({user?.public_repos || 0})
                </TabsTrigger>
                <TabsTrigger value="starred" className="rounded-none bg-transparent data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-500 data-[state=active]:text-white text-gray-400 pb-2">
                  Starred
                </TabsTrigger>
                <TabsTrigger value="followers" className="rounded-none bg-transparent data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-500 data-[state=active]:text-white text-gray-400 pb-2">
                  Followers ({user?.followers || 0})
                </TabsTrigger>
                <TabsTrigger value="following" className="rounded-none bg-transparent data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-500 data-[state=active]:text-white text-gray-400 pb-2">
                  Following ({user?.following || 0})
                </TabsTrigger>
              </TabsList>

              {/* Repos Tab */}
              <TabsContent value="repos" className="mt-4">
                <div className="flex flex-wrap gap-2 mb-4">
                  <div className="relative flex-1 min-w-40">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Search repos..."
                      className="w-full bg-[#161b22] border border-gray-700 rounded-lg pl-8 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                    />
                  </div>
                  <Select value={langFilter} onValueChange={setLangFilter}>
                    <SelectTrigger className="w-36 bg-[#161b22] border-gray-700 text-sm">
                      <SelectValue placeholder="All Languages" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-gray-700">
                      <SelectItem value="all">All Languages</SelectItem>
                      {languages.map(lang => (
                        <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-40 bg-[#161b22] border-gray-700 text-sm">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#161b22] border-gray-700">
                      <SelectItem value="stars">Stars</SelectItem>
                      <SelectItem value="forks">Forks</SelectItem>
                      <SelectItem value="updated">Recently Updated</SelectItem>
                      <SelectItem value="name">Name A→Z</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(search || langFilter !== 'all') && (
                  <p className="text-xs text-gray-500 mb-3">{filteredRepos.length} results</p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {reposQuery.isLoading
                    ? Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-24 bg-gray-800 rounded-lg animate-pulse" />
                      ))
                    : filteredRepos.map((repo, i) => (
                        <RepoCard key={repo.id} repo={repo} index={i} />
                      ))
                  }
                </div>
              </TabsContent>

              {/* Starred Tab */}
              <TabsContent value="starred" className="mt-4">
                {starredQuery.isLoading
                  ? <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-24 bg-gray-800 rounded-lg animate-pulse" />
                      ))}
                    </div>
                  : starred.length === 0
                  ? <div className="border border-dashed border-gray-700 rounded-lg p-8 text-center text-gray-500">No starred repositories.</div>
                  : <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {starred.map((repo, i) => (
                        <motion.a
                          key={repo.id}
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 + i * 0.05 }}
                          className="flex flex-col gap-2 p-4 bg-[#161b22] border border-gray-800 rounded-lg hover:border-green-500 transition-colors"
                        >
                          <span className="text-green-400 font-semibold text-sm truncate">
                            <span className="opacity-70">{repo.owner.login}/</span>{repo.name}
                          </span>
                          {repo.description && (
                            <p className="text-gray-400 text-xs line-clamp-2">{repo.description}</p>
                          )}
                          <div className="flex items-center gap-3 mt-auto pt-2 text-xs text-gray-400">
                            {repo.language && <span>{repo.language}</span>}
                            <span>★ {repo.stargazers_count.toLocaleString()}</span>
                            <span>⑂ {repo.forks_count.toLocaleString()}</span>
                          </div>
                        </motion.a>
                      ))}
                    </div>
                }
              </TabsContent>

              {/* Followers Tab */}
              <TabsContent value="followers" className="mt-4">
                {followersQuery.isLoading
                  ? <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-28 bg-gray-800 rounded-lg animate-pulse" />
                      ))}
                    </div>
                  : followers.length === 0
                  ? <div className="text-center text-gray-500 py-8">No followers yet.</div>
                  : <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {followers.map((f, i) => (
                        <motion.div
                          key={f.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.05 * i }}
                        >
                          <Link href={`/user/${f.login}`}>
                            <a className="flex flex-col items-center gap-2 p-4 bg-[#161b22] border border-gray-800 rounded-lg hover:border-green-500 transition-all group">
                              <img src={f.avatar_url} alt={f.login} className="w-16 h-16 rounded-full group-hover:scale-105 transition-transform" />
                              <span className="text-xs text-gray-300 font-mono truncate w-full text-center">{f.login}</span>
                            </a>
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                }
              </TabsContent>

              {/* Following Tab */}
              <TabsContent value="following" className="mt-4">
                {followingQuery.isLoading
                  ? <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-28 bg-gray-800 rounded-lg animate-pulse" />
                      ))}
                    </div>
                  : following.length === 0
                  ? <div className="text-center text-gray-500 py-8">No following yet.</div>
                  : <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {following.map((f, i) => (
                        <motion.div
                          key={f.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.05 * i }}
                        >
                          <Link href={`/user/${f.login}`}>
                            <a className="flex flex-col items-center gap-2 p-4 bg-[#161b22] border border-gray-800 rounded-lg hover:border-green-500 transition-all group">
                              <img src={f.avatar_url} alt={f.login} className="w-16 h-16 rounded-full group-hover:scale-105 transition-transform" />
                              <span className="text-xs text-gray-300 font-mono truncate w-full text-center">{f.login}</span>
                            </a>
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                }
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </motion.div>
  )
}