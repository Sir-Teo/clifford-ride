// The stainless posts sit back from the parking. The light folding
// barrier is on the outside of the entrance, beneath the palms.
import {hydrant} from './lakeview-verges.js';
import {frondBed} from './haiqing-fronds.js';

const steel='#abaea9',night='#38373b',gold='#e4bd3d';
const apron=[[-627.86,145.17,149.51],[-625.9,143.89,148.48],[-622,141.28,145.73],
  [-619,141.32,145.82],[-615.7,141.43,145.94]];
export function palmLift(x,z){
  if(x< -627.86||x> -517||z<141.28||z>149.51)return 0;
  for(let i=1;i<apron.length;i++){
    const [X,L,R]=apron[i];
    if(x>X)continue;
    const [a,l,r]=apron[i-1],t=(x-a)/(X-a);
    return z>=l+(L-l)*t&&z<=r+(R-r)*t?.118:0;
  }
  const v=z-143.4-(x+622)*.8/110.2;
  return v>=-2.026&&v<=(x>-613.61&&x< -605.91?4.19:2.49)?.106:0;
}

function paving({buf,lin,ground,box}){
  const batch=buf('pave',-623,144);
  for(let i=1;i<apron.length;i++){
    const [a,l,r]=apron[i-1],[b,L,R]=apron[i];
    const point=(t,d)=>{
      const x=a+(b-a)*t,z=(1-t)*(l+d*(r-l))+t*(L+d*(R-L));
      return [x,ground(x,z)+.118,z];
    };
    for(let j=0;j<3;j++)for(let k=0;k<4;k++){
      const p=[point(j/3,k/4),point(j/3,(k+1)/4),point((j+1)/3,(k+1)/4),point((j+1)/3,k/4)];
      batch.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.58,z*.58]),lin(k===0?'#cfc1ac':'#c1b7a8'));
    }
  }
  for(let i=0;i<22;i++){
    const x=-621.09,z=141.806+i*.149,g=ground(x,z)+.135;
    box('metal',x,g-.078,z,.193,.078,.15,'#68635d');
    for(const d of [-.052,0,.052])box('metal',x,g,z+d,.165,.008,.026,'#3b3c36');
  }
}

function barrier({box,ground,walls,buf,lin}){
  const x=-626.74,z=143.59,y=ground(x,z),a=1.01;
  const pt=(u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];
  const part=(u,v,h,w,d,H,c)=>{
    const [X,Z]=pt(u,v);box('metal',X,y+h,Z,w,H,d,c,a);
  };
  for(const d of [-1,1]){
    part(.785*d,0,-.043,.081,.651,.107,gold);
    part(.785*d,0,.036,.043,.046,1.172,gold);
    for(let i=0;i<6;i++)part(.734*d,0,.115+i*.111,.082,.069,.112,i%2?night:gold);
    part(.785*d,0,1.165,.061,.063,.072,night);
  }
  for(let i=-3;i<=3;i++)part(i*.196,0,.747,.028,.027,.43,gold);
  for(const h of [.131,.757,1.172])part(0,0,h,1.571,.061,.048,gold);
  part(0,0,.183,1.37,.031,.552,'#ddd9c7');
  part(0,-.017,.184,1.361,.008,.346,'#6199b1');
  // The dark rows below the white header are unreadable.
  for(const h of [.287,.368,.604])for(const i of [-1,0,1])
    part(.359*i,-.026,h,.273,.01,.018,'#405363');
  // Black diagonal tape runs across both rails facing the parallel bays.
  const panel=buf('metal',x,z),normal=[-Math.sin(a),0,-Math.cos(a)];
  const corner=(u,h)=>{
    const [X,Z]=pt(u,-.036);
    return [X,y+h,Z];
  };
  for(const h of [.108,.727]){
    part(0,0,h,1.396,.065,.113,gold);
    for(let i=-3;i<=3;i++){
      const u=i*.194;
      panel.quad(corner(u-.099,h),corner(u-.003,h+.113),corner(u+.091,h+.113),corner(u-.005,h),
        normal,[[0,0],[0,1],[1,1],[1,0]],lin(night));
    }
  }
  const [X,Z]=pt(-.945,.031),g=ground(X,Z);
  for(let i=0;i<7;i++)box('metal',X,g-.066+i*.1,Z,.085,.102,.085,i%2?gold:night,a);
  walls.push([X,Z,...pt(.818,0)]);
}

