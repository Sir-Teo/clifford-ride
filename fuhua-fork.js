// Where 福临路 leaves 福华路 beside the pool. Low clipped cover fills the
// planted island out to its kerbs, and a slip lane runs behind it along the
// pool. Stops 09004800121705021545312359B, 09004800121705021545346779B and
// 09004800121705021545402109B, 2 May 2017. The widths are fitted between the
// mapped kerbs and the pool rim.
import {cycad} from './funing-garden.js';
const island=[[605.62,-537.65],[606.5,-538.1],[614.9,-531.45],[615.2,-529],[613.9,-528],[608,-525.35],[606.4,-524.95],[605.62,-525.4]];
// North and south edge of the lane from 福华路 to 福临路.
const north=[[605.35,-524.75],[608.2,-525],[611.5,-526.6],[614.95,-528.35],[616.9,-530.7]];
const south=[[605.35,-520.6],[609.2,-520.5],[612.4,-522.45],[616.7,-523.2],[624.3,-524.85]];
const lane=[...north,...south.toReversed()];
// Near edge of 福临路.
const fulin=x=>-530.5+.79*(x-616.7);
const inside=(p,x,z)=>{
  let hit=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j];
    if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
  }
  return hit;
};
// The kerb opens at both ends of the lane. Beside the island it stays, with
// planting in place of the footway.
export const slipCut=(i,s,x,z)=>i===230?s>0&&z>-524.9&&z<-520.5:i===698&&x>616.7&&x<624.2&&z>fulin(x)-1.5;
export const coverCut=(i,s,x,z)=>i===230?s>0&&z>-541&&z<-520.5:i===698&&x>604&&x<624.2&&z>fulin(x)-1.5;
let drawn=false;
export const forkLift=(x,z)=>drawn&&x<625&&z<-520&&z>-532&&inside(lane,x,z)?.155:0;
export const atFork=(x,z)=>x>605&&x<625&&z<-520&&z>-538&&(inside(lane,x,z)||inside(island,x,z));

