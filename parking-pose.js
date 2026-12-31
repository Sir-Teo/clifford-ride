import {wheelLayout} from './wheels.js';

// Use the same make for measuring the footprint and selecting the two
// detailed meshes. The distant silhouette inherits that exact transform.
const mix=[0,1,2,4,0,3,1,5,2,1,6,4,0,5,2,7,1,3];
export const parkedModel=(item,i)=>item?.parkModel??mix[(i*7+(i>>4))%mix.length];

// The two packed LODs share positions. Wheel vertices carry material tag 3.
// No tags on the built-in model, so use carLow's own dimensions there.
export function footprint(geometry){
  const layout=wheelLayout(geometry);
  if(!layout)return {front:1.35,rear:-1.35,half:.82};
  return {front:layout.front,rear:-layout.rear,half:layout.half};
}

// Before the first render the packed street batches still have CPU arrays.
// Index the contact points, then visit each street triangle once. This also
// catches raised parking pads and gaps in the kerb under marked bays.
export function parkingHeights(X,Z,scene,mats,ground,maxRise=.5){
  const n=X.length,Y=new Float64Array(n),next=new Int32Array(n);
  if(!n)return Y;
  const size=6;
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(let i=0;i<n;i++){
    Y[i]=ground(X[i],Z[i]);
    x0=Math.min(x0,X[i]);x1=Math.max(x1,X[i]);
    z0=Math.min(z0,Z[i]);z1=Math.max(z1,Z[i]);
  }
  const cols=1+Math.floor((x1-x0)/size),rows=1+Math.floor((z1-z0)/size);
  const cells=new Int32Array(cols*rows).fill(-1);
  for(let i=0;i<n;i++){
    const cell=Math.floor((X[i]-x0)/size)+cols*Math.floor((Z[i]-z0)/size);
    next[i]=cells[cell];cells[cell]=i;
  }
  const base=Y.slice();
  const surfaces=new Set([mats.road,mats.lane,mats.pave,mats.kerb]);
  if(mats.hupanRoad)surfaces.add(mats.hupanRoad);
  if(mats.westPaver)surfaces.add(mats.westPaver);
  if(mats.shanPaver)surfaces.add(mats.shanPaver);
  for(const mesh of scene.children){
    // A painted pad may have a transparent border and a different grade
    // from the underlying road. Sample its actual triangles only inside the bays.
    const pad=mesh.userData?.parkingSurface;
    if(!mesh.isMesh||(!pad&&!surfaces.has(mesh.material))||!mesh.geometry.index)continue;
    const g=mesh.geometry,p=g.attributes.position.array,idx=g.index.array;
    for(let t=0;t<idx.length;t+=3){
      const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3;
      const ax=p[a],az=p[a+2],bx=p[b],bz=p[b+2],cx=p[c],cz=p[c+2];
      const xa=Math.min(ax,bx,cx),xb=Math.max(ax,bx,cx),za=Math.min(az,bz,cz),zb=Math.max(az,bz,cz);
      if(xb<x0||xa>x1||zb<z0||za>z1)continue;
      const ux=bx-ax,uz=bz-az,vx=cx-ax,vz=cz-az,det=ux*vz-uz*vx;
      if(Math.abs(det)<1e-8)continue;
      const left=Math.max(0,Math.floor((xa-x0)/size)),right=Math.min(cols-1,Math.floor((xb-x0)/size));
      const top=Math.max(0,Math.floor((za-z0)/size)),bottom=Math.min(rows-1,Math.floor((zb-z0)/size));
      for(let row=top;row<=bottom;row++)for(let col=left;col<=right;col++){
        for(let i=cells[row*cols+col];i>=0;i=next[i]){
          const x=X[i],z=Z[i];
          if(x<xa||x>xb||z<za||z>zb||(pad&&!pad(x,z)))continue;
          const u=((x-ax)*vz-(z-az)*vx)/det,v=(ux*(z-az)-uz*(x-ax))/det;
          if(u<0||v<0||u+v>1)continue;
          const y=p[a+1]+u*(p[b+1]-p[a+1])+v*(p[c+1]-p[a+1]);
          // Some unrelated structures also use the paving material.
          if(y>Y[i]&&y-base[i]<maxRise)Y[i]=y;
        }
      }
    }
  }
  return Y;
}

