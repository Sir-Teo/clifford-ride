import * as T from './lib/three.module.min.js';

// Die-cut tailgate lettering. Coordinates run up from the baseline with a
// 20-unit cap height. Additional loops are the open counters in 0, Q and 8.
const rim=[7,0,3,1,1,3,0,7,0,13,1,17,3,19,7,20,13,20,17,19,19,17,20,13];
const inset=[7,4,13,4,15,5,16,7,16,13,15,15,13,16,7,16,5,15,4,13,4,7,5,5];
const open=[20,14,19,17,17,19,13,20,7,20,3,19,1,17,0,13,0,7,1,3,3,1,7,0,13,0];
const letters={
  G:[[...open,20,1,20,11,10,11,10,7,16,7,16,4,7,4,5,5,4,7,4,13,5,15,7,16,13,16,15,15,16,14]],
  L:[[0,20,0,0,17,0,17,4,4,4,4,20]],
  C:[[...open,17,1,19,3,20,6,16,6,15,5,13,4,7,4,5,5,4,7,4,13,5,15,7,16,13,16,15,15,16,14]],
  3:[[0,19,0,15,6,16,13,16,15,15,15,13,13,12,6,12,6,8,13,8,15,7,15,5,13,4,6,4,
    0,5,0,1,6,0,14,0,18,2,19,5,19,7,17,10,19,13,19,15,18,18,14,20,6,20]],
  5:[[1,20,0,8,12,8,15,7,15,5,13,4,6,4,0,5,0,1,6,0,14,0,18,2,19,5,19,7,18,10,
    14,12,5,12,5,16,18,16,18,20]],
  0:[[...rim,20,7,19,3,17,1,13,0],inset],
  Q:[[...rim,20,7,19,4,17,2,22,-2,17,-2,13,0],inset],
  X:[[0,20,7,10,0,0,5,0,10,7,15,0,20,0,13,10,20,20,15,20,10,13,5,20]],
  8:[[5,0,1,2,0,5,0,7,2,10,0,13,0,15,1,18,5,20,15,20,19,18,20,15,20,13,18,10,
    20,7,20,5,19,2,15,0],[6,4,14,4,16,5,16,7,14,8,6,8,4,7,4,5],
    [6,12,14,12,16,13,16,15,14,16,6,16,4,15,4,13]],
  I:[[0,0,4,0,4,20,0,20]],
  N:[[0,0,4,0,4,14,15,0,20,0,20,20,16,20,16,6,5,20,0,20]],
  F:[[0,0,4,0,4,8,15,8,15,12,4,12,4,16,17,16,17,20,0,20]],
  T:[[0,20,0,16,8,16,8,0,12,0,12,16,20,16,20,20]]
};

export function rearBadge(add,text,x,y,z,width,height,gap=3,finish='chrome'){
  // Looking towards the nose from behind, screen right is local -X.
  const shapes=[];
  let cursor=0;
  for(const ch of text){
    if(ch===' '){cursor+=7;continue}
    const [outline,...holes]=letters[ch];
    const contour=a=>{
      const points=[];
      for(let i=0;i<a.length;i+=2)points.push(new T.Vector2(cursor+a[i],a[i+1]));
      return points;
    };
    const shape=new T.Shape(contour(outline));
    shape.holes=holes.map(h=>new T.Path(contour(h)));
    shapes.push(shape);
    cursor+=Math.max(...outline.filter((_,i)=>i%2===0))+gap;
  }
  const span=cursor-gap;
  const mesh=new T.ExtrudeGeometry(shapes,{depth:.0048,bevelEnabled:false});
  add(mesh.translate(-span/2,-10,0).scale(width/span,height/20,1)
    .rotateY(Math.PI).translate(x,y,z+.0008),finish);
}

// Short tapered caps on the four mounting points of a blank blue plate.
export function plateCaps(add,y,z){
  for(const u of [-.164,.164])for(const v of [-.046,.046])
    add(new T.CylinderGeometry(.006,.008,.004,8).rotateX(-Math.PI/2)
      .translate(u,y+v,z-.0015),'alloy');
}
