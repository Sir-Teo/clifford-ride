// Formal garden and pale strand on the inner side of the 福华路 bend.
// See docs/ridge-court.md. All coordinates use the same survey as the wings.
import {Shape,ShapeGeometry,Vector2} from './lib/three.module.min.js';
import {clippedHedge} from './street-hedge.js';

// z, west bank, waterline and outer edge of the sand.
const shore=[
  [209.8,673.4,674.8,675.3],[210.3,671.6,676.4,682.3],
  [211.6,668.4,676.7,686],[213.6,663.7,676.3,686],
  [216.5,658.6,675.4,684.3],[220,655.6,673.2,681.6],
  [224,654.7,669.9,678],[228,654.5,666.4,674.8],
  [231.5,654.8,662.6,671.5],[234,655.7,659.3,668.5],
  [235.8,656.8,657.6,663.2]
];
export const strandEdge=shore.map(([z,x])=>[x,z]).concat(shore.map(([z,,x])=>[x,z]).reverse());
const discs=[[216,3.55],[232,2.94]];
const walks=[[733.9,736.1,210,245],[720.8,722.6,210,245],[747.4,749.2,210,245]];
for(const [a,b] of [[210,211.8],[220.3,222.1],[231.1,232.9]])
  walks.push([722.6,733.9,a,b],[736.1,747.4,a,b]);
const sand=f=>.104+.031*f-Math.max(0,f-.84)*.77;
function band(z){
  const i=shore.findIndex(([Z])=>Z>=z);
  if(i<1)return shore[0];
  const a=shore[i-1],f=(z-a[0])/(shore[i][0]-a[0]);
  return shore[i].map((v,j)=>a[j]+f*(v-a[j]));
}
export function gardenClear(x,z){
  if(z<207||z>=245)return false;
  if(x>718&&x<752)return true;
  if(x<650||x>689||z>239)return false;
  const [,a,,b]=band(Math.min(235.8,z));
  return x>a-3&&x<b+3;
}
export function gardenLift(x,z){
  if(z<209.8||z>245)return 0;
  if(x>=720&&x<750){
    for(const [Z,r] of discs)if((x-735)**2+(z-Z)**2<=r*r)return .165;
    return walks.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b)?.126:0;
  }
  if(x<654||x>686||z>235.8)return 0;
  const [,,a,b]=band(z);
  return x>=a&&x<=b?sand((x-a)/(b-a)):0;
}

function strand({water,walls,buf,lin,ground}){
  const g=new ShapeGeometry(new Shape(strandEdge.map(([x,z])=>new Vector2(x-665,222-z)))).rotateX(-Math.PI/2);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/6,uv.getY(i)/6);
  water(g,665,ground(665,222)+.103,222);
  strandEdge.forEach((p,i)=>walls.push([...p,...strandEdge[(i+1)%strandEdge.length]]));
  // Low foliage overhangs the wooded shore. Keep the opposite beach bare.
  clippedHedge({buf,ground},z=>band(z)[1]-.46,209.8,235.8,1.38,.47,lin('#8ba75c'));
  const beach=buf('plain',671,224);
  let prev;
  for(const [z,,a,b] of shore){
    const row=[-.08,.26,.84,1].map(f=>{
      const x=a+(b-a)*f;
      return [x,ground(x,z)+sand(f),z];
    });
    for(let i=0;prev&&i<3;i++){
      const q=[prev[i],row[i],row[i+1],prev[i+1]];
      beach.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.65,z*.65]),lin(['#bc966b','#edce9f','#e0b987'][i]));
    }
    prev=row;
  }
}

export function ridgeGarden(W){
  strand(W);
  const {ground,buf,lin,walls,cyl,ball}=W;
  const pave=buf('pave',735,224);
  for(const [l,r,a,b] of walks){
    const n=Math.ceil(r-l),m=Math.ceil(b-a);
    const pt=(i,j)=>{
      const x=l+(r-l)*i/n,z=a+(b-a)*j/m;
      return [x,ground(x,z)+.126,z];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const q=[pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)];
      pave.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.52,z*.52]),lin('#dac09e'));
    }
  }
  // Matched clipped beds with inset corners beside the circular ornaments.
  for(const side of [-1,1]){
    const x=u=>735+side*u,col=lin('#b3c96e');
    const inner=z=>x(2.1+Math.max(0,224.3-z,z-228.1)*1.25);
    for(const axis of [inner,()=>x(11.66)]){
      clippedHedge(W,axis,222.94,230.26,.72,.49,col);
      for(const [a,b] of [[222.94,224.3],[224.3,228.1],[228.1,230.26]])
        walls.push([axis(a),a,axis(b),b]);
    }
    for(const z of [222.94,230.26]){
      const a=inner(z),b=x(11.66);
      clippedHedge(W,()=>z,Math.min(a,b),Math.max(a,b),.69,.48,col,-.12,true);
      walls.push([a,z,b,z]);
    }
  }
  for(const [z,radius] of discs){
    const polar=(i,r)=>{
      const t=i*Math.PI/16,x=735+Math.cos(t)*r,Z=z+Math.sin(t)*r;
      return [x,ground(x,Z)+.165,Z];
    };
    for(let i=0;i<32;i++){
      let r=.81;
      for(const R of [1.65,2.36,radius-.18,radius]){
        const p=[polar(i,r),polar(i+1,r),polar(i+1,R),polar(i,R)];
        pave.quad(...p,[0,1,0],p.map(([x,,z])=>[x*.53,z*.53]),lin(R===radius?'#a98464':'#ead7b7'));
        r=R;
      }
    }
    const y=ground(735,z);
    cyl('plain',735,y-.32,z,1.05,.68,'#ac9272',16);
    cyl('white',735,y+.36,z,1.12,.115,'#ead5ac',16);
    cyl('plain',735,y+.475,z,.76,.08,'#78755a',16);
    cyl('white',735,y+.555,z,.28,.66,'#d7bc91',10,.19);
    ball('white',735,y+1.43,z,.27,'#f2dfbe');
    const at=t=>[735+Math.cos(t)*1.08,z+Math.sin(t)*1.08];
    for(let i=0;i<16;i++)walls.push([...at(i*Math.PI/8),...at((i+1)*Math.PI/8)]);
  }
}
