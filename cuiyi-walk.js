// Garden walks in 祈福新邨. See docs/cuiyi-walk.md.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {cuiyiStop,stopSite,stopLift} from './cuiyi-stop.js';
import {luyiStops,shelterLift} from './luyi-stops.js';
import {coveredScooter,gardenParking,lowerParking} from './luyi-east-parking.js';
import {cuiyiHydrant,west576,clippedRows} from './cuiyi-east.js';

// Both junctions stay fixed. Between them, follow the visible pale tiles
// in the aerial survey and keep long landings for the paired entrances.
const north575=[
  [-84.9,-523.3],[-75,-523.6],[-68,-523.7],[-64,-525.1],
  [-61,-526.5],[-55,-526.7],[-43.5,-526.7],[-38,-527.4],[-35,-526.4],
  [-31,-524.2],[-26,-523.7],[-15,-523.7],[-10,-524.6],[-6,-527.1],[-3,-527.7],
  [1,-527.7],[5,-526.5],[9,-524.4],[16,-524],[28,-524],[36,-524],
  [40,-524.8],[46,-525.9],[50,-525.2],[53,-524],[64,-524],[70,-524.8],
  [76,-525.8],[79,-525.5],[82,-524.1],[85,-523.4],[88,-523.6],[91,-524.6],
  [93,-524.7],[95.1,-524.5],[99.6,-523.6]
];
export const gardens={
  575:north575.slice().reverse(),
  577:[
    [-129.9,-399.8],[-124.5,-401.1],[-120.8,-401.4],[-113,-400.5],[-106,-400.1],
    [-98,-400.1],[-85,-399.3],[-78,-398.7],[-74,-399.6],[-71,-400.2],[-64,-399.6],
    [-59,-399.6],[-55,-400.9],[-51,-403.3],[-46,-404.6],[-36,-405],[-30,-404.5],
    [-23,-402.6],[-13,-401.2],[17,-400.9],[21,-402.3],[24,-403.4],[35,-403.7],
    [39,-403.4],[51,-402.6],[55,-402.5],[60,-400.6],[63,-399.9],[66,-400.4],
    [70,-402.2],[72,-402.6],[83,-402.5],[89,-403.4],[92.6,-403.3],[94.6,-403],[99.1,-401.2]
  ],
  578:[
    [-129.7,-338.2],[-123.6,-338.5],[-120.1,-338.5],[-107.7,-338.4],
    [-104.3,-338.7],[-101.2,-339.3],[-98.1,-339.9],[-94.5,-340.2],[-90.1,-339.6],
    [-88.1,-339.1],[-83.5,-338.9],[-38,-339.6],[-18,-338.9],[-4.5,-338.8],
    [8,-339.9],[19,-340.1],[30,-340.3],[51.2,-340.1],[55.6,-339.9],[62,-339.3],
    [71.7,-339.2],[83.3,-340.7],[87.8,-339.9],[91,-339.5],[94.8,-339.3],[98.9,-337.4]
  ],
  579:[
    [-129.4,-276.5],[-126.2,-278.4],[-124.1,-279.3],[-121.6,-279.9],[-116,-280.4],
    [-107,-280.6],[-97,-280.3],[-92,-278.9],[-88.6,-277.9],[-85,-278.1],
    [-80,-279.8],[-75,-280],[-66,-280],[-60,-280.9],[-56,-280.1],[-53,-278.4],
    [-49,-277.9],[-31,-277.9],[-14,-278.7],[-2,-277.9],[6,-277.6],[18,-276.1],
    [21,-277.5],[25.5,-280],[29,-280.5],[34,-280],[39,-279.4],[50,-280.4],
    [54,-280],[59.4,-277.6],[63,-277.1],[66,-277.6],[71,-279.2],[82,-278.7],
    [87,-280.3],[90,-280.8],[92,-280.6],[94.2,-279.8],[96,-278.7],[98.7,-276.5]
  ]
};
export function cuiyiWalkSite(D){
  const match=(i,c,w,line)=>{
    const r=D.roads?.[i];
    return r?.[0]===c&&r[1]===w&&!r[4]&&r[5]?.join()===line;
  };
  if(D.cuiyiWalk||!D.items||!match(575,7,4.6,'996,-5236,-849,-5233')||
    !match(576,9,2,'994,-4612,-1302,-4620')||!match(577,9,2,'-1299,-3998,991,-4012')||
    !match(578,7,4.6,'-1297,-3382,989,-3374')||!match(579,7,4.6,'-1294,-2765,987,-2765')||
    D.roads[8]?.[4]!=='祈福大道'||D.roads[580]?.[4]!=='绿怡东路')return D;
  // Keep the garden planting, moving the screen that crossed the bends
  // and the trees in the pavilion's footprint.
  const items=D.items.map(t=>{
    const [X,Z,k]=t;
    if(k>2||X< -1230||X>929)return t;
    // The westward photographs at the recess show low clipped planting
    // in front of the service pipes, with no trunk across the opening.
    if(X===922&&Z===-4186&&k===0)return [862,-4052,k,47];
    // Move the tree from the utility covers to the northern grass bed.
    if(X===919&&Z===-3418&&k===0)return [901,-3441,k,44];
    if(X===-1209&&Z===-985)return [-1182,-987,k,t[3]];
    if(X===-1225&&Z===-4595)return [-1203,-4573,k,t[3]];
    const i=Math.abs(Z+5250)<77?575:Math.abs(Z+4630)<68?576:Math.abs(Z+4020)<73?577:Math.abs(Z+3385)<=65?578:Math.abs(Z+2780)<65?579:0;
    if(!i)return t;
    // Leave room for the western bin, hydrant and two side paths.
    if(X===-1138&&Z===-2802)return [-1152,-2778,k,t[3]];
    if(X===-1223&&Z===-2802)return [-1223,-2831,k,t[3]];
    if(X===-1219&&Z===-2726)return [-1222,-2707,k,t[3]];
    if(X===-1217&&Z===-2815)return [-1189,-2836,k,t[3]];
    // Keep the existing shrub behind the south return at the landing.
    if(X===-1074&&Z===-2784&&k===2)return [-1074,-2761,k,t[3]];
    if(X===865&&Z===-2802)return [847,-2827,k,t[3]];
    if(X===-977&&Z===-3413)return [-1001,-3434,k,t[3]];
    if(X===-929&&Z===-3342)return [-932,-3355,k,t[3]];
    const line=i===575?north575:i===576?west576:gardens[i];
    if(X/10<line[0][0]||X/10>line.at(-1)[0])return t;
    if(i===575&&X>780&&X<922&&Z> -5291&&Z< -5258)return [X,-5294,k,t[3]];
    let j=1;
    while(line[j][0]<X/10)j++;
    const [a,b]=line[j-1],[c,d]=line[j];
    const v=10*b+(X-10*a)*(d-b)/(c-a);
    const delta=Z-v;
    if(i===578&&X> -1035&&X< -944&&Z> -3390)return [X,-3446,k,t[3]];
    if(Math.abs(delta)>=(i===575?20:18))return t;
    return [X,Math.round(v+(delta<0?-22:22)),k,t[3]];
  });
  return stopSite({...D,items,cuiyiWalk:true});
}

