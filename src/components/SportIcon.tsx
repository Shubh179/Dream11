import type { Sport } from '../data/model';

export function SportIcon({sport,size=19}:{sport:Sport;size?:number}) {
  const shapes = {
    cricket:<><path d="m4 16 9-9 4 4-9 9H4zM15 5l3-3 4 4-3 3"/><circle cx="17" cy="18" r="2.4"/></>,
    football:<><circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.5 4h-5L8 11zM12 8V3m4 8 5-1m-6.5 5 2.5 4.5m-7.5-4.5L7 19.5M8 11l-5-1"/></>,
    basketball:<><circle cx="12" cy="12" r="9"/><path d="m6 5 13 13M5 18 18 5M4 10c5 0 10 5 10 10M10 4c0 5 5 10 10 10"/></>,
    badminton:<><path d="m8 16-3-3a2.8 2.8 0 0 0-4 4l3 3a2.8 2.8 0 0 0 4-4Zm0 0 13-5-8-8-8 10m3 3L17 7M9.5 7.5l7 7" transform="translate(1 0)"/></>,
    kabaddi:<><path d="M4 6h16v12H4zM12 6v12M8 6v12m8-12v12"/><circle cx="12" cy="12" r="2"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[sport]}</svg>;
}
