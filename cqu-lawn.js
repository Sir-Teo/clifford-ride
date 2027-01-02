// The corner garden between 福华十二街 and 十三街, with guard booth 25, and
// booth 26 among the parking bays on 福荫路. Read from nine street views of
// 2 May 2017. See docs/cqu-corners.md.
import {clippedHedge} from './street-hedge.js';
import {cycad} from './funing-garden.js';
import {bayLift,kerbX,skew} from './academy-back-plan.js';
import {bins,card,cquSheet,lamp} from './cqu-corners.js';

const cream='#e9e3d2',edge='#d7cfba',frame='#eef0ec',uv=[[0,0],[1,0],[1,1],[0,1]];

// Stamped cream panels, white sliding sashes and a thin wavy roof.
export function domedBin({cyl,solid},x,z,y){
  cyl('plain',x,y-.05,z,.2,.72,'#23292b',10);cyl('plain',x,y+.2,z,.208,.26,'#d5d2c8',10);
  cyl('plain',x,y+.74,z,.34,.2,'#2f3537',12,.1);cyl('plain',x,y+.66,z,.05,.1,'#23292b',6);solid(x,z,.44,.44);
}
export function lawnBoard(W,x,z,lift=0,face=-1){
  const y=W.ground(x,z)+lift;
  for(const d of [-.13,.13])W.box('metal',x,y-.1,z+d,.022,.86,.022,'#98a09a');
  card(W,[x-.03*face,y+.52,z],0,face,.46,.34,'lawn','green');
}
export function guardBooth(W,x,z,lift,number,door){
  const {box,buf,lin,ground,mats,solid,cyl}=W,y=ground(x,z)+lift,glass=mats.foyer?'foyer':'plain';
  const B=(m,u,h,v,w,H,d,c)=>box(m,x+u,y+h,z+v,w,H,d,c);
  B('plain',0,-.3,0,1.36,.4,1.36,'#a7a294');
  B('plain',0,.1,0,1.3,.78,1.3,cream);
  B('plain',0,1.86,0,1.3,.34,1.3,cream);
  B(glass,0,.88,0,1.2,.98,1.2,'#5b6b70');
  for(const u of [-1,1])for(const v of [-1,1])B('plain',u*.6,.1,v*.6,.17,2.1,.17,cream);
  const sides=[[1,0],[0,1],[-1,0],[0,-1]];
  for(const [a,b] of sides){
    const P=(u,h,d)=>[x+a*d-b*u,y+h,z+b*d+a*u];
    const bar=(u,h,d,w,H,t,c,m='plain')=>{
      const [X,Y,Z]=P(u,h,d);box(m,X,Y,Z,a?t:w,H,a?w:t,c);
    };
    if(a===door[0]&&b===door[1]){
      bar(0,.1,.655,.72,1.82,.04,'#dad4c3');bar(0,.98,.68,.48,.78,.02,'#4c5b60',glass);bar(.27,.95,.69,.035,.12,.04,'#4b4f4f','metal');
      continue;
    }
    // Two raised rectangles one above the other below the sill.
    for(const [h,H] of [[.17,.3],[.53,.24]]){
      for(const t of [0,H])bar(0,h+t,.656,.98,.03,.03,'#f3eee0');
      for(const u of [-.48,.48])bar(u,h,.656,.03,H+.03,.03,'#f3eee0');
    }
    bar(0,.85,.665,1.14,.055,.06,edge);
    for(const h of [.9,1.8])bar(0,h,.635,1.02,.05,.05,frame,'metal');
    for(const u of [-.49,-.02,.05,.49])bar(u,.9,.635,.045,.94,.05,frame,'metal');
  }
  // Roof with a shallow fall and a scalloped drip edge.
  const roof=buf('plain',x,z),top=y+2.42,R=.9,r=.64,N=7;
  for(const [a,b] of sides){
    const P=(u,h,d)=>[x+a*d-b*u,h,z+b*d+a*u],wave=i=>.035*Math.abs(Math.sin(i*Math.PI/2));
    for(let i=0;i<N;i++){
      const u=-1+2*i/N,U=-1+2*(i+1)/N,l=y+2.25-wave(i),L=y+2.25-wave(i+1);
      roof.quad(P(u*R,l+.06,R),P(U*R,L+.06,R),P(U*r,top,r),P(u*r,top,r),[a*.5,.86,b*.5],uv,lin('#ddd6c6'));
      roof.quad(P(u*R,l-.02,R),P(U*R,L-.02,R),P(U*R,L+.06,R),P(u*R,l+.06,R),[a,0,b],uv,lin('#cbc3b1'));
      roof.quad(P(u*.6,y+2.2,.6),P(U*.6,y+2.2,.6),P(U*R,L-.02,R),P(u*R,l-.02,R),[0,-1,0],uv,lin('#a9a292'));
    }
  }
  roof.quad([x-r,top,z-r],[x-r,top,z+r],[x+r,top,z+r],[x+r,top,z-r],[0,1,0],uv,lin('#e4dece'));
  cyl('plain',x-.34,top-.01,z+.2,.055,.12,'#b92f2b',8,.045);
  card(W,[x+.67,y+1.9,z],0,-1,.36,.22,number,'back');
  card(W,[x+.66,y+1.9,z+.42],0,-1,.16,.16,'red','back');
  solid(x,z,1.36,1.36);
}
export function parasol(W,x,z,lift,c='#c6b9b7'){
  const {cyl,ground,buf,lin,walls}=W,y=ground(x,z)+lift,b=buf('plain',x,z),R=1.22;
  cyl('plain',x,y-.02,z,.24,.1,'#77746d',10);
  cyl('metal',x,y,z,.024,2.5,'#b9bab5',7);
  for(let i=0;i<8;i++){
    const t=i*Math.PI/4+.2,T=t+Math.PI/4,m=(t+T)/2,p=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    const C=lin(c),n=[.33*Math.cos(m),.94,.33*Math.sin(m)];
    b.quad(p(T,R,1.98),p(t,R,1.98),p(t,.55,2.29),p(T,.55,2.29),n,uv,C);
    b.quad(p(T,.55,2.29),p(t,.55,2.29),p(t,.03,2.44),p(T,.03,2.44),n,uv,C);
    b.quad(p(T,R,1.84),p(t,R,1.84),p(t,R,1.98),p(T,R,1.98),[Math.cos(m),.1,Math.sin(m)],uv,lin('#b3a5a4'));
  }
  walls.push([x-.05,z,x+.05,z]);
}
function bench({box,ground,solid},x,z,a,w=1.95){
  const y=ground(x,z);
  for(const d of [-.6,.6]){
    const X=x+d*Math.cos(a),Z=z-d*Math.sin(a),b=ground(X,Z)-.1;
    box('plain',X,b,Z,.34,y+.36-b,.34,'#a39a8a',a);
  }
  box('plain',x,y+.35,z,w,.1,.47,'#c9c6bf',a);
  solid(x,z,w,.47,a);
}

