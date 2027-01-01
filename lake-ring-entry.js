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
    if(t.k<3&&t.z>914&&fireWalk(t.x,t.z))t.x+=2.1;
    if(t.k===1&&t.x===277.3&&t.z===877.1)t.x=274.06;
    if(t.k===2&&t.z===878.2&&t.x>=276.3&&t.x<=282.1){
      t.z+=1.71+(t.x-276.3)*.86;
      t.x=t.x<279?276.83:283.28;
    }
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
  firePaving({buf,lin,ground});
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
      const a=j?p[j]:q[j],b=j?q[j]:p[j],low=([x,y,z])=>[x,y-entryRise(z)-.111,z];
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

// Share each square section so the diagonal bands meet on all four
// corners. The foot and taller black cap meet the taper without boxes.
function cones({ground,buf,solid,lin}){
  const z=865.97,dark=lin('#1d3154'),white=lin('#edece2'),rubber=lin('#1e2226');
  const uv=[[0,0],[1,0],[1,1],[0,1]],sides=[[0,1],[1,0],[0,-1],[-1,0]];
  for(const x of [274.72,282.21]){
    const h=ground(x,z)+.15,B=buf('white',x,z),ends=buf('plain',x,z);
    const section=(y,r,slope=0)=>sides.map(([u,v],j)=>{
      const d=j%2?slope:-slope,w=r-.14*d;
      return [x+(u-v)*w,h+y+d,z+(v+u)*w];
    });
    let bottom=section(0,.2055);
    const course=(top,mesh,c,lean)=>{
      const l=Math.hypot(1,lean);
      for(const [j,[u,v]] of sides.entries()){
        const k=(j+1)%4;
        mesh.quad(bottom[j],bottom[k],top[k],top[j],[u/l,lean/l,v/l],uv,c);
      }
      bottom=top;
    };
    course(section(.075,.14),ends,rubber,.0655/.075);
    for(let j=1;j<=7;j++){
      const t=j*.073;
      course(section(.075+t,.14-.14*t,j===7?0:.026),B,j%2?dark:white,.14);
    }
    course(section(.71,.052),ends,rubber,(.14-.14*.511-.052)/.124);
    ends.quad(...bottom,[0,1,0],uv,rubber);
    solid(x,z,.397,.397);
  }
}

