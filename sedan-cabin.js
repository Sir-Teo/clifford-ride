// Left-hand driving position. The vehicle is an original game asset.
// Distances are in metres relative to the eye, -Z forward, +X right.
import * as T from './lib/three.module.min.js';
import {streetName} from './explore-places.js';
import {streetStops} from './campus-street.js';
import {driveMix} from './traffic-sound.js';

const pi=Math.PI,rad=pi/180;
const dark='#141c23',rim='#293339',soft='#364148',edge='#78878b',chrome='#aebabb',mint='#51b5ad';
const up=new T.Vector3(0,1,0);
const v=(x,y,z)=>new T.Vector3(x,y,z);

// Bake each rigid assembly into one draw. Retain a separate transform
// for the steering rack, both needles and the two moving wiper arms.
function assembly(parent,name,material,make){
  const pos=[],norm=[],tint=[],index=[],q=new T.Quaternion(),a=v(0,0,0);
  function add(geo,centre,rotation,c){
    const base=pos.length/3,col=new T.Color(c),{position,normal}=geo.attributes;
    for(let i=0;i<position.count;i++){
      a.fromBufferAttribute(position,i).applyQuaternion(rotation).add(centre);
      pos.push(a.x,a.y,a.z);
      a.fromBufferAttribute(normal,i).applyQuaternion(rotation);
      norm.push(a.x,a.y,a.z);tint.push(col.r,col.g,col.b);
    }
    for(const i of geo.index.array)index.push(base+i);
    geo.dispose();
  }
  function box(x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
    add(new T.BoxGeometry(w,h,d),v(x,y,z),q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),col);
  }
  function strut(from,to,w,d,col){
    const diff=to.clone().sub(from);
    add(new T.BoxGeometry(w,diff.length(),d),from.clone().lerp(to,.5),
      q.setFromUnitVectors(up,diff.normalize()),col);
  }
  function ring(x,y,z,r,t,col,start=0,arc=2*pi){
    add(new T.TorusGeometry(r,t,10,Math.max(5,Math.round(arc*14)),arc),
      v(x,y,z),q.setFromAxisAngle(v(0,0,1),start),col);
  }
  function hub(x,y,z,r,d,col){
    add(new T.CylinderGeometry(r,r,d,32),v(x,y,z),q.setFromAxisAngle(v(1,0,0),pi/2),col);
  }
  make({box,strut,ring,hub});
  const geo=new T.BufferGeometry();
  for(const [name,values] of [['position',pos],['normal',norm],['color',tint]])
    geo.setAttribute(name,new T.Float32BufferAttribute(values,3));
  geo.setIndex(index);
  const obj=new T.Mesh(geo,material);
  obj.name=name;
  parent.add(obj);
  return obj;
}

