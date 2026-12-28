// The two courts on 绿怡十七街. See docs/cuiyi-seventeen.md for
// perspective checks and the distinct source of the #hedgewalk scene.
import {northPatios} from './cuiyi-seventeen-patios.js';
import {porchLift,seventeenSills} from './cuiyi-porch-plan.js';
import {porchTiles} from './cuiyi-sixteen-gates.js';
import {eastLine,northDoors17,northShells17,east17,apron17,opening17,porches17} from './cuiyi-seventeen-east.js';
export {seventeenPole} from './cuiyi-seventeen-east.js';
import {courtCars,courtCut,courtLift} from './cuiyi-parking.js';
import {compactCuiyiPairs} from './cuiyi-east.js';

const raw='-840,-5553,997,-5546';
const line=[-840,-5553,-708,-5553,-687,-5555,-661,-5561,-640,-5562,
  -336,-5561,-294,-5567,-237,-5581,-208,-5584,-50,-5584,-13,-5578,...eastLine];
export const street599=B=>B.join()===raw?line:B;
const key=line.map(x=>x/10).join();
export const hasSeventeen=roads=>isSeventeenStreet(roads[599]);
export function isSeventeenStreet(r){
  return r?.n==='绿怡十七街'&&r.w===4.6&&r.p.join()===key;
}
let blocked=()=>false;
export const atSeventeenDoor=t=>blocked(t);
export function compactSeventeen(W,tops){
  blocked=()=>false;
  if(!hasSeventeen(W.roads))return;
  blocked=compactCuiyiPairs(W,tops,[[42,873],[898,899],[905,907],[910,911],[41,912],[902,906],
    [901,909],[903,904],[900,908]],[-106,96,-596,-515]);
  porches17(W);
  const east=northDoors17(W,tops);
  northPatios(W,W.tops);
  if(east)northPatios(W,east);
  return northShells17(W,east);
}

const axis=x=>-555.3+(x+84)*.7/183.7;
const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
const court=(x,z)=>x>=-71.45&&x<=-28.5&&z>=-560&&z<=-550;
export function seventeenCut(x,z,i){
  if(i!==599)return false;
  if(x< -71&&seventeenSills.some(([,X,Z])=>Math.abs(x-X)<1.15&&Math.abs(z-Z)<8.1))return true;
  if(x>=3)return opening17(x,z);
  if(courtCut(x,z))return true;
  if(!court(x,z))return false;
  return z>axis(x)||Math.abs(x+46.2)<1.15;
}
export function seventeenLift(x,z){
  if(x< -71&&x> -75&&z>=-565&&z<=-549)return porchLift(x,z,599);
  if(x>=3)return apron17(x,z);
  if(!court(x,z))return courtLift(x,z);
  const u=z-axis(x);
  if(Math.abs(x+45.5)<.97&&u>=2.21&&u<=4.92)return .154;
  if(Math.abs(x+46.2)<1.04&&u>=-4.86&&u<=-3.23)return .14;
  return u>=.12&&u<2.32?.126:0;
}

export function cuiyiSeventeen(W,compact){
  if(!hasSeventeen(W.roads))return [];
  const {buf,ground,lin,drawDrain,box}=W;
  for(const [,x,z,,,,lip] of seventeenSills)porchTiles(W,x,z,Math.sign(lip-z),Math.abs(lip-z));
  const lane=buf('lane',-46,-554),iron=buf('kerb',-46,-555),plain=buf('plain',-46,-552);
  const p=(x,u,h)=>{
    const z=axis(x)+u;
    return [x,ground(x,z)+h,z];
  };
  // Continue the concrete shoulder beneath the five parked cars. Keep
  // the slab below the running surface where they overlap at the bend.
  for(let x=-71.45;x< -28.5;x+=.75){
    const a=Math.min(-28.5,x+.75),q=[p(x,.12,.126),p(x,2.35,.126),p(a,2.35,.126),p(a,.12,.126)];
    lane.quad(...q,up,q.map(([x,,z])=>[x*.4,z*.4]),[.84,.837,.793]);
  }
  const tile=(x,u,w,d,h,c)=>{
    const q=[p(x,u,h),p(x,u+d,h),p(x+w,u+d,h),p(x+w,u,h)];
    plain.quad(...q,up,uv,c);
  };
  for(const [x,start,end,h] of [[-46.2,-4.86,-3.18,.14],[-45.5,2.21,4.92,.154]]){
    const count=Math.ceil((end-start)/.2),depth=(end-start)/count;
    const joint=lin('#7c6950'),cream=lin('#d0b799'),dark=lin('#bea783');
    tile(x-.971,start,1.942,end-start,h-.006,joint);
    for(let i=0;i<count;i++)for(let j=0;j<10;j++){
      tile(x-.97+.194*j,start+i*depth,.187,depth-.007,h,(i+j)%4?cream:dark);
    }
    const u=start<0?-3.18:2.16;
    drawDrain(iron,(a,b)=>p(x+1.49+a,u+(b-.315)*.91,.147));
  }
  // Paired dark square service covers beside the walkway.
  for(const x of [-49.51,-50.34]){
    const z=axis(x)-4.23,y=ground(x,z);
    box('plain',x,y-.098,z,.78,.191,.8,'#b1a590');
    box('metal',x,y+.093,z,.677,.027,.688,'#575550');
    for(const d of [-1,1])box('metal',x+.217*d,y+.12,z,.041,.008,.091,'#302d28');
  }
  if(!compact){porches17(W);northPatios(W,W.tops)}
  return [...courtCars(W),...east17(W)];
}
