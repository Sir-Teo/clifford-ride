import {southAvenueVerge} from './south-avenue.js';
// Outer arc of the main 祈福大道 roundabout. Measure angles west of
// north. The parked row stops short of the approaches from 7 and 6.
const x0=-138.6,z0=87,rad=Math.PI/180;
const first=26*rad,last=83.2*rad,count=22,step=(last-first)/count;
const near=56.05,far=68.3,apron=.137,gate=first+13.5*step;
const tan0=Math.tan(first),tan1=Math.tan(last);
const point=(a,r)=>[x0-r*Math.sin(a),z0-r*Math.cos(a)];

export function circleCut(i,x,z){
  if(i!==119||x> -159||x< -199||z<31||z>82)return false;
  const u=x0-x,v=z0-z,r=u*u+v*v;
  if(r<55*55||r>60*60)return false;
  const a=Math.atan2(u,v);
  return a>=first-.015&&a<=last+.015;
}
export function circleLift(x,z){
  if(x> -163||x< -207||z<25||z>81)return 0;
  const u=x0-x,v=z0-z,r=u*u+v*v;
  return u>=v*tan0&&u<=v*tan1&&r>=near*near&&r<=far*far?apron:0;
}

// Retain the existing line of crowns, with the trunks and bushes
// behind the vehicles. Leave the pair of pale gateposts exposed.
export function circleVerge(items){
  southAvenueVerge(items);
  const trunks=[];
  for(const t of items){
    if(t.k>2||!circleLift(t.x,t.z))continue;
    const a=Math.atan2(x0-t.x,z0-t.z);
    if(t.k<2)trunks.push({a,t});
    else [t.x,t.z]=point(a,69.34);
  }
  // Several old tree positions project to the same angle. Keep their
  // sequence but space them out along the two runs of hedge.
  trunks.sort((a,b)=>a.a-b.a);
  for(const [i,{t}] of trunks.entries()){
    const a=first+(i+.5)*(last-first-.058)/trunks.length;
    [t.x,t.z]=point(a<gate-.029?a:a+.058,67.39+.095*Math.sin(i*3));
  }
}

function backdrop({ground,box,walls},compact){
  const edges=[first,gate-.022,gate+.022,last];
  const stone='#ede8da',iron='#2b3031';
  for(const a of [edges[1],edges[2]]){
    const [x,z]=point(a,far),y=ground(x,z);
    box('plain',x,y-.14,z,.345,2.41,.345,stone,a);
    box('plain',x,y+2.27,z,.449,.115,.449,stone,a);
  }
  const [X,Z]=point(gate,far),g=ground(X,Z);
  for(const h of [.24,1.69,1.97])box('metal',X,g+h,Z,3.04,.051,.048,iron,gate);
  const bars=compact?11:17;
  for(let j=0;j<bars;j++){
    const [x,z]=point(gate+(j/(bars-1)-.5)*.038,far);
    box('metal',x,g+.18,z,.034,1.846,.042,iron,gate);
  }
  walls.push([...point(edges[1],far),...point(edges[2],far)]);
  for(const i of [0,2]){
    const l=edges[i],r=edges[i+1],n=Math.ceil((r-l)*far/(compact?2.86:1.77));
    for(let j=0;j<n;j++){
      const a=l+j*(r-l)/n,b=l+(j+1)*(r-l)/n,[x,z]=point((a+b)/2,far+.36);
      box('hedge',x,ground(x,z)-.173,z,(b-a)*(far+.36)+.022,
        1.85+.067*Math.sin(j*2.08),.81,j%3?[.5,.76,.45]:[.48,.7,.4],(a+b)/2);
      walls.push([...point(a,far-.04),...point(b,far-.04)]);
    }
  }
}

const colours=[[.78,.8,.8],[.032,.042,.061],[.17,.2,.24],[.44,.038,.031],[.91,.91,.89],[.39,.39,.37]];
// Empty spaces on both sides of the iron gate and between the
// clusters. The May 2017 sweep has both nose-in and reversed cars.
const row=[0,1,3,1,-1,4,1,2,5,2,1,5,4,-1,0,3,-1,4,1,-1,4,3];
export function circleBays(W,compact=false){
  const mesh=W.buf('lane',-185,49),cars=[],n=compact?5:8;
  const p=(j,k)=>{
    const [x,z]=point(first+j*step,near+(far-near)*k/n);
    return [x,W.ground(x,z)+apron,z];
  };
  for(let j=0;j<count;j++){
    for(let k=0;k<n;k++){
      const q=[p(j,k),p(j,k+1),p(j+1,k+1),p(j+1,k)];
      mesh.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.21,z*.21]),[.815,.801,.756]);
    }
    if(row[j]<0)continue;
    const a=first+(j+.5)*step,[x,z]=point(a,63.33+.29*Math.sin(j*2.17));
    cars.push({x,z,k:4,s:a+.039*Math.sin(j*3.71)+(j%4?Math.PI:0),
      parkModel:[0,1,5,2,4,1,0][j%7],c:colours[row[j]]});
  }
  backdrop(W,compact);
  return cars;
}