function instruments(parent){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=384;
  const g=canvas.getContext('2d'),cx=512,cy=192;
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(.4,.15),new T.MeshBasicMaterial({map}));
  face.position.set(0,-.381,-.766);
  face.name='Tachometer and speedometer';
  parent.add(face);
  const sweep=t=>(-131+262*t)*rad;
  const label=(str,x,y,px,c)=>{
    g.font='600 '+px+'px system-ui, sans-serif';
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y);
  };
  g.fillStyle='#071219';g.fillRect(0,0,1024,384);
  for(const side of [-1,1]){
    const x=cx+side*305;
    const shade=g.createRadialGradient(x,cy,19,x,cy,181);
    shade.addColorStop(0,'#183337');shade.addColorStop(.82,'#0e1d24');shade.addColorStop(1,'#263c44');
    g.beginPath();g.arc(x,cy,178,0,2*pi);g.fillStyle=shade;g.fill();
    for(let i=0;i<=40;i++){
      const angle=sweep(i/40),s=Math.sin(angle),c=-Math.cos(angle),m=i%5===0;
      const r=m?139:155,color=i>=34&&side<0?'#ff704d':m?'#fff9e1':'#8ac3c4';
      g.strokeStyle=color;g.lineWidth=m?6:2.5;g.beginPath();
      g.moveTo(x+171*s,cy+171*c);g.lineTo(x+r*s,cy+r*c);g.stroke();
      if(m)label(side<0?i/5:i*2,x+116*s,cy+116*c,27,color);
    }
    label(side<0?'×1000':'km/h',x,cy+90,21,'#94d9ce');
  }
  const needleMat=new T.MeshBasicMaterial({vertexColors:true});
  const needles=[-1,1].map(s=>{
    const n=assembly(parent,s<0?'Engine speed':'Road speed',needleMat,({box,hub})=>{
      box(0,.026,0,.00245,.068,.001,'#ff683a');
      hub(0,0,.001,.007,.003,'#aebcbc');
      hub(0,0,.003,.005,.002,'#161f24');
    });
    n.position.set(s*305/2560,-.381,-.763);
    return n;
  });
  let previous='';
  return (car,flash)=>{
    needles[0].rotation.z=-sweep(Math.min(1,driveMix(car,0).motor/310));
    needles[1].rotation.z=-sweep(Math.min(1,Math.abs(car.v)*3.6/80));
    const speed=Math.round(Math.abs(car.v)*3.6),gear=car.v<0?'R':'D';
    const key=[speed,gear,flash,car.brake].join('/');
    if(previous===key)return;
    previous=key;
    g.fillStyle='#071219';g.fillRect(399,0,226,384);
    label(speed,cx,151,107,'#f7ffff');
    label('km/h',cx,216,27,'#91bfc1');
    label(gear,cx,52,47,gear==='R'?'#ffd587':'#92ffe2');
    for(const s of [-1,1])label(s<0?'◀':'▶',cx+70*s,45,35,flash===-s?'#46ffae':'#223e40');
    if(car.brake)label('●',cx+71,291,27,'#ff593d');
    map.needsUpdate=true;
  };
}

