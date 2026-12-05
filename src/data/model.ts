export type Sport = 'cricket' | 'football' | 'basketball' | 'badminton' | 'kabaddi';
export type Metric = readonly [string, string | number];
export type Player = {
  id: string; name: string; shortName?: string; number: number; role: string;
  x: number; y: number; team: 0 | 1; metrics: Metric[]; strengths: string; boundaryFielder?: boolean;
};
export type Explanation = {
  observation: string; possibleIntent: string; supportingEvidence: string[];
  tacticalAdvantage: string; possibleOutcome: string; whatToWatchNext: string; confidence: 'low' | 'medium' | 'high';
  deliveries?: string;
  deliveryReason?: string;
  scouting?: { player: string; since: string; innings: number; paceDismissals: number };
  goalForecast?: { probability: number; minutes: number };
  possessionImpact?: { team: string; before: number; after: number; player: string; touchShare: number };
};
export type Frame = {
  players: Player[]; shape: string; insight: Explanation; title: string;
  moment?: { kind: 'ball' | 'minute'; label: string };
};
export type Event = { label: string; frame: Frame };
export type Scenario = {
  id: string; title: string; match: string; teams: [string,string]; score: [string,string];
  clock: string; context: string; start: Frame; events: Event[]; demoActions?: readonly number[];
};
export function player(id: string, name: string, number: number, role: string, x: number, y: number, team: 0 | 1, metrics: Metric[], strengths: string): Player {
  return { id, name, number, role, x, y, team, metrics, strengths };
}
export function insight(observation: string, possibleIntent: string, supportingEvidence: string[], result: Pick<Explanation,'tacticalAdvantage'|'possibleOutcome'>, whatToWatchNext: string, confidence: Explanation['confidence'] = 'medium', deliveries?: string): Explanation {
  return { observation, possibleIntent, supportingEvidence, ...result, whatToWatchNext, confidence, deliveries };
}
export function move(players: Player[], changes: Record<string, Partial<Player>>) {
  return players.map(p => ({ ...p, ...changes[p.id] }));
}
