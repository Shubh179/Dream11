import fixtures from './cricketReplays.json';

export type CricketReplay = {
  video: string;
  changeAt: number;
  ballAt: number;
  resultAt: number;
  actualDelivery: string;
  outcome: string;
};

const clips: Record<string, CricketReplay> = fixtures;

export function getCricketReplay(scenarioId: string) {
  return clips[scenarioId];
}
