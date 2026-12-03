'use client'

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'

import { Container } from '@/components/Container'
import { useCurveNavigation } from '@/components/Curve'
import { Footer } from '@/components/Footer'
import { GridPattern } from '@/components/GridPattern'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { Logo } from '@/components/Logo'
import { SocialMedia } from '@/components/SocialMedia'
import imageBrands from '@/images/site/menu/menu-brands.jpg' // Сансар салбарын ESTEL хана
import imageAbout from '@/images/site/menu/menu-about.jpg' // академийн олон хүнтэй сургалт
import imageProcess from '@/images/site/menu/menu-process.jpg' // агуулахыг дээрээс авсан зураг
import imageBlog from '@/images/site/menu/menu-blog.jpg' // мастер багшийн үзүүлэх сургалт
import imageContact from '@/images/site/menu/menu-contact.jpg' // Тара салбарын хаалга

const RootLayoutContext = createContext({})

const EASE = [0.87, 0, 0.13, 1]

const MENU_IMAGE_SIZES = '(min-width: 1024px) 360px, 50vw'

const MENU_LABELS = {
  mn: { open: 'Цэс', close: 'Хаах' },
  ru: { open: 'Меню', close: 'Закрыть' },
  en: { open: 'Menu', close: 'Close' },
}

function getNavItems(lang, dict) {
  return [
    { id: 'brands', href: `/${lang}/work`, label: dict?.nav?.brands ?? 'Брэндүүд', image: imageBrands },
    { id: 'about', href: `/${lang}/about`, label: dict?.nav?.about ?? 'Бидний тухай', image: imageAbout },
    { id: 'process', href: `/${lang}/process`, label: dict?.nav?.process ?? 'Үйл ажиллагаа', image: imageProcess },
    { id: 'blog', href: `/${lang}/blog`, label: dict?.nav?.blog ?? 'Мэдээ мэдээлэл', image: imageBlog },
    { id: 'contact', href: `/${lang}/contact`, label: dict?.nav?.contact ?? 'Холбоо барих', image: imageContact },
  ]
}

const ROLL_EASE = 'ease-[cubic-bezier(.2,1.33,.25,1)]'

// Twice маягийн текст: hover хийхэд -12° хазайж дээш гарч, хуулбар нь доороос хазайж орж ирнэ.
// pt нь "Й", "Ё" зэрэг үсгийн дээд тэмдгийг overflow-д тайрагдуулахгүй.
function RollText({ children }) {
  return (
    <span className="relative block overflow-hidden">
      <span
        className={clsx(
          'block origin-bottom-left pt-[0.2em] transition-transform duration-700 group-hover:-translate-y-[101%] group-hover:-rotate-12',
          ROLL_EASE
        )}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className={clsx(
          'absolute left-0 top-0 block origin-top-right translate-y-[101%] -rotate-12 pt-[0.2em] transition-transform duration-700 group-hover:translate-y-0 group-hover:rotate-0',
          ROLL_EASE
        )}
      >
        {children}
      </span>
    </span>
  )
}

// Анх ачаалах үед loading хөшиг нээгдэхэд нэг л удаа true болно (хуудас солиход дахин тоглохгүй)
function useHeaderEntered() {
  const { isRevealed } = useCurveNavigation()
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    if (isRevealed) setEntered(true)
  }, [isRevealed])
  return entered
}

const ENTER_EASE = [0.22, 1, 0.36, 1]

// Header-ийн элемент өөрийн маск дотроос доороос дээш гарна: зургийн дээгүүр хөвөхгүй
function HeaderReveal({ entered, delay = 0, children }) {
  return (
    <div className="-my-1 overflow-hidden py-1">
      <motion.div
        initial={{ y: '110%' }}
        animate={{ y: entered ? '0%' : '110%' }}
        transition={{ duration: 0.9, ease: ENTER_EASE, delay }}
      >
        {children}
      </motion.div>
    </div>
  )
}

