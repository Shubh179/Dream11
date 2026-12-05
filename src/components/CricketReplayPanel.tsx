'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Play, Sparkles, Tv } from 'lucide-react';
import type { CricketReplay } from '../data/cricketReplay';
import type { useTacticalDemo } from './useTacticalDemo';

export function CricketReplayPanel({clip,demo,showInsights}:{clip:CricketReplay;demo:ReturnType<typeof useTacticalDemo>;showInsights:boolean}) {
  const player=useRef<HTMLVideoElement>(null);
  const [blocked,setBlocked]=useState(false);
  const [duration,setDuration]=useState(0);
  const playing=demo.mode==='playing';
  const manual=demo.mode==='manual';
  const [prediction,alternative]=demo.snapshot.action!==null&&demo.replayTime>=clip.changeAt
    ? demo.snapshot.frame.insight.deliveries?.split(' · ')??[]
    : [];
  const resolved=demo.replayTime>=clip.resultAt;
  const matched=prediction===clip.actualDelivery;
  const alternativeMatched=alternative===clip.actualDelivery;

  useEffect(()=>{
    const video=player.current;
    if(video&&!demo.replayUnavailable) video.currentTime=demo.replaySeek.seconds;
  },[demo.replaySeek,demo.replayUnavailable]);

  useEffect(()=>{
    const video=player.current;
    if(!video||demo.replayUnavailable) return;
    if(!playing) {
      video.pause();
      return;
    }
    let active=true;
    video.play().then(()=>{if(active)setBlocked(false);}).catch(error=>{
      if(active&&error.name!=='AbortError') setBlocked(true);
    });
    return ()=>{active=false;};
  },[playing,demo.replayUnavailable,demo.replaySeek]);

  async function playReplay() {
    const video=player.current;
    if(!video) return;
    try {
      await video.play();
      setBlocked(false);
    } catch {
      demo.onReplayError();
    }
  }

  return <section className="tv-replay" aria-label="Simulated TV replay">
    <header className="tv-replay-header"><h2><Tv size={15}/> TV replay</h2><span>Simulated</span></header>
    {demo.replayUnavailable?<p className="tv-replay-notice">Replay unavailable. You can still use the field controls.</p>:<>
      <div className="tv-video">
        <video ref={player} src={clip.video} muted playsInline preload="auto" aria-label="Simulated cricket delivery"
          onLoadedMetadata={event=>setDuration(event.currentTarget.duration)}
          onTimeUpdate={event=>demo.syncReplay(event.currentTarget.currentTime)}
          onEnded={event=>demo.finishReplay(event.currentTarget.currentTime)}
          onError={demo.onReplayError}/>
        {blocked&&playing&&<button className="primary tv-play" onClick={playReplay}><Play size={14}/> Play replay</button>}
        <div className="tv-progress" aria-hidden="true"><span style={{width:duration?Math.min(100,demo.replayTime/duration*100)+'%':'0%'}}/></div>
      </div>
      {showInsights&&<div className="tv-prediction" aria-live="polite">
        {manual?<p>Replay paused while you explore a setup.</p>:prediction?<>
          <span className="tv-prediction-label"><Sparkles size={13}/> Possible next ball</span>
          <strong>{prediction}</strong>
          {alternative&&<p className="tv-alternative">Also possible: {alternative}</p>}
          {resolved&&<p className="tv-result">{(matched||alternativeMatched)&&<Check size={14}/>}<span><strong>{matched?'Lead prediction matched in demo':alternativeMatched?'Alternative matched in demo':'Different delivery'}</strong> {clip.outcome}</span></p>}
        </>:<p>The prediction appears after the field changes.</p>}
      </div>}
    </>}
  </section>;
}
