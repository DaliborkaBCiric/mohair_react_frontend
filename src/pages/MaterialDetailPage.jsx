import {useEffect, useState} from 'react'
import {Link, useParams} from 'react-router-dom'
import * as Icons from 'lucide-react'
import {api} from '../services/api'
import SEO from '../components/seo/SEO.jsx'
import BreadcrumbSchema from '../components/seo/BreadcrumbSchema.jsx'
import '../styles/material-detail.css'
import LoadingPage from '../components/ui/LoadingPage.jsx'
import NotFoundPage from '../components/ui/NotFoundPage.jsx'
import ErrorPage from '../components/ui/ErrorPage.jsx'

export default function MaterialDetailPage() {
  const {slug} = useParams()

  const [material, setMaterial] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [loadedSlug, setLoadedSlug] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  const careItems = material?.care_instructions
    ? material.care_instructions
      .split('.')
      .map((item) => item.trim())
      .filter(Boolean)
    : []

  const idealForItems = material?.ideal_for
    ? material.ideal_for
      .split(',')
      .map((item) => item.trim().replace(/\.$/, ''))
      .filter(Boolean)
    : []

  useEffect(() => {
    if (!slug) return

    let ignore = false

    async function loadMaterial() {
      try {
        setLoading(true)
        setError(null)
        setMaterial(null)

        const data = await api.getMaterial(slug)

        if (!ignore) {
          setMaterial(data)
        }
      } catch (err) {
        if (!ignore) {
          setError(err)
          setMaterial(null)
        }
      } finally {
        if (!ignore) {
          setLoadedSlug(slug)
          setLoading(false)
        }
      }
    }

    loadMaterial()

    return () => {
      ignore = true
    }
  }, [slug, retryCount])

  if (loading || loadedSlug !== slug) {
    return <LoadingPage message="Učitavanje materijala..."/>
  }

  if (error?.status === 404) {
    return (
      <NotFoundPage
        title="Materijal nije pronađen"
        message="Traženi materijal više nije dostupan na Mohair Studio sajtu."
      />
    )
  }

  if (error || !material) {
    return (
      <ErrorPage
        title="Greška pri učitavanju materijala"
        onRetry={() => {
          setLoading(true)
          setRetryCount(prev => prev + 1)
        }}
      />
    )
  }

  const seoTitle =
    material.meta_title?.trim() ||
    `${material.name} – Svojstva i održavanje`

  const seoDescription = (
    material.meta_description?.trim() ||
    material.short_description?.trim() ||
    `Saznajte više o materijalu ${material.name}, njegovim svojstvima i pravilnom održavanju.`
  ).replace(/\s+/g, ' ').trim()

  return (
    <main className="material-detail-page">
      <SEO
        title={seoTitle}
        description={seoDescription}
      />
      <BreadcrumbSchema
        items={[
          {name: 'Početna', path: '/'},
          {name: 'Materijali', path: '/materijali'},
          {
            name: material.name,
            path: `/materijal/${material.slug}`
          }
        ]}
      />
      <section className="material-detail container">
        <nav className="material-breadcrumb">
          <Link to="/">Početna</Link>
          <span>›</span>
          <Link to="/materijali">Materijali</Link>
          <span>›</span>
          <span>{material.name}</span>
        </nav>

        <div className="material-detail-grid">
          <div className="material-detail-image">
            <img src={material.featured_image} alt={material.name}/>
          </div>

          <div className="material-detail-content">
            <h1>{material.name}</h1>

            <div className="material-title-divider">
              <span/>
              <small>♡</small>
              <span/>
            </div>

            <p className="material-description">
              {material.description}
            </p>

            <div className="material-features-grid">
              {material.features?.map((feature) => {
                const Icon = Icons[feature.icon] || Icons.Sparkles

                return (
                  <div className="material-feature" key={feature.id}>
                    <Icon size={32} strokeWidth={1.4}/>

                    <div>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>
      <section className="material-info-section">
        <div className="material-care">
          <h2>Nega</h2>

          <div className="care-list">
            {careItems.map((item, index) => (
              <div className="care-item" key={index}>
                <span>{index + 1}</span>
                <p>{item}.</p>
              </div>
            ))}
          </div>
        </div>

        <div className="material-ideal">
          <h2>Idealno za</h2>

          <ul>
            {idealForItems.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div
          className="material-info-image"
          style={{
            backgroundImage: `
        linear-gradient(
          90deg,
          rgba(255, 250, 247, 0.7) 0%,
          rgba(255, 250, 247, 0) 35%
        ),
        url(${material.material_products_image})
      `
          }}
        />
      </section>
      <section className="material-products-banner">
        <div className="material-products-image"/>

        <div className="material-products-content">
          <div className="material-products-heart">♡</div>

          <h2>Zašto {material.name}?</h2>

          <p>
            {material.adventages}
          </p>

          <Link to="/prodavnica?material=mohair" className="material-products-btn">
            Pogledajte proizvode od mohaira
          </Link>
        </div>
      </section>
    </main>
  )
}