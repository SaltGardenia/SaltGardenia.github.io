import { useI18n } from '@/i18n'
import pullShark from '@/assets/achievements/pull-shark.webp'
import pairExtraordinaire from '@/assets/achievements/pair-extraordinaire.webp'
import starstruck from '@/assets/achievements/starstruck.webp'
import quickdraw from '@/assets/achievements/quickdraw.webp'
import yolo from '@/assets/achievements/yolo.webp'

type Achievement = {
  key: string
  icon: string
  // xN 徽章，与 GitHub 个人页保持一致
  tier?: string
}

// 与 https://github.com/SaltGardenia?tab=achievements 对齐（顺序同个人页侧栏）；
// 图标取自 GitHub 官方徽章资源，档位变化时需同步替换对应图片
const achievements: Achievement[] = [
  { key: 'achievement.pair-extraordinaire', icon: pairExtraordinaire, tier: 'x2' },
  { key: 'achievement.starstruck', icon: starstruck },
  { key: 'achievement.pull-shark', icon: pullShark, tier: 'x3' },
  { key: 'achievement.yolo', icon: yolo },
  { key: 'achievement.quickdraw', icon: quickdraw },
]

export default function Achievements() {
  const { t } = useI18n()

  return (
    <ul className="about-achievements">
      {achievements.map((a) => (
        <li key={a.key} className="achievement-item" title={t(a.key)}>
          <span className="achievement-badge">
            <img src={a.icon} alt={t(a.key)} loading="lazy" />
            {a.tier && <span className="achievement-tier">{a.tier}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