// Both thresholds span a 2.13 m pavement. The three slabs at each
// opening drop continuously from the road lip to the garden tiles.
const ends=[
  [95.1,-524.6,-1],[-124.85,-463.2,1],
  [-124.6,-401.2,1],[94.6,-403.1,-1],[-124.4,-338.5,1],[94.4,-339.45,-1],
  [-124.1,-279.6,1],[94.2,-280.2,-1]
];
export function cuiyiWalkCut(x,z,i){
  if(!(i===8&&x> -128||i===580&&x<97))return false;
  const side=i===8?1:-1;
  return ends.some(([,Z,dir])=>dir===side&&Math.abs(z-Z)<3.4);
}
// The paving at 576 continues under the bench and the notice case.
const lastSlab=Z=>Z===-463.2?14:7;
// Widen the last part of the ramp at 576 behind the shelter posts.
const slabWidth=(Z,t)=>Z===-463.2&&t>=1.2?2.55:2.16;
function level(u,t){
  const rise=Math.min(1,Math.max(0,(Math.abs(t)-1.15)/1.76));
  return (.157-.053*Math.min(1,u/2.16))*(1-rise)+.274*rise;
}
const sideWalks=[[-112.28,-287,-272,.83],[88.26,-285.4,-281.2,1.12]];
const landingX=-111.865,landingZ=-280.54,landingWidths=[1.08,1.51,1.51,1.51,1.51,1.51,1.22,.98];
export function cuiyiWalkLift(x,z,stop=false){
  if(z> -104&&z< -97){const h=shelterLift(x,z);if(h)return h}
  if(stop&&x< -121){const h=stopLift(x,z);if(h)return h}
  if(z>=-287&&z<=-272){
    const [u,a,b,w]=sideWalks[x<0?0:1];
    if(z>=a&&z<=b&&Math.abs(x-u)<=w/2)return .098;
    if(x>=landingX&&x<landingX+.605*landingWidths.length&&
      Math.abs(z-landingZ)<=landingWidths[Math.floor((x-landingX)/.605)])return .101;
  }
  if(z< -529||z> -275||x< -125||x>95.2||x> -121&&x<91)return 0;
  const j=z< -490?0:z< -435?1:(z< -370?2:z< -310?4:6)+(x>0?1:0);
  const [X,Z,dir]=ends[j],u=(x-X)*dir;
  if(u>=-.035&&u<=slabWidth(Z,z-Z)&&z-Z>=-4.2&&z-Z<=lastSlab(Z)*.6)return level(u,z-Z);
  return 0;
}
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
function thresholds({ground,lin,buf}){
  const stone=lin('#b2a995'),joint=lin('#7b7468');
  for(const [X,Z,dir] of ends){
    const b=buf('plain',X,Z);
    const p=(u,t,h=level(u,t))=>[X+dir*u,ground(X+dir*u,Z+t)+h,Z+t];
    for(let j=-7;j<lastSlab(Z);j++){
      const a=j*.6,c=a+.6,w=slabWidth(Z,a);
      for(const [l,r,col] of [[a,a+.018,joint],[a+.018,c,stone]])
        b.quad(p(-.035,l),p(w,l),p(w,r),p(-.035,r),up,uv,col);
      for(const u of [-.035,w])
        b.quad(p(u,a),p(u,c),p(u,c,-.014),p(u,a,-.014),[Math.sign(u)*dir,0,0],uv,joint);
    }
  }
}

