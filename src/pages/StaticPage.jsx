import {useEffect, useState} from 'react'
import {api} from '../services/api'
import SEO from '../components/seo/SEO.jsx'
import LoadingPage from '../components/ui/LoadingPage.jsx'
import NotFoundPage from '../components/ui/NotFoundPage.jsx'
import ErrorPage from '../components/ui/ErrorPage.jsx'
import '../styles/static-page.css'

const PAGE_DESCRIPTIONS = {
  'politika-privatnosti':
    'Saznajte kako Mohair Studio prikuplja, koristi i štiti vaše lične podatke prilikom korišćenja sajta.',

  'uslovi-koriscenja':
    'Informišite se o uslovima korišćenja Mohair Studio sajta, kupovini proizvoda i pravima korisnika.',

  'dostava-i-placanje':
    'Saznajte više o načinima plaćanja, troškovima dostave i rokovima isporuke Mohair Studio proizvoda.',

  'povrat-i-zamena':
    'Informacije o uslovima povrata i zamene proizvoda kupljenih u Mohair Studio internet prodavnici.'
}

export default function StaticPage({slug}) {
  const [page, setPage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [loadedSlug, setLoadedSlug] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let ignore = false

    async function loadPage() {
      try {
        setLoading(true)
        setError(null)
        setPage(null)

        const data = await api.getPage(slug)

        if (!ignore) {
          setPage(data)
        }
      } catch (err) {
        if (!ignore) {
          setError(err)
          setPage(null)
        }
      } finally {
        if (!ignore) {
          setLoadedSlug(slug)
          setLoading(false)
        }
      }
    }

    loadPage()

    return () => {
      ignore = true
    }
  }, [slug, retryCount])

  if (loading || loadedSlug !== slug) {
    return <LoadingPage/>
  }

  if (error?.status === 404) {
    return <NotFoundPage/>
  }

  if (error || !page) {
    return (
      <ErrorPage
        title="Greška pri učitavanju stranice"
        onRetry={() => {
          setLoading(true)
          setRetryCount(prev => prev + 1)
        }}
      />
    )
  }

  if (error || !page) {
    return (
      <main className="static-page">
        <div className="container">
          <h1>Stranica nije pronađena</h1>
          <p>Tražena stranica trenutno nije dostupna.</p>
        </div>
      </main>
    )
  }

  const seoTitle =
    page.meta_title?.trim() ||
    page.title

  const seoDescription =
    page.meta_description?.trim() ||
    PAGE_DESCRIPTIONS[slug] ||
    `${page.title} – informacije za korisnike Mohair Studio sajta.`

  return (
    <main className="static-page">
      <SEO
        title={seoTitle}
        description={seoDescription}
      />
      <section className="static-page-hero">
        <div className="container">
          <span className="static-page-eyebrow">Mohair Studio</span>
          <h1>{page.title}</h1>
        </div>
      </section>

      <section className="static-page-content">
        <div className="container static-page-container">
          <div
            className="static-page-body"
            dangerouslySetInnerHTML={{__html: page.content}}
          />
        </div>
      </section>
    </main>
  )
}