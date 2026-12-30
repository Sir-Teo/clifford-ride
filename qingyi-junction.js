// South side of 绿怡南路 at the 青怡路 crossing. See docs/qingyi-junction.md.
import {entryParking} from './qingyi-entry.js';
import {hydrant,hydrantCoupling} from './lakeview-verges.js';
import {bicycle} from './cuiyi-south-details.js';

export const jointZebra=388.15;
export const blueMoped={k:5,x:-309.56,z:101.44,s:.328,c:[.021,.065,.355]};
const west=-363.4,east=-308.72,gate=104.82;
const street=x=>88.7-(x+185.6)*1.5/291.3;

export function junctionLift(x,z){
  if(Math.abs(x+307.08)<1.455&&Math.abs(z-100.91)<.585)return .252;
  if(x<west||x> -299.6||z<94||z>105.92)return 0;
  if(x>=-320.64&&x<east&&z>=94.39)return .151;
  const offset=z-street(x);
  return (x<=-329.3||x>=east)&&offset>4.996&&offset<=10.72 ? .146 : 0;
}
export const junctionCut=(i,x,z)=>i===85&&z<=105.92||
  i===6&&z>89.5&&(x>=west&&x<=-329.3||x>=-320.64&&x<=-299.6);

export function junctionPlan(D){
  if(!D.qiEntry||D.qiJunction||D.roads[85]?.[5]?.slice(-2).join()!=='-3133,895'||
    D.roads[480]?.[5]?.slice(0,2).join()!=='-3188,896')return D;
  const items=D.items.map(t=>{
    const [X,Z,k,a]=t,x=X/10,z=Z/10;
    if(k!==0&&k!==2)return t;
    // Retain the roadside trees and clear both ends of the zebra.
    if(X===-3250&&Z===819)return [-3275,765,k,a];
    if(X===-3250&&Z===808)return [-3268,788,k,a];
    if(X===-3247&&Z===969)return [-3221,982,k,a];
    // In the view from the west the hydrant is directly in front of
    // the first mature tree. Keep the low planting behind its trunk.
    if(X===-3047&&k===0&&z>96&&z<99)return [-3070,1021,k,104];
    if(X===-3089&&Z>=1010&&Z<=1050)return [-3068,Z<1020?1030:Z+9,k,a];
    if(z>96&&z<99&&(x>=west&&x<=-329.3||x>=east&&x< -299.6))
      return [X,Math.round(10*(street(x)+(k===0?11.92:12.74))),k,a];
    return t;
  });
  const white=[.75,.724,.69],silver=[.422,.422,.41],red=[.431,.021,.013];
  const paint=new Map(D.qiBays.paint),cars=[];
  for(const [x,c,parkModel] of [[-358.75,white,1],[-349.45,red,0],[-333.95,white,1],
    [-330.85,silver,0],[-304.16,silver,0],[-301.12,white,1]]){
    const v=[Math.round(x*10),Math.round((street(x)+7.86)*10),4,1];
    paint.set(v,{c,parkModel});
    items.push(v);
    cars.push(v);
  }
  return {...D,items,qiJunction:{cars},qiBays:{...D.qiBays,paint}};
}

export function junctionPaving(W){
  entryParking(W,west,11,1);
  entryParking(W,east,3,1,3.04);
  const {ground,buf,lin}=W,up=[0,1,0],yellow=lin('#f5c742'),stone=lin('#c7c5bc');
  const stripe=(x,z,a,b,w=.097)=>{
    const n=w/(2*Math.hypot(b-z,a-x)),u=(a-x)*n,v=(b-z)*n;
    quad('kerb',[[x-v,z+u],[a-v,b+u],[a+v,b-u],[x+v,z-u]],.163,yellow);
  };
  function quad(m,corners,h,tint){
    const p=corners.map(([x,z])=>[x,ground(x,z)+h,z]);
    buf(m,-313,99).quad(...p,up,p.map(([x,,z])=>[x*.265,z*.265]),tint);
  }
  for(let i=0;i<8;i++){
    const a=-320.64+i*1.49,b=a+1.49;
    for(let j=0;j<8;j++){
      const z=94.39+j*11.53/8,Z=z+11.53/8;
      quad('lane',[[a,Z],[b,Z],[b,z],[a,z]],.151,stone);
    }
  }
  const L=-317.005,R=-310.155,t=94.8,B=97.54;
  for(const z of [t,B])stripe(L,z,R,z);
  for(const x of [L,R])stripe(x,t,x,B);
  for(let i=0;i<6;i++){
    const x=L+(B-t)*i/2;
    for(const s of [-1,1]){
      const a=Math.max(L,x-1.37),b=Math.min(R,x+1.37);
      stripe(a,(t+B)/2+s*(a-x),b,(t+B)/2+s*(b-x),.071);
    }
  }
}

