import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../services/api'
import SEO from '../components/seo/SEO.jsx'
import LoadingPage from "../components/ui/LoadingPage.jsx";
import '../styles/static-page.css'

const PAGE_DESCRIPTIONS = {
	'politika-privatnosti':
		'Saznajte kako Mohair Studio prikuplja, koristi i štiti vaše lične podatke prilikom korišćenja sajta.',

	'uslovi-koriscenja':
		'Informišite se o uslovima korišćenja Mohair Studio sajta, kupovini proizvoda i pravima korisnika.',

	'dostava-i-placanje':
		'Saznajte više o načinima plaćanja, troškovima dostave i rokovima isporuke Mohair Studio proizvoda.',

	'povrat-i-zamena':
		'Informacije o uslovima povrata i zamene proizvoda kupljenih u Mohair Studio internet prodavnici.'
}

export default function StaticPage() {
	const { slug } = useParams()

	const [page, setPage] = useState(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState(false)
	const [loadedSlug, setLoadedSlug] = useState(null)

	useEffect(() => {
		let ignore = false

		async function loadPage() {
			try {
				setLoading(true)
				setError(false)
				setPage(null)

				const data = await api.getPage(slug)

				if (!ignore) {
					setPage(data)
				}
			} catch (err) {
				if (!ignore) {
					console.error(err)
					setError(true)
					setPage(null)
				}
			} finally {
				if (!ignore) {
					setLoadedSlug(slug)
					setLoading(false)
				}
			}
		}

		loadPage()

		return () => {
			ignore = true
		}
	}, [slug])

	if (loading || loadedSlug !== slug) {
		return (
			<main className="static-page">
				<div className="container">
					<LoadingPage />
				</div>
			</main>
		)
	}

	if (error || !page) {
		return (
			<main className="static-page">
				<div className="container">
					<h1>Stranica nije pronađena</h1>
					<p>Tražena stranica trenutno nije dostupna.</p>
				</div>
			</main>
		)
	}

	const seoTitle =
		page.meta_title?.trim() ||
		page.title

	const seoDescription =
		page.meta_description?.trim() ||
		PAGE_DESCRIPTIONS[slug] ||
		`${page.title} – informacije za korisnike Mohair Studio sajta.`

	return (
		<main className="static-page">
			<SEO
				title={seoTitle}
				description={seoDescription}
			/>
			<section className="static-page-hero">
				<div className="container">
					<span className="static-page-eyebrow">Mohair Studio</span>
					<h1>{page.title}</h1>
				</div>
			</section>

			<section className="static-page-content">
				<div className="container static-page-container">
					<div
						className="static-page-body"
						dangerouslySetInnerHTML={{ __html: page.content }}
					/>
				</div>
			</section>
		</main>
	)
}