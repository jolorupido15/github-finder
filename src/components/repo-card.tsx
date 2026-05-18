import { Star, GitFork } from 'lucide-react'
import { motion } from 'framer-motion'
import { LANGUAGE_COLORS } from '../lib/github'
import type { GithubRepo } from '../lib/github'

interface RepoCardProps {
  repo: GithubRepo
  index: number
}

export default function RepoCard({ repo, index }: RepoCardProps) {
  return (
    <motion.a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex flex-col gap-2 p-4 bg-[#161b22] border border-gray-800 rounded-lg hover:border-green-500 transition-colors"
    >
      <span className="text-green-400 font-semibold text-sm truncate">
        {repo.name}
      </span>
      {repo.description && (
        <p className="text-gray-400 text-xs line-clamp-2">
          {repo.description}
        </p>
      )}
      <div className="flex items-center gap-3 mt-auto pt-2">
        {repo.language && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: LANGUAGE_COLORS[repo.language] || '#888',
              }}
            />
            <span>{repo.language}</span>
          </div>
        )}
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Star size={12} />
          <span>{repo.stargazers_count.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <GitFork size={12} />
          <span>{repo.forks_count.toLocaleString()}</span>
        </div>
      </div>
    </motion.a>
  )
}