const pavilionX=-98.9,pavilionZ=-336.07;
export function atCuiyiPavilion(x,z){
  // Include the short approach between the front posts and the bend.
  return Math.abs(x-pavilionX)<=2.44&&z<=pavilionZ+2.44&&
    (z>=pavilionZ-2.44||z>=pavilionZ-3.9&&Math.abs(x-pavilionX)<1.61);
}
function pavilion({ground,lin,box,buf,solid}){
  const x=pavilionX,z=pavilionZ,y=ground(x,z);
  const posts='#6a3824',timber='#91532f';
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const a=x+1.79*i,b=z+1.71*j;
      box('plain',a,y-.25,b,.36,.55,.36,'#827b6c');
      box('plain',a,y+.3,b,.237,2.46,.237,posts);
      box('plain',a,y+2.39,b,.374,.126,.374,timber);
      box('plain',a,y+2.51,b,.482,.09,.482,'#ab7041');
      solid(a,b,.36,.36);
    }
    for(const [a,b,w,d] of [[x,z+1.71*i,4.35,.18],[x+1.79*i,z,.18,4.21]]){
      box('plain',a,y+2.57,b,w,.19,d,timber);
    }
  }
  // Leave the front open towards the curve. A low timber seat closes
  // the back only. Each post has a matching collision footprint.
  for(const s of [-1,1])box('plain',x+s*1.43,y-.16,z+1.43,.14,.623,.37,posts);
  for(const t of [1.28,1.44,1.6])box('plain',x,y+.44,z+t,3.39,.075,.145,timber);
  solid(x,z+1.44,3.39,.46);
  box('plain',x,y+2.715,z,4.88,.145,4.88,'#63422d');
  const trim=buf('plain',x,z),roof=buf('tile',x,z),cap=lin('#344e5c'),eave=lin('#2a424d');
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    const p=(u,v,h)=>[x+c*u+s*v,y+h,z+c*v-s*u];
    // The pale band follows the outside edge of the roof in both
    // avenue views. The slab backs the two strips all the way round.
    const r=2.446;
    for(const [l,h,col] of [[2.715,2.774,'#dba363'],[2.774,2.856,timber]])
      trim.quad(p(-r,r,l),p(r,r,l),p(r,r,h),p(-r,r,h),[s,0,c],uv,lin(col),undefined,[1,1,.58,.58]);
    for(let j=0;j<8;j++){
      const b=2.49-.3*j,t=b-.313,h=2.89+.118*j;
      roof.quad(p(-b,b,h),p(b,b,h),p(t,t,h+.146),p(-t,t,h+.146),
        [s*.42,.907,c*.42],[[0,0],[b,0],[b-.156,.19],[.156,.19]],j%2?cap:eave);
      roof.quad(p(-b,b,h-.055),p(b,b,h-.055),p(b,b,h),p(-b,b,h),[s,0,c],uv,eave);
    }
  }
  box('plain',x,y+3.835,z,.245,.11,.245,'#45413b');
}

