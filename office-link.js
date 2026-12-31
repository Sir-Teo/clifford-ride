// 祈福总部 to the club. The municipal 7 June 2016 approval shows a narrow
// southern projection on BC0104009, aligned with the office podium.
// https://ghzyj.gz.gov.cn/ywpd/cxgh/ghzdhxg/xjxxxghnew/content/post_7615442.html
// https://ghzyj.gz.gov.cn/attachment/6/6923/6923205/7615442.jpg
// Esri World Imagery, zoom 19, shows a pale green strip crossing the road
// to the club. The landings, canopy section and supports are estimates.
// This is a visual link only. Keep both ground-level carriageways open.
const cx=679.75,north=-918.6,deck=37.64;
const trim='#d2d6d3',frame='#424957',dark='#171b23';
const piers=[-916.6,-887.8];
const hash=a=>a?.reduce((h,x)=>Math.imul(h,31)+x|0,0);

export function officeLinkBlocked({x,z,k}){
  if(z<north-1.6||z> -883)return false;
  const dx=Math.abs(x-cx);
  // Keep kerbside parking and low hedge plants below the span.
  if(k===3)return dx<3.75;
  if(k===0||k===1)return dx<5.3;
  return k===2&&Math.abs(dx-2.15)<1.2&&
    (Math.abs(z+916.6)<1.3||Math.abs(z+887.8)<1.3);
}

function crossing(data){
  const club=data?.waterClub;
  if(!club||hash(club[4])!==556152552)return;
  for(const [i,h] of [[333,-1788448056],[724,-1332698807]]){
    const r=data.roads?.[i];
    if(r?.[0]!==5||r[1]!==7.6||hash(r[5])!==h)return;
  }
  // Reach the far corner of the slightly skewed north wall of #923
  // with a centimetre of overlap so daylight cannot show through.
  const [x,z,X,Z]=club[4].slice(40,44);
  return (z+(Z-z)*(10*(cx-3.25)-x)/(X-x))/10+.01;
}

function abutment(W,z){
  for(const side of [-1,1]){
    const x=cx+side*2.15,g=W.ground(x,z);
    W.box('plain',x,g-.28,z,1.06,.74,1.19,dark);
    W.box('metal',x,g+.46,z,.96,deck-1.74-g,1.12,frame);
    W.box('metal',x,g+.46,z,1,.086,1.16,'#717479');
    W.box('metal',x,deck-1.46,z,1.08,.18,1.26,dark);
    W.solid(x,z,1.06,1.19);
  }
  W.box('metal',cx,deck-1.31,z,5.89,.44,1.45,dark);
  W.box('metal',cx,deck-.91,z,6.05,.14,1.51,frame);
}

// From the road both soffits have pale bands running east-west, with
// narrow bronze fins between. Only the exposed bottom and sides of each
// fin are needed. The dark deck above shows through the gaps between the fins.
function soffit(W,y){
  const batch=W.buf('metal',cx,piers[0]),uv=[[0,0],[1,0],[1,1],[0,1]];
  const shade=W.lin('#513f30'),gold=W.lin('#977955');
  // The clear bay in the westbound view (364655A, 3_11–12) has
  // about 21 narrow slats. Keep equal reveals at the two bands.
  const pitch=(piers[1]-piers[0])/6,band=.57,count=21,step=(pitch-band)/count;
  const edge=(s,z,h)=>[cx+s*2.97,y+h,z];
  for(let i=0;i<=6;i++){
    const z=piers[0]+pitch*i;
    W.box('white',cx,y,z,5.96,.101,band,trim);
    if(i===6)break;
    for(let j=0;j<count;j++){
      const a=z+band/2+(j+.28)*step,b=a+.44*step;
      batch.quad(edge(-1,a,0),edge(1,a,0),edge(1,b,0),edge(-1,b,0),[0,-1,0],uv,gold);
      batch.quad(edge(-1,b,0),edge(1,b,0),edge(1,b,.102),edge(-1,b,.102),[0,0,1],uv,shade);
      batch.quad(edge(1,a,0),edge(-1,a,0),edge(-1,a,.102),edge(1,a,.102),[0,0,-1],uv,shade);
    }
  }
}

