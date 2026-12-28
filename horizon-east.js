// 祈福天湖一街, east return. The glass canopies stand either side
// of the shared recess. The separate northern tower has a stone
// flight and two grass paths. See docs/horizon-east.md.
import {segmentDistance} from './navigation.js';
import {herringbone} from './yihu-junction.js';
import {transom} from './horizon-west.js';

// One continuous upper sill across the shared scooter recess.
export const eastDatum=21.612;
const halls=[
  {id:1144,name:'10座',count:12,edge:9,shift:0,a:[1477.3,334.5],b:[1467,315]},
  {id:1142,name:'9座',count:16,edge:2,shift:-9.45,a:[1444.6,393.3],b:[1469.2,366.4]},
  {id:1143,name:'8座',count:16,edge:13,shift:9.45,a:[1419.9,420.2],b:[1444.6,393.3]}
];
export function eastLobby(name,p,id){
  return halls.find(h=>name===h.name&&(id===undefined||id===h.id)&&p.length===h.count&&
    (!h.shift||p[h.shift>0?15:1][0]===1439.2&&p[h.shift>0?15:1][1]===388.5)&&
    p[h.edge][0]===h.a[0]&&p[h.edge][1]===h.a[1]&&p[h.edge+1][0]===h.b[0]&&p[h.edge+1][1]===h.b[1]);
}

const front=(e,u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];
const columns=[0,.074,.49,1.195,1.691,2.355,2.452,3.5,3.644];
const cuts=[...columns.slice(1).reverse().map(x=>-x),...columns];
const porch=cuts.flatMap(u=>u===.49?[u,.597]:u===-.49?[-.597,u]:[u]);
const dark='#414143',ivory='#e4d7be',rose='#af8670',tile='#eeeae3',iron='#454843';
export function eastOutline(e,r){
  const kerb=u=>{
    let a=0,b=e.east.shift?5.6:9.62;
    for(let k=0;k<16;k++){
      const d=(a+b)/2,p=front(e,u,d);
      if(r.p.some((t,i)=>i&&segmentDistance(...p,r.p[i-1],t)<r.w/2+.126))b=d;
      else a=d;
    }
    return a;
  };
  if(!e.east.shift)e.stones=[-8.58,8.58].map(u=>{
    const end=Math.min(kerb(u-.52),kerb(u+.52))-.39;
    return {u,count:Math.floor((end-.4)/.667)+1};
  });
  if(e.east.shift){
    const sign=Math.sign(e.east.shift),end=e.length/2-Math.abs(e.east.shift);
    e.walks=[
      {a:sign<0?-27.428:-27.34,b:-3.644,d:1.927},
      {a:3.644,b:5.32,d:1.927},
      {a:5.32,b:7.291,d:-1.8,cross:true},
      // The two footprint edges differ by 0.12°. Meet across their
      // 4–7 mm divergence at the back of the shared brick strip.
      {a:7.291,b:end+.00355,d:1.927}
    ];
    for(const p of e.walks){
      const n=Math.ceil((p.b-p.a)/.56);
      p.edge=Array.from({length:n+1},(_,k)=>kerb(sign*(p.a+(p.b-p.a)*k/n)));
    }
    e.end=end;
  }
  return (e.east.shift?porch:cuts).map(u=>[u,kerb(u)]);
}

