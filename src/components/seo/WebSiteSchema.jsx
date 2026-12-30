import { SITE } from '../../confg/config.js'
import StructuredData from './StructuredData.jsx'

export default function WebSiteSchema() {
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,

    name: SITE.name,
    url: `${SITE.url}/`,
    description: SITE.description,
    inLanguage: 'sr',

    publisher: {
      '@id': `${SITE.url}/#organization`
    }
  }

  return <StructuredData data={websiteSchema} />
}