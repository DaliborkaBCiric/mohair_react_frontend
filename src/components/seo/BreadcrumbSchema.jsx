import {SITE} from '../../confg/config.js'
import StructuredData from './StructuredData.jsx'

export default function BreadcrumbSchema({items = []}) {
  if (items.length < 2) return null

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',

    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.path, SITE.url).href
    }))
  }

  return <StructuredData data={breadcrumbSchema}/>
}