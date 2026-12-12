import { useI18n } from '@/i18n'
import pullShark from '@/assets/achievements/pull-shark.webp'
import pairExtraordinaire from '@/assets/achievements/pair-extraordinaire.webp'
import quickdraw from '@/assets/achievements/quickdraw.webp'
import yolo from '@/assets/achievements/yolo.webp'

type Achievement = {
  key: string
  icon: string
  // xN 徽章，与 GitHub 个人页保持一致
  tier?: string
}

// 与 https://github.com/SaltGardenia?tab=achievements 对齐；图标取自 GitHub 官方徽章资源
const achievements: Achievement[] = [
  { key: 'achievement.pull-shark', icon: pullShark, tier: 'x3' },
  { key: 'achievement.pair-extraordinaire', icon: pairExtraordinaire },
  { key: 'achievement.quickdraw', icon: quickdraw },
  { key: 'achievement.yolo', icon: yolo },
]

export default function Achievements() {
  const { t } = useI18n()

  return (
    <div className="about-achievements">
      <span className="info-label">{t('about.achievements')}</span>
      <ul className="achievement-list">
        {achievements.map((a) => (
          <li key={a.key} className="achievement-item" title={t(a.key)}>
            <span className="achievement-badge">
              <img src={a.icon} alt={t(a.key)} loading="lazy" />
              {a.tier && <span className="achievement-tier">{a.tier}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
