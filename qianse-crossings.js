import {onShadePad,shadeDeck} from './qianse-playcourt.js';
// Small fixtures along the park side of 绿怡东路. Measurements and
// camera IDs are in docs/luyi-east-parking.md.
import {gardenLantern} from './qianse-edge.js';
import {courtRecess} from './qianse-mushrooms.js';
import {northRecess,recessFloor} from './qianse-recess.js';
import {familySign} from './qianse-sun.js';

const left=105.257,right=106.914,begin=-410.06,end=-407.03;
const tread=.345,rise=.168,base=24.96,iron='#404a43';
export function gardenSteps(x,z,ground){
  if(z< -517)return recessFloor(x,z,ground);
  if(z< -480)return onShadePad(x,z)?ground(x,z)+shadeDeck:undefined;
  if(x<104.89||x>122.58||z< -417.8||z> -158.9)return;
  if(courtRecess(x,z))return ground(x,z)+.251;
  if(z>=-166.9&&x>=106.17&&(x>=109.15||Math.abs(z+162.9)<=2))
    return ground(x,z)+.104;
  if(x<left||x>right||z>end)return;
  if(z<begin)return base+.026*(z-begin);
  return base+rise*Math.min(4,1+Math.floor((z-begin)/tread));
}

function stair({box,buf,walls,solid}){
  // The recessed walk opens to the south behind the short tiled wall.
  const u=(left+right)/2,w=right-left,top=base+4*rise;
  const tile=buf('pave',106,-414);
  const p=(x,z)=>[x,base+.026*(z-begin),z];
  tile.quad(p(left,-417.8),p(left,begin),p(right,begin),p(right,-417.8),
    [0,1,-.026],[[0,0],[0,3.87],[.83,3.87],[.83,0]],[1.29,1.21,1.07]);
  for(let i=0;i<4;i++)
    box('pave',u,base-.24,begin+(i+.5)*tread,w,.24+(i+1)*rise,tread,[1.16,1.11,.98]);
  box('pave',u,base-.24,(begin+4*tread+end)/2,w,top-base+.24,end-begin-4*tread,[1.16,1.11,.98]);
  box('plain',right+.096,base-.21,(begin+end)/2,.192,1.64,end-begin,'#b6b39f');
  box('plain',right+.096,base+1.42,(begin+end)/2,.236,.053,end-begin,'#988b76');
  box('hedge',right+.3,base+1.468,(begin+end)/2,.65,.36,end-begin,[.93,1,.76]);
  walls.push([right,begin,right,end],[left,end,right,end]);
  box('hedge',u,top-.71,end+.26,w,.99,.52,[.91,1,.75]);
  solid(u,end+.26,w,.52);
}

// A small white frame and low, blue deck immediately south of the
// lattice. Keep the handlebar and both wheels off the carriageway.
function balanceBike({box,ground,beam,V,solid}){
  const x=106.02,z=-160.76,h=ground(x,z)+.26;
  const blue='#4087ae',white='#e4e6de',black='#272a2a';
  const rod=(a,b,w,c)=>beam('metal',V(x+a[2],h+a[1],z+a[0]),V(x+b[2],h+b[1],z+b[0]),w,w,c);
  for(const c of [-.35,.35]){
    const ring=(j,r)=>[c+r*Math.cos(j*Math.PI/10),.188+r*Math.sin(j*Math.PI/10),0];
    for(let i=0;i<20;i++){
      rod(ring(i,.166),ring(i+1,.166),.041,black);
      if(i%2===0)rod(ring(i,0),ring(i,.152),.009,white);
    }
  }
  for(const s of [-1,1]){
    rod([-.35,.188,s*.04],[-.254,.697,s*.013],.028,white);
    rod([.35,.188,s*.038],[.123,.134,s*.033],.021,blue);
  }
  rod([-.291,.485,0],[-.035,.13,0],.035,white);
  rod([-.254,.696,-.18],[-.254,.696,.18],.025,black);
  box('metal',x,h+.118,z+.067,.128,.034,.392,blue);
  box('metal',x,h+.154,z+.017,.146,.016,.18,white);
  solid(x,z,.338,1.093);
}

function latticeNotices({box,cyl,solid}){
  // A blue notice is visible through the left-hand lattice. The
  // individual characters are illegible, so retain only light bands.
  const x=108.45,z=-165.67,h=25.184;
  cyl('metal',x,h-.14,z,.033,1.86,iron,7);
  box('metal',x,h+1.309,z,.052,.425,.662,'#254771');
  for(let j=0;j<4;j++)box('metal',x-.028,h+1.38+j*.084,z,.011,.016,.495-j*.023,'#728aa2');
  solid(x,z,.09,.59);
  for(const u of [107.35,107.63]){
    for(let i=0;i<5;i++)box('metal',u,25.191+i*.116,-161.139,.12,.116,.139,i%2?'#e8e7df':'#313f61');
    solid(u,-161.139,.128,.142);
  }
}

export function gardenCrossings(W){
  stair(W);balanceBike(W);latticeNotices(W);
  familySign(W,-226.95,-1.34);
  familySign(W,-41.73,-1.42);
  gardenLantern(W,-231.41);northRecess(W);
  return [{x:118.5,z:-162.9,k:0,s:1.26},{x:108.01,z:-165.83,k:1,s:.74},
    {x:107.95,z:-159.72,k:1,s:.71}];
}
