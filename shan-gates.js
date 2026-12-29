// 山泉居. Both entrances face east and have the lodge on the water side.
// Use the same lateral coordinate at each gate, positive towards the pool.
// See docs/shan-gates.md for the reference views and the lateral fit.
const west=-1134.12;
export const gates=[{z:128.72,s:1},{z:207.76,s:-1}];
const ink='#24262a',bronze='#b18b43',white='#eceae2',slate='#6b706c',frame='#2c3d35';
const stone='#d0cfc7',base='#a29f92';
const near=(x,z)=>x>=-1156&&x<=-1123&&(z>=121&&z<=142||z>=195&&z<=215);

export function gateClear({x,z,k,s}){
  if(!near(x,z))return false;
  // The generic diagonal parking templates covered the lodge and the
  // approach to its raised arm. Keep the neighbouring spines unchanged.
  if(k===4)return x> -1153;
  const radius=k===2?s+.24:k<2?s*1.2+.23:.25;
  return Math.abs(z-168.15)>29-radius;
}
const end=(x,g)=>{
  const u=x-west;
  return g.z+g.s*(u<0?.015*u*u:-.00617*u);
};
export function gateLift(x,z){
  if(!near(x,z)||x> -1123.85||x< -1153)return 0;
  const g=gates[z>168?1:0],t=g.s*(z-end(x,g));
  return Math.abs(t)>=2.65&&t>=-6.52&&t<=6.04?.144:0;
}

function aprons({surface,ground},g){
  // At the turn the inner and outer verges follow the same easing arc.
  for(const side of [-1,1]){
    const p=(i,j)=>{
      const x=-1153+29.15*i/47,z=end(x,g)+g.s*side*(2.65+j*(side<0?3.87:3.39)/6);
      return [x,ground(x,z)+.144,z];
    };
    for(let i=0;i<47;i++)for(let j=0;j<6;j++){
      const q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];
      if(side*g.s>0)q.reverse();
      surface('lane',q,j===5?'#91887a':'#ada79c');
    }
  }
}

function structure({ground,box,wall},g){
  const {s,z}=g,Y=ground(west,z+4.1*s)+.15;
  const block=(u,t,y,w,h,d,col,m='metal',rx=0,rz=0)=>
    box(m,west+u,Y+y,z+s*t,w,h,d,col,0,s*rx,rz);
  const boundary=(u,t,v,b)=>wall([west+u,z+s*t],[west+v,z+s*b]);
  const foot=(u,t)=>ground(west+u,z+s*t)-Y+.144;
  const solid=(u,t,w,d)=>{
    for(const i of [-1,1]){
      boundary(u-w/2,t+i*d/2,u+w/2,t+i*d/2);
      boundary(u+i*w/2,t-d/2,u+i*w/2,t+d/2);
    }
  };
  return {block,boundary,solid,foot};
}
function lodge({block,solid},s){
  const t=5.66;
  block(0,t,-.66,3.19,.864,3.3,base,'plain');
  block(0,t,.2,2.73,.563,2.58,'#727c72','plain');
  block(0,t,.74,2.68,1.914,2.53,'#355857');
  block(0,t,.701,2.79,.124,2.673,slate);
  for(const side of [-1,1]){
    for(const u of [-1.35,-.56,.56,1.35])block(u,t+side*1.28,.726,.072,1.976,.068,frame);
    for(const v of [-.49,.49])block(side*1.352,t+v,.707,.067,1.97,.069,frame);
    for(const h of [1.66,2.27,2.58]){
      block(0,t+side*1.28,h,2.74,.05,.065,frame);
      block(1.35*side,t,h,.065,.05,2.61,frame);
    }
    block(0,t+side*1.293,.83,.087,1.72,.038,frame);
  }
  solid(0,t,3.19,3.3);
  // Brushed cap and two green arched panels divided by a square ridge.
  block(0,t,2.622,3.015,.452,2.942,slate);
  block(0,t,3.047,4.55,.106,4.332,'#817967');
  block(0,t,3.144,4.58,.083,4.361,'#c3bda8');
  block(0,t,3.18,.46,.86,2.67,slate);
  for(const side of [-1,1]){
    const point=i=>[side*(.203+1.47*i/7),3.36+.613*(1-(1-i/7)**2)];
    for(let i=0;i<7;i++){
      const [a,y]=point(i),[b,h]=point(i+1);
      const w=Math.hypot(b-a,h-y),angle=Math.atan((h-y)/(b-a));
      block((a+b)/2,t,(y+h)/2-.027,w+.014,.055,2.616,'#65a58c','metal',0,angle);
      for(const l of [-1.31,0,1.31])
        block((a+b)/2,t+l,(y+h)/2-.04,w+.021,.082,.057,frame,'metal',0,angle);
    }
  }
  // Fabric shade above the open leaf, with a short scalloped valance.
  for(const side of [-1,1])
    block(-1.929,t+side*.676,2.378,1.41,.079,1.433,s>0?'#877154':'#74534a','metal',side*.23);
  for(let j=0;j<9;j++)
    block(-2.625,t-1.253+j*.313,2.182+.03*(j%2),.06,.117,.314,'#5c4234');
}

