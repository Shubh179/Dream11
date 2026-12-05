import type { Sport } from '../data/model';
import { cricketAnalyzer } from './cricketAnalyzer';
import { footballAnalyzer } from './footballAnalyzer';
import { basketballAnalyzer } from './basketballAnalyzer';
import { badmintonAnalyzer } from './badmintonAnalyzer';
import { kabaddiAnalyzer } from './kabaddiAnalyzer';

export type { Snapshot } from './snapshot';

export const analyzers = {
  cricket:cricketAnalyzer, football:footballAnalyzer, basketball:basketballAnalyzer, badminton:badmintonAnalyzer, kabaddi:kabaddiAnalyzer,
} satisfies Record<Sport, typeof cricketAnalyzer>;
