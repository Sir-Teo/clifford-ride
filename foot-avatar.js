// The person being played. One skinned mesh in one draw, posed on the CPU
// so Three's shadow pass sees the same body as the camera.
// body-motion.js works out the pose, residents.js says who it is.
// See models/ROCKETBOX-LICENSE.txt.
import * as T from './lib/three.module.min.js';
import {loadPicture,dropPicture} from './texture-copies.js';
import {fetchAsset} from './loading.js';
import {readMesh,unrollMotion,unzip,playerPaint} from './folk.js';
import {merge} from './models.js';
import {litWithPlayer} from './figure-light.js';
import {bodyMotion,builds,boneCount} from './body-motion.js';
import {profile} from './walk.js';
import {resident,savedResident,saveResident} from './residents.js';

const BONES=boneCount,clamp=x=>Math.min(1,Math.max(0,x));

const base='./models/folk/',seats={man:'m',woman:'f',child:'m'},CHILD=.79;
// Who is who in the crowd's pack: eye centres and mesh sizes.
let steps;
const readSteps=()=>steps??=fetchAsset(base+'steps.bin',unzip).then(async bytes=>{
  const view=new DataView(bytes.buffer,bytes.byteOffset),a=view.getUint32(0,true);
  const head=JSON.parse(new TextDecoder().decode(bytes.subarray(8,8+a)));
  return {head,...await unrollMotion(bytes,8+a,head)};
}).catch(error=>{steps=null;throw error});

// The same figure the crowd shows at arm's length, skinned here instead.
async function loadPerson(who,small){
  const name=who.model,near=small?'':'_near',files=[base+name+near+'.webp',base+name+near+'_n.jpg'];
  const [{head,data},bytes,...pictures]=await Promise.all([readSteps(),fetchAsset(base+name+'.bin',unzip),...files.map(loadPicture)]);
  const w=head.who[name],f=seats[who.build]==='f',child=who.build==='child';
  if(!w)throw Error('Missing '+name);
  const a=readMesh(bytes,0,...w.near),mesh=new T.BufferGeometry();
  if(child)for(let i=0,p=a.position.array;i<p.length;i++)p[i]*=CHILD;
  for(const [k,v] of [['position',a.position],['normal',a.normal],['uv',a.uv],['skinIndex',a.sj],['skinWeight',a.sw],['fx',a.fx]])mesh.setAttribute(k,v);
  mesh.setIndex(new T.BufferAttribute(a.index,1));
  const [map,normalMap]=pictures.map(source=>{
    const t=new T.Texture();
    t.source=source;t.flipY=false;t.anisotropy=8;
    return t;
  });
  map.colorSpace=T.SRGBColorSpace;
  map.needsUpdate=normalMap.needsUpdate=true;
  const mat=playerPaint({map,normalMap,nape:head.sets[f?'f':'m'].joints[5],eyes:w.eyes,scale:child?CHILD:1});
  const motion=bodyMotion(builds[who.build],who.style);
  // Walking and standing, out of the crowd's own rows.
  const {walk,idle}=head.sets.m.clips,frames=Math.max(walk[0]+walk[1],idle[0]+idle[1])+1,wide=BONES*12;
  const pose=new Float32Array(frames*wide);
  for(let i=0;i<frames;i++)for(let j=0;j<wide;j++)pose[i*wide+j]=T.DataUtils.fromHalfFloat(data[(i*2+f)*wide+j])*(child&&j%4===3?CHILD:1);
  motion.load({pose,walk,idle,seconds:idle[2],gait:profile(w.walk.travel.map(mm=>mm*(child?CHILD:1)),w.walk.height.map(mm=>mm*(child?CHILD:1)))});
  return {mesh,mat,motion,files};
}

