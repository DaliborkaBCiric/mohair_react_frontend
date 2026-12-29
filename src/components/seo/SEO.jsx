import {useEffect} from 'react'
import {useLocation} from 'react-router-dom'

const SITE_NAME = 'Mohair Studio'
const SITE_URL = 'https://mohair-studio.rs'

const DEFAULT_TITLE = `${SITE_NAME} | Ručno pleteni proizvodi`

const DEFAULT_DESCRIPTION =
  'Mohair Studio – ručno pletena odeća, igračke, ćebad i poklon setovi od pažljivo odabranih prirodnih materijala.'

function setMetaTag(name, content) {
  let meta = document.querySelector(`meta[name="${name}"]`)

  if (!meta) {
    meta = document.createElement('meta')
    meta.name = name
    document.head.appendChild(meta)
  }

  meta.setAttribute('content', content)
}

function setCanonical(href) {
  let link = document.querySelector('link[rel="canonical"]')

  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }

  link.setAttribute('href', href)
}

export default function SEO({
                              title,
                              description,
                              canonical,
                              noIndex = false
                            }) {
  const {pathname} = useLocation()

  useEffect(() => {
    const pageTitle = title?.trim()
    const pageDescription = description?.trim()

    const normalizedPath = pathname.replace(/\/+$/, '') || '/'

    const canonicalUrl = new URL(
      canonical || normalizedPath,
      SITE_URL
    ).href

    // Meta title
    document.title = pageTitle
      ? pageTitle.includes(SITE_NAME)
        ? pageTitle
        : `${pageTitle} | ${SITE_NAME}`
      : DEFAULT_TITLE

    // Meta description
    setMetaTag(
      'description',
      pageDescription || DEFAULT_DESCRIPTION
    )

    // Robots
    setMetaTag(
      'robots',
      noIndex ? 'noindex, follow' : 'index, follow'
    )

    // Canonical URL
    if (!noIndex) {
      setCanonical(canonicalUrl)
    } else {
      document.querySelector('link[rel="canonical"]')?.remove()
    }

    // Cleanup
    return () => {
      document.title = DEFAULT_TITLE

      setMetaTag('description', DEFAULT_DESCRIPTION)

      document.querySelector('link[rel="canonical"]')?.remove()
      document.querySelector('meta[name="robots"]')?.remove()
    }

  }, [title, description, canonical, noIndex, pathname])

  return null
}