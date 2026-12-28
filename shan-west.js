// West of Spring Garden's two internal spines. See docs/shan-west.md.
import {MeshStandardMaterial} from './lib/three.module.min.js';
import {shanWalks} from './shan-site.js';
import {westWalks,westWidth} from './shan-west-plan.js';
import {westHome} from './shan-west-homes.js';

const white='#edefeb',ink='#292b30',blue='#265597',steel='#a8a79c';
const keys=Object.keys(westWalks);

// One sheet for the six faces. Draw the reverse in the same orientation
// by inverting its horizontal axis as well as its winding.
function ovals({cv,tx,mats}){
  if(!cv||!tx||mats.shanWest)return;
  const [canvas,g]=cv(448,672);
  keys.forEach((k,i)=>{
    const {number,street}=westWalks[k];
    for(const [r,c] of [[1,'#34745a'],[.943,'#eef4ed']]){
      g.beginPath();g.ellipse(224,i*224+112,r*221,r*106,0,0,2*Math.PI);g.fillStyle=c;g.fill();
    }
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#255d48';
    g.font='bold 94px "Noto Serif CJK SC","Songti SC",serif';
    g.fillText(number+'   街',224,i*224+86);
    g.font='bold 36px Georgia,serif';g.fillStyle='#344d45';
    g.fillText(street,224,i*224+159);
  });
  mats.shanWest=new MeshStandardMaterial({map:tx(canvas),alphaTest:.45,roughness:.66});
}

function hanger({box,buf,lin,ground,walls,mats},w){
  const {side}=westWalks[w.up],i=keys.indexOf(w.up);
  const x=-1199.26,z=w.z+side*3.59,y=ground(x,z);
  for(const d of [.62,.74])box('metal',x,y-.14,z+side*d,.056,3.17,.056,white);
  walls.push([x,z+side*.54,x,z+side*.82]);
  const point=t=>[z-.89+1.78*t,y+2.74+.154*Math.sin(Math.PI*t)];
  for(let j=0;j<12;j++){
    const [a,h]=point(j/12),[b,H]=point((j+1)/12);
    box('metal',x,(h+H)/2-.035,(a+b)/2,.067,.07,Math.hypot(H-h,b-a)+.009,white,
      0,-Math.atan2(H-h,b-a));
  }
  for(const d of [-1,1]){
    box('metal',x,y+2.58,z+d*.258,.024,.293,.018,steel);
    if(!mats.shanWest)continue;
    const p=(u,v)=>[x-.019*d,y+2.33+v,z+d*u],lo=1-(i+1)/3,hi=1-i/3;
    buf('shanWest',x,z).quad(p(-.58,-.29),p(.58,-.29),p(.58,.29),p(-.58,.29),
      [-d,0,0],[[0,lo],[1,lo],[1,hi],[0,hi]],lin('#ffffff'));
  }
}

function mouth(env,w){
  const {box,ground,walls}=env,{bins,side}=westWalks[w.up];
  hanger(env,w);
  for(const [i,key] of bins.entries()){
    const x=-1198.58,z=w.z+side*(3.53+i*.608),y=ground(x,z),c=key==='blue'?blue:ink;
    box('plain',x,y+.072,z,.506,.826,.501,c);
    box('plain',x,y+.898,z,.593,.097,.548,c);
    box('metal',x+.292,y+.873,z,.058,.061,.286,ink);
    box('white',x+.256,y+.606,z,.018,.106,.145,'#b9babc');
    for(const d of [-1,1])box('metal',x-.173,y-.023,z+d*.235,.181,.173,.065,ink);
    walls.push([x,z-.261,x,z+.261]);
  }
  // A wider gap between the middles of the two groups leaves a line
  // through the photographed posts in either direction.
  const x=-1198.58;
  const span=w.up==='w8'?1.723:2.07;
  for(const d of [-span,-1.25,1.25,span]){
    const z=w.z+d,y=ground(x,z);
    box('metal',x,y+.114,z,.083,.87,.083,'#c1c1ba',.266);
    box('metal',x,y+.969,z,.097,.052,.097,steel,.266);
    walls.push([x-.055,z,x+.055,z]);
  }
}

function lantern({box,ground,walls},x,z){
  const y=ground(x,z);
  box('metal',x,y-.083,z,.082,2.16,.082,ink);
  box('metal',x,y-.1,z,.21,.38,.21,ink);
  box('metal',x,y+1.85,z,.08,.065,.91,ink);
  for(const d of [-1,0,1]){
    const a=z+d*.411,h=y+1.86+(d?0:.155);
    box('metal',x,h,a,.176,.138,.176,ink);
    box('white',x,h+.13,a,.194,.324,.194,'#eddfba');
    for(const i of [-1,1])for(const j of [-1,1])
      box('metal',x+i*.101,h+.12,a+j*.101,.019,.35,.019,ink);
    for(const [i,width] of [.32,.243,.156,.083].entries())
      box('metal',x,h+.45+.074*i,a,width,.076,width,ink);
  }
  walls.push([x-.089,z,x+.089,z]);
}

