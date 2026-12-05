import { compareShape, makeAnalyzer } from './snapshot';
export const badmintonAnalyzer = makeAnalyzer((frame, previous) => (frame.players.length===2?'Singles':'Doubles') + ' · ' + compareShape(frame,previous));
