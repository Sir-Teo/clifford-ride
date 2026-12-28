// The arches along the north of 十街 stand at the garden boundary.
// Walks can bend to miss a street tree. Fit each gate to its own walk.
import {DoubleSide,MeshStandardMaterial} from './lib/three.module.min.js';
import {directionDiscs} from './luyi-gate.js';
import {tenthAxis as road,tenthShoulder} from './luyi-streets.js';

export function tenthCourt(l,ground){
  if(l?.roadIndex!==593||l.street!=='绿怡十街'||l.type!=='row')return;
  const {door:e,span,cx}=l,north=e.nz>0;
  const left=cx-span/2,right=Math.min(93.7,cx+span/2);
  let x=e.x,z=e.z+e.nz*(e.run-.05);
  if(north){
    if(!e.walk)return;
    z=road(x)-4.69;
    const v=(z-e.z)/e.nz,i=e.walk.findIndex(q=>q[1]>=v);
    if(i<1)return;
    const [s,d]=e.walk[i-1],[S,D]=e.walk[i];
    const u=s+(S-s)*(v-d)/(D-d);
    x+=u*e.dx+v*e.nx;
    z+=u*e.dz;
  }
  return {left,right,north,x,z,y:north?ground(x,z)+.056:e.y,e};
}

const white='#e9e7dc',top='#c4bfb2',base='#99968a',soot='#35362c';
const frost=['#446660','#6a8381','#546462','#50605a','#80928a'];
function screen(site,c,a,b,order,plants){
  const {box,buf,ground,lin,solid}=site;
  const {north,z}=c;
  const length=b-a;
  if(length<.19)return;
  const mid=(a+b)/2,h=ground(mid,z),side=north?1:-1;
  const skirt=(x,y,d,w,H,D,color,m='plain')=>box(m,x,h+y,z+side*d,w,H,D,color);
  skirt(mid,-.31,0,length,.912,.185,white);
  skirt(mid,.043,.01,length,.095,.202,base);
  skirt(mid,.596,0,length,.055,.208,top);
  skirt(mid,.651,0,length,.058,.255,white);
  solid(mid,z,length,.203);
  if(length<.63)return;
  const glass=buf('courtScreen',mid,z);
  const count=Math.ceil(length/1.36),step=length/count;
  for(let i=0;i<count;i++){
    const u=a+i*step+.005,v=u+step-.01,tall=order%4===1;
    const p=(x,H)=>[x,h+H,z];
    const H=tall?1.77:1.58;
    const pts=[p(u,.7),p(v,.7),p(v,H),p(u,H)];
    if(c.screen)skirt((u+v)/2,.7,-.027,v-u,H-.7,.022,c.screen);
    glass.quad(...(north?pts:pts.reverse()),[0,0,side],[[0,0],[1,0],[1,1],[0,1]],
      lin(frost[order%frost.length]));
    skirt(u,.7,0,.018,H-.68,.029,soot,'metal');
    if(i%2===0&&length>2.3){
      const X=u+.49*step;
      plants.push({x:X,z:z-side*.46,k:2,s:1.02+.27*((order+i)%3),c:[.33,.56,.25]});
    }
  }
  // White masonry piers with projecting capstones and recessed joints.
  for(const x of [a+.14,b-.14]){
    skirt(x,.08,0,.268,1.54,.263,white);
    skirt(x,1.56,0,.31,.06,.31,base);
    skirt(x,1.62,0,.389,.092,.375,white);
  }
  if(north&&length>1.25){
    skirt(mid,-.084,.32,length-.06,.303,.365,[.56,.72,.31],'hedge');
    // Joint of the short return against the side boundaries.
    const q=a<c.x?a+.082:b-.082;
    const depth=Math.min(4.12,c.z-c.e.z-.89);
    box('plain',q,h-.23,z-depth/2-.09,.16,.944,depth,white);
    solid(q,z-depth/2-.09,.16,depth);
  }
}

export function canopy(site,c,a,b,mint){
  const {box,buf,lin,ground}=site,W=b-a;
  if(W<1.75)return;
  const mid=(a+b)/2,front=c.z+.015;
  const depth=Math.min(4.76,c.z-c.e.z-.95);
  const h=ground(mid,front),y=h+(mint?2.94:2.81);
  const tint=mint?'#cce3d5':'#8b8982';
  const n=Math.ceil(W/(mint?.915:1.12));
  const glass=buf('courtScreen',mid,front);
  for(let i=0;i<=n;i++){
    const x=a+W*i/n;
    if(i===0||i===n||i===Math.floor(n/2)&&W>5){
      box('metal',x,h+.63,front,.063,y-h-.61,.063,tint);
      box('metal',x,h+.067,front-depth+.054,.058,y-h+.07,.058,tint);
    }
    box('metal',x,y,front-depth/2,.052,.076,depth+.105,tint,0,.035);
    if(i===n)continue;
    const p=(u,v)=>[x+u,y+.08+v*.035,front-v];
    glass.quad(p(0,0),p(W/n,0),p(W/n,depth),p(0,depth),[0,.99939,.03498],
      [[0,0],[1,0],[1,1],[0,1]],lin(mint?'#7ac69d':'#bed0c5'));
  }
  for(const d of [0,depth/2,depth])
    box('metal',mid,y-.072+d*.035,front-d,W+.125,.112,.073,tint);
}

