// The 绿怡花园 flyover at 02:25 resolves four roofs by the school and
// one in the next lane. These five positions also serve the everyday walk.
import * as T from './lib/three.module.min.js';
import {upperWestY} from './academy-site.js';
import {Buf,lin} from './mesh-buffer.js';
import {busPaint,GLASS,METAL,RUBBER} from './school-bus-finish.js';

import {busBays,graduationBay,halfWidth,halfLength} from './academy-west-plan.js';
export {busBays};

function occupied(bays,x,z,r){
  if(x<263||x>272||z< -286||z> -205)return false;
  for(const [u,v] of bays){
    const dx=Math.max(0,Math.abs(x-u)-halfWidth);
    const dz=Math.max(0,Math.abs(z-v)-halfLength);
    if(dx*dx+dz*dz<r*r)return true;
  }
  return false;
}

export function busContact(x,z,r,graduation){
  return occupied(graduation?graduationBay:busBays,x,z,r);
}

// At 02:03 in the graduation film a single yellow coach appears through
// trees southwest of the group. Use the north end of the old painted
// lane to keep it clear of both the gate walk and the west arcade.
export function graduationBus(scene){
  return schoolBusYard(scene,graduationBay,'Clifford school bus · 2019');
}
export function schoolBusYard(scene,bays=busBays,name='Clifford school buses · 2022'){
  let fleet;
  return {
    show(enable){
      if(enable&&!fleet){
        fleet=buildFleet(bays,name);
        scene.add(fleet);
      }
      if(fleet)fleet.visible=enable;
    },
    blocked(x,z,r){
      return !!fleet?.visible&&occupied(bays,x,z,r);
    }
  };
}

// One set of coloured faces, reused for either year and every parking bay.
// Positive x is the door side, negative z the projecting yellow bonnet.
let model;
function buildFleet(bays,name){
  const group=new T.Group(),pose=new T.Matrix4();
  group.name=name;
  group.position.y=upperWestY;
  model??=schoolBus();
  const {body,wheel,shade,paint,shadow}=model;
  function batch(geo,material,count){
    const m=new T.InstancedMesh(geo,material,bays.length*count);
    m.castShadow=m.receiveShadow=material===paint;
    group.add(m);
    return m;
  }
  const shell=batch(body,paint,1),tyres=batch(wheel,paint,4),contact=batch(shade,shadow,1);
  contact.renderOrder=1; // After the transparent parking surface from either approach.
  let k=0;
  bays.forEach(([x,z],i)=>{
    pose.makeTranslation(x,0,z);
    shell.setMatrixAt(i,pose);
    contact.setMatrixAt(i,pose);
    for(const s of [-1,1])for(const a of axles)
      tyres.setMatrixAt(k++,pose.makeRotationY(s<0?Math.PI:0).setPosition(x+s*1.222,.5,z+a));
  });
  return group;
}

