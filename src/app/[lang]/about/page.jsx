import Image from 'next/image'

import { ContactSection } from '@/components/ContactSection'
import { Container } from '@/components/Container'
import { FadeIn, FadeInStagger } from '@/components/FadeIn'
import { FeatureIcon } from '@/components/FeatureIcon'
import { HomeStats } from '@/components/HomeStats'
import { ImageSlider } from '@/components/ImageSlider'
import { PageIntro } from '@/components/PageIntro'
import { SectionIntro } from '@/components/SectionIntro'
import { Timeline } from '@/components/Timeline'
import { getDictionary, locales } from '@/dictionaries/index'
import imageDirector from '@/images/site/about/director.png'
import incentive01 from '@/images/site/incentive/incentive-01.jpg'
import incentive02 from '@/images/site/incentive/incentive-02.jpg'
import incentive03 from '@/images/site/incentive/incentive-03.jpg'
import incentive04 from '@/images/site/incentive/incentive-04.jpg'
import incentive05 from '@/images/site/incentive/incentive-05.jpg'
import incentive06 from '@/images/site/incentive/incentive-06.jpg'
import incentive07 from '@/images/site/incentive/incentive-07.jpg'
import incentive08 from '@/images/site/incentive/incentive-08.jpg'
import incentive09 from '@/images/site/incentive/incentive-09.jpg'
import incentive10 from '@/images/site/incentive/incentive-10.jpg'
import incentive11 from '@/images/site/incentive/incentive-11.jpg'
import team01 from '@/images/site/team/team-01.jpg'
import team02 from '@/images/site/team/team-02.jpg'
import team03 from '@/images/site/team/team-03.jpg'
import team04 from '@/images/site/team/team-04.jpg'
import team05 from '@/images/site/team/team-05.jpg'
import team06 from '@/images/site/team/team-06.jpg'
import team07 from '@/images/site/team/team-07.jpg'
import team08 from '@/images/site/team/team-08.jpg'
import team09 from '@/images/site/team/team-09.jpg'
import team10 from '@/images/site/team/team-10.jpg'
import team11 from '@/images/site/team/team-11.jpg'
import team12 from '@/images/site/team/team-12.jpg'
import team13 from '@/images/site/team/team-13.jpg'
import team14 from '@/images/site/team/team-14.jpg'
import team15 from '@/images/site/team/team-15.jpg'
import team16 from '@/images/site/team/team-16.jpg'

// Хамт олны болон шилдэг ажилтны аяллын зургууд. Зураг нэмэх: зургаа
// src/images/site/team/ эсвэл src/images/site/incentive/ дотор хуулж, дээр import
// мөр нэмээд доорх массивт нэрийг нь нэмнэ (дараалал = слайдерын дараалал).
const teamImages = [
  team01,
  team02,
  team07,
  team03,
  team16,
  team04,
  team08,
  team09,
  team05,
  team10,
  team11,
  team12,
  team13,
  team14,
  team06,
  team15,
]
const incentiveImages = [
  incentive01,
  incentive02,
  incentive03,
  incentive04,
  incentive05,
  incentive06,
  incentive07,
  incentive08,
  incentive09,
  incentive10,
  incentive11,
]

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }) {
  const dict = await getDictionary(params.lang)
  return {
    title: dict.about.eyebrow,
    description: dict.metadata.about,
  }
}

function Mission({ mission }) {
  return (
    <Container className="mt-20 sm:mt-28 lg:mt-32">
      <FadeIn>
        <div className="relative isolate overflow-hidden rounded-4xl bg-brand-blue px-6 py-12 sm:px-12 sm:py-16 lg:px-20 lg:py-24">
          {/* Ард нь логоны бүдэг тэмдэг */}
          <Image
            src="/logomark-white.png"
            alt=""
            aria-hidden="true"
            width={512}
            height={512}
            className="pointer-events-none absolute -bottom-24 -right-24 -z-10 w-72 opacity-[0.06] sm:w-96 lg:-bottom-32 lg:-right-20 lg:w-[30rem]"
          />
          <h2 className="flex items-center gap-x-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand-yellow sm:text-sm">
            <span aria-hidden="true" className="h-px w-8 bg-brand-yellow" />
            {mission.title}
          </h2>
          {/* Нэг урсгал догол мөр, мөрүүд жигд хуваагдана */}
          <p className="mt-6 max-w-4xl font-display text-xl font-medium leading-[1.45] tracking-tight text-white [text-wrap:balance] sm:mt-8 sm:text-3xl sm:leading-[1.35] lg:text-4xl">
            {mission.text}
          </p>
        </div>
      </FadeIn>
    </Container>
  )
}

