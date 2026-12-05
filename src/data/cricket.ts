import { insight, move, player, type Frame, type Scenario } from './model';

const field = (role: string, x: number, y: number, catches: number, runouts: number, hits: number, efficiency: number, strengths: string) => ({
  role, x, y, metrics: [['Catches at this position', catches], ['Run-outs at this position', runouts], ['Direct-hit success', hits + '%'], ['Ground fielding efficiency', efficiency + '%']] as const,
  strengths,
});
const profiles = {
  third: field('Third Man', 285, 77, 12, 2, 26, 91, 'Tracks late edges and intercepts upper cuts near the rope.'),
  backward: field('Deep Backward Point', 169, 133, 11, 3, 30, 94, 'Quick first step against sliced drives and late cuts.'),
  deep: field('Deep Cover', 135, 236, 15, 4, 34, 96, 'Covers the boundary in either direction and throws flat to the keeper.'),
  longOff: field('Long-off', 306, 425, 13, 2, 27, 92, 'Reads lofted drives early and judges catches near the rope.'),
  point: field('Point', 271, 200, 16, 7, 44, 96, 'Explosive lateral movement and clean pickups against square cuts.'),
  cover: field('Cover', 246, 271, 10, 5, 39, 93, 'Anticipates drives and attacks the ball to prevent singles.'),
  midwicket: field('Mid-wicket', 497, 280, 9, 4, 37, 93, 'Closes the gap against wristy flicks and short singles.'),
  square: field('Deep Square Leg', 602, 225, 14, 2, 31, 95, 'Reads the pull early and fields cleanly on the rope.'),
  longOn: field('Long-on', 532, 408, 12, 3, 29, 94, 'Steady under high catches and quick to relay the ball.'),
  fine: field('Short Fine Leg', 469, 172, 8, 2, 24, 91, 'Reads glances and deflections from the batter’s pads.'),
  deepFine: field('Deep Fine Leg', 520, 83, 11, 2, 28, 94, 'Reads top edges and covers the boundary behind square.'),
  midOff: field('Mid-off', 309, 325, 10, 3, 35, 93, 'Closes down straight drives and relays throws to the keeper.'),
  midOn: field('Mid-on', 462, 336, 7, 4, 32, 92, 'Attacks straight pushes to deny a quick single.'),
  shortThird: field('Short Third', 328, 151, 8, 4, 37, 95, 'Closes in quickly on late cuts and deflections.'),
};
const boundaryPositions = new Set<keyof typeof profiles>(['third','backward','deep','longOff','square','longOn','deepFine']);
const position = (p: keyof typeof profiles) => ({ ...profiles[p], metrics: [...profiles[p].metrics], boundaryFielder: boundaryPositions.has(p) });
const fielder = (id: string, name: string, number: number, p: keyof typeof profiles) => ({
  id, name, shortName: name.split(' ')[0], number, team: 0 as const, ...position(p),
});
const players = [
  fielder('tilak','Tilak Varma',72,'third'), fielder('abhishek','Abhishek Sharma',4,'backward'),
  fielder('axar','Axar Patel',20,'deep'), fielder('arshdeep','Arshdeep Singh',2,'longOff'),
  fielder('hardik','Hardik Pandya',33,'point'), fielder('rinku','Rinku Singh',35,'midwicket'),
  fielder('shivam','Shivam Dube',25,'longOn'), fielder('varun','Varun Chakaravarthy',27,'fine'),
  fielder('suryakumar','Suryakumar Yadav',63,'midOn'),
  player('bumrah','Jasprit Bumrah',93,'Bowler',385,302,0,[['Bowling type','Right-arm pace'],['Bowling figures','2/31 (3.0 ov)'],['Previous over','7 runs']],'Accurate wide yorker and a well-disguised slower ball.'),
  player('samson','Sanju Samson',9,'Wicketkeeper',385,129,0,[['Role','Standing back'],['Dismissals this match',1]],'Collects outside-off deliveries cleanly.'),
  player('marsh','Mitchell Marsh',8,'Batter',385,185,1,[['Handedness','Right-handed'],['Runs','47 (32)']],'Strong square through the off side and quick to pull short bowling.'),
  player('head','Travis Head',19,'Non-striker',418,276,1,[['Handedness','Left-handed'],['Runs','19 (14)']],'Alert to singles when the ball drops into the ring.')
];
const off: Frame = { players, shape:'Off-side boundary protection', title:'Field placement established', insight: insight(
  'Four fielders deep on the off side.',
  'Steer Marsh wide into the protected boundary.',
  ['Four of the five off-side fielders are on the boundary.', 'Marsh is right-handed and scored three recent boundaries square on the off side.', 'Bumrah is a right-arm seamer. His final two balls of the previous over were outside off.'],
  {tacticalAdvantage:'Protect the batter’s preferred scoring zones and turn potential boundaries into singles.',possibleOutcome:"Marsh could be held to singles if he keeps hitting square on the off side."},
  'Bumrah’s wide yorker and Marsh’s crease movement.', 'high', 'Wide yorker · slower ball outside off') };
