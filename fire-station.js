// Exterior study of 祈福消防救援站. Way 1281957998 outlines the entire
// compound. Only the pale building on its east side is a roof.
import {wallSeed} from './architecture.js';

const footprint=[-4256,8770,-4256,9040,-4230,9040,-4230,9074,-4085,9074,-4085,9040,
  -4074,9040,-4074,8770,-4085,8770,-4085,8740,-4230,8740,-4230,8770];
const name='祈福消防救援站';
export function fireStationModel(data){
  const poi=data.pois?.[49];
  if(data.fireStation||poi?.[0]!==name||poi[2]!==-431||poi[3]!==889||poi[4]!=='fire_station'||
     data.roads?.[647]?.[5]?.join(',')!=='1173,8493,-4699,8498')return data;
  // Retire the inferred footprint if a future survey supplies the hall.
  if(data.buildings.some(b=>b[4].some((x,i,r)=>!(i%2)&&x>=-4280&&x<=-4050&&
    r[i+1]>=8710&&r[i+1]<=9100)))return data;
  return {...data,fireStation:[5,3,1,name,footprint.slice(),0]};
}
export function atFireStation({x,z}){
  return x> -462&&x< -404&&z>863&&z<917&&(x> -447||z<903);
}
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const court=rect(-459,867.4,-429,883.5),decks=[rect(-459,883.5,-425.6,901.2),rect(-444,901.2,-425.6,914)];
export const fireStationMap={decks,courts:[court],paths:[]};
const upper=16.22,lo=13.78;
const ivory='#f1efe5',grey='#888787',iron='#353e41',charcoal='#525054',red='#ab3936';
const uv=(a,b)=>[[0,0],[a,0],[a,b],[0,b]];
const panes=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
function apron(x,z,ground){
  const g=ground(x,z)+.103;
  // Meet the garage slab in the last few metres of the sloping yard.
  const t=Math.min(1,Math.max(0,(x+431.6)/6));
  return Math.max(g-.014,g+(lo-g)*t);
}
export function fireStationLift(x,z,ground){
  if(x< -459||x> -425.6||z<867.4||z>914)return 0;
  if(z<=883.5&&x<=-429)return upper-ground(x,z);
  if(z<883.5||z>901.2&&x< -444)return 0;
  return apron(x,z,ground)-ground(x,z);
}

