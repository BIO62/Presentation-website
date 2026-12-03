'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import clsx from 'clsx'
import { animate, motion, useInView, useReducedMotion } from 'framer-motion'

import { Container } from '@/components/Container'
import { useCurveNavigation } from '@/components/Curve'

// Удаан төгсдөг (expo-out маягийн) easing — тоо эхэндээ хурдан, сүүлдээ зөөлөн зогсоно
const EASE = [0.16, 1, 0.3, 1]

// "2013", "60+", "15", "10,000+" → { to, suffix, grouped, isYear }
function parseStat(raw) {
  const match = String(raw).match(/^([\d,]+)(.*)$/)
  if (!match) return null
  const to = Number(match[1].replace(/,/g, ''))
  if (!Number.isFinite(to)) return null
  const grouped = match[1].includes(',')
  const isYear = !grouped && to >= 1900 && to <= 2100
  return { to, suffix: match[2], grouped, isYear }
}

function formatNumber(value, stat) {
  const rounded = Math.round(value)
  return (stat.grouped ? rounded.toLocaleString('en-US') : String(rounded)) + stat.suffix
}

function CountUp({ raw, start, delay }) {
  const ref = useRef(null)
  const reduceMotion = useReducedMotion()
  const stat = parseStat(raw)
  // Он бол 2000 → 2013 гэж богинохон, бусад нь 0-ээс
  const from = stat ? (stat.isYear ? Math.floor(stat.to / 100) * 100 : 0) : 0

  useEffect(() => {
    if (!start || !stat || !ref.current) return
    if (reduceMotion) {
      ref.current.textContent = raw
      return
    }
    const duration = stat.isYear ? 1.4 : stat.to >= 1000 ? 2.2 : 1.8
    const controls = animate(from, stat.to, {
      duration,
      delay,
      ease: EASE,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = formatNumber(v, stat)
      },
      onComplete: () => {
        if (ref.current) ref.current.textContent = raw
      },
    })
    return () => controls.stop()
  }, [start]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!stat) return raw

  return (
    <>
      {/* Хайлтын систем, screen reader бодит утгыг уншина */}
      <span className="sr-only">{raw}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {formatNumber(from, stat)}
      </span>
    </>
  )
}

// band: цэнхэр тууз дээр шар тоо (нүүр хуудас). Үгүй бол цагаан дэвсгэр, шар зураас
export function HomeStats({ stats, className, band = false }) {
  const ref = useRef(null)
  const reduceMotion = useReducedMotion()
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const { isRevealed } = useCurveNavigation()

  // Loading хөшиг нээгдэж дуусаад, хэсэг дэлгэцэнд харагдаж байх үед л эхэлнэ
  const start = inView && isRevealed

  const baseDelay = 0.3
  const stagger = 0.12

  const list = (
      <motion.ul
        ref={ref}
        role="list"
        initial="hidden"
        animate={start ? 'visible' : 'hidden'}
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: stagger, delayChildren: baseDelay },
          },
        }}
        className={clsx(
          'relative grid gap-x-4 sm:gap-x-8',
          // Цэнхэр туузанд утсан дээр нэг багана: "10,000+" зэрэг урт тоо 375px-д багтана
          band
            ? clsx('grid-cols-1 gap-y-8', stats.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3')
            : clsx('gap-y-12', stats.length === 2 ? 'grid-cols-2' : 'grid-cols-3')
        )}
      >
        {stats.map(([value, label], index) => (
          <motion.li
            key={label}
            variants={{
              hidden: { opacity: 0, y: reduceMotion ? 0 : 40 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.9, ease: EASE },
              },
            }}
          >
            <motion.div
              aria-hidden="true"
              className={clsx(
                'mb-6 origin-left',
                band ? 'h-px bg-white/25 max-sm:mb-4' : 'h-0.5 w-12 bg-brand-yellow'
              )}
              variants={{
                hidden: { scaleX: 0 },
                visible: {
                  scaleX: 1,
                  transition: { duration: 1.2, ease: EASE },
                },
              }}
            />
            <p
              className={clsx(
                'whitespace-nowrap font-display font-semibold',
                band
                  ? 'text-4xl text-brand-yellow sm:text-5xl lg:text-6xl'
                  : 'text-[1.375rem] text-neutral-950 sm:text-4xl lg:text-5xl'
              )}
            >
              <CountUp
                raw={value}
                start={start}
                delay={baseDelay + index * stagger + 0.1}
              />
            </p>
            <p
              className={clsx(
                'mt-2 text-xs leading-snug sm:text-base',
                band ? 'text-white/80' : 'text-neutral-600'
              )}
            >
              {label}
            </p>
          </motion.li>
        ))}
      </motion.ul>
  )

  return (
    <Container className={className}>
      {band ? (
        <div className="relative isolate overflow-hidden rounded-4xl bg-brand-blue px-6 py-10 sm:px-12 sm:py-16 lg:px-16">
          {/* Ард нь логоны бүдэг тэмдэг (about-ийн "Бидний зорилго" карттай ижил) */}
          <Image
            src="/logomark-white.png"
            alt=""
            aria-hidden="true"
            width={512}
            height={512}
            className="pointer-events-none absolute -bottom-20 -right-16 -z-10 w-56 opacity-[0.07] sm:-bottom-28 sm:w-80 lg:w-96"
          />
          {list}
        </div>
      ) : (
        list
      )}
    </Container>
  )
}