const pull: Frame = { players:move(players,{tilak:position('shortThird'),arshdeep:position('midOff'),varun:position('deepFine')}), moment:{kind:'ball',label:'Ball 17.1'}, shape:'Deep Square Leg open', title:'17.1 · Field before the change', insight: insight(
  'Rinku is at Mid-wicket. Deep Square Leg is open.',
  'Bowl outside off while Mid-wicket saves the single.',
  ['Marsh pulled two short balls in the previous over.', 'Deep Fine Leg covers the angle behind square.'],
  {tacticalAdvantage:'Keep a fielder in the ring for a quick single.',possibleOutcome:'A pull could reach the open Deep Square Leg boundary.'},
  'A short ball with Deep Square Leg open.', 'medium', 'Wide yorker · hard length') };
const leg: Frame = { players:move(pull.players,{rinku:position('square')}), moment:{kind:'ball',label:'Next ball · 17.2'}, shape:'Field set for a possible bouncer', title:'17.2 · Rinku drops to Deep Square Leg', insight: {
  ...insight(
    'Rinku drops to Deep Square Leg. Deep Fine Leg stays back.',
    'Bumrah could bowl a bouncer to draw a pull or hook from Marsh.',
    ['Deep Square Leg covers the pull. Deep Fine Leg is in place for a hook or top edge.', 'In this scenario, Marsh top-edged a pull off a short ball earlier in the innings.'],
    {tacticalAdvantage:'Place a catcher on each likely leg-side path.',possibleOutcome:'Deep Square Leg covers Marsh’s pull, but Mid-wicket opens up for a single.'},
    'Whether Bumrah goes short and Marsh takes on the pull.', 'medium', 'Bouncer into the body · hard length'),
  deliveryReason:'Marsh top-edged a pull earlier in this demo. There are now two deep catchers on the leg side for that shot.',
  scouting: { player:'Marsh', since:'March 2025', innings:20, paceDismissals:14 },
} };
const cover: Frame = { players:move(players,{hardik:position('cover')}), shape:'Cover drive protected', title:'Point → Cover', insight: {
  ...insight(
    'Hardik moves from Point to Cover.',
    'Plug the gap Marsh has been driving through.',
    ['The inner off-side fielder now sits in front of square.', 'Marsh drove consecutive full balls through the cover region.'],
    {tacticalAdvantage:'Reduce easy singles and make a clean cover drive harder to place.',possibleOutcome:'Cover drives could be stopped in the ring, but a late cut might find the space vacated at Point.'},
    'Late cuts into the open Point region.', 'medium', 'Full ball angled across off stump · off-stump yorker'),
  deliveryReason:'Marsh drove two full balls through Cover. Hardik now guards that gap.',
} };
const tighten: Frame = { players:move(players,{tilak:position('shortThird')}), shape:'Short Third added', title:'Third Man → Short Third', insight: insight(
  'Tilak moves in from Third Man to Short Third.',
  'Cut off quick singles from late cuts.',
  ['Deep off-side coverage drops from four fielders to three.', 'The previous two deliveries were guided behind square for singles.'],
  {tacticalAdvantage:'Give the keeper a close relay option and reduce the chance of the batters rotating strike.',possibleOutcome:"A late cut could become a dot ball. An aerial cut may still clear the ring."},
  'Marsh trying to lift the ball over Short Third.', 'medium', 'Wide yorker outside off stump · slower cutter') };
const match = { match:'T20 international simulation', teams:['India','Australia'] as [string,string], score:['172/6','142/4'] as [string,string], clock:'17.0 overs', context:'Australia need 31 runs from 18 balls' };
export const cricket: Scenario[] = [
  { ...match, id:'leg-side', title:'Bouncer setup against Marsh', start:pull, events:[{label:'Simulate Field Change', frame:leg}] },
  { ...match, id:'off-side', title:'Off-side boundary protection', start:off, events:[{label:'Simulate Field Change', frame:tighten}] },
  { ...match, id:'point', title:'Point field adjustment', start:{...off, insight:insight('Hardik is at Point. Cover is open.','Stop square cuts while Bumrah bowls wide.',['Point is square of the batter.','Marsh drove the last two full balls through Cover.'],{tacticalAdvantage:'Protect the square scoring option.',possibleOutcome:"Hardik could stop a cut for a single, while a full ball may still be driven for four through Cover."},'Whether Bumrah stays full with Cover open.')}, events:[{label:'Simulate Field Change', frame:cover}] },
];
export const cricketSide = (p: {x:number; role:string}) => {
  if (['Bowler','Wicketkeeper','Batter','Non-striker'].includes(p.role)) return null;
  return p.x < 385 ? 'off' : 'leg';
};
