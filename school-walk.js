// Reuse the triangles going to WebGL. Each floor is a small top-down mask,
// in metres, discarded with the room. No raycasts while the camera moves.
const cell=.0625;
const painted=1,blocked=2,tall=4;
const margin=4;
export function walkFloor(meshes,y){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(const {geometry:{boundingBox:{min,max}}} of meshes){
    x0=Math.min(x0,min.x);z0=Math.min(z0,min.z);
    x1=Math.max(x1,max.x);z1=Math.max(z1,max.z);
  }
  const w=Math.ceil((x1-x0)/cell)+1,h=Math.ceil((z1-z0)/cell)+1;
  if(!Number.isFinite(w*h)||w*h>650000||w<10||h<10)return;
  const cells=new Uint8Array(w*h);
  // Rasterise the actual projected edges, including wall and net faces
  // whose projection is only a line. Bound both ends of each cell row.
  let left,right;
  function edge(a,b,c,d,row){
    if(b>d){edge(c,d,a,b,row);return}
    if(b>row+1||d<row)return;
    const k=d===b?0:(c-a)/(d-b);
    const i=b<row?a+k*(row-b):a,j=d>row+1?c-k*(d-row-1):c;
    left=Math.min(left,i,j);right=Math.max(right,i,j);
  }
  for(const {geometry:g} of meshes){
    const pos=g.attributes.position.array,index=g.index.array;
    for(let j=0;j<index.length;j+=3){
      const a=index[j]*3,b=index[j+1]*3,c=index[j+2]*3;
      const A=pos[a+1]-y,B=pos[b+1]-y,C=pos[c+1]-y;
      const lo=Math.min(A,B,C),hi=Math.max(A,B,C);
      if(lo>1.83||hi<-.025)continue;
      // A flat floor, rug or raised arcade tile can carry the visitor.
      // A chair seat, tabletop or low rail occupies the space above it.
      const flag=lo>-.025&&hi<.085&&hi-lo<.005?painted:hi>.09?blocked:0;
      if(!flag)continue;
      const mask=hi>1.19?flag|tall:flag;
      const ax=(pos[a]-x0)/cell,az=(pos[a+2]-z0)/cell;
      const bx=(pos[b]-x0)/cell,bz=(pos[b+2]-z0)/cell;
      const cx=(pos[c]-x0)/cell,cz=(pos[c+2]-z0)/cell;
      const end=Math.floor(Math.max(az,bz,cz));
      for(let row=Math.floor(Math.min(az,bz,cz));row<=end;row++){
        left=Infinity;right=-Infinity;
        edge(ax,az,bx,bz,row);edge(bx,bz,cx,cz,row);edge(cx,cz,ax,az,row);
        for(let i=Math.floor(left);i<=right;i++)cells[row*w+i]|=mask;
      }
    }
  }
  // Sample the clearance disc around the feet. Also keep a margin at
  // floor edges, so a visitor cannot leave a gallery or cross a void.
  const offsets=[];
  for(let i=-margin;i<=margin;i++)for(let j=-margin;j<=margin;j++)
    if(i*i+j*j<=13)offsets.push(j*w+i);
  function safe(x,z,ignoreLow=false){
    const i=Math.floor((x-x0)/cell),j=Math.floor((z-z0)/cell);
    if(!(i>=margin&&j>=margin&&i<w-margin&&j<h-margin))return false;
    const k=j*w+i;
    const bits=ignoreLow?painted|tall:painted|blocked;
    for(const d of offsets)if((cells[k+d]&bits)!==painted)return false;
    return true;
  }
  // Some photographic viewpoints lean across a desk. Step back onto
  // nearby paving instead of starting inside the furniture.
  function start(x,z){
    const open=(u,v)=>safe(u,v)&&(
      safe(u+.2,v)&&safe(u+.41,v)||safe(u-.2,v)&&safe(u-.41,v)||
      safe(u,v+.2)&&safe(u,v+.41)||safe(u,v-.2)&&safe(u,v-.41));
    if(open(x,z))return {x,z};
    for(let n=1;n<=48;n++){
      for(let i=0;i<n*6;i++){
        const a=i*Math.PI/(n*3),X=x+Math.cos(a)*n*cell,Z=z+Math.sin(a)*n*cell;
        if(open(X,Z))return {x:X,z:Z};
      }
    }
  }
  function move(point,dx,dz){
    const steps=Math.ceil(Math.hypot(dx,dz)/(cell*.45));
    if(!Number.isFinite(steps)||steps<1||steps>256)return false;
    const x=point.x,z=point.z;
    dx/=steps;dz/=steps;
    for(let i=0;i<steps;i++){
      if(safe(point.x+dx,point.z))point.x+=dx;
      if(safe(point.x,point.z+dz))point.z+=dz;
    }
    return x!==point.x||z!==point.z;
  }
  return {safe,clear:(x,z)=>safe(x,z,true),start,move,y,bytes:cells.byteLength};
}

// Heights are local to the room. The court and galleries share one shell.
// The badminton hall is the only interior drawn in world coordinates.
export const walkLevels=id=>id==='atrium'?[0,3.6,7.2]:
  id==='stage'?[-.58,0]:id==='theatre'?[0,.595]:id==='hall'?[34.4]:[0];
export function walkingStart(floors,[x,y,z]){
  const cost=f=>Math.abs(y-f.y-1.56);
  let best,score=Infinity;
  for(const floor of floors){
    if(!floor||floor.y>=y||cost(floor)>=score)continue;
    const spot=floor.start(x,z);
    if(!spot)continue;
    const distance=cost(floor)+Math.hypot(x-spot.x,z-spot.z);
    if(distance<score){best={...spot,y:floor.y+1.56,floor};score=distance}
  }
  return best;
}

// Integrate in small steps so a dropped frame cannot skip a net or railing.
export function walkBy(floor,pos,radians,side,forward,seconds,speed=1.8){
  const d=Math.min(seconds,.08)*speed/Math.max(1,Math.hypot(side,forward));
  const s=Math.sin(radians),c=Math.cos(radians);
  return floor.move(pos,d*(c*side+s*forward),d*(s*side-c*forward));
}
