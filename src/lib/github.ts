export const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Go: '#00ADD8',
  Rust: '#dea584',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#f34b7d',
  PHP: '#4F5D95',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  Swift: '#F05138',
  Kotlin: '#F18E33',
  Ruby: '#701516',
  Shell: '#89e051',
  Scala: '#c22d40',
}

export interface GithubUser {
  login: string
  name: string
  avatar_url: string
  bio: string
  followers: number
  following: number
  public_repos: number
  public_gists: number
  location: string
  company: string
  blog: string
  twitter_username: string
}

export interface GithubRepo {
  id: number
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  forks: number
  updated_at: string
  html_url: string
}

export interface GithubOrg {
  login: string
  avatar_url: string
}

export interface GitHubFollower {
  login: string
  id: number
  avatar_url: string
  html_url: string
}

export interface GitHubStarredRepo {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  owner: { login: string; avatar_url: string }
}

export async function fetchUser(username: string): Promise<GithubUser> {
  const res = await fetch(`https://api.github.com/users/${username}`)
  if (res.status === 404) throw new Error('User not found')
  if (res.status === 403) throw new Error('Rate limit exceeded')
  if (!res.ok) throw new Error('Something went wrong')
  return res.json()
}

export async function fetchRepos(username: string): Promise<GithubRepo[]> {
  const res = await fetch(
    `https://api.github.com/users/${username}/repos?sort=stars&per_page=20&type=owner`
  )
  if (!res.ok) throw new Error('Failed to fetch repos')
  return res.json()
}

export async function fetchOrgs(username: string): Promise<GithubOrg[]> {
  const res = await fetch(`https://api.github.com/users/${username}/orgs`)
  if (!res.ok) throw new Error('Failed to fetch orgs')
  return res.json()
}

export async function fetchFollowers(username: string): Promise<GitHubFollower[]> {
  const res = await fetch(
    `https://api.github.com/users/${username}/followers?per_page=30`
  )
  if (!res.ok) throw new Error('Failed to fetch followers')
  return res.json()
}

export async function fetchFollowing(username: string): Promise<GitHubFollower[]> {
  const res = await fetch(
    `https://api.github.com/users/${username}/following?per_page=30`
  )
  if (!res.ok) throw new Error('Failed to fetch following')
  return res.json()
}

export async function fetchStarred(username: string): Promise<GitHubStarredRepo[]> {
  const res = await fetch(
    `https://api.github.com/users/${username}/starred?per_page=20&sort=created`
  )
  if (!res.ok) throw new Error('Failed to fetch starred')
  return res.json()
}