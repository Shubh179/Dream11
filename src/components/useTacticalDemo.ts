import { useEffect, useState } from 'react';
import { analyzers, type Snapshot } from '../analysis/engine';
import type { CricketReplay } from '../data/cricketReplay';
import type { Scenario, Sport } from '../data/model';

type Playback = {
  history: Snapshot[];
  cursor: number;
  step: number;
  mode: 'playing' | 'paused' | 'ended' | 'manual';
};
type Analyzer = (typeof analyzers)[Sport];

function advance(state: Playback, scenario: Scenario, action: number, analyzer: Analyzer, mode: Playback['mode']): Playback {
  const previous = state.history[state.history.length - 1];
  return {
    history: [...state.history, analyzer(scenario, action, previous.frame)],
    cursor: state.history.length,
    step: state.step + 1,
    mode,
  };
}

const setupDuration = 5000;
const demonstrations: Record<Sport, readonly number[]> = {
  cricket: [0],
  football: [0],
  basketball: [0, 1],
  badminton: [0, 1],
  kabaddi: [0, 1],
};

export function useTacticalDemo(sport: Sport, scenario: Scenario, clip?: CricketReplay) {
  const analyzer = analyzers[sport];
  const actions = scenario.demoActions ?? demonstrations[sport];

  function initial(mode: Playback['mode']): Playback {
    return { history: [analyzer(scenario, null)], cursor: 0, step: 0, mode };
  }

  const [playback, setPlayback] = useState(() => initial(sport==='cricket'&&!clip?'paused':'playing'));
  const [replayTime,setReplayTime]=useState(0);
  const [replaySeek,setReplaySeek]=useState({seconds:0});
  const [replayUnavailable,setReplayUnavailable]=useState(false);
  const useVideoClock=Boolean(clip&&!replayUnavailable);
  const { history, cursor, step, mode } = playback;

  useEffect(() => {
    if (mode !== 'playing'||useVideoClock) return;
    const timer = window.setTimeout(() => {
      setPlayback(state => {
        if (state.mode !== 'playing' || state.history !== history) return state;
        if (state.cursor < history.length - 1) return { ...state, cursor: state.cursor + 1 };
        const action = actions[state.step];
        if (action === undefined) return { ...state, mode: 'ended' };
        return advance(state, scenario, action, analyzer, 'playing');
      });
    }, setupDuration);

    return () => window.clearTimeout(timer);
  }, [actions, analyzer, cursor, history, mode, scenario, useVideoClock]);

  function seekReplay(seconds:number) {
    if(!useVideoClock) return;
    setReplayTime(seconds);
    setReplaySeek({seconds});
  }

  function syncReplay(seconds:number) {
    if(!clip||!useVideoClock) return;
    setReplayTime(seconds);
    if(seconds<clip.changeAt) return;
    setPlayback(state=>{
      if(state.mode!=='playing') return state;
      if(state.cursor<state.history.length-1) return {...state,cursor:state.history.length-1};
      return state.step===0?advance(state,scenario,actions[0],analyzer,'playing'):state;
    });
  }

  function finishReplay(seconds:number) {
    syncReplay(seconds);
    setPlayback(state=>state.mode==='playing'?{...state,mode:'ended'}:state);
  }

  function restart() {
    seekReplay(0);
    setPlayback(initial('playing'));
  }

  function toggle() {
    if(mode==='ended'||mode==='manual') {
      restart();
      return;
    }
    setPlayback(state => {
      if (state.mode === 'playing') return { ...state, mode: 'paused' };
      if (state.mode === 'paused') return { ...state, mode: 'playing' };
      return state;
    });
  }

  function review(index: number) {
    if(clip&&mode!=='manual'&&index!==cursor) seekReplay(index===0?0:clip.changeAt);
    setPlayback(state => ({
      ...state, cursor: index, mode: state.mode === 'manual' ? 'manual' : 'paused',
    }));
  }

  function next() {
    if(clip&&mode!=='manual'&&(cursor<history.length-1||step<actions.length)) seekReplay(clip.changeAt);
    setPlayback(state => {
      if (state.cursor < state.history.length - 1) {
        const cursor = state.cursor + 1;
        const atEnd = cursor === state.history.length - 1 && state.step === actions.length;
        return { ...state, cursor, mode: state.mode === 'manual' ? 'manual' : atEnd&&!useVideoClock ? 'ended' : 'paused' };
      }
      const action = actions[state.step];
      if (state.mode === 'manual' || action === undefined) return state;
      return advance(state, scenario, action, analyzer, state.step + 1 === actions.length&&!useVideoClock ? 'ended' : 'paused');
    });
  }

  function run(action: number) {
    setPlayback(state => {
      const snapshot = analyzer(scenario, action, state.history[state.cursor].frame);
      return {
        ...state,
        mode: 'manual',
        cursor: state.history.length,
        history: [...state.history, snapshot],
      };
    });
  }

  return {
    snapshot: history[cursor], history, cursor, mode, total: Math.max(actions.length + 1, history.length),
    canNext: cursor < history.length - 1 || (mode !== 'manual' && step < actions.length),
    next, toggle, review, run, replay: restart,
    replayTime,replaySeek,replayUnavailable,syncReplay,finishReplay,onReplayError:()=>setReplayUnavailable(true),
  };
}