export function ringFurniture(site){
  const {box,cyl,solid,ground}=site;
  for(const [x,z] of [[282.59,861.57],[282.67,862.37]]){
    const y=ground(x,z)+entryRise(z)+.011,B=site.buf('plain',x,z);
    const open=z>862,uv=[[0,0],[1,0],[1,1],[0,1]];
    const wall=site.lin('#246591'),rim=site.lin('#427bab'),inside=site.lin('#163860');
    // The body narrows to the wheel axle. Leave the open rim hollow.
    const ring=(w,d,h)=>[[x+w,y+h,z+d],[x+w,y+h,z-d],[x-w,y+h,z-d],[x-w,y+h,z+d]];
    const base=ring(.239,.274,-.012),top=ring(.305,.342,.924);
    const lip=ring(.268,.30,.924),bottom=ring(.251,.284,.594);
    for(const [j,u,v] of [[0,1,0],[1,0,-1],[2,-1,0],[3,0,1]]){
      const k=(j+1)%4;
      B.quad(base[j],base[k],top[k],top[j],[u,-.075,v],uv,wall,undefined,[.57,.57,1,1]);
      B.quad(top[j],top[k],lip[k],lip[j],[0,1,0],uv,rim);
      if(open)B.quad(lip[j],lip[k],bottom[k],bottom[j],[-u,.05,-v],uv,inside,undefined,[1,1,.38,.38]);
    }
    if(open){
      box('plain',x,y+.582,z,.502,.012,.568,'#101f37');
      box('plain',x+.386,y+.308,z,.052,.619,.676,'#285481',0,0,.253);
    }else{
      box('plain',x,y+.924,z,.579,.043,.638,'#396997');
      box('plain',x-.317,y+.896,z,.092,.039,.38,'#192934');
    }
    for(const s of [-1,1])box('plain',x+.192,y-.01,z+s*.278,.121,.139,.087,'#212428');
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
  fireMouth(site);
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

// Opposite 714, the fire access passes between 3座 and 5座. Each
// section stores the distance south, centre, half-width and lift.
const access=[[876.66,279.83,2.39,.26],[878.4,279.87,2.09,.183],
  [880,279.96,1.97,.137],[883,280.23,1.92,.124],[887,280.91,1.82,.124],
  [891,281.23,1.48,.124],[893,281.06,1.21,.124],[895.7,281.29,1.29,.124],
  [899,281.65,1.65,.124],[903,281.94,1.95,.124],[907,282,2.17,.124],
  [911,281.78,2.26,.124],[914,281.3,2.42,.124],[917.08,281,2.92,.13]];
export function fireWalk(x,z){
  if(x<277||x>285||z<876.659||z>917.081)return 0;
  for(let j=1;j<access.length;j++){
    const [Z,X,W,H]=access[j];
    if(z>Z+.001)continue;
    const [a,u,w,h]=access[j-1],t=(z-a)/(Z-a);
    return Math.abs(x-u-(X-u)*t)<=w+(W-w)*t+.001?h+(H-h)*t:0;
  }
}
function firePaving({ground,buf,lin}){
  const row=([z,x,w,h])=>[x-w,x-w+.105,x+w-.105,x+w].map(u=>[u,ground(u,z)+h,z]);
  const kerb=lin('#a5957f'),pave=lin('#bdafa1');
  let p=row(access[0]);
  for(let i=1;i<access.length;i++){
    const q=row(access[i]);
    for(let j=0;j<3;j++){
      const pts=[p[j],q[j],q[j+1],p[j+1]];
      buf(j===1?'pave':'kerb',281,q[0][2]).quad(...pts,[0,1,0],pts.map(([x,,z])=>[x*.44,z*.44]),j===1?pave:kerb);
    }
    for(const j of [0,3]){
      const a=j?p[j]:q[j],b=j?q[j]:p[j],low=([x,y,z])=>[x,y-.32,z];
      buf('kerb',281,a[2]).quad(a,b,low(b),low(a),[j?1:-1,0,0],[[0,0],[1,0],[1,.2],[0,.2]],kerb);
    }
    p=q;
  }
  // Paired fields of triangular yellow and black markings.
  const panel=buf('lane',280,879),ink=lin('#302f2b'),yellow=lin('#edb537');
  // Eight yellow points face the road in each row. Sample each
  // boundary once, including the shared seam across the two rows.
  const paintRow=k=>Array.from({length:17},(_,i)=>{
    if(k===2&&i%2)return;
    const x=278.09+i*.23,z=878.47+k*.655;
    const y=ground(x,z)+fireWalk(x,z)+.014;
    const vertex=c=>panel.v(x,y,z,0,1,0,x-278,z-878,...c);
    return [vertex(ink),k||i%2?vertex(yellow):null];
  });
  let near=paintRow(0);
  for(let k=1;k<=2;k++){
    const far=paintRow(k);
    for(let j=0;j<16;j+=2){
      const l=near[j],r=near[j+2],m=near[j+1],a=far[j],b=far[j+2];
      panel.tri(l[0],a[0],m[0]);
      panel.tri(m[1],a[1],b[1]);
      panel.tri(m[0],b[0],r[0]);
    }
    near=far;
  }
}
function fireMouth(W){
  const {ground,solid,box,cyl}=W;
  for(const x of [278.13,279.32,280.51,281.7]){
    const z=877.93,y=ground(x,z)+fireWalk(x,z);
    cyl('metal',x,y-.038,z,.047,.924,'#a8a79c',7);
    solid(x,z,.102,.102);
  }
  const x=277.05,z=877.78,y=ground(x,z);
  for(const d of [-1,1]){
    box('metal',x+d*.504,y-.03,z,.035,1.127,.035,'#bcbab4');
    box('metal',x+d*.504,y,z,.071,.063,.48,'#9d9a92');
  }
  box('metal',x,y+.496,z,1.04,.61,.04,'#235588');
  W.sign?.(['消防通道','禁止停车'],x,y+.799,z-.025,Math.PI,1.04,.61,
    {streetPlate:true,bg:'#205392',fg:'#fffdfb',fill:.87,glow:.03});
  solid(x,z,1.05,.15);
  const X=275.6,Z=879.41,h=ground(X,Z);
  for(const [a,r,H,R] of [[0,.114,.48,.114],[.48,.15,.056,.15],[.536,.13,.117,.04]])
    cyl('metal',X,h+a,Z,r,H,'#b32621',7,R);
  box('metal',X,h+.264,Z,.41,.113,.116,'#a52924');
  solid(X,Z,.38,.22);
}
