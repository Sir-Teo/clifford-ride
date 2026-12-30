// Clifford Landmark · 祈福名都. The two parking groups and the star-and-moon
// court follow overhead imagery. Connections under trees are approximations.
import * as T from './lib/three.module.min.js';

const tau=2*Math.PI,dist=([x,z],[u,v])=>Math.hypot(x-u,z-v);
const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t];
const unit=(a,b)=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)];
function frame([x,z],[u,v]){
  return (i,j)=>[x+u*i-v*j,z+v*i+u*j];
}
function rect(f,x,z,w,h){
  return [f(x-w,z-h),f(x+w,z-h),f(x+w,z+h),f(x-w,z+h)];
}
const circle=(x,z,r)=>Array.from({length:24},(_,i)=>[x+r*Math.cos(tau*i/24),z+r*Math.sin(tau*i/24)]);
const angle=-.688,cos=Math.cos(angle),sin=Math.sin(angle),court=frame([-683.9,-236.9],[cos,sin]);
const uv=(x,z)=>[(x+683.9)*cos+(z+236.9)*sin,(z+236.9)*cos-(x+683.9)*sin];
const deck=rect(court,0,0,14.4,14.4),level=16.53;
const apron=[[-619.6,-192],[-605.2,-192],[-605.2,-220],[-619.6,-220]];
const parking=[[[-735,-241],[-618,-343],[[0,8],[11,14],[17,18],[37,40],[42,49]]]];
const cars=[],pads=[];
for(const [a,b,groups] of parking){
  const dir=unit(a,b),f=frame(a,dir),yaw=Math.atan2(-dir[1],dir[0]);
  for(const [l,r] of groups){
    pads.push(rect(f,1.49*(l+r),-5.65,(r-l+1)*1.49,2.94));
    for(let i=l;i<=r;i++){
      const [x,z]=f(i*2.98,-5.65);
      cars.push({x,z,k:4,s:yaw+(i%4?Math.PI:0),parkModel:[0,1,3,4,0,2,7,6][i%8]});
    }
  }
}
export const mingduCars=()=>cars;
const paths=[];
function run(w,...p){
  for(let k=1;k<p.length;k++)paths.push([p[k-1],p[k],w]);
}
run(2.99,parking[0][0],parking[0][1]);
run(2.72,[-735,-241],[-746,-229],[-747,-202]);
run(2.72,[-712,-196],[-697,-196],[-650,-196],[-619,-196]);
run(2.66,[-606,-197],[-573,-197],[-566,-205],[-566,-244],[-582,-257],[-590,-267],
  [-595,-279],[-603,-290],[-616,-302],[-634,-318],[-639,-325]);
run(1.8,[-697,-196],[-698,-211],[-700,-220],[-707,-233],[-719,-255]);
run(1.88,[-567,-221],[-585,-221],[-599,-224],[-613,-224],[-633,-219],[-650,-220],
  court(0,25),[-689,-211],[-698,-211]);
run(1.87,[-612.4,-218],[-612.4,-239]);
run(1.7,[-647,-220],[-648,-237],[-646,-247],[-625,-237],[-612,-237],[-588,-241],[-566,-236]);
run(1.7,[-648,-237],[-659,-245],[-671,-259],[-682,-276],[-688,-282]);
run(1.55,[-672,-258],[-680,-262],[-697,-258],[-707,-245]);
run(1.8,[-590,-267],[-586,-282],[-596,-300],[-612,-312],[-622,-313]);
run(1.7,[-633,-219],[-633,-202],[-650,-196]);
run(1.25,[-747,-207],[-739,-207]);

// Only the broad parking and access lanes lead to the entry deck.
// Exclude the narrower footpaths, moon court and stair landing.
const drive=paths.filter(([,,w])=>w>2);
export function mingduCourtDrive(x,z){
  if(x< -750||x> -563||z< -346||z> -129)return false;
  if(z> -192)return Math.abs(x+612.4)<(z< -184.7?7.2:12.3);
  if(z>=-220&&x>=-619.6&&x<=-605.2)return true;
  for(const [a,b,w] of drive)if(near(x,z,a,b,w))return true;
  return false;
}

const beds=[[-624,-215,2.75],[-600,-215,2.75],[-641,-232,3.3],[-579,-231,3.2],
  [-654,-208,3.3],[-636,-302,3.2],[-710,-202,2.9],[-682,-206,2.5],[-599,-246,3.1]];
