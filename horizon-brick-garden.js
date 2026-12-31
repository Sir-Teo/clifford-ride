// Street-side arcade and brick garden between 5座 and 6座.
// Observation angles and estimated dimensions in docs/horizon-brick.md.
import {brickPoint as p,brickYaw as yaw,brickFace,brickY,curve,pads,width,slate} from './horizon-brick.js';
import {wingDetail} from './horizon-seven.js';

const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const leaf=[.167,.386,.089],bright=[.537,.791,.129];

function paving({ground,buf}){
  const tile=buf('plain',...p(18,2)),bond=buf('yihuBond',...p(18,2)),red=[1.68,1.21,1.18];
  const pt=([u,d])=>{
    const [x,z]=p(u,d);
    return {pos:[x,ground(x,z)+.067,z],tex:[(u+d)/4.66,(d-u)/4.66]};
  };
  // Keep the diagonal bond continuous across the curve and scooter pads.
  // The two charcoal edge courses follow the existing path outline.
  const clay=(...q)=>bond.quad(...q.map(t=>t.pos),up,q.map(t=>t.tex),red);
  // Retain the centreline on the cambered return towards 6座.
  const row=t=>[width,width-.116,0,.116-width,-width].map(w=>pt(t(w)));
  let a=row(curve[0]);
  for(let i=1;i<curve.length;i++){
    const b=row(curve[i]);
    for(const j of [0,3])tile.quad(a[j].pos,a[j+1].pos,b[j+1].pos,b[j].pos,up,uv,slate);
    for(const j of [1,2])clay(a[j],a[j+1],b[j+1],b[j]);
    a=b;
  }
  for(const [l,r,start,end]of pads){
    let A=pt([l,start]),B=pt([r,start]);
    for(let j=1;j<=6;j++){
      const d=start+(end-start)*j/6,L=pt([l,d]),R=pt([r,d]);
      clay(A,B,R,L);
      A=L;B=R;
    }
  }
}

function steps(W,items){
  const {box,ground,cyl,solid,walls}=W;
  const block=(u,d,y,w,h,l,c,m='plain')=>{
    const [x,z]=p(u,d);
    box(m,x,y,z,w,h,l,c,yaw);
  };
  for(const [u,h]of [[8.781,19.42],[29.326,19.477]]){
    const g=ground(...p(u,-.6))+.067;
    for(let j=0;j<2;j++){
      const top=g+(h-g)*(j+1)/3;
      block(u,-.446+.308*j,18.836,1.868,top-18.836,.31,'#8e8374');
      block(u,-.458+.308*j,top,1.891,.032,.332,'#605c56');
    }
    walls.push([...p(u-.937,-.593),...p(u+.937,-.593)]);
    // Dark returns and a narrow vent under the side arcade.
    block(u,2.365,h-.08,2.352,3.27,.122,'#605e54');
    block(u+.482,2.259,h+.012,1.022,2.64,.071,'#435353','foyer');
    block(u-.658,2.264,h+.24,1.133,.886,.071,'#4a4e4b');
    for(let i=0;i<7;i++)block(u-.658,2.186,h+.315+i*.106,1.125,.063,.098,'#a2a396');
  }
  for(const [u,d]of [[11.519,.57],[26.527,.693]]){
    const [x,z]=p(u,d),y=ground(x,z);
    solid(x,z,.114,.133);
    cyl('metal',x,y-.166,z,.073,.991,'#bb3022',8);
    cyl('metal',x,y+.633,z,.097,.084,'#cf4b34',9);
    block(u,d,y+.691,.319,.087,.119,'#b63924','metal');
  }
  for(const [u,d]of [[14.292,10.986],[21.345,10.977],[24.191,10.977]]){
    block(u,d,18.924,2.137,.767,.193,'#68665c');
    for(let j=0;j<6;j++)block(u,d-.174,18.977+j*.114,2.123,.081,.188,'#c7c4b9');
  }
  block(19.075,11.234,17.51,.154,47.48,.244,'#c0bdb6');
  // A burgundy moped tucked against the tree and a pale bike on the
  // 5座 side. Leave both pedestrian approaches clear.
  for(const [u,d,k,c]of [[7.241,-.992,.259,[.759,.789,.711]],[14.294,1.358,-.048,[.246,.042,.021]]]){
    const [x,z]=p(u,d);
    items.push({x,z,k:5,s:yaw+k,y:ground(x,z)+.067,c});
  }
}