function leaf({block,boundary,foot},side){
  const t=side*3.69;
  // The open leaves lie parallel to travel. Each has three gold diamonds
  // enclosing a wave picked out in short, sloping pieces of brass.
  const u=1.41,y=foot(u,t);
  block(u,t,y-.41,.55,3.23,.55,stone,'plain');
  for(const [h,w] of [[0,.637],[2.44,.641],[2.785,.72]])
    block(u,t,y+h,w,.145,w,h?white:base,'plain');
  for(const h of [.17,.314,.91,1.512,2.099,2.244])
    block(-.575,t,y+h,3.596,.05,.081,ink);
  for(let j=0;j<=24;j++){
    const x=1.193-j*.148;
    for(const h of [.17,1.524])block(x,t,y+h,.034,h<1?.74:.755,.048,ink);
    if(j%8===0)block(x,t,y+.153,.061,2.134,.068,ink);
  }
  for(let j=0;j<3;j++){
    const x=.6-j*1.184;
    block(x,t,y+1.165,1.189,.039,.033,ink);
    for(const i of [-1,1])for(const k of [-1,1]){
      block(x+i*.258,t,y+1.18+k*.144,.584,.041,.047,ink,'metal',0,-i*k*.512);
      block(x+i*.165,t,y+1.181+k*.148,.454,.038,.104,bronze,'metal',0,-i*k*.748);
    }
    for(let i=0;i<4;i++){
      const angle=(i===0||i===3)?.608:-.608;
      block(x+(i-1.5)*.091,t,y+1.191+(i<2?.034:-.034),.115,.034,.118,bronze,'metal',0,angle);
    }
  }
  boundary(-2.37,t,1.659,t);
  if(side>0)return;
  // Narrow pedestrian return on the side away from the pool.
  const T=-6.18;
  block(u,T,y-.5,.47,3.097,.47,stone,'plain');
  block(u,T,y+2.539,.63,.182,.63,white,'plain');
  block(u,T,y+2.265,.547,.103,.547,white,'plain');
  boundary(u,T-.21,u,T+.21);
  for(const a of [1.02,2.19])block(a,-3.334,y-.245,.064,1.246,.068,'#bb862c');
  block(1.604,-3.334,y+.918,1.26,.08,.089,white);
  for(const a of [1.19,1.76])block(a,-3.334,y+.912,.225,.093,.096,'#ab4237');
  boundary(1.02,-3.334,2.19,-3.334);
}
function boom({block,solid,foot}){
  const u=2.921,t=3.536,y=foot(u,t);
  block(u,t,y-.234,.44,1.29,.41,'#ca8d39');
  block(u,t,y+1.037,.448,.157,.425,'#8e4931');
  block(u,t-.23,y+.873,.182,.216,.077,ink);
  for(let i=0;i<12;i++)block(u,t-.253,y+.961+i*.316,.087,.317,.086,i%3===2?'#ad4134':white);
  solid(u,t,.443,.424);
}
// Inside the curve the parking line shares the radius of the hedge.
// Travel angles follow the tangent. The yellow hatch is on the outside.
export function gateCars(){
  const white=[.88,.86,.78],black=[.026,.028,.032],silver=[.471,.473,.464];
  const cars=[];
  function along(g,r,a,c,model){
    const x=west-r*Math.sin(a),z=168.15-g.s*r*Math.cos(a);
    const s=Math.atan2(-Math.cos(a),g.s*Math.sin(a));
    cars.push({x,z,s,k:4,parkModel:model,c});
  }
  const [north,south]=gates;
  // The three parked cars face inward past the no-entry signs.
  along(north,35.08,.205,white,0);
  along(north,35.08,.399,white,2);
  along(north,43.64,.348,[.973,.61,.015],4);
  along(south,35.26,.218,[.289,.122,.059],2);
  along(south,35.26,.403,black,0);
  for(const [x,t,c] of [[-1127.13,4.157,black],[-1127.74,-4.147,silver]])
    cars.push({x,z:south.z-t,k:4,s:Math.PI/2,parkModel:0,c});
  return cars;
}

export function makeGates(env,items){
  items.push(...gateCars());
  for(const g of gates){
    aprons(env,g);
    const kit=structure(env,g);
    lodge(kit,g.s);
    leaf(kit,1);
    leaf(kit,-1);
    boom(kit);
    for(let j=0;j<3;j++)items.push({x:west-3.16-j*.859,z:g.z-g.s*(4.556-j*.068),
      k:5,s:(g.s===1?Math.PI:0)+.167-j*.103,c:j===1?[.309,.034,.023]:[.058,.073,.067]});
  }
}