const start=e=>e.east.shift?0:1.811;
function edge(e,u){
  let j=1;
  while(j<e.outline.length-1&&u>e.outline[j][0])j++;
  const a=e.outline[j-1],b=e.outline[j];
  return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);
}
// The two sloped scooter walks start at the recess floor and meet
// the raised brick strip. Ease its ends down beside the ivory margins.
function brickRise(v,d){
  const t=Math.min(1,Math.max(0,(d+.171)/2.098));
  const side=Math.min(1,Math.max(0,(Math.abs(v)-3.644)/.88));
  return .065+.073*t+.053*t*side;
}
function top(e,u,d,ground){
  const t=(d-start(e))/(edge(e,u)-start(e)),g=ground(...front(e,u,d));
  const sill=e.sill-(e.east.shift?.008:.367);
  const foot=ground(...front(e,u,edge(e,u)))+(e.east.shift?.146:.066);
  const h=Math.max(g+.057,sill+(foot-sill)*t);
  // Match the width of the side path exactly across the ivory border.
  const out=Math.abs(u);
  return e.east.shift&&out>3.5?h+(g+brickRise(3.644,d)-h)*(out-3.5)/.144:h;
}
const plates8=[-12.84,-13.411],plates9=[11.869];
export function eastLift(e,x,z,ground){
  const u=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(z-e.z)*e.dx-(x-e.x)*e.dz;
  if(e.walks&&Math.abs(d-1.575)<=.274)for(const a of e.east.shift>0?plates8:plates9){
    const r=Math.max(Math.abs(u-a),Math.abs(d-1.575));
    if(r<=.274)return r<=.225?.068:.056;
  }
  if(e.walks)for(const p of e.walks){
    const t=u*Math.sign(e.east.shift);
    if(t<p.a||t>p.b||d<p.d)continue;
    const k=(t-p.a)/(p.b-p.a)*(p.edge.length-1),i=Math.min(p.edge.length-2,Math.floor(k));
    if(d<p.edge[i]+(p.edge[i+1]-p.edge[i])*(k-i))return brickRise(t,d);
  }
  if(e.stones)for(const strip of e.stones){
    if(Math.abs(u-strip.u)>.447)continue;
    const j=Math.round((d-.4)/.667);
    if(j>=0&&j<strip.count&&Math.abs(d-.4-j*.667)<=.227)return .074;
  }
  if(Math.abs(u)>3.644||d<start(e)||d>edge(e,u))return 0;
  return top(e,u,d,ground)-ground(x,z);
}
export function eastClears(e,u,d){
  if(d<=0)return false;
  if(e.stones)return Math.abs(u)<11.4&&d<6.98;
  const towards=u*Math.sign(e.east.shift);
  return d<2.68&&towards> -26.9&&towards<8.8;
}

