import {southLift} from './horizon-south.js';
import {eastLift} from './horizon-east.js';
import {courtLift} from './horizon-courts.js';
import {horizonLift} from './horizon-west.js';
import {shoreLobbies} from './shore-towers.js';
import {lakeLift,makeLakeCourts} from './lake-courts.js';
import {tianhuAtrium} from './tianhu-atrium.js';
import {yihuTerraces} from './yihu-terraces.js';
import {yihuLow,yihuDoors} from './yihu-low.js';
import {shorePaths,shoreGardens} from './shore-gardens.js';

export function makeShore(env,{sites,atrium}){
  const {walls,tops,ground,roads}=env,items=[];
  const scooters=[],forecourts=[];
  shoreLobbies(env,items,scooters,forecourts);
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
  return {items,scooters,lift(x,z){
    if(x>1244&&x<1274&&z>266&&z<350||x>1339&&x<1432&&z>231&&z<298||
      x>1418&&x<1486&&z>304&&z<425||x>1280&&x<1394&&z>388&&z<450)
      for(const e of forecourts){
        if(e.east){
          const h=eastLift(e,x,z,ground);
          if(h)return h;
          continue;
        }
        if(horizonLift(e,x,z))return .065;
        if(e.south){
          const h=southLift(e,x,z);
          if(h)return h;
        }
        if(e.court){
          const h=courtLift(e,x,z,ground);
          if(h)return h;
        }
      }
    return Math.max(paths.lift(x,z),lakeLift(x,z,ground));
  }};
}