function lamp({box,cyl,ground,solid},x,z){
  const y=ground(x,z),c='#272d2c';
  cyl('metal',x,y-.08,z,.082,.31,c,8,.05);
  cyl('metal',x,y+.21,z,.041,1.88,c,8);
  cyl('metal',x,y+2.09,z,.061,.105,c,8,.15);
  box('white',x,y+2.19,z,.22,.31,.22,'#ede2c6');
  for(const a of [-.11,.11])for(const b of [-.11,.11])
    box('metal',x+a,y+2.18,z+b,.022,.326,.022,c);
  cyl('metal',x,y+2.5,z,.255,.126,c,8,.048);
  solid(x,z,.161,.161);
}

// Burgundy leaf beds and their green edges follow the bends.
function borders({buf,ground,rng,lin},compact){
  const rand=rng(578);
  for(const [x,z,X,Z,h,col] of [
    [-120.8,-335.9,-114.1,-336.8,.31,'#9ca170'],
    [-120.8,-335.1,-113.8,-336.1,.45,'#793041'],
    [-113.8,-336.1,-111.5,-334.2,.41,'#893746'],
    [91.8,-344.8,91.8,-341.5,.32,'#84a64d'],
    [91.8,-341.5,88.6,-341.8,.27,'#7f9547'],
    [85.5,-345.8,82.6,-345.1,.41,'#743240'],
    [92.26,-531.6,92.25,-526.4,.55,'#799758'],
    [91.6,-522.8,88.7,-521.8,.51,'#54784b'],
    [88.7,-521.8,85.8,-521.7,.49,'#7d9748'],
    [80.9,-522.8,77.6,-523.65,.34,'#684044'],
    [-121.8,-461.2,-115.5,-461.4,.39,'#7d2d46'],
    [-115.5,-461.4,-110.6,-459,.46,'#883447'],
    [-121.7,-402.8,-116.3,-402.2,.39,'#793041'],
    [-116.3,-402.2,-114.2,-404.8,.35,'#823044'],
    [-121.8,-399.6,-118,-399.5,.42,'#873645'],
    [-118,-399.5,-114.1,-397.2,.38,'#823044'],
    [90.4,-405.7,86.4,-404.9,.43,'#7d3347'],
    [86.4,-404.9,81.6,-404.8,.37,'#7b3341'],
    [82.3,-277.1,87.2,-278.4,.4,'#803045'],
    [87.2,-278.4,90.2,-278.8,.34,'#889b4b']]){
    const leaves=buf('white',x,z);
    const L=Math.hypot(X-x,Z-z),u=(X-x)/L,v=(Z-z)/L;
    const n=Math.ceil(L*(compact?4:7)),tint=lin(col);
    for(let i=0;i<n;i++){
      const t=(i+rand())/n,U=x+(X-x)*t,V=z+(Z-z)*t,y=ground(U,V);
      const H=h+rand()*.085;
      const p=(a,b,f)=>[U+a*u-b*v,y+f,V+b*u+a*v];
      leaves.quad(p(-.23,-.34,H*.63),p(.23,-.34,H*.63),p(.23,.34,H*.63),p(-.23,.34,H*.63),up,uv,tint);
      for(const s of [-1,1])for(const j of [-.17,0,.17]){
        const b=(.26+rand()*.13)*s;
        leaves.quad(p(j-.18,b,.03),p(j+.18,b,.03),p(j+.13,b*.8,H*.91),p(j-.09,b*.66,H),
          [-v*s*.8,.6,u*s*.8],uv,tint,undefined,[.35,.45,1,.87]);
      }
    }
  }
}

