// Facebook хуудсуудын шинэ постыг мэдээ болгон татна (цаг тутам шинэчлэгдэнэ).
// Token-уудыг .env.local болон Vercel → Settings → Environment Variables-д хийнэ.
// Token байхгүй эсвэл Facebook алдаа өгвөл зүгээр л хоосон буцаана: гараар оруулсан мэдээ хэвээр харагдана.

const PAGES = [
  { env: 'FB_TOKEN_ESTEL' },
  { env: 'FB_TOKEN_SYNERGETIC' },
  { env: 'FB_TOKEN_ACADEMY' },
]

const FIELDS = 'id,message,created_time,full_picture,permalink_url'
const NEWS = { mn: 'Мэдээ', ru: 'Новости', en: 'News' }
const TRAINING = { mn: 'Сургалт', ru: 'Обучение', en: 'Training' }
const SALE = { mn: 'Хямдрал', ru: 'Акция', en: 'Sale' }
const EVENT = { mn: 'Арга хэмжээ', ru: 'Мероприятие', en: 'Event' }

// shortcut: шошгыг түлхүүр үгээр таана, буруу таавал постын эхэнд тодорхой үг бичих эсвэл гараар оруулна
function guessCategory(text) {
  const t = text.toLowerCase()
  if (/сургалт|academy|академи|мастер.?класс/.test(t)) return TRAINING
  if (/хямдрал|%|урамшуулал|black friday|sale/.test(t)) return SALE
  if (/үзэсгэлэн|expo|арга хэмжээ|event|уулзалт/.test(t)) return EVENT
  return NEWS
}

function cut(text, max) {
  return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text
}

// Facebook пост → news.js-ийн мэдээний бүтэц (текст зөвхөн монголоор байдаг тул 3 хэлэнд ижил)
export function postToNews(post) {
  const lines = post.message
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
  const title = cut(lines[0], 90)
  const rest = lines.slice(1)
  const same = (v) => ({ mn: v, ru: v, en: v })
  return {
    slug: 'fb-' + post.id,
    // Монголын цагаар огноо
    date: new Date(post.created_time).toLocaleDateString('sv-SE', {
      timeZone: 'Asia/Ulaanbaatar',
    }),
    category: guessCategory(post.message),
    image: { src: post.full_picture, width: 1080, height: 1080 },
    title: same(title),
    excerpt: same(cut(rest.join(' ') || lines[0], 220)),
    body: same(rest.length ? rest : lines),
    link: post.permalink_url,
    published: true,
  }
}

async function fetchPage(token) {
  const url = `https://graph.facebook.com/v21.0/me/posts?fields=${FIELDS}&limit=12&access_token=${encodeURIComponent(token)}`
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } })
    if (!res.ok) {
      console.error('Facebook posts:', res.status, (await res.text()).slice(0, 200))
      return []
    }
    const { data = [] } = await res.json()
    // Зураггүй эсвэл текстгүй постыг (share, cover солих г.м.) алгасна
    return data.filter((p) => p.message && p.full_picture).map(postToNews)
  } catch (err) {
    console.error('Facebook posts:', err.message)
    return []
  }
}

export async function getFacebookNews() {
  // Хашилт, зай, "access_token": гэх мэт хамт хуулагдсан илүү тэмдэгтийг хаяж зөвхөн token-ийг авна
  const tokens = PAGES.map((p) => process.env[p.env]?.match(/EAA[A-Za-z0-9]+/)?.[0]).filter(Boolean)
  const lists = await Promise.all(tokens.map(fetchPage))
  return lists.flat()
}
