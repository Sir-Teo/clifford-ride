// A front door that opens, cut from the car's own bodywork, and a dark
// cabin behind it. The car models are closed shells with painted windows.
// Nothing is built until a door is used. At most a few cut doors are kept.
import * as T from './lib/three.module.min.js';
import {merge} from './models.js';

// Clip triangles to a box, keeping every attribute of the corners.
// side is +1 for the car's left, which is +x in the model.
export function cutPanel(geometry,side,{z0,z1,y0,y1,x},keep){
  const src=geometry.attributes,names=Object.keys(src).filter(n=>!src[n].isInstancedBufferAttribute);
  const list=names.map(n=>src[n]),width=list.reduce((n,a)=>n+a.itemSize,0);
  const at=names.indexOf('position'),start=list.slice(0,at).reduce((n,a)=>n+a.itemSize,0);
  const planes=[[2,1,-z0],[2,-1,z1],[1,1,-y0],[1,-1,y1],[0,side,-x]],P=src.position,index=geometry.index;
  const corner=i=>{
    const v=[];
    for(const a of list)for(let k=0;k<a.itemSize;k++)v.push(a.getComponent(i,k));
    return v;
  };
  const out=[],n=index?index.count:P.count,inside=(i,[k,s,c])=>s*P.getComponent(i,k)+c>=0;
  for(let t=0;t<n;t+=3){
    const ids=[0,1,2].map(k=>index?index.getX(t+k):t+k);
    if(keep&&!ids.every(keep)||planes.some(p=>!ids.some(i=>inside(i,p))))continue;
    let poly=ids.map(corner);
    for(const [k,s,c] of planes){
      const next=[];
      for(let i=0;i<poly.length;i++){
        const a=poly[i],b=poly[(i+1)%poly.length],u=s*a[start+k]+c,v=s*b[start+k]+c;
        if(u>=0)next.push(a);
        if(u>=0!==v>=0)next.push(a.map((w,j)=>w+(b[j]-w)*u/(u-v)));
      }
      poly=next;
      if(poly.length<3)break;
    }
    for(let i=2;i<poly.length;i++)out.push(poly[0],poly[i-1],poly[i]);
  }
  if(!out.length)return null;
  const g=new T.BufferGeometry();
  let offset=0;
  names.forEach((name,k)=>{
    const size=list[k].itemSize,data=new Float32Array(out.length*size);
    out.forEach((v,i)=>{for(let j=0;j<size;j++)data[i*size+j]=v[offset+j]});
    g.setAttribute(name,new T.BufferAttribute(data,size));
    offset+=size;
  });
  return g;
}

// The player's car paint leaves out the open door and hides the driver
// while the seat is empty. Both are decided in the shader, so neither
// adds a draw. The outline of the door is the shut line in the drawings.
// Front door of each of the eight bodies: rear and front seams and the
// sill in metres from the middle of the car, as in tools/cars/bodies.py.
const fronts=[[-.315,.955,.26],[-.315,.965,.36],[-.285,.88,.25],[-.115,1.13,.25],[-.18,.86,.24],[-.285,.955,.24],[-.29,.90,.42],[-.285,.91,.30]];
export const frontDoor=k=>{const [z0,z1,y0]=fronts[k]??fronts[0];return {z0,z1,y0}};
const lintel=.03;
// The door card moves with the door. The seats beside it stay.
const card=.70/.55;
export function cabinView(material,shared){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  const state=material.userData.cabin=shared??{gap:{value:new T.Vector4(0,0,0,0)},seam:{value:new T.Vector2()},sitter:{value:new T.Vector4(0,0,0,0)},shirt:{value:new T.Color('#59646e')}};
  material.side=T.DoubleSide;material.shadowSide=T.BackSide;
  material.customProgramCacheKey=()=>key+'-cabin';
  material.onBeforeCompile=(s,renderer)=>{
    compile.call(material,s,renderer);
    if(!s.fragmentShader.includes('/*door*/'))return;
    s.uniforms.doorGap=state.gap;s.uniforms.doorSeam=state.seam;s.uniforms.sitter=state.sitter;s.uniforms.shirt=state.shirt;
    s.vertexShader='uniform vec4 sitter;\n'+s.vertexShader.replace('#include <project_vertex>',`if(vK>7.5&&sitter.w<.5)transformed=vec3(0.,.4,0.);
      #include <project_vertex>`);
    s.fragmentShader='uniform vec4 doorGap;uniform vec2 doorSeam;uniform vec3 shirt;\n'+s.fragmentShader
      .replace('/*shirt*/','shirt;//').replace('/*door*/',`{
        float sillAt=vCar.x>0.?doorGap.z:doorGap.w;
        bool inDoor=vCar.y>sillAt&&vCar.y<doorGap.y&&vCar.z>doorSeam.x&&vCar.z<doorSeam.y&&(vK<.5?doorAt>0.:vK<7.5&&vCar.y<doorGap.y*.85&&(vK<6.5||abs(normalize(cross(dFdx(vCar),dFdy(vCar))).x)>.6));
        if(vLeaf>.5){if(vK<.5&&doorAt<0.)discard;}
        else if(sillAt>0.&&inDoor&&abs(vCar.x)>doorGap.x*(cabin?${card.toFixed(3)}:1.))discard;
        // Through an open door the back of the shell is plain dark lining.
        if(!gl_FrontFacing&&vK<6.5&&clearness<.02){diffuseColor.rgb=vec3(.018);rough=.92;coat=0.;metal=0.;ao=.5;}
      }`);
  };
  return material;
}