export function poseParkedCars({a,m},cars,scene,mats,ground,scooters=null,simple=false,supports=[]){
  const models=cars.map(([body])=>footprint(body));
  // Only tagged simple models need a fit. Sample their contacts in
  // the existing triangle pass without scanning the streets twice.
  const slots=[];
  if(simple&&scooters)for(let i=0;i<scooters.a.length;i++)if(scooters.a[i].fitTyres)slots.push(i);
  const offset=4*a.length,count=simple?slots.length:scooters?.a.length??0;
  // Append other street contacts after the tyre slots. The surface
  // batches release their CPU geometry after the first render.
  const end=offset+2*count;
  const X=new Float64Array(end+supports.length),Z=new Float64Array(X.length);
  for(let i=0;i<supports.length;i++){
    X[end+i]=supports[i].x;Z[end+i]=supports[i].z;
  }
  // The near scan has a flat front contact and a rear tyre that stops
  // 27 mm above it. Include both samples in the car surface pass.
  const frontZ=simple?.62:.662,rearZ=simple?-.56:-.570,rearY=simple?0:.0271;
  const tyreBase=simple?.005892:0;
  for(let i=0;i<count;i++){
    const j=(simple?slots[i]:i)*16,k=offset+2*i,t=scooters.m;
    X[k]=t[j+12]+frontZ*t[j+8];
    X[k+1]=t[j+12]+rearZ*t[j+8];
    Z[k]=t[j+14]+frontZ*t[j+10];
    Z[k+1]=t[j+14]+rearZ*t[j+10];
  }
  for(let i=0;i<a.length;i++){
    const {front,rear,half}=a[i].axles??models[parkedModel(a[i],i)],j=i*16;
    for(let k=0;k<4;k++){
      const x=k%2?half:-half,z=k<2?front:rear;
      X[i*4+k]=m[j+12]+x*m[j]+z*m[j+8];
      Z[i*4+k]=m[j+14]+x*m[j+2]+z*m[j+10];
    }
  }
  const Y=parkingHeights(X,Z,scene,mats,ground);
  for(let i=0;i<count;i++){
    const j=(simple?slots[i]:i)*16,k=offset+2*i,t=scooters.m,span=frontZ-rearZ;
    // A sheltered scooter can stand on a raised slab, beyond the
    // street surface scan. Still compensate for the rear tyre offset.
    const deck=scooters.a[j/16]?.deckY;
    if(deck!=null)Y[k]=Y[k+1]=deck;
    const slope=(Y[k]-Y[k+1])/span;
    const pitch=Math.atan(slope)+Math.atan(rearY/span);
    const c=Math.cos(pitch),s=Math.sin(pitch);
    t[j+4]=-s*t[j+8];
    t[j+5]=c;
    t[j+6]=-s*t[j+10];
    t[j+8]*=c;
    t[j+9]=s;
    t[j+10]*=c;
    t[j+13]=Y[k]-tyreBase/c-frontZ*(s+slope*(1-c));
  }
  for(let i=0;i<a.length;i++){
    const {front,rear,half}=a[i].axles??models[parkedModel(a[i],i)],j=i*16,k=i*4;
    // A flat parking deck can stand several floors above the highest
    // ground contact. Keep its translation and yaw on all vehicle LODs.
    if(a[i].deckY!=null){m[j+13]=a[i].deckY;continue}
    const fl=Y[k],fr=Y[k+1],rl=Y[k+2],rr=Y[k+3];
    // Least-squares support plane at the four tread centres. Resolve its
    // normal and the car's forward direction into a rigid right-handed basis.
    const dx=(fr-fl+rr-rl)/(4*half),dz=(fl+fr-rl-rr)/(2*(front-rear));
    const up=1/Math.hypot(1,dx,dz),fwd=1/Math.hypot(1,dz);
    const c=m[j],s=m[j+8];
    m[j]=c*up/fwd-s*dx*dz*up*fwd;
    m[j+1]=dx*up*fwd;
    m[j+2]=-s*up/fwd-c*dx*dz*up*fwd;
    m[j+4]=(-c*dx-s*dz)*up;
    m[j+5]=up;
    m[j+6]=(s*dx-c*dz)*up;
    m[j+8]=s*fwd;
    m[j+9]=dz*fwd;
    m[j+10]=c*fwd;
    m[j+13]=(fl+fr+rl+rr)*.25-dz*(front+rear)*.5;
  }
  if(supports.length)return Y.subarray(end);
}
