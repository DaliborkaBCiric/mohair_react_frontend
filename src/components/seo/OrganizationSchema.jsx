import { SITE } from '../../confg/config.js'
import StructuredData from './StructuredData.jsx'

export default function OrganizationSchema() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    '@id': `${SITE.url}/#organization`,

    name: SITE.name,
    url: SITE.url,
    logo: new URL(SITE.logo, SITE.url).href,
    description: SITE.description,

    email: SITE.email,
    telephone: SITE.phone,

    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.city,
      addressCountry: SITE.countryCode
    },

    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE.phone,
      email: SITE.email,
      contactType: 'customer service',
      availableLanguage: 'Serbian'
    },

    sameAs: Object.values(SITE.socials).filter(Boolean)
  }

  return <StructuredData data={organizationSchema} />
}