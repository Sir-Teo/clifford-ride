import {at} from './road-surface.js';
// 青怡路, north side of 绿怡南路. The survey joins both directions in
// one line. Guide the rider through the west opening of the median.
// See docs/qingyi-entry.md for Baidu and aerial registration.
const centre=-313.5;
export const entryRoof=[[-315.02,67.65],[-311.98,67.65],[-311.98,71.55],[-315.02,71.55]];
const drive=[[-313.3,89.5],[-313.8,86.1],[-314.9,82.7],[-316.2,79.3],
  [-316.8,76.4],[-317,73.5],[-317,65],[-316.55,61.8],[-315.25,59.1],
  [-313.95,56.4],[-313.5,53.8],[-313.5,39.1]];
export const entryLine=()=>drive.map(p=>p.slice());
export const onEntry=r=>r?.i===479&&r.c===7&&r.w===5.5&&r.n==='青怡路'&&r.p[5]?.[0]===-317;

// Mirror the two traffic lanes about the island. Derive the headings
// from each lane so the incoming vehicles turn around the opposite side.
export function entryLane(r,d,dir,side=dir,walk=false){
  const point=u=>{
    const [,z]=at(r,u);
    const t=Math.max(0,Math.min(1,(89.5-z)/14.5,(z-54)/11));
    const s=t*t*(3-2*t);
    const middle=centre+.2*(1-s)*(z-39.1)/50.4;
    const taper=Math.max(0,Math.min(1,(z-39.1)/16,(89.5-z)/16));
    const width=walk?2.15+3.29*taper*taper*(3-2*taper):1.65+1.85*s;
    return [middle+side*width,z];
  };
  const [x,z]=point(d),[a,b]=point(Math.max(0,d-1.5)),[c,e]=point(Math.min(r.len,d+1.5));
  const sign=dir/Math.hypot(c-a,e-b);
  return [x,z,(c-a)*sign,(e-b)*sign];
}

const street=x=>88.7-(x+185.6)*1.5/291.3;
const left=-370.7,right=-327.3,outer=10.72;
export function entryBay(x,z){
  if(x<left||x>right)return false;
  const v=street(x)-z;
  return v>4.996&&v<=outer;
}
// Occupied stalls on the north side. The five diagonal templates that
// formerly occupied the booth are replaced by a run of painted spaces.
const stalls=[0,1,2,6,7,9,11,12];
const moves=new Map([
  [-3687,857],[-3625,856],[-3501,856]
]);
const boothBays=new Map([[769,-3103],[714,-3103],[659,-3103],[577,-3104],[523,-3104]]);
export function entryPlan(D){
  const r=D.roads?.[479];
  if(D.qiEntry||!D.qiBays||r?.[0]!==7||r[1]!==5.5||r[3]||r[4]!=='青怡路'||
    r[5]?.join()!=='-3133,895,-3135,391'||!D.items||!D.bays)return D;
  const bays=D.bays.filter(([x,z,a])=>a!==-418||boothBays.get(z)!==x);
  if(D.bays.length-bays.length!==5)return D;
  const cars=[],items=D.items.map(t=>{
    const [X,Z,k,a]=t,x=X/10,z=Z/10;
    if(k===4&&(boothBays.get(Z)===X&&(a===-419||a===-105)||moves.get(X)===Z&&a===472)){
      const u=left+(stalls[cars.length]+.5)*3.1;
      const car=[Math.round(10*u),Math.round(10*(street(u)-7.86)),4,315];
      cars.push(car);
      return car;
    }
    if(k!==0&&k!==2)return t;
    if(k===0&&X===-3196&&Z===819)return [-3267,780,k,a];
    if(x>=left-1&&x<=right+1&&z>78&&z<84.5)
      return [X,Math.round(10*(street(x)-(k===0?11.95:12.86))),k,a];
    if(z>78&&z<84.9&&x> -322&&x< -304){
      // Spread the shrubs over the two flared corners of the apron.
      return x<centre?[-3245+Math.round((839-Z)*.56),774+Math.round((X+3209)*.4),k,a]:
        [-3053+Math.round((X+3083)*.65),785,k,a];
    }
    if(z<43||z>78||x< -322||x> -304)return t;
    const side=x<centre?-1:1;
    return [side<0?-3216:-3054,Z,k,a];
  });
  return cars.length===8?{...D,bays,items,qiEntry:{cars}}:D;
}

// Outside edges of the concrete apron at successive stations. Hold a
// full 13 m across the two rows of triangles, narrowing into the circle.
const edges=[[39.1,2.75],[41,3.7],[44,5.26],[47,6.5],[54,6.5],[60,6.96],
  [65,6.96],[71,6.96],[77,6.96],[80,7.23],[82.6,7.89],[84.58,8.15]];
