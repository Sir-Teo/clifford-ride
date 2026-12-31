// The stone path and planted court between 2座 and 3座. The two
// entrances and the short approach by the hydrant meet on the curve.
import {courtPoint as point,trails,stepArm} from './horizon-fern-plan.js';
import {cuiyiHydrant} from './cuiyi-east.js';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]],edge=[.213,.207,.204];
const gravel=[[.48,.307,.119],[.512,.338,.136],[.587,.403,.152],[.521,.336,.106]];
const paving=[[.611,.536,.454],[.572,.489,.379],[.591,.526,.414],[.482,.483,.458],[.641,.571,.452]];
const angle=-Math.atan2(4.6,21.5);

export function fernPaving({ground,buf,walls,box}){
  const stone=buf('plain',1266,326);
  for(const {half,rows}of trails){
    const surface=(s,t,h=0)=>{
      const [x,z]=s.at(t);
      return [x,ground(x,z)+s.h+h,z];
    };
    const skirt=(a,b)=>{
      const x=b[0]-a[0],z=b[2]-a[2],l=Math.hypot(x,z);
      const toe=([x,y,z])=>[x,y-.293,z];
      stone.quad(a,b,toe(b),toe(a),[z/l,0,-x/l],uv,edge);
    };
    // Sample each paving corner once. The narrow transverse stone
    // joints meet the continuous edge strips just before a row ends.
    const row=i=>[-half,.093-half,-.26+.092*Math.sin(i*6.71),
      .243+.094*Math.cos(i*17.31),half-.093,half].map(t=>surface(rows[i],t));
    let a=row(0);
    for(let i=1;i<rows.length;i++){
      const b=row(i),joint=i%12===0;
      const cut=joint?b.map((p,k)=>p.map((v,j)=>v+.26*(a[k][j]-v))):b;
      for(let k=0;k<5;k++){
        const rim=k===0||k===4,q=rim?b:cut;
        stone.quad(a[k],a[k+1],q[k+1],q[k],up,uv,rim?edge:paving[(i*41+k*13)%5]);
      }
      if(joint)stone.quad(cut[1],cut[4],b[4],b[1],up,uv,edge);
      skirt(b[0],a[0]);
      skirt(a[5],b[5]);
      a=b;
    }
    if(rows.at(-1).h<.19)skirt(a[5],a[0]);
  }
  // A single riser at the 3座 colonnade. The ring itself stays closed.
  const {p:[x,z],u,v,left,right}=stepArm.rows.at(-1);
  const at=(d,y,w,h,D,c)=>box('plain',x+v*d,y,z-u*d,w,h,D,c,Math.atan2(-v,u));
  at(.151,22.289,1.469,.603,.356,'#c8b699');
  at(.151,22.865,1.491,.054,.364,'#deceb7');
  at(-.017,22.801,1.482,.03,.014,'#7e6e53');
  walls.push([...left,...right]);
}

function gardenBed(W){
  const {buf,ground,box,cyl,walls}=W,stone=buf('plain',...point(1.372,6.963));
  const surface=(u,d,h)=>{
    const [x,z]=point(u,d);
    return [x,ground(x,z)+h,z];
  };
  // Shallow ochre gravel oval with irregular dark stones and a pale
  // slab at its southern end. The colour comes from the aggregate.
  const at=(k,j)=>{
    const a=k*Math.PI/9,r=(j+.36)/4.36;
    return surface(1.729+r*(1.752+.097*Math.sin(3*a))*Math.cos(a),
      6.871+r*(2.524+.109*Math.cos(4*a))*Math.sin(a),.063-.007*j);
  };
  for(let k=0;k<18;k++){
    for(let j=0;j<4;j++)stone.quad(at(k,j),at(k,j+1),at(k+1,j+1),at(k+1,j),up,uv,gravel[(j+k*3)%4]);
    if(k%2===0)stone.quad(at(k,0),at(k+1,0),at(k+2,0),surface(1.729,6.871,.063),up,uv,gravel[k%4]);
  }
  const rock=(u,d,r,h,c)=>{
    const [x,y,z]=surface(u,d,-.115);
    cyl('plain',x,y,z,r,h+.115,c,7,r*.65);
    cyl('plain',x,y+h+.115,z,r*.655,.078,c,7,r*.22);
  };
  for(const [u,d,r,h]of [[1.808,8.625,.33,.273],[2.34,8.857,.287,.231],[2.524,8.345,.212,.143],
    [2.41,5.98,.34,.298],[1.838,5.573,.273,.239],[1.829,6.116,.215,.143],
    [2.826,5.674,.181,.19],[1.118,5.971,.271,.134],[1.419,5.582,.184,.169]])
    rock(u,d,r,h,h>.24?'#93774f':'#ae8c5b');
  const [x,y,z]=surface(1.562,4.933,-.123);
  box('plain',x,y,z,1.329,.31,.776,'#bab8a9',angle+.05);
  box('plain',x,y+.284,z,1.349,.063,.791,'#d2cebf',angle+.05);
  rock(-5.699,13.59,.401,.329,'#827a69');
  rock(-6.147,11.02,.373,.214,'#958976');
  rock(-4.66,-.784,.332,.261,'#8e826b');
  // Horizontal brown slats behind the bed, in front of the low vents.
  for(let i=0;i<5;i++){
    const d=4.119+i*1.526,[x,y,z]=surface(9.506,d,-.124);
    box('plain',x,y,z,.092,1.174,.102,'#927554',angle);
    if(i===4)continue;
    const p=surface(9.506,d+.763,.119);
    for(let j=0;j<4;j++)box('plain',p[0],p[1]+.223*j,p[2],.088,.106,1.533,'#af9270',angle);
  }
  walls.push([...point(9.506,4.119),...point(9.506,10.223)]);
}