// Both approaches show the same pair of dark, nearly
// uninterrupted glazed ribbons. Vary the reflection across adjacent
// panels and leave the gap between the balustrade and canopy open.
function glazing(W,side,L,lo,hi){
  const glass=W.buf('foyer',cx,north),joint=W.buf('metal',cx,north);
  const x=cx+side*3.079,bays=22,step=L/bays,seam=.034,ink=W.lin(dark);
  const tint=lo>2?[.13,.155,.39]:[.18,.225,.55],n=[side,0,0];
  const point=(a,h)=>[x,deck+h,a];
  // Start at the south edge on the east elevation. Double-sided glass
  // flips the light normal on back faces, so both exteriors must face out.
  function strip(buf,a,b,uv,color,shade){
    const [z,Z]=side>0?[b,a]:[a,b];
    buf.quad(point(z,lo),point(Z,lo),point(Z,hi),point(z,hi),n,uv,color,undefined,shade);
  }
  for(let i=0;i<bays;i++){
    const z=north+i*step,Z=z+step;
    const u=.5+.19*Math.cos(i*.64),v=u+side*.29;
    const uv=[[u,.08],[v,.08],[v,.92],[u,.92]];
    // Flush dark joints replace the narrow boxes intersecting each pane.
    if(i)strip(joint,z-seam/2,z+seam/2,uv,ink);
    strip(glass,i?z+seam/2:z,i===bays-1?Z:Z-seam/2,uv,
      tint.map(c=>c*(.92+.08*Math.sin(1.74*i))),[.41,.41,1,1]);
  }
}

// Shallow arch in six facets. Draw the pale canopy and the longitudinal
// seams from the same eave heights.
function roof(W,mid,L){
  const g=W.buf('white',cx,mid),uv=[[0,0],[0,1],[1,1],[1,0]];
  const half=3.22,height=x=>deck+3.28+.41*(1-(x/half)**2);
  for(let i=0;i<6;i++){
    const a=half*(i-3)/3,b=half*(i-2)/3,h=height(a),H=height(b);
    const angle=Math.atan2(H-h,b-a);
    g.quad([cx+a,h,north],[cx+a,h,north+L],[cx+b,H,north+L],[cx+b,H,north],
      [-Math.sin(angle),Math.cos(angle),0],uv,W.lin(i===0||i===5?'#83a48c':'#aac4a3'));
    W.box('metal',cx+a,h-.069,mid,.049,.1,L,frame);
  }
}

function portal({box,mats},z,face){
  // A frame stands clear of projecting bands on the club wall.
  const block=(u,y,v,w,h,d,col,m='metal')=>box(m,cx+u,deck+y,z+face*v,w,h,d,col);
  block(0,.015,0,5.9,3.16,.16,dark);
  for(const s of [-1,1]){
    block(s*2.52,.01,.09,.36,3.11,.3,trim,'plain');
    block(s*1.16,.09,.093,2.26,2.71,.04,'#9fbcc1',mats?.lobbyGlass?'lobbyGlass':'foyer');
    block(s*2.26,.035,.145,.092,2.76,.067,frame);
    block(s*1.15,2.31,.146,2.26,.079,.072,frame);
    block(s*.15,.81,.19,.052,.89,.083,trim);
  }
  block(0,.04,.13,.092,2.77,.079,frame);
  block(0,2.8,.125,5.14,.27,.32,trim,'plain');
}

export function makeOfficeLink(W,base){
  const south=crossing(W.D);
  if(south==null||!Number.isFinite(base)||deck-base<5.2)return;
  const L=south-north,mid=(north+south)/2;
  for(const z of piers)abutment(W,z);
  const run=(u,h,w,H,c,m='metal')=>W.box(m,cx+u,deck+h,mid,w,H,L,c);
  run(0,-.78,5.94,.75,dark,'plain');
  run(0,-.03,5.62,.03,'#d1cebc','plain');
  run(0,2.63,6.04,.61,dark);
  soffit(W,deck-.88);
  soffit(W,deck+2.53);
  for(const s of [-1,1]){
    for(const [h,H] of [[-.91,.24],[1.17,.105],[2.49,.11],[3.24,.072]]){
      run(s*3.075,h,.277,H,dark);
      run(s*3.218,h+H-.029,.018,.02,trim);
    }
    glazing(W,s,L,-.675,1.18);
    glazing(W,s,L,2.59,3.25);
    for(const z of piers)W.box('metal',cx+s*2.83,deck,z,.25,2.65,.41,frame);
  }
  roof(W,mid,L);
  portal(W,north+.62,1);
  portal(W,south-.51,-1);
}
