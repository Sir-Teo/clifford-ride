// Brick walk and the open gravel bed between rows B and C, west of 457.
import {orchardLine} from './haiqing-orchard-plan.js';
import {brickCourse} from './haiqing-upper.js';
import {frondBed} from './haiqing-fronds.js';
import {wheelie} from './shan-walk-kit.js';
import {bicycle} from './cuiyi-south-details.js';

const start=-794.04,[finish,endZ]=orchardLine.at(-1);
function axis(x){
  for(let i=1;i<orchardLine.length;i++){
    const [u,v]=orchardLine[i];
    if(x<u)continue;
    const [X,Z]=orchardLine[i-1];
    return Z+(v-Z)*(x-X)/(u-X);
  }
}
const span=x=>x> -799.8?1.501:x> -801.71?1.37+.131*(x+801.71)/1.91:
  x> -805.46?1.37:x< -900.74?1.58:1.32;
export function orchardLift(x,z){
  if(x<finish-1.3||x>start||z<185.7||z>191)return 0;
  if(x<finish)return Math.hypot(x-finish,z-endZ)<=1.3?.132:0;
  return Math.abs(z-axis(x))<=span(x)?.132:0;
}
export function orchardPaving(W){
  brickCourse(W,orchardLine,axis,span,start,[-794.07,-794.22,-799.61,-799.78]);
  // A stone turning apron joins the western bank. The final section
  // meets it obliquely, so the outer wheel reaches the apron first.
  const offset=[-1.3,-1.21,-.96,-.65,0,.65,.96,1.21,1.3];
  const q=(d,outer)=>{
    const x=finish-(outer?Math.sqrt(Math.max(0,1.69-d*d)):0),z=endZ+d;
    return [x,W.ground(x,z)+.132,z];
  };
  const b=W.buf('pave',finish,endZ);
  for(let i=1;i<offset.length;i++){
    const a=offset[i-1],d=offset[i],p=[q(a,0),q(a,1),q(d,1),q(d,0)];
    b.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.74,z*.74]),W.lin('#dbccba'));
  }
}

// Sandy strip and two low changes of level under the trees. The
// continuation beyond the first bend is hidden by the planting.
const banks=[
  [-800.83,182.41,183.16],[-802.2,180.3,184.96],[-805.36,179.55,185.61],
  [-808.7,179.83,186.12],[-810.92,179.96,186.49],[-813.7,179.65,186.56],
  [-816.43,179.87,186.41],[-818.1,181.34,185.65],[-819.6,183.06,184.43]
];
function gravel({ground,buf,lin,beam,V,walls,rng}){
  const pale=lin('#ecd3a4'),tone=lin('#e4c997'),r=rng(41374);
  let previous;
  const bed=(x,z,h=.068)=>[x,ground(x,z)+h,z];
  const strip=buf('pave',-811,183);
  const foliage=frondBed(buf('dquFoliage',-811,187),ground,r);
  for(let i=1;i<banks.length;i++){
    const [a,l,h]=banks[i-1],[b,L,H]=banks[i],n=Math.ceil(a-b);
    for(let j=i===1?0:1;j<=n;j++){
      const x=a+(b-a)*j/n,Z=l+(L-l)*j/n,d=h+(H-h)*j/n-Z;
      const row=Array.from({length:8},(_,k)=>bed(x,Z+k*d/7));
      if(previous){
        for(let k=0;k<7;k++){
          const q=[previous[k],row[k],row[k+1],previous[k+1]];
          strip.quad(...q,[0,1,0],q.map(([u,,v])=>[u*2.65,v*2.65]),r()<.32?tone:pale);
        }
        for(const k of [0,7]){
          const [u,y,v]=row[k],[A,B,C]=previous[k];
          beam('pave',V(u,y-.021,v),V(A,B-.021,C),.146,.162,'#ae8e62');
        }
      }
      previous=row;
    }
    if(i===3||i===6)for(let j=0;j<6;j++){
      const v=L+(H-L)*j/6,z=L+(H-L)*(j+1)/6;
      beam('pave',V(...bed(b,v,.11)),V(...bed(b,z,.11)),.49,.214,'#b09d7f');
      beam('pave',V(...bed(b,v,.223)),V(...bed(b,z,.223)),.51,.044,'#d2bd9b');
      if(j===0)walls.push([b,L,b,H]);
    }
  }
  const beds=[];
  for(let j=0;j<8;j++){
    const x=-802.43-1.91*j,z=179.22+.31*Math.cos(j);
    beds.push({x,z,k:2,s:1.01+.28*r(),c:[.74+.42*r(),1.08,.66]});
  }
  for(const [x,z] of [[-802.71,185.72],[-804.06,186.37],[-805.68,186.67],[-811.37,186.9],[-815.46,186.88]])
    foliage(x,z,.73,1.04);
  return beds;
}

