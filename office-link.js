// 祈福总部 to the club. The municipal 7 June 2016 approval shows a narrow
// southern projection on BC0104009, aligned with the office podium.
// https://ghzyj.gz.gov.cn/ywpd/cxgh/ghzdhxg/xjxxxghnew/content/post_7615442.html
// https://ghzyj.gz.gov.cn/attachment/6/6923/6923205/7615442.jpg
// Esri World Imagery, zoom 19, shows a pale green strip crossing the road
// to the club. The landings, canopy section and supports are estimates.
// This is a visual link only. Keep both ground-level carriageways open.
const cx=679.75,north=-918.6,deck=37.64;
const stone='#c0b9a7',trim='#edeae1',frame='#677876',dark='#314542';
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
    W.box('plain',x,g-.28,z,1.06,.74,1.19,stone);
    W.box('plain',x,g+.46,z,.94,.13,1.05,trim);
    W.cyl('plain',x,g+.55,z,.446,deck-1.78-g,trim,12,.385);
    W.cyl('metal',x,deck-1.62,z,.429,.078,frame,12);
    W.box('metal',x,deck-1.37,z,1.08,.18,1.26,dark);
    W.solid(x,z,1.06,1.19);
  }
  W.box('plain',cx,deck-1.24,z,5.89,.44,1.45,stone);
  W.box('plain',cx,deck-.85,z,6.05,.12,1.51,trim);
}

// Shallow arch in six facets. Draw the pale canopy and the matching
// transverse ribs from the same eave heights so they meet at every joint.
function roof(W,mid,L,bays){
  const g=W.buf('white',cx,mid),uv=[[0,0],[0,1],[1,1],[1,0]];
  const half=3.22,height=x=>deck+3.28+.41*(1-(x/half)**2);
  for(let i=0;i<6;i++){
    const a=half*(i-3)/3,b=half*(i-2)/3,h=height(a),H=height(b);
    const angle=Math.atan2(H-h,b-a),r=Math.hypot(b-a,H-h);
    g.quad([cx+a,h,north],[cx+a,h,north+L],[cx+b,H,north+L],[cx+b,H,north],
      [-Math.sin(angle),Math.cos(angle),0],uv,W.lin(i===0||i===5?'#83a48c':'#aac4a3'));
    for(let j=0;j<=bays;j++){
      const z=north+.07+j*(L-.14)/bays;
      W.box('metal',cx+(a+b)/2,(h+H)/2-.10,z,r+.015,.135,.105,frame,0,0,angle);
    }
    W.box('metal',cx+a,h-.069,mid,.049,.1,L,frame);
  }
}

function portal({box},z,face){
  // A frame stands clear of projecting bands on the club wall.
  const block=(u,y,v,w,h,d,col,m='metal')=>box(m,cx+u,deck+y,z+face*v,w,h,d,col);
  block(0,.015,0,5.9,3.16,.16,dark);
  for(const s of [-1,1]){
    block(s*2.52,.01,.09,.36,3.11,.3,trim,'plain');
    block(s*1.16,.09,.093,2.26,2.71,.04,'#9fbcc1','lobbyGlass');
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
  const L=south-north,mid=(north+south)/2,bays=12;
  for(const z of [-916.6,-887.8])abutment(W,z);
  const run=(u,h,w,H,c,m='metal')=>W.box(m,cx+u,deck+h,mid,w,H,L,c);
  run(0,-.78,5.94,.75,stone,'plain');
  run(0,-.03,5.62,.03,'#d1cebc','plain');
  for(const s of [-1,1]){
    run(s*2.85,-.56,.35,.76,trim,'plain');
    run(s*3.034,-.39,.035,.105,dark);
    run(s*2.73,.18,.09,.096,frame);
    run(s*2.73,1.24,.094,.063,frame);
    run(s*2.95,3.02,.26,.245,trim);
    run(s*3.176,3.13,.142,.17,frame);
    run(s*2.31,-.81,.21,.04,dark);
    for(let i=0;i<=bays;i++){
      const z=north+.15+i*(L-.3)/bays;
      W.box('metal',cx+s*2.84,deck+.14,z,.151,2.98,.17,frame);
      if(i===bays)continue;
      const dz=(L-.3)/bays,Z=z+dz/2;
      W.box('metal',cx+s*2.73,deck+.22,Z,.045,1.02,.065,frame);
      W.box('foyer',cx+s*2.73,deck+.264,Z,.024,.975,dz-.07,'#a7c8c5');
      // Short recessed strips underneath the side girders.
      W.box('white',cx+s*2.31,deck-.826,Z,.115,.017,dz*.65,'#eee7d0');
    }
  }
  for(let j=1;j<bays;j++)W.box('metal',cx,deck-.815,north+j*L/bays,4.46,.066,.095,frame);
  roof(W,mid,L,bays);
  portal(W,north+.62,1);
  portal(W,south-.51,-1);
}
