// The person being played. One skinned mesh in one draw, posed on the CPU
// so Three's shadow pass sees the same body as the camera.
// body-motion.js works out the pose, residents.js says who it is.
// See models/ROCKETBOX-LICENSE.txt.
import * as T from './lib/three.module.min.js';
import {loadPicture,dropPicture} from './texture-copies.js';
import {peopleSource} from './model-pack.js';
import {merge} from './models.js';
import {bodyMotion,builds,boneCount} from './body-motion.js';
import {resident,savedResident,saveResident} from './residents.js';

const clamp=x=>Math.min(1,Math.max(0,x));

async function loadPerson(who,readPeople){
  const name=who.model,files=['./models/'+name+'.webp','./models/'+name+'_n.jpg'];
  const [{h,b:bytes},...pictures]=await Promise.all([readPeople.resident(name),...files.map(loadPicture)]);
  const w=h.who.find(p=>p.name===name);
  if(!w||h.bones!==boneCount)throw Error('Missing '+name);
  const g=w.geo,mesh=new T.BufferGeometry(),p=new Float32Array(3*g.n);
  const q=new Uint16Array(bytes,...g.p);
  for(let i=0;i<g.n;i++)for(let k=0;k<3;k++)p[i*3+k]=g.mn[k]+q[i*4+k]*g.s[k]/65535;
  mesh.setAttribute('position',new T.BufferAttribute(p,3));
  mesh.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes,...g.nn),4,true));
  mesh.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bytes,...g.u),2,true));
  mesh.setIndex(new T.BufferAttribute(new Uint16Array(bytes,...g.lod[0]),1));
  mesh.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(bytes,...w.j),4));
  mesh.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(bytes,...w.w),4,true));
  const [map,normalMap]=pictures.map(source=>{
    const t=new T.Texture();
    t.source=source;t.flipY=false;t.anisotropy=4;
    return t;
  });
  map.colorSpace=T.SRGBColorSpace;
  map.needsUpdate=normalMap.needsUpdate=true;
  const mat=new T.MeshStandardMaterial({map,normalMap,roughness:.78,alphaTest:.42,side:T.DoubleSide});
  if(who.dye||who.grey)wardrobe(mat,who);
  const motion=bodyMotion(builds[who.build],who.style);
  const {walk,idle}=h.clips,frames=Math.max(walk[0]+walk[1],idle[0]+idle[1])+1;
  const pose=Float32Array.from(new Uint16Array(bytes,w.anim[0],frames*boneCount*12),T.DataUtils.fromHalfFloat);
  motion.load({pose,walk,idle,seconds:h.dur.idle,step:w.step});
  return {mesh,mat,motion,files};
}