// A parked scooter with the blue rain cover, seen rear-on from
// 绿怡东路. Its wheels are in the road, just south of the dropped kerb.
function scooter({box,ground,buf,lin,mats,solid}){
  const {x,z}=coveredScooter,y=ground(x,z)+.15;
  const shell=buf('white',x,z),blue=lin('#6694cf'),trim=lin('#d4df81'),black=lin('#24272a');
  mats.scooterScreen??=new MeshStandardMaterial({vertexColors:true,transparent:true,
    opacity:.34,roughness:.24,metalness:.12,depthWrite:false,side:DoubleSide});
  const vinyl=buf('scooterScreen',x,z),clear=lin('#a7bdc9');
  // Each hoop runs across the scooter. Round the bottom of the apron
  // on the side with the warning triangle and taper the piping to fit.
  function hoop(u,h,w){
    return (d,drop=0)=>[x+u,y+h-drop,z+w*d];
  }
  const arc=[[.782,.908,.041],[.813,.942,.196],[.845,1.025,.289],
    [.864,1.141,.36],[.864,1.246,.383],[.837,1.469,.397],[.774,1.656,.4],
    [.66,1.815,.4],[.495,1.903,.4],[.261,1.942,.4],[0,1.948,.4],
    [-.233,1.924,.4],[-.44,1.871,.4],[-.611,1.756,.4],[-.726,1.588,.4],
    [-.803,1.375,.4],[-.84,1.13,.392]];
  for(let j=1;j<arc.length;j++){
    const a=arc[j-1],b=arc[j],A=hoop(...a),B=hoop(...b),dx=b[0]-a[0],dy=b[1]-a[1];
    const L=Math.hypot(dx,dy),n=[dy/L,-dx/L,0],screen=j===5||j===6||j>=14;
    for(const [s,t] of [[-1,-.947],[-.947,.947],[.947,1]]){
      const edge=t-s<.1;
      (screen&&!edge?vinyl:shell).quad(A(s),A(t),B(t),B(s),n,uv,edge?trim:screen?clear:blue);
    }
  }
  const badge=(d,h)=>[x+.8645+.12*(h-.1),y+.993+h,z+d];
  const P=[badge(-.062,0),badge(.062,0),badge(0,.129)],centre=badge(0,.044);
  for(let j=0;j<3;j++){
    const a=P[j],b=P[(j+1)%3],inner=q=>q.map((u,i)=>u*.61+centre[i]*.39);
    shell.quad(a,b,inner(b),inner(a),[1,-.12,0],uv,[.96,.83,.035]);
  }
  box('metal',x+.56,y+.215,z,.31,.212,.626,'#22252b');
  box('metal',x+.48,y+.535,z,.187,.438,.638,'#252830');
  box('metal',x+.47,y+.873,z,.071,.257,.524,'#292e37');
  for(const side of [-1,1]){
    for(const [u,h,H] of [[.495,.676,1.903],[-.44,.91,1.871]]){
      box('metal',x+u,y+h,z+side*.39,.019,H-h,.019,'#616671');
      box('metal',x+u,y+h,z+side*.196,.024,.024,.4,'#4e525c');
    }
    box('metal',x+.721,y+.38,z+side*.27,.031,.047,.081,'#ab4823');
    // Two small outboard wheels flank the existing scooter drive wheel.
    const X=x+.56,Z=z+side*.283,Y=ground(X,Z)+.15+.206;
    const at=(a,d,r)=>[X+r*Math.cos(a),Y+r*Math.sin(a),Z+d*side];
    for(let j=0;j<14;j++){
      const a=Math.PI*j/7,b=Math.PI*(j+1)/7,n=[Math.cos((a+b)/2),Math.sin((a+b)/2),0];
      shell.quad(at(a,-.045,.206),at(b,-.045,.206),at(b,.045,.206),at(a,.045,.206),n,uv,black);
      for(const d of [-.045,.045]){
        const normal=[0,0,side*Math.sign(d)];
        shell.quad(at(a,d,.206),at(b,d,.206),at(b,d,.116),at(a,d,.116),normal,uv,black);
        shell.quad(at(a,d,.116),at(b,d,.116),at(b,d,.028),at(a,d,.028),normal,uv,[.298,.305,.3]);
      }
    }
  }
  solid(x,z,1.73,.8);
  return {...coveredScooter,c:[.02,.096,.164]};
}

