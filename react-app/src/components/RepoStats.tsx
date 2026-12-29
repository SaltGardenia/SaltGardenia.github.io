// 计数展示格式：千位以上缩写为 k
function formatCount(n: number): string {
  if (n >= 1000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
  }
  return String(n)
}

// Feather 风格描边图标，与站内其他图标一致
const StarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    strokeLinejoin="round" style={{ display: 'block' }}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)

const ForkIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    strokeLinejoin="round" style={{ display: 'block' }}>
    <circle cx="12" cy="18" r="3" />
    <circle cx="6" cy="6" r="3" />
    <circle cx="18" cy="6" r="3" />
    <path d="M18 9v1a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9" />
    <path d="M12 12v3" />
  </svg>
)

interface RepoStatsProps {
  stars?: number
  forks?: number
  // card：精选大卡底部；row：收纳行操作区前
  variant: 'card' | 'row'
}

export default function RepoStats({ stars, forks, variant }: RepoStatsProps) {
  if (typeof stars !== 'number' && typeof forks !== 'number') return null
  const statsClass = variant === 'card' ? 'project-card-stats' : 'project-row-stats'
  const statClass = variant === 'card' ? 'project-card-stat' : 'project-row-stat'

  return (
    <span className={statsClass}>
      {typeof stars === 'number' && (
        <span className={statClass} title={`${stars} stars`}>
          <StarIcon /> {formatCount(stars)}
        </span>
      )}
      {typeof forks === 'number' && (
        <span className={statClass} title={`${forks} forks`}>
          <ForkIcon /> {formatCount(forks)}
        </span>
      )}
    </span>
  )
}
