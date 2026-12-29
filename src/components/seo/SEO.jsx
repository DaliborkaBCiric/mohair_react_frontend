import {useEffect} from 'react'

const SITE_NAME = 'Mohair Studio'

const DEFAULT_TITLE = `${SITE_NAME} | Ručno pleteni proizvodi`

const DEFAULT_DESCRIPTION =
  'Mohair Studio – ručno pletena odeća, igračke, ćebad i poklon setovi od pažljivo odabranih prirodnih materijala.'

function setMetaDescription(content) {
  let meta = document.querySelector('meta[name="description"]')

  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'description'
    document.head.appendChild(meta)
  }

  meta.setAttribute('content', content)
}

export default function SEO({title, description}) {
  useEffect(() => {
    const pageTitle = title?.trim()
    const pageDescription = description?.trim()

    document.title = pageTitle
      ? pageTitle.includes(SITE_NAME)
        ? pageTitle
        : `${pageTitle} | ${SITE_NAME}`
      : DEFAULT_TITLE

    setMetaDescription(
      pageDescription || DEFAULT_DESCRIPTION
    )

    return () => {
      document.title = DEFAULT_TITLE
      setMetaDescription(DEFAULT_DESCRIPTION)
    }
  }, [title, description])

  return null
}