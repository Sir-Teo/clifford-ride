// The Breeze 迎风阁 and Rainbow Court 倚云居. Source plan signatures in
// decimetres © OpenStreetMap contributors, ODbL. Pairs of projecting ends
// carry the roof frames. East and west faces can differ on the same block.
// These are visual estimates; the mapped floor counts remain unchanged.
import {wallSeed} from './architecture.js';

// Block number, plan signature and two roof-bearing edges in render order.
// Short south wings have 2 extra wall bays on the right of the projection.
const matches=[
  [8, 1548567867, 3,15], [9,-662637136,16,2],
  [7, 1630056804,10,26], [6,-1457139513,10,26], [5,-406338342,17,1],
  [1, 1989556198, 3,15], [3, 1798449765,10,26], [2,-154951787,17,1],
  [7,-1190701740,12,28], [6, 1587015129,12,28],
  [5, -667599551,22,8],  [3, -221786181,22,8],
  [1,  -1326017740,16,0],  [2, -1278197565,16,0]
];

export function breezeProfile(index,b,zone){
  const row=matches[index-1110];
  if(!row)return null;
  const [number,hash,front,rear]=row,rainbow=index>=1118;
  const compact=!rainbow&&[1,8,9].includes(number);
  if(zone!==(rainbow?'祈福新邨倚云居':'祈福新村迎风阁')||
      b?.[0]!==2||b[1]!== (compact?18:31)||b[2]!==1||b[3]!==number+'栋'||
      b[4]?.reduce((h,q)=>Math.imul(31,h)+q|0,0)!==hash)return null;
  const ends=[];
  // Reserve column 3 with tower-stacks.bays (atlas offset 3). The game's
  // bowed slab/rail pass owns columns 1 and 2; never emit them here.
  for(const edge of [front,rear])ends[edge]={
    edge,index,compact,rainbow,floors:b[1],nb:compact?(edge===front?5:6):4,u0:3
  };
  return ends;
}

const uv=(w=1,h=1)=>[[0,0],[w,0],[w,h],[0,h]];
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const chalk='#f4f1e9',ivory='#eae8dc',band='#d9d4c6',stone='#b7a18c',dark='#525a54';
const green='#58786c',jamb='#a0aea2',pitch=3.1;
const reflected=[[.041,.098,.084],[.051,.11,.10],[.038,.074,.069],[.056,.119,.102]];

// A 2.56 m repeat of small ceramic tiles. Reuse the same material for all
// plinths. The plain fallback also supports headless geometry checks.
function mosaic({mats,cv,tex}){
  if(!mats?.plain||!cv||!tex)return 'plain';
  if(!mats.breezeTile){
    const [canvas,g]=cv(256,256);
    g.fillStyle='#cdc3bc';g.fillRect(0,0,256,256);
    for(let x=0;x<256;x+=8)for(let y=0;y<256;y+=8){
      const seed=wallSeed(13,x,y);
      const t=(seed%179===0?195:242)+seed%14;
      g.fillStyle='rgb('+t+','+t+','+(t-3)+')';
      g.fillRect(x,y,7.5,7.5);
    }
    const m=mats.plain.clone();
    m.map=tex(canvas,true);
    m.roughness=.77;
    mats.breezeTile=m;
  }
  return 'breezeTile';
}

// A wall follows the renderer's signed order. h is measured from the
// shared upper datum. d is positive towards the courtyard or street.
function edgeTools({buf,lin},p,i,hi){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],l=Math.hypot(X-x,Z-z);
  const dx=(X-x)/l,dz=(Z-z)/l;
  const point=(u,y,d)=>[x+dx*u-dz*d,hi+y,z+dz*u+dx*d];
  const color=c=>typeof c==='string'?lin(c):c;
  const side=(a,d,b,D,y,Y,c,m='plain',t,id)=>{
    const L=Math.hypot(b-a,D-d),u=(b-a)/L,v=(D-d)/L;
    buf(m,x,z).quad(point(a,y,d),point(b,y,D),point(b,Y,D),point(a,Y,d),
      [-dz*u-dx*v,0,dx*u-dz*v],t??uv(L/2.56,(Y-y)/2.56),color(c),id);
  };
  const panel=(a,b,y,Y,d,c,m,t,id)=>side(a,d,b,d,y,Y,c,m,t,id);
  const slab=(path,y,c,n=1,m='plain')=>{
    const q=n===1?path:path.slice().reverse();
    buf(m,x,z).quad(...q.map(([u,d])=>point(u,y,d)),[0,n,0],q.map(([u,d])=>[u*.42,d*.42]),color(c));
  };
  const box=(a,b,y,Y,d,D,c,back=true,m='plain')=>{
    panel(a,b,y,Y,D,c,m);
    if(back)panel(b,a,y,Y,d,c,m);
    side(a,d,a,D,y,Y,c,m);side(b,D,b,d,y,Y,c,m);
    const q=[[a,d],[a,D],[b,D],[b,d]];
    slab(q,Y,c,1,m);slab(q,y,c,-1,m);
  };
  return {l,side,panel,slab,box};
}

