import { useId } from 'react';
import { fieldMovements } from '../analysis/snapshot';
import type { Frame, Player, Sport } from '../data/model';

function Surface({sport,uid}:{sport:Sport;uid:string}) {
  if(sport==='cricket') return <>
    <defs>
      <clipPath id={uid+'-oval'}><ellipse cx="385" cy="250" rx="321" ry="207"/></clipPath>
      <radialGradient id={uid+'-grass'}><stop stopColor="#194f3e"/><stop offset="1" stopColor="#102e28"/></radialGradient>
      <pattern id={uid+'-mow'} width="68" height="68" patternUnits="userSpaceOnUse" patternTransform="rotate(22)"><rect width="32" height="68" fill="#9feabe" opacity=".055"/></pattern>
    </defs>
    <ellipse cx="385" cy="250" rx="334" ry="220" fill="#0d201f" stroke="#214039"/>
    <ellipse cx="385" cy="250" rx="321" ry="207" fill={`url(#${uid}-grass)`} stroke="#5eae8d" strokeWidth="1.2"/>
    <rect width="770" height="500" fill={`url(#${uid}-mow)`} clipPath={`url(#${uid}-oval)`}/>
    <ellipse cx="385" cy="250" rx="307" ry="193" fill="none" stroke="#75ac96" strokeOpacity=".28"/>
    <ellipse cx="385" cy="250" rx="158" ry="117" fill="none" stroke="#addbc2" strokeOpacity=".45" strokeDasharray="5 7"/>
    <path d="M385 54V446" stroke="#a5cab7" opacity=".26" strokeDasharray="5 7"/>
    <text className="surface-label" x="169" y="335">OFF SIDE</text><text className="surface-label" x="605" y="335">LEG SIDE</text>
    <rect x="368" y="169" width="34" height="145" rx="3" fill="#8f7f57" opacity=".85"/>
    <path d="M368 181h34m-34 121h34m-29-127v12m24-12v12m-24 109v12m24-12v12" stroke="#eee4bc" strokeOpacity=".8"/>
    <path d="M381 176h8m-8 130h8" stroke="#fff0bc" strokeWidth="2"/>
  </>;
  if(sport==='football') return <>
    <rect x="25" y="43" width="720" height="414" rx="10" fill="#144238"/>
    {Array.from({length:12},(_,i)=><rect key={i} x={32+i*59} y="52" width="59" height="396" fill={i%2?'#ffffff0a':'#0000000a'}/>)}
    <g className="markings"><rect x="35" y="52" width="700" height="396"/><path d="M385 52V448M35 148h108v204H35m700-204H627v204h108M35 203h40v94H35m700-94h-40v94h40M35 227H21v46h14m700-46h14v46h-14M143 214a50 50 0 0 1 0 72m484-72a50 50 0 0 0 0 72"/><circle cx="385" cy="250" r="55"/><circle cx="385" cy="250" r="2"/><circle cx="108" cy="250" r="2"/><circle cx="662" cy="250" r="2"/></g>
  </>;
  if(sport==='basketball') return <>
    <rect x="29" y="48" width="712" height="404" rx="9" fill="#734b38"/>
    {Array.from({length:24},(_,i)=><rect key={i} x={30+i*29.6} y="52" width="29.6" height="396" fill={i%2?'#ffffff0c':'#00000009'}/>)}
    <g className="markings"><rect x="35" y="58" width="700" height="384"/><path d="M385 58v384M35 185h142v130H35m700-130H593v130h142M35 90h74a177 177 0 0 1 0 320H35m700-320h-74a177 177 0 0 0 0 320h74m-680-181v42m660-42v42"/><circle cx="385" cy="250" r="46"/><circle cx="177" cy="250" r="42"/><circle cx="593" cy="250" r="42"/><circle cx="70" cy="250" r="10"/><circle cx="700" cy="250" r="10"/></g>
  </>;
  if(sport==='badminton') return <>
    <rect x="55" y="83" width="660" height="334" rx="11" fill="#154955"/>
    <rect x="79" y="106" width="612" height="288" fill="#21616b"/>
    <path d="M292 106h186v288H292z" fill="#ffffff0b"/>
    <g className="markings"><rect x="79" y="106" width="612" height="288"/><path d="M79 133h612M79 367h612M114 106v288m542-288v288M292 106v288m186-288v288M79 250h213m186 0h213"/><path className="net" d="M385 85v330"/></g>
    <text className="surface-label" x="187" y="457">REAR COURT</text><text className="surface-label" x="385" y="457">NET</text><text className="surface-label" x="583" y="457">REAR COURT</text>
  </>;
  return <>
    <rect x="40" y="52" width="690" height="396" rx="10" fill="#513b67"/><rect x="47" y="59" width="338" height="382" fill="#534073"/><rect x="385" y="59" width="338" height="382" fill="#563651"/>
    <g className="markings"><rect x="48" y="61" width="674" height="378"/><path d="M385 61v378M48 100h674M48 400h674M261 61v378m248-378v378"/><path d="M209 61v378m352-378v378" strokeDasharray="5 6"/></g>
    <text className="surface-label" x="209" y="465">BONUS</text><text className="surface-label" x="261" y="465">BAULK</text><text className="surface-label" x="385" y="465">MIDLINE</text><text className="surface-label" x="509" y="465">BAULK</text><text className="surface-label" x="561" y="465">BONUS</text>
  </>;
}