function History({ timeline }) {
  return (
    <>
      <SectionIntro
        title={timeline.title}
        className="mt-20 sm:mt-28 lg:mt-32"
      />
      <Container className="mt-16">
        <Timeline items={timeline.items} />
      </Container>
    </>
  )
}

// Хамт олон: гарчиг + хамт олны зургийн слайдер
function TeamSpirit({ team, sliderLabels }) {
  return (
    <Container className="mt-20 sm:mt-28 lg:mt-32">
      <FadeIn>
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <span aria-hidden="true" className="block h-px w-12 bg-brand-yellow" />
            <h2 className="mt-6 font-display text-3xl font-medium tracking-tight text-neutral-950 [text-wrap:balance] sm:text-4xl lg:text-5xl lg:leading-tight">
              {team.title}
            </h2>
          </div>
          <ImageSlider
            images={teamImages}
            alt={team.title}
            labels={sliderLabels}
            className="min-w-0"
          />
        </div>
      </FadeIn>
    </Container>
  )
}

// Шилдэг ажилтны урамшууллын хөтөлбөр: зураг зүүн, текст баруун
function Incentive({ incentive, sliderLabels }) {
  return (
    <Container className="mt-20 sm:mt-28 lg:mt-32">
      <FadeIn>
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <ImageSlider
            images={incentiveImages}
            alt={incentive.title}
            labels={sliderLabels}
            className="min-w-0 max-lg:order-2"
          />
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-neutral-950 [text-wrap:balance] sm:text-3xl">
              {incentive.title}
            </h2>
            <div className="mt-6 space-y-6 text-base leading-relaxed text-neutral-600 sm:text-lg">
              {incentive.paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            <blockquote className="mt-8 border-l-4 border-brand-yellow pl-6">
              <p className="font-display text-lg font-semibold leading-snug text-brand-blue [text-wrap:balance] sm:text-xl">
                {incentive.closing}
              </p>
            </blockquote>
          </div>
        </div>
      </FadeIn>
    </Container>
  )
}

// Үнэт зүйлсийн дарааллаар: хариуцлага, чанар, мэргэжлийн байдал, харилцан үнэ цэнэ, хамтын өсөлт, түншлэл
const VALUE_ICONS = ['shield', 'badge', 'sparkles', 'exchange', 'growth', 'link']

function Culture({ dict }) {
  const values = dict.about.culture.valuesList || []
  return (
    <div className="mt-24 rounded-4xl bg-gradient-to-br from-neutral-950 via-brand-blue to-brand-blue-light py-24 sm:mt-32 lg:mt-40 lg:py-32">
      <SectionIntro
        eyebrow={dict.about.culture.eyebrow}
        title={dict.about.culture.title}
        invert
      />
      <Container className="mt-16">
        <FadeInStagger faster>
          <ul
            role="list"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {values.map((value, i) => (
              <li key={value.title} className="flex">
                <FadeIn className="flex w-full">
                  <div className="group relative isolate w-full overflow-hidden rounded-3xl bg-white/5 p-8 ring-1 ring-white/10 transition duration-300 hover:bg-white/10 hover:ring-white/25">
                    <FeatureIcon
                      name={VALUE_ICONS[i]}
                      className="-right-5 -top-5 h-32 w-32 text-white/10 group-hover:text-brand-yellow/40"
                    />
                    <h3 className="font-display text-lg font-semibold text-white">
                      {value.title}
                    </h3>
                    <p className="mt-3 text-base text-neutral-300">
                      {value.text}
                    </p>
                  </div>
                </FadeIn>
              </li>
            ))}
          </ul>
        </FadeInStagger>
      </Container>
    </div>
  )
}

// Захирлын мэндчилгээ: desktop-д зураг зүүн, захидал баруун; утсан дээр зураг дээр
function DirectorGreeting({ greeting }) {
  const [lead, ...rest] = greeting.paragraphs

  return (
    <Container className="mt-16 sm:mt-24">
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-20">
        {/* Зураг: ард нь брэнд цэнхэр блок, доор нь нэрийн карт */}
        <FadeIn className="lg:col-span-5">
          <div className="lg:sticky lg:top-12">
            <div className="relative mx-auto max-w-sm pb-10 pr-4 sm:max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute bottom-4 left-8 right-0 top-8 rounded-4xl bg-brand-blue"
              />
              <Image
                src={imageDirector}
                quality={90}
                alt={`${greeting.name}, ${greeting.role}`}
                priority
                sizes="(min-width: 1024px) 28rem, (min-width: 640px) 24rem, 100vw"
                className="relative w-full rounded-4xl bg-neutral-100 object-cover shadow-xl shadow-neutral-950/10"
              />
              <div className="absolute bottom-0 left-5 right-10 rounded-2xl bg-white px-5 py-4 shadow-lg shadow-neutral-950/10 ring-1 ring-neutral-950/5 sm:left-6">
                <p className="font-display text-base font-semibold text-neutral-950">
                  {greeting.name}
                </p>
                <p className="mt-0.5 text-sm text-neutral-600">
                  {greeting.role}
                </p>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Захидал */}
        <FadeIn className="lg:col-span-7">
          <span
            aria-hidden="true"
            className="sm:text-8xl block font-display text-7xl font-semibold leading-none text-brand-yellow"
          >
            “
          </span>
          <p className="-mt-4 max-w-2xl font-display text-2xl font-semibold leading-snug tracking-tight text-neutral-950 [text-wrap:balance] sm:-mt-6 sm:text-3xl">
            {greeting.salutation}
          </p>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-neutral-800 sm:text-xl">
            {lead}
          </p>
          <div className="mt-6 max-w-2xl space-y-6 text-base leading-relaxed text-neutral-600 sm:text-lg">
            {rest.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
          <blockquote className="mt-10 max-w-2xl border-l-4 border-brand-yellow pl-6">
            <p className="font-display text-xl font-semibold leading-snug text-brand-blue [text-wrap:balance] sm:text-2xl">
              {greeting.closing}
            </p>
          </blockquote>
          <div className="mt-12">
            <span
              aria-hidden="true"
              className="block h-px w-12 bg-brand-yellow"
            />
            <p className="mt-5 text-sm text-neutral-500">{greeting.regards}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-neutral-950">
              {greeting.name}
            </p>
            <p className="mt-1 text-sm text-neutral-600">{greeting.role}</p>
          </div>
        </FadeIn>
      </div>
    </Container>
  )
}

export default async function About({ params }) {
  const { lang } = params
  const dict = await getDictionary(lang)

  return (
    <>
      <PageIntro
        eyebrow={dict.about.eyebrow}
        title={dict.about.greeting.title}
      />

      <DirectorGreeting greeting={dict.about.greeting} />

      <HomeStats
        stats={[
          ['15', dict.about.stats.branches],
          ['21', dict.about.stats.provinces],
        ]}
        className="mt-16"
      />

      {dict.about.mission && <Mission mission={dict.about.mission} />}

      <History timeline={dict.about.timeline} />

      <TeamSpirit
        team={dict.about.teamSpirit}
        sliderLabels={dict.services.slider}
      />

      <Incentive
        incentive={dict.about.incentive}
        sliderLabels={dict.services.slider}
      />

      <Culture dict={dict} />

      <ContactSection dict={dict} lang={lang} />
    </>
  )
}
