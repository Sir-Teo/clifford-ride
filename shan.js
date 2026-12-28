import {makeThird} from './shan-third.js';
import {shanFront,shanWalls} from './shan-fronts.js';
import {makeShanSteps} from './shan-steps.js';
import {makeShanFifth} from './shan-fifth.js';
import {makeShanNorth} from './shan-north.js';
import {makeShanSouth} from './shan-south.js';
import {makeShanEast} from './shan-east.js';
import {makeShanWest} from './shan-west.js';
import {makeNotices} from './shan-notices.js';
// Spring Garden · 山泉居
import {makeShanAncillary} from './shan-ancillary.js';
import {fitYue} from './yue-site.js';
import {bowedBlock} from './yue.js';
import {shanTerrace} from './shan-terrace.js';
import {makeShanPark} from './shan-park.js';
import {makeShanCourt} from './shan-court.js';

export function makeShan(env,records){
  const sites=records.map(s=>fitYue(s,env.ground));
  for(const s of sites){
    env.tops.push({shan:s,p:s.p,st:1,name:'',floors:7,lo:s.base,top:s.base+21.48});
    const local=bowedBlock(env,s,shanWalls(s));
    shanTerrace(local,s);
    shanFront(local,s);
  }
  const landing=makeShanAncillary(env);
  return [...makeNotices(env),...makeShanPark(env,sites),...makeShanCourt(env,sites),
    ...makeShanSteps(env),...makeShanFifth(env,sites),...makeShanSouth(env,sites),...makeShanNorth(env),...makeShanWest(env,sites),...makeShanEast(env,sites),...makeThird(env),...landing];
}