function breadth(z){
  const j=edges.findIndex(v=>v[0]>=z);
  if(j<=0)return edges[0][1];
  const [s,h]=edges[j-1],[e,k]=edges[j];
  return h+(z-s)/(e-s)*(k-h);
}
export const entryApron=(x,z)=>z>=39.1&&z<=84.58&&Math.abs(x-centre)<=9&&Math.abs(x-centre)<=breadth(z);
export const entryCut=(i,x,z)=>i===479||i===6&&z<89&&(x>=-321.8&&x<=-305.2||x>=left&&x<=right);

export function entryTable(r,crossings){
  if(!onEntry(r))return;
  const x=centre,z=52.1,d=r.len-13,half=5.78;
  if(crossings.some(([a,b,R])=>Math.hypot(x-a,z-b)<R+half+2))return;
  return {x,z,d,half,tx:0,tz:-1,r,count:18,point:(u,v)=>[x+v,z-u],table:true,apronWidth:13};
}

const up=[0,1,0];
export function entryPaving({buf,ground,lin}){
  const road=buf('lane',centre,67),lip=buf('kerb',centre,67);
  const pale=lin('#bfc1be'),cap=lin('#958f82');
  const point=(x,z,h=.13)=>[x,ground(x,z)+h,z];
  const quad=(b,p,n,c)=>b.quad(...p,n,p.map(([x,,z])=>[x*.26,z*.26]),c);
  let prev;
  for(const z of [39.1,41,44,47,49,50.6,53.6,56,58,60,62,64,66,68,70,72,74,76,78,80,82.6,84.58]){
    const w=breadth(z),row=Array.from({length:6},(_,i)=>point(centre+w*(i/2.5-1),z));
    if(prev){
      for(let i=0;i<5;i++)quad(road,[row[i],row[i+1],prev[i+1],prev[i]],up,pale);
      for(const side of [-1,1]){
        const i=side<0?0:5,[a,,b]=prev[i],[c,,d]=row[i];
        const A=point(a,b,.224),B=point(c,d,.224);
        const p=[point(a,b,-.02),point(c,d,-.02),B,A];
        quad(lip,side>0?p:p.reverse(),[-side,0,0],cap);
        const q=[A,B,point(c+side*.14,d,.224),point(a+side*.14,b,.224)];
        quad(lip,side>0?q:q.reverse(),up,cap);
      }
    }
    prev=row;
  }
}

// Adjacent half stalls share each kerb profile. Keep distinct vertices
// at the hard corners to preserve the normals of the cap and both faces.
export function parkingKerb(mesh,at,x0,x1,steps,side,colour,edge=outer){
  let prev;
  for(let i=0;i<=steps;i++){
    const x=x0+(x1-x0)*i/steps;
    const vertex=([u,y,z],n)=>mesh.v(u,y,z,...n,u*.31,z*.31,...colour);
    const inner=at(x,edge,.256),back=at(x,edge+.16,.256);
    const a=[0,0,-side],b=[0,0,side];
    const row=[vertex(at(x,edge,.145),a),vertex(inner,a),vertex(inner,up),
      vertex(back,up),vertex(back,b),vertex(at(x,edge+.16,-.04),b)];
    if(prev)for(let j=0;j<6;j+=2){
      const k=side>0?j+1:j,l=side>0?j:j+1;
      mesh.tri(prev[k],row[k],row[l],prev[k],row[l],prev[l]);
    }
    prev=row;
  }
}

// One continuous shoulder replaces separate generic parking slabs.
export function entryParking({buf,ground,lin},start=left,count=14,side=-1,width=3.1){
  const P=(x,v,h)=>[x,ground(x,street(x)+side*v)+h,street(x)+side*v];
  const edge=lin('#9c9689'),fill=lin('#c3c6c5'),white=lin('#fffcee');
  const band=(m,a,b,v,V,h,H,n,c)=>{
    const p=[P(a,v,h),P(b,v,h),P(b,V,H),P(a,V,H)];
    if(side>0)p.reverse();
    buf(m,a,side>0?97:82).quad(...p,n,p.map(([u,,z])=>[u*.31,z*.31]),c);
  };
  for(let i=0;i<count*2;i++){
    const a=start+i*width/2,b=a+width/2;
    band('lane',a,b,4.96,outer,.146,.146,up,fill);
  }
  parkingKerb(buf('kerb',start,side>0?97:82),P,start,start+width*count,count*2,side,edge);
  for(let i=0;i<=count;i++){
    const x=start+i*width;
    band('paint',x-.047,x+.047,5.57,outer-.03,.157,.157,up,white);
  }
}
