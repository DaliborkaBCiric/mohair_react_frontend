import Header from './Header.jsx'
import Footer from './Footer.jsx'
import ScrollToTop from './ScrollToTop.jsx'
import CookieConsent from '../../components/banners/CookieConsent'

export default function MainLayout({children}) {
  return (
    <>
      <ScrollToTop/>
      <Header/>
      <main>{children}</main>
      <Footer/>
      <CookieConsent/>
    </>
  )
}