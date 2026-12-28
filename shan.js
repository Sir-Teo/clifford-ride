import {westWalks} from './shan-west-plan.js';
import {makeShanWest} from './shan-west.js';
import {makeNotices} from './shan-notices.js';
// Spring Garden · 山泉居
import {makeShanAncillary} from './shan-ancillary.js';
import {fitYue} from './yue-site.js';
import {bowedBlock} from './yue.js';
import {shanTerrace} from './shan-terrace.js';
import {makeShanPark} from './shan-park.js';
import {makeShanCourt} from './shan-court.js';
import {shanWalks} from './shan-site.js';

// Sample both edges of each promenade against the hillside. The first
// section meets the spine at its exact angle. Thin pale stone bands pick
// out the two edges and the joints between fields of brick.
function promenade({ground,buf,lin},w){
  const bands=[-w.width/2,-w.width/2+.17,w.width/2-.17,w.width/2];
  const span=Math.abs(w.x-w.kerb(w.z)),n=Math.ceil(span/2);
  const at=(o,t)=>{
    const z=w.z+o,x=w.kerb(z)*(1-t)+w.x*t;
    return [x,ground(x,z)+.16,z];
  };
  const tile=lin('#c7a885'),edge=lin('#ddd0b8');
  const put=(m,p,c,normal)=>{
    const [x,,z]=p[0];
    buf(m,x,z).quad(...p,normal,p.map(([x,,z])=>[x/1.6,z/1.6]),c);
  };
  const close=(a,b,normal)=>{
    const bottom=([x,y,z])=>[x,y-.44,z];
    put('plain',[a,b,bottom(b),bottom(a)],edge,normal);
  };
  const dir=Math.sign(w.x-w.kerb(w.z));
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n;
    for(const [l,r,c] of [[a,b-.12/span,tile],[b-.12/span,b,edge]]){
      for(let j=1;j<bands.length;j++){
        const L=bands[j-1],R=bands[j];
        const p=[at(L,l),at(R,l),at(R,r),at(L,r)];
        const dx=p[3][0]-p[0][0],slope=(p[3][1]-p[0][1])/dx;
        const dz=(p[1][1]-p[0][1]-(p[1][0]-p[0][0])*slope)/(R-L);
        const len=Math.hypot(1,slope,dz);
        put('pave',dir>0?p:p.slice().reverse(),j===2?c:edge,[-slope/len,1/len,-dz/len]);
        if(j===1)close(p[0],p[3],[0,0,-1]);
        if(j===3)close(p[1],p[2],[0,0,1]);
        if(r===1)close(p[2],p[3],[dir,0,0]);
        if(l===0)close(p[0],p[1],[-dir,0,0]);
      }
    }
  }
}

export function makeShan(env,records){
  const sites=records.map(s=>fitYue(s,env.ground));
  for(const s of sites){
    env.tops.push({shan:s,p:s.p,st:1,name:'',floors:7,lo:s.base,top:s.base+21.48});
    shanTerrace(bowedBlock(env,s),s);
  }
  makeShanAncillary(env);
  for(const w of shanWalks)if(!westWalks[w.up])promenade(env,w);
  return [...makeNotices(env),...makeShanPark(env,sites),...makeShanCourt(env,sites),...makeShanWest(env,sites)];
}
