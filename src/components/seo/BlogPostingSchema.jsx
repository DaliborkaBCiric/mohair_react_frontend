import {SITE} from '../../confg/config.js'
import StructuredData from './StructuredData.jsx'

export default function BlogPostingSchema({post}) {
  if (!post) return null

  const postUrl =
    `${SITE.url}/blog/${encodeURIComponent(post.slug)}`

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${postUrl}#article`,

    headline: post.title,
    description: post.excerpt || undefined,
    url: postUrl,

    image: post.featured_image
      ? new URL(post.featured_image, postUrl).href
      : undefined,

    datePublished: post.published_at || undefined,
    inLanguage: 'sr',

    publisher: {
      '@type': 'Organization',
      '@id': `${SITE.url}/#organization`,
      name: SITE.name
    },

    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl
    }
  }

  return <StructuredData data={blogSchema}/>
}