function hall({box,buf,lin,sign},p){
  const roof=11.87,cap=roof+.95;
  const block=(x,y,z,w,h,d,c,m='plain')=>box(m,x,lo+y,z,w,h,d,c);
  // Recess the vehicle bays so the columns read against actual shadow.
  block(-415.4,-1.83,890.5,16,roof+1.83,27,ivory);
  block(-424.5,4.67,890.5,2.2,roof-4.67,27,ivory);
  for(const [z,d] of [[875.5,3],[905.7,3.4]])block(-415.75,-1.83,z,14.5,roof+1.83,d,ivory);
  block(-420.5,-.24,890.5,10.2,.24,27,grey,'pave');
  for(const s of [-1,1]){
    block(-424.5,-1.83,890.5+s*10.95,2.2,6.5,5.1,ivory);
    block(-424.5,-.185,890.5+s*11,2.26,.53,5,grey);
  }
  for(const k of [-1,0,1]){
    const z=890.5+k*5.6;
    block(-423.47,0,z,.15,4.54,5.1,'#282b2c','metal');
    const shutter=buf('metal',-425,z);
    for(let i=0;i<22;i++){
      const y=lo+.28+i*.185,x=-423.58;
      shutter.quad([x,y,z-2.52],[x,y,z+2.52],[x,y+.057,z+2.52],[x,y+.057,z-2.52],
        [-1,0,0],uv(1,1),lin('#46494a'));
    }
    block(-423.597,.14,z,.07,.113,5.05,red,'metal');
    block(-424.25,4.27,z,.18,.23,5.2,grey,'metal');
  }
  for(const k of [-1.5,-.5,.5,1.5])block(-424.5,0,890.5+5.6*k,2.25,4.67,.53,ivory);
  // Upper flanks have five alternating solid and glazed sections.
  // Use the clockwise survey edge for each wall normal.
  for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z);
    const dx=(X-x)/L,dz=(Z-z)/L,nx=-dz,nz=dx,ang=Math.atan2(nx,nz);
    const pos=(u,y,t)=>[(x+X)/2+dx*u+nx*t,lo+y,(z+Z)/2+dz*u+nz*t];
    const slab=(u,y,t,w,h,d,c,m='plain')=>box(m,...pos(u,y,t),w,h,d,c,ang);
    const face=(u,y,t,w,h,c,m='plain',id)=>{
      const a=u-w/2,b=u+w/2;
      buf(m,x,z).quad(pos(a,y,t),pos(b,y,t),pos(b,y+h,t),pos(a,y+h,t),
        [nx,0,nz],id===undefined?uv(w/2,h/2):panes,lin(c),id);
    };
    slab(0,roof,-.087,L,.8,.174,ivory);
    slab(0,roof+.8,-.087,L+.03,.15,.26,grey);
    if(L<10)continue;
    const west=i===0,count=L>20?5:3,pitch=L/count;
    slab(0,4.48,.15,L+.12,.35,.4,charcoal);
    slab(0,11.67,.066,L,.19,.2,grey);
    if(west){
      for(const [u,w] of [[-11.36,1.7],[11,3.65]]){
        face(u,0,.045,w,2.92,iron);
        face(u,.05,.06,w-.16,2.79,'#425556','foyer');
        face(u,2.34,.082,w,.084,iron);
        if(u>0)face(u,0,.083,.09,2.34,iron);
      }
      // The May 2017 street view resolves the two ends of the old
      // rooftop motto. Keep the current mapped name on the site plan.
      sign('听党指挥 能打胜仗 作风优良',...pos(0,12.28,.09),ang,24.1,1.51,
        {fg:'#ab3029',fill:.95,glow:.16,streetPlate:true});
      // Round red and brass colour fields indicate the distant badge.
      // No insignia or small print has been reconstructed.
      for(const [r,t,c] of [[.68,.334,'#d9b56e'],[.52,.349,red]]){
        const b=buf('metal',x,z),start=b.nv;
        for(let j=0;j<20;j++){
          const a=j*Math.PI/10;
          b.v(...pos(r*Math.cos(a),5.16+r*Math.sin(a),t),nx,0,nz,0,0,...lin(c));
        }
        for(let j=1;j<19;j++)b.tri(start,start+j,start+j+1);
      }
    }
    for(let j=0;j<count;j++){
      const u=(j-(count-1)/2)*pitch;
      if(!west){
        face(u,1.16,.02,pitch-.94,2.57,iron);
        face(u,1.22,.047,pitch-1.09,2.44,'#4a6164','dquPane',wallSeed(39,i+40,j));
        for(const s of [-1,1])face(u+s*.62,1.22,.063,.06,2.44,iron);
        slab(u,1,.081,pitch-.73,.13,.21,grey);
      }
      for(const k of [0,1]){
        const y=4.86+k*3.36,alt=(j+k)%2?1:-1,v=u+alt*.61;
        const id=wallSeed(39,i+40,10+j*2+k);
        face(u,y,.02,pitch-.16,3.29,(j+k)%2?grey:charcoal);
        face(v,y+.1,.04,pitch-1.56,3.1,iron);
        face(v,y+.23,.065,pitch-1.72,2.89,'#51696a','dquPane',id);
        for(const a of [-1,0,1])face(v+a*(pitch-1.72)/4,y+.23,.083,.066,2.9,iron);
        face(v,y+2.44,.084,pitch-1.72,.052,iron);
        slab(v,y+.01,.117,pitch-1.52,k?.69:.45,.127,ivory);
        const l=u-alt*(pitch/2-.748);
        face(l,y+.17,.051,1.08,3,iron);
        for(let m=0;m<15;m++)face(l,y+.22+m*.19,.084,.984,.061,'#858588');
        slab(u,y+3.17,.138,pitch-.015,.13,.34,grey);
      }
    }
    for(let j=0;j<=count;j++)slab((j-count/2)*pitch,4.8,.112,.192,6.88,.27,grey);
  }
  // Twin pale covers are separated by a dark seam in the overhead.
  for(const s of [-1,1]){
    block(-413.91,roof,890.5+s*5.66,12.5,.4,10.7,'#fbf3dc');
    for(let j=-5;j<=5;j++)block(-413.91+j*1.08,roof+.4,890.5+s*5.66,.045,.04,10.7,stone);
  }
  return lo+cap;
}
const stone='#d7cdc0';