// Ends of the red ribbon at the gable, its outer bend and the far tip.
const ribbon=[[581.6,-136.4],[584.2,-137.1],[586.5,-139.3],[587.6,-142.8],[587.3,-146.6],[586,-150.2],[584.7,-154],[583.4,-158.6]];
function bed(W,compact){
  const {ground,buf,lin}=W,dye=['#7d1f45','#a83262','#5b1a33','#c0507c'].map(lin),step=compact?.58:.34;
  let count=0;
  for(let i=0;i+1<ribbon.length;i++){
    const [x,z]=ribbon[i],[X,Z]=ribbon[i+1],l=Math.hypot(X-x,Z-z),nx=(z-Z)/l,nz=(X-x)/l;
    const B=buf('plain',x,z),low=buf('hedge',x,z);
    // A dark mass under the spears hides the soil.
    for(const s of [-1,1]){
      const p=(t,d,h)=>{const u=x+(X-x)*t+nx*d,v=z+(Z-z)*t+nz*d;return [u,ground(u,v)+h,v]};
      const q=[p(0,s*.55,-.03),p(1,s*.55,-.03),p(1,0,.42),p(0,0,.42)];
      low.quad(...(s<0?q:[q[1],q[0],q[3],q[2]]),[nx*s*.6,.8,nz*s*.6],[[0,0],[l,0],[l,.7],[0,.7]],[.75,.2,.42]);
    }
    for(let t=step/2;t<l;t+=step)for(const d of [-.36,0,.36]){
      const k=count++,u=x+(X-x)*t/l+nx*d+.1*Math.sin(k*3),v=z+(Z-z)*t/l+nz*d+.1*Math.cos(k*5),y=ground(u,v)+.12;
      for(let j=0;j<(compact?3:5);j++){
        const a=j*6.283/(compact?3:5)+k*.79,c=Math.cos(a),s=Math.sin(a),H=.46+.17*Math.cos(j*4.7+1.7*k)+(d?0:.12);
        const p=(w,h,r)=>[u+r*c-w*s,y+h,v+r*s+w*c];
        B.quad(p(-.02,0,0),p(.05,H*.7,.2),p(0,H*.94,.42),p(-.055,H*.68,.2),[-c*.5,.86,-s*.5],
          [[0,0],[.2,.1],[.1,.2],[0,.1]],dye[(k+j)%4],undefined,[.5,.95,1,.85]);
      }
    }
  }
}
// Glossy blades as tall as a knee along the foot of the blank gable.
function foliage(W,compact){
  const {ground,buf,lin}=W,B=buf('plain',582,-148),shade=['#2f5a2b','#3c6d31','#244a26'].map(lin);
  for(let i=0;i<(compact?18:34);i++){
    const t=i/(compact?18:34),x=581.5+.55*Math.abs(Math.sin(i*2.1)),z=-138.2-21.5*t,y=ground(x,z);
    for(let j=0;j<5;j++){
      const a=-.9+j*.47+.5*Math.sin(i*3),c=Math.cos(a),s=Math.sin(a),H=.72+.3*Math.sin(i*5+j*2);
      const p=(w,h,r)=>[x+r*c-w*s,y+h,z+r*s+w*c];
      B.quad(p(0,.02,0),p(.17,H*.8,.3),p(0,H*.92,.72),p(-.17,H*.8,.3),[.3*c,.9,.3*s],
        [[0,0],[.2,.1],[.1,.2],[0,.1]],shade[(i+j)%3],undefined,[.45,.9,1,.9]);
    }
  }
}