// Match the same hillside as the bicycle. Only the first few metres fan
// out, meeting the existing kerb at its real heading. The woven paving
// reuses the material from 七街 and falls back to the existing stone.
function paving({ground,lin,buf,mats},w){
  const run=w.kerb(w.z)-w.x;
  const at=(d,u)=>{
    const Z=w.z+u,x=w.kerb(Z)*(1-d/run)+w.x*d/run;
    return [x,ground(x,Z)+.16,Z];
  };
  const widths=d=>{
    const a=westWidth(w,w.kerb(w.z)-d);
    return [-a,-a+.216,a-.216,a];
  };
  function rect(a,b,j,cross){
    const L=widths(a),R=widths(b),A=at(a,L[j]),B=at(b,R[j]),C=at(b,R[j+1]),D=at(a,L[j+1]);
    const sy=(B[1]-A[1])/(B[0]-A[0]),sz=(D[1]-A[1])/(D[2]-A[2]);
    const n=Math.hypot(1,sy,sz),p=[A,B,C,D],inside=j===1&&!cross;
    const mat=inside&&mats.shanWeave?'shanWeave':'plain';
    const c=inside?'#c5bab0':w.up==='w6'?'#747a7a':'#bbb8ac';
    buf(mat,A[0],A[2]).quad(...p,[-sy/n,1/n,-sz/n],p.map(([x,,z])=>[x*.46,z*.46]),lin(c));
    const close=(p,q,n)=>{
      const foot=([x,y,z])=>[x,y-.37,z];
      buf('plain',A[0],A[2]).quad(p,q,foot(q),foot(p),n,
        [[0,0],[1,0],[1,1],[0,1]],lin('#a59e91'));
    };
    if(!j)close(B,A,[0,0,-1]);
    if(j===2)close(D,C,[0,0,1]);
    if(b===run)close(C,B,[-1,0,0]);
  }
  const n=Math.round(run/6);
  for(let i=0;i<n;i++){
    const d=run*i/n,end=run*(i+1)/n,N=i<2?6:3;
    for(let j=0;j<3;j++){
      rect(d,d+.247,j,true);
      const step=(end-d-.247)/N;
      for(let k=0;k<N;k++)rect(d+.247+k*step,k===N-1?end:d+.247+(k+1)*step,j,false);
    }
  }
}

// The westward views on 八街 and 九街 look under an almost continuous
// canopy. Stagger the trunks in the free strips between apartment walks.
// Set both rotations and tints so the new planting consumes no random
// samples used by other residential areas.
function walkShade(){
  const plants=[];
  const trees=[[-1205.1,16.95],[-1218,10.28],[-1226,16.72],[-1233.5,8.99],
    [-1245.5,16.72],[-1254.5,10.28],[-1271.5,10.28],
    [-1205.3,260.78],[-1205.2,267.22],[-1218,260.78],[-1219.5,268.36],
    [-1246,260.78],[-1254,267.22],[-1274,260.78],[-1284,267.22],[-1294.5,260.78],
    [-1205.25,353.78],[-1217,360.22],[-1224.5,353.78],[-1243,360.22]];
  for(const [i,[x,z]] of trees.entries())plants.push({x,z,k:0,s:.88+.04*(i%5),
    stretch:1.15+.053*(i%3),azimuth:i*2.76,c:[.77+.038*(i%4),1.05,.82]});
  const shrubs=(x,z,n,dz,c)=>{
    for(let j=0;j<n;j++)plants.push({x:x-.84*j,z:z+dz*j+.14*Math.sin(j*2.48),
      k:2,c,s:.81+.07*(j%3),azimuth:2.43*j});
  };
  shrubs(-1199.98,19,9,-.109,[1,1.15,.71]);
  shrubs(-1199.99,8.45,4,-.149,[1.85,.51,.82]);
  shrubs(-1200.22,268.73,9,-.073,[2.21,.47,.87]);
  shrubs(-1201.21,270.23,7,.208,[1.47,.64,.63]);
  shrubs(-1201.18,258.9,8,.078,[1.08,1.19,.66]);
  shrubs(-1199.99,362.9,9,-.017,[.97,1.19,.76]);
  return plants;
}

export function makeShanWest(env,sites,compact=false){
  if(!sites?.length)return [];
  ovals(env);
  for(const w of shanWalks){
    const section=westWalks[w.up];
    if(!section)continue;
    paving(env,w);
    for(const i of section.walls)westHome(env,sites[i],compact);
    mouth(env,w);
  }
  lantern(env,-1201.95,21.24);
  lantern(env,-1199.19,345.15);
  return walkShade();
}
