import {RepeatWrapping} from './lib/three.module.min.js';
import {schoolFacade} from './yuzheng-school.js';

// The pale entrance display, small brick shelter and folding steel gate
// occupy the open wedge east of C2. Bearing and widths are estimates.
const uv=(w=1,h=1,u=0,v=0)=>[[u,v],[u+w,v],[u+w,v+h],[u,v+h]];
const chalk='#f7f6ef',silver='#cad0d0',dark='#272d31',steel='#727979',granite='#919797';
const up=[0,1,0];

// The diagonal side meets road 13 just outside the foot of its kerb.
// Use the same continuous grade under the bike and the concrete apron.
const west=-1283.995,z0=-53.45,z1=-19.42;
const easting=z=>Math.min(-1248,-1282.2+(1.6-z)*42.9/40.2-4.39);
function apronLevel(X,z,edge,base,h){
  const start=Math.min(-1264.86,edge-4.8);
  const g=Math.max(0,Math.min(1,(X-start)/(edge-start)));
  return base+(h+.105-base)*g;
}
export function yuzhengGateLift(x,z,ground,site){
  if(x<west||x> -1248||z<z0||z>z1)return 0;
  const east=easting(z);
  if(x>east)return 0;
  const h=ground(x,z);
  return Math.max(0,apronLevel(x,z,east,site.classBase+.03,h)-h);
}

// Concrete tiles meet in short staggered rows on the entry ramp.
function schoolPaving({mats,cv,rng,tx}){
  if(!mats?.white||!cv||!tx)return 'plain';
  if(!mats.yzPaving){
    const [c,g]=cv(512,512),r=rng(2051);
    g.fillStyle='#998b7c';g.fillRect(0,0,512,512);
    for(let j=0;j<16;j++)for(let i=0;i<8;i++){
      const x=i*64+j%2*32,y=j*32,d=216+r()*16;
      g.fillStyle='rgb('+d+','+(d-2)+','+(d-8)+')';
      g.fillRect(x+.47,y+.48,63,31);
      if(x===480)g.fillRect(-1,y+.48,32.54,31);
    }
    for(let i=0;i<48000;i++){
      g.fillStyle=r()<.49?'#fff6df39':'#5c574718';
      g.fillRect(r()*512,r()*512,r()*1.47,r()*1.56);
    }
    const m=mats.yzPaving=mats.white.clone();
    m.roughness=.88;m.map=tx(c);
    m.map.wrapS=m.map.wrapT=RepeatWrapping;
  }
  return 'yzPaving';
}

// Only the dot pattern and blue-green colour variation are recoverable.
// Keep both faces on one small sheet and leave the content illegible.
function gateDisplay({mats,cv,tx,night}){
  if(!mats?.white||!cv||!tx)return 'metal';
  if(!mats.yzDisplay){
    const [sheet,g]=cv(512,192);
    g.fillStyle='#122449';g.fillRect(0,0,512,192);
    for(let i=0;i<128;i++)for(let j=0;j<48;j++){
      const t=Math.sin(i*.103+j*.12)+Math.sin(j*.24-i*.07)+.8*Math.sin(i*.36+j*.6);
      const f=Math.max(0,1-Math.abs(j-22-t*4)/11);
      g.fillStyle='rgb('+Math.round(45+f*26)+','+Math.round(91+102*f+t*7)+','+Math.round(166-f*37+t*9)+')';
      g.fillRect(4*i,4*j,3.52,3.48);
    }
    const m=mats.yzDisplay=mats.white.clone();
    m.map=m.emissiveMap=tx(sheet);
    m.emissive.set('#d6edff');m.emissiveIntensity=.22;
    night?.push([m,.47,.16]);
  }
  return 'yzDisplay';
}

