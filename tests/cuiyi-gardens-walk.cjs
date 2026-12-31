// All five garden walks, using the stepping stones between the first
// two, both avenues and the shelter on the way to the last crossing.
const {walks}=require('../data/map.json');
const section=i=>walks.find(w=>w.cuiyi===i).p;
const [turn,bench]=section(595);
const avenue=walks.find(w=>w.verge===8&&w.p.length>2).p.slice().reverse();
const start=[...section(575).at(-1),Math.PI/2];
const path=[
  ...section(575).slice().reverse().filter(([x])=>x>start[0]&&x<61.68),
  ...section(598),...section(576).filter(([x])=>x<62.17),
  [-130,-430.6,true],...section(577),[99,-368.3,true],
  ...section(578).slice().reverse(),[-129.6,-307.3,true],
  ...avenue.filter(([,z])=>z>=-307.35&&z<turn[1]),turn,[...bench,true],turn,
  ...avenue.filter(([,z])=>z>turn[1]&&z<-279.6),[-122.67,-279.64],
  ...section(579).filter(([x])=>x> -122.67)
];
const length=path.reduce((d,[x,z],i)=>{
  const [u,v]=i?path[i-1]:start;
  return d+Math.hypot(x-u,z-v);
},0);
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),path,min:length-.3,max:length+.3,limit:.16});