// Individual leaves fan outwards and fold down towards their points.
// Use the double-sided grate material for the thin blades.
function tuft(W,u,d,Y,r,n,phase){
  const [x,z]=p(u,d),B=W.buf('metal',x,z);
  for(let i=0;i<n;i++){
    const a=phase+i*2.399,C=Math.cos(a),S=Math.sin(a),q=(i%4)*.129;
    const h=r*(.64+.06*Math.cos(i*1.42)+q),m=r*(1-q),w=r*(.089+.012*Math.sin(i*3));
    const pt=(l,t,e)=>[x+C*m*l-S*w*e,Y+t*h,z+S*m*l+C*w*e];
    const side=i%2===1?[.093,.245,.106]:[.131,.336,.117];
    for(const [l,t,k,L,T,K] of [[.02,.063,.291,.373,.738,.957],[.373,.738,.957,.765,.821,1],[.765,.821,1,1,.421+q,.058]]){
      const A=pt(l,t,-k),D=pt(L,T,-K),b=pt(l,t,k),c=pt(L,T,K);
      const y=m*(L-l),v=h*(t-T),f=Math.hypot(y,v);
      B.quad(A,b,c,D,[v*C/f,y/f,v*S/f],uv,side);
    }
  }
}

function planting(W,items){
  const {ground,beam,V}=W;
  const plant=(u,d,k,s,c)=>{
    const [x,z]=p(u,d);
    items.push({x,z,k,s,c,azimuth:u-d});
  };
  for(const [a,b,d]of [[10.158,13.967,-.304],[23.593,26.172,-.295],
    [11.657,14.276,4.857],[16.942,20.637,1.605],[23.213,26.218,5.412],
    [12.381,25.733,9.33]]){
    const n=Math.ceil((b-a)/.568);
    for(let i=0;i<=n;i++)plant(a+(b-a)*i/n,d,2,.647,d>1?leaf:bright);
  }
  for(const [u,d,s]of [[13.33,6.738,.778],[18.578,3.437,1.051],[24.846,6.483,.844]])
    plant(u,d,0,s);
  for(const [u,d,s]of [[5.951,-1.299,.596],[6.321,-.905,.422],[24.63,7.738,.485]])
    plant(u,d,1,s);
  for(const [u,d,r]of [[16.961,-3.224,.863],[17.476,-3.201,.773],[22.432,-3.17,.886],[22.976,-3.168,.815],
    [25.753,.098,.7],[12.13,3.456,.714],[23.679,2.597,.669],[12.867,8.886,.756],[26.747,.364,.937]]){
    tuft(W,u,d,ground(...p(u,d))-.069,r,16,u);
  }

  // A cluster of tall, branching stems beside the first 6座 pier.
  const [x,z]=p(31.934,-1.206),base=ground(x,z),root=V(x,base-.11,z);
  W.solid(x,z,.211,.241);
  for(const [u,d,h]of [[31.18,-.861,3.75],[32.363,-1.016,4.812],[32.249,-1.683,2.261],
    [31.331,-1.506,1.781],[31.966,-.682,3.091]]){
    const [a,b]=p(u,d);
    beam('plain',root,V(a,base+h+.205,b),.119,.138,'#705337');
    tuft(W,u,d,base+h-.225,h>3?1.192:.945,24,h);
  }
}

export function brickGarden(W,items){
  const a=W.pts(W.D.buildings[1153][4]),b=W.pts(W.D.buildings[1151][4]);
  if(!brickFace('5座',a,7)||!brickFace('6座',b,8))return;
  for(const [ring,i,dir]of [[a,7,1],[b,8,-1]]){
    wingDetail(W,ring,i,brickY,7,dir<0);
    wingDetail(W,ring,i+dir,brickY,8,dir<0);
  }
  paving(W);
  steps(W,items);
  planting(W,items);
}
