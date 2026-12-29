import {Link} from 'react-router-dom'
import {CircleAlert, RefreshCw} from 'lucide-react'
import '../../styles/error-page.css'

export default function ErrorPage({
                                    title = 'Nešto je pošlo po zlu',
                                    message = 'Trenutno nismo u mogućnosti da učitamo sadržaj. Molimo vas pokušajte ponovo.',
                                    onRetry
                                  }) {
  function handleRetry() {
    if (onRetry) {
      onRetry()
    } else {
      window.location.reload()
    }
  }

  return (
    <main className="error-page">
      <div className="error-page-content">
        <div className="error-page-icon">
          <CircleAlert
            size={64}
            strokeWidth={1.2}
            aria-hidden="true"
          />
        </div>

        <h1>{title}</h1>

        <div className="error-page-divider">
          ♡
        </div>

        <p role="alert">{message}</p>

        <div className="error-page-actions">
          <button
            type="button"
            className="error-page-primary"
            onClick={handleRetry}
          >
            <RefreshCw size={17}/>
            Pokušaj ponovo
          </button>

          <Link
            to="/"
            className="error-page-secondary"
          >
            Nazad na početnu
          </Link>
        </div>
      </div>
    </main>
  )
}