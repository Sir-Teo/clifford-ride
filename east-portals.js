// Two very different corners of 第十九街 in the May 2017 traverse.
// Geometry and placement estimates are in docs/east-portals.md.
import {twentiethGate} from './east-twentieth-gate.js';

const white='#f3f2ed',stone='#d6d5ce',lead='#6a7071',dark='#434744';
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function eastPortalBlocked({k,x,z}){
  if(k>2)return false;
  return x>1137&&x<1164.5&&z>47&&z<75.2||
    x>847&&x<869.2&&z>96&&z<111.4;
}

// 福临路. The old sliding screen is drawn back to leave the mapped
// road open. Keep the columns outside the full 8.5 m carriageway.
function gateway({ground,box,solid,buf,lin}){
  const x=858.14,z=104.1,y=ground(x,z);
  const piece=(u,v,t,w,h,d,c,m='white',slope=0)=>
    box(m,x+u,y+v,z+t,w,h,d,c,0,0,slope);
  piece(0,4.36,0,10.9,.32,5.04,stone);
  piece(0,4.30,0,9.98,.08,4.91,'#777066');
  for(const a of [-1,1]){
    const B=buf('plain',x,z);
    B.quad([x-5.36,y+4.67,z+a*2.49],[x+5.36,y+4.67,z+a*2.49],
      [x+.024,y+6.35,z+a*2.49],[x-.024,y+6.35,z+a*2.49],[0,0,a],uv,lin(white));
    piece(a*2.745,5.45,0,5.81,.163,5.56,lead,'metal',-a*.305);
    piece(a*2.74,5.37,0,5.75,.112,5.46,white,'white',-a*.305);
    piece(0,4.53,a*2.57,11.03,.125,.15,white);
    piece(a*7.28,3.93,0,5.13,.31,4.67,stone);
    piece(a*7.28,4.21,0,5.35,.12,4.96,white);
    piece(a*7.28,4.33,0,5.37,.073,4.99,lead,'metal');
    for(const u of [4.92,9.28]){
      const h=u===4.92?4.36:3.95;
      piece(a*u,-.24,0,.87,h+.24,4.35,white);
      piece(a*u,-.25,0,1.02,.91,4.47,'#c5c4bd');
      piece(a*u,h-.3,0,1.06,.24,4.48,stone);
      solid(x+a*u,z,1.02,4.47);
    }
    piece(a*7.11,-.25,0,3.58,1.09,3.81,white);
    piece(a*7.11,.84,0,3.63,.125,4.03,stone);
    solid(x+a*7.11,z,3.58,3.81);
    for(const side of [-1,1]){
      for(let j=0;j<13;j++)piece(a*(5.5+j*.27),.96,1.82*side,.057,3,.082,dark,'metal');
      for(const v of [1.18,3.64])piece(a*7.11,v,1.82*side,3.59,.083,.084,dark,'metal');
    }
    // Retracted leaves, running out behind the rear jambs.
    for(let j=0;j<17;j++)piece(a*(4.46+j*.189),.31,2.31,.079,2.97,.102,'#59605f','metal');
    for(const v of [.39,.98,2.88,3.18])piece(a*5.97,v,2.31,3.18,.086,.11,lead,'metal');
    piece(a*10.74,-.8,.41,2,4.53,1.96,stone);
    piece(a*10.74,3.69,.41,2.21,.154,2.13,white);
    solid(x+a*10.74,z+.41,2,1.96);
    for(const u of [6.89,9.7]){
      const X=x+a*u;
      box('hedge',X,ground(X,z-3.91)-.32,z-3.91,2.75,1.28,2.66,[.75,.89,.56]);
    }
  }
}