function TopBarLink({ href, index, expanded, entered, active, small = false, overHero = false, children }) {
  const { navigateTo } = useCurveNavigation()

  return (
    <li className="overflow-hidden">
      <motion.div
        initial={{ y: '110%', rotate: 0 }}
        animate={
          expanded
            ? { y: '-110%', rotate: -6 }
            : entered
              ? { y: '0%', rotate: 0 }
              : { y: '110%', rotate: 0 }
        }
        transition={
          entered && !expanded
            ? { duration: 0.9, ease: ENTER_EASE, delay: 0.08 + index * 0.06 }
            : { duration: 0.8, ease: EASE, delay: index * 0.08 }
        }
        style={{ transformOrigin: 'left bottom' }}
      >
        <Link
          href={href}
          onClick={(e) => {
            e.preventDefault()
            navigateTo(href)
          }}
          className={clsx(
            'group relative block whitespace-nowrap pb-1 font-condensed font-semibold uppercase leading-none',
            // Нүүр хуудсанд hero зургийн дээр цагаан бичиг
            overHero ? 'text-white' : 'text-neutral-950',
            small ? 'text-[0.95rem]' : 'text-lg'
          )}
        >
          <RollText>{children}</RollText>
          <span
            className={clsx(
              'absolute inset-x-0 bottom-0 h-0.5 bg-brand-yellow transition-transform duration-700',
              ROLL_EASE,
              active
                ? 'scale-x-100'
                : 'origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100'
            )}
          />
        </Link>
      </motion.div>
    </li>
  )
}

function TopBar({ lang = 'mn', dict, expanded, pathname, overHero = false }) {
  let { logoHovered, setLogoHovered } = useContext(RootLayoutContext)
  const { navigateTo } = useCurveNavigation()
  const homeHref = `/${lang}`
  const items = getNavItems(lang, dict)
  const isActive = (href) => pathname?.startsWith(href)
  const entered = useHeaderEntered()

  const logo = (
    <Link
      href={homeHref}
      aria-label="Home"
      onMouseEnter={() => setLogoHovered(true)}
      onMouseLeave={() => setLogoHovered(false)}
      onClick={(e) => {
        e.preventDefault()
        navigateTo(homeHref)
      }}
    >
      <Logo filled={logoHovered} lang={lang} onDark={overHero} />
    </Link>
  )

  return (
    <Container>
      {/* Desktop: лого зүүн талд, цэсний нэрс баруун талд */}
      <div className="hidden items-center justify-between lg:flex">
        <HeaderReveal entered={entered}>{logo}</HeaderReveal>
        <ul role="list" className="flex items-center gap-x-10 xl:gap-x-12">
          {items.map((item, i) => (
            <TopBarLink
              key={item.id}
              href={item.href}
              index={i + 1}
              expanded={expanded}
              entered={entered}
              overHero={overHero}
              active={isActive(item.href)}
            >
              {item.label}
            </TopBarLink>
          ))}
        </ul>
      </div>

      {/* Утас: Apple VisionOS маягийн тунгалаг Liquid Glass Capsule (Гол руугаа бүрэн тунгалаг) */}
      <div
        className={clsx(
          'relative flex items-center justify-between lg:hidden overflow-hidden',
          overHero && [
            '-mx-2 sm:mx-0 rounded-full px-4 py-2 sm:px-5 sm:py-2.5',
            'border border-white/20 border-t-white/50 border-b-white/10',
            'shadow-[inset_0_1px_1px_0_rgba(255,255,255,0.5),0_8px_32px_-12px_rgba(0,0,0,0.25)]',
          ]
        )}
      >
        {/* Гол руугаа бүрэн тунгалаг уусдаг шилэн дэвсгэр + blur маск */}
        {overHero && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 26%, rgba(255,255,255,0) 44%, rgba(255,255,255,0) 56%, rgba(255,255,255,0.04) 74%, rgba(255,255,255,0.16) 100%)',
              backdropFilter: 'blur(16px) saturate(180%) brightness(110%)',
              WebkitBackdropFilter: 'blur(16px) saturate(180%) brightness(110%)',
              maskImage:
                'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.35) 28%, rgba(0,0,0,0) 44%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.35) 72%, rgba(0,0,0,1) 100%)',
              WebkitMaskImage:
                'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.35) 28%, rgba(0,0,0,0) 44%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.35) 72%, rgba(0,0,0,1) 100%)',
            }}
          />
        )}

        {/* Дээд талын нарийн шилэн гялбаа / glossy reflection (зах руугаа туяатай, голдоо задгай) */}
        {overHero && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full opacity-60"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.05) 25%, transparent 45%, transparent 55%, rgba(255,255,255,0.05) 75%, rgba(255,255,255,0.25) 100%)',
            }}
          />
        )}

        {/* Лого */}
        <div className="relative z-10 flex items-center [&_img]:h-7 sm:[&_img]:h-8">
          <HeaderReveal entered={entered}>{logo}</HeaderReveal>
        </div>

        {/* Холбоо барих: Тунгалаг Glass Pill товч */}
        <div className="relative z-10 flex items-center">
          <HeaderReveal entered={entered} delay={0.08}>
            <Link
              href={`/${lang}/contact`}
              onClick={(e) => {
                e.preventDefault()
                navigateTo(`/${lang}/contact`)
              }}
              className={clsx(
                'group inline-flex items-center rounded-full px-3 py-1 sm:px-3.5 sm:py-1.5 transition-all',
                overHero
                  ? 'bg-white/12 hover:bg-white/22 border border-white/25 active:scale-95 text-white shadow-sm'
                  : 'text-neutral-950 hover:text-neutral-700',
                'font-condensed text-xs sm:text-sm font-semibold uppercase tracking-wider'
              )}
            >
              <RollText>{dict?.footer?.contactLink ?? 'Холбоо барих'}</RollText>
            </Link>
          </HeaderReveal>
        </div>
      </div>
    </Container>
  )
}