const stairs=rect(court,0,19.7,2.27,5.3);
const stars=[[-10,-6.8,1.25],[-6.1,-2.8,.75],[-9,3.6,.96],[-10.1,7.4,1.13],
  [-2,1.7,1.06],[5.7,3.2,.94],[9.5,-1.4,1.2],[9.8,-8,.86]].map(([u,v,r])=>
    Array.from({length:10},(_,i)=>{
      const a=tau*i/10,w=i%2?r*.45:r;
      return court(u+w*Math.sin(a),v-w*Math.cos(a));
    }));
// Two intersecting circles make a crescent opening to the northeast.
const moon=[];
for(let j=0;j<=32;j++){
  const a=1.02+j*(tau-2.04)/32;
  moon.push(court(3.73*Math.cos(a),7.63+3.73*Math.sin(a)));
}
for(let j=1;j<24;j++){
  const t=Math.PI*j/24;
  moon.push(court(3.73*Math.cos(1.02)-3.18*Math.sin(t),7.63-3.73*Math.sin(1.02)*Math.cos(t)));
}
export const mingduMap={paths,moon,stars,courts:[apron,deck,stairs,...pads],beds:beds.map(p=>circle(...p))};

function within(p,x,z,pad){
  let hit=false;
  for(let j=p.length-1,i=0;i<p.length;j=i++){
    const [a,b]=p[j],[c,d]=p[i];
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit;
    if(pad&&near(x,z,p[j],p[i],pad))return true;
  }
  return hit;
}
function near(x,z,[a,b],[u,v],w){
  const c=u-a,d=v-b,t=Math.max(0,Math.min(1,((x-a)*c+(z-b)*d)/(c*c+d*d)));
  return (x-a-c*t)**2+(z-b-d*t)**2<w*w;
}
function paved(x,z,pad){
  return mingduMap.courts.some(p=>within(p,x,z,pad))||paths.some(([a,b,w])=>near(x,z,a,b,w+pad));
}
const vicinity=(x,z)=>x> -758&&x< -552&&z> -358&&z<= -192;
export function mingduBlocked({x,z,k,s}){
  return k<3&&vicinity(x,z)&&(z> -257||paved(x,z,k===2?1.3:3.65*(s||1))||
    beds.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+3.5));
}
// Striped rubber across the two broad drives. Heights above the paving
// use the same short ramp and crown as the visible modules.
const humps=[[-663,-196],[-566,-211]];
const crown=d=>.05*Math.min(1,(.21-d)/.16);
const steps=22;
function stairHeight(t,ground){
  return level+(ground(...court(0,25))+.12-level)*t/steps;
}
export function mingduLift(x,z,ground){
  if(!vicinity(x,z))return 0;
  const [u,v]=uv(x,z);
  if(Math.abs(u)<=14.4&&Math.abs(v)<=14.4)return level-ground(x,z);
  if(Math.abs(u)<=2.27&&v>14.4&&v<=25)
    return stairHeight(Math.ceil((v-14.4)*steps/10.6),ground)-ground(x,z);
  if(x>=-619.6&&x<=-605.2&&z>=-220)return .115;
  if(beds.some(([a,b,r])=>Math.hypot(x-a,z-b)<r))return .46;
  if(Math.abs(x+663)<=.21&&Math.abs(z+196)<=2.5281)return .102+crown(Math.abs(x+663));
  if(Math.abs(x+566)<=2.5281&&Math.abs(z+211)<=.21)return .102+crown(Math.abs(z+211));
  return paved(x,z,0)?.102:0;
}

const lamps=[[-620.5,-202],[-604.3,-202],[-660,-200],[-693,-200],[-570,-213],[-570,-242],
  [-591,-259],[-611,-292],[-641,-318],[-670,-292],[-700,-266],[-726,-243],[-742,-217],[-644,-243]];
const pots=[[-620.4,-209],[-604.4,-209],[-620.4,-205],[-604.4,-205],
  [-620.4,-200.5],[-604.4,-200.5]];
const plants=pots.map(([x,z])=>({x,z,k:2,s:1.03,lift:1.02,c:[.94,1.34,.71]}));
const shrub=[[1.38,1.57,.72],[1.19,1.48,.78],[.72,.91,.64],[.82,1.17,.76],[1.16,.53,.51]];
for(const [x,z,r] of beds){
  plants.push({x,z,k:1,s:1.04,lift:.49});
  for(let j=0;j<16;j++){
    const a=tau*j/16;
    plants.push({x:x+.72*r*Math.cos(a),z:z+.72*r*Math.sin(a),k:2,s:.82,lift:.5,c:shrub[j%2]});
  }
}
// The tree crowns hide much of the paving. Leave the shallow corners of
// 2, 7, 8, 9 and 10 free of trunks even where a branch shades the path.
const exclusions=[[-742,-699,-231,-191],[-671,-626,-290,-251],[-636,-592,-277,-239],
  [-564,-520,-294,-254],[-600,-559,-357,-315]];
