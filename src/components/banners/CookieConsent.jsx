import {useEffect, useState} from 'react'
import {Link} from 'react-router-dom'
import {Cookie} from 'lucide-react'
import {
  initAnalytics,
  disableAnalytics,
} from '../../services/analytics'

import '../../styles/cookie-consent.css'

const CONSENT_KEY = 'mohair_cookie_consent'

export default function CookieConsent() {
  const [consent, setConsent] = useState(() =>
    localStorage.getItem(CONSENT_KEY)
  )

  const [visible, setVisible] = useState(!consent)

  useEffect(() => {
    if (consent === 'granted') {
      initAnalytics()
    }
  }, [consent])

  useEffect(() => {
    const openSettings = () => setVisible(true)

    window.addEventListener(
      'open-cookie-settings',
      openSettings
    )

    return () => {
      window.removeEventListener(
        'open-cookie-settings',
        openSettings
      )
    }
  }, [])

  const handleConsent = (value) => {
    localStorage.setItem(CONSENT_KEY, value)

    if (value === 'denied') {
      disableAnalytics()

      if (consent === 'granted') {
        window.location.reload()
        return
      }
    }

    setConsent(value)
    setVisible(false)
  }

  if (!visible) return null

  return (
    <section
      className="cookie-consent"
      aria-labelledby="cookie-consent-title"
    >
      <div className="cookie-consent-header">
        <Cookie size={26}/>

        <h3 id="cookie-consent-title">
          Podešavanja kolačića
        </h3>
      </div>

      <p>
        Koristimo neophodne kolačiće za funkcionisanje
        prodavnice i, uz vašu saglasnost, analitičke
        kolačiće za unapređenje našeg sajta.
      </p>

      <Link
        to="/politika-privatnosti"
        className="cookie-privacy-link"
      >
        Politika privatnosti
      </Link>

      <div className="cookie-consent-actions">
        <button
          type="button"
          onClick={() => handleConsent('denied')}
        >
          Samo neophodni
        </button>

        <button
          type="button"
          onClick={() => handleConsent('granted')}
        >
          Prihvati sve
        </button>
      </div>
    </section>
  )
}