export function makeYuzhengGate(env,site){
  const {buf,ground,walls,lin,rng}=env;
  const x=-1266,z=-29.6,base=site.classBase+.03;
  const f=schoolFacade(env,[x,z],[x,z-24],base);
  const {point:P,block,face,brick,quad,normal}=f;
  // Set in from the white curb, the name panel has an angled shoulder.
  const stone='#909da6',gold='#c19e56';
  block(-2.25,7.82,-2.15,3.48,-.79,-.14,stone,'plain',true);
  brick(-2.23,7.39,.19,3.11,-.107);
  block(-2.33,7.85,3.45,3.53,-.84,-.095,silver,'metal');
  block(-2.26,7.47,-.04,.226,-.83,-.047,granite);
  block(-4.31,5.88,-.06,2.82,-.025,.24,stone,'plain',true);
  quad('plain',[P(5.88,0,.24),P(6.28,0,.24),P(5.99,2.82,.24),P(5.88,2.82,.24)],
    f.front,uv(.13,.93),stone);
  quad('metal',[P(6.28,0,.24),P(6.28,0,-.16),P(5.99,2.82,-.16),P(5.99,2.82,.24)],
    normal(.995,0,.102),uv(),gold);
  block(-4.36,6.012,2.815,2.87,-.16,.256,gold,'metal',true);
  face(-4.14,5.36,1.013,2.216,.263,chalk,'yzGold',uv(1,.493,0,.504));
  for(let i=0;i<2;i++)block(5.49,5.642,1.32+i*.28,1.48+i*.28,.24,.262,'#a7281b');
  walls.push([x,z+4.31,x,z-7.82]);
  // Steel expanding lattice. The small knuckle plates sit at the moving
  // pivots rather than being printed onto an opaque backing.
  const first=7.83,last=15.9,n=30,pitch=(last-first)/n;
  const bar=(u,h,U,H,depth,b,tint)=>{
    const len=Math.hypot(U-u,H-h),a=(h-H)*b/len,k=(U-u)*b/len;
    quad('metal',[P(u-a,h-k,depth),P(U-a,H-k,depth),P(U+a,H+k,depth),P(u+a,h+k,depth)],
      f.front,uv(),tint);
  };
  for(let i=0;i<=n;i++){
    const u=first+i*pitch;
    for(const d of [-.376,-.17]){
      block(u-.027,u+.027,.139,1.691,d-.073,d,silver,'metal',true);
      face(u-.023,u-.008,.19,1.613,d+.003,'#68757d','metal');
    }
    block(u-.045,u+.045,1.628,1.701,-.474,-.159,'#879399','metal',true);
    if(i%2===0){
      block(u-.056,u+.056,0,.164,-.441,-.133,dark,'metal',true);
      face(u-.032,u+.032,.057,.118,-.126,steel,'metal');
    }
    if(i===n)break;
    for(let j=0;j<2;j++){
      const h=.21+j*.706;
      bar(u,h,u+pitch,h+.706,-.353,.032,steel);
      bar(u,h+.706,u+pitch,h,-.329,.034,silver);
      bar(u,h,u+pitch,h+.706,-.128,.024,'#919ca3');
      bar(u,h+.706,u+pitch,h,-.105,.021,'#e3dfd0');
      face(u+pitch*.5-.026,u+pitch*.5+.026,h+.32,h+.384,-.091,steel,'metal');
    }
    block(u-.032,u+.032,1.637,1.73,-.298,-.13,'#ddd9ce','metal',true);
  }
  for(const h of [.173,1.629])block(first,last,h,h+.039,-.405,-.188,steel,'metal',true);
  for(const u of [first,last]){
    block(u-.12,u+.12,.05,1.73,-.376,-.02,silver,'metal',true);
    face(u-.076,u+.076,1,1.608,-.011,dark);
    face(u-.071,u+.071,1.469,1.54,-.005,'#b92921');
  }
  walls.push([x-.23,z-first,x-.23,z-last]);
  const booth=(a,b,sections)=>{
    const g=schoolFacade(env,a,b,base),l=g.length;
    g.brick(0,l,-2.37,4.14);
    for(let k=0;k<sections;k++){
      const u=k*l/sections,U=(k+1)*l/sections;
      g.glass(u+.29,U-.29,1.13,2.986,.052,12+k%4);
      g.block(u+.21,U-.21,2.953,3.031,.015,.23,'#cfcbc0','metal',true);
      g.face(u+.099,U-.099,1.026,1.13,.07,steel);
      g.glass(u,U,3.304,4.165,.08,4+k%4);
      g.block(u,U,3.066,3.323,.02,.18,dark,'metal');
    }
    g.block(0,l,4.166,4.643,-.06,.42,chalk,'plain',true);
    walls.push([...a,...b]);
  };
  const A=P(last+.14,0,-6.46),B=P(last+.14,0,0),C=P(23.86,0,0),D=P(23.86,0,-6.46);
  const ring=[A,B,C,D].map(([x,y,z])=>[x,z]);
  for(let k=0;k<4;k++)booth(ring[k],ring[(k+1)%4],k%2?3:2);
  // The bureau's courtyard view shows a low return on the visitor's
  // right. Recess the window bays under the projecting pergola steel.
  {
    const end=ring[0][0],start=-1283.72;
    const g=schoolFacade(env,[start,ring[0][1]],[end,ring[0][1]],base);
    const w=g.length;
    g.brick(0,w,-.28,4.14);
    g.block(.025,w-.441,4.17,4.568,-7.78,.368,chalk,'plain',true);
    g.block(w-.441,w-.002,4.17,4.568,-7.78,-.085,chalk,'plain',true);
    // Rear elevation along 晋福路.
    schoolFacade(env,[end,-53.404],[start,-53.404],base).brick(0,w,-2.47,4.17);
    for(let i=0;i<5;i++){
      const u=i*w/5,U=(i+1)*w/5;
      g.glass(u+.15,U-.15,3.056,4.17,.036,13+i%2);
      g.block(u+.019,U-.019,2.955,3.056,-.05,.142,steel,'metal',true);
      if(i===3){
        g.block(u+.24,U-.24,.407,2.671,.01,.047,'#c5c8bd');
        g.face(u+.25,U-.25,.47,2.619,.06,'#eeeee7');
        g.face((u+U)/2-.018,(u+U)/2+.018,.46,2.619,.082,steel);
        for(const f of [-1,1]){
          const a=(u+U)/2+.14*f;
          g.block(a-.023,a+.023,1.32,1.735,.061,.156,steel,'metal',true);
        }
      }else{
        g.glass(u+.251,U-.251,.828,2.749,.042,14+i%2);
        g.block(u+.196,U-.196,.774,.828,0,.225,'#d0d1c5');
        g.face(u+.215,U-.216,2.698,2.779,.064,dark,'metal');
      }
    }
    for(let i=0;i<=9;i++){
      const u=.23+i*(w-.54)/9;
      g.block(u-.059,u+.059,3.727,3.832,.095,2.625,'#39444b','metal',true);
    }
    g.block(.18,w-.21,3.806,3.854,2.18,2.255,'#36464e','metal',true);
    for(let i=0;i<3;i++){
      const d=1.8-.33*i,h=(i+1)*.144;
      g.block(.025,w-.013,i?h-.144:-.07,h,.025,d,'#95948f','plain',true);
      g.face(.028,w-.013,h-.033,h,d+.009,'#c1c1b8');
    }
    walls.push([start,ring[0][1]+1.8,end,ring[0][1]+1.8]);
  }
  for(const u of [last+.14,23.86])for(const d of [-6.46,0]){
    block(u<20?u-.42:u,u<20?u:u+.42,4.166,4.643,
      d<0?d-.42:d,d<0?d:d+.42,chalk,'plain',true);
  }
  f.shelf(last+.14,23.86,4.631,-6.46,0,'#a39b8e');
  // Panelled flank of the low brick sentry room. Expansion joints set
  // the repeating module, with a slim cap above and a darker footing.
  block(last+.16,23.91,-2.26,2.92,.279,.392,'#a8afaf','plain',true);
  for(let i=0;i<6;i++){
    const u=last+.18+i*1.30;
    for(let j=0;j<3;j++)face(u,u+1.28,.11+j*.92,1.011+j*.92,.408,
      i%3===2?'#c5cacc':'#c4c8c8');
  }
  block(last+.15,23.95,2.913,2.977,.244,.423,'#dfdfd6','plain',true);
  const screen=gateDisplay(env);
  for(const [a,b] of [[ring[0],ring[1]],[ring[1],ring[2]]]){
    const g=schoolFacade(env,a,b,base),w=g.length-.755,start=a===ring[0]?.22:.756;
    for(const u of [start+.08,w-.22])g.block(u,u+.118,4.59,5.23,-.9,-.76,steel,'metal',true);
    g.block(start,w,5.08,7.348,-1.017,-.752,silver,'metal',true);
    g.face(start+.057,w-.068,5.177,7.286,-.732,screen==='metal'?'#274e88':chalk,screen,uv());
  }
  // Pave the trapezoidal court up to the angled western curb of road 13.
  const apron=(z,t)=>{
    const edge=easting(z),X=west+t*(edge-west);
    return [X,apronLevel(X,z,edge,base,ground(X,z)),z];
  };
  // Retaining edges above the lower garden. Access from the graded side only.
  walls.push([west,z0,easting(z0),z0],[west,z1,easting(z1),z1],
    [x,z+4.31,x,z1],[x+1.09,z-7.5,x+1.09,z-16.4]);
  const grid=buf(schoolPaving(env),x,z),side=buf('plain',x,z);
  function cheek(a,b){
    const [X,y,Z]=a,[U,h,V]=b,len=Math.hypot(X-U,Z-V);
    side.quad([X,9.9,Z],[U,9.9,V],b,a,[(Z-V)/len,0,(U-X)/len],
      uv(len/3,.92),lin('#b9b5ac'));
  }
  for(let i=0;i<22;i++)for(let j=0;j<23;j++){
    const p=(u,v)=>apron(z0+(z1-z0)*(i+u)/22,(j+v)/23);
    const vertices=[p(0,0),p(1,0),p(1,1),p(0,1)];
    grid.quad(...vertices,up,vertices.map(([X,,Z])=>[X/3.84,Z/3.84]),
      lin(i===0||i===21||j===22?'#a9afb2':'#e5e6e5'));
    const [a,b,c,d]=vertices;
    if(i===0)cheek(d,a);
    if(i===21)cheek(b,c);
    if(j===0)cheek(a,b);
    if(j===22)cheek(c,d);
  }
  if(env.cyl){
    // Narrow rings frame the flush metal covers in the level inner court.
    for(const [X,Z] of [[-1271.61,-40.42],[-1278.03,-33.29],[-1273.88,-32.85]]){
      env.cyl('metal',X,base-.007,Z,.341,.022,'#706e65',22);
      env.cyl('metal',X,base+.015,Z,.314,.011,'#98958b',22);
      for(let i=-3;i<=3;i++){
        const l=Math.sqrt(.292**2-(i*.074)**2);
        f.face(z-Z-l,z-Z+l,.028,.034,X-x+.074*i,'#545752','metal');
      }
    }
    // A short red hydrant by the guardhouse, clear of the sliding gate.
    const X=-1263.06,Z=-51.08,y=ground(X,Z)+yuzhengGateLift(X,Z,ground,site);
    for(const [h,w,H,c] of [[0,.165,.107,'#494842'],[.106,.113,.626,'#ad221b'],
      [.71,.132,.106,'#a52a19'],[.81,.105,.052,'#b43b2f'],[.86,.042,.057,'#717373']])
      env.cyl('metal',X,y+h,Z,w,H,c,14);
    const a=z-Z,v=X-x;
    block(a-.209,a+.209,y-base+.51,y-base+.653,v-.066,v+.066,'#aa2f26','metal',true);
    walls.push([X-.11,Z,X+.11,Z]);
  }
  // Retractable bollards across the public apron.
  for(let i=0;i<9;i++){
    const u=7.5+1.11*i;
    for(const [h,H,c] of [[0,.48,steel],[.482,.568,'#edbc36'],[.571,.687,silver]]){
      block(u-.065,u+.065,h,H,1.025,1.155,c,'metal',true);
    }
  }
  const r=rng(92821);
  for(let j=0;j<31;j++){
    const u=-4.135+j*.325+r()*.03,v=.478+r()*.109;
    const w=.135+.03*r(),h=.215+.067*r();
    const clay=['#864733','#713926','#6e3c31'][Math.floor(r()*3)];
    block(u-w,u+w,0,h,v-w,v+w,clay,'plain',true);
    block(u-w-.016,u+w+.016,h-.039,h+.016,v-w-.016,v+w+.016,'#8a5441','plain',true);
    for(let k=0;k<7;k++){
      const theta=k*Math.PI/7+r()*.36,a=.19+r()*.121;
      const top=h+.246+r()*.207,offset=r()*.22-.11;
      const p=(s,y)=>P(u+offset+s*a*Math.cos(theta),y,v+s*a*Math.sin(theta));
      const bud=k%3!==0;
      quad('dquFoliage',[p(-1,h),p(1,h),p(1,top),p(-1,top)],
        normal(-Math.sin(theta),Math.cos(theta)),uv(.242,.483,.005,bud?.509:.006),
        bud?'#ce5d4a':'#8a9467');
    }
  }
}