// Short branching crown with a scaly trunk, distinct from the taller
// feather palms on the avenue. Two folds catch the sun on each frond.
function cycad({ground,buf,cyl,lin},x,z,h,angle){
  const y=ground(x,z),B=buf('plain',x,z);
  cyl('plain',x,y-.12,z,.193,h+.14,'#463c2e',9,.237);
  for(let k=0;k<5;k++)cyl('plain',x,y+h-.19-k*.148,z,.239,.09,'#514537',8,.201);
  for(let i=0;i<19;i++){
    const a=angle+i*2.39996,c=Math.cos(a),s=Math.sin(a);
    const l=1.44+.24*Math.cos(i*7.32),v=i%3===0?.56:-.22+.29*Math.sin(i*1.9);
    const p=(r,b,t)=>[x+r*l*c-t*s,y+h+b,z+r*l*s+t*c];
    const tint=i%3===0?'#56783f':i%3===1?'#486c37':'#3d5b31';
    for(const j of [-1,1]){
      const n=[.31*c-j*.41*s,.857,.31*s+j*.41*c];
      const a=p(.48,.41+v*.3,0),b=p(.5,.32+v*.3,j*.133);
      B.quad(p(0,0,0),a,b,p(.04,0,j*.05),n,uv,lin(tint));
      B.quad(a,p(1,v,0),p(.95,v,j*.041),b,n,uv,lin(tint));
    }
    // One underside per blade across both folds, visible from below.
    const n=[-.32*c,-.94,-.32*s],col=lin('#354f29');
    B.quad(p(.04,0,.05),p(.04,0,-.05),p(.5,.32+v*.3,-.133),p(.5,.32+v*.3,.133),n,uv,col);
    B.quad(p(.5,.32+v*.3,.133),p(.5,.32+v*.3,-.133),p(.95,v,-.041),p(.95,v,.041),n,uv,col);
  }
}