// In the two views beside 577 the white tiles show through the clipped
// shrubs. Two forked stems per span face the street, clear of the path.
function raisedShrubs({buf,ground,lin},row,x,a,b){
  const stems=buf('plain',x,a),bark=lin('#61503a');
  const count=Math.ceil((b-a)/1.48);
  const points=Array.from({length:count+1},(_,j)=>[x,a+(b-a)*j/count]);
  row(points,'#bbd58c',.83,.29,.63);
  for(let i=0;i<count*2;i++){
    const z=a+(b-a)*(i+.5)/(count*2)+.08*Math.sin(i*5),y=ground(x,z);
    const fork=.39+.1*Math.cos(i*4),bend=.11*Math.sin(i*2);
    const face=[1,0,0],p=(u,h)=>[x,y+h,z+u];
    stems.quad(p(-.034,.07),p(bend-.023,fork),p(bend+.023,fork),p(.034,.07),face,uv,bark);
    for(const d of [-1,1]){
      const lean=d*(.21+.1*Math.sin(i*4+d));
      stems.quad(p(bend-.022,fork),p(lean-.012,.71),p(lean+.012,.71),p(bend+.022,fork),face,uv,bark);
    }
  }
}

// The low, clipped strips frame the service windows but leave access to
// the valves. A deeper shrub bed turns along the south side of the path.
function serviceBeds(W){
  const row=clippedRows(W,W.rng(578));
  raisedShrubs(W,row,91.84,-416.3,-410.7);
  raisedShrubs(W,row,92.08,-394.21,-388.92);
  for(const [x,a,b,h,w] of [[91.84,-425.46,-416.3,.4,.36],
    [92.23,-384.38,-379.27,.38,.31],
    [91.61,-364.2,-359.59,.4,.31],[91.67,-354.4,-350.29,.34,.32],
    [93.01,-332.25,-327.62,.53,.26],[93.01,-322.52,-317.68,.51,.26],
    [91.85,-302.12,-297.06,.38,.278],[91.85,-292.43,-287.16,.345,.28],
    [91.96,-271.71,-267.1,.42,.29],[91.96,-262.28,-256.97,.43,.29]]){
    const n=Math.ceil((b-a)/1.6);
    row(Array.from({length:n+1},(_,j)=>[x,a+(b-a)*j/n]),'#e4ebbc',h,w);
  }
  row([[90.67,-305.53],[91.32,-305.54],[91.74,-305.24],[91.79,-304.43],[91.8,-302.25]],'#bfc696',.51,.282);
  row([[91.75,-285.96],[90.22,-285.98],[89.81,-285.55],[89.84,-284.94]],'#bed28a',.53,.32);
  row([[91.99,-278.04],[91,-277.9],[89.85,-277.46],[88.14,-276.72]],'#afc997',.51,.31);
  const bed=[[92.16,-333.16],[92.16,-335.4],[92.05,-336.31],[91.51,-336.81],
    [90.07,-337.14],[87.6,-337.37],[85.64,-337.46],[83.82,-337.19],[82.51,-336.82]];
  row(bed,'#bac491',.89);
  for(let i=1;i<bed.length;i++){
    const [x,z]=bed[i-1],[X,Z]=bed[i];
    W.solid((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),.65,Math.atan2(z-Z,X-x));
  }
  // Low beds against the two hoods flanking 575. Both recesses have
  // breaks for the riser valves. Keep the strip beside the cars open.
  for(const [x,z] of [[92.53,-503.68],[92.52,-513.04],[92.45,-533.76],[92.46,-543.41]])
    row([[x,z],[x,z-1.7],[x,z-3.4],[x,z-5]],'#97a86c',.57,.333);
}

function eastVerge({ground,box,cyl}){
  const x=91.89,z=-343.06,y=ground(x,z);
  cyl('plain',x,y-.1,z,.386,.19,'#aaa28f',16);
  cyl('metal',x,y+.09,z,.294,.017,'#686860',16);
  for(const [a,b] of [[89.8,-341.62],[86.68,-342.42]]){
    const h=ground(a,b);
    box('plain',a,h-.07,b,.84,.187,1.8,'#bfb6a1');
    for(const d of [-.42,.42])box('metal',a,h+.117,b+d,.72,.014,.75,'#788276');
  }
}