function joined(a,b){
  for(const [name,p] of Object.entries(a.attributes)){
    const q=b.attributes[name],array=new Float32Array(p.array.length+q.array.length);
    array.set(p.array);array.set(q.array,p.array.length);
    a.setAttribute(name,new T.BufferAttribute(array,p.itemSize));
  }
  return a;
}
const box=(w,h,d,x,y,z,c,rx=0)=>[new T.BoxGeometry(w,h,d),new T.Matrix4().makeRotationX(rx).setPosition(x,y,z),c];
// The dark inside, under the slope of the windscreen. Unit width and
// height, wound to show only the walls beyond the opening.
function cave(){
  const edge=[[-1,.22],[.95,.22],[.95,.6],[.12,.97],[-.7,.97],[-1,.68]],p=[],index=[];
  for(const x of [-1,1])for(const [z,y] of edge)p.push(x,y,z);
  for(let i=0;i<6;i++){const j=(i+1)%6;index.push(i,j,i+6,j,j+6,i+6)}
  for(let i=1;i<5;i++)index.push(0,i+1,i,6,6+i,7+i);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);
  return g;
}
// Two front seats, the dash and the wheel, with the seat at height 0.
function furniture(x){
  const cloth='#2b2d2f',trim='#1b1d1f';
  const list=[];
  for(const s of [1,-1])list.push(
    box(.47,.15,.5,s*x,-.1,.02,cloth,-.1),box(.45,.6,.13,s*x,.24,-.33,cloth,-.2),
    box(.25,.16,.09,s*x,.64,-.44,cloth,-.15));
  list.push(box(1.2,.26,.34,0,.27,.7,trim),
    [new T.TorusGeometry(.18,.016,6,18),new T.Matrix4().makeRotationX(-.5).setPosition(x,.38,.36),'#101112'],
    box(.06,.05,.3,x,.33,.5,trim,.5),box(.2,.2,.8,0,-.06,.2,trim));
  return merge(list,true);
}
export const seatHeight=roof=>.5+Math.min(.42,Math.max(0,roof-1.45)*.85);
const sources=root=>root.count===0?root.children.flatMap(c=>c.isGroup?c.children:[]).filter(m=>m.isMesh):root.userData.glass?[root,root.userData.glass]:[root];

