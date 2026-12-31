// The small green dome just before the 1座 portico, paired stone
// bollards, and the apron to the garage. See docs/horizon-court.md.
import {westGarage} from './horizon-garage.js';
import {westPoint as pos} from './horizon-parking.js';
import {fittings} from './horizon-verge.js';
import {cuiyiHydrant} from './cuiyi-east.js';
export const centre=[1258,246.5];
const [X,Z]=centre,[x0,z0]=pos(90,-3.547);
const D=Math.hypot(x0-X,z0-Z),cx=(x0-X)/D,cz=(z0-Z)/D;
const direction=Math.atan2(cz,cx),tau=Math.PI*2,up=[0,1,0];
const point=(r,a)=>[X+r*Math.cos(a),Z+r*Math.sin(a)];
const walkway=(r,u)=>[X+cx*r-cz*u,Z+cz*r+cx*u];
function level(r,apron){
  if(r>=6.46)return apron;
  if(r>=6.164)return apron+.124;
  if(r>=3.13)return apron+.248;
  if(r>=2.81)return apron+.392;
  if(r>=2.49)return apron+.536;
  return apron+.68;
}
export function arbourFloor(x,z,ground){
  if(x<1249||x>1264||z<240||z>254)return;
  const u=(z-Z)*cx-(x-X)*cz,r=(x-X)*cx+(z-Z)*cz;
  const radius=Math.hypot(x-X,z-Z);
  if(radius<=5.236)return level(radius,ground(x0,z0)+.196);
  if(r<=D+.152&&r>4.7&&Math.abs(u)<=(r>=D-1.157?1.711:1.113))return level(r,ground(x0,z0)+.196);
}

