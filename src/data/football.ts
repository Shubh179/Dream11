import { insight, move, player, type Frame, type Scenario } from './model';

const roles = ['GK','LB','CB','CB','RB','CM','DM','CM','LW','ST','RW'];
const build = (names: string[], team: 0|1, coordinates: number[][]) => names.map((name,i) => player(
  team + '-' + i,name,(team===0?[23,3,6,13,26,7,24,20,15,9,10]:[16,5,17,4,22,8,14,21,11,10,20])[i],roles[i],coordinates[i][0],coordinates[i][1],team,
  [['Goals', i<5?0:i-4],['Assists',i<5?1:i-3],['Passing accuracy',82+i%7+'%'],['Tackles',i<8?19-i:5]],
  i===0?'Sweeps behind the defensive line and distributes quickly.':i<5?'Tracks runners and closes passing lanes.':i<8?'Receives under pressure and links play between the lines.':'Makes blind-side runs and presses the first pass.'
));
const players = [
  ...build(['Emiliano Martínez','Nicolás Tagliafico','Lisandro Martínez','Cristian Romero','Nahuel Molina','Rodrigo De Paul','Enzo Fernández','Alexis Mac Allister','Nicolás González','Julián Álvarez','Lionel Messi'],0,[[70,250],[174,103],[151,201],[151,301],[174,401],[258,145],[224,250],[258,355],[345,94],[346,250],[345,406]]),
  ...build(['Mike Maignan','Jules Koundé','William Saliba','Dayot Upamecano','Theo Hernández','Manu Koné','Aurélien Tchouaméni','Adrien Rabiot','Michael Olise','Kylian Mbappé','Bradley Barcola'],1,[[700,250],[612,401],[632,301],[632,201],[612,103],[527,355],[563,250],[527,145],[436,406],[431,250],[436,94]]),
];
const start: Frame = {players, shape:'4-3-3 vs 4-3-3', title:'Starting shape established', insight:insight('Argentina set up in a 4-3-3.','Stretch the back four with high wingers.',['Both wingers are outside the opposing full-backs.','Both sides are level at 1–1 in the 63rd minute.'],{tacticalAdvantage:'Create room for midfield runners between the full-back and centre-back.',possibleOutcome:"A switch to the far wing could leave the winger one-on-one against a full-back."},'Fernández switching play to the far wing.')};
const sub: Frame = {players:move(players,{'0-5':{id:'0-5',name:'Thiago Almada',number:16,role:'AM',x:310,y:247,metrics:[['Goals',3],['Assists',8],['Passing accuracy','89%'],['Tackles',12]],strengths:'Finds pockets behind midfield and passes early into the box.'},'0-6':{x:234,y:192},'0-7':{x:234,y:309,role:'DM'},'0-9':{x:361,y:248}}),shape:'4-2-3-1 vs 4-3-3',title:'Substitution opens a central pocket',insight:insight('Almada comes on. Argentina switch to 4-2-3-1.','Add a passing option between midfield and attack.',['Almada is ahead of two holding midfielders.','The opposition have been denying progression out wide.'],{tacticalAdvantage:'Give the striker a nearby passing option and preserve cover behind the attack.',possibleOutcome:"Almada could receive behind midfield and release the striker before the defence is set."},'Almada receiving on the half-turn.','high')};
const shape: Frame = {players:move(players,{'0-1':{x:263,y:82,role:'LWB'},'0-2':{x:147,y:155},'0-3':{x:125,y:250},'0-4':{x:147,y:345,role:'CB'},'0-5':{x:254,y:161},'0-7':{x:255,y:338},'0-8':{x:348,y:172,role:'ST'},'0-9':{x:348,y:326},'0-10':{x:263,y:418,role:'RWB'}}),shape:'3-5-2 vs 4-3-3',title:'Wing-backs move into midfield',insight:insight('Argentina switch to 3-5-2 with the same XI.','Pin both centre-backs and get width from wing-backs.',['Three centre-backs remain behind five midfielders.','A winger has joined the striker inside.'],{tacticalAdvantage:'Create two targets in the box while retaining three players behind the ball.',possibleOutcome:"A wing-back could deliver a cross with two targets in the box, but a turnover may leave the flank open."},'How quickly the wing-backs recover after a turnover.')};
const press: Frame = {players:move(players,Object.fromEntries(players.filter(p=>p.team===0 && p.role!=='GK').map(p=>[p.id,{x:p.x+60,y:250+(p.y-250)*.77}]))),shape:'4-3-3 · high press',title:'Defensive line steps up',insight:insight('Argentina push their back line and front three up.','Force a rushed pass during France’s build-up.',['The 4-3-3 stays intact, with the outfield lines higher and narrower.','France have been playing short from goal kicks.'],{tacticalAdvantage:'Compress the opponent’s passing options and recover the ball nearer goal.',possibleOutcome:"A rushed pass could give Argentina possession near goal. A diagonal could bypass the press."},'A diagonal ball behind Argentina’s full-backs.','high')};
const match = { match:'International football simulation',teams:['Argentina','France'] as [string,string],score:['1','1'] as [string,string],clock:'63:00',context:'Second half · France building from the back' };
const beforeSubstitution: Frame = {
  ...start, title:'55′ · Before the substitution', moment:{kind:'minute',label:'55′ · Before substitution'},
  insight:{...start.insight,supportingEvidence:['Both wingers are outside the opposing full-backs.','In the previous 30 simulated minutes, Argentina had 48% possession.']},
};
const almadaOn: Frame = {
  ...sub, title:'55′ · Almada replaces De Paul', moment:{kind:'minute',label:'55′ · Substitution'},
  insight:{...sub.insight,goalForecast:{probability:40,minutes:30}},
};
const possessionImpact = {team:'Argentina',before:48,after:56,player:'Almada',touchShare:12};
const afterThirty: Frame = {
  ...almadaOn, title:'85′ · 30-minute impact', moment:{kind:'minute',label:'85′ · 30 minutes later'},
  players:almadaOn.players.map(p=>p.id==='0-5'
    ? {...p,metrics:[...p.metrics,['Share of team touches (30 min)',possessionImpact.touchShare+'%']]}
    : p),
  insight:{
    ...insight(
      'Almada remains between France’s midfield and defence.',
      'Give Argentina a central passing option to hold possession.',
      ['The two 30-minute possession windows are 25′–55′ and 55′–85′ in this scenario.', 'Touch share measures Almada’s touches as a percentage of Argentina’s team touches after he came on.'],
      {tacticalAdvantage:'A central outlet gives the midfield a shorter forward pass.',possibleOutcome:'Argentina kept more of the ball in this simulated spell.'},
      'Whether Argentina can turn that possession into a clear chance.'),
    possessionImpact,
  },
};
const formationEvent = {label:'Change Formation',frame:shape};
const pressingEvent = {label:'Simulate Pressing Adjustment',frame:press};
export const football: Scenario[] = [
  {...match,clock:'55:00',context:'Second half · Argentina prepare a substitution',id:'central-pocket',title:'Substitution: 30-minute impact',
    start:beforeSubstitution,
    events:[{label:'Simulate Substitution',frame:almadaOn},{label:'Show 30-minute impact',frame:afterThirty},formationEvent,pressingEvent],
    demoActions:[0,1]},
  {...match,id:'high-press',title:'Closing down the build-up',start:{...start,title:'France prepare a short restart',insight:insight('Argentina hold shape before France restart.','Trigger the press on the first short pass.',['Both France centre-backs offer short outlets.','Argentina’s midfield is set behind the front line.'],{tacticalAdvantage:'Keep enough cover to press as a unit.',possibleOutcome:"The first short pass could be trapped near the touchline if the front three step up together."},'The front three stepping up together.')},events:[pressingEvent,formationEvent,{label:'Simulate Substitution',frame:sub}]}
];
