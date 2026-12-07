import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/i18n'
import LangToggle from '@/components/LangToggle'

const navItems = [
  { id: 'about', label: 'nav.about' },
  { id: 'publications', label: 'nav.publications' },
  { id: 'projects', label: 'nav.projects' },
]

export default function TopNav() {
  const { t, locale } = useI18n()
  const [activeSection, setActiveSection] = useState('')
  // 悬停的锚点：滑块先飞过去，移出导航后回落到当前章节（与 HFUT 课程导航同一套逻辑）
  const [hovered, setHovered] = useState<string | null>(null)
  const navRef = useRef<HTMLElement | null>(null)
  const indicatorRef = useRef<HTMLSpanElement | null>(null)
  // 首帧直接落位，不播放从原点飞出的入场动画
  const placedRef = useRef(false)
  const target = hovered ?? activeSection

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', '#' + id)
  }

  function onScroll() {
    let current = ''
    let minDist = Infinity
    for (const item of navItems) {
      const el = document.getElementById(item.id)
      if (!el) continue
      const top = el.getBoundingClientRect().top
      if (top <= 160 && Math.abs(top) < minDist) {
        minDist = Math.abs(top)
        current = item.id
      }
    }
    setActiveSection(current || navItems[0].id)
  }

  function updateIndicator() {
    const nav = navRef.current
    const indicator = indicatorRef.current
    if (!nav || !indicator) return
    const link = target
      ? nav.querySelector<HTMLElement>(`a[href="#${target}"]`)
      : null
    if (!link) {
      indicator.style.opacity = '0'
      placedRef.current = false
      return
    }
    // offsetLeft/offsetTop 相对胶囊内边距盒，与指示器的 absolute 定位原点一致
    if (!placedRef.current) {
      // 首次出现：关掉过渡瞬间落位，避免从容器左上角飞过来
      indicator.style.transition = 'none'
      indicator.style.width = link.offsetWidth + 'px'
      indicator.style.height = link.offsetHeight + 'px'
      indicator.style.transform = `translate(${link.offsetLeft}px, ${link.offsetTop}px)`
      // 强制回流后再恢复过渡，保证下一帧的位移是动画而不是跳变
      void indicator.offsetWidth
      indicator.style.transition = ''
      placedRef.current = true
    } else {
      indicator.style.width = link.offsetWidth + 'px'
      indicator.style.height = link.offsetHeight + 'px'
      indicator.style.transform = `translate(${link.offsetLeft}px, ${link.offsetTop}px)`
    }
    indicator.style.opacity = '1'
  }

  useEffect(() => {
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', updateIndicator)
    onScroll()
    const raf = requestAnimationFrame(updateIndicator)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', updateIndicator)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    updateIndicator()
  }, [activeSection, hovered, locale])

  return (
    <header className="top-nav" aria-label={t('sidebar.navAria')}>
      <a
        className="nav-brand"
        href="#about"
        onClick={(e) => {
          e.preventDefault()
          scrollTo('about')
        }}
      >
        Yaze Li
      </a>
      <nav
        ref={navRef}
        className="top-nav-inner"
        onMouseLeave={() => setHovered(null)}
      >
        <span ref={indicatorRef} className="nav-indicator" aria-hidden="true" />
        {navItems.map((item) => (
          <a
            key={item.id}
            href={'#' + item.id}
            className={
              (activeSection === item.id ? 'active' : '') +
              (target === item.id ? ' has-pill' : '')
            }
            aria-current={activeSection === item.id ? 'location' : undefined}
            onMouseEnter={() => setHovered(item.id)}
            onClick={(e) => {
              e.preventDefault()
              scrollTo(item.id)
            }}
          >
            {t(item.label)}
          </a>
        ))}
      </nav>
      <LangToggle />
    </header>
  )
}