const vacant=(x,z,w)=>!exclusions.some(([l,r,a,b])=>x>l-w&&x<r+w&&z>a-w&&z<b+w)&&
  !paved(x,z,w)&&pots.every(p=>dist([x,z],p)>w+.71)&&lamps.every(p=>dist([x,z],p)>w+.5)&&beds.every(([a,b,r])=>Math.hypot(x-a,z-b)>r+w);
let seed=531;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let j=0;j<4000;j++){
  const x=-742+random()*181,z=-196-random()*117;
  if(z< -257||x< -710&&z< -246||z< -250&&x> -587)continue;
  const tree=j<860;
  if(!vacant(x,z,tree?1.62:.72))continue;
  if(plants.some(t=>(x-t.x)**2+(z-t.z)**2<(tree?27:1.16)))continue;
  if(tree)plants.push({x,z,k:j%7?0:1,s:.78+random()*.43});
  else plants.push({x,z,k:2,s:.78+random()*.46,c:shrub[(j>>4)%shrub.length]});
}
export const mingduPlants=()=>plants;

const cream='#efe3cc',charcoal='#383536';
function tools(e){
  const {buf,lin,ground,box}=e;
  function face(p,y,c,m='pave',normal=[0,1,0]){
    const q=p.map(([x,z],j)=>[x,Array.isArray(y)?y[j]:y,z]);
    buf(m,...p[0]).quad(...q,normal,q.map(([x,y,z])=>[x*.35,normal[1]?z*.35:y*.35]),lin(c));
  }
  function flat(p,h,c,m='pave'){
    const b=buf(m,...p[0]),k=b.nv;
    for(const [x,z] of p)b.v(x,h,z,0,1,0,x*.37,z*.37,...lin(c));
    for(const t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))b.tri(...t.map(i=>i+k));
  }
  function bar(a,b,y,Y,w,h,c,m='white'){
    const [x,z]=mix(a,b,.5),d=dist(a,b);
    box(m,x,(y+Y-h)/2,z,Math.hypot(d,Y-y),h,w,c,Math.atan2(a[1]-b[1],b[0]-a[0]),0,Math.atan2(Y-y,d));
  }
  function strip(a,b,w,lift,c,material='pave'){
    const f=frame(a,unit(a,b)),len=dist(a,b),n=Math.ceil(len/1.8),m=Math.ceil(w);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=rect(f,len*(i+.5)/n,-w+w*(2*j+1)/m,len/(2*n),w/m);
      const h=p.map(q=>ground(...q)+lift);
      face(p,h,c,material);
      for(const [u,v] of [[0,1],[2,3]]){
        if(u===0?j!==0:j!==m-1)continue;
        const d=unit(p[u],p[v]);
        face([p[u],p[v],p[v],p[u]],[h[u],h[v],h[v]-.21,h[u]-.21],'#8b8276','plain',[d[1],0,-d[0]]);
      }
    }
  }
  return {...e,face,flat,bar,strip};
}

// The bright square opposite 3栋 has a crescent and a constellation in
// the overhead. Its water level and operating status aren't established.
function moonCourt({ground,box,walls,cyl,bar,flat,face}){
  flat(deck,level-.03,'#d5c8ab');
  flat(rect(court,0,.64,12.99,12.31),level,'#8cb9cd');
  flat(rect(court,0,-11.95,8.28,1.64),level+.014,'#e4c196');
  for(const p of stars)flat(p,level+.016,'#fff5da','white');
  flat(moon,level+.017,'#f9d396','white');
  function rail(a,b,y,Y){
    walls.push([...a,...b]);
    bar(a,b,y+1.04,Y+1.04,.075,.068,charcoal);
    bar(a,b,y+.29,Y+.29,.049,.054,charcoal);
    const n=Math.ceil(dist(a,b)/1.8);
    for(let j=0;j<=n;j++){
      const [x,z]=mix(a,b,j/n);
      cyl('metal',x,y+(Y-y)*j/n-.16,z,.051,1.2,charcoal,8);
    }
  }
  function retaining(a,b){
    const d=unit(a,b),low=Math.min(ground(...a),ground(...b),ground(...mix(a,b,.5)))-.42;
    face([a,b,b,a],[level,level,low,low],'#c4b49a','plain',[d[1],0,-d[0]]);
    bar(a,b,level+.075,level+.075,.26,.135,cream);
    rail(a,b,level+.035,level+.035);
  }
  for(let i=0;i<4;i++){
    const a=deck[i],b=deck[(i+1)%4];
    if(i===2){
      retaining(a,court(2.24,14.4));
      retaining(court(-2.24,14.4),b);
    }else retaining(a,b);
  }
  const n=10.6/steps;
  for(let j=0;j<steps;j++){
    const [x,z]=court(0,14.4+n*(j+.5)),y=stairHeight(j+1,ground),h=ground(x,z)-.33;
    box('pave',x,h,z,4.54,y-h,n+.003,j%2?'#d1bfa3':'#c5b598',-angle);
    const a=court(-2.26,14.4+n*(j+.92)),b=court(2.26,14.4+n*(j+.92));
    bar(a,b,y+.011,y+.011,.055,.022,cream);
  }
  for(const u of [-2.18,2.18])rail(court(u,14.4),court(u,25),level,stairHeight(steps,ground));
}