export function tenthGardens(site,plans){
  const {ground}=site;
  const courts=Array.from(plans,t=>tenthCourt(t,ground)).filter(Boolean).sort((a,b)=>a.x-b.x);
  if(!courts.length)return [];
  tenthShoulder(site,courts);
  return rowGardens(site,courts,true);
}

export function rowGardens(site,courts,tenth=false){
  const {box,solid,mats}=site;
  mats.courtScreen??=new MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.15,
    side:DoubleSide,transparent:true,depthWrite:false,opacity:.67});
  const plants=[];
  for(const [i,c] of courts.entries()){
    const {left,right,x,y,z,north,e}=c;
    const k=c.scale||1,a=x-1.092*k,b=x+1.092*k;
    // Two walks turn around trees almost on the plot line. Trim the
    // neighbour's coping where a jamb projects across that shared edge.
    const row=courts.filter(q=>q.north===north);
    const j=row.indexOf(c);
    const start=Math.max(left+.032,(row[j-1]?.x??-Infinity)+1.115);
    const end=Math.min(right-.032,(row[j+1]?.x??Infinity)-1.115);
    screen(site,c,start,a,i,plants);
    screen(site,c,b,end,i,plants);
    if(tenth&&north&&((x>79||x<-93||x>20&&x<33)||i%5===1)){
      const [l,r]=a-left>right-b?[start,a]:[b,end];
      canopy(site,c,l+.15,r-.15,x>79);
    }
    for(const side of [-1,1]){
      const X=x+side*.91*k,Z=z-e.nz*(e.run-.05)*k/2;
      solid(X,Z,.37*k,(e.run-.05)*k);
      const f=z+.29*e.nz;
      box('metal',X,y+1.64*k,z+.12*e.nz,.039,.049*k,.32,soot);
      box('metal',X,y+1.575*k,f,.119,.067*k,.119,soot);
      box('white',X,y+1.393*k,f,.093,.183*k,.093,'#e6d8b7');
      box('metal',X,y+1.355*k,f,.106,.049*k,.106,soot);
    }
  }
  if(tenth&&courts.some(c=>c.north&&Math.abs(c.right-93.7)<.01))
    directionDiscs(site,93.08,-216.32,1.29);
  return plants;
}

export function tenthTrees(items){
  for(const t of items){
    if(t.k!==0)continue;
    if(t.x===91.4&&t.z===-218.6){t.x=90.94;t.z=-216.06}
    if(t.x===58.7&&t.z===-219.6)t.z=-216.12;
  }
}

// May 2017, proceeding west from the 20 sign. Locations are adjusted to
// clear the individual gate openings. Keep both tyres on the concrete.
export function tenthLane(){
  const white=[.88,.87,.83],silver=[.51,.53,.52],ink=[.025,.029,.031];
  const cars=[
    [-114,2,white,1],[-94.1,0,[.28,.025,.019],-1],
    [-73.8,2,white,-1],[-58,0,silver,1],[-50.7,0,silver,-1],
    [-36,1,[.042,.074,.096],1],[-22.7,0,ink,1],[-11.8,2,white,-1],
    [10.4,0,silver,-1],[30.6,0,white,1],[36.4,1,ink,-1],
    [65.6,0,silver,-1],[78.35,0,ink,-1]
  ];
  const items=cars.map(([x,parkModel,c,s],i)=>({x,z:road(x)+(x< -110?2.135:x>60?1.97:2.026),k:4,
    s:s*Math.PI/2-.00351+(i%3-1)*.012,parkModel,c}));
  for(const [x,s,c] of [[-84.1,.89,ink],[-8.8,1.18,ink],[-9.81,1.11,[.083,.092,.112]],
    [-32.8,1.4,silver],[74.82,1.07,[.47,.039,.061]]]){
    items.push({x,z:road(x)+1.91,k:5,s,c});
  }
  for(const [x,s] of [[39.1,.94],[47.23,1.19],[53.57,1.03],[62.25,1.23],
    [66.55,.98],[74.15,1.1],[79.03,1.17]]){
    items.push({x,z:road(x)-3.29,k:0,s,crown:1,azimuth:x,stretch:1.13,c:[.84,.97,.78]});
  }
  return items;
}
