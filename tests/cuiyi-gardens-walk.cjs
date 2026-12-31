// All five garden walks, using the stepping stones between the first
// two, both avenues and the shelter on the way to the last crossing.
const {walks}=require('../data/map.json');
const section=i=>walks.find(w=>w.cuiyi===i).p;
const start=[...section(575).at(-1),Math.PI/2];
const path=[
  ...section(575).slice().reverse().filter(([x])=>x>start[0]&&x<61.68),
  ...section(598),...section(576).filter(([x])=>x<62.17),
  [-130,-430.6,true],...section(577),[99,-368.3,true],
  ...section(578).slice().reverse(),[-129.6,-307.3,true],
  [-124.55,-307.3],[-124.55,-293.4,true],[-124.55,-279.1],
  ...section(579).filter(([x])=>x> -124.55)
];
const length=path.reduce((d,[x,z],i)=>{
  const [u,v]=i?path[i-1]:start;
  return d+Math.hypot(x-u,z-v);
},0);
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),path,min:length-.3,max:length+.3,limit:.16});