// Dyed cloth keeps its folds and prints. Skin is left alone by its hue,
// since arms and sleeves share one part of the picture.
function wardrobe(mat,{dye,grey}){
  const {boxes:[box,sleeves],colour}=dye??{boxes:[[1,1,0,0],[1,1,0,0]],colour:[0,0,0]};
  mat.customProgramCacheKey=()=>'resident-cloth';
  mat.onBeforeCompile=s=>{
    s.uniforms.clothBox={value:new T.Vector4(...box)};
    s.uniforms.sleeveBox={value:new T.Vector4(...sleeves)};
    s.uniforms.clothDye={value:new T.Vector3(...colour)};
    s.uniforms.greyHair={value:grey};
    s.fragmentShader='uniform vec4 clothBox,sleeveBox;uniform vec3 clothDye;uniform float greyHair;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {
        vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.25,.65,.1));
        float skin=smoothstep(1.25,1.6,c.r/max(c.b,.002))*smoothstep(.06,.12,c.r);
        vec2 a=step(clothBox.xy,vMapUv)*step(vMapUv,clothBox.zw),b=step(sleeveBox.xy,vMapUv)*step(vMapUv,sleeveBox.zw);
        diffuseColor.rgb=mix(c,clothDye*min(1.3,.55+l*9.),max(a.x*a.y,b.x*b.y)*(1.-skin));
        // Hair is the darkest part of the head half of the picture.
        float hair=step(.5,vMapUv.x)*(1.-smoothstep(.02,.07,l))*greyHair;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.29,.28)+l*4.,hair);
      }`);
  };
}

// One draw for the canvas sling. The piping follows the curved outer
// pocket. Both sections of the strap meet over the left shoulder.
function satchel(){
  const list=[],navy='#172b34',teal='#236061',zip='#101c22',trim='#829591',orange='#fe8829';
  function panel(x,y,z,w,h,d,c,r=0){
    const m=new T.Matrix4().makeRotationZ(r).setPosition(x,y,z);
    list.push([new T.BoxGeometry(w,h,d),m,c]);
  }
  function cord(points,r,c){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    list.push([new T.TubeGeometry(curve,24,r,7),null,c]);
  }
  const strap=[[-.118,1.27,-.171],[-.14,1.46,-.114],[-.13,1.531,-.014],
    [-.116,1.484,.093],[-.075,1.376,.144],[.036,1.239,.16],[.153,1.125,.096],
    [.185,1.102,-.022],[.127,1.098,-.151]];
  for(const dx of [-.013,0,.013])cord(strap.map(([x,y,z])=>[x+dx,y,z]),.011,navy);
  cord(strap.map(([x,y,z])=>[x+.019,y,z+.006]),.003,trim);
  panel(-.058,1.352,.157,.074,.045,.017,zip,.665);
  panel(-.058,1.352,.166,.048,.014,.006,trim,.665);
  // Horizontal ribs with shrinking corners give the main pouch a soft edge.
  for(let i=-6;i<=6;i++){
    const t=Math.max(0,Math.abs(i)-4);
    panel(.004,1.185+i*.021,-.154,.287-.012*t*t,.024,.109-.01*t*t,navy);
  }
  panel(.004,1.15,-.212,.252,.147,.035,teal);
  panel(.004,1.216,-.233,.256,.012,.011,zip);
  cord([[-.126,1.217,-.232],[-.126,1.097,-.23],[-.108,1.077,-.23],[.11,1.077,-.23],
    [.13,1.097,-.23],[.13,1.217,-.232]],.003,trim);
  panel(-.081,1.215,-.24,.022,.013,.007,trim);
  panel(-.086,1.193,-.243,.012,.041,.008,orange,-.24);
  panel(.073,1.126,-.231,.059,.033,.005,navy);
  for(let i=0;i<3;i++)panel(.059+i*.014,1.126,-.235,.009,.017,.003,i===2?orange:'#dee8cd',.36);
  panel(.006,1.289,-.206,.235,.009,.009,zip);
  panel(.086,1.28,-.212,.016,.031,.01,orange,.16);
  return new T.Mesh(merge(list,true),new T.MeshStandardMaterial({vertexColors:true,roughness:.84}));
}

// A small articulated stand-in is immediately playable offline. Its bind
// pose and shirt colour match the packed model, as do its joint numbers.
function proxy(){
  const list=[],joints=[],shirt='#c73634',dark='#17232a',skin='#be8662';
  const ball=new T.SphereGeometry(1,10,8);
  function part(j,c,x,y,z,a,b,d,r=0){
    const m=new T.Matrix4().makeRotationZ(r).scale(new T.Vector3(a,b,d)).setPosition(x,y,z);
    list.push([ball,m,c]);joints.push(j);
  }
  part(0,dark,0,.87,0,.184,.141,.139);
  part(2,shirt,0,1.18,0,.204,.386,.156);
  part(4,skin,0,1.56,0,.074,.12,.08);
  part(5,skin,0,1.669,.019,.101,.134,.111);
  part(5,'#1e191a',0,1.744,-.009,.111,.091,.128);
  part(5,skin,0,1.658,.126,.018,.028,.018);
  part(5,'#57322f',0,1.62,.119,.027,.004,.004);
  for(const s of [-1,1]){
    const a=s>0?7:11,l=s>0?14:18;
    part(5,dark,.04*s,1.683,.12,.012,.007,.006);
    part(5,skin,.097*s,1.666,.01,.018,.031,.017);
    part(a,shirt,.26*s,1.349,-.022,.092,.16,.108,.82*s);
    part(a,skin,.354*s,1.269,-.021,.061,.134,.06,.82*s);
    part(a+1,skin,.493*s,1.134,.016,.052,.158,.063,.79*s);
    part(a+1,skin,.562*s,1.055,.059,.045,.071,.046,.68*s);
    part(a+2,skin,.606*s,.995,.085,.048,.102,.052,.68*s);
    part(l,dark,.102*s,.691,.024,.096,.276,.106);
    part(l+1,dark,.108*s,.3,.023,.073,.255,.076);
    part(l+2,'#f4ecd4',.117*s,.034,.048,.071,.033,.158);
    part(l+2,'#273745',.117*s,.081,.038,.071,.066,.148);
  }
  const g=merge(list,true),n=g.attributes.position.count;
  const ids=new Uint8Array(n*4),weights=new Uint8Array(n*4);
  for(let i=0;i<n;i++){ids[i*4]=joints[Math.floor(i/ball.attributes.position.count)];weights[i*4]=255}
  g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true));
  return new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true}));
}

function shadow(){
  const n=48,p=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
    const x=2*((i%n+.5)/n)-1,z=2*((Math.floor(i/n)+.5)/n)-1;
    p[4*i+3]=Math.round(255*Math.max(0,1-x*x-z*z)**2);
  }
  const tex=new T.DataTexture(p,n,n);
  tex.magFilter=tex.minFilter=T.LinearFilter;
  tex.needsUpdate=true;
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-2,polygonOffsetUnits:-1});
  const mesh=new T.Mesh(new T.PlaneGeometry(.85,1.09).rotateX(-Math.PI/2),mat);
  mesh.position.y=.016;
  return mesh;
}

// dressed({mesh,mat}) hears about each figure once it is on screen and may
// return a function to call before that figure is freed.
export function createWalker(W,ready=()=>true,readPeople=peopleSource(),dressed=()=>{},id=savedResident(),remember=true){
  const root=new T.Group(),rig=new T.Group(),body=proxy(),shade=shadow();
  root.name='Walker';
  const bones=Array.from({length:boneCount},()=>new T.Bone());
  const skeleton=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
  for(const b of bones)b.matrixAutoUpdate=false;
  body.bind(skeleton,new T.Matrix4());
  body.frustumCulled=false;body.receiveShadow=true;
  rig.add(...bones,body);
  root.add(rig,shade);
  let who=resident(id),shown=who,bag=null,model=null,started=false,closed=false,ticket=0;
  let motion=bodyMotion(builds.man),waiting=[],solid=true,slopeX=0,slopeZ=0,act=null;
  const spin=new T.Matrix4();
  const input={x:0,z:0,yaw:0,distance:0,scale:.94,motion:null,act:null,slopeX:0,slopeZ:0,gaze:0};
  rig.scale.setScalar(input.scale);
  function free(g,m){g.dispose();m.map?.dispose();m.normalMap?.dispose();m.dispose()}
  function strip(){
    model?.undress?.();
    free(body.geometry,body.material);
    if(model)for(const f of model.files)dropPicture(f);
  }
  // The bag was cut for one body. Nobody else wears it.
  function dress(person){
    if(person.satchel===!!bag)return;
    if(bag){bag.removeFromParent();free(bag.geometry,bag.material);bag=null;return}
    bag=satchel();bag.matrixAutoUpdate=false;bag.frustumCulled=false;bag.receiveShadow=true;
    rig.add(bag);
  }
  async function load(){
    started=true;
    const mine=++ticket,person=who,done=waiting;
    waiting=[];
    try{
      const next=await loadPerson(person,readPeople);
      if(closed||mine!==ticket){
        free(next.mesh,next.mat);
        for(const f of next.files)dropPicture(f);
        for(const {resolve} of done)resolve(false);
        return;
      }
      strip();
      model=next;motion=next.motion;shown=person;solid=true;
      body.geometry=next.mesh;body.material=next.mat;
      input.scale=person.scale;rig.scale.setScalar(person.scale);
      dress(person);
      draw(0);
      model.undress=dressed(next);
      for(const {resolve} of done)resolve(true);
    }catch(e){
      console.warn('Using the built-in walker',e);
      // Keep whoever is on screen. Another choice starts a new load.
      if(mine===ticket&&model)who=shown;
      for(const {resolve} of done)resolve(false);
    }
  }
  // Resolves true once the person is on screen. Before the game is ready
  // the choice is only noted, and the first visible step loads it.
  function setResident(id){
    const next=resident(id);
    if(remember)saveResident(next.id);
    if(closed)return Promise.resolve(false);
    if(model&&next===shown){
      who=next;ticket++;
      return Promise.resolve(true);
    }
    who=next;
    const p=new Promise(resolve=>waiting.push({resolve}));
    if(started||ready()&&typeof Image!=='undefined')load();
    return p;
  }
  function draw(dt){
    const pose=motion.update(dt,input);
    for(let j=0;j<boneCount;j++){
      bones[j].matrix.fromArray(pose,j*16);bones[j].matrixWorldNeedsUpdate=true;
    }
    if(bag){
      const wobble=.025*motion.moving*Math.sin(motion.phase*2*Math.PI-.7);
      bag.matrix.fromArray(pose,32).multiply(spin.makeRotationZ(wobble).setPosition(wobble*1.4,0,0));
      bag.matrixWorldNeedsUpdate=true;
    }
  }
  function look(m,opacity){
    const fade=opacity<.998;
    if(fade===solid){
      m.material.transparent=fade;
      // Cull the far side of the face during the camera push-in.
      if(model&&m===body)m.material.side=fade?T.FrontSide:T.DoubleSide;
      m.material.needsUpdate=true;
    }
    m.material.opacity=opacity;m.castShadow=opacity>.5;
  }
  // state is the mover's own record, {air,vy,landed,lean,wind}, if any.
  function update(x,y,z,heading,distance,dt,opacity=1,state=null){
    if(closed)return;
    if(act){x=act.x;y=act.y;z=act.z;heading=act.h;distance=act.distance;opacity*=act.fade??1}
    root.position.set(x,y,z);
    root.rotation.y=Math.PI-heading;
    opacity=clamp(opacity);
    rig.visible=opacity>.005;
    if(!started&&rig.visible&&ready()&&typeof Image!=='undefined')load();
    slopeX=slopeZ=0;
    let dx=0,dz=0;
    if(W?.ground){
      const a=root.rotation.y,c=Math.cos(a),s=Math.sin(a);
      dx=(W.ground(x+.3,z)-W.ground(x-.3,z))/.6;dz=(W.ground(x,z+.3)-W.ground(x,z-.3))/.6;
      const u=dx*c-dz*s,v=dx*s+dz*c;
      // Fit the shoes only to the terrain they are standing on, not to
      // the hill under a floor, a stair or a bridge.
      if(Math.abs(W.ground(x,z)-y)<.13&&Math.abs(u)<.4&&Math.abs(v)<.4){slopeX=u;slopeZ=v}
    }
    input.x=x;input.z=z;input.yaw=root.rotation.y;input.distance=distance;input.motion=act?null:state;
    input.act=act;input.slopeX+=(slopeX-input.slopeX)*(1-Math.exp(-dt*12));
    input.slopeZ+=(slopeZ-input.slopeZ)*(1-Math.exp(-dt*12));
    shade.rotation.z=Math.atan(input.slopeX);shade.rotation.x=-Math.atan(input.slopeZ);
    draw(dt);
    shade.visible=rig.visible;
    if(!rig.visible)return;
    look(body,opacity);if(bag)look(bag,opacity);
    solid=opacity>=.998;
    if(model)body.material.alphaTest=.42*opacity;
    // The contact shade stays on the ground below a jump.
    const up=state?.air&&W?.ground?Math.max(0,y-W.ground(x,z)):0;
    shade.position.y=.016-(up<2.5?up:0);
    shade.material.opacity=.47*opacity*(1-motion.running*.23)*(act?act.shade??1:1)*(up<2.5?1-up*.3:0);
  }
  dress(who.satchel?who:resident('mum'));
  draw(0);
  function dispose(){
    if(closed)return;
    closed=true;root.removeFromParent();
    strip();free(shade.geometry,shade.material);
    if(bag)free(bag.geometry,bag.material);
    for(const {resolve} of waiting)resolve(false);
    skeleton.dispose();model=null;
  }
  return {root,body,update,dispose,setResident,
    // A pose held by boarding.js, or null to walk again.
    set act(a){if(act&&!a)motion.reset();act=a},get act(){return act},
    // Turn of the head in radians, positive to the left.
    set gaze(a){input.gaze=a},
    get id(){return who.id},get resident(){return who},get loaded(){return model?shown.id:null},
    get motion(){return motion},get scale(){return input.scale},
    get steps(){return motion.steps},get stepLength(){return motion.stride/2}};
}