// Small side paths beside the western lawn and the eastern end wall.
// The little white plaques are visible but their text is illegible.
// Three views from 祈福大道 show a pale landing between low teal panels.
// Keep the dark transverse bands level with the garden walk. The photos
// don't give a reliable rise for the two apparent steps.
function twelfthLanding(W){
  const {ground,buf,box,solid,lin}=W;
  const mesh=buf('plain',-109,-280),stone=lin('#c2b299'),edge=lin('#87715e');
  const p=(x,z)=>[x,ground(x,z)+.101,z];
  for(const [i,width] of landingWidths.entries()){
    const a=landingX+i*.605,b=a+.605,joint=i<2?.072:.014;
    const l=landingZ-width,r=landingZ+width;
    for(const [x,X,c] of [[a,a+joint,edge],[a+joint,b,stone]])
      mesh.quad(p(x,l),p(x,r),p(X,r),p(X,l),up,uv,c);
    for(const [z,dir] of [[l,-1],[r,1]]){
      const v=(x,t)=>[x,ground(x,t)-.03,t];
      mesh.quad(p(a,z),p(b,z),v(b,z),v(a,z),[0,0,dir],uv,edge);
    }
  }
  for(const [x,z,w] of [[-109.8,-283.47,2.68],[-108.88,-278.08,1.74]]){
    const y=ground(x,z),teal='#246a65',trim='#d6d9c9';
    box('metal',x,y+.135,z,.078,.663,w,teal);
    box('metal',x,y+.798,z,.113,.059,w,trim);
    for(const side of [-1,1]){
      const Z=z+side*w/2;
      box('metal',x,ground(x,Z)-.04,Z,.184,y-ground(x,Z)+.97,.178,'#1c5857');
      box('metal',x,y+.93,Z,.201,.049,.201,teal);
      box('metal',x+side*.045,y+.233,z,.02,.559,.096,trim);
    }
    solid(x,z,.2,w+.2);
  }
  const bed=clippedRows(W,W.rng(579));
  bed([[-110.4,-284.8],[-110.48,-283.44],[-110.5,-282.42]],'#889e62',.46,.41);
  bed([[-108.08,-277.4],[-106.7,-277.52],[-105.7,-277.46]],'#98b675',.38,.33);
  bed([[90.62,-285.12],[90.74,-284.35],[90.86,-283.1],[91.26,-282.46],[91.9,-282.1]],'#8ea963',.4,.41);
  bed([[86.2,-276.48],[84.65,-276.53],[83.17,-276.94],[82.24,-276.94]],'#90324d',.57,.51);
}

function twelfthGarden(W){
  const {ground,lin,buf,box,solid}=W;
  twelfthLanding(W);
  for(const [x,a,b,w] of sideWalks){
    const mesh=buf('plain',x,a),stone=lin('#bbac96'),seam=lin('#877963');
    const p=(u,z)=>[u,ground(u,z)+.098,z];
    for(let z=a;z<b;z+=.69){
      const e=Math.min(b,z+.69);
      for(const [l,r,c] of [[z,e-.013,stone],[e-.013,e,seam]])
        mesh.quad(p(x-w/2,l),p(x+w/2,l),p(x+w/2,r),p(x-w/2,r),up,uv,c);
      for(const dir of [-1,1]){
        const u=x+dir*w/2;
        mesh.quad(p(u,z),p(u,e),[u,ground(u,e)-.03,e],[u,ground(u,z)-.03,z],[dir,0,0],uv,seam);
      }
    }
  }
  for(const [x,z,face] of [[-113.47,-278.34,-1],[89.15,-282.94,1]]){
    const y=ground(x,z),paint='#e1dac8';
    box('metal',x,y-.04,z,.045,.71,.045,paint);
    box('plain',x+face*.04,y+.43,z,.034,.165,.469,paint);
    box('plain',x+face*.04,y+.658,z,.034,.099,.31,paint);
    solid(x,z,.114,.114);
  }
  const x=-121.47,z=-281.95,y=ground(x,z),blue='#1d4d88';
  box('plain',x,y+.04,z,.526,.79,.48,blue);
  box('plain',x,y+.732,z,.561,.126,.526,blue);
  box('plain',x,y+.858,z,.597,.054,.557,'#245994');
  box('metal',x+.185,y+.912,z,.096,.047,.384,'#253439');
  for(const d of [-.237,.237])box('metal',x+.169,y,z+d,.141,.169,.081,'#2d3437');
  solid(x,z,.586,.544);
  cuiyiHydrant(W,-121.77,-273.35,-1);
}