// One draw for the canvas sling: a soft pouch, a webbing strap laid over the
// shirt it was fitted to, and piping round the outer pocket.
function satchel(cloth){
  const list=[],navy='#172b34',teal='#236061',zip='#101c22',trim='#829591',orange='#fe8829',V=T.Vector3;
  function panel(x,y,z,w,h,d,c,r=0,soft=0){
    const m=new T.Matrix4().makeRotationZ(r).setPosition(x,y,z),g=soft?new T.BoxGeometry(w,h,d,8,8,4):new T.BoxGeometry(w,h,d);
    if(soft){
      // Round every edge: shrink to an inner box and go out again evenly.
      const P=g.attributes.position,N=g.attributes.normal,p=new V(),q=new V(),f=(v,l)=>Math.min(l,Math.max(-l,v));
      for(let i=0;i<P.count;i++){
        p.fromBufferAttribute(P,i);q.set(f(p.x,w/2-soft),f(p.y,h/2-soft),f(p.z,d/2-Math.min(soft,d*.45)));
        p.sub(q).normalize();N.setXYZ(i,p.x,p.y,p.z);p.multiplyScalar(Math.min(soft,d*.45)).add(q);
        // A full pouch bellies out a little and sags.
        p.z-=.012*Math.cos(Math.PI*f(p.x/w,.5))*Math.cos(Math.PI*f(p.y/h+.12,.5));
        P.setXYZ(i,p.x,p.y,p.z);
      }
    }
    list.push([g,m,c]);
  }
  function cord(points,r,c){
    const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
    list.push([new T.TubeGeometry(curve,24,r,6),null,c]);
  }
  // Webbing lies flat: its broad side faces away from the spine.
  function facing(curve,u,p,t,o,s){
    curve.getPointAt(u,p);curve.getTangentAt(u,t);
    o.set(p.x*(p.y>1.45?.35:1),Math.max(0,p.y-1.44)*2.2,p.z+.01);o.addScaledVector(t,-o.dot(t)).normalize();s.crossVectors(t,o);
  }
  function web(curve,width,thick,c,shift=0,lift=0){
    const n=52,P=[],N=[],I=[],p=new V(),t=new V(),o=new V(),s=new V();
    for(let i=0;i<=n;i++){
      facing(curve,i/n,p,t,o,s);
      for(const [a,b] of [[-1,0],[-.8,1],[.8,1],[1,0]]){
        const q=p.clone().addScaledVector(s,shift+a*width/2).addScaledVector(o,lie[i]+lift+b*thick);P.push(q.x,q.y,q.z);
        q.copy(o).multiplyScalar(.5+b).addScaledVector(s,a*(1.2-b)).normalize();N.push(q.x,q.y,q.z);
      }
      if(i<n)for(let k=0;k<3;k++){const a=i*4+k;I.push(a,a+1,a+4,a+1,a+5,a+4)}
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);
    list.push([g,null,c]);
  }
  // Lay the strap on the shirt below it, so no fold cuts through its edge.
  function rest(curve){
    const n=52,p=new V(),t=new V(),o=new V(),s=new V(),q=new V(),high=new Float32Array(n+1);
    if(!cloth)return high;
    for(let i=0;i<=n;i++){
      facing(curve,i/n,p,t,o,s);let top=-.02;
      for(let k=0;k<cloth.count;k++){
        q.fromBufferAttribute(cloth,k).sub(p);
        if(Math.abs(q.x)>.06||Math.abs(q.y)>.06||Math.abs(q.z)>.06)continue;
        const h=q.dot(o);
        if(h>top&&h<.035&&Math.abs(q.dot(s))<.028&&Math.abs(q.dot(t))<.016)top=h;
      }
      high[i]=top+.0035;
    }
    const near=(a,i,d)=>a[Math.min(n,Math.max(0,i+d))],wide=high.map((v,i)=>Math.max(v,near(high,i,-1),near(high,i,1)));
    return wide.map((v,i)=>(near(wide,i,-2)+near(wide,i,-1)+v+near(wide,i,1)+near(wide,i,2))/5);
  }
  const strap=new T.CatmullRomCurve3([[-.118,1.27,-.166],[-.14,1.394,-.142],[-.15,1.478,-.12],[-.14,1.531,-.066],
    [-.13,1.53,-.004],[-.118,1.478,.066],[-.092,1.428,.098],[-.043,1.361,.12],[.017,1.254,.128],[.075,1.19,.125],
    [.152,1.124,.1],[.205,1.113,.037],[.197,1.1,-.036],[.178,1.1,-.098],[.127,1.098,-.151]].map(p=>new V(...p)));
  const lie=rest(strap);
  web(strap,.042,.005,navy);
  for(const k of [-1,1])web(strap,.0028,.0012,trim,k*.0155,.0045);
  panel(-.06,1.378,.124,.056,.036,.013,zip,.9,.005);
  panel(-.06,1.378,.132,.036,.011,.005,trim,.9);
  panel(.004,1.185,-.161,.292,.262,.112,navy,0,.034);
  panel(.004,1.148,-.219,.252,.15,.036,teal,0,.017);
  panel(.004,1.217,-.238,.244,.01,.009,zip);
  cord([[-.12,1.215,-.232],[-.122,1.1,-.233],[-.103,1.079,-.235],[.107,1.079,-.235],[.126,1.1,-.233],[.124,1.215,-.232]],.0028,trim);
  panel(-.081,1.217,-.244,.022,.012,.006,trim);
  panel(-.085,1.197,-.246,.011,.036,.006,orange,-.2,.0025);
  panel(.073,1.122,-.249,.059,.033,.004,navy);
  for(let i=0;i<3;i++)panel(.059+i*.014,1.122,-.252,.009,.017,.003,i===2?orange:'#dee8cd',.36);
  panel(.006,1.286,-.207,.225,.008,.008,zip);
  panel(.086,1.277,-.213,.014,.028,.008,orange,.16,.003);
  return new T.Mesh(merge(list,true),litWithPlayer(new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide})));
}

