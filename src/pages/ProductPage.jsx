import {useMemo, useState, useEffect, useRef} from 'react'
import {useParams, Link} from 'react-router-dom'
import {Swiper, SwiperSlide} from 'swiper/react'
import {
  Navigation,
  Pagination,
  Keyboard,
  A11y
} from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import {
  ShoppingBag,
  Search,
  Truck,
  Gift,
  RefreshCcw,
  Leaf,
  Palette,
  CheckCircle,
  HandHeart,
  RulerDimensionLine
} from 'lucide-react'
import {useAppData} from '../context/AppDataContext'
import {useCart} from '../context/CartContext.jsx'
import {api} from '../services/api'
import SEO from '../components/seo/SEO.jsx'
import StructuredData from '../components/seo/StructuredData.jsx'
import BreadcrumbSchema from '../components/seo/BreadcrumbSchema.jsx'
import LoadingPage from '../components/ui/LoadingPage.jsx'
import NotFoundPage from '../components/ui/NotFoundPage.jsx'
import ErrorPage from '../components/ui/ErrorPage.jsx'
import "../styles/product.css"
import yarnHart from '../assets/yarn-heart.webp'

export default function ProductPage() {
  const {slug} = useParams()
  const {addToCart} = useCart()
  const {products, categories, loading, getMaterialBySlug} = useAppData()
  const [productResult, setProductResult] = useState(null)
  const [retryCount, setRetryCount] = useState(0)
  const [zoomOpen, setZoomOpen] = useState(false)
  const [zoomStartIndex, setZoomStartIndex] = useState(0)

  const [materialDetail, setMaterialDetail] = useState(null)
  const [showMessage, setShowMessage] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('opis')

  const zoomDialogRef = useRef(null)

  const cachedProduct = useMemo(() => {
    return products.find(
      item => item.slug === slug
    ) || null
  }, [products, slug])

  const product = cachedProduct || (
    productResult?.slug === slug
      ? productResult.product
      : null
  )

  useEffect(() => {
    if (!slug || loading) return

    if (cachedProduct) {
      setProductResult(null)
      return
    }

    let ignore = false

    async function loadProduct() {
      setProductResult(null)

      try {
        const data = await api.getProduct(slug)

        if (!ignore) {
          setProductResult({
            slug,
            product: data,
            error: null
          })
        }
      } catch (err) {
        if (!ignore) {
          setProductResult({
            slug,
            product: null,
            error: err
          })
        }
      }
    }

    loadProduct()

    return () => {
      ignore = true
    }
  }, [slug, loading, cachedProduct, retryCount])

  function handleAddToCart() {
    addToCart(product, quantity)
    setShowMessage(true)

    setTimeout(() => {
      setShowMessage(false)
    }, 3000)
  }

  if (
    loading ||
    (!cachedProduct && productResult?.slug !== slug)
  ) {
    return <LoadingPage message="Učitavanje proizvoda..."/>
  }

  if (!product && productResult?.error?.status === 404) {
    return (
      <NotFoundPage
        title="Proizvod nije pronađen"
        message="Traženi proizvod više nije dostupan u našoj ponudi."
      />
    )
  }

  if (!product) {
    return (
      <ErrorPage
        title="Greška pri učitavanju proizvoda"
        onRetry={() => {
          setProductResult(null)
          setRetryCount(prev => prev + 1)
        }}
      />
    )
  }

  const seoTitle =
    product.meta_title?.trim() ||
    product.name

  const seoDescription = (
    product.meta_description?.trim() ||
    product.short_description?.trim() ||
    `${product.name} – ručno izrađen proizvod iz Mohair Studio kolekcije.`
  ).replace(/\s+/g, ' ').trim()

  const category = categories.find(
    c => c.id === product.category_id
  )

  const images = product.images || []
  const mainImage =
    images.find(image => image.is_main) ||
    images[0] ||
    null

  const displayedImage =
    images.find(image => image.id === selectedImage?.id) ||
    mainImage

  function openZoomGallery() {
    if (!displayedImage || !zoomDialogRef.current) return

    const index = images.findIndex(
      image => image.id === displayedImage.id
    )

    setZoomStartIndex(Math.max(0, index))

    zoomDialogRef.current.showModal()
    setZoomOpen(true)
  }

  const tabs = [
    {
      id: 'opis',
      label: 'Opis',
      content:
        product.description ||
        'Opis proizvoda trenutno nije dostupan.',
    },
    {
      id: 'info',
      label: 'Dodatne informacije',
      content:
        materialDetail?.short_description ||
        product.additional_info ||
        'Svaki proizvod je ručno izrađen, pa su moguća blaga odstupanja.'
    },
    {
      id: 'care',
      label: 'Održavanje',
      content:
        materialDetail?.care_instructions ||
        'Preporučuje se ručno pranje u hladnoj vodi i sušenje na ravnoj površini.',
    },
  ]

  const activeContent = tabs.find((tab) => tab.id === activeTab)

  const productUrl =
    `https://mohair-studio.rs/proizvod/${encodeURIComponent(product.slug)}`

  const productPrice = Number(
    product.sale_price || product.price
  )

  const productCurrency = product.currency || 'RSD'

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',

    '@id': `${productUrl}#product`,
    name: product.name,
    description: product.short_description || product.description || undefined,
    url: productUrl,

    image: (product.images || [])
      .filter(image => image.image_path)
      .map(image =>
        new URL(image.image_path, productUrl).href
      ),

    sku: product.sku || undefined,
    material: product.material?.name || undefined,
    color: product.color || undefined,
    category: category?.name || undefined,

    brand: {
      '@type': 'Brand',
      name: 'Mohair Studio'
    },

    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: productCurrency,
      price: productPrice,
      availability: product.stock_quantity > 0 && product.is_available !== false
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',

      itemCondition: 'https://schema.org/NewCondition'
    }
  }

  return (
    <>
      <SEO
        title={seoTitle}
        description={seoDescription}
      />
      {Number.isFinite(productPrice) && productPrice > 0 && (
        <StructuredData data={productSchema}/>
      )}
      <BreadcrumbSchema
        items={[
          {name: 'Početna', path: '/'},
          {name: 'Prodavnica', path: '/prodavnica'},
          {
            name: product.name,
            path: `/proizvod/${product.slug}`
          }
        ]}
      />
      <nav className="breadcrumb">
        <Link to="/">Početna</Link>
        <span className="breadcrumb-separator">›</span>
        <Link to="/prodavnica">Prodavnica</Link>
        <span className="breadcrumb-separator">›</span>
        <span className="current">{product.name}</span>
      </nav>

      <main className="product-detail-page">
        <section className="product-detail-container">
          <div className="product-gallery">
            <div className="product-thumbnails">
              {images.map(image => (
                <button
                  key={image.id}
                  type="button"
                  className={`thumbnail-btn ${displayedImage?.id === image.id ? 'active' : ''}`}
                  onClick={() => setSelectedImage(image)}
                >
                  <img
                    src={image.image_path}
                    alt={image.alt_text || product.name}
                  />
                </button>
              ))}
            </div>

            <div className="product-main-image">
              {displayedImage && (
                <img
                  src={displayedImage.image_path}
                  alt={displayedImage.alt_text || product.name}
                />
              )}

              <button
                className="zoom-btn"
                type="button"
                aria-label="Uvećaj fotografiju"
                disabled={!displayedImage}
                onClick={openZoomGallery}
              >
                <Search size={18}/>
              </button>
            </div>
          </div>

          <div className="product-info">
            <span className="product-category">
              {category?.name || 'Proizvod'}
            </span>

            <h1>{product.name}</h1>

            <p className="product-price">
              {productPrice.toLocaleString('sr-RS')} {productCurrency}
            </p>

            <div className="product-line"/>

            <p className="product-description">
              {product.short_description
                ?.split(/\r?\n\s*\r?\n/)
                .filter(paragraph => paragraph.trim())
                .map((paragraph, index) => (
                  <p key={index}>{paragraph.trim()}</p>
                )) || 'Opis proizvoda trenutno nije dostupan.'}
            </p>

            <div className="product-specs">
              <div className="product-spec">
                <div className="spec-label">
                  <Leaf size={19}/>
                  <span>Materijal:</span>
                </div>

                {product.material ? (
                  <Link to={`/materijal/${product.material.slug}`}>
                    <strong>{product.material.name}</strong>
                  </Link>
                ) : (
                  <strong>—</strong>
                )}
              </div>

              <div className="product-spec">
                <div className="spec-label">
                  <Palette size={19}/>
                  <span>Boja:</span>
                </div>
                <strong>{product.color || '—'}</strong>
              </div>

              <div className="product-spec">
                <div className="spec-label">
                  <RulerDimensionLine size={19}/>
                  <span>Veličina:</span>
                </div>
                <strong>{product.age_group || '—'}</strong>
              </div>

              <div className="product-spec">
                <div className="spec-label">
                  <CheckCircle size={19}/>
                  <span>Dostupnost:</span>
                </div>
                <strong>
                  {product.stock_quantity > 0
                    ? 'Na stanju'
                    : 'Trenutno nije dostupno'}
                </strong>
              </div>

              <div className="product-spec">
                <div className="spec-label">
                  <HandHeart size={19}/>
                  <span>Izrada:</span>
                </div>
                <strong>Ručni rad</strong>
              </div>
            </div>

            <div className="product-actions">
              <div className="quantity-control">
                <button
                  type="button"
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={() => setQuantity(prev => prev + 1)}
                >
                  +
                </button>
              </div>

              <button
                className="add-to-cart-btn"
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock_quantity <= 0}
              >
                <ShoppingBag size={19}/>
                Dodaj u korpu
              </button>
            </div>

            <section className="info-strip">
              <div className="info-item">
                <div className="info-icon">
                  <Truck size={26} strokeWidth={1.8}/>
                </div>
                <div>
                  <h4>Besplatna dostava</h4>
                  <p>preko 5000 RSD</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">
                  <Gift size={26} strokeWidth={1.8}/>
                </div>
                <div>
                  <h4>Pažljivo pakovanje</h4>
                  <p>svakog proizvoda</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">
                  <RefreshCcw size={26} strokeWidth={1.8}/>
                </div>
                <div>
                  <h4>Mogućnost zamene</h4>
                  <p>u roku od 14 dana</p>
                </div>
              </div>
            </section>
          </div>
        </section>

        <section className="product-info-panel">
          <div className="product-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? 'active' : ''}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="product-info-content">
            {activeTab === 'care' ? (
              <ul className="product-care-list">
                {activeContent?.content
                  ?.split('.')
                  .map((item) => item.trim())
                  .filter(Boolean)
                  .map((item, index) => (
                    <li key={index}>{item}.</li>
                  ))}
              </ul>
            ) : (
              <p>{activeContent?.content}</p>
            )}

            <div className="handmade-note">
              <div className="handmade-icon">
                <img src={yarnHart} alt=""/>
              </div>

              <div>
                <h4>Ručni rad s ljubavlju</h4>
                <p>
                  Svaki komad je pažljivo i s ljubavlju napravljen u našem ateljeu.
                  Hvala što podržavate ručni rad. ♡
                </p>
              </div>
            </div>
          </div>
        </section>

        {showMessage && (
          <div className="cart-message">
            Proizvod je dodat u korpu
          </div>
        )}
      </main>
      <dialog
        ref={zoomDialogRef}
        className="product-zoom-dialog"
        aria-label="Galerija fotografija proizvoda"
        onClose={() => setZoomOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            zoomDialogRef.current?.close()
          }
        }}
      >
        <button
          type="button"
          className="product-zoom-close"
          aria-label="Zatvori galeriju"
          onClick={() => zoomDialogRef.current?.close()}
        >
          ×
        </button>

        {zoomOpen && (
          <Swiper
            className="product-zoom-swiper"
            modules={[Navigation, Pagination, Keyboard, A11y]}
            initialSlide={zoomStartIndex}
            slidesPerView={1}
            navigation={images.length > 1}
            pagination={{
              type: 'fraction'
            }}
            keyboard={{enabled: true}}
            onSlideChange={(swiper) => {
              const image = images[swiper.activeIndex]

              if (image) {
                setSelectedImage(image)
              }
            }}
          >
            {images.map(image => (
              <SwiperSlide key={image.id}>
                <img
                  src={image.image_path}
                  alt={image.alt_text || product.name}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </dialog>
    </>
  )
}