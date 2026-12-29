const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000/api'

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message)

    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, options = {}) {
  const url = `${API_URL}${path}`

  let response

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error
    }

    throw new ApiError(
      'Nije moguće povezivanje sa serverom.'
    )
  }

  if (!response.ok) {
    throw new ApiError(
      `API greška: ${response.status}`,
      response.status
    )
  }

  return response.json()
}

export const api = {
  getProducts: () => request('/products'),
  getProduct: (slug) => request(`/products/${slug}`),
  getCategories: () => request('/categories'),
  getBlogCategories: () => request('/blog-categories'),
  getBlogPosts: () => request('/blog'),
  getBlogPost: (slug) => request(`/blog/${slug}`),
  getLatestBlogPosts: () => request('/blog?limit=5'),
  getPage: (slug) => request(`/${slug}`),
  getMaterials: () => request('/materials'),
  getMaterial: (slug) => request(`/materials/${slug}`),
  sendContact: (payload) =>
    request('/contact', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  sendOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  subscribeNewsletter: (email) =>
    request('/newsletter', {
      method: 'POST',
      body: JSON.stringify({email}),
    }),
  getSiteSettings: () => request('/site-settings'),
}