// The path forks around a dark raised bed just inside the east hedge.
// The through line takes its wider southern arc. The narrow branch is
// ground detail, so it does not create a second route between houses.
function bambooBed({ground,buf,lin,solid,cyl,rng}){
  const x=85,z=-526.2,y=ground(x,z);
  const b=buf('plain',x,z),leaf=buf('white',x,z),random=rng(575);
  const points=[[79,-525.6],[80.1,-526.38],[81.15,-527.2],[82.9,-527.97],[85,-528.27],
    [87,-528.1],[88,-527.7],[89,-526.9],[90,-525.48],[91.45,-524.64]];
  const joints=lin('#86705f'),path=[],rose=['#ae8374','#b98976','#ae7f70'].map(c=>lin(c));
  for(let i=0;i<points.length;i++){
    const [X,Z]=points[i],a=points[i-1]||points[i],c=points[i+1]||points[i];
    const u=c[0]-a[0],v=c[1]-a[1],w=.59/Math.hypot(u,v);
    path.push([-1,1].map(s=>[X-s*v*w,Z+s*u*w]));
    if(!i)continue;
    const n=Math.ceil(Math.hypot(X-a[0],Z-a[1])/.44);
    const p=(t,f)=>{
      const at=(j,k)=>path[j][0][k]*(1-f)+path[j][1][k]*f;
      const x=at(i-1,0)*(1-t)+at(i,0)*t,z=at(i-1,1)*(1-t)+at(i,1)*t;
      return [x,ground(x,z)+.103,z];
    };
    for(let j=0;j<n;j++){
      const l=j/n,h=(j+1)/n,m=h-.035/n;
      for(let k=0;k<3;k++){
        const s=k/3,t=(k+1)/3;
        b.quad(p(l,s),p(l,t),p(m,t),p(m,s),up,uv,rose[(k+j+i)%3]);
      }
      b.quad(p(m,0),p(m,1),p(h,1),p(h,0),up,uv,joints);
    }
  }
  const rim=lin('#9f8270'),brick=lin('#825540'),soil=lin('#634534');
  for(let j=0;j<24;j++){
    const P=(i,k,h)=>[x+2.04*k*Math.cos(i*Math.PI/12),y+h,z+.952*k*Math.sin(i*Math.PI/12)];
    const a=(j+.5)*Math.PI/12;
    b.quad(P(j,1,-.12),P(j+1,1,-.12),P(j+1,1,.24),P(j,1,.24),
      [Math.cos(a),0,Math.sin(a)],uv,brick);
    b.quad(P(j,1,.24),P(j+1,1,.24),P(j+1,.86,.24),P(j,.86,.24),up,uv,rim);
    b.quad(P(j,.86,.235),P(j+1,.86,.235),P(j+1,.08,.235),P(j,.08,.235),up,uv,soil);
  }
  cyl('plain',x,y+.02,z,.18,.22,'#634534',8);
  solid(x,z,3.91,1.78);
  for(let i=0;i<11;i++){
    const X=x+(random()-.5)*2.84,Z=z+(random()-.5)*.91,H=2.7+random()*1.63;
    cyl('plain',X,y+.21,Z,.036,H,'#64613a',6,.018);
    for(let k=0;k<19;k++){
      const a=k*2.4+i,u=Math.cos(a),v=Math.sin(a),l=.37+random()*.73;
      const p=(d,w,t)=>[X+d*u-w*v,y+H+.12-k*.065+t,Z+d*v+w*u];
      const col=lin(['#62783f','#38572e','#708e4c'][k%3]);
      leaf.quad(p(0,0,0),p(l*.59,.148,.13),p(l,0,-.09),p(l*.54,-.139,.16),up,uv,col);
    }
  }
}

export function cuiyiWalk(W,compact){
  thresholds(W);
  pavilion(W);
  borders(W,compact);
  cuiyiHydrant(W,92.06,-384.99);
  cuiyiHydrant(W,-121.54,-340.04,-1);
  lamp(W,-111.7,-336.71);
  lamp(W,83.9,-342.42);
  lamp(W,89.52,-284.1);
  serviceBeds(W);
  eastVerge(W);
  twelfthGarden(W);
  bambooBed(W);
  luyiStops(W);
  if(W.D.cuiyiStop)cuiyiStop(W);
  // Trunks on the lawn by the 580 end frame the winding path in the
  // westward view. Explicit colour and pose preserve the estate seed.
  return [scooter(W),...gardenParking(W),...lowerParking(W),
    {x:89.76,z:-275.93,k:0,s:.88,azimuth:1.88,stretch:1.13,c:[.89,.98,.76]},
    {x:83.15,z:-276.92,k:0,s:.93,azimuth:5.31,stretch:1.01,c:[.81,.92,.75]}];
}