// Доош гүйлгэхэд нуугдаж, дээш гүйлгэх эсвэл хуудасны төгсгөлд хүрэхэд гарч ирнэ:
// ингэснээр уншиж байх үед текст, гарчгийг дардаггүй
function useDockHidden() {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let lastY = window.scrollY
    function onScroll() {
      const y = window.scrollY
      const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 80
      if (y < 120 || atBottom) setHidden(false)
      else if (Math.abs(y - lastY) > 8) setHidden(y > lastY)
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return hidden
}

// Доод голд байрлах "Цэс" товч + хэл солих
function MenuDock({ expanded, onToggle, toggleRef, panelId, lang }) {
  const labels = MENU_LABELS[lang] ?? MENU_LABELS.mn
  const label = expanded ? labels.close : labels.open
  const hidden = useDockHidden() && !expanded

  return (
    <div
      className={clsx(
        'fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-x-2 transition duration-500 ease-[cubic-bezier(.2,1,.3,1)] focus-within:translate-y-0 focus-within:opacity-100',
        hidden && 'pointer-events-none translate-y-[calc(100%+2rem)] opacity-0'
      )}
    >
      <LanguageSwitcher currentLang={lang} dropUp />
      <button
        ref={toggleRef}
        type="button"
        onClick={onToggle}
        aria-expanded={expanded.toString()}
        aria-controls={panelId}
        aria-label={label}
        className="group flex h-10 items-stretch overflow-hidden rounded-md shadow-lg shadow-neutral-950/20"
      >
        <span className="relative flex w-10 items-center justify-center rounded-l-md bg-neutral-950 ring-1 ring-inset ring-white/30">
          <span
            className={clsx(
              'absolute h-0.5 w-4 bg-brand-yellow transition-transform duration-700 ease-[cubic-bezier(.2,1.33,.25,1)]',
              expanded ? 'rotate-45' : '-translate-y-[5px] group-hover:scale-x-50'
            )}
          />
          <span
            className={clsx(
              'absolute h-0.5 w-4 bg-brand-yellow transition-all duration-700',
              expanded ? 'scale-x-0 opacity-0' : ''
            )}
          />
          <span
            className={clsx(
              'absolute h-0.5 w-4 bg-brand-yellow transition-transform duration-700 ease-[cubic-bezier(.2,1.33,.25,1)]',
              expanded ? '-rotate-45' : 'translate-y-[5px] group-hover:scale-x-50'
            )}
          />
        </span>
        <span className="flex items-center bg-white px-4 font-condensed text-base font-semibold uppercase leading-none text-neutral-950">
          <RollText>{label}</RollText>
        </span>
      </button>
    </div>
  )
}

function MenuTiles({ expanded }) {
  return (
    <div className="absolute inset-0 flex">
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          initial={false}
          animate={
            expanded
              ? { y: '-1%', rotate: 0, scaleX: 1.02, scaleY: 1.05 }
              : { y: '100%', rotate: -6, scaleX: 1.2, scaleY: 1.05 }
          }
          transition={{
            duration: 0.8,
            ease: EASE,
            delay: expanded ? i * 0.025 : 0.3 + i * 0.025,
          }}
          style={{ transformOrigin: 'right top' }}
          className={clsx(
            'relative h-full w-full rounded-sm bg-neutral-950',
            i > 1 && 'hidden sm:block'
          )}
        />
      ))}
    </div>
  )
}

