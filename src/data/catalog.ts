import type { Scenario, Sport } from './model';
import { cricket } from './cricket';
import { football } from './football';
import { basketball } from './basketball';
import { badminton } from './badminton';
import { kabaddi } from './kabaddi';

export const catalog: Record<Sport, {name:string; venue:string; color:string; description:string; scenarios:Scenario[]}> = {
  cricket: {name:'Cricket',venue:'Field map',color:'#59d8ac',description:'Read the field and anticipate the next delivery.',scenarios:cricket},
  football: {name:'Football',venue:'Formation map',color:'#79aaff',description:'See how formations and pressing shape the game.',scenarios:football},
  basketball: {name:'Basketball',venue:'Court map',color:'#ffac73',description:'Follow screens, switches and off-ball spacing.',scenarios:basketball},
  badminton: {name:'Badminton',venue:'Court map',color:'#c9a3ff',description:'Track court coverage through rallies and rotations.',scenarios:badminton},
  kabaddi: {name:'Kabaddi',venue:'Mat map',color:'#f487a9',description:'Break down raids and coordinated defensive chains.',scenarios:kabaddi},
};
export const sports = ['cricket', 'football', 'basketball', 'badminton'] as const satisfies readonly Sport[];
