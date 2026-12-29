import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { AppDataProvider } from './context/AppDataContext.jsx'
import ScrollToTop from './components/layout/ScrollToTop.jsx'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ScrollToTop />

      <CartProvider>
        <AppDataProvider>
          <App />
        </AppDataProvider>
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>
)
