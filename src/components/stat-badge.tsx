interface StatBadgeProps {
  label: string
  value: number
  icon: React.ReactNode
}

export default function StatBadge({ label, value, icon }: StatBadgeProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-1 text-gray-400 text-xs">
        {icon}
        <span>{label}</span>
      </div>
      <span className="text-white font-bold text-lg">
        {value.toLocaleString()}
      </span>
    </div>
  )
}