// The two plate crops agree on the white hanging oval and dark top
// row. Keep the inscription indistinct without inventing a street name.
function oval({box,cyl,buf,lin,ground,walls}){
  const x=-621.87,z=140.51,y=ground(x,z);
  cyl('metal',x,y-.109,z-.55,.038,2.543,steel,10);
  box('metal',x,y+2.368,z-.08,.042,.044,1.128,steel);
  for(const q of [-.172,.172])box('metal',x,y+2.179,z+q,.021,.195,.022,steel);
  walls.push([x-.05,z-.55,x+.05,z-.55]);
  const panel=buf('plain',x,z);
  for(const s of [-1,1]){
    for(const [r,offset,ink] of [[1,.01,'#437671'],[.925,.014,'#eeeae1']]){
      const pt=t=>[x+s*offset,y+1.94+Math.sin(t)*r*.279,z-s*Math.cos(t)*r*.483];
      for(let j=0;j<12;j++){
        const a=(j+.031)*Math.PI/12.062,b=a+Math.PI/12.062;
        panel.quad(pt(a),pt(b),pt(-b),pt(-a),[s,0,0],[[0,0],[0,1],[1,1],[1,0]],lin(ink));
      }
    }
    box('plain',x+s*.017,y+1.858,z,.005,.02,.442,'#849698');
    for(let i=-3;i<=3;i+=2)
      box('plain',x+s*.017,y+1.941,z+i*.081,.005,i===1?.024:.077,.113,'#527575');
  }
}

function canopy({cyl,box,ground},x,z){
  const g=ground(x,z)+.11;
  cyl('metal',x,g+.866,z,.019,.945,steel,8);
  box('metal',x,g+.891,z,.035,.034,.54,steel);
  cyl('plain',x,g+1.787,z,.526,.142,'#683873',10,.212);
  cyl('plain',x,g+1.715,z,.536,.075,'#563262',10,.524);
  cyl('plain',x,g+1.926,z,.212,.046,'#744b77',10,.019);
}

export function palmMouth(env){
  if(!env.D.palmWalk)return [];
  const {ground,cyl,buf,walls,rng}=env;
  paving(env);barrier(env);oval(env);
  // A short contact segment like the entrance bollards, outside the pavement.
  hydrant({...env,solid:(x,z,w)=>walls.push([x-w/2,z,x+w/2,z])},-628.4,143.36,.012);
  for(const [x,z] of [[-620.63,141.79],[-620.59,145.025]]){
    const g=ground(x,z)+.12;
    cyl('metal',x,g-.142,z,.045,1.117,steel,12);
    cyl('metal',x,g,z,.084,.044,'#78756e',10,.055);
    cyl('metal',x,g+.971,z,.046,.03,'#d9d9d2',12,.023);
    walls.push([x-.045,z,x+.045,z]);
  }
  const random=rng(46658),plant=frondBed(buf('dquFoliage',-625,141),ground,random);
  for(const [x,z] of [[-623.7,141.31],[-625.17,141.97],[-619.25,147.49],
    [-616.95,148.63],[-615.63,148.9],[-612.47,149.14],[-611.5,149.33]])
    plant(x,z,.557+.4*random(),.74);
  canopy(env,-611.15,147.117);
  canopy(env,-608.85,147.167);
  return [[-612.28,.171,[.149,.163,.183]],[-611.15,.17,[.291,.061,.098]],
    [-609.98,.2,[.091,.084,.109]],[-608.85,.18,[.24,.174,.227]],
    [-607.68,.13,[.376,.422,.46]],[-606.7,.19,[.089,.096,.104]]]
    .map(([x,s,c])=>({k:5,x,z:146.75+(x+612)*.009,s,c}));
}
