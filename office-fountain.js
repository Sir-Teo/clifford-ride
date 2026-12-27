// 祈福集团中心, public space photograph on panyu-offices.com/building/qifu-group.
// Dimensions inferred from the oblique view. The standing drop, hanging bead
// and stream share the centreline. Local +X points towards the root.
import * as T from './lib/three.module.min.js';

const tau=2*Math.PI;
// An inferred wash of light from the pool. Keep it local to these
// surfaces and follow the same dusk fade as the adjacent lobby.
function uplight(W,mat,x,z,water){
  if(!W.night)return;
  mat.emissive.set(0xfff3e8);
  mat.emissiveIntensity=0;
  W.night.push([mat,water?.15:.34]);
  mat.customProgramCacheKey=()=>water?'officeWater':'officeLeaf';
  mat.onBeforeCompile=shader=>{
    if(water){
      shader.uniforms.poolCentre={value:new T.Vector2(x,z)};
      shader.fragmentShader='uniform vec2 poolCentre;\n'+shader.fragmentShader;
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',water?`
      vec2 basin=cameraPosition.xz-(vec4(vViewPosition,0.)*viewMatrix).xz-poolCentre;
      // Project the reflected ray onto the plane of the spillway.
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec2 p=basin+ray.xz*1.52/max(.08,ray.y);
      p.y=(p.y+.65)*.68;
      totalEmissiveRadiance*=vec3(1.,.65,.31)*(.42/(1.+dot(basin,basin))+.86/(1.+5.*dot(p,p)));
      `:`
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec3 L=normalize(vec3(.74,-.48,.53));
      vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      float glint=pow(max(0.,dot(reflect(-V,N),L)),32.);
      float side=max(0.,dot(N,L));
      float rim=1.-abs(dot(N,V));
      totalEmissiveRadiance*=diffuseColor.rgb*(.094+.74*side+.54*rim*rim)+vec3(1.35*glint);
      `);
  };
}

export function makeOfficeFountain(W,x,z,base,yaw=0){
  const {mats,buf,lin,solid}=W;
  if(!mats.officeGilt){
    mats.officeGilt=new T.MeshStandardMaterial({vertexColors:true,metalness:.68,
      roughness:.205,envMapIntensity:1.7,side:T.DoubleSide});
    mats.officeMirror=new T.MeshStandardMaterial({vertexColors:true,metalness:.28,
      roughness:.06,envMapIntensity:1.64,normalMap:W.waterMat?.normalMap??null,
      normalScale:new T.Vector2(.09,.09)});
    uplight(W,mats.officeGilt,x,z,false);
    uplight(W,mats.officeMirror,x,z,true);
  }
  const metal=buf('officeGilt',x,z),stone=buf('metal',x,z),pool=buf('officeMirror',x,z);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  function add(b,geo,tint){
    const {position:p,normal:n}=geo.attributes,offset=b.nv;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getZ(i),a=n.getX(i),d=n.getZ(i);
      b.v(x+c*u+s*v,base+p.getY(i),z-s*u+c*v,c*a+s*d,n.getY(i),c*d-s*a,
        u/4,v/4,...tint);
    }
    const I=geo.index.array;
    for(let i=0;i<I.length;i+=3)b.tri(offset+I[i],offset+I[i+1],offset+I[i+2]);
  }
  // Closed circular sections share vertices along their seam. A radius-zero
  // endpoint is a single pole, avoiding pinholes and collapsed triangles.
  function rings(b,tint,n,rows,point){
    const pos=[],ix=[];
    let prev;
    for(let j=0;j<rows.length;j++){
      const row=rows[j],ring=[];
      for(let i=0;i<(row[0]?n:1);i++){
        ring.push(pos.length/3);
        pos.push(...point(row,tau*i/n));
      }
      if(prev)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(prev.length>1)ix.push(prev[i],ring[i%ring.length],prev[k]);
        if(ring.length>1)ix.push(prev[k%prev.length],ring[i],ring[k]);
      }
      prev=ring;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    add(b,g,lin(tint));
  }
  const turn=(b,tint,n,profile)=>rings(b,tint,n,profile,
    ([r,h],a)=>[r*Math.cos(a),h,r*Math.sin(a)]);
  const silver='#e0e2da',gold='#ffc348';
  // Outer polished stone drum, rolled lip and two raised bands on the water.
  // Revolve from the underside toward the centre so the top normals point up.
  turn(stone,'#423d31',96,[[3.91,-.28],[3.91,.045],[3.974,.095],[4,.168],
    [3.999,.236],[3.97,.3],[3.923,.326],[3.871,.324],[3.846,.293]]);
  turn(pool,'#627b7a',96,[[3.876,.31],[0,.31]]);
  for(const r of [2.38,1.01]){
    turn(stone,'#423a2e',72,[[r+.076,.298],[r+.068,.339],[r-.064,.339],[r-.07,.296]]);
    turn(metal,'#ceaf72',72,[[r+.065,.333],[r+.063,.347],[r+.044,.347],[r+.041,.335]]);
  }
  for(let i=0;i<24;i++){
    const a=(i+.5)*tau/24;
    solid(x+3.94*Math.cos(a),z-3.94*Math.sin(a),.054,1.05,a);
  }
  // Narrow neck above a broad, rounded freestanding drop.
  turn(metal,silver,32,[[.16,.28],[.2,.326],[.237,.414],[.246,.5],[.233,.58],
    [.2,.653],[.14,.735],[.075,.823],[.034,.91],[.015,.965],[0,.992]]);
  turn(metal,'#e2f4f7',8,[[.009,.954],[.008,1.68]]);

  function tube(curve,segments,sides,radius,tint,loop=false){
    const geo=new T.TubeGeometry(curve,segments,1,sides,loop);
    const {position:p,normal:n}=geo.attributes;
    for(let i=0;i<p.count;i++){
      const extra=radius(Math.floor(i/(sides+1))/segments)-1;
      p.setXYZ(i,p.getX(i)+extra*n.getX(i),p.getY(i)+extra*n.getY(i),p.getZ(i)+extra*n.getZ(i));
    }
    if(!loop)geo.computeVertexNormals();
    add(metal,geo,lin(tint));
  }
  const V=(...p)=>new T.Vector3(...p);
  tube(new T.CubicBezierCurve3(V(3.38,.23,0),V(3.11,1.18,0),V(2.58,1.99,0),V(1.57,2.407,0)),
    18,14,t=>.09+.052*(1-t)**3+.025*t**9,'#e2a337');

  // Flared collar covers the petiole joint under the dish.
  add(metal,new T.SphereGeometry(1,16,8).scale(.28,.145,.23)
    .rotateZ(.55).translate(1.57,2.456,0),lin('#eeb13f'));

  // A dished leaf tilting up away from the stream. The fluting deepens
  // outwards and opens into an irregular scalloped edge, with a low spillway.
  function leaf(r,a){
    const ca=Math.cos(a),sa=Math.sin(a);
    const fold=Math.cos(13*a+.53*Math.sin(5*a)+.54*(1-r));
    const u=1.57*(1+r*ca),v=1.26*r*sa*(1+.028*r*r*fold+.094*ca);
    const h=1.795+.62*u-.25*(1-r*r)+.29*v*v+
      r**3*(.066*fold+.047*Math.sin(6*a)+.037*Math.cos(9*a));
    return [u,h,v];
  }
  const count=104;
  // Parameterise from rim inwards for an upward front face.
  rings(metal,gold,count,Array.from({length:13},(_,i)=>[1-i/12]),([r],a)=>leaf(r,a));
  const edge=Array.from({length:count},(_,i)=>V(...leaf(1,tau*i/count)));
  tube(new T.CatmullRomCurve3(edge,true),count,6,()=>.017,'#ffd16a',true);
  // Radiating ribs under the thin rolled sheet.
  for(let j=0;j<11;j++){
    const pts=Array.from({length:11},(_,i)=>{
      const [u,h,v]=leaf(.09*i,tau*j/11+.12);
      return V(u,h-.008+.00055*i,v);
    });
    tube(new T.CatmullRomCurve3(pts),10,5,t=>.024-.015*t,'#db9938');
  }
  // The bright bead curls back over the low lip before narrowing to the jet.
  const bead=[V(.43,1.91,0),V(.24,1.855,0),V(.05,1.775,0),V(0,1.672,0),V(0,1.558,0)];
  tube(new T.CatmullRomCurve3(bead),20,14,t=>.008+.137*Math.sin(Math.PI*t)**.65,silver);
}
