// 毓正小学. The school gives a 200 m lap. Dimensions of the lanes,
// markings, lighting and terrace height are estimates from the field
// photograph and the two court decks visible in successive aerials.
import {Vector3} from './lib/three.module.min.js';

const pi=Math.PI,white='#ebebe2',steel='#4b6265';
const frame=(x,z,angle)=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  return {
    x,z,angle,c,s,
    at:(u,v)=>[x+u*c-v*s,z+u*s+v*c],
    from:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]
  };
};

export const sportsDatum=19;
// Slide the oval 3.5 m west to retain the hillside under the south-east flats.
export const athletics=frame(-1383.5,110.6,-.35);
export const courts=[frame(-1424.5,22.5,-.396),frame(-1400,49.15,-.396)];
export const straight=51,lane=1.12,insideRadius=(200-2*straight)/(2*pi)-.30;
const outer=insideRadius+4*lane,base=sportsDatum+.076;
const half=straight/2;
const flat=(x,z,r=0)=>{
  // Use the rounded ends rather than a rectangle so the uphill corner
  // misses the foot of the flats and the near turn misses the gym.
  const [u,v]=athletics.from(x,z);
  if(Math.hypot(u,Math.max(0,Math.abs(v)-half))<=outer+1+r)return true;
  if(u>=-23.6-r&&u<=-14+r&&v>=-63-r&&v<=43+r)return true;
  if(u>=13-r&&u<=32+r&&v>=-27-r&&v<=15+r)return true;
  const [a,b]=courts[0].from(x,z);
  if(a>=-18-r&&a<=18+r&&b>=-17-r&&b<=18+r)return true;
  const [c,d]=courts[1].from(x,z);
  return c>=-19-r&&c<=17+r&&d>=-18-r&&d<=18+r;
};
export function onYuzhengSports({x,z}){
  return x>=-1454&&x<=-1337&&z>=-5&&z<=162&&flat(x,z,1.55);
}

// The coarse source terrain rises 26 m through the gym, the four courts
// and the football field. Cut one playing surface, easing back towards
// the western hill. Do not grade the samples used by the three roads.
export function gradeYuzhengSports({nx,nz,step,H},box){
  const fixed=new Set();
  for(let z=-4;z<=161;z++)for(let x=-1454;x<=-1331;x++){
    if(!(x>=-1369&&x<=-1335&&z>=52&&z<=74)&&!flat(x,z,2))continue;
    const i=Math.floor((x-box[0])/step),j=Math.floor((z-box[2])/step);
    const n=j*nx+i;
    fixed.add(n);fixed.add(n+1);fixed.add(n+nx);fixed.add(n+nx+1);
  }
  for(let j=0;j<nz;j++){
    const z=box[2]+j*step;
    if(z< -26||z>172)continue;
    for(let i=0;i<nx;i++){
      const x=box[0]+i*step;
      if(x< -1450||x> -1330||x<=-1414&&z>=160||x>=-1342&&z>=140)continue;
      const n=j*nx+i;
      if(fixed.has(n))H[n]=sportsDatum;
      else if(x<=-1402&&z>=8&&z<150&&flat(x,z,28))H[n]+=(sportsDatum-H[n])*.39;
    }
  }
}