// Brick strips to the scooter bays. Red and white loops hang from
// striped posts along the outermost strip, set back from the travel lane.
function flanks(W,e,point,wall,beam){
  const {ground,buf,lin,cyl}=W,batch=buf('plain',e.x,e.z),s=Math.sign(e.east.shift);
  const at=(u,d)=>ground(...front(e,u,d));
  const uv=p=>p.map(([x,,z])=>[x,z]);
  if(W.mats&&W.rng)W.mats.yihuBond??=herringbone(W.rng);
  const brick=buf('yihuBond',e.x,e.z);
  for(const p of e.walks){
    const rows=p.cross?18:4;
    function q(i,j){
      const u=s*(p.a+(p.b-p.a)*i/(p.edge.length-1)),d=p.d+j*(p.edge[i]-p.d)/rows;
      return point(u,at(u,d)+brickRise(u,d),d);
    }
    for(let i=1;i<p.edge.length;i++)for(let j=1;j<=rows;j++){
      const a=[q(i-1,j-1),q(i,j-1),q(i,j),q(i-1,j)];
      if(s>0)a.reverse();
      const t=.863+.038*Math.sin(i*1.54+j*.73);
      brick.quad(...a,[0,1,0],a.map(([x,,z])=>[(x-1445)*.296,(z-396)*.296]),[t,t*1.23,t*1.39]);
    }
  }
  const d=2.632,out=-s;
  // Slip the two concrete service covers into the outer hedge at
  // 8座 and the single cover in front of the tree at 9座.
  for(const u of s>0?plates8:plates9){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(const [w,h,c] of [[.274,.056,'#a49c8c'],[.225,.068,'#766f60']]){
      const plate=corners.map(([a,b])=>{
        const v=u+w*a,k=1.575+b*w;
        return point(v,at(v,k)+h,k);
      });
      batch.quad(...plate,[0,1,0],uv(plate),lin(c));
    }
  }
  if(s<0)for(const u of [9.221,11.377]){
    // Two clipped crowns standing clear of the lower hedge.
    const [x,z]=front(e,u,1.213),y=ground(x,z);
    cyl('plain',x,y-.062,z,.044,.796,'#745842',6);
    cyl('hedge',x,y+.639,z,.298,.188,'#8c945a',9,.457);
    cyl('hedge',x,y+.827,z,.457,.158,'#acb87a',9,.329);
    cyl('hedge',x,y+.985,z,.329,.068,'#bcc58d',9,.154);
  }
  const post=u=>{
    const [x,z]=front(e,u,d),h=at(u,d)+.191;
    beam(u,h,d,.267,.076,.243,'#635c4f');
    for(let i=0;i<5;i++)cyl('metal',x,h+.076+i*.129,z,.041,.129,i%2?'#edb845':'#333132',7);
    cyl('metal',x,h+.718,z,.049,.046,'#282b2b',7);
  };
  // The three feet on either flank have unequal intervals.
  const feet=s>0?[8.58,13.92,22.72]:[9.67,16.32,22.346];
  for(const v of feet)post(out*v);
  for(let j=1;j<feet.length;j++){
    const a=out*feet[j-1],b=out*feet[j];
    wall(a,d,b,d);
    const p=(i,h)=>{
      const t=i/14,y=at(a+(b-a)*t,d)+.804-.986*t*(1-t);
      return point(a+(b-a)*t,y+h,d);
    };
    for(let i=0;i<14;i++){
      const edge=[p(i,0),p(i+1,0),p(i+1,.022),p(i,.022)],c=lin((i%7)<3?'#a4282b':'#efede2');
      for(const v of [-1,1]){
        const q=v===1?edge:edge.slice().reverse();
        batch.quad(...q,[-e.dz*v,0,e.dx*v],uv(q),c);
      }
    }
  }
}
function paving(W,e,point,wall){
  const {ground,buf,lin}=W,batch=buf('plain',e.x,e.z),flat=!!e.east.shift;
  const rows=flat?12:17,first=start(e);
  function sample(i,j){
    const [u,end]=e.outline[i];
    const d=flat?(j<3?j*.201:j===3?.492:j<=rows-3?.492+(end-1.172)*(j-3)/(rows-6):
      j===rows-2?end-.58:j===rows-1?end-.29:end):
      j===rows?end:first+(end-first-.125)*j/(rows-1);
    return point(u,top(e,u,d,ground),d);
  }
  function facet(points,c,n=[0,1,0]){
    batch.quad(...points,n,points.map(([x,,z])=>[x*.68,z*.68]),lin(c));
  }
  for(let i=1;i<e.outline.length;i++)for(let j=1;j<=rows;j++){
    const side=Math.min(i,e.outline.length-i);
    const line=side===1||j===rows;
    const trim=side===2||j===rows-1||j<3;
    const colour=flat?(side===1?dark:trim||j===rows?ivory:side===3||j===3||j===rows-2?'#434347':(i+j)%2?'#736e68':'#75716b'):
      (line?'#465257':(i+j)%2?'#dabfa9':'#e3c8b1');
    const a=sample(i-1,j-1),b=sample(i,j-1),c=sample(i,j),d=sample(i-1,j);
    facet([a,b,c,d],colour);
    if(side===1){
      const s=i===1?-1:1,p=i===1?a:b,q=i===1?d:c;
      const low=([x,,z])=>[x,ground(x,z)-.125,z];
      facet([p,q,low(q),low(p)],'#8d7666',[s*e.dx,0,s*e.dz]);
    }
  }
  if(flat){
    for(const u of [-1.83,-.61,.61,1.83])for(const j of [.387,.646]){
      const d=edge(e,u)*j;
      const dot=(a,b)=>point(a,top(e,a,b,ground)+.004,b);
      facet([dot(u-.084,d-.067),dot(u+.084,d-.067),dot(u+.084,d+.067),dot(u-.084,d+.067)],'#3f4042');
    }
  }else{
    wall(-3.32,first,3.32,first);
    // The mapped hill drops away beneath the downhill corner.
    wall(-3.62,first,-3.62,5.83);
    for(const {u,count} of e.stones)for(let i=0;i<count;i++){
      const d=.4+.667*i;
      const corner=(x,z)=>point(u+x,ground(...front(e,u+x,d+z))+.074,d+z);
      const patch=(w,l)=>[corner(-w,-l),corner(w,-l),corner(w,l),corner(-w,l)];
      const rim=patch(.447,.227),core=patch(.372,.173);
      facet(core,i%2?'#dfcdaa':'#e2d5b8');
      for(let k=0;k<4;k++){
        const t=(k+1)%4;
        facet([rim[k],rim[t],core[t],core[k]],'#999384');
      }
    }
  }
}