function MenuLink({ item, index, expanded, activeId, setHoveredId, onNavigate }) {
  const dimmed = activeId && activeId !== item.id

  return (
    <li className="shrink-0 overflow-hidden">
      <motion.div
        initial={false}
        animate={expanded ? { y: '0%', rotate: 0 } : { y: '110%', rotate: -6 }}
        transition={{
          duration: 0.8,
          ease: expanded ? [0.2, 1.33, 0.25, 1] : EASE,
          delay: expanded ? 0.6 + index * 0.05 : index * 0.05,
        }}
        style={{ transformOrigin: 'right top' }}
      >
        <Link
          href={item.href}
          onMouseEnter={() => setHoveredId(item.id)}
          onMouseLeave={() => setHoveredId(null)}
          onFocus={() => setHoveredId(item.id)}
          onBlur={() => setHoveredId(null)}
          onClick={(e) => {
            e.preventDefault()
            onNavigate(item.href)
          }}
          className={clsx(
            'group relative block whitespace-nowrap pb-[0.06em] font-condensed font-semibold uppercase leading-none tracking-normal transition-colors duration-200',
            'text-[10.5vw] sm:text-7xl lg:text-[2.55vw]',
            dimmed ? 'text-neutral-300/50' : 'text-neutral-100'
          )}
        >
          <RollText>{item.label}</RollText>
          <span className="absolute inset-x-0 bottom-0 h-[3px] origin-right scale-x-0 bg-brand-yellow transition-transform duration-700 ease-[cubic-bezier(.2,1.33,.25,1)] group-hover:origin-left group-hover:scale-x-100" />
        </Link>
      </motion.div>
    </li>
  )
}

