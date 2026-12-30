// West garden opening on the north side of 绿怡南路, in 青怡居.
// The canopy obscures the far end. See docs/qingyi-west.md.
import {meadowsSign} from './sixteen-sign.js';
import {yueFringe} from './yue-banks.js';

export const westZebra=247.95;
export const westPole=[-450.85,76.06];
const gate=77.6,left=-463.9,right=-456.4;
const north=42.7,south=85.16,bay=-469.08;

// Shift existing vegetation onto the two narrow banks beside the drive.
// Keep the line of tall trees along 福怡路 intact.
const moves=new Map([
  [-4606,[-4658,795]],[-4629,[-4663,617]],[-4592,[-4548,712]],
  [-4641,[-4652,464]],[-4586,[-4544,578]]
]);
export function westPlan(D){
  if(!D.qiVerge||D.qiWest||D.roads[6]?.[5]?.join()!=='-7128,912,-4929,889,-4769,902,-1856,887'||
    D.roads[224]?.[5]?.slice(0,4).join()!=='-4749,8396,-4792,-7612')return D;
  const items=D.items.map(t=>{
    const [x,z,k,a]=t;
    // A short crown hid the yellow car from its chase camera.
    // Keep the trunk in the same planting strip, clear of the gate pier.
    if(k===0&&x===-4697&&z===757&&a===78)return [x,763,k,115];
    if(x< -4690||x> -4560||z<420||z>833)return t;
    if(k===0&&x===-4674&&z===826)return [x,802,k,a];
    if((k===0||k===1)&&moves.has(x))return [...moves.get(x),k,a];
    if(k!==2)return t;
    if(z===815&&x> -4640)return [x+79,790,k,a];
    if(x===-4686&&z>=640&&z<766)return [x+28,z-144,k,a];
    if(z>580&&z<620&&x> -4640)return [Math.round(-4542+(x+4590)/2),z+26,k,a];
    return t;
  });
  const paint=new Map(D.qiBays.paint),cars=[];
  for(const [z,c,parkModel] of [[748,[.86,.61,.02],1],[717,[.45,.46,.47],0],
    [686,[.022,.027,.031],0],[655,[.019,.024,.046],1]]){
    const t=[-4663,z,4,157];
    paint.set(t,{c,parkModel});
    items.push(t);
    cars.push(t);
  }
  return {...D,items,qiWest:{cars},qiBays:{...D.qiBays,paint}};
}

// The western fingers face the internal drive. Only the opening
// between the two piers continues to road 6 beyond the gate.
export function qiWestDrive(x,z){
  return x>=bay&&x<=right&&z>=north&&z<=south&&qiWestLift(x,z)>0;
}

export function qiWestLift(x,z){
  if(z<north||z>south||x<bay||x> -454.74)return 0;
  if(x<left&&!(z>=63.95&&z<=76.35)||x>right&&z>47.3)return 0;
  if(z>82.98&&x< -462.79)return 0;
  return .089+.057*Math.min(1,(z-north)/10);
}

export function westPaving({buf,ground,lin}){
  const B=buf('pave',left,gate),up=[0,1,0],stone=lin('#b3a598'),grit=lin('#a6a297');
  const row=(x,z)=>[x,ground(x,z)+qiWestLift(x,z),z];
  // Keep world-space courses continuous into the shorter parking fingers.
  function slab(x,X,z,Z,c){
    const n=Math.ceil((X-x)/1.5),m=Math.ceil((Z-z)/1.52);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=x+(X-x)*i/n,b=x+(X-x)*(i+1)/n,t=z+(Z-z)*j/m,u=z+(Z-z)*(j+1)/m;
      const p=[row(a,u),row(b,u),row(b,t),row(a,t)];
      B.quad(...p,up,p.map(([x,,z])=>[x*.43,z*.43]),c);
    }
  }
  slab(left,right,north,82.98,stone);
  slab(-462.79,right,82.98,south,stone);
  slab(right,-454.74,north,47.3,stone);
  slab(bay,left,63.95,76.35,grit);
  // Flush edging along the east hedge. Stop short of both openings.
  const edge=lin('#bcb6a8');
  for(let z=47.3;z<gate-.26;z+=3.8){
    const end=Math.min(z+3.8,gate-.26);
    const p=[[right,end],[right+.14,end],[right+.14,z],[right,z]]
      .map(([x,t])=>[x,ground(x,t)+qiWestLift(right,t),t]);
    B.quad(...p,up,p.map(([x,,z])=>[x*.43,z*.43]),edge);
    B.quad(p[1],[right+.14,p[1][1]-.22,end],[right+.14,p[2][1]-.22,z],p[2],
      [1,0,0],[[0,1],[0,0],[1.63,0],[1.63,1]],edge);
  }
}

const iron='#303032';
function rail({box,solid,ground},a,b){
  const x=(a+b)/2,y=ground(x,gate),w=b-a,n=Math.ceil(w/.156);
  box('plain',x,y-.19,gate,w,.72,.256,'#c7beaa');
  box('white',x,y+.53,gate,w,.067,.301,'#eeeade');
  for(const h of [.72,1.99,2.23])box('metal',x,y+h,gate,w,.042,.052,iron);
  // The first and last bars on each panel were buried in the tiled piers.
  for(let i=0;i<n;i++){
    const u=(i+.5)*w/n;
    if(Math.min(u,w-u)>.23)box('metal',a+u,y+.6,gate,.024,1.78,.031,iron);
  }
  solid(x,gate,w,.295);
}

export function westGate(W){
  if(!W.D?.qiWest)return;
  const {ground,box,solid,sign}=W;
  rail(W,-469.3,left);
  rail(W,right,-451.78);
  for(const x of [-469.3,left,right,-451.78]){
    const y=ground(x,gate);
    for(const [h,w,H,c] of [[-.105,.53,.44,'#c1b9a8'],[.335,.432,2.132,'#f4f2eb'],
      [2.467,.512,.078,'#d4d0c9'],[2.545,.628,.094,'#fffdf7'],[2.639,.53,.053,'#c1b9a8']])
      box('plain',x,y+h,gate,w,H,w,c);
    solid(x,gate,.532,.532);
  }
  // The cap hides the lower panel head-on. From the east the P is
  // well to the right of that same cap, behind a tree trunk.
  const x=right+.57,z=gate-1.54,y=ground(x,z);
  box('metal',x,y-.07,z,.071,3.04,.071,'#555e5b');
  solid(x,z,.071,.071);
  box('metal',x,y+2.42,z+.06,.64,.87,.048,'#243d68');
  sign?.('P',x,y+2.967,z+.086,0,.618,.62,{bg:'#243d68',fg:'#f6f3df',fill:1,streetPlate:true});
  for(let i=0;i<9;i++)
    yueFringe(W,-468.7+i*.555,81.95+.27*Math.sin(i*.44),i,.697,.78);
  for(let i=0;i<6;i++){
    yueFringe(W,-464.58,78.41+.62*i,12+i,.68,1.26,i===2);
    yueFringe(W,-455.65+i*.72,78.33,33+i,.72,1.13,i===3);
  }
  meadowsSign(W,westPole,-.21,'青怡南路');
}
