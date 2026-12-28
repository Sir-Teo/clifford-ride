// The planted stretch of 祈福大道 between the two western 翠怡居
// garden walks. All distances here are local metres except survey items.
import {cuiyiHydrant} from './cuiyi-east.js';

const start=-342.25,end=-278.2,mid=-142.55,apron=.124;
const rows=[
  // X, yaw in hundredths of a radian, empty bays from south to north.
  [-1625,-122,[2,7,8,9,18,19,20]],
  [-1470,124,[0,1,2,3,7,18,19]],
  [-1381,-124,[3,7,8,13,19,20]]
];
const positions=rows.map(([x,yaw,free])=>{
  const out=[];
  for(let j=0;j<22;j++)if(!free.includes(j))out.push([x,-2797-29*j,4,yaw]);
  return out;
});

export function avenuePalms(data){
  const r=data.roads?.[8];
  if(!data.qifuTurn||data.avenuePalms||r?.[4]!=='祈福大道'||r[1]!==10.6||
    r[5].join()!=='-1272,414,-1283,194,-1308,-5784'||data.roads[595]?.[5]?.join()!=='-1296,-3073,988,-3065'||
    data.roads[595]?.[4]!=='绿怡十二街'||!data.items)return data;
  const cars=[[],[],[]],blocked=[],moves=new Map();
  for(const item of data.items){
    const [x,z,k,v]=item;
    if(x< -1680||x> -1340||z<10*start||z>=10*end)continue;
    if(k===4){
      // Two templates were already excluded by the lamp collision check.
      if(x===-1476&&z===-3029||x===-1372&&z===-2942)blocked.push(item);
      else if(x===-1632||x===-1568||x===-1567)cars[0].push(item);
      else if(x===-1476)cars[1].push(item);
      else if(x===-1372)cars[2].push(item);
    }
    if(k===1&&(x===-1444||x===-1406))moves.set(item,[x===-1444?-1434:-1417,z,k,v]);
    if(k===0&&x>=-1604&&x<=-1602)moves.set(item,[-1664,z,k,v]);
    if(k===0&&x===-1655)moves.set(item,[-1694,z,k,v]);
    if(k===0&&x===-1675)moves.set(item,[-1697,z,k,v]);
    if(k===2&&x>=-1615&&x<=-1613)moves.set(item,[-1693,z,k,v]);
    if(k===3&&x===-1584)moves.set(item,[-1587,z,k,v]);
    if(k===3&&x===-1497)moves.set(item,[-1495,-3007,k,v]);
    if(k===3&&x===-1353)moves.set(item,[-1355,-2992,k,v]);
  }
  if(blocked.length!==2||cars.some((row,j)=>row.length!==positions[j].length))return data;
  for(const [j,row] of cars.entries()){
    row.sort((a,b)=>b[1]-a[1]);
    row.forEach((item,i)=>moves.set(item,positions[j][i].slice()));
  }
  const qiBays=data.qiBays&&{...data.qiBays,paint:new Map(data.qiBays.paint)};
  if(qiBays)qiBays.paint.set(moves.get(cars[0][0]),{parkModel:2,silverCover:'orange'});
  return {...data,qiBays,avenuePalms:true,items:data.items.filter(t=>!blocked.includes(t)).map(t=>moves.get(t)??t)};
}

export function palmRowCut(i,x,z){
  return z>=start&&z<end&&(i===7||i===8&&x< -130);
}

export function palmRowLift(x,z){
  if(z<start||z>=end||x< -168.55||x> -134.65)return 0;
  if(x< -166.9)return .089;
  if(x< -165.65)return 0;
  const west=-153.8+(z+243.4)*1.2/332.3;
  const east=z< -307.3?-129.6+(z+307.3)*.1/30.9:-129.4+(z+276.5)*.2/30.8;
  return Math.abs(x-west)<3.8||x>east-5.3?0:apron;
}