export function westCourt(W){
  const {ground,buf,solid,cyl,box,beam,V}=W,items=[];
  westGarage(W,items);
  const apron=ground(x0,z0)+.196,Y=level(0,apron),pave=buf('pave',X,Z),stone=buf('plain',X,Z);
  const quartz=[.662,.61,.534],charcoal=[.187,.179,.16],rim=[.355,.346,.318];
  const block='#c1ac8c',base='#e1d6bc',metal='#45433a';
  const paved=(v,c,n=up,M=pave)=>M.quad(...v,n,v.map(([x,y,z])=>[x*.79,z*.79]),c);
  const pt=(r,u,h)=>{const [x,z]=walkway(r,u);return [x,h,z]};
  // Two low risers from the approach and three darker treads under
  // the front arch. The raised flower bed supports the return path.
  for(const [s,t,w] of [[4.92,6.164,1.113],[6.164,6.46,1.113],[6.46,D-1.157,1.113],[D-1.157,D+.152,1.711]]){
    const y=level((s+t)/2,apron),above=level(s-.01,apron);
    if(above>y)paved([pt(s,-w,y),pt(s,-w,above),pt(s,w,above),pt(s,w,y)],rim,[cx,0,cz]);
    paved([pt(s,-w,y-.005),pt(s,w,y-.005),pt(t,w,y-.005),pt(t,-w,y-.005)],s===6.164?rim:quartz);
    for(const k of [-1,1]){
      const side=(r,h)=>pt(r,k*w,h);
      paved([side(s,y),side(t,y),side(t,y-1),side(s,y-1)],rim,[-cz*k,0,cx*k],stone);
    }
  }
  const ring=(r,a,y)=>{const [x,z]=point(r,a);return [x,y,z]};
  function annulus(lo,hi,y,c,lip){
    for(let i=0;i<48;i++){
      const a=direction+i*tau/48,b=a+tau/48;
      paved([ring(lo,a,y),ring(lo,b,y),ring(hi,b,y),ring(hi,a,y)],c);
      if(lip)paved([ring(hi,a,y),ring(hi,b,y),ring(hi,b,y-lip),ring(hi,a,y-lip)],
        rim,[Math.cos(a),0,Math.sin(a)],stone);
    }
  }
  annulus(3.075,5.236,Y-.432,quartz,1.844);
  annulus(4.834,4.952,Y-.424,charcoal);
  // Stop a rider at the retaining lip where the terrain falls away
  // behind the pavilion. Keep the front approach open between steps.
  for(let j=2;j<46;j++){
    const at=k=>point(5.221,direction+k*tau/48);
    W.walls.push([...at(j),...at(j+1)]);
  }
  for(const r of [3.13,2.81,2.49])annulus(r-.352,r,level(r-.17,apron),charcoal,.169);
  cyl('plain',X,Y-.182,Z,2.21,.182,'#9b907e',48);

  // Eight round columns support a perforated stone band. Short dark
  // projecting rafters surround a low, segmented blue-green dome.
  const col=i=>direction+(i+.5)*tau/8+(i===0?.071:i===7?-.071:0);
  for(let i=0;i<8;i++){
    const a=col(i),[x,z]=point(2.016,a);
    solid(x,z,.411,.411,-direction);
    for(const [h,r,H,R,c] of [[0,.282,.091,.282,base],[.091,.271,.089,.212,base],
      [.18,.212,2.377,.179,block],[2.557,.202,.119,.262,base],[2.676,.282,.083,.282,base]])
      cyl('plain',x,Y+h,z,r,H,c,12,R);
    if(i<7){
      const [u,v]=point(2.016,col(i+1));
      const seat=h=>V(x,Y+h,z),end=h=>V(u,Y+h,v);
      beam('plain',seat(.397),end(.397),.314,.115,'#8b745d');
      W.walls.push([x,z,u,v]);
    }
  }
  // The pale courses run continuously over the columns. Centre each
  // facet on a pier and meet the next at a mitre, without box end caps.
  const turn=tau/32,scale=1/Math.cos(turn/2);
  const band=(h,H,w)=>{
    const section=a=>{
      const r=(2.032-w/2)*scale,R=(2.032+w/2)*scale;
      return [ring(r,a,Y+h),ring(R,a,Y+h),ring(R,a,Y+h+H),ring(r,a,Y+h+H)];
    };
    let left=section(direction-turn/2);
    for(let i=0;i<32;i++){
      const a=direction+i*turn,right=section(a+turn/2),c=Math.cos(a),s=Math.sin(a);
      const normals=[[0,-1,0],[c,0,s],up,[-c,0,-s]];
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        stone.quad(left[j],left[k],right[k],right[j],normals[j],
          [[0,0],[0,j%2?H:w],[.4,j%2?H:w],[.4,0]],quartz);
      }
      left=right;
    }
  };
  band(2.738,.12,.348);
  band(3.174,.103,.374);
  for(let i=0;i<32;i++){
    const a=direction+i*turn;
    const course=(r,h,w,H,l,c)=>{
      const [x,z]=point(r,a);
      box('plain',x,Y+h,z,w,H,l,c,Math.PI/2-a);
    };
    course(2.032,2.855,.161,.319,.281,base);
    course(1.998,3.272,.142,.147,1.058,'#634f40');
  }
  const roof=buf('foyer',X,Z);
  // The ribs rise steeply from the rafters and flatten near the crown.
  const profile=Array.from({length:5},(_,k)=>[1.932*Math.cos(k*.38),Y+3.296+1.056*Math.sin(k*.38)]);
  for(let i=0;i<20;i++)for(let j=0;j<4;j++){
    const a=i*tau/20,b=(i+1)*tau/20;
    const [r,h]=profile[j],[R,H]=profile[j+1];
    const v=[ring(r,a,h),ring(R,a,H),ring(R,b,H),ring(r,b,h)];
    const dr=(r-R)*Math.cos(tau/40),dh=H-h,l=Math.hypot(dr,dh),t=(a+b)/2;
    const n=[Math.cos(t)*dh/l,dr/l,Math.sin(t)*dh/l];
    paved(v,[.089,.203,.198],n,roof);
    beam('metal',V(...v[0]),V(...v[1]),.036,.031,metal);
  }
  cyl('metal',X,Y+4.337,Z,.137,.093,metal,12,.05);

  for(const k of [-1,1]){
    const [x,z]=walkway(D-.138,k*1.564),y=apron;
    cyl('plain',x,y-.03,z,.183,.397,'#e8e5dc',12);
    cyl('plain',x,y+.367,z,.189,.034,'#f6f3ed',12);
    solid(x,z,.382,.382);
  }
  for(let i=0;i<29;i++){
    const a=i*tau/29;
    if(Math.cos(a)>.887)continue;
    const [x,z]=point(5.633,direction+a);
    items.push({x,z,k:2,s:1.189,c:[.382,.716,.328]});
  }
  for(const [s,t] of [[84.02,-5.78],[97.03,-5.611],[101.03,-4.728]]){
    const [x,z]=pos(s,t);
    items.push({x,z,k:0,s:.953,azimuth:s,stretch:.991,crown:0});
  }
  for(const k of [-1,1])for(let i=0;i<12;i++){
    const [x,z]=pos(90+k*(2.81+i*.683),-4.274);
    items.push({x,z,k:2,s:.727,c:[.52,.803,.331]});
  }
  // The white bollards straddle a half-round dark inlay.
  for(let j=0;j<18;j++){
    const U=i=>Math.PI*i/18;
    const v=(r,i)=>pt(D-r*Math.sin(U(i)),r*Math.cos(U(i)),apron+.008);
    paved([v(.823,j),v(.892,j),v(.892,j+1),v(.823,j+1)],charcoal);
  }
  for(let j=0;j<14;j++){
    const k=j<7?-1:1,r=5.364+(j%7)*.397;
    if(k<0&&r>5.77)continue;
    const [x,z]=walkway(r,k*(1.578+.157*Math.cos(j)));
    items.push({x,z,k:2,s:1.197,c:[.41,.72,.292]});
  }
  cuiyiHydrant(W,...pos(86.2,-4.728));
  fittings(W,pos,[[85.35,-4.136],[98.23,-4.332],[127.26,-4.314]],[]);
  return items;
}