// Until somebody is dressed there is nobody to see. If their files never
// arrive, a plain figure cut from the crowd's distant level takes over.
function unseen(){
  const g=new T.BufferGeometry();
  for(const [k,n,A] of [['position',3,Float32Array],['normal',3,Float32Array],['skinIndex',4,Uint8Array],['skinWeight',4,Float32Array]])g.setAttribute(k,new T.BufferAttribute(new A(n*3),n));
  return new T.SkinnedMesh(g,litWithPlayer(new T.MeshStandardMaterial({vertexColors:true,roughness:.85})));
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
export function createWalker(W,ready=()=>true,small=false,dressed=()=>{},id=savedResident(),remember=true){
  const root=new T.Group(),rig=new T.Group(),body=unseen(),shade=shadow();
  root.name='Walker';
  const bones=Array.from({length:boneCount},()=>new T.Bone());
  const skeleton=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
  for(const b of bones)b.matrixAutoUpdate=false;
  body.bind(skeleton,new T.Matrix4());
  body.frustumCulled=false;body.receiveShadow=true;
  rig.add(...bones,body);
  root.add(rig,shade);
  let who=resident(id),shown=who,bag=null,model=null,started=false,closed=false,ticket=0;
  let motion=bodyMotion(builds.man),waiting=[],solid=true,slopeX=0,slopeZ=0,act=null,shownAt=0,plain=false,again=0;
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
  function dress(person,cloth){
    if(person.satchel===!!bag&&(!bag||bag.userData.fitted||!cloth))return;
    if(bag){bag.removeFromParent();free(bag.geometry,bag.material);bag=null;if(!person.satchel)return}
    bag=satchel(cloth);bag.userData.fitted=!!cloth;bag.matrixAutoUpdate=false;bag.frustumCulled=false;bag.receiveShadow=true;
    rig.add(bag);
  }
  async function load(){
    started=true;
    const mine=++ticket,person=who,done=waiting;
    waiting=[];
    try{
      const next=await loadPerson(person,small);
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
      dress(person,next.mesh.attributes.position);
      shownAt=0;
      draw(0);
      model.undress=dressed(next);
      for(const {resolve} of done)resolve(true);
    }catch(e){
      console.warn('Using the built-in walker',e);
      // Keep whoever is on screen. Another choice starts a new load.
      if(mine===ticket&&model)who=shown;
      else if(mine===ticket&&!plain){
        // Try again in a moment; meanwhile nobody is left without a body.
        plain=true;again=Date.now()+8000;started=false;
        import('./foot-figure.js').then(({figure})=>{if(!model&&!closed){body.geometry.dispose();body.geometry=figure(T)}},()=>{});
      }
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
    if(!started&&rig.visible&&Date.now()>again&&ready()&&typeof Image!=='undefined')load();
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
    // Newly dressed, they come into view over a third of a second.
    if(model||plain){shownAt=Math.min(1,shownAt+Math.max(dt,.001)*3);opacity*=shownAt}else opacity=0;
    if(model)body.material.userData.time.value+=dt;
    look(body,opacity);if(bag)look(bag,opacity);body.visible=opacity>.004;if(bag)bag.visible=body.visible;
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