// root is the player's car: one instanced mesh, or a group for the few
// cars with their own model. Everything hangs off it and follows it.
export function carDoors(){
  const cut=new WeakMap(),tray=new T.Group();
  tray.name='Car door';tray.visible=false;
  const dark=new T.MeshBasicMaterial({color:'#08090a'}),lining=new T.MeshStandardMaterial({color:'#26292b',roughness:.9,side:T.BackSide});
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});
  let seats,shell,kept=[];
  function roofOf(root){
    let top=0;
    for(const m of sources(root)){m.geometry.boundingBox??m.geometry.computeBoundingBox();top=Math.max(top,m.geometry.boundingBox.max.y)}
    return top;
  }
  function panels(root,side,width,door){
    const key=(side>0?'left':'right'),list=[];
    for(const m of sources(root)){
      let both=cut.get(m.geometry);
      if(!both){cut.set(m.geometry,both={});}
      if(!(key in both)){
        const roof=roofOf(root);
        const kind=m.geometry.attributes.kind,x=width*.55;
        // Neither the seats nor the people in them belong to the door.
        // The roof rails and the carpet stay with the car too.
        const y=m.geometry.attributes.position,low=roof*.85;
        both[key]=cutPanel(m.geometry,side,{...door,y1:roof-lintel,x},i=>kind.getX(i)<1||kind.getX(i)<7&&y.getY(i)<low);
        const lining=cutPanel(m.geometry,side,{...door,y1:low,x:x*card},i=>kind.getX(i)===7&&Math.abs(m.geometry.attributes.normal.getX(i))>.6);
        if(lining)both[key]=both[key]?joined(both[key],lining):lining;
        if(both[key]){
          // Mark the cut door so the gap it leaves doesn't swallow it too.
          const marks=both[key].attributes.kind;
          for(let i=0;i<marks.count;i++)marks.setX(i,marks.getX(i)+16);
          // Instance data such as lamps and plates is shared, not copied.
          for(const [n,a] of Object.entries(m.geometry.attributes))if(a.isInstancedBufferAttribute)both[key].setAttribute(n,a);
          kept.push(both[key]);
        }
      }
      if(both[key])list.push([m,both[key]]);
    }
    return list;
  }
  // Returns {swing(0..1),close()} for the front door on one side.
  function open(root,side,width,seat,door){
    // A car with its own group of materials has no cut. Say so and let
    // the caller fade the person instead.
    const cabin=root.count&&root.material.userData.cabin;
    if(!cabin||!root.geometry.attributes.kind)return null;
    const leaf=new T.Group(),roof=roofOf(root);
    const hinge=side*width*.965,front=door.z1,group=new T.Group();
    const bare=!root.userData.glass;
    for(const [m,g] of panels(root,side,width,door)){
      const pane=m!==root&&m===root.userData.glass,inner=pane||!bare?null:new T.Mesh(g,lining);
      const outer=m.isInstancedMesh?new T.InstancedMesh(g,m.material,1):new T.Mesh(g,m.material);
      if(m.isInstancedMesh){outer.setMatrixAt(0,new T.Matrix4());outer.instanceColor=m.instanceColor}
      outer.frustumCulled=false;
      outer.position.set(-hinge,0,-front);
      outer.castShadow=!pane;outer.receiveShadow=true;
      leaf.add(outer);
      if(inner){inner.frustumCulled=false;inner.position.set(-hinge-side*.012,0,-front);leaf.add(inner)}
    }
    leaf.position.set(hinge,0,front);
    seats??=new T.Mesh(furniture(.388),fabric);
    shell??=new T.Mesh(cave(),dark);
    seats.scale.x=width/.97;
    seats.position.set(0,seat,door.z0+.3);
    const deep=(door.z1-door.z0+.7)/1.95;
    shell.scale.set(width*.76,roof-.12,deep);shell.position.z=door.z1-.95*deep;
    seats.visible=shell.visible=bare;
    group.add(leaf);tray.add(group,seats,shell);
    cabin.seam.value.set(door.z0,door.z1);
    root.add(tray);
    return {
      // Both front doors can be open at once.
      swing(k){
        leaf.rotation.y=-side*k*1.08;group.visible=k>=.01;
        const gap=cabin.gap.value,y=group.visible?door.y0:0;
        gap.x=width*.55;gap.y=roof-lintel;
        if(side>0)gap.z=y;else gap.w=y;
        tray.visible=gap.z+gap.w>0;
      },
      handle(k,out){const a=k*1.08,r=door.z1-door.z0-.07;out.x=side*hinge+r*Math.sin(a)+.02;out.z=front-r*Math.cos(a);return out},
      close(){
        this.swing(0);group.removeFromParent();
        for(const o of leaf.children)if(o.isInstancedMesh)o.dispose();
        // Cut doors of the last few cars stay ready.
        while(kept.length>4){const g=kept.shift();drop(g);for(const m of sources(root)){const c=cut.get(m.geometry);for(const k in c)if(c[k]===g)delete c[k]}}
      }
    };
  }
  // Disposing a geometry also deletes its buffers. Let go of the ones
  // that belong to the whole car first.
  function drop(g){
    for(const [n,a] of Object.entries(g.attributes))if(a.isInstancedBufferAttribute)g.deleteAttribute(n);
    g.dispose();
  }
  // Someone at the wheel, seen through the glass.
  function seat(root,show,car,width=.95,shirt){
    const cabin=root.count&&root.material.userData.cabin;
    if(!cabin)return false;
    // Called every frame. Only a change needs measuring.
    if(!show){cabin.sitter.value.w=0;cabin.who=null;return true}
    if(cabin.who===car&&cabin.sitter.value.w)return true;
    cabin.who=car;
    cabin.sitter.value.set(width*.4,seatHeight(roofOf(root)),frontDoor(car.k).z0+.18,show?1:0);
    if(shirt)cabin.shirt.value.set(shirt);
    return true;
  }
  return {open,seat,roofOf,tray};
}
