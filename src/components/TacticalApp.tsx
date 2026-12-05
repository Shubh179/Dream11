'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Crosshair, GitBranch, List, Maximize, Minimize, Pause, Play, RotateCcw, SlidersHorizontal, Sparkles, Users, X } from 'lucide-react';
import { analyzers, type Snapshot } from '../analysis/engine';
import { fieldMovements } from '../analysis/snapshot';
import { catalog, sports } from '../data/catalog';
import type { Player, Scenario, Sport } from '../data/model';
import { Arena, SurfacePreview } from './Arena';
import { PlayerPopover } from './PlayerPopover';
import { SportIcon } from './SportIcon';
import { useTacticalDemo } from './useTacticalDemo';
import { YouTubeReplayPanel } from './YouTubeReplayPanel';

function Logo() {
  return <><span className="brand-icon"><Crosshair size={22}/></span><span>AI Tactical<span className="brand-second">Explainer</span></span></>;
}

function TopBar({sport,open,help}:{sport:Sport|null;open:(sport:Sport|null)=>void;help?:()=>void}) {
  return <header className="top-bar">
    {sport
      ? <button className="brand" onClick={()=>open(null)} aria-label="Back to sport picker"><Logo/></button>
      : <div className="brand"><Logo/></div>}
    {sport&&<nav className="sport-nav" aria-label="Switch sport">
      {sports.map(key=><button key={key} className={`nav-item ${sport===key?'active':''}`} aria-current={sport===key?'page':undefined} onClick={()=>open(key)}><SportIcon sport={key}/><span>{catalog[key].name}</span></button>)}
    </nav>}
    {help&&<button className="top-help icon-button" onClick={help} aria-label="How it works" title="How it works"><CircleHelp size={17}/></button>}
  </header>;
}

function Dashboard({open}:{open:(sport:Sport)=>void}) {
  return <div className="dashboard">
    <section className="home-intro">
      <div className="hero-content">
        <span className="stream-concept">In-stream concept for Dream11</span>
        <h1>See the tactics<br/> behind the game.</h1>
        <p>When the field changes, see who moved, why the team might have made the change, and what to watch next. All inside the live match stream.</p>
        <button type="button" className="demo-entry" onClick={()=>open('cricket')}>Try the cricket demo <ArrowRight size={17} aria-hidden="true"/></button>
      </div>
    </section>
    <section className="home-section" aria-labelledby="pick-sport">
      <header className="home-section-heading"><h2 id="pick-sport">Choose your sport</h2><span>Simulated match scenarios</span></header>
      <div className="sport-grid">{sports.map(key=><button key={key} onClick={()=>open(key)} className="sport-card" style={{'--sport-color':catalog[key].color} as React.CSSProperties}>
        <span className="sport-card-art">
          <SurfacePreview sport={key} frame={catalog[key].scenarios[0].start}/>
        </span>
        <span className="sport-card-copy">
          <strong>{catalog[key].name}<ArrowRight size={16} className="sport-link" aria-hidden="true"/></strong>
          <span>{catalog[key].description}</span>
        </span>
      </button>)}</div>
    </section>
  </div>;
}

function Scoreboard({scenario,sport,frame}:{scenario:Scenario;sport?:Sport;frame?:Snapshot['frame']}) {
  if(sport==='cricket'&&frame) {
    const batter=(role:string)=>frame.players.find(player=>player.role===role);
    const metric=(player:Player|undefined,key:string)=>player?.metrics.find(([label])=>label===key)?.[1]??'—';
    const striker=batter('Batter');
    const nonStriker=batter('Non-striker');
    const bowler=batter('Bowler');
    return <section className="scoreboard cricket-scorecard" aria-label="Cricket batting and bowling scorecard">
      <div className="cricket-total"><small>{scenario.teams[1]} batting · simulated</small><strong>{scenario.score[1]}</strong><span>{scenario.clock} <i>·</i> {scenario.context}</span></div>
      <div className="cricket-batters"><small>Batting</small><div>{[striker,nonStriker].filter((item):item is Player=>Boolean(item)).map(player=><span key={player.id}><b>{player.name}</b><strong>{metric(player,'Runs')}</strong></span>)}</div></div>
      <div className="cricket-bowler"><small>Bowling · {scenario.teams[0]}</small><b>{bowler?.name??'—'}</b><span>{metric(bowler,'Bowling figures')} <i>·</i> {metric(bowler,'Bowling type')}</span></div>
    </section>;
  }
  return <section className="scoreboard panel" aria-label="Match context">
    <div className="score-strip">
      <div className="score-teams">
        {scenario.teams.map((team,i)=><div className="score-team" key={team}><div className={`team-crest crest-${i}`}>{team.split(/[ /]+/).slice(0,2).map(w=>w[0]).join('')}</div><strong>{team}</strong><b>{scenario.score[i]}</b></div>)}
      </div>
      <div className="match-status"><span><Clock3 size={14}/> {scenario.clock}</span><small>{scenario.context}</small></div>
    </div>
  </section>;
}

