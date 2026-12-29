// Exit A. The north footway meets the approach along the second segment
// of path 565 in the road array. Positive v points away from the stairs.
import {noticeStrip} from './metro-finishes.js';
const exitA=p=>p?.ref==='A'&&p.way===989257486;
const south=v=>-14.65-.024*v;
const lift=.126,end=12.6;
export function metroAHeight(x,z,ground,portal){
  if(!exitA(portal))return;
  const [a,b]=portal.front,c=Math.cos(portal.angle),s=Math.sin(portal.angle);
  const u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c;
  if(v< -portal.length||v>end||u<south(v)||u>4.76)return;
  if(u< -3.61||v>=2.8)return ground(x,z)+lift;
  if(v<0||u>3.61)return;
  return ground(a,b)+(v<1.69?.46:.355-.105*Math.min(2,Math.floor((v-1.69)/.37)));
}

export function metroAApproach(W,portal){
  if(!exitA(portal))return;
  const {box,solid,ground,mats,lin,buf,sign}=W;
  const {point:P,angle,length:L}=portal;
  const grade=(u,v)=>ground(...P(u,v)),y=grade(0,0);
  const Q=(u,h,v)=>{const [x,z]=P(u,v);return [x,h,z]};
  const block=(u,h,v,w,H,d,c,m='metroGranite')=>box(m,...Q(u,h,v),w,H,d,c,angle);
  const batch=buf('metroBlock',...P(-6,0));
  const up=[0,1,0],stone='#d5cfca',tile='#c1b9b5',guide='#daa847';
  // The longitudinal yellow strip parallels the street. Keep this bend
  // clear all the way out to the north-side footway.
  function strip(left,right,a,b,col){
    const n=Math.ceil((b-a)/1.2);
    for(let j=0;j<n;j++){
      const v=a+(b-a)*j/n,V=a+(b-a)*(j+1)/n;
      const q=[[left??south(v),v],[left??south(V),V],[right,V],[right,v]];
      batch.quad(...q.map(([u,v])=>Q(u,grade(u,v)+lift,v)),up,q.map(([u,v])=>[u*.62,v*.62]),lin(col));
    }
  }
  const lines=[-L,-13.5,-12.78,-8.5,-7.78,-3.5,-2.78,1.5,2.22,2.8,6.5,7.22,end];
  for(let j=1;j<lines.length;j++){
    const a=lines[j-1],b=lines[j],c=Math.abs(b-a-.72)<.01?'#be8179':tile;
    strip(null,-12.13,a,b,c);
    strip(-12.13,-11.68,a,b,guide);
    for(let i=0;i<6;i++)strip(-11.68+8.07*i/6,-11.68+8.07*(i+1)/6,a,b,c);
    if(a>=2.8)strip(-3.61,4.76,a,b,stone);
  }
  // Raised granite beds hold the planting off both ends of the landing.
  for(const side of [-1,1]){
    const u=side*4.18;
    block(u,y-.17,-.83,1.12,.99,6.46,stone);
    block(u,y+.82,-.83,1.18,.075,6.52,'#e4dccb');
    block(u,y+.89,-.83,.97,side<0?.42:.17,6.31,'#6a8934','hedge');
    solid(...P(u,-.83),1.14,6.46,angle);
  }
  // Brushed steel post with a yellow collar beside the first tread.
  const [x,z]=P(-3.24,3.34);
  W.cyl('metal',x,y+.1,z,.077,.81,'#a9afb1',10);
  W.cyl('plain',x,y+.74,z,.081,.098,'#efbb25',10);
  solid(x,z,.16,.16,angle);
  for(const u of [-2.16,0,2.16]){
    block(u,y+3.29,-.49,.146,.21,.48,'#737578','metal');
    block(u,y+3.26,-.49,.119,.034,.39,'#fffde6',mats.yardLamp?'yardLamp':'white');
  }
  for(const dir of [-1,1])
    sign('',...Q(3.58+dir*.054,y+2.16,-2.36),angle+dir*Math.PI/2,1.93,.84,
      {draw:noticeStrip,pixelsPerMetre:96});
}
