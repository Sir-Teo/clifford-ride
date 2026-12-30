import {clippedHedge} from './street-hedge.js';

// 环湖南路 to the southwest ring. The path sweeps towards the hedge at
// the fork. Retain the raised street kerb in the two May 2017 panoramas.
// Each row gives the distance south, then the west and east edges.
const rows=[
  [844,278.2,280.6],[846.9,277.5,281.32],[848.2,276.12,282.76],
  [849.7,274.55,283.4],[851.2,272.85,282.47],[853.1,270.95,281.87],
  [854.4,272.65,281.73],[855.65,275.48,281.82],[857.25,276.14,282.23],
  [859.1,275.9,282.71],[861.6,275.41,283.32],[863.6,274.89,283.4],
  [865.58,274.46,283.4]
];
export function ringEntry(x,z,pad=0){
  if(x<270-pad||x>284+pad||z<844-pad||z>865.58+pad)return false;
  let i=1;
  while(i<rows.length-1&&rows[i][0]<z)i++;
  const [a,l,r]=rows[i-1],[b,L,R]=rows[i],t=Math.max(0,Math.min(1,(z-a)/(b-a)));
  return x>=l+(L-l)*t-pad&&x<=r+(R-r)*t+pad;
}
export function entryRise(z){
  return .117+.151*Math.max(0,Math.min(1,(z-859.1)/4.5));
}
export function moveRingVerge(items){
  for(const t of items){
    if(t.k>2||!ringEntry(t.x,t.z,.93))continue;
    if(t.k===1){
      t.x=t.z<860?285.92:t.x<280?271.48:289.34;
      t.z=t.z<860?855.2:859.09;
    }else if(t.k===0){t.x+=2.9}
    else{
      t.z=859.2+(t.x-275.5)*.41;
      t.x=t.x<280?273.24:288.31;
    }
  }
}

export function paveRingEntry({buf,lin,ground}){
  const tile=lin('#da9d87'),walk=lin('#c9bca6'),edge=lin('#ad9986');
  const row=([z,l,r])=>[l,l+.14,l+(r-l)*.33,l+(r-l)*.67,r-.14,r].map(x=>
    [x,ground(x,z)+entryRise(z)+.011,z]);
  let p=row(rows[0]);
  for(const record of rows.slice(1)){
    const q=row(record);
    for(let j=0;j<5;j++){
      const pts=[p[j],q[j],q[j+1],p[j+1]];
      const border=j===0||j===4;
      buf(border?'kerb':'pave',279,record[0]).quad(...pts,[0,1,0],
        pts.map(([x,,z])=>[x*.59,z*.63]),border?edge:record[0]<=855.65?tile:walk);
    }
    for(const j of [0,5]){
      const a=j?p[j]:q[j],b=j?q[j]:p[j],low=([x,,z])=>[x,ground(x,z)-.1,z];
      buf('kerb',279,record[0]).quad(a,b,low(b),low(a),[j?1:-1,0,0],
        [[0,0],[1,0],[1,.17],[0,.17]],edge);
    }
    p=q;
  }
}

function plate(buf,x,y,z,m='white'){
  const panel=buf(m,x,z),p=(u,v,h)=>[x+u,y+v,z+h];
  return (l,r,b,t,c,left=0,right=0,h=.032)=>
    panel.quad(p(l,b,h),p(r,b,h),p(r-right,t,h),p(l+left,t,h),[0,0,1],
      [[0,0],[1,0],[1,1],[0,1]],c);
}

// White car silhouette below the letter. Both photographs show the
// pale border and a dark diamond above it. See docs/lake-ring-bays.md.
function parking({box,cyl,buf,solid,ground,lin}){
  const x=285.23,z=862.91,y=ground(x,z),navy='#253151';
  cyl('metal',x,y-.11,z-.055,.043,2.68,navy,7);
  box('metal',x,y+1.64,z,.77,.84,.05,navy);
  box('metal',x,y+2.55,z-.011,.337,.337,.04,'#225458',0,0,Math.PI/4);
  const bar=plate(buf,x,y,z),white=lin('#eeeee6'),blue=lin(navy);
  for(const u of [-.38,.364])bar(u,u+.016,1.65,2.47,white);
  for(const v of [1.65,2.456])bar(-.363,.363,v,v+.014,white);
  bar(-.147,-.061,1.922,2.398,white);
  bar(.078,.152,2.116,2.398,white);
  for(const v of [2.116,2.324])bar(-.061,.078,v,v+.074,white);
  // One visible wheel. The nose projects beyond the edge of the plate.
  bar(-.34,.432,1.674,1.755,white);
  bar(-.34,.414,1.755,1.911,white,.361,.222);
  bar(.414,.432,1.755,1.867,white,-.15938,.01);
  bar(.018,.128,1.672,1.797,blue,.022,.02,.041);
  for(const u of [.29,.366])bar(u,u+.045,1.744,1.792,blue,0,0,.041);
  solid(x,z,.12,.12);
}