function DemoControls({demo,onToggle,ballSequence}:{demo:ReturnType<typeof useTacticalDemo>;onToggle:()=>void;ballSequence:boolean}) {
  const { mode } = demo;
  const running = mode === 'playing';
  const label = running ? 'Pause demo' : mode === 'paused' ? 'Resume demo' : 'Replay demo';
  return <div className="demo-transport" role="group" aria-label="Tactical demo playback">
    <button disabled={demo.cursor===0} onClick={()=>demo.review(demo.cursor-1)} aria-label={ballSequence?'Previous ball':'Previous setup'} title={ballSequence?'Previous ball':'Previous setup'}><ChevronLeft size={17}/></button>
    <button className="demo-toggle" onClick={onToggle} aria-label={label} title={label}>
      {running?<Pause size={16}/>:mode==='paused'?<Play size={16}/>:<RotateCcw size={16}/>}
    </button>
    <button disabled={!demo.canNext} onClick={demo.next} aria-label={ballSequence?'Next ball':'Next setup'} title={ballSequence?'Next ball':'Next setup'}><ChevronRight size={17}/></button>
    <span className="setup-count" aria-label={`Setup ${demo.cursor+1} of ${demo.total}`}>{demo.cursor+1}<span>/</span>{demo.total}</span>
  </div>;
}

function Evidence({snapshot, defaultOpen}:{snapshot:Snapshot;defaultOpen?:boolean}) {
  const {insight}=snapshot.frame;
  return <details className="rail-disclosure" open={defaultOpen}>
      <summary><Sparkles size={14}/> Evidence and analysis <ChevronDown size={14}/></summary>
      <div className="insight-content">
        <div className="insight-block"><h3>Supporting evidence</h3><ul>{insight.supportingEvidence.map(item=><li key={item}>{item}</li>)}</ul></div>
        <div className="insight-block"><h3>Tactical advantage</h3><p>{insight.tacticalAdvantage}</p>{insight.deliveries&&<div className="delivery">{insight.deliveries}</div>}</div>
        <div className="insight-block"><h3>What to watch next</h3><p>{insight.whatToWatchNext}</p></div>
        <span className={`confidence ${insight.confidence}`}><i/>{insight.confidence} confidence</span>
      </div>
    </details>;
}

function TacticalBox({snapshot, evidenceOpen}:{snapshot:Snapshot;evidenceOpen?:boolean}) {
  const {frame}=snapshot;
  return <aside className="panel tactical-box" aria-label="AI Tactical Box">
    <h2><Sparkles size={14} aria-hidden="true"/> AI Tactical Box</h2>
    <p className="tactical-observation">{frame.insight.observation}</p>
    <p className="tactical-intent">{snapshot.action===null?frame.insight.possibleIntent:frame.insight.possibleOutcome}</p>
    <Evidence snapshot={snapshot} defaultOpen={evidenceOpen}/>
  </aside>;
}