const line=(g,x,z,X,Z)=>{
  g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.stroke();
};
const arc=(g,x,z,r,a=0,b=2*pi,fill)=>{
  g.beginPath();g.arc(x,z,r,a,b);
  if(fill){g.fillStyle=fill;g.fill()}
  g.stroke();
};
function court(g){
  const red='#ae6451',floor='#586f5d';
  g.fillStyle=red;g.fillRect(-16.5,-16.5,33,33);
  for(const x of [-7.85,7.85]){
    g.save();g.translate(x,0);
    g.fillStyle=floor;g.fillRect(-7.64,-14.3,15.28,28.6);
    g.strokeStyle='#e9d7bc';g.lineWidth=.078;
    g.strokeRect(-7.5,-14,15,28);line(g,-7.5,0,7.5,0);
    arc(g,0,0,1.8,0,2*pi,red);
    for(let i=0;i<2;i++){
      g.save();if(i)g.rotate(pi);
      g.fillStyle=red;g.fillRect(-2.45,-14,4.9,5.8);
      g.strokeRect(-2.45,-14,4.9,5.8);
      arc(g,0,-8.2,1.8,0,pi);
      g.setLineDash([.29,.24]);
      arc(g,0,-8.2,1.8,pi,2*pi);
      g.setLineDash([]);
      for(const y of [-12.22,-11.31,-10.47,-9.63])
        for(const s of [-1,1])line(g,s*2.45,y,s*2.64,y);
      const theta=Math.acos(6.6/6.75),y=-12.425+6.75*Math.sin(theta);
      arc(g,0,-12.425,6.75,theta,pi-theta);
      for(const s of [-1,1])line(g,s*6.6,-14,s*6.6,y);
      arc(g,0,-12.425,1.25,0,pi);
      g.restore();
    }
    g.restore();
  }
}
function track(g,rng){
  const r=rng(54831);
  // Faded apron against the uphill retaining wall.
  g.fillStyle='#6b7c5b';
  g.beginPath();g.moveTo(-23.5,-66);g.lineTo(-12,-66);g.lineTo(-12,-31);g.lineTo(-23.5,-31);
  g.closePath();g.fill();
  // The extension west of the oval is a straight sprint run-out.
  g.fillStyle='#924540';g.fillRect(-23.42,-62,7.8,104.5);
  g.fillStyle='#ae604e';g.fillRect(16,-26.5,15.5,41);
  // Two short courts with green playing surfaces and a drain running
  // between them. The markings are inferred from the PE photograph.
  g.strokeStyle='#eadac5';g.lineWidth=.085;
  for(const v of [-23.1,-4.2]){
    g.fillStyle='#466f63';g.fillRect(22.7,v,6.1,13.4);
    g.strokeRect(22.7,v,6.1,13.4);
    for(const d of [.46,5.64])line(g,22.7+d,v,22.7+d,v+13.4);
    for(const d of [.76,4.72,8.68,12.64])line(g,22.7,v+d,28.8,v+d);
    for(const d of [0,8.68])line(g,25.75,v+d,25.75,v+d+4.72);
  }
  g.strokeStyle='#7a392e';g.setLineDash([.06,.119]);g.lineWidth=.20;
  line(g,19.8,-6.9,31.45,-6.9);g.setLineDash([]);
  function oval(radius,fill){
    g.beginPath();g.arc(0,-half,radius,pi,2*pi);g.arc(0,half,radius,0,pi);g.closePath();
    if(fill){g.fillStyle=fill;g.fill()}else g.stroke();
  }
  oval(outer+.55,'#924a42');
  for(let k=4;k>0;k--)oval(insideRadius+k*lane,k%2?'#8e393b':'#963f42');
  // A dry infield with worn goalmouths, as seen in the school photograph.
  oval(insideRadius,'#ac935d');g.save();g.clip();
  for(let i=0;i<14;i++){
    const v=-41+i*5.9;
    g.fillStyle=i%2?'#998059':'#987e55';g.fillRect(-16,v,32,6);
  }
  for(let i=0;i<176;i++){
    const u=r()*33-16.5,v=r()*83-41.5,d=1.35+r()*5.1;
    const spot=g.createRadialGradient(u,v,0,u,v,d);
    const tint=i%3?'77,75,28':'198,158,90';
    spot.addColorStop(0,'rgba('+tint+',.29)');
    spot.addColorStop(1,'rgba('+tint+',0)');
    g.fillStyle=spot;g.fillRect(u-d,v-d,2*d,2*d);
  }
  for(let i=0;i<245;i++){
    g.fillStyle=i%3?'rgba(107,89,49,.065)':'rgba(225,200,136,.094)';
    g.beginPath();g.ellipse(-15+r()*30,-41+r()*82,.9+r()*2,.5+r()*.95,r(),0,2*pi);g.fill();
  }
  for(let i=0;i<19000;i++){
    g.fillStyle=i%2?'rgba(127,87,52,.105)':'rgba(201,192,99,.136)';
    g.fillRect(-15.5+r()*31,-41+r()*82,.05+r()*.29,.06+r()*.27);
  }
  for(const end of [-1,1]){
    const v=end*32.7;
    const wear=g.createRadialGradient(0,v,.1,0,v,5.3);
    wear.addColorStop(0,'rgba(125,91,56,.59)');wear.addColorStop(1,'rgba(175,131,88,0)');
    g.fillStyle=wear;g.fillRect(-6,v-6,12,12);
  }
  g.restore();
  // Slotted drainage is set just inside the white track edge.
  g.lineWidth=.225;g.strokeStyle='#755245';oval(insideRadius-.144);
  g.setLineDash([.06,.138]);g.strokeStyle='#342d24';g.lineWidth=.145;
  oval(insideRadius-.139);g.setLineDash([]);
  // Slightly bleached edges keep the 5 cm lane stripe legible when
  // viewed along its length and through the lower mip levels.
  g.strokeStyle='rgba(235,208,193,.23)';g.lineWidth=.151;
  for(let i=0;i<=4;i++)oval(insideRadius+i*lane);
  g.strokeStyle='#ecd9c4';g.lineWidth=.079;
  for(let i=0;i<=4;i++)oval(insideRadius+i*lane);
  const edge=insideRadius+4*lane;
  for(let i=0;i<=2;i++)line(g,-edge-i*lane,-59,-edge-i*lane,40);
  g.lineWidth=.088;
  for(let i=0;i<4;i++){
    const a=insideRadius+i*lane;
    const t=i*2*pi*lane/(a+.30);
    line(g,-a*Math.cos(t),-half-a*Math.sin(t),-(a+lane)*Math.cos(t),-half-(a+lane)*Math.sin(t));
    // A common finish on the west straight, numbers facing the runner.
    g.fillStyle='#f3e3cb';g.textAlign='center';g.font='bold .83px sans-serif';
    g.fillText(String(i+1),-a-lane/2,half-1.2);
    line(g,-a,half-2.2,-a-lane,half-2.2);
    line(g,-a,half-1,-a-lane,half-1);
    g.fillStyle='#dfb763';g.fillRect(a+.1,half-7.3-i*1.6,lane-.2,.12);
  }
  line(g,-insideRadius,half-2.2,-edge-2*lane,half-2.2);
  for(const z of [-54,-48,-38,-32,33.5])line(g,-edge,z,-edge-2*lane,z);
}