const iron='#353533';
function rail({box,solid,ground},a,b){
  const x=(a+b)*.5,y=ground(x,gate),len=b-a,count=Math.round(len/.18);
  box('plain',x,y-.13,gate,len,.726,.29,'#bfb69f');
  box('white',x,y+.596,gate,len,.063,.33,'#e2dacc');
  for(const h of [.73,1.98])box('metal',x,y+h,gate,len,.05,.057,iron);
  for(let i=0;i<count;i++)
    box('metal',a+(i+.5)*len/count,y+.627,gate,.027,1.55,.034,iron);
  solid(x,gate,len,.33);
}

// The archival photograph shows the grille across the drive and the
// walk open. Park the two leaves facing south in the game.
function gateLeaf({ground,box,solid},x,sign){
  const y=ground(x,gate)+.171,L=3.67,X=x-sign*.315;
  for(const h of [.13,.39,1.72,1.85])
    box('metal',X,y+h,gate+L/2,.058,.051,L,iron);
  for(let i=0;i<=21;i++){
    const z=gate+L*i/21,w=i%7?.027:.064;
    box('metal',X,y+.047,z,w,1.92,w,iron);
    if(i%7===0)box('metal',X,y+1.967,z,.077,.076,.077,'#927c53');
  }
  solid(X,gate+L/2,.105,L);
}

function verge(W){
  const {ground,box,cyl,buf,lin}=W;
  // A short concrete landing meets the high parking kerb. Keep the
  // hydrant flange and inspection outlet above it, clear of the bay.
  const x=-307.08,z=100.91,h=ground(x,z)+.252;
  box('kerb',x,h-.34,z,2.91,.34,1.17,'#a59f8c');
  hydrant(W,x,z,.252);
  hydrantCoupling(W,x,h,z);
  cyl('metal',x,h+.016,z,.199,.041,'#85241f',12);
  // Short buttress roots taper into the grass. The burgundy row and
  // the green blades use the existing double-sided foliage batch.
  const p=(x,z,y)=>[x,ground(x,z)+y,z];
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const roots=buf('plain',x,z);
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7,c=Math.cos(a),s=Math.sin(a);
    const tip=(v,l,y)=>p(-307+c*v-s*l,102.1+s*v+c*l,y);
    for(const side of [-1,1])
      roots.quad(tip(.08,0,.54),tip(.93,0,.042),tip(.93,.038*side,-.01),
        tip(.14,.175*side,.005),[-s*.8*side,.6,c*.8*side],uv,lin(side>0?'#685541':'#51402f'));
  }
  const leaves=buf('dquFoliage',x,z);
  for(let j=0;j<46;j++){
    const u=-308.63+j*.109,v=103.96+.113*Math.sin(j*5);
    for(const s of [-1,1]){
      const red=s===1,b=red?v:v-1.09,t=.44+.19*Math.cos(j*3);
      const tint=red?[1.65,.11,.63]:[.82,.93,.71],l=red?.504:.754;
      leaves.quad(p(u-.18,b,.012),p(u+.18,b,.012),p(u+.27,b-.18,t),p(u-.09,b-.18,t),
        [0,.316,-.949],[[l,.005],[l+.242,.005],[l+.242,.495],[l,.495]],tint);
    }
  }
}

export function junctionGate(W){
  if(!W.D?.qiJunction)return;
  const {ground,solid,box,cyl}=W;
  rail(W,-322.75,-320.46);
  rail(W,-309.16,-303.5);
  for(const x of [-320.46,-317.28,-309.16]){
    const y=ground(x,gate);
    box('plain',x,y-.145,gate,.58,.845,.592,'#b7a990');
    box('white',x,y+.7,gate,.446,1.67,.468,'#ede8db');
    box('plain',x,y+2.234,gate,.554,.093,.566,'#b7ae98');
    box('white',x,y+2.327,gate,.638,.117,.66,'#eae5d6');
    solid(x,gate,.58,.592);
  }
  gateLeaf(W,-317.28,-1);
  gateLeaf(W,-309.16,1);
  for(const x of [-317.45,-309.68]){
    const z=95.09,y=ground(x,z)+.151;
    // Flat striped weights, with the first yellow band continuing up the post.
    const dark='#242526',gold='#e7ae24';
    box('metal',x,y,z,.38,.145,.38,dark);
    box('metal',x,y,z,.121,.146,.384,gold);
    box('metal',x,y,z,.384,.146,.121,gold);
    cyl('metal',x,y+.145,z,.053,.825,dark,8);
    for(const h of [.145,.56])cyl('metal',x,y+h,z,.054,.206,gold,8);
    solid(x,z,.38,.38);
  }
  bicycle(W,-317.21,97.24,1.138,true);
  bicycle(W,-309.51,98.59,1.07,true);
  verge(W);
  for(const [x,z] of [[-315.4,99.28],[-312.39,97.83],[-315.87,95.96]]){
    const p=(u,v)=>[x+u,ground(x+u,z+v)+.169,z+v];
    W.buf('laneIron',x,z).quad(p(-.38,-.38),p(-.38,.38),p(.38,.38),p(.38,-.38),
      [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[.78,.77,.74]);
  }
}
