import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { Container } from '@/components/Container'
import { useCurveNavigation } from '@/components/Curve'
import { FadeIn } from '@/components/FadeIn'
import { Logo } from '@/components/Logo'

function ArrowIcon(props) {
  return (
    <svg viewBox="0 0 16 6" aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16 3 10 .5v2H0v1h10v2L16 3Z"
      />
    </svg>
  )
}

// Брэнд бүрийн албан ёсны сошиал хуудас
const brandSocialLinks = [
  { heading: 'ESTEL' },
  { title: 'Facebook', href: 'https://www.facebook.com/ESTELMongolia' },
  { title: 'Instagram', href: 'https://www.instagram.com/estelmongolia/' },
  { heading: 'ESTEL ACADEMY' },
  { title: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100090370504042' },
  { heading: 'SYNERGETIC' },
  { title: 'Facebook', href: 'https://www.facebook.com/SynergeticMongolia' },
  { title: 'Instagram', href: 'https://www.instagram.com/synergetic_mongolia/' },
]

function FooterNavigation({ lang, dict }) {
  const { navigateTo } = useCurveNavigation()

  const navigation = [
    {
      title: dict?.footer?.brands ?? 'Брэндүүд',
      links: [
        { title: 'ESTEL', href: `/${lang}/work/estel` },
        { title: 'SYNERGETIC', href: `/${lang}/work/synergetic` },
        {
          title: (
            <>
              {dict?.footer?.more ?? 'Дэлгэрэнгүй'}{' '}
              <span aria-hidden="true">&rarr;</span>
            </>
          ),
          href: `/${lang}/work`,
        },
      ],
    },
    {
      title: dict?.footer?.company ?? 'Компани',
      links: [
        { title: dict?.footer?.about ?? 'Бидний тухай', href: `/${lang}/about` },
        { title: dict?.footer?.process ?? 'Үйл ажиллагаа', href: `/${lang}/process` },
        { title: dict?.footer?.blog ?? 'Мэдээ мэдээлэл', href: `/${lang}/blog` },
        { title: dict?.footer?.contactLink ?? 'Холбоо барих', href: `/${lang}/contact` },
      ],
    },
    {
      title: dict?.footer?.links ?? 'Холбоос',
      links: brandSocialLinks,
    },
  ]

  return (
    <nav>
      <ul role="list" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
        {navigation.map((section) => (
          <li key={section.title}>
            <div className="font-display text-sm font-semibold tracking-wider text-brand-yellow">
              {section.title}
            </div>
            <ul role="list" className="mt-4 text-sm text-white/75">
              {section.links.map((link, idx) => {
                if (link.heading) {
                  return (
                    <li
                      key={link.heading}
                      className="mt-6 text-xs font-semibold tracking-wider text-white first:mt-4"
                    >
                      {link.heading}
                    </li>
                  )
                }
                const isInternal = typeof link.href === 'string' && link.href.startsWith('/')
                return (
                  <li key={idx} className={link.href?.startsWith('http') ? 'mt-2' : 'mt-4'}>
                    {isInternal ? (
                      <Link
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault()
                          navigateTo(link.href)
                        }}
                        className="transition hover:text-white"
                      >
                        {link.title}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition hover:text-white"
                      >
                        {link.title} <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function NewsletterForm({ dict, lang }) {
  const newsletter = dict?.footer?.newsletter ?? {}
  // idle | sending | done | error
  const [status, setStatus] = useState('idle')

  // Админы "Хүсэлтүүд" рүү /api/contact-оор бүртгэнэ (өмнө нь маягт хаашаа ч илгээдэггүй,
  // хуудсыг дахин ачаалж имэйлийг URL-д гаргадаг байсан)
  async function onSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const email = form.email.value.trim()
    if (!email || status === 'sending') return
    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Newsletter',
          email,
          message: newsletter.message ?? 'Newsletter',
          inquiry: 'other',
          lang,
          website: form.website.value,
        }),
      })
      if (!response.ok) throw new Error(String(response.status))
      form.reset()
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="max-w-sm" onSubmit={onSubmit}>
      <h2 className="font-display text-sm font-semibold tracking-wider text-brand-yellow">
        {newsletter.title ?? 'Шинэ мэдээлэл хүлээн авах'}
      </h2>
      <p className="mt-4 text-sm text-white/75">
        {newsletter.description ?? 'Бидний шинэ төсөл, сонирхолтой нийтлэл болон салбарын шинэ содон мэдээллүүдийг цаг алдалгүй аваарай.'}
      </p>
      {/* Honeypot: хүн харахгүй, бот бөглөнө */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="relative mt-6">
        <input
          type="email"
          name="email"
          required
          placeholder={newsletter.placeholder ?? 'И-мэйл хаягаа оруулна уу...'}
          autoComplete="email"
          aria-label={newsletter.placeholder ?? 'Email address'}
          onChange={() => status !== 'idle' && status !== 'sending' && setStatus('idle')}
          className="block w-full rounded-2xl border border-white/20 bg-white/5 py-4 pl-6 pr-20 text-base/6 text-white ring-4 ring-transparent transition placeholder:text-white/50 focus:border-brand-yellow focus:outline-none focus:ring-brand-yellow/20"
        />
        <div className="absolute inset-y-1 right-1 flex justify-end">
          <button
            type="submit"
            aria-label={newsletter.title ?? 'Submit'}
            disabled={status === 'sending'}
            className="flex aspect-square h-full items-center justify-center rounded-xl bg-brand-yellow text-neutral-950 transition hover:bg-white disabled:opacity-60"
          >
            <ArrowIcon className="w-4" />
          </button>
        </div>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-[1.25rem] text-sm">
        {status === 'done' && <span className="text-brand-yellow">{newsletter.success}</span>}
        {status === 'error' && <span className="text-white">{newsletter.error}</span>}
      </p>
    </form>
  )
}

export function Footer({ lang = 'mn', dict = {} }) {
  const { navigateTo } = useCurveNavigation()
  const homeHref = `/${lang}`

  return (
    <footer className="relative isolate mt-20 w-full overflow-hidden bg-brand-blue pt-16 text-white sm:mt-28 sm:pt-24 lg:mt-32">
      {/* Ард нь логоны бүдэг тэмдэг */}
      <Image
        src="/logomark-white.png"
        alt=""
        aria-hidden="true"
        width={512}
        height={512}
        className="pointer-events-none absolute -right-24 -top-20 -z-10 w-72 opacity-[0.05] sm:w-[28rem] lg:-right-16 lg:w-[34rem]"
      />
      <Container>
        <FadeIn>
          <div className="grid grid-cols-1 gap-x-8 gap-y-16 lg:grid-cols-2">
            <FooterNavigation lang={lang} dict={dict} />
            <div className="flex lg:justify-end">
              <NewsletterForm dict={dict} lang={lang} />
            </div>
          </div>
          <div className="mt-16 flex flex-col items-center gap-y-5 border-t border-white/15 pb-28 pt-10 text-center sm:mt-24 sm:flex-row sm:flex-wrap sm:justify-between sm:gap-x-6 sm:pt-12 sm:text-left">
            <Link
              href={homeHref}
              aria-label="Home"
              className="flex items-center"
              onClick={(e) => {
                e.preventDefault()
                navigateTo(homeHref)
              }}
            >
              <Logo onDark lang={lang} />
            </Link>
            <p className="text-sm leading-relaxed text-white/70 sm:leading-none">
              © {new Date().getFullYear()} {dict?.metadata?.siteName ?? 'Тэнгэрийн Илгээмж'}.{' '}
              {dict?.footer?.copyright ?? 'Бүх эрх хуулиар хамгаалагдсан'}
            </p>
          </div>
        </FadeIn>
      </Container>
    </footer>
  )
}