// Broad square bases, sloping dark bands and a black cap. A single
// strip per side replaces the five stacks of capped cylinders.
function cones({box,ground,buf,solid,lin}){
  const z=865.97,dark=lin('#1d3154'),white=lin('#edece2');
  for(const x of [274.72,282.21]){
    const h=ground(x,z)+.15,B=buf('white',x,z);
    box('plain',x,h,z,.411,.085,.411,'#252935');
    for(const [u,v] of [[0,1],[1,0],[0,-1],[-1,0]]){
      const p=(d,j)=>{
        const t=j===0?0:j===7?.585:j*.083+d*.026,r=.14-.134*t;
        return [x+(u+d*v)*r,h+.085+t,z+(v-d*u)*r];
      };
      for(let j=0;j<7;j++)B.quad(p(-1,j),p(1,j),p(1,j+1),p(-1,j+1),
        [u,.134,v],[[0,0],[1,0],[1,1],[0,1]],j%2?white:dark);
    }
    box('plain',x,h+.661,z,.126,.049,.126,'#1e2226');
    solid(x,z,.397,.397);
  }
}

export function ringFurniture(site){
  const {box,cyl,solid,ground}=site;
  for(const [x,z] of [[282.59,861.57],[282.67,862.37]]){
    const y=ground(x,z)+entryRise(z);
    box('plain',x,y,z,.571,.879,.648,'#246591');
    // The southern bin is open with its lid folded behind it.
    box('plain',x,y+.865,z,.621,.059,.69,'#326a9c');
    if(z>862){
      box('plain',x,y+.921,z,.531,.012,.601,'#101f37');
      box('plain',x+.345,y+.317,z,.063,.608,.676,'#285481');
    }else{
      box('plain',x,y+.924,z,.516,.043,.596,'#396997');
      box('plain',x-.328,y+.896,z,.092,.039,.38,'#192934');
    }
    for(const s of [-1,1])box('plain',x+.192,y-.01,z+s*.298,.121,.139,.087,'#212428');
    solid(x,z,.66,.68);
  }
  // Low green markers, a blue parking plate and striped cones frame
  // the opening. Keep the centre clear between the two cones.
  for(const [x,z] of [[274.32,862.17],[282.5,855.75]]){
    const y=ground(x,z)+.12;
    cyl('metal',x,y-.16,z-.025,.031,1.126,'#345242',7);
    const west=x<280,w=west ? .566 : .864;
    box('plain',x,y+.73,z,w,.42,.044,west?'#16443f':'#235566');
    const bar=plate(site.buf,x,y,z,'plain'),ink=site.lin('#d9e4d3');
    // The western marker has a legible 2. Leave the smaller writing abstract.
    if(west){
      for(const v of [.933,1.057])bar(-.131,-.05,v,v+.023,ink);
      bar(-.071,-.05,1.019,1.057,ink);
      bar(-.131,-.102,.956,1.019,ink,.06,-.052);
    }
    for(const v of [.796,.851])bar(-w*.395,w*.395,v,v+.014,ink);
    solid(x,z,w,.114);
  }
  parking(site);
  cones(site);
  clippedHedge(site,z=>285.5-.09*(z-863)**2,860.42,863.36,3.41,.717,[.83,1,.57]);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=(s>0?283.67:274.77)+s*(.91+j*1.73);
      const z=s>0?858.6:859.8;
      box('hedge',x,ground(x,z)-.09,z,1.78,.74+.05*Math.sin(x),3.98,'#94ac51');
      box('hedge',x,ground(x,z-2)-.07,z-2,1.8,.63,.65,s>0?'#78333c':'#738845');
    }
  }
}