const axles=[-4.52,3.05];
function schoolBus(){
  const yellow=0xffc032,gold=0xffda67,amber=0xdc891b,rubber=0x24252a,
    ink=0x171d23,glass=0x354d5a,sky=0x617986,alloy=0xb8bdb9,steel=0x54595b;
  // The finish of each face follows from its colour.
  const finish=c=>65535*(c===glass||c===sky||c===0x455e69?GLASS:
    c===alloy||c===steel?METAL:c===rubber||c===ink?RUBBER:1);
  const body=new Buf(false),wheel=new Buf(false),shade=new Buf(false);
  const uv=[[],[],[],[]],n=new T.Vector3(),v=new T.Vector3(),origin=new T.Vector3();
  function face(c,a,b,d,e,flip=false,fade,buf=body){
    n.fromArray(b).sub(origin.fromArray(a)).cross(v.fromArray(d).sub(origin)).normalize();
    if(flip)n.negate();
    buf.quad(a,b,d,e,n.toArray(),uv,lin(c),finish(c),fade);
  }
  function plane(p,flip=false){
    return (x,y,X,Y,c,t=0,fade)=>face(c,p(x,y,t),p(X,y,t),
      p(X,Y,t),p(x,Y,t),flip,fade);
  }
  // Horizontal sections give the roof rolled shoulders and inset corners.
  function ring(y,w,z,Z,r){
    return [[-w+r,y,z],[w-r,y,z],[w,y,z+r],[w,y,Z-r],
      [w-r,y,Z],[-w+r,y,Z],[-w,y,Z-r],[-w,y,z+r]];
  }
  function skin(a,b,c){
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      face(c,a[i],b[i],b[j],a[j]);
    }
    return b;
  }
  function cap(a,c){
    face(c,a[7],a[6],a[3],a[2]);
    face(c,a[0],a[7],a[2],a[1]);
    face(c,a[6],a[5],a[4],a[3]);
  }
  const belt=ring(1.14,1.21,-5.56,5.56,.17);
  skin(ring(.35,1.21,-5.56,5.56,.17),belt,yellow);
  skin(ring(.241,1,-5.27,5.28,.1),ring(.35,1,-5.27,5.28,.1),ink);
  // The hood tapers up to the much wider windscreen. Cap its two wings.
  face(gold,belt[0],belt[7],belt[2],belt[1]);
  face(yellow,belt[7],[-1.21,1.14,-4],[1.21,1.14,-4],belt[2]);
  cap(skin(ring(1.14,1.02,-5.53,-4,.18),ring(1.31,.85,-5.32,-4.03,.17),yellow),gold);
  const cab=ring(1.14,1.21,-4.18,5.56,.17);
  let roof=skin(cab,ring(2.84,1.21,-4.18,5.56,.17),yellow);
  roof=skin(roof,ring(3.02,1.145,-4.12,5.52,.19),yellow);
  roof=skin(roof,ring(3.125,.98,-4.04,5.44,.16),gold);
  cap(roof,yellow);
  // Low yellow equipment pack and two flush hatches, as seen from the air.
  // The street view shows daylight on a rounded cover above a dark seam.
  const mount=skin(ring(3.124,.895,-.918,2.78,.14),ring(3.17,.93,-.95,2.81,.16),steel);
  cap(skin(mount,ring(3.29,.81,-.74,2.65,.11),yellow),gold);
  const top=plane((x,z,t)=>[x,t,z],true);
  for(const z of [-2.98,4.05])top(-.47,z,.47,z+.7,0xedaa32,3.133);
  for(let j=0;j<5;j++)top(-.57,1.77+j*.123,.57,1.813+j*.123,0xeab454,3.298);

  const tint=[.53,.62,1,1],nose=plane((x,y,t)=>[x,y,-5.56-t],true);
  const back=plane((x,y,t)=>[x,y,5.56+t]);
  nose(-.62,.61,.62,1.105,ink,.008);
  for(let i=0;i<4;i++)nose(-.56,.66+i*.116,.56,.694+i*.116,steel,.016);
  for(const s of [-1,1]){
    const side=plane((z,y,t)=>[s*(1.21+t),y,z],s>0);
    const end=s>0?back:plane((x,y,t)=>[x,y,-4.18-t],true);
    // The street panorama shows dark divided glazing below the yellow
    // roof. Leave the recessed frame visible between panes and sliders.
    side(-3.995,1.64,5.38,2.761,ink,.006);
    for(let j=0;j<8;j++){
      if(j===0&&s>0)continue;
      const a=-3.935+j*1.164;
      side(a,1.697,a+1.107,2.39,glass,.011,tint);
      side(a,2.43,a+(j%2?.58:1.107),2.706,0x455e69,.011,tint);
      if(j%2)side(a+.616,2.43,a+1.107,2.706,glass,.011,tint);
    }
    const start=s>0?-2.72:-4;
    side(start,1.345,5.38,1.466,rubber,.008);
    side(start,.438,5.38,.497,amber,.007);
    for(const z of [-2.52,-.01,1.94,5.12])side(z,.92,z+.19,1,0xff7520,.009);
    // Curved dark wheel openings with an ochre lip over the tyres.
    for(const z of axles){
      side(z-.57,.35,z+.57,.5,ink,.009);
      const arc=(i,r)=>[s*1.225,.5+r*Math.sin(i*Math.PI/8),z+r*Math.cos(i*Math.PI/8)];
      // Fade the lip into the wheel well on one strip. The tyre edge
      // meets the dark end of the strip, just inside its 0.5 m radius.
      for(let i=0;i<8;i++)
        face(amber,arc(i,.615),arc(i+1,.615),arc(i+1,.48),arc(i,.48),s>0,[1,1,.026,.026]);
    }
    const y=s<0?1.27:1.62;
    end(-1.036,y,1.036,2.759,ink,.008);
    end(-.987,y+.06,.987,2.702,glass,.015,tint);
    end(-.987,2.485,.987,2.702,sky,.022,tint);
    if(s<0){
      end(-.025,1.32,.025,2.706,ink,.028);
      for(const x of [-.945,.077])end(x,1.458,x+.81,1.486,ink,.03);
    }else{
      end(-.738,.625,.738,1.379,amber,.01);
      for(let i=0;i<6;i++)end(-.695,.66+i*.116,.695,.718+i*.116,steel,.016);
    }
    const bumper=s<0?nose:end;
    bumper(-1.04,.35,1.04,.57,rubber,.017);
    bumper(-.254,.425,.254,.621,ink,.025);
    bumper(-.225,.45,.225,.6,0xffb624,.032);
    // Paired roof markers and stacked tail lights.
    for(const x of [-.936,-.747,.625,.814])end(x,2.768,x+.122,2.858,0xb73520,.009);
    const x=s*.831;
    nose(x-.176,.677,x+.176,1.01,rubber,.009);
    nose(x-.133,.725,x+.133,.886,0xfff5d1,.015);
    nose(x-.133,.899,x+.133,.968,0xff8c17,.015);
    back(.912*s-.109,.715,.912*s+.109,1.385,rubber,.009);
    for(let i=0;i<3;i++)back(.912*s-.085,.743+i*.212,.912*s+.085,.919+i*.212,i===2?0xff8622:0xb92a28,.016);
    // Slim mirror brackets with a reflective rear face above walking height.
    const m=1.445*s;
    for(const t of [-1,1]){
      const pane=plane((x,y,d)=>[x,y,-4.236+t*d],t<0);
      pane(Math.min(m,.941*s),2.648,Math.max(m,.941*s),2.705,ink,.04);
      pane(m-.102,2.19,m+.102,2.682,ink,.054);
      if(t>0)pane(m-.077,2.235,m+.077,2.646,alloy,.062);
    }
    side(-4.29,2.19,-4.182,2.682,ink,.337);
    for(const d of [-.269,-.221])side(-4.276,2.648,-4.144,2.705,ink,d);
  }
  const door=plane((z,y,t)=>[1.21+t,y,z],true);
  door(-3.995,.36,-2.759,2.75,ink,.014);
  for(const z of [-3.93,-3.353]){
    door(z,.656,z+.519,2.66,glass,.021,tint);
    door(z,1.291,z+.519,1.369,rubber,.029);
  }
  door(-3.941,.45,-2.815,.498,alloy,.021);
  // One tyre prototype for all twenty wheels. Include the dark inward disc
  // visible beneath the raised sill when approaching from the opposite side.
  const pt=(i,r,d)=>[d,r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6)];
  for(let i=0;i<12;i++){
    face(rubber,pt(i,.5,-.275),pt(i+1,.5,-.275),pt(i+1,.5,0),pt(i,.5,0),false,undefined,wheel);
    face(ink,pt(i,.5,0),pt(i+1,.5,0),pt(i+1,.306,.008),pt(i,.306,.008),false,undefined,wheel);
    face(alloy,pt(i,.306,.008),pt(i+1,.306,.008),pt(i+1,.219,.014),pt(i,.219,.014),false,undefined,wheel);
  }
  for(const [r,x,c] of [[.22,.014,steel],[.115,.017,alloy],[.5,-.275,ink]]){
    const a=wheel.nv;
    for(let i=0;i<12;i++){
      const tone=c===steel&&i%2?ink:c;
      const k=wheel.v(...pt(i,r,x),Math.sign(x),0,0,0,0,...lin(tone));
      wheel.C[k*4+3]=finish(tone);
    }
    for(let i=1;i<11;i++)wheel.tri(a,a+i,a+i+1);
  }
  // Fade to transparent at the edges without a texture.
  for(const [w,l,alpha] of [[1.085,5.32,.68],[1.665,5.91,0]]){
    for(const [x,z] of [[-w,-l],[-w,l],[w,l],[w,-l]]){
      const i=shade.v(x,.013,z,0,1,0,0,0,2,2,2);
      shade.C[i*4+3]=alpha*65535;
    }
  }
  shade.tri(0,1,2,0,2,3);
  for(let a=0;a<4;a++){
    const b=(a+1)%4;
    shade.tri(a,a+4,b+4,b+4,b,a);
  }
  return {body:body.geo(false),wheel:wheel.geo(false),shade:shade.geo(false),
    paint:busPaint(),
    shadow:new T.MeshBasicMaterial({color:0x030405,vertexColors:true,transparent:true,depthWrite:false})};
}