function Profile({player,sport,onClose}:{player:Player;sport:Sport;onClose:()=>void}) {
  const isFielder=sport==='cricket'&&player.metrics.some(([label])=>label==='Catches at this position');
  return <section className="panel profile" id="player-profile" aria-label="Player profile" aria-live="polite">
    <div className="profile-header"><span className={`profile-number team-${player.team}`}>{player.number}</span><div><h2 id="player-profile-title">{player.name}</h2><span>{player.role} · Simulated stats</span></div><button className="icon-button" onClick={onClose} aria-label="Close player profile"><X size={18}/></button></div>
    <dl className="metrics">{player.metrics.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <p><strong>{isFielder?'Why this position?':'Tactical strengths'}</strong> {isFielder?`At ${player.role}, the captain may be looking to use this strength: `:''}{player.strengths}</p>
    {sport==='football'&&<p><strong>Current responsibility</strong> {player.role==='GK'?'Cover space behind the back line.':player.role==='AM'?'Receive between the lines and support the striker.':player.role==='DM'?'Screen the centre-backs and offer a safe passing outlet.':player.role.endsWith('WB')?'Provide width and recover into the defensive line.':player.role==='CB'?'Hold the defensive line and track central runners.':player.role.endsWith('B')?'Defend the flank and offer support in possession.':player.role==='CM'?'Connect the lines and track midfield runners.':'Stretch the defence and close the first pass.'}</p>}
  </section>;
}

function Workspace({sport,scenario,index,onScenario,showInsights,toggleInsights}:{sport:Sport;scenario:Scenario;index:number;onScenario:(index:number)=>void;showInsights:boolean;toggleInsights:()=>void}) {
  const demo=useTacticalDemo(sport,scenario);
  const {history,cursor,snapshot}=demo;
  const [selection,setSelection]=useState<{id:string;anchor:HTMLButtonElement}|null>(null);
  const [comparison,setComparison]=useState<Snapshot|null>(null);
  const dismissPlayer=useCallback(()=>setSelection(null),[]);
  const [fullscreen,setFullscreen]=useState(false);
  const [fullscreenAvailable,setFullscreenAvailable]=useState(false);
  const toolsId=useId();
  const canCompare=snapshot.action!==null;
  const canRevealChange=sport==='cricket'&&!canCompare&&demo.canNext;
  const viewingBefore=canCompare&&comparison===snapshot;
  const frame=viewingBefore?snapshot.previous:snapshot.frame;
  const previous=viewingBefore?frame:snapshot.previous;
  const cricketMoves=sport==='cricket'?fieldMovements(frame,previous):[];
  const analysisSnapshot=viewingBefore?{...snapshot,frame,action:null}:snapshot;
  const player=frame.players.find(p=>p.id===selection?.id);
  const {name,venue,scenarios}=catalog[sport];

  useEffect(() => {
    const sync = () => {
      setFullscreenAvailable(document.fullscreenEnabled);
      setFullscreen(Boolean(document.fullscreenElement));
    };
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFullscreenAvailable(false);
    }
  }

  function showRosterPlayer(id:string) {
    const anchor=document.getElementById('player-marker-'+id);
    if(!(anchor instanceof HTMLButtonElement)) return;
    document.getElementById(toolsId)?.hidePopover();
    anchor.scrollIntoView({block:'nearest'});
    setSelection({id,anchor});
  }

  function compare(showBefore:boolean) {
    setComparison(showBefore?snapshot:null);
    if(showBefore&&demo.mode==='playing') demo.review(cursor);
  }

  return <div className="workspace-grid">
      <section className="field-panel" aria-label={venue}>
        <header className="workspace-head">
          <div className="workspace-title"><h1>{name} tactics</h1><p>{scenario.teams.join(' vs ')} <span className="workspace-demo">Illustrative scenario</span></p></div>
          <div className="workspace-actions">
            <label className="workspace-scenario"><span className="select-wrap"><BookOpen size={16}/><select value={index} onChange={e=>onScenario(Number(e.target.value))} aria-label="Select scenario">{scenarios.map((item,i)=><option key={item.id} value={i}>{item.title}</option>)}</select><ChevronDown size={15}/></span></label>
            <DemoControls demo={demo} ballSequence={scenario.start.moment?.kind==='ball'} onToggle={()=>{if(viewingBefore)setComparison(null);demo.toggle();}}/>
            <button className="secondary ai-toggle" onClick={toggleInsights} aria-label="AI analysis" aria-pressed={showInsights} title={showInsights?'Hide AI analysis':'Show AI analysis'}><Sparkles size={17}/><span>AI</span></button>
            <button className="secondary tools-toggle" popoverTarget={toolsId} aria-label="Match tools" title="Match tools"><SlidersHorizontal size={17}/><span>Tools</span></button>
            {fullscreenAvailable&&<button className="secondary fullscreen-toggle" onClick={toggleFullscreen} aria-label={fullscreen?'Exit fullscreen':'Enter fullscreen'} title={fullscreen?'Exit fullscreen':'Enter fullscreen'}>{fullscreen?<Minimize size={17}/>:<Maximize size={17}/>}</button>}
          </div>
        </header>
        <div className={`field-stage ${showInsights?'with-tactical-box':''}`}>
          <div className="map-cue" aria-label="Tactical map view">
            {frame.moment&&<span className="map-cue-moment"><Clock3 size={14}/>{frame.moment.label}</span>}
            <span className={`map-cue-shape ${canCompare&&!viewingBefore?'map-cue-change':''}`}><Crosshair size={15}/>{frame.shape}</span>
            {(canCompare||canRevealChange)&&<div className="compare-switch" role="group" aria-label="Compare tactical setups">
              {canCompare&&<button key="before" type="button" aria-pressed={viewingBefore} onClick={()=>compare(true)}>Before</button>}
              <button key="after" type="button" className={canRevealChange?'reveal-change':undefined}
                aria-pressed={canCompare?!viewingBefore:undefined} onClick={()=>canRevealChange?demo.next():compare(false)}>
                {canRevealChange?'Show field change':'After'}
              </button>
            </div>}
            {sport==='cricket'&&<div className="field-move-labels" aria-live="polite">
              {cricketMoves.map(({from,to})=><span key={to.id} className="field-move-label">
                <strong>{to.shortName??to.name}</strong>
                <span>{from.role}<span aria-label=" to "> → </span>{to.role}</span>
              </span>)}
            </div>}
          </div>
          <Arena sport={sport} frame={frame} previous={previous} selected={selection?.id??null}
            onSelect={(p,anchor)=>setSelection(current=>current?.id===p.id?null:{id:p.id,anchor})}/>
          {showInsights&&<TacticalBox snapshot={analysisSnapshot}/>}
          {player&&selection&&<PlayerPopover key={player.id} anchor={selection.anchor} x={player.x} y={player.y} onDismiss={dismissPlayer}>
            <Profile player={player} sport={sport} onClose={()=>{selection.anchor.focus({preventScroll:true});dismissPlayer();}}/>
          </PlayerPopover>}
        </div>
          <Scoreboard scenario={scenario} sport={sport} frame={frame}/>
      </section>
      <section className="match-tools panel" id={toolsId} popover="auto" aria-label="Match tools">
        <header className="tools-heading"><h2>Match tools</h2><span>{scenario.match}</span></header>
        <div className="rail-tools">
          <details className="rail-disclosure"><summary><Clock3 size={14}/> Match context <ChevronDown size={14}/></summary><Scoreboard scenario={scenario}/></details>
          <details className="rail-disclosure"><summary><Users size={14}/> Players <span className="timeline-count">{frame.players.length}</span><ChevronDown size={14}/></summary>
            <ul className="player-roster">{frame.players.map(p=><li key={p.id}><button type="button" onClick={()=>showRosterPlayer(p.id)}><i className={`legend-${p.team}`}/><span>{p.name}</span><small>{p.role}</small></button></li>)}</ul>
          </details>
          <details className="rail-disclosure timeline"><summary><List size={14}/> Tactical history <span className="timeline-count">{history.length}</span><ChevronDown size={14}/></summary>
            <ol>{history.map((entry,i)=><li key={i}><button onClick={()=>demo.review(i)} aria-current={i===cursor?'step':undefined}><span className="timeline-dot"/><span><strong>{entry.frame.title}</strong><small>{i===0?'Initial setup':entry.comparison}</small></span>{i===cursor&&<span className="viewing">Viewing</span>}</button></li>)}</ol>
          </details>
          <details className="manual-controls rail-disclosure"><summary><GitBranch size={14}/> Try a tactical change <ChevronDown size={14}/></summary><div className="action-bar">{scenario.events.map((e,i)=><button key={e.label} className={i===0?'primary':'secondary'} onClick={()=>demo.run(i)} disabled={snapshot.action===i}>{i===0?<Play size={14}/>:<GitBranch size={14}/>} {e.label}</button>)}</div></details>
        </div>
        <div className="tools-video-actions">
          <button className="secondary" onClick={demo.replay}><RotateCcw size={14}/> Restart demo</button>
        </div>
      </section>
    </div>;
}

const matchWatchVideos = {
  cricket: { id: 'PorfJhrc6JY', title: 'Cricket highlights', mapHeading: 'Field placement' },
  football: { id: 'J1He-GeHynA', title: 'Football match video', mapHeading: 'Formation' },
  basketball: { id: 'GU4e--bCuwQ', title: 'Basketball game video', mapHeading: 'Court positioning' },
  badminton: { id: 'DzRniOQwMaw', title: 'Badminton match video', mapHeading: 'Court positioning' },
};

type MatchWatchSport = keyof typeof matchWatchVideos;

function matchWatchSteps(sport: MatchWatchSport) {
  const analyze = analyzers[sport];
  return catalog[sport].scenarios.flatMap(scenario=>{
    let before = analyze(scenario, null);
    return (scenario.demoActions ?? [0]).flatMap(action=>{
      const after = analyze(scenario, action, before.frame);
      const pair = [before, after];
      before = after;
      return pair;
    });
  });
}

const watchSteps = {
  cricket: matchWatchSteps('cricket'),
  football: matchWatchSteps('football'),
  basketball: matchWatchSteps('basketball'),
  badminton: matchWatchSteps('badminton'),
};

function MatchWatch({sport}:{sport:MatchWatchSport}) {
  const [showTactics, setShowTactics] = useState(true);
  const tacticsId = useId();
  const [step, setStep] = useState(0);
  const steps = watchSteps[sport];
  const video = matchWatchVideos[sport];
  const isBefore = step % 2 === 0;
  const snapshot = steps[step];
  const { frame } = snapshot;

  useEffect(() => {
    if (!showTactics || step === steps.length - 1) return;
    const timer = window.setTimeout(()=>setStep(step + 1), isBefore ? 4000 : 7000);
    return ()=>window.clearTimeout(timer);
  }, [isBefore, showTactics, step, steps.length]);

  function toggleTactics() {
    if (!showTactics) setStep(0);
    setShowTactics(!showTactics);
  }

  return <main id="main-content" className={`match-watch ${showTactics?'match-watch-open':''}`} aria-label={video.title}>
    <div className="match-watch-video">
      <YouTubeReplayPanel videoId={video.id} title={video.title}/>
      <span className="match-watch-live">Live match</span>
      <button type="button" className="secondary match-watch-toggle" aria-expanded={showTactics}
        aria-controls={tacticsId} onClick={toggleTactics}>
        <Sparkles size={16} aria-hidden="true"/> {showTactics?'Hide tactics':'Show tactics'}
      </button>
    </div>
    <aside className="match-watch-tactics" id={tacticsId} hidden={!showTactics} aria-label={catalog[sport].name + " tactics"}>
      <section className="match-watch-field">
        <h2>{video.mapHeading}</h2>
        <div aria-live="polite">
          <p>Illustrative change {Math.floor(step / 2) + 1} of {steps.length / 2} / {isBefore ? 'Before' : 'After'}</p>
          <p className="match-watch-shape">{frame.shape}</p>
        </div>
        <Arena sport={sport} frame={frame} previous={isBefore?frame:snapshot.previous} selected={null}/>
      </section>
      <TacticalBox snapshot={snapshot} evidenceOpen/>
    </aside>
  </main>;
}

export function TacticalApp() {
  const [sport,setSport]=useState<Sport|null>(null);
  const [index,setIndex]=useState(0);
  const [help,setHelp]=useState(false);
  const [showInsights,setShowInsights]=useState(true);
  const initialFullscreenAttempted=useRef(false);
  function open(next:Sport|null) {
    if(next===sport) return;
    if(next&&!initialFullscreenAttempted.current) {
      initialFullscreenAttempted.current=true;
      if(document.fullscreenEnabled&&!document.fullscreenElement) {
        void document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{
          // The viewport layout is still available if fullscreen is blocked.
        });
      }
    }
    setSport(next);
    setIndex(0);
    setShowInsights(true);
    window.scrollTo(0,0);
  }
  if(sport&&sport!=='kabaddi') return <div className="app-shell match-watch-shell">
    <TopBar sport={sport} open={open}/>
    <MatchWatch key={sport} sport={sport}/>
  </div>;

  return <div className={`app-shell ${sport?'workspace-shell':''}`}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <TopBar sport={sport} open={open} help={()=>setHelp(true)}/>
    <main id="main-content" tabIndex={-1}>{sport?<Workspace key={sport+'-'+index} sport={sport} scenario={catalog[sport].scenarios[index]} index={index} onScenario={next=>{setIndex(next);setShowInsights(true);}} showInsights={showInsights} toggleInsights={()=>setShowInsights(visible=>!visible)}/>:<Dashboard open={open}/>}</main>
    {help&&<div className="modal-backdrop" onClick={()=>setHelp(false)}><section role="dialog" aria-modal="true" aria-labelledby="help-title" className="panel help-modal" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')setHelp(false)}}><button autoFocus onClick={()=>setHelp(false)} className="icon-button" aria-label="Close help"><X size={18}/></button><h2 id="help-title">How it works</h2><p>Choose a scenario to replay a tactical change and explore why a team might make it.</p><p>The map uses an illustrative setup. Select a player to inspect their role or use Before and After to compare a change.</p></section></div>}
  </div>;
}
