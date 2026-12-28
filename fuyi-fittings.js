// Street silhouettes from the 2019 and 2022 Baidu panoramas of 福怡路.
// The three tapered frames share one metal batch with the suspended spans.
import {fuyiSouth} from './fuyi-crossings.js';
import {DataTexture,DoubleSide,FrontSide,LinearFilter,LinearMipmapLinearFilter,MeshStandardMaterial} from './lib/three.module.min.js';

const stations=[-747.6,-531.5,-318.6];
const median=z=>-487.05+(z+694)*.0026;
export const underFuyiFrame=(x,z)=>Math.abs(x-median(z))<3&&stations.some((t,i)=>i>0&&Math.abs(z-t)<5.6);

function members(batch,striped=false){
  // Three-sided rods with radial normals. Use the common batch directly
  // so long thin members remain visible beyond the shop trim distance.
  return function rod(a,b,r,tone,band=0){
    if(striped&&band){
      const p=t=>a.map((u,j)=>u+t*(b[j]-u));
      for(let i=0;i<band;i++)
        rod(p(i/band),p((i+1)/band),r,i%2?[.66,.625,.573]:[.248,.044,.051]);
      return;
    }
    const rgb=Array.isArray(tone)?tone:[tone*.92,tone,tone*1.04];
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);
    const h=Math.hypot(dx,dz),u=h?dz/h:1,v=h?-dx/h:0;
    const k=batch.nv;
    for(let i=0;i<3;i++){
      const c=Math.cos(i*2*Math.PI/3),s=Math.sin(i*2*Math.PI/3);
      const X=u*c+dy*v*s/l,Y=(dz*u-dx*v)*s/l,Z=v*c-dy*u*s/l;
      for(const [x,y,z] of [a,b]){
        batch.v(x+r*X,y+r*Y,z+r*Z,X,Y,Z,0,0,...rgb);
      }
    }
    for(let i=0;i<6;i+=2){
      const j=(i+2)%6;
      batch.tri(k+i,k+j,k+i+1,k+i+1,k+j,k+j+1);
    }
  };
}

export function latticeFrame(W,x,z,rise=0,bands=1){
  return frame(W,members(W.buf('metal',x,z),true),z,x,rise,bands);
}

function frame({box,ground,walls},rod,z,x=median(z),rise=0,painted=1){
  const y=ground(x,z);
  const ridge=[[0,2.14],[3,1.98],[6.1,1.8],[9.2,1.62],[12.3,1.38],[15.4,1.18],
    [18.5,1.12],[21.6,1.05],[24.7,.98],[27.8,.9],[30.9,.81],[34,.67]];
  // The south pair bridges a crest in the terrain grid. Keep the
  // striped feet and arm spacing unchanged, extend the panels between.
  if(rise)for(const p of ridge)p[0]+=rise*Math.max(0,Math.min(1,(p[0]-3)/12.4));
  // At the garden gate, two short chevron panels finish at a
  // single red top rail below the ordinary unpainted diagonals.
  const paired=painted==='chevrons';
  if(paired){
    ridge[0]=[1.3,2.14];
    ridge[1]=[4.85,1.96];
    painted=1;
  }
  const corners=[[1,1],[-1,1],[-1,-1],[1,-1]];
  const at=(i,j)=>{
    const [h,r]=ridge[i],[u,v]=corners[j%4];
    return [x+u*r,y+h,z+v*r];
  };
  for(let j=0;j<4;j++){
    const [a,,b]=at(0,j),[c,,d]=at(0,j+1);
    box('plain',a,ground(a,b)-.18,b,.48,1.51,.48,'#938f83');
    // The northern support is already enclosed by a clipped hedge.
    if(z!==stations[0]){
      walls.push([a,b,c,d]);
      if(!paired)for(let i=0;i<4;i++)
        box('metal',a,y+.12+i*.45,b,.512,.441,.512,i%2?'#a84733':'#ede8dc');
    }
    for(let i=1;i<ridge.length;i++){
      const p=at(i-1,j),q=at(i,j),r=at(i-1,j+1),s=at(i,j+1);
      const bands=i<=painted?5:0;
      if(paired&&i===1){
        const mix=(a,b,t=.5)=>a.map((v,k)=>v+t*(b[k]-v));
        const m=mix(p,q),n=mix(r,s),tie=mix(m,n);
        rod(p,q,.144,.1,5);
        rod(q,s,.076,.1,1);
        rod(m,n,.062,.1,1);
        for(const [a,b] of [[p,q],[r,s]]){
          const elbow=mix(mix(a,b),tie);
          rod(a,elbow,.066,.1,3);
          rod(b,elbow,.066,.1,3);
          rod(mix(p,r),elbow,.066,.1,3);
          rod(mix(q,s),elbow,.066,.1,3);
        }
        continue;
      }
      rod(p,q,.096,.13,bands);
      rod(q,s,.063,.127,bands?1:0);
      rod(p,s,.047,.106,bands);
      rod(r,q,.047,.102,bands);
    }
  }
  const ends=[];
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const h=y+rise+15.4+i*3.1;
    const tip=[x+side*(4.09-.15*i),h,z];
    for(const j of side<0?[1,2]:[0,3]){
      const a=at(i+5,j);
      rod(a,tip,.073,.121);
      rod([a[0]-side*.06,h+.86,a[2]],tip,.052,.149);
    }
    const [X]=tip;
    rod(tip,[X,h-1,z],.078,.075);
    for(let j=0;j<4;j++)rod([X,h-.18-j*.21,z],[X,h-.26-j*.21,z],.164,.186);
    ends.push([X,h-1,z]);
  }
  return ends;
}

