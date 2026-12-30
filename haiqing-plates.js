// Looking south past the second set of teeth on the west drive,
// two covers precede a pale patch with five inset panels.
import {streetCastings} from './street-castings.js';
import {roadSample} from './road-brush.js';
import {at} from './road-surface.js';

// On either side of the northern crest, three covers form a loose
// triangle toward the curve. The paired inlet is by the west kerb.
export const westLids=[[72.7,2.28],[73.17,-.27],[75.37,1.24],
  [77.48,2.38],[81.64,2.1],[86.68,1.23],[207.45,1.27],[208.43,2.63]];
export const westInlets=[[86.34,3.46],[87.29,3.46],[207.16,3.481],[208.07,3.481]];

export function westPlates(r,surface,buf,lin){
  if(r.w!==7.6||r.p[10]?.[1]!==277)return;
  streetCastings(r,surface,buf,westInlets,westLids);
  const [x,z]=at(r,211),b=buf('plain',x,z),sample=roadSample(surface);
  const layout=(u,v,h)=>sample(210.14+.426*u+.874*v,.72+.874*u-.426*v,h);
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  function panel(a,c,l,r,h,colour){
    const p=(u,v)=>layout(u,v,h);
    // Horizontal cross points west. Walk the winding along it first.
    b.quad(p(a,l),p(c,l),p(c,r),p(a,r),[0,1,0],uv,lin(colour));
  }
  for(let j=0;j<5;j++){
    const a=.55*j,c=a+.55;
    panel(a,c,-.54,.54,.006,'#c4bfb1');
    panel(a+.007,c-.007,-.47,.47,.009,'#6e706c');
    panel(a+.044,c-.044,-.421,.421,.012,j%2?'#b4b0a5':'#acaea6');
    for(const s of [-.36,.36])panel(a+.214,c-.214,s-.015,s+.015,.015,'#636461');
  }
  panel(-.23,0,-.54,.54,.006,'#c4bfb1');
  panel(2.75,3.05,-.54,.54,.006,'#c4bfb1');
}
