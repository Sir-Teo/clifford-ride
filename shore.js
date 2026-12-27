import {shoreLobbies} from './shore-towers.js';
import {lakeLift,makeLakeCourts} from './lake-courts.js';
import {tianhuAtrium} from './tianhu-atrium.js';
import {yihuTerraces} from './yihu-terraces.js';
import {yihuLow,yihuDoors} from './yihu-low.js';
import {shorePaths,shoreGardens} from './shore-gardens.js';

export function makeShore(env,{sites,atrium}){
  const {walls,tops,ground,roads}=env,items=[];
  shoreLobbies(env,items);
  const register=(p,record)=>{
    for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
    tops.push({...record,p,name:''});
  };
  for(const s of sites){
    yihuLow(env,s);
    yihuTerraces(env,s,items);
    const heights=yihuDoors(s,ground).map(d=>d.base);
    register(s.p,{yihu:s,st:1,lo:Math.min(...heights),top:Math.max(...heights)+15.56,floors:5});
  }
  register(atrium.p,{atrium:true,st:5,floors:atrium.floors,...tianhuAtrium(env,atrium)});
  const paths=shorePaths(sites,ground,roads);
  items.push(...shoreGardens(env,sites,paths));
  items.push(...makeLakeCourts(env));
  return {items,lift:(x,z)=>Math.max(paths.lift(x,z),lakeLift(x,z,ground))};
}
