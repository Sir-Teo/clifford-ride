import {laneWidth} from './kornville-lane.js';

// Roads share one ink and round caps. Each segment gets its own
// subpath, so grouping widths cannot join separate cul-de-sacs.
export function miniRoadPaths(index){
  const groups=new Map(),seen=new Set(),empty=[];
  const stride=index.padding*2>=24?2:1;
  let cellX,cellZ;
  return (x,z)=>{
    const i=Math.floor(x/24),j=Math.floor(z/24);
    if(i===cellX&&j===cellZ)return groups;
    cellX=i;cellZ=j;
    groups.clear();seen.clear();
    // roadIndex pads every segment by 22 m at each end of both axes.
    // Each box spans at least two 24 m cells per axis. Sampling alternate
    // cells, including both edges, hits even boxes clipped to one edge cell.
    for(let u=i-7;u<=i+7;u+=stride)for(let v=j-7;v<=j+7;v+=stride){
      for(const segment of index.get(u*24,v*24,empty)){
        if(seen.has(segment))continue;
        seen.add(segment);
        const [a,b,r]=segment;
        const w=r.c<8?Math.max(3,(r.widths?laneWidth((a[0]+b[0])/2):r.w)*.8):r.i===713||r.i===718?3:1.5;
        let path=groups.get(w);
        if(!path)groups.set(w,path=new Path2D());
        path.moveTo(a[0],a[1]);path.lineTo(b[0],b[1]);
      }
    }
    return groups;
  };
}

const outlines=new WeakMap();
export function miniOutline(shape){
  let path=outlines.get(shape);
  if(!path){
    path=new Path2D();
    const ring=points=>{
      if(!points.length)return;
      path.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)path.lineTo(...points[i]);
      path.closePath();
    };
    ring(shape.p||shape.o);
    if(shape.h)for(const hole of shape.h)ring(hole);
    outlines.set(shape,path);
  }
  return path;
}