function arcade(W){
  const {box,ground,solid}=W;
  const floor=ground(1158,66)+.718;
  const b=(x,z,l,w,d,h,c,m='white')=>box(m,x,floor+l,z,w,h,d,c);
  // The store stands on a shallow plinth above the sloping corner.
  b(1149,60,-1.36,21.2,18.8,1.36,'#aaa497');
  b(1149,60,-.103,21.26,18.86,.103,'#a6a095');
  // The arcade has deep shade even in the low-memory lighting mode.
  b(1147.94,59.5,0,18.92,15.96,.005,'#847f76');
  solid(1149,60,21.2,18.8);
  for(let i=0;i<5;i++){
    b(1159.79+i*.348,61,-1.36,.35,14.22,1.217-i*.143,'#aaa6a0');
    b(1159.81+i*.348,61,-.199-i*.143,.36,14.26,.063,'#ddd7c9');
  }
  for(let i=0;i<3;i++)
    b(1149,69.59+i*.37,-.92,21.2,.371,.778-i*.142,'#bdb7aa');
  // Front forecourt runs out to the existing sidewalk.
  const P=W.buf('plain',1149,72),point=(x,z)=>[x,ground(x,z)+.144,z];
  for(let j=0;j<6;j++)for(let i=0;i<24;i++){
    const X=1138.4+i*.97,Z=70.19+j*.735;
    P.quad(point(X,Z),point(X+.97,Z),point(X+.97,Z+.735),point(X,Z+.735),[0,1,0],uv,
      W.lin(['#b9b3a7','#c1b8ab','#c9beaf'][(j+i*7)%3]));
  }
  // Rear service wall and a dark, recessed shop behind the colonnade.
  b(1146,56,0,14.12,10.74,3.85,'#898b87');
  b(1146,61.37,0,13.32,.08,3.22,'#314345');
  b(1153.06,56.06,0,.08,9.28,3.22,'#344145');
  for(let i=0;i<9;i++){
    const x=1140.12+i*1.46;
    b(x,61.435,.29,1.385,.056,2.34,[.20,.24,.22],'glass');
    b(x,61.535,2.02,1.44,.07,.13,'#b7aa8c');
    b(x,61.49,2.75,1.45,.11,.185,'#fff1bd');
    if(i<6)b(1153.145,52.12+i*1.51,.21,.07,1.426,2.6,[.21,.24,.22],'glass');
  }
  for(const z of [54.08,59.72]){
    b(1153.61,z,0,.78,2.67,.82,'#484646');
    for(let row=0;row<3;row++){
      b(1153.68,z,.79+row*.421,.68,2.67,.085,'#6a5346');
      for(let j=0;j<6;j++)b(1153.67,z-1.09+j*.435,.878+row*.421,.5,.4,.234,
        ['#aba482','#685850','#8c5860','#687557','#b49f6b'][(j+2*row)%5]);
    }
  }
  for(const z of [51.4,56.8,62.5,67.94])
    for(const x of z<62?[1158.68]:[1139.48,1144.28,1149.08,1153.88,1158.68]){
      b(x,z,0,.52,.54,3.66,white);
      b(x,z,0,.67,.68,.39,'#aaa9a4');
      b(x,z,3.17,.78,.78,.31,stone);
      b(x,z,3.48,.94,.94,.16,white);
    }
  // Low western return, high corner bay and thin dark strip visible
  // under the east eaves. Keep the canopy open on both street sides.
  for(const [x,z,w,d,y] of [[1149.18,59.91,21.34,18.25,3.9],[1154.89,66.13,9.68,5.82,4.85]]){
    b(x,z,3.59,w,d,y-3.59,white);
    b(x,z,y-.08,w+.08,d+.08,.102,'#9b9d99');
    b(x,z,y,w+.18,d+.18,.148,stone);
    b(x,z,y+.13,w+.38,d+.38,.1,white);
    b(x,z,y+.23,w+.39,d+.39,.045,lead,'metal');
  }
  b(1149.17,59.91,3.55,21.17,18.19,.06,'#bdb9aa');
  b(1148.46,68.23,3.18,20.4,.81,.39,white);
  b(1159.18,57.12,3.4,.99,12.38,.24,'#506e6d');
  // Two colour panels at the end of the shop. Only the colour blocks
  // and arrangement are legible enough to reproduce.
  b(1159.07,65.15,2.35,.17,3.72,1.73,'#176792');
  b(1159.16,65.15,3.04,.02,3.72,1.04,'#49495d');
  for(const [i,c] of ['#9bb346','#d0a737','#b94c5e','#4c94ab'].entries())
    b(1159.18,65.8-i*.45,3.33,.035,.4,.52,c);
  for(let i=0;i<7;i++)b(1159.18,66.28-i*.37,2.63,.034,.21,.095,'#dfdac0');
  b(1159.1,67.45,.24,.12,.91,1.51,'#aa5860');
  b(1159.1,64.78,.15,.12,2.73,.96,'#69584b');
  for(let i=0;i<4;i++)b(1159.22,65.76-i*.645,.19,.11,.608,.83,i%2?'#8e8269':'#a79478');
  for(let i=0;i<4;i++){
    const x=1158.97-i*.78,z=73.36,l=ground(x,z)+.16;
    box('plain',x,l,z,.68,.79,.59,i<2?'#254a70':'#3e4340');
    box('plain',x,l+.79,z,.72,.078,.642,'#636762');
    box('white',x,l+.37,z+.298,.21,.19,.028,'#dfdfd7');
    solid(x,z,.68,.59);
  }
  for(let j=0;j<6;j++){
    const z=51.85+j*3.35;
    box('hedge',1162.85,ground(1162.85,z)-.21,z,1.91,.98,3.36,[.7,.88,.55]);
  }
  for(const [i,h] of [2.48,1.68,2.32,2.07,2.64].entries())
    cycad(W,1162.89+.25*Math.cos(i*3),69.2-i*3.54,h-.16,i);
}

export function eastPortals(site){
  if(site.roads[4]?.p[6]?.join()!=='858.1,82.6'||site.roads[4].p[7]?.join()!=='1169.8,81.6')return;
  gateway(site);
  arcade(site);
  twentiethGate(site);
}
