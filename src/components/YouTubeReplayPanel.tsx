import { ArrowUpRight, Tv } from 'lucide-react';

const shortId='zbgNtC9Zj8g';
const shortUrl='https://www.youtube.com/shorts/'+shortId;
const embedUrl='https://www.youtube.com/embed/'+shortId+'?autoplay=1&mute=1&playsinline=1&rel=0';

export function YouTubeReplayPanel() {
  return <section className="tv-replay youtube-replay" aria-label="YouTube replay">
    <header className="tv-replay-header">
      <h2><Tv size={15}/> TV replay</h2>
      <a href={shortUrl} target="_blank" rel="noopener noreferrer">Open on YouTube <ArrowUpRight size={12}/></a>
    </header>
    <iframe className="youtube-player" title="Requested YouTube Short" src={embedUrl}
      referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>
    <p className="tv-replay-notice">The field demo runs separately from this video.</p>
  </section>;
}
