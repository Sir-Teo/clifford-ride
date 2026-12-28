// The two streets meet twice. Stay on the outer arc until it rejoins
// the straight road north of the gardens, then look towards the two gates.
import {itinerary} from './routing.js';
import {at} from './world.js';

export const breezeSpeed=2.12;
export function breezeTrip(roads){
  const main=roads[20],arc=roads[14];
  if(!main?.L[29]||!arc||main.one||arc.one||
      Math.abs(main.L[26]-821)>.6||Math.abs(arc.len-511)>.6)return null;
  const path=[];
  for(const [r,start,end] of [[main,542,main.L[26]],[arc,0,arc.len],[main,main.L[29],832]]){
    const dir=Math.sign(end-start),last=path.at(-1);
    if(last){
      const [x,z]=at(last.r,last.end),[X,Z]=at(r,start);
      if(Math.hypot(x-X,z-Z)>.001)return null;
    }
    let d=start;
    for(const s of [...r.L].sort((a,b)=>dir*(a-b))){
      if((s-d)*dir<=0||(end-s)*dir<=0)continue;
      path.push({r,start:d,end:s});
      d=s;
    }
    path.push({r,start:d,end});
  }
  const [x,z]=at(main,542),[X,Z]=at(main,832);
  return itinerary(path,{x,z},{x:X,z:Z,en:'The Breeze and Rainbow Court',zh:'迎风阁 · 倚云居'});
}
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
const glance=(d,c,r)=>ease(1-Math.abs(d-c)/r);
export function breezeView(d,remaining){
  const oval=glance(d,934,22),stop=ease((36-remaining)/31);
  const pan= .87*glance(d,32,35)+.98*glance(d,86,33)
    +.95*glance(d,160,39)+1.09*glance(d,209,35)-.43*glance(d,262,19)
    +.94*glance(d,305,23)+1.05*glance(d,345,25)+.8*glance(d,393,34)
    +.88*glance(d,467,41)+.87*glance(d,531,35)
    +.96*glance(d,615,38)+.96*glance(d,690,34)+.92*glance(d,739,29)
    +1.04*glance(d,885,53)-.88*oval-.787*stop;
  return {pan,tilt:.095+.31*pan*pan-.17*glance(d,177,52)-.25*glance(d,885,53)-.36*oval-.343*stop};
}
