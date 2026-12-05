import type { Frame, Scenario } from '../data/model';

export interface Snapshot {
  frame: Frame;
  previous: Frame;
  comparison: string;
  action: number | null;
}
type Compare = (frame: Frame, previous: Frame) => string;

export function makeAnalyzer(compare: Compare) {
  return (scenario: Scenario, action: number | null, previous = scenario.start): Snapshot => {
    const event = action === null ? undefined : scenario.events[action];
    const frame = event?.frame ?? scenario.start;
    return { frame, previous, comparison: compare(frame, previous), action: event ? action : null };
  };
}

export function compareShape(frame: Frame, previous: Frame) {
  return frame.shape === previous.shape ? frame.shape : previous.shape + ' → ' + frame.shape;
}

export function fieldMovements(frame: Frame, previous: Frame) {
  return frame.players.flatMap(to => {
    const from = previous.players.find(player => player.id === to.id);
    return from && (from.x !== to.x || from.y !== to.y) ? [{ from, to }] : [];
  });
}
