import '../../styles/loading.css'

export default function LoadingPage({
                                      message = 'Učitavanje...',
                                      fullPage = true
                                    }) {
  return (
    <div
      className={`loading-wrapper ${
        fullPage ? 'loading-full-page' : 'loading-inline'
      }`}
      role="status"
    >
      <div className="loading-spinner" aria-hidden="true">
        <span>♡</span>
      </div>

      {fullPage && (
        <div className="loading-brand">
          Mohair Studio
        </div>
      )}

      <p className="loading-message">
        {message}
      </p>
    </div>
  )
}