export function fuhuaFork({ground,buf,lin,walls,compact,cyl,box,solid,sign},items){
  // The lighter scene keeps both footways, so its cover stops behind them.
  const low=compact?[[607.8,-534.1],[613.1,-529.95],[612.8,-528.1],[608.6,-525.9],[607.8,-526]]:island;
  const B=buf('hedge',610,-530),green=[.66,.72,.36],mid=[609.6,-530],H=.3;
  const P=([x,z],h)=>[x,ground(x,z)+h,z],uv=q=>q.map(([x,,z])=>[x*.4,z*.4]);
  low.forEach((p,i)=>{
    const q=low[(i+1)%low.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);
    if(l<.01)return;
    const n=[(p[1]-q[1])/l,(q[0]-p[0])/l],out=Math.sign(n[0]*(p[0]-mid[0])+n[1]*(p[1]-mid[1]))||1;
    const drop=([x,z])=>[x-n[0]*out*.12,z-n[1]*out*.12];
    const a=drop(p),b=drop(q),top=[P(a,H),P(a.map((v,k)=>(v+mid[k])/2),H+.06),P(b.map((v,k)=>(v+mid[k])/2),H+.06),P(b,H)];
    const core=[P(a.map((v,k)=>(v+mid[k])/2),H+.06),P(mid,H+.06),P(mid,H+.06),P(b.map((v,k)=>(v+mid[k])/2),H+.06)];
    for(const t of [top,core]){
      const [u,v,w]=t,y=(v[2]-u[2])*(w[0]-u[0])-(v[0]-u[0])*(w[2]-u[2]);
      if(y<0)t.reverse();
      B.quad(...t,[0,1,0],uv(t),green);
    }
    const side=[P(p,.02),P(q,.02),P(b,H),P(a,H)];
    B.quad(...(out>0?side:[side[1],side[0],side[3],side[2]]),[n[0]*out,.25,n[1]*out],[[0,0],[l*.4,0],[l*.4,.2],[0,.2]],green);
    walls.push([...p,...q]);
  });
  // One tall fan palm and two cycads on a bare mound, a camera on a white
  // pole behind them. Each is placed by its bearing from the second stop.
  const [x,z]=[609.2,-530.5],y=ground(x,z);
  cyl('lane',x,y+H-.02,z,1.75,.26,'#5d4b3a',compact?8:16,.8);
  items.push({x,z,k:1,species:2,s:1.22,crown:1,lift:.45,azimuth:1,c:[.78,.95,.74]});
  solid(x,z,.8,.8);
  const W={ground,buf,lin,cyl,solid};
  cycad(W,607.5,-530.9,1.45);cycad(W,610.3,-529.5,1.6);
  {
    const u=608.5,v=-533.2,h=ground(u,v);
    cyl('metal',u,h,v,.075,5.2,'#dfe2e1',8,.05);
    box('metal',u-.45,h+5.05,v,.95,.06,.06,'#dfe2e1');box('white',u-.9,h+4.86,v,.32,.15,.14,'#cfd3d2');
    box('white',u-.12,h+2.5,v,.22,.4,.3,'#c9cdcb');
    solid(u,v,.2,.2);
  }
  // Direction board of the restaurant on one post by the northern tip, and
  // three boulders at the edge of the mound. Stop 09004800121705021545312359B.
  {
    const u=607.3,v=-535.1,h=ground(u,v);
    box('metal',u,h,v,.13,.9,.09,'#1b1b1b');box('plain',u,h+.72,v,.86,1.32,.06,'#171616');
    box('plain',u,h+.74,v-.034,.82,1.28,.012,'#35201a');
    sign?.(['祈福农家菜馆','Clifford Farm Restaurant','↑ 前行25米'],u,h+1.33,v-.043,Math.PI,.74,.62,{fg:'#c99a55',bg:'#35201a',serif:true,fill:.86,glow:0});
    solid(u,v,.9,.2);
  }
  for(const [u,v,r] of [[608.5,-532.25,.3],[607.75,-531.9,.33],[609.2,-532.1,.27]])
    for(const [k,t] of [[1,0],[.8,.62]])cyl('plain',u,ground(u,v)+.24+t*r,v,r*k,r*.62,'#8d7864',7,.72);
  if(compact)return;
  drawn=true;
  const L=buf('lane',612,-525),K=buf('kerb',612,-525),tint=lin('#b4bcc2'),m=3;
  for(let i=1;i<north.length;i++)for(let j=0;j<m;j++){
    const at=(k,t)=>P(north[k].map((v,c)=>v+(south[k][c]-v)*t/m),.155),q=[at(i-1,j),at(i-1,j+1),at(i,j+1),at(i,j)];
    L.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.31,z*.31]),tint);
  }
  // The kerbs meet in a blunt nose, with plain road in front of it.
  const nose=[[605.45,-537.95],[605.62,-538.34],[606.02,-538.56],[606.4,-538.43]],tip=[605.38,-539.2];
  for(let i=1;i<4;i++){
    const p=nose[i-1],q=nose[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l,-(q[0]-p[0])/l],back=([x,z])=>[x-n[0]*.2,z-n[1]*.2];
    L.quad(P(p,.155),P(q,.155),P(tip,.155),P(tip,.155),[0,1,0],[p,q,tip,tip].map(v=>v.map(a=>a*.31)),tint);
    K.quad(P(back(p),.27),P(back(q),.27),P(q,.27),P(p,.27),[0,1,0],[[0,0],[l,0],[l,.17],[0,.17]],lin('#77797a'));
    K.quad(P(q,.1),P(p,.1),P(p,.27),P(q,.27),[n[0],0,n[1]],[[0,0],[l*.5,0],[l*.5,.08],[0,.08]],lin('#5f6365'));
  }
  // A dark kerb round the back of the island.
  for(let i=2;i<7;i++){
    const p=island[i],q=island[i+1],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(p[1]-q[1])/l,(q[0]-p[0])/l];
    const o=([x,z])=>{const e=n[0]*(x-mid[0])+n[1]*(z-mid[1])>0?.17:-.17;return [x+n[0]*e,z+n[1]*e]},a=o(p),b=o(q);
    const t=[P(p,.27),P(q,.27),P(b,.27),P(a,.27)],y=(t[1][2]-t[0][2])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][2]-t[0][2]);
    if(y<0)t.reverse();
    K.quad(...t,[0,1,0],[[0,0],[l,0],[l,.17],[0,.17]],lin('#77797a'));
    const f=[P(a,.1),P(b,.1),P(b,.27),P(a,.27)],g=Math.sign(n[0]*(a[0]-mid[0])+n[1]*(a[1]-mid[1]));
    const c=(f[1][0]-f[0][0])*n[1]*g-(f[1][2]-f[0][2])*n[0]*g;
    K.quad(...(c>0?f:[f[1],f[0],f[3],f[2]]),[n[0]*g,0,n[1]*g],[[0,0],[l*.5,0],[l*.5,.08],[0,.08]],lin('#5f6365'));
  }
}