// The white oval hangs from a curved pale standard. Leave its face blank
// because the text in the panorama cannot be read at this resolution.
export function gardenOval({ground,beam,V,buf,lin,cyl,walls},x,z){
  const y=ground(x,z),shade='#91978b';
  cyl('metal',x,y-.093,z,.047,2.301,shade,9);
  cyl('metal',x,y,z,.063,.443,'#4b928e',9);
  let p=V(x,y+2.2,z);
  for(let j=1;j<=8;j++){
    const a=j*Math.PI/9,t=V(x,y+2.2+.246*Math.sin(a),z-.273+.273*Math.cos(a));
    beam('metal',p,t,.049,.05,shade);p=t;
  }
  const q=buf('metal',x,z);
  for(const side of [-1,1])for(let j=0;j<18;j++){
    const a=i=>Math.PI*i*side/9;
    const P=(i,r)=>[x+side*.025,y+2.047+.208*r*Math.cos(a(i)),z-.32+.248*r*Math.sin(a(i))];
    for(const [i,k,c] of [[.92,1,'#387e6b'],[0,.92,'#edece2']])
      q.quad(P(j,i),P(j,k),P(j+1,k),P(j+1,i),[side,0,0],[[0,0],[1,0],[1,1],[0,1]],lin(c));
  }
  walls.push([x,z-.046,x,z+.046]);
}

export function orchardGarden(W){
  const {box,ground,walls,cyl}=W;
  const beds=gravel(W);
  gardenOval(W,-800.42,189.95);
  for(const [x,z,s,azimuth,stretch] of [[-802.7,194.13,.894,1.03,.932],[-803.64,194.57,.739,4.25,.91],[-804.48,194.24,.882,3.41,.851]])
    beds.push({x,z,k:1,s,azimuth,stretch,c:[.78,.84,.62]});
  // Paired refuse carts tucked against the pale blue car.
  for(const [i,key] of ['blue','black'].entries()){
    const x=-800.47-i*.644,z=185.61-i*.056;
    box('pave',x,ground(x,z)-.06,z,.656,.184,.666,'#cabea4');
    wheelie({...W,ground:(u,v)=>ground(u,v)+.124},x,z,key,1,-.42);
  }
  // A small side spur with two parked cycles below the palms.
  for(let j=0;j<5;j++){
    const x=-803.42-1.16*j,z=191.2+.27*j;
    box('pave',x,ground(x,z)-.067,z,1.21,.145,1.79,'#ccbea3',.23);
  }
  bicycle({...W,ground:(x,z)=>ground(x,z)+.078},-806.17,191.66,.19);
  bicycle({...W,ground:(x,z)=>ground(x,z)-.073},-803.99,191.41,.19,true);
  const x=-802.06,z=189.83,g=ground(x,z);
  cyl('metal',x,g-.043,z,.045,.916,'#807b6e',8);
  box('metal',x,g+.724,z,.088,.36,.384,'#86887d');
  box('white',x+.048,g+.79,z,.019,.194,.344,'#e0dec8');
  walls.push([x,z-.152,x,z+.152]);
  return beds;
}