export function paintYuzhengSports(g,rng){
  const place=(f,draw)=>{
    g.save();g.translate(f.x,f.z);g.rotate(f.angle);draw(g,rng);g.restore();
  };
  place(athletics,track);
  // Narrow concrete drains against the two white end walls, plus
  // the paved passage between the offset decks.
  place(courts[0],g=>{g.fillStyle='#ad9e88';g.fillRect(-4.7,16.4,22.2,1.6)});
  place(courts[1],g=>{
    g.fillStyle='#b5ac98';
    g.fillRect(-.7,-18,19.6,1.6);
    g.fillRect(16.35,-16.45,2.5,32.9);
    // The landing leads toward the corner of the sports hall.
    g.fillRect(17,10,8,2.65);
  });
  for(const t of courts)place(t,g=>{
    court(g);
    for(const v of [-16.33,16.33]){
      g.strokeStyle='#773f38';g.lineWidth=.22;
      line(g,-16.3,v,16.3,v);
      g.strokeStyle='#d58369';g.setLineDash([.05,.14]);
      line(g,-16.3,v,16.3,v);g.setLineDash([]);
    }
  });
  // Dust and scuffs are fixed in court space. Avoid writing outside the
  // transparent edges of the combined surface.
  g.save();g.globalCompositeOperation='source-atop';
  const r=rng(2250);
  for(let i=0;i<46500;i++){
    g.fillStyle=i%2?'rgba(255,233,185,.085)':'rgba(33,22,17,.092)';
    g.fillRect(-1450+116*r(),-1+160*r(),.03+.32*r(),.06+.21*r());
  }
  g.restore();
}

