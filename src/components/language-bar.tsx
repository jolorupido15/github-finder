import { LANGUAGE_COLORS } from '../lib/github'

interface LanguageBarProps {
  repos: { language: string | null }[]
}

export default function LanguageBar({ repos }: LanguageBarProps) {
  const counts: Record<string, number> = {}

  repos.forEach(repo => {
    if (repo.language) {
      counts[repo.language] = (counts[repo.language] || 0) + 1
    }
  })

  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  if (total === 0) return null

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest">
        Languages
      </h3>
      {/* Bar */}
      <div className="flex w-full h-2 rounded-full overflow-hidden gap-0.5">
        {sorted.map(([lang, count]) => (
          <div
            key={lang}
            style={{
              width: `${(count / total) * 100}%`,
              backgroundColor: LANGUAGE_COLORS[lang] || '#888',
            }}
          />
        ))}
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {sorted.map(([lang, count]) => (
          <div key={lang} className="flex items-center gap-1.5 text-xs text-gray-300">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: LANGUAGE_COLORS[lang] || '#888' }}
            />
            <span>{lang}</span>
            <span className="text-gray-500">
              {Math.round((count / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}