// A shallow green bow within the trapezoid previously reserved by
// tower-stacks. The slab belts have a curved soffit and a narrow drip lip.
function rounded({side,slab},w,first,{floors,index,edge}){
  const fractions=[.13,.21,.33,.5,.67,.79,.87];
  const offsets=[0,.39,.719,.84,.719,.39,0];
  const pane=fractions.map((t,i)=>[(3+t)*w,offsets[i]]);
  const lip=fractions.map((t,i)=>[(3+t+(i-3)*.005)*w,offsets[i]*1.092]);
  // Higher up the same section follows one wrap of the bay atlas per
  // four floors. Only the street-level sills need separate undersides.
  const change=Math.max(first,7),seed=wallSeed(index,edge,3);
  for(let j=0;j<6;j++){
    const [a,d]=pane[j],[b,D]=pane[j+1],[A,s]=lip[j],[B,S]=lip[j+1];
    if(first<change)side(a,d,b,D,first*pitch,change*pitch,[.71,.86,.73],'foyer',uv(1,change-first));
    const l=j/8,r=(j+1)/8,low=change/4,high=floors/4;
    side(a,d,b,D,change*pitch,floors*pitch,[.86,.98,.9],'bay',
      [[l,low],[r,low],[r,high],[l,high]],seed);
    for(let f=first;f<=floors;f++){
      if(f>change&&f!==floors)continue;
      const y=f*pitch;
      const lo=f===first?y:y-.31,hi=y+(f===floors ? .12:.48);
      side(A,s,B,S,lo,hi,chalk);
      const q=[[a,d],[A,s],[B,S],[b,D]];
      slab(q,lo,band,-1);slab(q,hi,ivory);
    }
  }
  // Close the underside and roof at the two terminations of the stack.
  for(let j=0;j<6;j++){
    const a=pane[j],b=pane[j+1];
    const q=[[a[0],-.012],a,b,[b[0],-.012]];
    slab(q,first*pitch,band,-1);
    slab(q,floors*pitch+.12,ivory);
  }
}

// The adjacent window stack has a rectangular outline, a shallow hood,
// green aluminium frames and a narrower opening in the peach plinth.
function rectangular({panel,box},w,n,peach){
  for(let f=1;f<n;f++){
    const y=f*pitch,a=w*(f<4 ? .187:.092),b=w-a;
    const low=y+(f<4 ? .78:.5),high=y+2.62;
    panel(a,b,low,high,.035,[.81,.98,.91],'foyer');
    for(const t of [1/3,2/3]){
      const u=a+(b-a)*t;
      panel(u-.024,u+.024,low,high,.052,green,'metal');
    }
    panel(a,b,high-.41,high-.373,.059,green,'metal');
    box(a-.075,b+.075,low-.12,low,0,.188,f<4?stone:band,false);
    if(f<4||f===n-1)box(a-.11,b+.11,high,high+.13,0,.226,f<4?peach:chalk,false);
  }
}

