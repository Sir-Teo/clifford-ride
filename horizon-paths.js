import {inlet} from './road-wear.js';
import {rampGarden} from './horizon-ramp-wings.js';
import {flagstones} from './horizon-flagstone.js';
// On either side of the garden paths, the residential frontages
// turn back from the road. Dimensions fitted to the May 2017 views.
import {trail,rise,half as gardenHalf} from './horizon-eight-path.js';
import {westBalconies} from './horizon-bays.js';
import {firstDetails} from './horizon-one.js';
import {fernGarden} from './horizon-fern.js';
import {recessArcades} from './horizon-recess.js';
import {threeGarden} from './horizon-three.js';
import {shadeGarden} from './horizon-shade.js';
import {limeGarden} from './horizon-lime.js';
import {fiveGarden} from './horizon-five.js';
import {brickGarden} from './horizon-brick-garden.js';
import {sideCourt} from './horizon-side-court.js';
import {sevenGarden} from './horizon-seven-garden.js';
import {southGarage} from './horizon-south-ramp.js';
import {southCheckpoint} from './horizon-checkpoint.js';
import {eightGarden} from './horizon-eight-garden.js';
import {pergolaGarden} from './horizon-pergola.js';
import {near,far} from './horizon-thirteen.js';
import {serviceWalk} from './horizon-service.js';
import {roundelGarden} from './horizon-roundel.js';
import {passage as p,spurs,half,depth,passageHeight} from './horizon-north.js';
import {noEntry} from './garden-traffic.js';
import {cuiyiHydrant} from './cuiyi-east.js';

const steel='#b9bcb9',brass='#b28854',iron='#252a27',white='#e5e4da';
function sign(W,s,point=p){
  const [x,z]=point(s,4.77),[X,Z]=point(s,3.77);
  discPole(W,x,z,Math.atan2(X-x,Z-z));
}

export function discPole(W,x,z,turn){
  const {ground,cyl,solid,beam,V}=W;
  const h=ground(x,z),a=Math.cos(turn),b=Math.sin(turn);
  const pt=(u,y,v=0)=>[x+a*u+b*v,h+y,z-b*u+a*v];
  solid(x,z,.196,.112,turn);
  for(const u of [-.066,.066])cyl('metal',...pt(u,-.072),.038,3.089,white,8);
  cyl('plain',...pt(0,-.06),.128,.239,'#999589',8);
  // The two narrow supports turn into a bowed cap over the disc.
  const arch=i=>V(...pt(.175-i*.115,2.802+.123*Math.sin(Math.PI*i/10)));
  for(let i=0;i<10;i++)beam('metal',arch(i),arch(i+1),.074,.066,white);
  beam('metal',V(...pt(-.516,2.773)),V(...pt(-.516,2.911)),.067,.049,white);
  noEntry(W,...pt(-.516,2.482,.047),turn);
}

export function steelPost({solid,cyl},x,y,z){
  solid(x,z,.072,.072);
  cyl('metal',x,y-.046,z,.036,.767,steel,8);
  cyl('metal',x,y+.714,z,.036,.026,'#848780',8,.027);
}

