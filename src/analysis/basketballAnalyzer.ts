import { compareShape, makeAnalyzer } from './snapshot';
export const basketballAnalyzer = makeAnalyzer((frame, previous) => frame.players.filter(p=>p.team===1).length + ' defenders · ' + compareShape(frame,previous));