// Inset sliding doors read through the open glass guards. Keep the
// original sill, guard, side returns and laundry in the balcony pass.
function balconyDoors({panel},w,q,levels,index,edge){
  const l=(q+.14)*w,r=(q+.86)*w;
  for(let f=1;f<levels;f++){
    const y=f*pitch+.136,Y=f*pitch+2.62,id=wallSeed(index,edge,f*8+q);
    panel(l-.062,r+.062,y-.027,Y+.076,.023,dark,'metal');
    panel(l,r,y,Y,.04,reflected[id%4],'dquPane',room,id);
    const u=(l+r)/2;
    panel(u-.031,u+.031,y,Y,.067,jamb,'metal');
    panel(l,r,Y-.41,Y-.365,.061,jamb,'metal');
    if(f<=4){
      panel(u+.083,u+.119,y+.78,y+1.21,.081,dark,'metal');
      panel(l-.13,r+.13,Y+.082,Y+.174,.059,stone);
    }
  }
}

// The thin roof grille spans the two balcony bays. The rear supports
// seat on the roof slab and the front pair rise from the end pilasters.
// The equipment enclosure is behind the open grille, under its own cap.
function trellis({box,panel},w,roof,{compact,rainbow}){
  const level=roof+(compact?4.05:rainbow?5.35:5.05);
  const centre=2*w,reach=w+1.52,amber=rainbow?'#c2ae98':'#c6a48d';
  const left=centre-reach,right=centre+reach;
  const rear=-3.26,front=.052;
  for(const u of [w,3*w]){
    box(u-.21,u+.21,roof+1.4,level,-.26,.173,chalk);
    box(u-.184,u+.184,roof+.05,level,rear-.186,rear+.186,chalk);
  }
  for(const d of [rear,front]){
    box(left,right,level,level+.27,d-.168,d+.168,amber);
    box(left-.06,right+.06,level+.27,level+.366,d-.19,d+.19,ivory);
  }
  // The two upper pilasters flank a narrower white mullion. On the
  // tall Breeze towers it continues through the open centre of the grille.
  const tall=!rainbow&&!compact;
  if(tall)box(centre-.112,centre+.112,roof+.1,level,-.14,.13,chalk);
  const count=tall?8:Math.round(2*reach/.91);
  for(let j=0;j<=count;j++){
    const middle=tall&&j===4;
    const h=tall?(middle?.217:.137):.094;
    const u=centre+(2*j/count-1)*(reach-(tall?.14:.098));
    box(u-h,u+h,level+.366,level+(middle?.85:.664),rear-.73,middle?1.69:1.21,
      middle?chalk:j===0||j===count?ivory:amber);
  }
  const end=roof+(compact?2.5:3.26);
  box(centre-2.31,centre+2.31,roof+.05,end,-6.72,-4.09,ivory);
  box(centre-2.47,centre+2.47,end,end+.18,-6.88,-3.97,chalk);
  panel(centre-1.1,centre+1.1,end-1.12,end-.23,-4.068,dark,'metal');
  for(let j=0;j<6;j++)panel(centre-1.1,centre+1.1,end-1.044+j*.134,end-1.003+j*.134,-4.046,jamb,'metal');
}

export function breezeEnd(env,end,{p,hi,k,bays}){
  const {edge,index,compact,rainbow,nb,floors}=end;
  const e=edgeTools(env,p,edge,hi),{panel,box}=e,w=e.l/nb;
  const peach=rainbow?'#ccad99':'#dda98f',roof=floors*pitch;
  // The generic entry owns the entire first storey on a lobby wall.
  panel(0,e.l,k*pitch,4*pitch,0,peach,mosaic(env));
  panel(0,e.l,4*pitch,roof,0,ivory);
  // The lower peach tone wraps the stone entrances, with a narrow line of
  // darker tiles where the rectangular openings meet the white upper shell.
  box(.12,w-.19,4*pitch-.125,4*pitch,0,.154,stone,false);
  if(compact)box(w*4+.16,e.l-.13,4*pitch-.125,4*pitch,0,.154,stone,false);
  if(!k)for(let q=0;q<nb;q++){
    const m=(q+.5)*w;
    panel(m-1.06,m+1.06,.54,2.68,.03,[.68,.82,.78],'foyer');
    panel(m-.03,m+.03,.54,2.68,.048,green,'metal');
    box(m-1.16,m+1.16,.42,.54,0,.148,stone,false);
  }
  rectangular(e,w,floors,peach);
  for(const q of [1,2])balconyDoors(e,w,q,floors,index,edge);
  for(const q of [1,2,3]){
    const u=q*w,h=q===2 ? .088:.149;
    box(u-h,u+h,pitch,4*pitch,0,.154,peach,false,mosaic(env));
    box(u-h,u+h,4*pitch,roof+(q===2?.1:1.4),0,q===2 ? .13:.173,chalk,false);
  }
  if(Number.isFinite(bays[3]))rounded(e,w,bays[3],end);
  else for(let f=1;f<floors;f++){
    panel(w*3.21,w*3.79,f*pitch+.71,f*pitch+2.51,.015,[.65,.82,.76],'foyer');
  }
  // Two regular windows on the asymmetric tail of the short blocks.
  if(compact)for(let j=4;j<nb;j++){
    const m=(j+.5)*w;
    for(let f=1;f<floors;f++){
      const y=f*pitch;
      panel(m-.89,m+.89,y+.87,y+2.45,.031,[.62,.81,.73],'foyer');
      box(m-.97,m+.97,y+.78,y+.87,0,.127,band,false);
    }
  }
  trellis(e,w,roof,end);
}

