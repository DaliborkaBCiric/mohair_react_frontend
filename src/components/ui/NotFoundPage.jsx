import { Link } from 'react-router-dom'
import SEO from '../seo/SEO.jsx'
import '../../styles/not-found.css'

export default function NotFoundPage({
                                       title = 'Stranica nije pronađena',
                                       message = 'Izgleda da stranica koju tražite više nije dostupna ili je promenila adresu.'
                                     }) {
  return (
    <main className="not-found-page">
      <SEO
        title={title}
        description={message}
        noIndex
      />

      <div className="not-found-content">
        <span className="not-found-brand">
          Mohair Studio
        </span>

        <div className="not-found-code">404</div>

        <h1>{title}</h1>

        <div className="not-found-divider">
          ♡
        </div>

        <p>{message}</p>

        <div className="not-found-actions">
          <Link to="/" className="not-found-primary">
            Nazad na početnu
          </Link>

          <Link to="/prodavnica" className="not-found-secondary">
            Pogledaj ponudu
          </Link>
        </div>
      </div>
    </main>
  )
}