export function cquLawn(W){
  const {roads,ground,box,cyl,D,solid}=W,r=roads[230];
  if(!D?.cqu||r?.n!=='福华路'||roads[702]?.n!=='福华十二街')return [];
  const compact=W.compact,items=[];
  cquSheet(W,compact);
  const j=r.p.findIndex(([,z])=>z<-149),[a,b]=r.p[j],[A,B]=r.p[j-1],axis=z=>a+(A-a)*(z-b)/(B-b);
  const kerb=z=>axis(z)-5.02;
  for(const [n,s] of [[-160.4,-143.8],[-142.2,-132.8]]){
    clippedHedge(W,kerb,n,s,.78,.66,W.lin('#9db38f'),.1);
    W.walls.push([kerb(n),n,kerb(s),s]);
  }
  // Low hedge by 十三街, broken where people cross to the bench. Stop
  // 09004800121705021641012069B shows the eastern run unbroken.
  for(const [w,e] of [[581.9,584.9],[586.5,594.9]]){
    clippedHedge(W,()=>-130.35,w,e,.7,.5,[.42,.56,.36],-.14,true);
    W.walls.push([w,-130.35,e,-130.35]);
  }
  lamp(W,594.2,-130.35,.07);bins(W,588.9,-129.55,1,.07,['#2a5fae','#33373b']);
  // Worn slabs between the lawn and the hedge, and across the gap.
  for(const [x,z,w,d,c] of [[595.25,-156.1,.62,3.1,'#aaa79d'],[595.1,-139.3,.62,3.4,'#a5a297'],[595.3,-143.25,1.5,.72,'#9f9b90'],[595.2,-142.5,1.3,.62,'#aba79b'],
    [593.1,-160.35,.95,.5,'#9d998d'],[593.3,-159.7,1,.5,'#a8a498'],[593,-159.05,.9,.48,'#a09c90']])
    box('plain',x,ground(x,z)-.06,z,w,.1,d,c,.03*Math.sin(x*9+z));
  bench(W,588,-133.9,.2);bench(W,585.1,-161.7,.06);bench(W,594.7,-136.2,Math.PI/2+.03);
  bed(W,compact);foliage(W,compact);
  for(const [x,z,h] of [[585.3,-147.6,.86],[584,-151.6,1.3],[585.6,-153.4,.55]])cycad(W,x,z,h);
  // Yellow and green shrubs in front of the northern half of the ribbon.
  for(let i=0;i<16;i++){
    const t=i>>1,b=i%2;
    items.push({x:588.5-.34*t+.62*b+.16*Math.sin(i*2.7),z:-149-1.02*t-.4*b,k:2,s:.58+.08*Math.sin(i*4),
      c:i%3?[1.85,1.85,.6]:[1.25,1.5,.66]});
  }
  for(const [x,z,s,c] of [[583.2,-139.4,.62],[584.9,-141.6,.7],[585.2,-144.6,.6],[582.8,-144.2,.9],[583.1,-157,.7],[583.9,-149.3,1.2,[1.25,.8,.84]]])
    items.push({x,z,k:2,s,c:c??[.5,.8,.42]});
  // The last four stand close round the gable of 福临一街, which shows only
  // between their trunks. Stop 09004800121705021545261839B.
  for(const [x,z,s] of [[583.6,-140.6,.86],[583.1,-146.2,1.05],[583.2,-154.9,.97],[596.1,-156.6,.74],[596.2,-146.8,.8],
    [613.5,-569.6,.98],[619.2,-568.9,1.12],[626.6,-551.6,1.08],[633.2,-549.8,1.14]])
    items.push({x,z,k:0,s,crown:z%2>-1?1:0,azimuth:z,c:[.6,.78,.5]});
  // Litter bin with a domed lid, and a small green board.
  domedBin(W,594.9,-143.5,ground(594.9,-143.5));
  lawnBoard(W,594.5,-144.9);
  guardBooth(W,594,-161.95,0,'n25',[-1,0]);
  parasol(W,592.05,-162.3,0);
  box('plain',592.1,ground(592.1,-161.4)+.38,-161.4,.3,.05,.3,'#46617c');
  for(const u of [-.12,.12])for(const v of [-.12,.12])box('plain',592.1+u,ground(592.1,-161.4)-.03,-161.4+v,.03,.42,.03,'#3d546c');
  // Booth 26 between the bays, with a striped bollard at the corner.
  const X=kerbX+skew(-83.8)+1.75,Z=-83.8;
  guardBooth(W,X,Z,bayLift,'n26',[0,1]);
  parasol(W,X-.15,Z+2.15,bayLift,'#a99c9e');
  const Y=ground(X+1.1,Z-1)+bayLift;
  for(let i=0;i<5;i++)cyl('plain',X+1.1,Y+i*.16,Z-1,.055,.161,i%2?'#1f2120':'#e0b12c',8);
  W.walls.push([X+1.04,Z-1,X+1.16,Z-1]);
  box('plain',X+.5,ground(X+.5,Z+1.7)+bayLift+.4,Z+1.7,.32,.04,.32,'#8d8577');
  for(const u of [-.13,.13])for(const v of [-.13,.13])box('plain',X+.5+u,ground(X,Z+1.7)+bayLift-.02,Z+1.7+v,.03,.43,.03,'#6f6a60');
  W.canopyLamps?.push({x:594,z:-161.95,h:2.1},{x:X+.8,z:Z,h:2.1+bayLift});
  return items;
}
