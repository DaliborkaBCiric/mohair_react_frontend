import Header from './Header.jsx'
import Footer from './Footer.jsx'
import CookieConsent from '../../components/banners/CookieConsent'

export default function MainLayout({children}) {
  return (
    <>
      <Header/>
      <main>{children}</main>
      <Footer/>
      <CookieConsent/>
    </>
  )
}