// A wire falls below a pixel at the far end of the block. A mipmapped
// coverage strip keeps it from breaking into dots against the sky. Winding
// faces down, so front-face shadow maps ignore the transparent margin.
function wireBatch({mats,buf},x,z){
  if(!mats.fuyiWire){
    const data=new Uint8Array(32*4);
    for(let i=0;i<32;i++)data.set([255,255,255,i>=14&&i<18?245:0],4*i);
    const map=new DataTexture(data,32,1);
    map.generateMipmaps=true;map.minFilter=LinearMipmapLinearFilter;
    map.magFilter=LinearFilter;map.needsUpdate=true;
    mats.fuyiWire=new MeshStandardMaterial({map,color:0x404340,roughness:.81,
      side:DoubleSide,shadowSide:FrontSide,transparent:true,depthWrite:false});
  }
  return buf('fuyiWire',x,z);
}

function span(W,rod){
  const towers=stations.map(z=>frame(W,rod,z));
  for(let k=1;k<towers.length;k++)wireSpan(W,towers[k-1],towers[k],-487,-690);
}

export function wireSpan(W,north,south,x0,z0){
  const wires=wireBatch(W,x0,z0);
  const edge=([x,y,z],d)=>[x+d,y,z];
  for(let i=0;i<north.length;i++){
    const [x,y,z]=north[i],[X,Y,Z]=south[i];
    let a=north[i];
    for(let j=1;j<=24;j++){
      const t=j/24;
      const b=[x+t*(X-x),y+t*(Y-y)-4*3.38*t*(1-t),z+t*(Z-z)];
      wires.quad(edge(a,-.305),edge(a,.305),edge(b,.305),edge(b,-.305),
        [0,-1,0],[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
      a=b;
    }
  }
}

// The 2019 view resolves a windowed booth at the north tip of the
// opening. The later view still shows its pale walls and projecting lid.
function booth({box,ground,walls}){
  const x=-487.28,z=-711.76,y=ground(x,z)+.17;
  box('plain',x,y-.21,z,1.25,.97,1.17,'#c5bdaa');
  box('metal',x,y+.76,z,1.18,1.23,1.12,'#465759');
  box('plain',x,y+1.99,z,1.25,.22,1.17,'#e7dfcb');
  box('plain',x,y+2.21,z,1.56,.145,1.48,'#e7e2d6');
  box('metal',x,y+2.35,z,1.29,.098,1.21,'#ada89a');
  for(const s of [-1,1]){
    for(const q of [-1,1])box('white',x+s*.548,y-.05,z+q*.516,.17,2.18,.17,'#e7e1d1');
    box('white',x+s*.612,y+.75,z,.068,1.24,.062,'#dfdccd');
    box('metal',x+s*.618,y+.711,z,.092,.084,1.19,'#918e85');
    box('white',x,y+.779,z+s*.57,1.05,.046,.071,'#dfdccd');
    box('white',x,y+1.918,z+s*.57,1.05,.069,.071,'#dfdccd');
    box('white',x,y+.78,z+s*.57,.049,1.14,.071,'#dfdccd');
    walls.push([x+s*.63,z-.59,x+s*.63,z+.59],[x-.63,z+s*.59,x+.63,z+s*.59]);
  }
}

// The linked black and yellow blocks sit behind the kerb, clear of the
// moving scooters and the drive openings. Keep gaps to reach the shops.
function bollards({box,ground,walls},rod){
  const runs=[[-749,-739],[-736,-723],[-719,-712],[-703,-695],[-689,-683],
    [-675,-664],[-661,-651],[-646,-635],[-629,-616],[-612,-601]];
  for(const [l,r] of runs){
    const count=Math.round((r-l)/2.91);
    let prev;
    for(let j=0;j<=count;j++){
      const z=l+(r-l)*j/count,x=-500.96+(z+752.4)*.00254,y=ground(x,z)+.26;
      const amber='#efb533',ink='#343330';
      for(let k=0;k<4;k++){
        const size=.375-k*.025;
        box('metal',x,y-.027+k*.118,z,size,.118,size,k%2?amber:ink);
      }
      const a=[x,y+.239,z];
      if(prev){
        for(let m=0;m<5;m++){
          const p=t=>a.map((v,i)=>v+t*(prev[i]-v)-(i===1?.296*t*(1-t):0));
          if(m%2) {
            const b=p(m/5),c=p((m+1)/5);
            box('metal',(b[0]+c[0])/2,(b[1]+c[1])/2-.023,(b[2]+c[2])/2,
              .046,.046,Math.hypot(b[2]-c[2],b[1]-c[1]),amber,0,-Math.atan2(b[1]-c[1],b[2]-c[2]));
          }else rod(p(m/5),p((m+1)/5),.035,.028);
        }
        walls.push([x,z,prev[0],prev[2]]);
      }
      prev=a;
    }
  }
}

export function fuyiFittings(W){
  const west=W.roads?.[649],east=W.roads?.[224];
  if(!fuyiSouth(W.roads)||
    west.p.slice(8,12).join()!=='-495.2,-752.4,-495.1,-707.7,-495,-678.9,-494.8,-594'||
    east.p.slice(6,9).join()!=='-478.8,-592.5,-479,-678.8,-479.1,-707.4')return;
  const rod=members(W.buf('metal',-487,-693));
  span(W,rod);
  booth(W);
  // Dark upright topiary against the clipped gold-green median.
  for(const z of [-717.2,-720.1,-723.6,-732.3,-735.7]){
    const x=median(z),y=W.ground(x,z);
    W.box('hedge',x,y+.78,z,1.85,1.28,1.73,[.35,.42,.25]);
    W.box('hedge',x,y+2.06,z,1.71,.091,1.61,[.55,.66,.35]);
  }
  bollards(W,rod);
}