const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
function slab({ground,buf},mat,a,b,c,d,h,tint){
  const p=([x,z])=>[x,ground(x,z)+h,z];
  buf(mat,...a).quad(p(a),p(b),p(c),p(d),up,
    [a,b,c,d].map(([x,z])=>[x*.23,z*.23]),tint);
}

function paving(W){
  const {lin}=W;
  // Two concrete aprons and the narrow walk behind the west trees.
  // Follow the slope in metre cells, tucking the ends under the asphalt.
  for(const [a,b,mat,h,n] of [[-165.65,-157.49,'lane',apron,8],[-150.52,-134.6,'lane',apron,15],
      [-168.55,-166.9,'pave',.089,1]]){
    const t=mat==='pave'?[.56,.543,.502]:[.829,.815,.78];
    for(let i=0;i<n;i++){
      const x=a+(b-a)*i/n,X=a+(b-a)*(i+1)/n;
      for(let z=start;z<end;z++){
        const Z=Math.min(z+1,end);
        slab(W,mat,[x,z],[x,Z],[X,Z],[X,z],h,t);
      }
    }
  }
  // A continuous low edge along the grass, with the footway set
  // behind it. The bench and hydrant stand on the grass side.
  const lip=lin('#bfbcb0');
  for(let a=start;a<end;a++){
    const b=Math.min(a+1,end);
    const p=(x,z,h)=>[x,W.ground(x,z)+h,z];
    const batch=W.buf('plain',-165.65,a);
    batch.quad(p(-165.56,a,.067),p(-165.56,b,.067),p(-165.56,b,.217),p(-165.56,a,.217),[1,0,0],uv,lip);
    slab(W,'plain',[-165.69,a],[-165.69,b],[-165.56,b],[-165.56,a],.217,lip);
    batch.quad(p(-165.69,a,-.05),p(-165.69,b,-.05),p(-165.69,b,.217),p(-165.69,a,.217),[-1,0,0],uv,lip);
  }
  const white=lin('#e1dfcf');
  for(const [u,yaw] of rows){
    const x=u/10,lean=1/Math.tan(yaw/100);
    for(let j=0;j<=22;j++){
      const z=-278.25-j*2.9;
      const point=(side,b)=>[x+side,z+lean*side+b];
      for(let i=-2;i<2;i++){
        const a=i*1.156,b=a+1.156;
        const edge=t=>Math.min(end-.06,Math.max(start+.06,z+lean*t));
        if(edge(a)===edge(b))continue;
        const A=(edge(a)-z)/lean,B=(edge(b)-z)/lean;
        slab(W,'paint',point(A,-.049),point(A,.049),point(B,.049),point(B,-.049),apron+.009,white);
      }
    }
  }
}

function planting(W){
  const {ground,buf,solid,lin}=W;
  // Green shoulders, a burgundy hedge along the palm trunks and a
  // pale border under it. Vary the upper cut slightly over each run.
  const levels=[[-1.52,.037],[-1.52,.256],[-1.415,.256],[-1.415,.516],
    [-1.114,.516],[-1.114,.981],[1.114,.981],[1.114,.516],[1.415,.516],
    [1.415,.256],[1.52,.256],[1.52,.037]];
  const colours=['#ae9b79','#d2caab','#719b48','#86ae4c','#a44059','#b74c68'].map(lin);
  for(let z=start;z<end;z++){
    const Z=Math.min(z+1,end);
    const point=([d,h],s)=>[mid+d,ground(mid+d,s)+h+(h>.6?.033*Math.cos(s*1.1):0),s];
    for(let j=1;j<levels.length;j++){
      const a=levels[j-1],b=levels[j],p=[point(a,z),point(a,Z),point(b,Z),point(b,z)];
      const k=Math.min(j-1,levels.length-1-j);
      buf(k<2?'plain':'hedge',mid,z).quad(...p,[Math.sign(a[1]-b[1]),Math.sign(b[0]-a[0]),0],
        p.map(([x,y,Z])=>[(x+y)*.82,Z*.77]),colours[k]);
    }
  }
  for(const z of [start,end]){
    for(const [w,h,H,k] of [[1.52,.037,.256,0],[1.415,.256,.516,2],[1.114,.516,.981,4]]){
      const pt=(s,y)=>[mid+s*w,ground(mid+s*w,z)+y,z];
      buf(k?'hedge':'plain',mid,z).quad(pt(-1,h),pt(-1,H),pt(1,H),pt(1,h),[0,0,z===start?-1:1],uv,colours[k]);
    }
  }
  solid(mid,(start+end)*.5,3.04,end-start);
}

