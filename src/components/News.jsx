import { useEffect, useState } from 'react'
import { Clock, ExternalLink, Newspaper, RefreshCw } from 'lucide-react'
import EmptyState from './EmptyState'
import { getLatestWorldCupNews } from '../services/newsApi'

const formatNewsDate = (value) => {
  if (!value) return 'Latest'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Latest'
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function News() {
  const [newsState, setNewsState] = useState({
    items: [],
    source: 'loading',
    error: '',
    loading: true,
  })

  const loadNews = async () => {
    setNewsState((current) => ({ ...current, loading: true }))
    const result = await getLatestWorldCupNews()
    setNewsState({ ...result, loading: false })
  }

  useEffect(() => {
    let active = true

    getLatestWorldCupNews().then((result) => {
      if (active) {
        setNewsState({ ...result, loading: false })
      }
    })

    return () => {
      active = false
    }
  }, [])

  const leadStory = newsState.items[0]
  const otherStories = newsState.items.slice(1)

  return (
    <section className="section-stack">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Latest coverage</p>
          <h2>News</h2>
        </div>
        <button className="secondary-button" type="button" onClick={loadNews} disabled={newsState.loading}>
          <RefreshCw className={newsState.loading ? 'spin' : ''} size={16} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {newsState.source === 'fallback' && (
        <div className="fallback-notice news-notice">
          <strong>News feed fallback</strong>
          <span>{newsState.error}</span>
        </div>
      )}

      {leadStory ? (
        <>
          <article className="news-lead">
            <div className="news-source-mark">
              <Newspaper size={26} aria-hidden="true" />
            </div>
            <div>
              <div className="news-meta">
                <span>{leadStory.source}</span>
                <span>
                  <Clock size={15} aria-hidden="true" />
                  {formatNewsDate(leadStory.publishedAt)}
                </span>
              </div>
              <h3>{leadStory.title}</h3>
              <p>{leadStory.excerpt}</p>
              <a className="primary-button news-link" href={leadStory.url} target="_blank" rel="noreferrer">
                Read story
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </div>
          </article>

          <div className="news-grid">
            {otherStories.map((story) => (
              <article className="news-card" key={story.id}>
                <div className="news-meta">
                  <span>{story.source}</span>
                  <span>{formatNewsDate(story.publishedAt)}</span>
                </div>
                <h3>{story.title}</h3>
                <p>{story.excerpt}</p>
                <a className="inline-link" href={story.url} target="_blank" rel="noreferrer">
                  Open
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </>
      ) : (
        <EmptyState title="News is loading" message="The latest World Cup stories will appear here shortly." />
      )}
    </section>
  )
}

export default News
