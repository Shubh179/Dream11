export function YouTubeReplayPanel({videoId, title}:{videoId:string;title:string}) {
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&playsinline=1&rel=0`;

  return <iframe className="youtube-player" title={title} src={embedUrl}
    referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>;
}
