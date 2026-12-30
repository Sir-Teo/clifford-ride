import {pavementProfile} from './pavement-profile.js';

// Follow the surveyed kerbs around the 迎风阁 bend and the two
// 祈福大道 islands. Distances are stations along each road centreline.
const north=pavementProfile([[114,5],[117,4.36],[138,4.36],[142,5]],.03);
const south=pavementProfile([[11,5],[14,4.19],[21,4.19],[25,5]],.03);
const palmInner={offset:10.75,turn:.025,mix:1};
const palmOuter=pavementProfile([[131,10.75],[134,9.88],[137,9.88],[140,10.75],
  [144,10.75],[147,10.04],[151,10.04],[154,10.75],
  [193,10.75],[196,10.12],[199,10.12],[202,10.75],
  [223,10.75],[226,10.03],[229,10.03],[232,10.75],
  [235,10.75],[239,9.24],[248,9.24],[252,10.12],[259,10.12],[262,10.75],
  [276,10.75],[279,9.88],[283,9.88],[286,10.75]],.025);
const gate=pavementProfile([[151,5.75],[154,5.45],[157,5.45],[160,5.75]],.025);

export function bendWalk(i,d,side){
  if(i===14)return (side<0?north:south)(d);
  if(i===119)return side<0?palmInner:palmOuter(d);
  if(i===120)return gate(d);
}

// The outer pavement meets each avenue before the vehicle centrelines
// intersect. Ring station, avenue, avenue station and outward direction.
const palm=[[19.64,7,610.13,-1],[138.04,18,9.2,1],[162.58,17,707.38,-1],[281.83,8,7.9,1]];
const main=[[71.03,7,.05,1],[109.84,8,616.33,-1]];
const arms=[];
for(const [ring,links] of [[119,palm],[120,main]]){
  for(const [d,arm,target,out] of links){
    const ends=arms[arm]??=[];
    ends[out<0?1:0]={ring,d,target};
  }
}

export function advanceBend(o,step,roads,random){
  const i=o.r.i,dir=o.dir,next=o.d+dir*step;
  if(i===119||i===120){
    // The inner walk has no direct exits across moving traffic.
    if(o.side===1&&!o.plan){
      for(const [d,arm,target,out] of i===119?palm:main){
        if(dir!==out||(d-o.d)*dir<=0||(next-d)*dir<0||random()>=.2)continue;
        o.r=roads[arm];o.d=target;
        return true;
      }
    }
    o.d=next<0?next+o.r.len:next>=o.r.len?next-o.r.len:next;
    return true;
  }
  const link=arms[i]?.[dir>0?1:0];
  if(!link||o.plan||(next-link.target)*dir<0)return false;
  o.r=roads[link.ring];
  o.d=link.d;o.side=1;
  return true;
}
