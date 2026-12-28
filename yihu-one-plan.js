import {northTower} from './yihu-north-plan.js';
import {riseTower} from './yihu-rise-plan.js';
import {eastTower} from './yihu-east-plan.js';
import {pairCut,pairPlan} from './yihu-pair-plan.js';
import {driveCut,drivePlan} from './yihu-drive-plan.js';
// The first tower at the bend of 倚湖路. See docs/yihu-one.md.
export function yihuOneWall(i,bi=1124){
  if(northTower(bi))return i===(bi===1129?13:0);
  if(riseTower(bi))return i===(bi===1132?0:13);
  if(eastTower(bi))return i===13;
  if(bi===1125||bi===1128)return i===0||i>=2&&i<=6;
  if(bi===1127)return i===0||i>=21&&i<=25;
  return (bi===1124||bi===1126)&&(i===0||i>=20&&i<=24);
}
export const yihuOneCut=(x,z,i)=>driveCut(x,z,i)||pairCut(x,z,i)||i===19&&(x>138.2&&x<145.75&&z>912&&z<916.8||
  x>157.1&&x<164.7&&z>915&&z<918.6||x>132.5&&x<135.95&&z>907&&z<914);
export function yihuOnePlan(D){
  if(!D.shore||D.yihuOne||D.buildings[1124]?.[3]!=='1座'||D.buildings[1124][4][0]!==1397)return D;
  const west=[1502,9167],east=[1553,9168];
  const find=([x,z])=>D.items.find(t=>t[0]===x&&t[1]===z&&t[2]===4);
  const a=find(west),b=find(east);
  if(!a||!b||a[3]!==-278||b[3]!==52)return D;
  const bays=D.bays.filter(([x,z])=>!(x===west[0]&&z===west[1]||x===east[0]&&z===east[1]));
  if(D.bays.length-bays.length!==2)return D;
  const cars=[[1416,9126,4,-105],[1613,9135,4,-172]];
  // Keep both existing palms, with their roots in the island instead
  // of the path of the saloon. The entry rendering adds no extra palms.
  const items=D.items.map(t=>{
    if(t===a)return cars[0];
    if(t===b)return cars[1];
    if(t[2]===1&&t[0]===1432&&t[1]===9146)return [1468,9154,1,89];
    if(t[2]===1&&t[0]===1474&&t[1]===9155)return [1559,9156,1,88];
    return t;
  });
  return pairPlan(drivePlan({...D,items,bays,yihuOne:{cars}}));
}