export function eastHall(W,e,items,scooters){
  const {ground,box,buf,walls}=W,base=e.sill,cap=e.east.shift?eastDatum:e.base+6.2;
  const shift=e.east.shift,s=Math.sign(shift),yaw=Math.atan2(-e.dz,e.dx);
  const point=(u,h,d)=>[e.x+u*e.dx-d*e.dz,h,e.z+u*e.dz+d*e.dx];
  const plan=(u,d)=>front(e,u,d),floor=(u,d)=>ground(...plan(u,d));
  const beam=(u,y,d,w,h,l,c,m='plain')=>box(m,...point(u,y,d),w,h,l,c,yaw);
  const wall=(u,d,U,D)=>walls.push([...plan(u,d),...plan(U,D)]);
  const block=(u,a,b,w,d,c,m='plain')=>beam(u,a,d,w,b-a,.14,c,m);
  const left=-e.length/2-shift,right=e.length/2-shift,low=e.low-3.85;
  const plant=(u,d,k,size,seed)=>{
    const [x,z]=plan(u,d);
    items.push({x,z,k,s:size,azimuth:u*.421,stretch:.98,...k===2?{c:seed||[.32,.53,.21]}:{}});
  };
  paving(W,e,point,wall);
  // Tuck the recessed backing behind the new upper wall.
  const backing=shift?cap+.075:cap;
  block(0,low,backing,7.12,-.081,'#cfc4ac');
  for(const side of [-1,1]){
    const m=side*(shift?3.004:3.604),d=shift?2.29:3.38,w=shift?.644:.922;
    const foot=floor(m,d)-.26,h=base+4.327;
    beam(m,foot,d,w,base+1.092-foot,.753,rose);
    beam(m,base+1.043,d,w+.068,.101,.812,'#cc9d80');
    beam(m,base+1.143,d,w-.038,h-base-1.143,.696,tile);
    for(const k of [1.88,2.6,3.33,4.06])beam(m,base+k,d,w-.028,.018,.71,'#a1988c');
    wall(m-w/2,d+.37,m+w/2,d+.37);
    for(const u of [m-w/2,m+w/2])wall(u,d-.37,u,d+.37);
    for(const k of [1.03,2.036,3.227])beam(3.295*side,base+k,.004,.512,.019,.024,'#958b7d');
  }
  transom(e,beam,buf('metal',e.x,e.z));

  if(shift){
    // A square beam grid with narrow bronze joints and green roof lights.
    flanks(W,e,point,wall,beam);
    const h=base+4.313;
    for(let i=-2;i<=2;i++){
      beam(i*1.707,h,1.379,.146,.304,2.88,tile);
      if(i<2)beam(i*1.707+.8535,h+.235,1.392,.041,.076,2.788,iron,'metal');
    }
    for(let i=0;i<=3;i++){
      beam(0,h,.923*i,6.866,.296,.147,tile);
      if(i<3)for(let j=0;j<4;j++)beam((j-1.5)*1.707,h+.266,(i+.5)*.923,
        1.586,.046,.815,'#a5d9db','plain');
    }
    beam(0,h+.213,2.772,7.186,.259,.208,'#878989');
    beam(0,h+.421,2.774,7.195,.091,.227,iron);
    beam(0,h+.511,2.744,7.222,.094,.285,tile);
    if(s<0)for(const [u,w] of [[-2.93,.273],[-1.9,.467],[.39,.13],[.65,.372],[2,.233]]){
      beam(u,h+.53,2.89,w,.077,.023,'#6c665d');
    }
    // Split at the common recess. Both halves have a long white
    // ground-floor wall with barred utility windows along the outer wing.
    const end=e.end,len=s>0?-left:right,mid=s*(end+5.08)/2;
    block(s*4.318,low,backing,1.606,-.082,'#efe9da');
    block(mid,low,cap,end-5.08,-2.076,'#453f39');
    beam(s*5.088,low,-.91,.198,cap-low,2.165,tile);
    beam(s*(end-.17),low,-.91,.344,cap-low,2.17,tile);
    beam(mid,18.25,-.746,end-5.08,cap-18.25,2.612,tile);
    beam(mid,18.111,-.727,end-5.08,.144,2.71,'#cec6b7');
    beam(mid,18.046,-.543,1.05,.077,.291,'#edebcf','shoreLens');
    for(const v of [6.1,7.519]){
      const u=s*v,[x,z]=plan(u,-.647);
      scooters.push({x,z,s:yaw+s*.184,k:5,y:floor(u,-.647)+.064,c:v===6.1?[.23,.034,.039]:[.035,.063,.082]});
    }
    const w=end-5.29;
    beam(mid,18.731,.629,w,1.362,.16,'#527679','foyer');
    for(const k of [-1,0,1])beam(mid+k*w*.483,18.706,.764,.055,1.397,.08,iron,'metal');
    beam(mid,18.623,.632,w+.15,.122,.362,ivory);
    beam(mid,20.081,.627,w+.181,.103,.362,tile);
    block(-s*(len+3.54)/2,low,backing,len-3.54,-.083,'#eeeae0');
    for(const j of [1.048,2.27,3.42])beam(s*4.317,base+j,.023,1.41,.023,.03,'#99948c');
    for(const side of [-1,1]){
      const offset=side>0?1.62:-1.62;
      beam(offset,base+4.932,.045,2.856,cap-base-5.15,.152,'#507470','foyer');
      beam(offset,base+4.933,.141,.081,cap-base-5.148,.056,iron);
    }
    // The central run has a wider opening between short casements.
    // Both ends project around a barred utility window at garden level.
    for(const h of [1.04,4.18]){
      // The hill rises towards the outer end of 8座. Step the
      // lowest sills on either side of the projecting bay, keeping
      // the three windows in the centre at a single level.
      const level=v=>h+(h>4?base:s<0?13.964:v<17.566?15.641:16.393);
      for(const [v,w] of [[8.288,1.578],[11.632,2.868],[14.863,1.576],[20.384,1.941],[25.981,1.975]]){
        const u=-s*v,y=level(v);
        block(u,y,y+1.41,w,.034,'#345559','foyer');
        beam(u,y-.081,.152,w+.12,.124,.282,'#ccc8b9');
        if(w>2)for(const k of [-1,0,1])beam(u+.752*k,y,.122,.057,1.41,.068,iron,'metal');
        else beam(u,y,.122,.057,1.41,.068,iron,'metal');
      }
      const u=-s*23.14,y=level(23.14);
      beam(u,y+.224,.222,3.181,.947,.561,'#b6b19f');
      beam(u,y+.307,.513,3.028,.789,.024,'#434746');
      for(const k of [-1,1]){
        beam(u+.515*k,y+.295,.534,.073,.811,.06,tile);
        for(let j=0;j<5;j++)beam(u+1.027*k,y+.353+j*.156,.535,.936,.058,.046,'#a8a79e','metal');
      }
    }
    for(const v of [5.765,17.566]){
      const u=-s*v,rise=s>0&&v>10?.605:0,y=base+2.592+rise*.625;
      block(u,base+rise+1.056,base+rise+2.193,1.805,.042,'#294340','foyer');
      const bar=(a,h)=>point(u+a,base+rise+h,.161);
      buf('rail',e.x,e.z).quad(bar(-.893,1.057),bar(.893,1.057),bar(.893,2.192),bar(-.893,2.192),
        [-e.dz,0,e.dx],[[0,.13],[0,.87],[1,.87],[1,.13]],W.lin('#343b36'));
      beam(u,y,.459,2.696,1.532,.946,tile);
      beam(u,y+1.529,.457,2.662,1.515,.903,'#627e7f','foyer');
      beam(u,y+3.044,.459,2.696,cap-y-3.044,.946,tile);
      for(const k of [-1,0,1])beam(u+.697*k,y+1.529,.917,.049,1.518,.038,iron,'metal');
      beam(u,y+2.688,.918,2.664,.052,.038,iron,'metal');
    }
    for(const h of [3.37,5.92])beam(-s*11.65,base+h,.128,9.102,.191,.374,'#dad8cf');
    for(let i=0;i<24;i++){
      const t=5.857+i*.901,nearCap=t>11.018&&t<13.677;
      const red=s>0&&t>17.8&&t<24.9&&i%3!==2;
      plant(-s*t,nearCap?.755:1.085,2,.796+.069*Math.sin(i),
        red?[.452,.075,.081]:s<0?[.388,.565,.176]:null);
    }
    for(const u of [6.04,14.37,24.92])plant(-s*u,1.533,0,.85);
    for(let i=0;i<3;i++)plant(s*(3.99+.467*i),.961,2,.661,[.24,.45,.21]);
    if(s<0)plant(-8.239,1.473,0,.878);
    for(let j=0;j<2;j++)plant(s*(7.682+.593*j),1.194,2,.69,[.186,.33,.14]);
    if(s>0)for(const v of [4.115,4.732])plant(v,1.578,2,.573,[.417,.572,.376]);
    const [x,z]=plan(s>0?4.317:-4.521,1.633);
    scooters.push({k:5,x,z,s:yaw+s*.386,c:s>0?[.19,.024,.036]:[.032,.076,.131]});
  }else{
    // A deeper solid canopy at 10座, with three pale nosings.
    for(let i=0;i<3;i++){
      const d=1.828-.382*i,y=base-.124*(2-i);
      beam(0,low,d*.5,6.666,y-low,d,'#ae927a');
      beam(0,y-.018,d*.5,6.69,.031,d+.018,ivory);
      beam(0,y-.126,d,6.692,.074,.041,tile);
    }
    const h=base+4.432;
    beam(0,h,1.883,8.297,.341,3.783,tile);
    for(let j=0;j<4;j++){
      beam(0,h+.279+j*.166,3.767+.059*j,8.429+.114*j,.127,.277,tile);
      beam(0,h+.241+j*.166,3.774+.059*j,8.414+.114*j,.034,.253,'#858278');
    }
    beam(0,h+.922,1.711,8.83,.194,3.44,'#dbd7c8');
    for(let i=0;i<6;i++){
      const u=(i-2.5)*1.351;
      beam(u,h+1.112,3.261,1.316,.877,.052,'#769696','foyer');
      beam(u-.671,h+1.1,3.31,.043,.936,.054,iron,'metal');
    }
    beam(0,h+2.01,3.277,8.264,.066,.094,iron,'metal');
    for(const side of [-1,1]){
      block(1.744*side,h+1.121,cap-.28,3.27,.053,'#577779','foyer');
      const width=e.length/2-3.495,mid=side*(width*.5+3.495);
      block(mid,low,cap,width,-2.184,'#7d7566');
      beam(mid,h-.304,-.679,width,cap-h+.304,3.195,tile);
      beam(side*3.55,low,-1.077,.11,h-low,2.26,ivory);
      for(const u of [4.019,7.195,10.419]){
        const col=u*side;
        beam(col,low,-.293,.902,h-low,.936,'#e6dfc5','shoreStone');
        beam(col,h-.615,-.257,.992,.33,.956,'#c5b78e');
      }
      // Two projecting corner bays with diagonal sidelights.
      for(const k of [5.734,9.48]){
        const u=side*k;
        beam(u,h+.246,1.118,1.732,2.058,.203,'#567573','foyer');
        for(const t of [-1,1]){
          box('foyer',...point(u+.998*t,h+.246,.995),.494,2.058,.115,'#45635e',yaw+t*.657);
          beam(u+.805*t,h+.246,1.244,.056,2.082,.068,iron,'metal');
        }
        beam(u,h+.129,1.003,2.479,.149,.565,'#d2cfc5');
        beam(u,h+2.281,1.003,2.479,.134,.565,tile);
      }
      plant(5.337*side,1.91,1,.773);
      plant(9.92*side,3.41,0,.882);
      for(let j=0;j<5;j++)plant(side*(4.927+.642*j),1.155,2,.781);
    }
    for(let j=0;j<5;j++)plant(-4.377,4.016+.462*j,2,.84-.048*j);
  }
}
