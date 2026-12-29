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

export function ringFurniture({box,cyl,solid,ground}){
  for(const [x,z] of [[282.59,861.57],[282.67,862.37]]){
    const y=ground(x,z)+entryRise(z);
    box('plain',x,y,z,.571,.879,.648,'#246591');
    box('plain',x,y+.879,z,.625,.102,.695,'#337ba8');
    box('plain',x-.328,y+.896,z,.092,.039,.38,'#192934');
    for(const s of [-1,1])cyl('plain',x+.192,y-.01,z+s*.298,.072,.138,'#212428',6);
    solid(x,z,.66,.68);
  }
  // Low green markers, a blue parking plate and striped cones frame
  // the opening. Keep the centre clear between the two cones.
  for(const [x,z] of [[274.32,862.17],[282.5,855.75]]){
    const y=ground(x,z)+.12;
    cyl('metal',x,y-.16,z,.031,1.126,'#345242',7);
    box('plain',x,y+.73,z,.864,.42,.044,'#235546');
    box('white',x,y+.808,z+.023,.717,.017,.012,'#d9e4d3');
    solid(x,z,.86,.09);
  }
  const px=285.23,pz=862.91,y=ground(px,pz);
  cyl('metal',px,y-.11,pz,.043,2.38,'#303e50',8);
  box('plain',px,y+1.74,pz,.77,.689,.05,'#26395c');
  const bar=(u,v,w,h)=>box('white',px+u,y+v,pz+.031,w,h,.018,'#f4f4ef');
  bar(-.145,1.856,.092,.46);
  bar(.134,2.07,.082,.206);
  for(const v of [2.044,2.233])bar(0,v,.306,.083);
  solid(px,pz,.12,.12);
  for(const x of [274.72,282.21]){
    const z=865.97,h=ground(x,z)+.15;
    box('plain',x,h,z,.411,.085,.411,'#252935');
    for(let i=0;i<5;i++)cyl('plain',x,h+.085+.117*i,z,.172-i*.024,.117,
      i%2?'#f5f3e9':'#213551',8,.148-i*.024);
    solid(x,z,.397,.397);
  }
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const x=(s>0?283.67:274.77)+s*(.91+j*1.73);
      const z=s>0?858.6:859.8;
      box('hedge',x,ground(x,z)-.09,z,1.78,.74+.05*Math.sin(x),3.98,'#94ac51');
      box('hedge',x,ground(x,z-2)-.07,z-2,1.8,.63,.65,s>0?'#78333c':'#738845');
    }
  }
}