// Pendulum motion slows at both ends of the stroke. The blades finish a
// cycle and park together when the player turns off the rain.
export function wiperStep(phase,rain,dt){
  if(rain<.06&&phase===0)return 0;
  const t=phase+dt*(.56+.41*rain);
  return t>=1&&rain<.06?0:t%1;
}
export function createCabin(scene){
  const root=new T.Group();
  root.name='Driver seat';
  root.visible=false;
  const trim=new T.MeshLambertMaterial({vertexColors:true,emissive:0x050709});
  const lamps=new T.MeshBasicMaterial({vertexColors:true});
  assembly(root,'Windscreen, bonnet and dash',trim,({box,strut,ring,hub})=>{
    // Sloping hood and pressed-in edges of the two wings.
    box(.355,-.48,-1.62,1.79,.069,1.341,'#197e82',-.104);
    for(const sign of [-1,1]){
      const x=.355+sign*.816;
      box(x,-.451,-1.63,.132,.069,1.282,'#209398',-.113);
      box(x-sign*.082,-.451,-1.63,.009,.014,1.21,'#0d4b57',-.104);
      const top=v(x,.238,-.402),foot=v(x+sign*.043,-.335,-1.15);
      strut(top,foot,.082,.092,dark);
      strut(top.clone().add(v(-sign*.045,0,0)),foot.clone().add(v(-sign*.045,0,0)),.038,.094,'#777a78');
      strut(v(x,.238,-.41),v(x,.238,1.45),.098,.095,'#787e80');
      box(x,-.556,.051,.148,.433,2.2,rim);
      box(x,-.333,.051,.139,.033,2.18,dark);
      box(x-sign*.074,-.421,-.22,.016,.011,1.566,chrome);
      box(x-sign*.058,.01,.56,.09,.57,.143,dark);
    }
    box(.355,.285,.086,1.7,.103,1.013,'#757977');
    box(.355,.226,-.428,1.674,.033,.073,dark);
    // The upper shelf stops behind the gauges, leaving room for the
    // steering column to turn clear of the fascia.
    box(.355,-.565,-.987,1.691,.462,.336,dark);
    box(.355,-.343,-.987,1.694,.039,.338,rim,.026);
    box(.355,-.637,-.699,1.686,.345,.231,dark);
    for(const [x,width] of [[-.35,.238],[.713,.956]]){
      box(x,-.548,-.766,width,.409,.281,rim);
      box(x,-.338,-.783,width,.042,.309,soft,.052);
      if(x<0)box(x,-.37,-.592,width,.021,.021,dark);
      box(x,-.486,-.577,width,.052,.058,dark);
      box(x,-.457,-.548,width,.005,.017,edge);
    }
    for(const x of [-.344,.668,1.065]){
      box(x,-.396,-.592,.175,.109,.049,edge);
      box(x,-.396,-.566,.164,.095,.018,'#0b1217');
      for(let j=-2;j<=2;j++)box(x,-.396+j*.016,-.55,.149,.004,.016,soft);
      box(x,-.391,-.539,.034,.009,.008,chrome);
    }
    box(.394,-.335,-.633,.306,.184,.054,dark);
    box(.394,-.335,-.603,.299,.163,.011,edge);
    box(.394,-.335,-.597,.295,.159,.008,'#070e13');
    for(const s of [-1,1]){
      hub(.394+s*.109,-.497,-.557,.028,.043,edge);
      hub(.394+s*.109,-.497,-.535,.024,.012,dark);
      ring(.394+s*.109,-.497,-.529,.017,.001,chrome);
    }
    for(let j=-2;j<=2;j++)box(.394+j*.031,-.498,-.539,.026,.019,.025,soft);
    // A recessed gauge binnacle and two satin rings.
    box(0,-.381,-.811,.453,.19,.081,dark);
    box(0,-.264,-.775,.402,.029,.133,rim,-.076);
    box(0,-.246,-.773,.346,.016,.112,soft,-.076);
    for(const s of [-1,1]){
      box(s*.215,-.357,-.78,.021,.202,.142,rim,0,0,s*.245);
      ring(s*305/2560,-.381,-.763,.071,.0038,chrome);
      box(.137*s,-.36,-.601,.147,.014,.015,dark,0,0,s*.117);
      box(.206*s,-.352,-.601,.057,.021,.024,rim,0,0,s*.117);
    }
  });
  assembly(root,'Dash light strip',lamps,({box})=>{
    for(const [x,w] of [[-.35,.201],[.855,.587]])
      box(x,-.451,-.547,w,.0031,.004,mint);
  });
  const column=new T.Group();column.position.set(0,-.36,-.51);column.rotation.x=-.305;
  root.add(column);
  const wheel=assembly(column,'Steering wheel',trim,({box,ring,hub})=>{
    ring(0,0,0,.177,.0165,dark);
    ring(0,0,.003,.161,.0029,soft);
    ring(0,0,0,.177,.0169,mint,pi*.483,pi*.034);
    hub(0,0,-.058,.041,.093,dark);
    for(const s of [-1,1]){
      box(.111*s,-.004,0,.114,.041,.025,rim,0,0,.087*s);
      box(.114*s,-.022,.012,.11,.006,.01,chrome,0,0,.087*s);
      for(let j=0;j<3;j++)box((.084+j*.018)*s,-.004,.016,.014,.021,.008,dark);
      box(.1*s,-.004,.021,.008,.002,.002,chrome);
      box(.024*s,-.104,0,.021,.131,.02,soft,0,0,-.18*s);
      box(.031*s,-.104,.011,.005,.122,.01,chrome,0,0,-.18*s);
    }
    hub(0,0,.007,.076,.049,rim);
    hub(0,0,.028,.065,.017,dark);
    ring(0,0,.037,.022,.002,edge);
    for(const s of [-1,1])box(.007*s,0,.039,.003,.021,.004,chrome,0,0,-.69*s);
  });
  const paint=instruments(root);
  const pivots=[.281,1.031].map(x=>{
    const pivot=new T.Group();
    pivot.position.set(x,-.425,-1.193);pivot.rotation.x=.854;
    const arm=assembly(pivot,'Wiper blade',trim,({box,strut})=>{
      strut(v(0,0,0),v(-.281,.116,0),.012,.012,dark);
      strut(v(-.281,.116,0),v(-.503,.126,0),.018,.016,rim);
      box(-.499,.125,-.011,.531,.008,.011,'#132028');
      box(-.499,.129,.003,.272,.008,.013,dark);
    });
    root.add(pivot);
    return arm;
  });
  scene.add(root);
  const directions=roadDisplay(root);
  let phase=0;
  const eye=v(-.355,1.247,-.05),angles=new T.Euler();
  function frame(car,flash,view,P,Q,rain,dt,road,zh){
    root.visible=true;
    root.rotation.set(car.pitch,-car.h,-car.bank,'YXZ');
    root.position.copy(eye).applyQuaternion(root.quaternion);
    root.position.x+=car.x;root.position.y+=car.y;root.position.z+=car.z;
    P.copy(root.position);
    Q.setFromEuler(angles.set(-view.down,-view.turn,0,'YXZ')).premultiply(root.quaternion);
    wheel.rotation.z=-Math.atan(2.7*car.steer)*5.4;
    paint(car,flash);
    directions(car,road,zh);
    phase=wiperStep(phase,rain,dt);
    for(const blade of pivots)blade.rotation.z=-.633*(1-Math.cos(phase*pi*2));
  }
  return {root,frame};
}