// The compact ring keeps the same winding as the survey. Reuse its end
// indices and bay counts only for the eight verified 迎风阁 buildings.
export function compactBreeze(t,B,R,lin,D){
  if(!D?.breeze||t.st!==2||(t.floors!==31&&t.floors!==18))return;
  const {p,lo,top,floors}=t;
  const i=matches.findIndex(([number])=>t.name===number+'栋');
  if(i<0||i>=8)return;
  const b=D.buildings?.[1110+i];
  if(!b||b[1]!==floors||b[4].length!==p.length*2||
      p.some(([x,z],k)=>x!==b[4][2*k]/10||z!==b[4][2*k+1]/10))return;
  const ends=breezeProfile(1110+i,b,D.zones[24][0]);
  if(!ends)return;
  return (edge,bottom)=>{
    const end=ends[edge];
    if(!end)return false;
    const [x,z]=p[edge],[X,Z]=p[edge+1],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz);
    const nb=end.nb,w=L/nb,level=lo+(top-lo)/floors;
    const point=(a,d,y)=>[x+(dx*a*w-dz*d)/L,y,z+(dz*a*w+dx*d)/L];
    // Atlas layout 11 has an iron pair between two casements. Carry
    // each room's seed and UV across all three chords of its bow.
    const seed=(wallSeed(end.index,edge)&65520)+11;
    const face=(a,d,b,e,y,u,U,c,Y=top,id=seed)=>{
      const A=point(a,d,y),C=point(b,e,Y);
      const nx=A[2]-C[2],nz=C[0]-A[0],m=Math.hypot(nx,nz);
      const v=(y-lo)*floors/(top-lo),V=Y===top?floors:1;
      B.quad(A,point(b,e,y),C,point(a,d,Y),[nx/m,0,nz/m],
        [[u,v],[U,v],[U,V],[u,V]],lin(c),id,[.84,.84,1,1]);
    };
    face(0,0,1,0,bottom,0,1,'#fffef6');
    if(nb>4)face(4,0,nb,0,bottom,3,nb-1,'#fffef6');
    const cap=[[.15,.15],[.15,.15],[.15,.15],[.15,.15]];
    for(let j=1;j<=3;j++){
      const h=j===3?.84:1.17,c=j===3?'#dbf2ef':'#e8ffff',a=j+.22,b=j+.78;
      face(j,0,a,h,level,j,a,c);
      face(a,h,b,h,level,a,b,c);
      face(b,h,j+1,0,level,b,j+1,c);
      const q=y=>[point(j,0,y),point(a,h,y),point(b,h,y),point(j+1,0,y)];
      R.quad(...q(top),[0,1,0],cap,lin(chalk));
      R.quad(...q(level).reverse(),[0,-1,0],cap,lin(band));
    }
    // White spines bridge the notches between adjacent bows.
    for(let j=2;j<=3;j++){
      const left=j===2?.036:.052,right=j===2?left:left*1.17/.84;
      const d=left*1.17/.22;
      R.quad(point(j-left,d,level),point(j+right,d,level),point(j+right,d,top),
        point(j-left,d,top),[-dz/L,0,dx/L],cap,lin(chalk));
    }
    face(1,0,4,0,bottom,1,4,chalk,level,seed+4);
    return true;
  };
}
