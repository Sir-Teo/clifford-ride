// Outlines on the small map, built once for each shape.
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