// Ahead on 学院路, give the distance to the next landmark. Elsewhere
// show the current street and heading without inventing directions.
export function nextStop(car,road){
  const forward=-Math.cos(car.h);
  if(road!==192||Math.abs(forward)<.68)return;
  let nearest,delta=Infinity;
  for(const stop of streetStops){
    const d=(stop.z-car.z)*Math.sign(forward);
    if(d>=-2.3&&d<delta){nearest=stop;delta=d}
  }
  return nearest&&{stop:nearest,distance:Math.round(Math.max(0,delta))};
}
function roadDisplay(parent){
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=384;
  const g=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const screen=new T.Mesh(new T.PlaneGeometry(.277,.1385),new T.MeshBasicMaterial({map}));
  screen.position.set(.394,-.335,-.591);screen.name='Road display';
  parent.add(screen);
  let previous='';
  return (car,road,zh)=>{
    const point=nextStop(car,road?.i),octant=(Math.round(car.h*4/pi)%8+8)%8;
    const direction=(zh?['北','东北','东','东南','南','西南','西','西北']:['N','NE','E','SE','S','SW','W','NW'])[octant];
    const street=road?.i===192?(zh?'学院路':'Xueyuan Road'):road?.n?(zh?road.n:streetName(road.n)):(zh?'祈福新邨':'Clifford Estates');
    const title=point?point.stop[zh?'zh':'en']:street;
    const key=[street,title,direction,point?.distance].join('/');
    if(key===previous)return;
    previous=key;
    const gradient=g.createLinearGradient(0,0,768,380);
    gradient.addColorStop(0,'#163639');gradient.addColorStop(1,'#061923');
    g.fillStyle=gradient;g.fillRect(0,0,768,384);
    g.fillStyle='#8de2c9';g.font='600 53px system-ui';g.textAlign='left';
    g.fillText(point?street:(zh?'驾驶方向':'Heading'),49,82,503);
    g.textAlign='right';g.fillText(direction,711,82);
    g.fillStyle='#41615f';g.fillRect(48,123,664,4);
    g.textAlign='left';g.fillStyle='#f5f5e6';g.font='600 81px system-ui';g.fillText(title,45,230,684);
    g.fillStyle='#9edcca';g.font='500 60px system-ui';
    g.fillText(point&&point.distance===0?(zh?'已到达':'Here'):point?(zh?'前方 '+point.distance+' 米':point.distance+' m ahead'):'◆  Clifford Ride',48,325);
    map.needsUpdate=true;
  };
}