// Work in individual deck coordinates, with +V towards the south end.
function kit({box,cyl,beam,solid,buf,lin,walls},frame){
  const {at,angle}=frame;
  function point(u,h,v){
    const [x,z]=at(u,v);return new Vector3(x,base+h,z);
  }
  function block(m,u,h,v,w,H,d,color,tilt=0){
    const [x,z]=at(u,v);
    box(m,x,base+h,z,w,H,d,color,-angle,tilt);
  }
  function post(u,v,r,H,color,tip=r){
    const [x,z]=at(u,v);
    cyl('metal',x,base-.09,z,r,H+.09,color,9,tip);
    solid(x,z,r*2,r*2,-angle);
  }
  function bar(a,b,w,h,c){beam('metal',point(...a),point(...b),w,h,c)}
  function net(a,b,c,d,pitch){
    const p=point(...a),q=point(...b),s=point(...d);
    const u=q.distanceTo(p)/pitch,v=s.distanceTo(p)/pitch;
    const n=q.clone().sub(p).cross(s.clone().sub(p)).normalize();
    buf('schoolCord',p.x,p.z).quad(p.toArray(),q.toArray(),point(...c).toArray(),s.toArray(),
      n.toArray(),[[0,0],[u,0],[u,v],[0,v]],lin(white));
  }
  function basket(u,end){
    const z=end*15.66,b=end*12.82,ring=end*12.46;
    const pole='#21569c',enamel='#c45227';
    block('plain',u,-.03,z,.87,.17,.99,'#979389');
    block('metal',u,.14,z,.31,3.20,.31,pole);
    block('metal',u,.19,z,.38,1.83,.39,'#15505a');
    solid(...at(u,z),.52,.52,-angle);
    bar([u,3.24,z],[u,3.48,b],.189,.19,pole);
    for(const k of [-1,1]){
      bar([u+k*.112,2.26,z],[u+k*.61,3.28,b],.075,.067,pole);
      bar([u,3.18,z],[u+k*.61,3.83,b],.05,.052,pole);
    }
    block('white',u,2.90,b,1.80,1.05,.054,'#ceddd6');
    for(const [w,h,Y,off] of [[.58,.044,3.03,0],[.58,.044,3.48,0],[.044,.49,3.03,-.29],[.044,.49,3.03,.29]]){
      block('white',u+off,Y,b-end*.034,w,h,.012,enamel);
    }
    block('metal',u,3.012,b-end*.09,.18,.065,.19,enamel);
    const node=(i,r,h)=>[u+r*Math.cos(i*pi/6),h,ring+r*Math.sin(i*pi/6)];
    for(let i=0;i<12;i++){
      bar(node(i,.225,3.05),node(i+1,.225,3.05),.029,.029,enamel);
      net(node(i,.15,2.66),node(i+1,.15,2.66),node(i+1,.225,3.05),node(i,.225,3.05),.38);
    }
  }
  function light(u,v,face){
    block('plain',u,-.12,v,.49,.33,.49,'#aaa89e');
    post(u,v,.112,7.85,steel,.071);
    block('metal',u,7.68,v,1.49,.105,.114,steel);
    for(const d of [-.4,.4]){
      block('metal',u+d,7.58,v+.205*face,.57,.27,.47,steel,-face*.64);
      block('schoolFlood',u+d,7.53,v+.292*face,.52,.039,.399,white,-face*.64);
    }
  }
  // The south hoop in the PE photo stands against pale retaining
  // masonry with a smooth white cap and a dark rail at the top.
  function fence(k){
    const tall=k===1,body=tall?2.01:.93;
    const h=body+(tall?.98:.58);
    block('plain',0,-.15,k*16.61,33.24,body+.15,.25,'#c2baa8');
    block('white',0,body,k*16.61,33.24,h-body,.274,'#ebe5da');
    block('plain',0,h,k*16.61,33.32,.08,.302,'#cbc5b9');
    if(tall){
      block('metal',0,h+.44,k*16.61,33.14,.049,.049,steel);
      for(let i=-8;i<=8;i++)block('metal',2*i,h+.08,k*16.61,.041,.36,.041,steel);
    }
    for(let i=-2;i<=2;i++)block('plain',6*i,-.06,k*16.61,.135,h+.06,.303,'#bcb8ad');
    walls.push([...at(-16.52,k*16.61),...at(16.52,k*16.61)]);
    // Leave a through route at each end of the eastern side.
    const a=k>0?-13.7:-16.44,b=k>0?13.7:16.44,u=k*16.61;
    block('plain',u,-.14,0,.21,1.39,b-a,'#ded8c9');
    block('white',u,1.25,0,.25,.45,b-a,white);
    const count=Math.ceil((b-a)/4.2);
    for(let i=0;i<=count;i++){
      const v=a+i*(b-a)/count;
      block('plain',u,-.13,v,.31,1.89,.30,'#d6d0c4');
      block('white',u,1.76,v,.361,.082,.36,white);
    }
    walls.push([...at(u,a),...at(u,b)]);
  }
  return {basket,light,fence,block,post,bar};
}

