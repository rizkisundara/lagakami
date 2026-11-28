import { DirectoryHeader } from './directory-header'

export default function TournamentLoading() {
  return (
    <div className="rally-directory">
      <DirectoryHeader />
      <div className="rally-wrap rally-directory-content" role="status">
        <span className="sr-only">Memuat turnamen</span>
        <div className="rally-directory-loading" aria-hidden="true">
          <div className="rally-card rally-skeleton rally-skeleton-bars"><span /></div>
          <div className="rally-directory-grid">
            {[0, 1, 2].map(card => (
              <div className="rally-card rally-directory-card" key={card}>
                <div className="rally-directory-poster rally-directory-poster-placeholder" />
                <div className="rally-skeleton rally-skeleton-bars"><span /><span /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
