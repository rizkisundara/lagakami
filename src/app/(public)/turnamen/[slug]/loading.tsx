import './match-center.css'

export default function TournamentDetailLoading() {
  return (
    <div className="mc" role="status">
      <span className="sr-only">Memuat detail turnamen</span>
      <div className="mc-hero" aria-hidden="true">
        <div className="mc-wrap mc-hero-copy rally-skeleton-bars">
          <span /><span className="mc-loading-title" /><span />
        </div>
      </div>
      <div className="mc-wrap mc-content mc-stack" aria-hidden="true">
        <div className="mc-card rally-skeleton-bars"><span /><span /></div>
        <div className="mc-overview">
          <div className="mc-card rally-skeleton-bars"><span /><span /></div>
          <div className="mc-card rally-skeleton-bars"><span /><span /></div>
        </div>
      </div>
    </div>
  )
}