function lamps(W){
  const {cyl,ground,V,beam,walls}=W;
  for(const [u,d]of [[.388,1.07],[4.439,12.482]]){
    const [x,z]=point(u,d),y=ground(x,z),iron='#313334';
    const pt=(t,h)=>V(x-.97787*t,y+h,z-.20922*t);
    cyl('metal',x,y-.169,z,.044,2.869,iron,8);
    cyl('metal',x,y-.127,z,.103,.383,iron,8,.066);
    cyl('metal',x,y+2.628,z,.072,.189,iron,7,.017);
    beam('metal',pt(0,2.502),pt(.613,2.502),.045,.046,iron);
    beam('metal',pt(0,2.291),pt(.292,2.492),.036,.041,iron);
    const head=pt(.554,0);
    cyl('metal',head.x,y+2.319,head.z,.031,.197,iron,7);
    cyl('metal',head.x,y+2.194,head.z,.261,.145,iron,10,.073);
    cyl('shoreLens',head.x,y+1.946,head.z,.121,.252,'#f4e1a4',9,.167);
    cyl('metal',head.x,y+1.901,head.z,.051,.065,iron,8,.124);
    walls.push([x-.05,z,x+.05,z]);
  }
  cuiyiHydrant(W,...point(-3.879,.493),-1);
}

// Bicycles lean against opposite sides of the recess. Keep both
// entirely behind the sill, with the front wheel down on the tiles.
function bicycles({V,beam,box}){
  const base=22.91965,metal='#272625';
  for(const [u,d,f,tint]of [[1.23,-1.451,-.375,'#742c40'],[1.436,-3.29,.418,'#552431']]){
    const pos=(s,h,k=0)=>{
      const v=k+.095*h;
      const [x,z]=point(u+s*Math.cos(f)-v*Math.sin(f),d+s*Math.sin(f)+v*Math.cos(f));
      return V(x,base+h,z);
    };
    const tube=(a,b,w,c)=>beam('metal',pos(...a),pos(...b),w,w,c);
    for(const x of [-.492,.492]){
      const rim=i=>[x+.295*Math.cos(i*Math.PI/7),.302+.295*Math.sin(i*Math.PI/7)];
      for(let i=0;i<14;i++)tube(rim(i),rim(i+1),.037,metal);
      for(const i of [1,3,5])tube(rim(i),rim(i+7),.008,'#9c9d9c');
      tube([x,.299,-.047],[x,.299,.047],.046,'#4e4f4d');
    }
    const pedal=[.015,.298],rear=[.492,.299],front=[-.492,.299],head=[-.361,.841];
    for(const [A,B]of [[pedal,rear],[rear,[.163,.677]],[pedal,[.22,.871]],
      [pedal,[-.361,.704]],[[.159,.623],[-.361,.738]],[front,head]])
      tube(A,B,.037,tint);
    tube(head,[-.333,.976],.031,'#848586');
    tube([-.327,.967,-.262],[-.327,.967,.262],.034,metal);
    tube([.111,.864],[.344,.864],.073,'#251e1b');
    tube([.015,.301,-.156],[.015,.301,.156],.021,metal);
    for(const s of [-1,1]){
      tube([.015,.301,s*.151],[.124*s,.301,s*.151],.027,metal);
      tube([-.327,.967,s*.251],[-.237,1.029,s*.251],.039,metal);
    }
    if(f>0){
      const p=pos(-.547,.795);
      box('metal',p.x,p.y,p.z,.218,.18,.311,'#763738',angle+f);
    }
  }
}

function fernPlanting(plants){
  const blade=[1.159,1.479,.783],dark=[.661,.937,.499],gold=[1.912,1.741,.588];
  const plant=(u,d,k,s,c)=>{
    const [x,z]=point(u,d);
    plants.push({x,z,k,s,c,azimuth:d*1.128+u*.618});
  };
  for(let j=0;j<9;j++){
    const d=2.04+j*.814;
    for(const u of [-4.237,-3.32,-2.376,-1.522]){
      const a=u+.226*Math.sin(3*u+j*5.09),b=d+.16*Math.cos(j*4.56+u);
      if(b<3.614&&a> -2.71)continue;
      plant(a,b,2,.831+.213*Math.abs(Math.sin(6.12*j+4*u)),j%4===1?dark:blade);
    }
  }
  for(let j=0;j<14;j++){
    const d=3.802+j*.432;
    plant(7.687,d,2,.682+.154*Math.cos(j*.94),dark);
    plant(8.451,d+.101,2,.684,blade);
  }
  for(let j=0;j<10;j++){
    const u=2.149+.639*j;
    plant(u,1.014,2,.881,j%4?blade:gold);
    plant(u,12.864,2,1.091,dark);
  }
  plant(10.237,10.763,2,.99,blade);
  plant(10.154,2.703,2,1.09,dark);
  plant(-1.631,12.637,1,.662);
  plant(-.903,12.973,1,.497);
  plant(1.829,4.217,2,.633,blade);
  plant(-.694,5.213,0,.316);
  plant(6.532,6.038,0,.331);
  plant(6.781,8.349,0,.294);
}
export function fernGarden(W,plants){
  const a=W.D.buildings[1150],b=W.D.buildings[1149];
  if(a?.[3]!=='2座'||b?.[3]!=='3座'||a[1]!==17||b[1]!==17||
    a[4][0]!==12791||a[4][1]!==3261||b[4][0]!==12713||b[4][1]!==3614)return;
  fernPaving(W);
  gardenBed(W);
  lamps(W);
  bicycles(W);
  fernPlanting(plants);
}