function yard({buf,lin,box,walls,ground}){
  const batch=buf('pave',-444,888);
  const surface=(x,z)=>[x,apron(x,z,ground),z];
  for(const [[x,z],,[X,Z]] of decks){
    // Both strips use the same seams along their shared 18.4 m edge.
    for(const [start,end] of x< -444?[[x,-444],[-444,X]]:[[x,X]]){
      const A=Math.ceil((end-start)/1.8),B=Math.ceil((Z-z)/1.8);
      const q=(i,j)=>surface(start+(end-start)*i/A,z+(Z-z)*j/B);
      for(let i=0;i<A;i++)for(let j=0;j<B;j++){
        batch.quad(q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j),[0,1,0],
          uv((Z-z)/(2*B),(end-start)/(2*A)),lin('#918b82'));
      }
    }
  }

  // West-facing forecourt. Short stone piers break up the dark iron
  // panels. Preserve an opening towards the end of the public street.
  function fence(x,z,X,Z){
    const a=X-x,b=Z-z,L=Math.hypot(a,b),m=Math.ceil(L/5.2),angle=Math.atan2(-b,a);
    const point=(t,y)=>[x+a*t,ground(x+a*t,z+b*t)+y,z+b*t];
    for(let i=0;i<=m;i++){
      const t=i/m;
      box('plain',...point(t,-.25),.43,2.15,.43,ivory);
      box('plain',...point(t,1.9),.55,.156,.55,stone);
      if(i===m)break;
      const u=(i+1)/m;
      buf('rail',x,z).quad(point(t,.3),point(u,.3),point(u,1.74),point(t,1.74),
        [-b/L,0,a/L],uv(L/m*.86,1),lin(iron));
      const delta=point(u,0)[1]-point(t,0)[1];
      box('plain',...point((t+u)/2,-.23),Math.hypot(L/m,delta),.63,.28,stone,
        angle,0,Math.atan2(delta,L/m));
    }
    walls.push([x,z,X,Z]);
  }
  fence(-459,883.5,-459,893);
  fence(-444,902,-444,914);
  fence(-443.3,914,-405.5,914);
  fence(-405.5,913.4,-405.5,866.7);
  fence(-406.1,866.7,-428.6,866.7);

  // A level playing surface above a retaining wall follows the break
  // of slope. The adjacent yard stays on the existing hill.
  const surfaceY=upper+.009,green='#508662',white='#f7f0df';
  box('plain',-444,12.8,875.45,30,upper-12.8-.09,16.1,'#968e7f');
  box('pave',-444,upper-.09,875.45,30,.09,16.1,green);
  // Flush court paint. Single faces avoid buried boxes and vertical rims.
  function mark(x,z,w,d,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    const q=(u,v)=>[x+c*u+s*v,surfaceY+.008,z-s*u+c*v];
    const l=w/2,r=d/2;
    buf('white',x,z).quad(q(-l,-r),q(-l,r),q(l,r),q(l,-r),[0,1,0],uv(1,1),lin(white));
  }
  for(let i=0;i<4;i++){
    const [x,z]=court[i],[X,Z]=court[(i+1)%4],L=Math.hypot(X-x,Z-z);
    const m=Math.ceil(L/3.8);
    walls.push([x,z,X,Z]);
    if(i===1)for(let j=0;j<m;j++){
      const a=x+(X-x)*j/m,b=z+(Z-z)*j/m;
      box('metal',a,upper-.07,b,.094,1.68,.094,iron);
    }
    const s=i===1?1.11:1.52;
    // White stone boundary with a raised sill and narrow dark spindles.
    if(i!==1){
      const yaw=Math.atan2(z-Z,X-x);
      const mx=(x+X)*.5,mz=(z+Z)*.5;
      box('plain',mx,upper-.51,mz,L,.86,.34,'#d8d3c7',yaw);
      box('plain',mx,upper+.31,mz,L,.09,.4,ivory,yaw);
      for(let j=0;j<m;j++){
        const a=x+(X-x)*j/m,b=z+(Z-z)*j/m;
        box('plain',a,upper-.56,b,.41,2.31,.41,ivory);
        box('plain',a,upper+1.75,b,.51,.09,.51,'#d1c7b7');
        box('plain',a,upper+1.84,b,.58,.093,.58,ivory);
      }
    }
    buf('rail',x,z).quad([x,upper,z],[X,upper,Z],[X,upper+s,Z],[x,upper+s,z],
      [(z-Z)/L,0,(X-x)/L],uv(L*.73,1),lin(iron));
  }
  for(const side of [-1,1]){
    const x=-444+side*14,z=875.45;
    box('pave',x-side*2.9,upper+.002,z,5.8,.005,4.9,'#b36f58');
    for(const edge of [-1,1])mark(x-side*2.9,z+edge*2.45,5.8,.055);
    mark(x-side*5.8,z,.055,4.9);
    mark(x,z,.058,15.04);
    mark(-444,z+side*7.5,28,.058);
    const hoopX=x-side*1.58;
    const mast='#337850',board=x-side*1.22;
    // The arm rises from the post to an elbow under the horizontal beam.
    // A rotated box pivots about its centre, not its bottom face.
    box('metal',x+side*.5,upper,z,.22,2.04,.22,mast);
    box('metal',x-side*.15,upper+1.69,z,.18,1.81,.187,mast,0,0,side*.806);
    box('metal',x-side*.95,upper+3.15,z,.556,.16,.14,mast);
    for(const u of [-1,1]){
      box('metal',x-side*1.005,upper+3.12,z+u*.19,.032,.86,.032,mast,0,u*.536,side*.524);
    }
    box('plain',board,upper+2.86,z,.062,1.11,1.82,'#91ada8');
    // Paint the target directly on the court side.
    const paint=(v,y,w,h)=>{
      const P=(a,b)=>[board-side*.033,upper+y+b,z+v+side*a];
      buf('plain',board,z).quad(P(-w/2,0),P(w/2,0),P(w/2,h),P(-w/2,h),[-side,0,0],uv(1,1),lin(white));
    };
    for(const u of [-1,1]){
      box('white',board,upper+2.86,z+.886*u,.085,1.11,.049,white);
      box('white',board,upper+3.396+.531*u,z,.085,.05,1.82,white);
      paint(.301*u,3.04,.037,.45);
      paint(0,3.263+.209*u,.61,.037);
    }
    box('metal',x-side*1.3,upper+3,z,.14,.07,.085,red);
    // The open rail texture doubles as tapered netting.
    const net=buf('rail',hoopX,z),cord=lin('#ce7564');
    const point=(t,r,h)=>[hoopX+r*Math.sin(t),upper+h,z+r*Math.cos(t)];
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,b=(j+1)*Math.PI/6,t=(a+b)/2;
      box('metal',hoopX+.222*Math.sin(t),upper+3.04,z+.222*Math.cos(t),.121,
        .033,.032,'#be5137',t);
      for(const v of [-.5,.5])net.quad(point(a,.23,3.047),point(b,.23,3.047),
        point(b+v,.136,2.65),point(a+v,.136,2.65),[Math.sin(t),-.23,Math.cos(t)],uv(.125,1),cord);
    }
  }
  mark(-444,875.45,.058,15);
  for(let i=0;i<38;i++){
    const a=(i+.5)*Math.PI/19;
    mark(-444+1.8*Math.sin(a),875.45+1.8*Math.cos(a),.303,.074,a);
  }
}

export function fireStation(env,p){
  const top=hall(env,p);
  yard(env);
  return {lo,top,floors:3};
}