export function palmRow(W){
  if(!W.D.avenuePalms)return;
  paving(W);
  planting(W);
  frontage(W);
  cuiyiHydrant(W,-166.09,-313.44);
  // Two pairs by the west shoulder, then the pair south of the
  // raised table opposite garden path 578.
  for(const [x,z,r] of [[-160.58,-300.48,.421],[-162.39,-302.68,.415],
    [-160.59,-333.74,.412],[-162.35,-335.58,.409],[-127.47,-332.71,.396],[-129.62,-330.24,.406]]){
    const h=x< -150?apron+.012:.162;
    const p=(a,b)=>[x+a*r,W.ground(x+a*r,z+b*r)+h,z+b*r];
    W.buf(x< -150?'laneIron':'iron',x,z).quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),up,uv,[.83,.82,.81]);
  }
}

// The garden fence runs past the end of 七街. The exterior pavement
// is continuous here. Keep the grass and hedge between lane and street.
function frontage({box,cyl,solid,ground}){
  const x=-170.62,metal='#303733',stone='#e0dcd2',n=17;
  const pitch=(-293.2-start)/n;
  for(let i=0;i<=n;i++){
    const z=start+i*pitch,h=ground(x,z),pier=i>=n-3;
    if(pier){
      box('plain',x,h-.053,z,.315,2.06,.312,stone);
      box('plain',x,h+1.88,z,.392,.094,.381,'#c6c8bc');
      box('white',x,h+1.987,z,.427,.073,.429,'#efeeea');
    }else box('metal',x,h-.09,z,.09,1.97,.09,metal);
    if(!i)continue;
    const Z=z-pitch/2,H=ground(x,Z);
    for(const dy of [.33,1.56,1.75])box('metal',x,H+dy,Z,.052,.041,pitch,metal);
    for(let j=1;j<15;j++){
      const a=z-j*pitch/15;
      box('metal',x,ground(x,a)+.126,a,.021,1.693,.023,metal);
    }
    box('plain',x,H-.087,Z,.194,.312,pitch,stone);
    if(!pier)for(const side of [-1,1]){
      const t=Z+side*pitch/4;
      box('hedge',x+.36,ground(x+.36,t),t,.675,1.25+.11*Math.sin(t),pitch/2,'#538143');
    }
    solid(x+.24,Z,.85,pitch);
  }
  // Pale stone seat on two feet underneath the tree by the table.
  const X=-166.23,Z=-286.38,y=ground(X,Z);
  for(const v of [-.69,.69])box('plain',X,y-.084,Z+v,.398,.516,.182,'#968c7f');
  box('plain',X,y+.43,Z,.469,.111,2.022,'#dad8cb');
  solid(X,Z,.46,2);
  // The turquoise plate is legible as two lines only in silhouette.
  const a=-166.14,b=-292.14,H=ground(a,b);
  cyl('metal',a,H,b,.035,2.63,'#404a48',8);
  for(const k of [-1,1]){
    box('metal',a,H+1.977,b+k*.038,.659,.506,.023,'#e1e5df');
    box('metal',a,H+2.001,b+k*.053,.611,.459,.012,'#12656c');
  }
  solid(a,b,.09,.09);
}
