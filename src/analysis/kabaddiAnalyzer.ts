import { compareShape, makeAnalyzer } from './snapshot';
export const kabaddiAnalyzer = makeAnalyzer((frame, previous) => frame.players.filter(p=>p.team===0).length + ' defenders · ' + compareShape(frame,previous));