function way(W,items,s){
  const {ground,cyl,solid,buf,walls}=W,west=s>680;
  const bed=(u,d)=>passageHeight(s+u,d,ground);
  const xyz=(u,d,h)=>{const [x,z]=p(s+u,d);return [x,h,z]};
  const q=(u,d)=>xyz(u,d,bed(u,d));
  const batch=buf('plain',...p(s,11)),top=buf('pave',...p(s,14));
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const left=west?near:8.7,right=west?far:12.1;
  const stops=[2.256,2.62,3.12,3.6,...Array.from({length:34},(_,i)=>3.6+(i+1)*(depth-3.6)/34)];
  const lines=[-half,-2.766,-1.36,0,1.36,2.766,half];
  const border=[.31,.361,.416];
  for(let j=1;j<stops.length;j++){
    const a=stops[j-1],b=stops[j];
    for(let i=1;i<lines.length;i++){
      const l=lines[i-1],r=lines[i];
      const colour=i===1||i===6?border:(i+j)%2?[.483,.535,.58]:[.508,.563,.619];
      top.quad(q(l,a),q(r,a),q(r,b),q(l,b),[0,1,0],
        [[l,a],[r,a],[r,b],[l,b]].map(([u,d])=>[u*.46,d*.46]),colour);
    }
    for(const k of [-1,1]){
      const u=k*half,A=q(u,a),B=q(u,b);
      const lower=d=>xyz(u,d,ground(...p(s+u,d))-.124);
      const len=Math.hypot(A[0]-B[0],A[2]-B[2]);
      const points=[lower(a),A,B,lower(b)];
      batch.quad(...(k>0?points:points.reverse()),[k*(A[2]-B[2])/len,0,k*(B[0]-A[0])/len],uv,border);
      if(j>=4&&b<depth-1){
        const [x,z]=p(s+k*(half+.39),(a+b)/2);
        const h=(A[1]+B[1])/2;
        const margin=west?.15:0;
        const intercept=k<0&&a<right+margin&&b>left-margin;
        if(!intercept){
          items.push({x,z,k:2,s:.856,c:[.318,.521,.194],lift:h-ground(x,z)+.055});
        }
      }
    }
  }
  for(const k of [-1,1]){
    const runs=k<0?[[3.6,left],[right,depth-1]]:[[3.6,depth-1]];
    for(const [a,b] of runs)walls.push([...p(s+k*half,a),...p(s+k*half,b)]);
  }
  for(const u of [-2.676,-1.338,0,1.338,2.676]){
    const [x,y,z]=q(u,3.164);
    if(!west||u!==-2.676){steelPost(W,x,y,z);continue}
    // At the 13座 end the first post leans over the paired grates.
    // Its foot stays on the surveyed line. Keep the four gaps clear.
    solid(x,z,.072,.072);
    const [X,,Z]=q(u-.166,3.164),metal=buf('metal',x,z);
    const rim=(i,t)=>[x+t*(X-x)+.036*Math.cos(i),y+t*.72,z+t*(Z-z)+.036*Math.sin(i)];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,b=a+Math.PI/4,c=Math.cos((a+b)/2),v=Math.sin((a+b)/2);
      const k=((x-X)*c+(z-Z)*v)/.72,L=Math.hypot(1,k);
      metal.quad(rim(a,0),rim(a,1),rim(b,1),rim(b,0),[c/L,k/L,v/L],uv,W.lin(steel));
    }
    cyl('metal',X,y+.714,Z,.036,.026,'#848780',8,.027);
    const plate=[[-.425,-.275],[.425,-.275],[.425,.275],[-.425,.275]];
    for(const d of [2.598,3.256])buf('kerb',x,z).quad(...plate.map(([a,b])=>{
      const [U,H,V]=q(-2.849-b*.454,d+a*.747);
      return [U,H+.012,V];
    }),[0,1,0],plate,[1,1,1],inlet);
  }
  sign(W,s+half+.73);
  const hydrant=p(s+(west?5.84:-4.54),west?5.14:6.734);
  cuiyiHydrant(W,...hydrant);
  const [x,z]=p(s+(west?4.55:-3.85),5.519),y=ground(x,z);
  solid(x,z,.16,.16);
  cyl('metal',x,y-.063,z,.047,2.849,iron,8,.033);
  const [X,Z]=p(s+(west?4.55:-3.85),5.143),{beam,V}=W;
  beam('metal',V(x,y+2.721,z),V(X,y+2.498,Z),.038,.034,iron);
  beam('metal',V(x,y+2.479,z),V(X,y+2.498,Z),.028,.026,iron);
  cyl('metal',X,y+2.357,Z,.242,.153,iron,10,.073);
  cyl('shoreLens',X,y+2.104,Z,.063,.249,'#f4e5c6',10,.152);
  cyl('metal',X,y+2.082,Z,.077,.035,brass,10);
}
export function northPaths(W){
  const plants=[];
  for(const s of spurs)way(W,plants,s);
  // Clipped corner between the first red disc and the white atrium.
  const {box,ground,walls}=W;
  const hedge=(s,d,S,D)=>{
    const [x,z]=p(s,d),[X,Z]=p(S,D),length=Math.hypot(X-x,Z-z);
    const n=Math.ceil(length/.68),a=Math.atan2(z-Z,X-x);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,u=x+(X-x)*t,v=z+(Z-z)*t;
      box('hedge',u,ground(u,v)-.17,v,length/n+.044,1.122,.69,[.789,.932,.668],a);
    }
    walls.push([x,z,X,Z]);
  };
  hedge(708.32,5.975,711.88,5.975);
  hedge(708.32,5.975,708.32,10.12);
  hedge(711.88,5.975,711.88,8.21);
  for(const [s,d,h] of [[574.32,4.9,.936],
    [589.779,4.496,.98],[600.616,4.56,.935],[616.829,4.459,.843],
    [636.157,4.721,.99],[657.547,5.205,.884],[700.426,5.49,.92]]){
    const [x,z]=p(s,d);
    plants.push({x,z,k:0,s:h,azimuth:2*s});
  }
  roundelGarden(W,plants);
  serviceWalk(W,plants);
  if(W.D?.tianhuPark){
    pergolaGarden(W,plants);
    plants.push(...eightPath(W));
    southGarage(W,plants);
    southCheckpoint(W);
    sevenGarden(W,plants);
    sideCourt(W,plants);
    brickGarden(W,plants);
    fiveGarden(W,plants);
    plants.push(...limeGarden(W,steelPost));
    shadeGarden(W,plants,discPole);
    threeGarden(W,plants);
    westBalconies(W);
    westBalconies(W,1150);
    westBalconies(W,1148);
    recessArcades(W);
    fernGarden(W,plants);
    firstDetails(W);
    flagstones(W,plants);
    rampGarden(W,plants);
  }
  return plants;
}

export function eightPath(W){
  const plants=eightGarden(W);
  sign(W,gardenHalf+.411,trail);
  for(const u of [-2.93,-1.465,0,1.465,2.93]){
    const d=3.893,[x,z]=trail(u,d);
    steelPost(W,x,W.ground(x,z)+rise(u,d),z);
  }
  return plants;
}