function grounds({ground,box,cyl,strip,walls,face}){
  for(const [i,[a,b,w]] of paths.entries())
    strip(a,b,w,.092+.0027*(i%7),w>2?'#dfdcd3':'#ddc9ac',w>2?'lane':'pave');
  for(const q of pads)strip(mix(q[0],q[3],.5),mix(q[1],q[2],.5),2.94,.104,'#b0a998');
  strip([-612.4,-192],[-612.4,-220],7.2,.115,'#bf8778');
  for(const x of [-618.1,-615.4,-609.4,-606.7]){
    strip([x,-192],[x,-219],.29,.127,'#dbc08f');
    strip([x,-192],[x,-219],.097,.139,'#786957');
  }
  for(const [x,z,r] of beds){
    const y=ground(x,z);
    cyl('plain',x,y-.65,z,r,1.02,'#b79b79',28);
    cyl('white',x,y+.37,z,r+.04,.101,cream,28);
    cyl('plain',x,y+.47,z,r-.15,.051,'#554136',28);
    const q=circle(x,z,r);
    for(const [j,a] of q.entries())walls.push([...a,...q[(j+1)%q.length]]);
  }
  for(const [x,z] of pots){
    const y=ground(x,z);
    // Four tapered faces, with the low end below grade. The dark lip
    // doubles as the soil plane beneath the clipped shrub.
    const f=frame([x,z],[1,0]),base=rect(f,0,0,.218,.218),rim=rect(f,0,0,.316,.316);
    for(let i=0;i<4;i++){
      const j=(i+1)%4,[u,v]=unit(base[i],base[j]);
      face([base[j],base[i],rim[i],rim[j]],[y-.085,y-.085,y+.96,y+.96],
        '#2e302c','plain',[v,.094,-u]);
    }
    box('plain',x,y+.95,z,.66,.066,.66,'#232522');
    walls.push([x-.31,z,x+.31,z]);
  }
  for(const [x,z] of lamps){
    const y=ground(x,z),u=x< -620?.84:-.84;
    cyl('metal',x,y-.08,z,.15,.64,charcoal,8);
    cyl('metal',x,y+.43,z,.081,4.33,charcoal,8,.057);
    box('metal',x+u/2,y+4.65,z,.95,.11,.12,charcoal);
    box('metal',x+u,y+4.58,z,.76,.148,.32,charcoal);
    box('white',x+u,y+4.568,z,.65,.025,.25,'#fff6d1');
    walls.push([x-.098,z,x+.098,z]);
  }
  // Continuous modules share edges, with no buried bottoms or internal walls.
  for(const [x,z] of humps){
    const f=frame([x,z],x===-566?[0,1]:[1,0]);
    const height=(u,v)=>ground(...f(u,v))+.102+crown(Math.abs(u));
    for(let j=0;j<16;j++){
      const l=(j-8)*.316,r=l+.316,c=j%2?'#d4ab38':charcoal;
      for(const [a,b] of [[-.21,-.05],[-.05,.05],[.05,.21]]){
        const slope=(crown(Math.abs(a))-crown(Math.abs(b)))/(b-a);
        const n=1/Math.hypot(1,slope);
        face([f(a,l),f(a,r),f(b,r),f(b,l)],
          [height(a,l),height(a,r),height(b,r),height(b,l)],c,'white',
          x===-566?[0,n,slope*n]:[slope*n,n,0]);
      }
    }
    for(const v of [-2.528,2.528]){
      const side=Math.sign(v);
      face([f(-.21,v),f(-.05,v),f(.05,v),f(.21,v)],
        [-.21,-.05,.05,.21].map(u=>height(u,v)),charcoal,'plain',
        x===-566?[-side,0,0]:[0,0,side]);
    }
  }
}

export function makeMingduCourt(env){
  const e=tools(env);
  grounds(e);
  moonCourt(e);
  return mingduPlants();
}