// The field photograph places the flag beyond the right corner of
// the gym. The aerial shows a pale east-west strip at that end of the
// terrace. Keep the raised landing and its stairs clear of the courts.
export const flagStaff=[-1331.86,78.12];
function flagLanding({box,cyl,beam,solid,buf,lin,walls}){
  const [x,z]=flagStaff,dais=base+.68;
  const ledge=(dx,dz,h,w,H,d,c)=>box('plain',x+dx,base+h,z+dz,w,H,d,c);
  ledge(-.69,0,-.19,6.52,.78,3.38,'#d7d3c4');
  ledge(-.69,0,.59,6.63,.09,3.53,'#eae5d8');
  ledge(0,0,.68,1.08,.16,.98,'#aaa69c');
  for(let i=0;i<4;i++)ledge(-5.17+i*.34,0,-.151,.342,.321+i*.17,3.36,'#d2d0c7');
  const rail=(d,h)=>new Vector3(x+d,base+h,z+1.59);
  for(const h of [.17,1.15]){
    beam('metal',rail(-5.33,h),rail(-3.955,h+.68),.052,.047,steel);
    beam('metal',rail(-3.955,h+.68),rail(2.44,h+.68),.048,.049,steel);
  }
  for(let i=0;i<=39;i++){
    const d=-5.29+i*.198,e=.68*Math.min(1,(d+5.33)/1.375);
    beam('metal',rail(d,.055+e),rail(d,1.153+e),.032,.032,steel);
  }
  const a=x-5.35,b=x+2.57,v=z-1.7,V=z+1.7;
  walls.push([a,v,b,v],[b,v,b,V],[b,V,a,V],[a,V,a,v]);
  cyl('metal',x,dais+.15,z,.097,12.47,'#d2d6d2',10,.048);
  cyl('metal',x,dais+12.617,z,.085,.144,'#ad9560',10,.048);
  solid(x,z,.21,.21);
  // A mostly furled red cloth, as seen from the track, with the free
  // edge hanging below the hoist. Both sides share the same folds.
  const cloth=buf('white',x,z);
  const point=(u,t)=>new Vector3(x-.045-u*(.58+.57*t),dais+12.42-1.72*t-2.21*u,
    z+u*(.12+.19*Math.sin(16*u+2.6*t)+.15*t));
  const tex=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<16;i++)for(let j=0;j<5;j++){
    const at=(s,t)=>point((i+s)/16,(j+t)/5);
    const p=at(0,0),q=at(1,0),r=at(1,1),s=at(0,1);
    const n=q.clone().sub(p).cross(s.clone().sub(p)).normalize();
    const c=lin(i%6<3?'#b52826':'#a41d23');
    cloth.quad(p.toArray(),q.toArray(),r.toArray(),s.toArray(),n.toArray(),tex,c);
  }
}

