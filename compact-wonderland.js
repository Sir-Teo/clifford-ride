// Eight 学院路 towers, two inner towers and the southern pair. Reuse the
// existing tower windows, room lights and roof sheet for every face.
import {schoolPlan,frontLayout} from './wonderland-skyline.js';
import {shoppingCentre,wallSeed} from './architecture.js';
import {onTerrace} from './wonderland-terrace.js';

const white=[[.15,.15],[.15,.15],[.15,.15],[.15,.15]];

export function compactWonderland(t,B,R,lin){
  if(t.st!==2||t.floors!==33)return;
  const plan=schoolPlan(t.p);
  if(!plan)return;
  const {id,faces}=plan;
  const cream=lin('#eae6dc'),shadow=lin('#9e9b94'),metal=lin('#6b7377'),frame=lin('#686662');
  const roof=t.top,top=roof-1.4;
  return function edge(i,bottom){
    const kind=faces[i]?.[0];
    if(!kind)return false;
    const [x,z]=t.p[i],[X,Z]=t.p[(i+1)%t.p.length];
    // Two more storeys show where the front of the podium is low.
    const levels=t.floors-shoppingCentre.floors+(onTerrace((x+X)/2,(z+Z)/2)?2:0),foot=top-3.1*(levels-1);
    const L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L,N=[-v,0,u];
    const P=(s,d,y)=>[x+s*u-d*v,y,z+s*v+d*u];
    function solid(a,b,y,Y,d,c){
      R.quad(P(a,d,y),P(b,d,y),P(b,d,Y),P(a,d,Y),N,white,c);
    }
    function end(s,d,D,y,Y,side,c){
      R.quad(P(s,d,y),P(s,D,y),P(s,D,Y),P(s,d,Y),[u*side,0,v*side],white,c);
    }
    let bay=0;
    function windows(a,b,balcony=false,d=.19){
      // The standard sheet uses variant 0 for a railing, 2 for a bank
      // of windows. Advance by whole cells so every floor shares the bay.
      const seed=wallSeed(id,i,bay++)&65520;
      const l=((balcony?0:2)-(seed>>4))&3,r=l+1,h=levels-1;
      B.quad(P(a,d,foot),P(b,d,foot),P(b,d,top),P(a,d,top),N,
        [[l,0],[r,0],[r,h],[l,h]],balcony?[.55,.54,.52]:[.9,.87,.84],seed,[.72,.72,1,1]);
    }
    function screen(a,b,h){
      const y=roof+h;
      solid(a,b,roof,y,.36,metal);
      for(const [s,side] of [[a,-1],[b,1]])end(s,-3.8,.36,roof,y,side,cream);
      solid(a,b,y-.15,y+.04,.45,frame);
    }
    // Flat stone covers the portion inside the podium. A limestone band
    // separates the first occupied floor from the service level below.
    solid(0,L,bottom,roof,0,cream);
    solid(kind==='join'?9.42:0,L,foot-.84,foot,.13,shadow);
    if(kind==='front'){
      const {width,inner,offsets,light}=frontLayout(id,L);
      if(light!=null)windows(light+.36,light+2.06);
      if(offsets.length===2)windows(width+.2,L-width-.2);
      for(const a of offsets){
        const b=a+width,l=a+(width-inner)/2,r=l+inner,m=(l+r)/2;
        windows(a+.17,l-.17);windows(l+.17,m-.38,true,.29);
        windows(m+.38,r-.17,true,.29);windows(r+.17,b-.17);
        solid(m-.37,m+.37,foot,top,.72,frame);
        for(const [s,side] of [[l,-1],[r,1]]){
          solid(s-.17,s+.17,foot,roof,.97,cream);
          end(s-.17*side,.18,.97,foot,roof,-side,shadow);
        }
        screen(l+.17,r-.17,4.47);
        for(const [p,q] of [[a+.17,l-.17],[r+.17,b-.17]])solid(p,q,roof,roof+1.92,.36,metal);
      }
    }else if(kind==='return'){
      const l=L*.338;
      windows(.36,l,true);windows(l+.25,(L+l)/2);windows((L+l)/2+.04,L-.29);
      screen(.36,l,2.8);
      solid(l+.34,L-.29,roof,roof+1.42,.36,metal);
    }else if(kind==='join'||kind==='end'){
      const from=kind==='join'?9.42:0,a=from+(L-from)*.37,b=a+(from?2.78:4.24);
      windows(a,b,true);
      for(const s of [a-.27,b+.27])solid(s-.27,s+.27,foot,roof,1.12,cream);
      if(!from)windows(b+.82,b+2);
    }else{
      const w=kind==='service'?L*.257:3.47;
      const n=kind==='service'?2:3;
      for(let j=0;j<n;j++){
        const s=.47+j*(w+.28),a=id===939||id===947?L-s-w:s;
        windows(a,a+w);
      }
    }
    return true;
  };
}
