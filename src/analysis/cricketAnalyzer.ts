import type { Frame } from '../data/model';
import { cricketSide } from '../data/cricket';
import { makeAnalyzer } from './snapshot';

function fieldCounts(frame: Frame) {
  const off = frame.players.filter(p => cricketSide(p) === 'off');
  const leg = frame.players.filter(p => cricketSide(p) === 'leg');
  const deepOff = off.filter(p => p.boundaryFielder).length;
  const deepLeg = leg.filter(p => p.boundaryFielder).length;
  return { off:off.length, leg:leg.length, deepOff, deepLeg };
}

export const cricketAnalyzer = makeAnalyzer((frame, previous) => {
  const {off,leg,deepOff,deepLeg} = fieldCounts(frame);
  const before = fieldCounts(previous);
  const offDeep = before.deepOff === deepOff ? deepOff : before.deepOff + ' → ' + deepOff;
  const legDeep = before.deepLeg === deepLeg ? deepLeg : before.deepLeg + ' → ' + deepLeg;
  return `${off} off (${offDeep} deep) · ${leg} leg (${legDeep} deep)`;
});
