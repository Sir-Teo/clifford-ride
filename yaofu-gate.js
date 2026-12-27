// The estate checkpoint across the side lane southwest of the tunnel.
// Local coordinates follow the first straight of road 48.
import {at} from './road-surface.js';

export function gateSpace(x,z){
  if(x<930||x>967||z< -500||z> -467)return false;
  const s=.366*(x-944.6)+.931*(z+495.8),t=.931*(x-944.6)-.366*(z+495.8);
  return t> -14&&t<12.7&&s>4.4&&s<19;
}
export function yaofuGate({ground,lin,box,buf,roads,solid}){
  const road=roads[48];
  if(road?.n!=='福宁路'||road.w!==8.5)return;
  const [x,z,u,v]=at(road,0),ry=Math.atan2(u,v),roof=ground(x,z)+5.45;
  const P=(s,t,y)=>[x+u*s+v*t,y,z+v*s-u*t];
  const level=(s,t)=>{const [a,,b]=P(s,t);return ground(a,b)};
  function block(s,t,y,w,h,d,color,mat='plain'){
    box(mat,...P(s,t,y),w,h,d,color,ry);
  }
  const paper='#ece9df',trim='#bcbeba',black='#2f3134',ochre='#d6aa3f';
  const UV=[[0,0],[0,1],[1,1],[1,0]],normal=[0,1,0],south=[u,0,v],north=[-u,0,-v];
  const deck=buf('plain',x,z);
  function face(a,b,c,d,n,tint){deck.quad(a,b,c,d,n,UV,lin(tint))}
  // Lay the paved shoulders outside the two live traffic lanes and
  // follow the grade under the triangular space beside the western fork.
  for(const side of [-1,1]){
    const max=side===1?18:13,top=(s,t)=>level(s,t)+(Math.abs(t)<6.4?.32:.16);
    for(let s=6;s<max;s++)for(let j=0;j<7;j++){
      const Q=(S,T)=>{
        const t=side*(4.29+T);
        const k=side<0?Math.min(S,20.6+t):S;
        return P(k,t,top(k,t));
      };
      const parts=[Q(s,j),Q(s+1,j),Q(s+1,j+1),Q(s,j+1)];
      if(side<0&&s>=20.6-4.29-j)continue;
      buf('lane',x,z).quad(...parts,normal,parts.map(([x,,z])=>[x*.31,z*.31]),lin('#cbc6bd'));
    }
  }
  // Two offset white roof bays, each with a shallow transverse arch,
  // narrow projecting fascias, transverse ribs and inset square lamps.
  for(const [a,b,t0,t1,y] of [[6.65,14.78,-9.52,4.97,roof],[9.1,17.11,4.97,10.23,roof+.32]]){
    const n=t1>8?5:10,height=t=>y+.26*(1-((2*t-t1-t0)/(t1-t0))**2);
    for(let j=0;j<n;j++){
      const p=t0+(t1-t0)*j/n,q=t0+(t1-t0)*(j+1)/n;
      const pt=(s,t,h)=>P(s,t,height(t)+h);
      const strip=(s,h,d,k,dir,col)=>face(pt(s,p,h),pt(s,q,h),pt(d,q,k),pt(d,p,k),dir,col);
      strip(a,.19,b,.19,normal,paper);
      strip(a,0,b,0,[0,-1,0],j%3?'#d3cfbf':'#cecbbb');
      for(const [s,dir] of [[a,north],[b,south]]){
        strip(s,-.04,s,.19,dir,paper);
        strip(s,-.07,s,-.04,dir,trim);
      }
      for(const f of [.06,.5,.94]){
        const s=a+(b-a)*f;
        strip(s,-.078,s+.076,-.078,[0,-1,0],trim);
        strip(s,-.078,s,0,north,paper);
        strip(s+.076,-.078,s+.076,0,south,paper);
      }
    }
    for(const t of [t0,t1])block((a+b)/2,t,y-.075,.095,.36,b-a+.06,paper);
    for(let t=t0+2.38;t<t1;t+=4.77)for(const s of [a+1.4,b-1.4]){
      block(s,t,height(t)-.101,.65,.135,.51,black);
      for(const j of [-1,0,1])block(s+j*.186,t,height(t)-.112,.15,.034,.45,'#edeae1','yaofuLamp');
    }
  }
  // The central island in the photographs would interrupt the mapped
  // lane and zebra. Span it overhead and put the readers beside the kerbs.
  for(const [t,front,rear] of [[-9.21,7.25,10.55],[-4.98,7.52,14.14],[4.98,9.36,15.88],[9.93,9.74,16.45]]){
    for(const s of [front,rear]){
      const y=level(s,t),cap=roof+(t>4?.81:.49);
      block(s,t,y-.22,.29,cap-y+.22,.32,paper);
      block(s,t,y+.11,.49,.35,.53,black);
      block(s,t,y+.21,.5,.12,.54,ochre);
      block(s,t,y+.52,.305,.06,.33,trim);
      const [x,,z]=P(s,t);solid(x,z,.5,.54,ry);
    }
    const s=t< -8?8.86:11.79,y=level(s,t)+(Math.abs(t)<6?.32:.18);
    block(s,t,y-.08,.32,1.03,.44,'#676d6b','metal');
    block(s,t,y+.9,.36,.21,.5,black);
    block(s-.26,t,y+.98,.26,.055,.035,'#73d88d','yaofuLamp');
    block(s,t,y+1.11,.087,2.61,.083,paper);
    for(let j=0;j<4;j++)block(s,t,y+1.28+j*.62,.091,.19,.088,'#c34335');
    block(s+.59,t,y-.07,.096,1.55,.086,black);
    block(s+.59,t,y+1.44,.21,.22,.41,trim);
    block(s+.38,t,y+1.44,.17,.17,.04,black);
    const [x,,z]=P(s+.17,t);solid(x,z,.36,1.04,ry);
  }
  // White upper and coffee-coloured lower panels on the little booth.
  const s=7.38,t=-11.05,y=level(s,t)+.26;
  block(s,t,y-.58,2.68,1.53,2.12,'#715747');
  block(s,t,y+.95,2.68,1.86,2.12,'#dedaca');
  block(s,t,y+2.71,3.11,.26,2.58,'#6f685e');
  block(s,t,y+2.97,2.79,.16,2.25,'#827667');
  block(s,t,y+.92,2.76,.08,2.23,'#c7bead');
  block(s-1.1,t-.79,y+2.41,.29,.22,.05,'#b72a1a');
  block(s-1.1,t+.84,y+.26,.47,.51,.05,'#285482');
  for(const side of [-1,1]){
    block(s+side*1.08,t,y+1.08,1.78,1.2,.055,'#253339');
    block(s+side*1.13,t,y+1.08,.05,1.2,.051,'#a7ac9f');
    block(s,t+side*1.356,y+1.08,.043,1.2,1.36,'#253339');
  }
  const [X,,Z]=P(s,t);solid(X,Z,2.68,2.12,ry);
}
