const NEWS_FEED_URL = import.meta.env.VITE_WORLD_CUP_NEWS_FEED_URL || '/api/news/world-cup-2026'

const fallbackNews = [
  {
    id: 'fifa-world-cup-news',
    title: 'FIFA World Cup 2026 official news',
    source: 'FIFA',
    url: 'https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles',
    publishedAt: '',
    excerpt: 'Official tournament stories, host-city updates, and competition announcements.',
  },
  {
    id: 'espn-world-cup-news',
    title: 'World Cup coverage',
    source: 'ESPN',
    url: 'https://www.espn.com/soccer/league/_/name/fifa.world',
    publishedAt: '',
    excerpt: 'Scores, analysis, and reporting from the international football desk.',
  },
  {
    id: 'bbc-world-cup-news',
    title: 'Football news',
    source: 'BBC Sport',
    url: 'https://www.bbc.com/sport/football',
    publishedAt: '',
    excerpt: 'Global football reporting with tournament context and matchday coverage.',
  },
]

const stripHtml = (value = '') => {
  const doc = new DOMParser().parseFromString(value, 'text/html')
  return doc.body.textContent?.replace(/\s+/g, ' ').trim() || ''
}

const splitGoogleNewsTitle = (title = '') => {
  const parts = title.split(' - ')

  if (parts.length < 2) {
    return { title, source: 'News' }
  }

  return {
    title: parts.slice(0, -1).join(' - '),
    source: parts.at(-1),
  }
}

const parseNewsFeed = (xmlText) => {
  const xml = new DOMParser().parseFromString(xmlText, 'text/xml')

  if (xml.querySelector('parsererror')) {
    throw new Error('News feed could not be parsed.')
  }

  return Array.from(xml.querySelectorAll('item'))
    .slice(0, 12)
    .map((item, index) => {
      const rawTitle = item.querySelector('title')?.textContent || 'World Cup update'
      const { title, source } = splitGoogleNewsTitle(rawTitle)
      const url = item.querySelector('link')?.textContent || ''
      const publishedAt = item.querySelector('pubDate')?.textContent || ''
      const excerpt = stripHtml(item.querySelector('description')?.textContent || '')

      return {
        id: item.querySelector('guid')?.textContent || url || `news-${index}`,
        title,
        source,
        url,
        publishedAt,
        excerpt,
      }
    })
}

export const getLatestWorldCupNews = async () => {
  try {
    const response = await fetch(NEWS_FEED_URL)

    if (!response.ok) {
      throw new Error(`News feed returned ${response.status}`)
    }

    const items = parseNewsFeed(await response.text())

    if (!items.length) {
      throw new Error('News feed was empty.')
    }

    return { items, source: 'live', error: '' }
  } catch (error) {
    return { items: fallbackNews, source: 'fallback', error: error.message }
  }
}