export function SurfacePreview({sport,frame}:{sport:Sport;frame:Frame}) {
  const uid=useId();
  return <svg className="surface-preview" viewBox="0 0 770 500" aria-hidden="true">
    <Surface sport={sport} uid={uid}/>
    {frame.players.map(p=><circle key={p.id} cx={p.x} cy={p.y} r="9" fill={p.team===0?'#a3f6db':'#ffbc8c'} stroke="#182322" strokeWidth="3"/>)}
  </svg>;
}

function TeamShape({sport,frame}:{sport:Sport;frame:Frame}) {
  const home=frame.players.filter(p=>p.team===0);
  let lines:Player[][]=[];
  if(sport==='football') {
    const back=home.filter(p=>['LB','CB','RB'].includes(p.role));
    const midfield=home.filter(p=>['CM','DM','LWB','RWB'].includes(p.role));
    const forwards=home.filter(p=>['LW','ST','RW','AM'].includes(p.role));
    lines=frame.shape.startsWith('4-2-3-1')
      ? [back,midfield,forwards.filter(p=>p.role!=='ST')]
      : [back,midfield,forwards];
  }
  if(sport==='basketball'&&frame.shape.startsWith('2-3')) {
    const defence=frame.players.filter(p=>p.team===1);
    lines=[defence.filter(p=>p.role.includes('high')),defence.filter(p=>!p.role.includes('high'))];
  }
  if(sport==='badminton'&&home.length===2) lines=[home];
  if(sport==='kabaddi') lines=[home];
  return <g className="team-shape">
    {lines.filter(line=>line.length>1).map(line=><polyline key={line[0].id}
      points={line.slice().sort((a,b)=>a.y-b.y).map(p=>p.x+','+p.y).join(' ')}/>)}
  </g>;
}

export function Arena({sport,frame,previous,selected,onSelect}:{sport:Sport;frame:Frame;previous:Frame;selected:string|null;onSelect?:(player:Player,anchor:HTMLButtonElement)=>void}) {
  const uid=useId();
  const movements=fieldMovements(frame,previous);
  const Marker=onSelect?'button':'span';
  return <div className="arena" data-sport={sport}>
    <svg viewBox="0 0 770 500" className="surface" aria-hidden="true">
      <defs><marker id={uid+'-arrow'} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 7 3.5 0 7Z" fill="#c1abff"/></marker></defs>
      <Surface sport={sport} uid={uid}/>
      <TeamShape sport={sport} frame={frame}/>
      {movements.map(({from,to})=><g className="movement-trail" key={to.id}>
        <line x1={from.x} y1={from.y} x2={to.x-(to.x-from.x)*.23} y2={to.y-(to.y-from.y)*.23} stroke="#d3bbff" strokeWidth="2" opacity=".9" strokeDasharray="5 5" markerEnd={`url(#${uid}-arrow)`}/>
        <circle className="movement-ring" cx={from.x} cy={from.y} r="15" fill="none" stroke="#d3bbff" opacity=".7" strokeDasharray="4 4"/>
        {sport==='cricket'&&<text className="movement-origin" x={from.x} y={from.y-20}>Was {from.role}</text>}
      </g>)}
    </svg>
    {frame.players.map(p=><Marker key={p.id} id={`player-marker-${p.id}`} className={`marker team-${p.team} ${selected===p.id?'selected':''} ${movements.some(m=>m.to.id===p.id)?'moved':''}`}
      style={{left:p.x/770*100+'%',top:p.y/500*100+'%'}} onClick={onSelect ? event=>{if(event.currentTarget instanceof HTMLButtonElement) onSelect(p,event.currentTarget);} : undefined} aria-label={`${p.name}, ${p.role}`} role={onSelect?undefined:'img'} aria-haspopup={onSelect?'dialog':undefined} aria-expanded={onSelect?p.id===selected:undefined} aria-controls={p.id===selected?'player-profile':undefined} title={`${p.name} · ${p.role}`}>
      <span className="marker-disc">{p.number}</span>
      <span className="marker-label">{p.shortName ?? p.name.replace(/ III$/, '').split(' ').at(-1)}<small>{p.role.split(' · ')[0]}</small></span>
    </Marker>)}
  </div>;
}
