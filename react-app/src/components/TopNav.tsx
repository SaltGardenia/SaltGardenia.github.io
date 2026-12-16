import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigationType } from 'react-router-dom'
import { useI18n } from '@/i18n'
import LangToggle from '@/components/LangToggle'

const navItems = [
  { id: 'about', label: 'nav.about' },
  { id: 'publications', label: 'nav.publications' },
  { id: 'projects', label: 'nav.projects' },
]

type Box = { left: number; top: number; width: number; height: number }

function sameBox(a: Box | null, b: Box): boolean {
  return (
    !!a &&
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  )
}

// 自检窗口：首帧之后滑块仍不可见，且 DOM 里确实找不到目标链接，才判定落位失败
const SETTLE_TIMEOUT = 1200

export default function TopNav() {
  const { t, locale } = useI18n()
  // 刷新/前进后退进入（POP）时首帧内容尚未成型，量出来的滚动章节不可靠，
  // 先乐观地指向第一项，滚动事件一来就会被真实章节覆盖
  const navigationType = useNavigationType()
  const [activeSection, setActiveSection] = useState(navigationType === 'POP' ? 'about' : '')
  // 悬停的锚点：滑块先飞过去，移出导航后回落到当前章节。
  // 走 state 而非 ref：滑块位置随渲染提交一起写进 DOM，鼠标划过时才是"直接飞向新目标"，
  // 不会先按旧目标重启一次过渡再掉头
  const [hovered, setHovered] = useState<string | null>(null)
  const navRef = useRef<HTMLElement | null>(null)
  const indicatorRef = useRef<HTMLSpanElement | null>(null)
  // 首帧直接落位，不播放从原点飞出的入场动画
  const placedRef = useRef(false)
  // 上一帧已写入的滑块矩形：几何未变时不再重复写样式，避免打断进行中的滑动
  const lastBox = useRef<Box | null>(null)
  // 首帧落位到底按哪个目标放的：若它并不是用户此刻所在的位置，
  // 布局就绪后的校准要让它"飞"过去，而不是瞬间跳过去（否则换语言/刷新后看起来像突然出现）
  const placedTargetRef = useRef('')

  // 位移取 offsetLeft（不受 transform 影响），宽度取 getBoundingClientRect：
  // 链接自身的宽度过渡会让 offsetWidth 停在起始值，量出来会把滑块压窄
  function measure(id: string): { left: number; top: number; width: number; height: number } | null {
    const nav = navRef.current
    const el = nav?.querySelector<HTMLElement>(`a[href="#${id}"]`)
    if (!nav || !el) return null
    return { left: el.offsetLeft, top: el.offsetTop, width: el.getBoundingClientRect().width, height: el.offsetHeight }
  }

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
    const indicator = indicatorRef.current
    if (!indicator) return
    const target = hovered ?? activeSection
    const box = target ? measure(target) : null
    if (!box) {
      // 该时刻目标缺失（滚动位置尚未算定、字体未就绪等）只放弃本次落位：
      // 已有滑块保持原位，待后续滚动/尺寸变化再校正；从没有滑块的状态进来则干脆不显示，
      // 等 React 之后拿到有效目标再一次性落位（不要留下 opacity:0 挡着）
      if (!placedRef.current && indicator.style.opacity !== '') {
        indicator.style.opacity = ''
      }
      // 目标缺失时不碰几何，并丢弃缓存的旧矩形：等有效目标到来必须整块重写，
      // 否则残留在元素上的旧内联 width 会先以新 transform 再过渡一遍
      lastBox.current = null
      return
    }
    if (!placedRef.current) {
      placeInstantly(indicator, box)
      placedRef.current = true
      placedTargetRef.current = target ?? ''
    } else if (!sameBox(lastBox.current, box)) {
      // 同一个 transition 声明里的位移与尺寸一起过渡，因此只会写这一个目标矩形
      indicator.style.width = box.width + 'px'
      indicator.style.height = box.height + 'px'
      indicator.style.transform = `translate(${box.left}px, ${box.top}px)`
    }
    // 重复写入与当前一致的值也会重启过渡，几何没变就什么都不做
    lastBox.current = box
    indicator.style.opacity = '1'
  }

  // 首帧落位：关掉过渡瞬间到位，避免从容器左上角飞过来
  function placeInstantly(indicator: HTMLSpanElement, box: Box) {
    indicator.style.transition = 'none'
    indicator.style.width = box.width + 'px'
    indicator.style.height = box.height + 'px'
    indicator.style.transform = `translate(${box.left}px, ${box.top}px)`
    // 强制回流后再恢复过渡，保证下一帧的位移是动画而不是跳变
    void indicator.offsetWidth
    indicator.style.transition = ''
  }

  // 刷新后 <body> 在样式表生效前就已布局，此时量出来的链接宽度偏宽。首帧落位一旦写错，
  // 之后没有任何"可观测差异"再触发重算（元素上的矩形看着没变），滑块就会永久停在
  // 过渡起始的透明状态。因此不管首帧是否已经落位，布局就绪后再无条件校准一次：
  // 关掉过渡瞬时对齐到真实矩形，不会播放动画，只会纠正错误的中间态。
  useLayoutEffect(() => {
    const indicator = indicatorRef.current
    if (!indicator || !document.body.getBoundingClientRect().width) return
    const target = hovered ?? activeSection
    const box = target ? measure(target) : null
    if (!box) return
    // 信任已落位的矩形时，链接自身正处于宽度过渡（加粗/换语言的收放）也不去打扰
    if (placedRef.current && sameBox(lastBox.current, box)) return
    // 首帧放错了目标（例如语言在首帧后才换、文案宽度全变）：当作一次正常滑动飞过去
    if (placedRef.current && placedTargetRef.current && placedTargetRef.current !== (target ?? '')) {
      indicator.style.width = box.width + 'px'
      indicator.style.height = box.height + 'px'
      indicator.style.transform = `translate(${box.left}px, ${box.top}px)`
    } else {
      placeInstantly(indicator, box)
    }
    lastBox.current = box
    placedTargetRef.current = target ?? ''
    placedRef.current = true
    indicator.style.opacity = '1'
  })

  // 仅用于布局变化时重算滑块位置：由 ResizeObserver 与尺寸字体加载事件驱动
  const layoutRef = useRef(updateIndicator)
  layoutRef.current = updateIndicator
  // 兜底自检在重新渲染后重新取最新目标，避免闭包里留着旧 target
  const recoverRef = useRef<() => void>(() => {})

  useEffect(() => {
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', updateIndicator)
    onScroll()
    // 兜底自检：短暂等一会儿，若滑块仍没出现（目标缺失或几何算不出），强制定位一次
    const timer = window.setTimeout(() => recoverRef.current(), SETTLE_TIMEOUT)
    // 刷新时字体可能晚于首帧就绪：链接宽度在没有 React 渲染的情况下变化，
    // 不再计算一次的话滑块会停在旧位置。ResizeObserver 盯导航条与各链接的尺寸抖动，
    // 再兜一手字体加载完成事件。
    const nav = navRef.current
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => layoutRef.current())
    if (nav) {
      observer?.observe(nav)
      nav.querySelectorAll('a').forEach((el) => observer?.observe(el))
    }
    const onFonts = () => layoutRef.current()
    document.fonts?.ready.then(onFonts).catch(() => {})
    document.fonts?.addEventListener?.('loadingdone', onFonts)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', updateIndicator)
      observer?.disconnect()
      document.fonts?.removeEventListener?.('loadingdone', onFonts)
      window.clearTimeout(timer)
    }
  }, [])

  // 布局阶段同步落位：刷新后首帧就是正确位置，不会先闪现一个不可见的空白导航。
  // 首次量到的宽度可能是样式表生效前的值，量到"没落位"就等下一帧再试，
  // 保证滑块从正确的起点出发，之后的动画才看得到过渡。
  useLayoutEffect(() => {
    updateIndicator()
    if (!placedRef.current) {
      const raf = requestAnimationFrame(() => layoutRef.current())
      return () => cancelAnimationFrame(raf)
    }
  }, [activeSection, hovered, locale])

  // 兜底：正常情况下 updateIndicator 已经生效，这里只在"始终没有落位"时补一次，
  // 避免每次刷新都无谓地重启一次滑块过渡
  recoverRef.current = () => {
    if (placedRef.current) {
      if (indicatorRef.current?.style.opacity === '1') return
    }
    const target = hovered ?? activeSection
    if (target && !measure(target)) {
      setActiveSection(navItems[0].id)
      return
    }
    placedRef.current = false
    lastBox.current = null
    updateIndicator()
  }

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
            className={activeSection === item.id ? 'active' : ''}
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
