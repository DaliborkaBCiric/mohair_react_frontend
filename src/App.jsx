import {Routes, Route} from 'react-router-dom'
import ComingSoonPage from './pages/ComingSoonPage'
import MainLayout from './components/layout/MainLayout.jsx'
import LoadingPage from './components/ui/LoadingPage.jsx'
import NotFoundPage from './components/ui/NotFoundPage.jsx'
import SEO from './components/seo/SEO.jsx'
import HomePage from './pages/HomePage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import BlogPage from './pages/BlogPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import CartPage from './pages/CartPage.jsx'
import BlogPostPage from './pages/BlogPostPage.jsx'
import Collaborate from './pages/Collaborate.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderSuccess from './pages/OrderSuccess.jsx'
import StaticPage from './pages/StaticPage.jsx'
import MaterialsPage from './pages/MaterialsPage.jsx'
import MaterialDetailPage from './pages/MaterialDetailPage.jsx'
import {useState, useEffect} from 'react'
import {api} from './services/api'

export default function App() {
  const [comingSoon, setComingSoon] = useState(null)
  const STATIC_PAGES = [
    'politika-privatnosti',
    'uslovi-koriscenja',
    'dostava-i-placanje',
    'povrat-i-zamena'
  ]

  useEffect(() => {
    let active = true

    async function loadSettings() {
      try {
        const data = await api.getSiteSettings()

        if (active) {
          setComingSoon(data.coming_soon !== false)
        }
      } catch (error) {
        console.error('Greška pri učitavanju podešavanja:', error)

        if (active) {
          setComingSoon(true)
        }
      }
    }

    loadSettings()

    return () => {
      active = false
    }
  }, [])

  if (comingSoon === null) {
    return <LoadingPage/>
  }

  if (comingSoon) {
    return <ComingSoonPage/>
  }

  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<HomePage/>}/>
        <Route path="/prodavnica" element={<ShopPage/>}/>
        <Route path="/proizvod/:slug" element={<ProductPage/>}/>
        <Route path="/o-nama" element={<AboutPage/>}/>
        <Route path="/blog" element={<BlogPage/>}/>
        <Route path="/blog/:slug" element={<BlogPostPage/>}/>
        <Route path="/kontakt" element={<ContactPage/>}/>
        <Route
          path="/korpa"
          element={
            <>
              <SEO title="Korpa" noIndex/>
              <CartPage/>
            </>
          }
        />
        <Route
          path="/porucivanje"
          element={
            <>
              <SEO title="Poručivanje" noIndex/>
              <Checkout/>
            </>
          }
        />
        <Route
          path="/uspesna-kupovina"
          element={
            <>
              <SEO title="Uspešna kupovina" noIndex/>
              <OrderSuccess/>
            </>
          }
        />
        <Route path="/saradnja" element={<Collaborate/>}/>
        {STATIC_PAGES.map(slug => (
          <Route
            key={slug}
            path={`/${slug}`}
            element={<StaticPage slug={slug}/>}
          />
        ))}
        <Route path="/materijali" element={<MaterialsPage/>}/>
        <Route path="/materijal/:slug" element={<MaterialDetailPage/>}/>
        <Route path="*" element={<NotFoundPage/>}/>
      </Routes>
    </MainLayout>
  )
}