function Navigation({ lang = 'mn', dict, expanded, pathname }) {
  const { navigateTo } = useCurveNavigation()
  let { setExpanded } = useContext(RootLayoutContext)
  const [hoveredId, setHoveredId] = useState(null)

  const items = getNavItems(lang, dict)

  const currentId = items.find((item) => pathname?.startsWith(item.href))?.id ?? items[0].id
  // Twice шиг: сүүлд hover хийсэн зураг хулгана авсны дараа ч хэвээр үлдэнэ
  const [shownId, setShownId] = useState(currentId)

  useEffect(() => {
    if (expanded) setShownId(currentId)
  }, [expanded, currentId])

  function onHover(id) {
    setHoveredId(id)
    if (id) setShownId(id)
  }

  const shown = items.find((item) => item.id === shownId) ?? items[0]

  function onNavigate(href) {
    setExpanded(false)
    navigateTo(href)
  }

  return (
    <>
      {/* Төвийн зураг — тогтмол 3:4 хүрээ; шинэ зураг доороос орж, хуучин нь дээш гарна */}
      <div className="pointer-events-none absolute left-1/2 top-[88%] w-[42vw] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md sm:w-[28vw] lg:top-1/2 lg:w-[clamp(240px,20vw,360px)]">
        <motion.div
          initial={false}
          animate={expanded ? { y: '0%', rotate: 0 } : { y: '100%', rotate: -6 }}
          transition={{
            duration: 0.8,
            ease: expanded ? [0.25, 1, 0.1, 1] : EASE,
            delay: expanded ? 0.4 : 0,
          }}
          style={{ transformOrigin: 'right top' }}
          className="relative aspect-[3/4] overflow-hidden rounded-md"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={shown.id}
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.8, ease: [0.25, 1, 0.1, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={shown.image}
                alt=""
                fill
                quality={90}
                sizes={MENU_IMAGE_SIZES}
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Зургуудыг урьдчилан ачаална — hover хийхэд хоосон харагдахгүй */}
      <div aria-hidden="true" className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
        {items.map((item) => (
          <Image key={item.id} src={item.image} alt="" width={360} quality={90} sizes={MENU_IMAGE_SIZES} loading="eager" />
        ))}
      </div>

      <nav className="absolute inset-x-0 top-[40%] -translate-y-1/2 px-6 lg:top-1/2 lg:px-[5vw]">
        <ul
          role="list"
          className="relative z-10 flex flex-col items-center -space-y-1 lg:flex-row lg:justify-between lg:space-y-0"
        >
          {items.map((item, index) => (
            <MenuLink
              key={item.id}
              item={item}
              index={index}
              expanded={expanded}
              activeId={hoveredId}
              setHoveredId={onHover}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </nav>

      {/* Доод мэдээлэл */}
      <motion.div
        initial={false}
        animate={expanded ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{
          duration: 0.8,
          ease: expanded ? [0.2, 1.33, 0.25, 1] : EASE,
          delay: expanded ? 0.7 : 0,
        }}
        className="absolute inset-x-0 bottom-0 hidden pb-12 sm:block"
      >
        <Container>
          <div className="flex items-end justify-between gap-8 font-condensed uppercase">
            <div className="text-center">
              <p className="text-sm font-medium text-neutral-300/70">
                {dict?.navPanel?.office ?? 'Оффис'}
              </p>
              <p className="mt-1 text-xl font-semibold leading-tight text-neutral-100">
                {dict?.offices?.sumang?.detail ??
                  'Энхтайваны өргөн чөлөө, Соманг Плаза, 3 давхар 308 тоот'}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-neutral-300/70">
                {dict?.navPanel?.followUs ?? 'Бидэнтэй нэгд'}
              </p>
              <SocialMedia className="mt-2 justify-center" invert />
            </div>
          </div>
        </Container>
      </motion.div>
    </>
  )
}

function RootLayoutInner({ children, lang, dict }) {
  let panelId = useId()
  let { expanded, setExpanded } = useContext(RootLayoutContext)
  let pathname = usePathname()
  let toggleRef = useRef()
  let shouldReduceMotion = useReducedMotion()
  const { navigateTo } = useCurveNavigation()
  const homeHref = `/${lang}`
  // Нүүр хуудсанд hero цагаан картын дээд ирмэгээс эхэлж, header зургийн дээр байрлана
  const isHome = pathname === homeHref || pathname === `${homeHref}/`

  useEffect(() => {
    if (lang) {
      document.documentElement.lang = lang
    }
  }, [lang])

  useEffect(() => {
    function onClick(event) {
      if (event.target.closest('a')?.href === window.location.href) {
        setExpanded(false)
      }
    }

    window.addEventListener('click', onClick)

    return () => {
      window.removeEventListener('click', onClick)
    }
  }, [])

  // Цэс нээлттэй үед хуудас гүйлгэхгүй, Esc дарахад хаагдана
  useEffect(() => {
    if (!expanded) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setExpanded(false)
        toggleRef.current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded])

  return (
    <MotionConfig transition={shouldReduceMotion ? { duration: 0 } : undefined}>
      <header>
        <div
          className="absolute left-0 right-0 top-2 z-40 pt-6 sm:pt-14"
          aria-hidden={expanded ? 'true' : undefined}
          inert={expanded ? '' : undefined}
        >
          <TopBar
            lang={lang}
            dict={dict}
            expanded={expanded}
            pathname={pathname}
            overHero={isHome}
          />
        </div>

        <MenuDock
          expanded={expanded}
          toggleRef={toggleRef}
          panelId={panelId}
          lang={lang}
          onToggle={() => setExpanded((expanded) => !expanded)}
        />

        <div
          id={panelId}
          className={clsx(
            'fixed inset-0 z-50 overflow-hidden',
            !expanded && 'pointer-events-none'
          )}
          aria-hidden={expanded ? undefined : 'true'}
          inert={expanded ? undefined : ''}
        >
          <MenuTiles expanded={expanded} />

          <motion.div
            initial={false}
            animate={{ opacity: expanded ? 1 : 0 }}
            transition={{ duration: 0.3, delay: expanded ? 0.5 : 0 }}
            className="relative z-10 pt-16"
          >
            <div className="flex justify-center pt-0">
              <Link
                href={homeHref}
                aria-label="Home"
                onClick={(e) => {
                  e.preventDefault()
                  setExpanded(false)
                  if (pathname !== homeHref) navigateTo(homeHref)
                }}
              >
                <Logo invert lang={lang} />
              </Link>
            </div>
          </motion.div>

          <Navigation
            lang={lang}
            dict={dict}
            expanded={expanded}
            pathname={pathname}
          />
        </div>
      </header>

      <div
        style={{ borderTopLeftRadius: 40, borderTopRightRadius: 40 }}
        className={clsx(
          'relative flex flex-auto overflow-hidden bg-white',
          !isHome && 'pt-6 sm:pt-14'
        )}
      >
        <div
          className={clsx(
            'relative isolate flex w-full flex-col',
            !isHome && 'pt-9'
          )}
        >
          <GridPattern
            className="absolute inset-x-0 -top-14 -z-10 h-[1000px] w-full fill-neutral-50 stroke-neutral-950/5 [mask-image:linear-gradient(to_bottom_left,white_40%,transparent_50%)]"
            yOffset={-96}
            interactive
          />

          <main className="w-full flex-auto">{children}</main>

          <Footer lang={lang} dict={dict} />
        </div>
      </div>
    </MotionConfig>
  )
}

export function RootLayout({ children, lang = 'mn', dict = {} }) {
  let [logoHovered, setLogoHovered] = useState(false)
  let [expanded, setExpanded] = useState(false)
  let pathname = usePathname()

  // Хуудас солигдох бүрт цэс автоматаар хаагдаж, дэлгэц хамгийн дээшээ (0, 0) очино
  useEffect(() => {
    setExpanded(false)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    // Анимаци болон IntersectionObserver-ийг шинэ хуудасны (0,0) байрлалаар сэрээнэ
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('resize'))
  }, [pathname])

  return (
    <RootLayoutContext.Provider value={{ logoHovered, setLogoHovered, expanded, setExpanded }}>
      <RootLayoutInner lang={lang} dict={dict}>{children}</RootLayoutInner>
    </RootLayoutContext.Provider>
  )
}