function field(env){
  const {at,c,s}=athletics;
  const {post,light,block,bar}=kit(env,athletics);
  for(const k of [-1,1]){
    const [x,z]=at(0,k*32.7);
    env.schoolGoal(x,base,z,-s*k,c*k,5,2);
    for(const u of [-2.5,2.5])env.solid(...at(u,k*32.7),.11,.11,-athletics.angle);
    // The two small portable frames stowed against the inside kerb.
    const v=k*11.5;
    for(const a of [v-.88,v+.88]){
      bar([14.28,0,a],[14.28,.94,a],.048,.048,white);
      bar([14.28,.94,a],[15.04,0,a],.048,.048,white);
      bar([14.28,0,a],[15.04,0,a],.048,.048,white);
    }
    for(const [u,h] of [[14.28,.94],[15.04,0]])bar([u,h,v-.88],[u,h,v+.88],.048,.048,white);
  }
  flagLanding(env);
  for(const v of [-37,0,34])light(-23.07,v,1);
  // White boundary on the uphill edge. Alternate lower and upper
  // panels between the posts, leaving the north end open.
  block('plain',-23.53,-.16,-9,.265,1.45,104,'#ded8c7');
  block('white',-23.53,1.29,-9,.285,.56,104,white);
  for(let i=0;i<=26;i++){
    block('plain',-23.53,-.15,4*i-61,.385,2.04,.36,'#c7c3b7');
    block('white',-23.53,1.89,4*i-61,.411,.092,.39,white);
  }
  env.walls.push([...at(-23.53,-61),...at(-23.53,43)]);
  // Wrap the pale wall around the end of the south bend. Keep it
  // outside both the sprint lanes and the run-out of the common finish.
  const curve=Array.from({length:17},(_,i)=>{
    const t=i*2.34/16;return [21.09*Math.cos(t),half+21.09*Math.sin(t)];
  });
  const path=[[28,14.74],[21.09,14.74],...curve,[-15.4,42.74],[-23.53,42.74]];
  for(let i=1;i<path.length;i++){
    const [x,z]=at(...path[i-1]),[X,Z]=at(...path[i]);
    const l=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);
    env.box('plain',(x+X)/2,base-.17,(z+Z)/2,l+.034,1.60,.213,'#e0ddcf',a);
    env.box('white',(x+X)/2,base+1.43,(z+Z)/2,l+.05,.088,.25,white,a);
    env.walls.push([x,z,X,Z]);
    if(i%2===1)block('plain',path[i][0],-.14,path[i][1],.31,1.9,.31,'#e6e4d7');
  }
  // A low, light-coloured wall, broken by the access from the hall.
  const n=10,a=-26,b=14;
  for(let i=0;i<=n;i++){
    const v=a+(b-a)*i/n;
    block('plain',31.22,-.21,v,.31,1.74,.31,'#e5dfd3');
    block('white',31.22,1.53,v,.36,.08,.36,white);
    if(i===n)break;
    block('plain',31.22,-.25,v+2,.16,.80,4,'#e6e1d8');
    block('metal',31.22,1.37,v+2,.046,.055,4,white);
    for(let j=1;j<17;j++)
      block('metal',31.22,.55,v+j*(4/17),.032,.84,.032,white);
  }
  env.walls.push([...at(31.22,a),...at(31.22,b)]);
}

// Call after makeSchoolSports so these batches share the same cord and
// lamp materials. One transparent patch carries both sides of the track,
// the sprint run-out and all four courts, avoiding overlapping seams.
export function makeYuzhengSports(env){
  env.patch(-1452,-5,-1335,163,16,g=>{
    g.translate(1452,5);
    paintYuzhengSports(g,env.rng);
  },base-sportsDatum,.92,false);
  for(const court of courts){
    const {basket,light,fence}=kit(env,court);
    for(const k of [-1,1]){
      for(const u of [-7.85,7.85])basket(u,k);
      light(0,16.07*k,-k);
      fence(k);
    }
  }
  field(env);
}
