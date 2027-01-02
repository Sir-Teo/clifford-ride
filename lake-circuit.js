// Fittings on the ring road and the lake walk: play pools, play tower, bowls
// of shrubs, cycle boards, the creeper wall on 环湖北路, lifebuoys, knot
// garden, and the birds and boulders on the island beach. docs/lake-circuit.md
// lists the picture behind each and what is only likely.
import {lin} from './mesh-buffer.js';
import {IcosahedronGeometry,TorusGeometry} from './lib/three.module.min.js';
import {play,playPlants,bowlBeds,shopBoards,hedgeRuns,hedgeX,paddle,knot,benches,globes} from './lake-circuit-plan.js';
import {globeLamp,globeMaterial,stoneBench,tuft} from './lake-fittings.js';
import {crown,fernCard,litterMat,philodendron,random,rock,shoot} from './lake-growth.js';
import {beachWidth,mossAt,sandHeight} from './lake-island.js';
import {shoreField} from './lake-shore.js';
import {onPier} from './lake-pier.js';

const tau=Math.PI*2,uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
const green='#214b3b',cjk='"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
const text=(g,t,x,y,size,colour,weight=600,font=cjk)=>{
  g.fillStyle=colour;g.font=`${weight} ${size}px ${font}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y);
};

// ---- boards
const scaled=(W,H,draw)=>(g,w,h)=>{g.save();g.scale(w/W,h/H);draw(g);g.restore()};
const playPool=scaled(130,60,g=>{
  g.fillStyle='#eef0ec';g.fillRect(0,0,130,60);
  text(g,'戏水池',42,23,23,'#23302f',700);text(g,'PLAY POOL',42,45,10.5,'#3b4745',600,'Arial,sans-serif');
  g.fillStyle='#24463c';g.fillRect(83,6,40,48);
  // A child up to the waist between two lines of water.
  g.fillStyle=g.strokeStyle='#f1f3ee';g.beginPath();g.arc(103,17,4.6,0,tau);g.fill();
  g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(103,25);g.lineTo(103,37);g.moveTo(93,21);g.lineTo(103,27);g.lineTo(113,21);g.stroke();
  g.lineWidth=2.4;
  for(const y of [41,48]){g.beginPath();for(let x=86;x<=120;x+=2)g[x>86?'lineTo':'moveTo'](x,y+1.9*Math.sin(x*.55));g.stroke()}
});
const notice=scaled(140,110,g=>{
  g.fillStyle='#1d5bab';g.fillRect(0,0,140,110);g.strokeStyle='#dbe8f4';g.lineWidth=1.6;g.strokeRect(4,4,132,102);
  text(g,'温馨提示',70,19,15,'#f6fafc',700);
  // Body lines are too soft to read in the street view.
  g.fillStyle='#d9e7f5';
  for(let i=0;i<6;i++)for(let j=0;j<(i===5?6:14-i%2);j++)g.fillRect(12+j*8.4,34+i*11.4,6.4,6.2);
});
const cycle=scaled(100,106,g=>{
  g.fillStyle=green;g.fillRect(0,0,100,106);
  g.fillStyle='#eceee6';g.fillRect(4,4,92,43);g.fillRect(4,58,92,44);
  g.beginPath();g.moveTo(4,47);g.lineTo(50,54);g.lineTo(96,47);g.fill();
  g.strokeStyle='#16242b';g.lineWidth=2.2;g.lineJoin=g.lineCap='round';
  for(const x of [16,39]){g.beginPath();g.arc(x,33,8.2,0,tau);g.stroke()}
  g.beginPath();g.moveTo(16,33);g.lineTo(21,21);g.lineTo(35,21);g.lineTo(27,33);g.closePath();
  g.moveTo(27,33);g.lineTo(19,16);g.moveTo(15,16);g.lineTo(23,16);g.moveTo(39,33);g.lineTo(34,15);g.lineTo(39,14);g.stroke();
  text(g,'自行车道',72,20,10.6,'#20302f',700);text(g,'CYCLE LANE',72,33,5.8,'#3d4b48',600,'Arial,sans-serif');
  g.fillStyle='#17232a';g.fillRect(17,76,18,8);g.beginPath();g.moveTo(9,80);g.lineTo(20,70);g.lineTo(20,90);g.fill();
  text(g,'单行线',68,73,13.5,'#20302f',700);text(g,'ONE WAY',68,89,8,'#3d4b48',600,'Arial,sans-serif');
});
const street=scaled(150,52,g=>{
  g.fillStyle='#10735a';g.fillRect(0,0,150,52);g.strokeStyle='#d5e7dc';g.lineWidth=1.4;g.strokeRect(2.5,2.5,145,47);
  g.fillStyle='#e9f2ea';g.beginPath();g.moveTo(21,8);g.lineTo(33,20);g.lineTo(21,32);g.lineTo(9,20);g.fill();
  text(g,'祈福',21,20,7.4,'#10735a',700);
  text(g,'环湖西路',92,20,22,'#f3f7ef',700);text(g,'LAKE DRIVE WEST',90,40,9,'#e3eee4',600,'Arial,sans-serif');
});
const shops=scaled(80,118,g=>{
  g.fillStyle='#b51f2e';g.fillRect(0,0,80,118);
  text(g,'倚湖商店街',40,20,13.5,'#fff3dc',700);text(g,'餐饮、购物多姿彩！',40,38,7.5,'#f7e3c8',600);
  g.fillStyle='#fbf5e6';g.fillRect(22,68,28,11);g.beginPath();g.moveTo(8,73.5);g.lineTo(26,58);g.lineTo(26,89);g.fill();
  for(const [x,y,r,c] of [[61,60,7,'#f2b53c'],[66,77,9,'#3fa0a4'],[57,90,10,'#e9763a'],[70,101,8,'#84b243'],[52,106,7,'#f0d25c']]){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*1.5,.5,0,tau);g.fill();
  }
});

function boards(site){
  const {box,ground,sign,walls,cyl,beam,V,solid,compact}=site,px=compact?90:190;
  const west=-Math.PI/2;
  // The play-pool board and a blue bin by the corner of 环湖西路.
  {
    const x=247,z=405.6,y=ground(x,z);
    for(const s of [-1,1])box('metal',x,y-.1,z+s*.6,.05,1.62,.05,'#2b3331');
    box('metal',x,y+.96,z,.045,.6,1.26,'#2b3331');
    sign('',x-.028,y+1.26,z,west,1.17,.53,{draw:playPool,pixelsPerMetre:px,glow:.05,day:.02});
    sign('',x+.028,y+1.26,z,-west,1.17,.53,{draw:playPool,pixelsPerMetre:px,glow:.05,day:.02});
    walls.push([x,z-.64,x,z+.64]);
    wheelieBin(site,246.7,407.5,-1.5);
  }
  {
    const x=250.3,z=398.9,y=ground(x,z);
    for(const s of [-1,1]){
      cyl('metal',x,y-.1,z+s*.66,.021,2.02,'#e4e6e2',7);
      beam('metal',V(x-.24,y+.03,z+s*.66),V(x+.24,y+.03,z+s*.66),.032,.032,'#dfe2dd');
    }
    box('metal',x,y+.82,z,.028,1.1,1.36,'#1d5bab');
    sign('',x-.017,y+1.37,z,west,1.34,1.06,{draw:notice,pixelsPerMetre:px,glow:.05,day:.02});
    walls.push([x,z-.68,x,z+.68]);
    // Two small plates farther along. Their faces are blurred in the source.
    for(const [X,Z,c] of [[251.1,396.6,'#1c2c52'],[252.4,403.3,'#e8e9e3']]){
      const h=ground(X,Z);
      box('metal',X,h-.08,Z,.04,1.16,.04,'#2b3331');
      box('metal',X,h+.86,Z,.024,.3,.52,c);
      for(let i=0;i<3;i++)box('metal',X-.014,h+.94+i*.065,Z,.006,.022,.38-.05*i,i||c[1]==='e'?'#8f9698':'#d9dfe4');
      if(c[1]==='e')box('metal',X-.016,h+.94,Z-.14,.006,.15,.13,'#a63d34');
      solid(X,Z,.1,.5);
    }
  }
  for(const [x,z] of [[244.15,493],[244.15,620]]){
    const y=ground(x,z);
    for(const s of [-1,1])box('metal',x,y-.1,z+s*.47,.05,1.7,.05,green);
    box('metal',x,y+.58,z,.035,1,.9,green);
    for(const s of [-1,1])sign('',x+s*.019,y+1.08,z,s*Math.PI/2,.9,.97,{draw:cycle,pixelsPerMetre:px,glow:.05,day:.02});
    walls.push([x,z-.5,x,z+.5]);
  }
  // Green gooseneck plate on the west verge.
  {
    const x=226,z=559,y=ground(x,z),c='#1f7a5f';
    cyl('metal',x,y-.1,z,.034,2.5,c,8);
    for(let i=0;i<5;i++){
      const p=a=>V(x+.28-.28*Math.cos(a),y+2.4+.28*Math.sin(a),z);
      beam('metal',p(i*Math.PI/10),p((i+1)*Math.PI/10),.062,.062,c);
    }
    beam('metal',V(x+.26,y+2.68,z),V(x+1.16,y+2.68,z),.06,.06,c);
    for(const u of [.42,1])box('metal',x+u,y+2.55,z,.02,.13,.02,c);
    box('metal',x+.71,y+2.2,z,.86,.36,.022,'#10735a');
    for(const s of [-1,1])sign('',x+.71,y+2.38,z+s*.013,s<0?Math.PI:0,.84,.3,{draw:street,pixelsPerMetre:px*1.4,glow:.08,day:.02});
    solid(x,z,.1,.1);
  }
  // Red direction boards to the lakeside shops, one on each side of 环湖南路.
  for(const [x,z] of shopBoards){
    const y=ground(x,z);
    for(const s of [-1,1])box('metal',x+s*.47,y-.45,z,.05,2.7,.05,'#231f22');
    for(const h of [.93,2.2])box('metal',x,y+h,z,.98,.05,.05,'#231f22');
    box('metal',x,y+.98,z,.9,1.22,.03,'#b51f2e');
    for(const s of [-1,1])sign('',x,y+1.59,z+s*.018,s<0?Math.PI:0,.86,1.2,{draw:shops,pixelsPerMetre:px,glow:.25,day:.02});
    solid(x,z,1,.1);
  }
}

function wheelieBin({box,cyl,ground,solid},x,z,yaw,blue='#1f4f96'){
  const y=ground(x,z);
  box('plain',x,y+.06,z,.5,.86,.52,blue,yaw);
  box('plain',x,y+.92,z,.57,.07,.6,'#183f7a',yaw,.05);
  box('plain',x,y+.8,z,.55,.05,.57,'#2a62b0',yaw);
  for(const s of [-1,1])cyl('metal',x+s*.24*Math.cos(yaw)+.2*Math.sin(yaw),y,z-s*.24*Math.sin(yaw)+.2*Math.cos(yaw),.09,.15,'#22262a',8);
  solid(x,z,.6,.62,yaw);
}

// ---- the smaller pale-blue basin in the next clearing south
function paddlingPool({buf,ground,walls,mats}){
  const {x,z,a,b}=paddle,n=40,stone=buf('plain',x,z),pool=buf(mats.northPool?'northPool':'plain',x,z),pave=buf('pave',x,z);
  // Kidney outline: the long side bows towards the bigger pool.
  const at=(i,k)=>{const t=i*tau/n,u=Math.cos(t);return [x+a*k*u,z+b*k*Math.sin(t)+b*(.12-.34*u*u*k)]};
  const level=Math.max(...Array.from({length:n},(_,i)=>ground(...at(i,1.1))))+.04;
  const c=pool.nv;
  pool.v(x,level,z+b*.12,0,1,0,x/2.9,z/2.9,1.05,1.12,1.1);
  for(let i=0;i<n;i++){const [u,v]=at(i,.97);pool.v(u,level,v,0,1,0,u/2.9,v/2.9,.78,.86,.86)}
  for(let i=0;i<n;i++)pool.tri(c,c+1+i,c+1+(i+1)%n);
  const cap=lin('#cdbd9f'),side=lin('#a08f76'),path=['#bd8a66','#c9966f','#b27e5c'].map(lin);
  for(let i=0;i<n;i++){
    const p=(k,h)=>{const [u,v]=at(i,k);return [u,h,v]},q=(k,h)=>{const [u,v]=at(i+1,k);return [u,h,v]};
    const f=.93+.07*Math.sin(i*2.7);
    stone.quad(p(.97,level+.09),q(.97,level+.09),q(1.1,level+.1),p(1.1,level+.1),up,uv,cap,undefined,[f,f,f,f]);
    stone.quad(p(.97,level-.02),q(.97,level-.02),q(.97,level+.09),p(.97,level+.09),[-Math.cos(i*tau/n),0,-Math.sin(i*tau/n)],uv,side);
    const P=p(1.1,0),Q=q(1.1,0);
    stone.quad([P[0],ground(P[0],P[2])-.1,P[2]],[Q[0],ground(Q[0],Q[2])-.1,Q[2]],q(1.1,level+.1),p(1.1,level+.1),[Math.cos(i*tau/n),0,Math.sin(i*tau/n)],uv,side);
    walls.push([P[0],P[2],Q[0],Q[2]]);
    const R=p(1.42,0),S=q(1.42,0);
    for(const o of [P,Q,R,S])o[1]=ground(o[0],o[2])+.05;
    pave.quad(P,Q,S,R,up,[P,Q,S,R].map(([u,,v])=>[u*.8,v*.8]),path[i%3]);
  }
}

// ---- play tower. South roof grey-green, north roof red, tube slide north.
function playTower(site){
  const {buf,box,cyl,ground,V,beam,walls,solid}=site,{x,z,r}=play;
  const sand=buf('plain',x,z),n=28,tones=['#c0a172'].map(lin);
  const P=(t,k)=>{const u=x+r*k*Math.cos(t),v=z+r*k*Math.sin(t)/.86;return [u,ground(u,v)+.05,v]};
  for(const [k,K] of [[0,.34],[.34,.67],[.67,.97]])for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n,q=[P(a,k),P(b,k),P(b,K),P(a,K)];
    const wear=q.map(([u,,v])=>.9+.07*Math.sin(u*1.7+v*.6)+.05*Math.sin(v*2.3-u));
    sand.quad(...q,up,q.map(([u,,v])=>[u*.5,v*.5]),tones[0],undefined,wear);
  }
  const kerb=lin('#9c8b71');
  for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n,lift=(p,h)=>[p[0],p[1]+h,p[2]];
    const A=P(a,.97),B=P(b,.97),C=P(a,1.01),D=P(b,1.01);
    sand.quad(lift(A,.05),lift(B,.05),lift(D,.05),lift(C,.05),up,uv,kerb);
    sand.quad(lift(D,-.2),lift(C,-.2),lift(C,.05),lift(D,.05),[Math.cos(a),0,Math.sin(a)],uv,kerb);
    sand.quad(lift(A,-.05),lift(B,-.05),lift(B,.05),lift(A,.05),[-Math.cos(a),0,-Math.sin(a)],uv,kerb);
  }
  const base=Math.max(...[[-1,-2.2],[1,-2.2],[-1,2.2],[1,2.2]].map(([u,v])=>ground(x+u*.7,z+v)))+.05,deck=base+1.25;
  const posts='#3f4348',orange='#d2661f',yellow='#e0a31d',blue='#1f6fb8';
  for(const [dz,roof,high] of [[1.35,'#59655c',.06],[-1.35,'#a5222c',0]]){
    const Z=z+dz;
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=x+s*.58,v=Z+t*.58;
      cyl('metal',u,ground(u,v)-.1,v,.05,deck+1.95-ground(u,v)+.1,posts,8);
      cyl('metal',u,deck+1.0,v,.058,.05,yellow,8);
    }
    box('plain',x,deck-.07,Z,1.2,.08,1.2,'#4a5157');
    dome(buf('plain',x,Z),x,deck+1.86+high,Z,.94,.62,lin(roof));
    // Moulded panels, each with a rounded top rail and a window or ribs.
    for(const s of [-1,1]){
      box('plain',x+s*.57,deck+.04,Z,.05,.78,1.06,dz>0?yellow:orange);
      box('plain',x+s*.6,deck+.3,Z,.03,.3,.5,dz>0?orange:yellow);
      box('plain',x+s*.57,deck+.8,Z,.075,.07,1.1,dz>0?orange:yellow);
    }
  }
  // Yellow crawl tube between the towers.
  tube(buf('plain',x,z),[[x,deck+.46,z+.8],[x,deck+.47,z],[x,deck+.46,z-.8]],.42,lin(yellow),12);
  // Ladder up the south face, rungs between blue rails.
  const foot=[x,ground(x,z+2.85),z+2.85];
  for(const s of [-1,1]){
    beam('metal',V(x+s*.33,foot[1],foot[2]),V(x+s*.33,deck+.1,z+1.95),.05,.05,blue);
    beam('metal',V(x+s*.33,deck+.1,z+1.95),V(x+s*.33,deck+.95,z+1.94),.045,.045,blue);
  }
  for(let i=1;i<6;i++){
    const t=i/6;
    box('plain',x,foot[1]+(deck-foot[1])*t,foot[2]-.9*t,.64,.05,.16,i%2?blue:'#2f83c9');
  }
  // The blue slide is closed at the top and open along its lower half.
  const end=ground(x+.5,z-5)+.3,line=[];
  for(let i=0;i<=12;i++){
    const t=i/12,e=t*t*(3-2*t);
    line.push([x+.62*t*t,deck+.48-(deck+.48-end-.18)*(.12*t+.88*e),z-1.9-3.05*t]);
  }
  tube(buf('plain',x,z-3),line,.4,lin(blue),12,7);
  for(const i of [5,9]){const [u,h,v]=line[i];cyl('metal',u,ground(u,v)-.1,v,.045,h-.36-ground(u,v)+.1,posts,7)}
  // Philodendrons screen the road side. Red cordylines stand at their south end.
  const leaves=buf('plain',x+r,z);
  for(const [u,v,s,seed] of playPlants)
    philodendron(leaves,x+u,ground(x+u,z+v),z+v,s,site.compact?9:17,seed);
  solid(x,z,1.35,4);
  solid(x+.3,z-3.5,1,2.9);
}
function dome(mesh,x,y,z,r,h,c){
  // Octagonal, in moulded courses like shingles, with a lipped eave.
  const n=8,rows=[[1,-.07],[1.03,0],[.9,.24],[.7,.52],[.42,.8],[.12,.97]];
  let last;
  rows.forEach(([k,t],j)=>{
    const first=mesh.nv;
    for(let i=0;i<n;i++){
      const a=(i+.5)*tau/n,f=(j%2?1.1:.82)*(1+.06*Math.cos(a));
      mesh.v(x+r*k*Math.cos(a),y+h*t,z+r*k*Math.sin(a),.75*Math.cos(a)*k,.3+.7*t,.75*Math.sin(a)*k,i,j,...c.map(v=>v*f));
    }
    if(j)for(let i=0;i<n;i++){const k=(i+1)%n;mesh.tri(last+i,last+k,first+k,last+i,first+k,first+i)}
    last=first;
  });
  for(let i=1;i<n-1;i++)mesh.tri(last,last+i,last+i+1);
}
function tube(mesh,line,r,c,n,open=99){
  let last;
  line.forEach((p,j)=>{
    const a=line[Math.max(0,j-1)],b=line[Math.min(line.length-1,j+1)];
    const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d),t=d.map(v=>v/L);
    const s=[t[2],0,-t[0]],m=Math.hypot(...s),e=s.map(v=>v/m),u=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];
    if(u[1]<0)for(let i=0;i<3;i++)u[i]*=-1;
    const first=mesh.nv;
    for(let i=0;i<n;i++){
      const k=i*tau/n,S=Math.sin(k),C=Math.cos(k),f=(j%2?1:.9)*(.84+.2*S);
      const N=[0,1,2].map(q=>e[q]*C+u[q]*S);
      mesh.v(...p.map((v,q)=>v+r*N[q]),...N,i/n,j*.3,...c.map(v=>v*f));
    }
    if(j)for(let i=0;i<n;i++){
      if(j>open&&i>=1&&i<5)continue;
      const k=(i+1)%n;
      mesh.tri(last+i,last+k,first+k,last+i,first+k,first+i);
    }
    last=first;
  });
}

// ---- bowls of shrubs on stone columns, west verge. North of each trio a bed
// sweeps along the kerb: cycad, philodendron and lime shrubs over a dark
// purple carpet, in the order of the May 2017 view.
const blob=new IcosahedronGeometry(1,1);
function bowls(site){
  const {cyl,ground,solid,buf,items,compact}=site;
  const shrub=(x,y,z,s,stretch,c,i)=>items?.push({x,y,z,k:2,s,stretch,azimuth:i*2.399,c,circuit:true});
  for(const [X,Z] of bowlBeds){
    for(const [i,[u,v,h]] of [[.62,.95,.8],[-.2,.12,1.08],[1,-.9,.72]].entries()){
      const x=X+u,z=Z+v,y=ground(x,z);
      cyl('plain',x,y-.12,z,.215,.2,'#9d8c76',14,.212);
      cyl('plain',x,y+.08,z,.2,h-.24,'#b9a892',14,.19);
      cyl('plain',x,y+h-.17,z,.178,.03,'#8d7d69',14,.178);
      cyl('plain',x,y+h-.14,z,.19,.13,'#c0b09a',14,.205);
      for(const [b,H,r0,r1,c] of [[0,.05,.13,.17,'#4d3527'],[.05,.1,.17,.29,'#6a4732'],[.15,.07,.29,.335,'#744f38'],[.22,.035,.35,.35,'#83593f']])
        cyl('plain',x,y+h+b,z,r0,H,c,16,r1);
      for(let k=0;k<(compact?2:4);k++)
        shrub(x+.12*Math.cos(k*1.7+i),y+h+.16,z+.12*Math.sin(k*1.7+i),.36+.05*(k%2),.72,[1.25,1.36,.62],k+i*3);
      solid(x,z,.5,.5);
    }
    const leaves=buf('plain',X,Z-3),bed=(u,v)=>[X+u,ground(X+u,Z-v),Z-v];
    const [cx,cy,cz]=bed(-.35,4);
    cyl('plain',cx,cy-.1,cz,.19,.62,'#4a3b2c',10,.15);
    crown(leaves,cx,cy+.48,cz,1.28,compact?16:30,{width:.13,pairs:compact?8:14,colour:[.075,.15,.04],droop:.12},X+Z);
    philodendron(leaves,...bed(-.5,6.9),1.35,compact?10:18,Z);
    for(const [u,v,s] of [[-1,1.6,.75],[-1.3,2.6,.8],[-1.5,5.4,.85]])crown(leaves,...bed(u,v),s,compact?8:15,{width:.3,pairs:6,colour:[.05,.105,.035],droop:.3},v*9);
    for(const [u,v,w,h,d,c] of [[-.2,5.2,.5,.34,.4,[.36,.3,.22]],[.25,5.6,.34,.25,.3,[.42,.36,.28]]]){
      const [x,y,z]=bed(u,v);
      rock(leaves,x,y+h*.55,z,w,h,d,v*3,c);
    }
    for(const [u,v,s] of [[.35,2.3,.82],[.2,3,.78],[.4,6.1,.74]]){const [x,y,z]=bed(u,v);shrub(x,y-.05,z,s,.92,[1.2,1.32,.56],v*5)}
    // The carpet is widest in the middle and pointed towards the kerb ends.
    const n=compact?34:86;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,v=1.7+6.2*t,half=.5+.62*Math.sin(Math.PI*t),u=.95-.3*Math.cos(t*5)+half*(((i*.618034)%1)*2-1);
      const [x,y,z]=bed(u,v);
      shrub(x,y-.07,z,.47+.1*Math.sin(i*1.9),.5,i%5?[.4,.1,1.35]:[.62,.15,1.8],i);
    }
  }
}

// ---- 环湖北路: the retaining wall under the terrace, wholly grown over
// It is open at the three stair doors, which the real wall may not be: the
// terrace behind stands at street level in the game.
export const creeperWall={runs:[[478,490.9],[493.6,509.7],[512.5,528.3],[531.2,544]],z:361.9,h:4.15};
function creepers(site){creeperWall.runs.forEach(([a,b],i)=>creeperRun(site,a,b,3107+i*97))}
function creeperRun(site,a,b,seed){
  const {buf,ground,put,at,walls,box,beam,V,compact,items}=site,{z,h}=creeperWall;
  const wall=buf('hedge',(a+b)/2,z),bare=buf('plain',(a+b)/2,z),L=b-a,n=Math.round(L/1.6),step=L/n,rows=5;
  const rand=(s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296))(seed);
  const top=x=>ground(x,z)+h-.9*Math.max(0,(x-532)/12)**2,low=x=>ground(x,z+.3)-.25;
  // Dark stems and shade against the masonry. The leaves stand off it.
  const grid=[];
  for(let i=0;i<=n;i++){
    const x=a+i*step,col=[];
    for(let j=0;j<=rows;j++){
      const t=j/rows,y=low(x)+(top(x)-low(x)+.1)*t,tone=(.2+.17*t)*(.7+.6*rand())*(j===2||j===3?.6:1);
      col.push(wall.v(x,y,z+.05+.09*rand(),.2*(rand()-.5),.2,.96,x*.52,y*.52,tone*.95,tone*.82,tone*.5));
    }
    grid.push(col);
  }
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    wall.tri(grid[i][j],grid[i+1][j],grid[i+1][j+1]);wall.tri(grid[i][j],grid[i+1][j+1],grid[i][j+1]);
  }
  // Ivy shoots overlap like shingles, thin under the fronds where the picture
  // shows bare stems, and spill over the coping and round both door jambs.
  const leaf=buf('dquFoliage',(a+b)/2,z),greens=[[.3,.3,.33],[.4,.37,.33],[.24,.27,.3],[.52,.46,.3],[.34,.33,.38]];
  const ivy=compact?1.9:8.5;
  for(let i=0,m=Math.round(L*h*ivy);i<m;i++){
    const x=a+((i*.618034)%1)*L,t=((i*.7548777+.3*Math.sin(i))%1+1)%1,bare=t>.3&&t<.56&&Math.sin(x*1.3)+.5*Math.sin(x*3.1)>-.5;
    if(bare&&i%4)continue;
    const g=greens[i*7%5],f=(.55+.5*t)*(.8+.4*rand()),s=(.27+.27*rand())*(compact?1.7:1);
    shoot(leaf,x,low(x)+(top(x)-low(x)+.22)*t+.2,z+.1+.12*rand(),Math.PI/2+(rand()-.5)*1.5,s,s*.72,.12+.24*rand(),4+i%3,g.map(v=>v*f));
  }
  for(let x=a;x<b;x+=compact?.6:.27)
    shoot(leaf,x+.2*rand(),top(x)+.3,z+.02,Math.PI/2+(rand()-.5),.6+.5*rand(),.5,.3+.16*rand(),4+(rand()*3|0),greens[rand()*5|0].map(v=>v*1.1));
  for(const [x,A] of [[a,Math.PI],[b,0]])for(let i=0;i<(compact?8:22);i++)
    shoot(leaf,x,low(x)+(top(x)-low(x))*((i*.618034)%1)+.25,z+.1-.5*rand(),A+(rand()-.5)*1.1,.45+.3*rand(),.42,.16+.14*rand(),4+i%3,greens[i%5].map(v=>v*.75));
  // Masonry behind, seen over the coping and at both ends.
  const cap=lin('#aba290'),face=lin('#6d6555'),back=z-.45;
  for(let i=0;i<n;i+=2){
    const x=a+i*step,X=Math.min(b,x+2*step),q=(u,v,w)=>[u,v,w];
    bare.quad(q(x,top(x)+.12,back),q(X,top(X)+.12,back),q(X,top(X)+.12,z+.12),q(x,top(x)+.12,z+.12),up,uv,cap);
    bare.quad(q(X,top(X)-.06,z+.12),q(x,top(x)-.06,z+.12),q(x,top(x)+.12,z+.12),q(X,top(X)+.12,z+.12),[0,0,1],uv,cap);
    bare.quad(q(x,ground(x,back)-.2,back),q(X,ground(X,back)-.2,back),q(X,top(X)+.12,back),q(x,top(x)+.12,back),[0,0,-1],uv,face);
    const A=V(x,top(x)+.12,z-.15),B=V(X,top(X)+.12,z-.15),lift=(p,d)=>V(p.x,p.y+d,p.z);
    for(const d of [.1,.92])beam('metal',lift(A,d),lift(B,d),.04,.045,'#191d1d');
    for(let j=0;j<(compact?4:16);j++){
      const t=j/(compact?4:16);
      box('metal',x+(X-x)*t,A.y+(B.y-A.y)*t+.05,z-.15,j?.018:.05,j?.87:1,j?.018:.05,'#191d1d');
    }
  }
  for(const [x,s] of [[a,-1],[b,1]])
    bare.quad([x,ground(x,z)-.3,back],[x,ground(x,z)-.3,z+.1],[x,top(x)+.12,z+.1],[x,top(x)+.12,back],[s,0,0],uv,face);
  walls.push([a,z+.2,b,z+.2],[a,back,b,back],[a,back,a,z+.2],[b,back,b,z+.2]);
  // A shaggy band of fronds at mid height over ropes of dead stalks and roots.
  for(let x=a+.7;x<b-.5;x+=(compact?1.25:.8)+rand()*.5){
    const y=low(x)+(top(x)-low(x))*(.55+.2*rand()),s=.95+.6*rand(),f=.7+.6*rand(),many=compact?7:12;
    for(let k=0;k<many;k++)
      fernCard(leaf,x+.1*(rand()-.5),y+.12*rand(),z+.2,Math.PI/2+(k/(many-1)-.5)*2.9+.2*rand(),s*(.75+.35*rand()),
        [.34*f,.36*f,.44*f],{rise:.25+.65*rand(),fall:1.2,width:.4});
    for(let k=0;k<(compact?5:20);k++){
      const q=(k%2?.22:-.2)+(rand()-.5)*.26,l=.5+1.3*rand()**.7,d=z+.2+.2*rand(),w=.008+.013*rand(),f=.5+.7*rand(),lean=(rand()-.25)*.28;
      const first=bare.nv,c=lin(['#4d3d33','#64503f','#3b2e27','#75665a'][k%4]);
      for(const [t,e] of [[0,1],[.5,1.6],[1,.3]])for(const g of [-1,1])
        bare.v(x+q+lean*t+g*w*e,y-.02-l*t,d+.12*Math.sin(t*2.6),.35*g,.1,.93,0,t,...c.map(v=>v*f));
      for(const j of [0,2]){bare.tri(first+j,first+j+1,first+j+3);bare.tri(first+j,first+j+3,first+j+2)}
    }
  }
  // Hibiscus and ixora make a low leafy bank at the west end. Elephant ears
  // take over farther east, as in the picture.
  for(let i=0,x=a+.3;x<b-.2;i++,x+=.5+rand()*.22){
    const v=z+.62+.55*rand(),y=ground(x,v),east=x>500;
    if(!east||i%2)items?.push({x,y:y-.08,z:v,k:2,s:.82+.34*rand(),stretch:.92+.4*rand(),azimuth:i*2.4,c:[.5+.3*rand(),.72+.2*rand(),.46],circuit:true});
    if(east||i%4===0){
      const s=.5+.4*rand();
      for(let k=0;k<(compact?3:8);k++)ear(bare,x+.2*(rand()-.5),y,z+.75+.5*rand(),s*(.7+.4*rand()),Math.PI/2+(rand()-.5)*3.2,.5+.9*rand());
    }
  }
  for(const [x,h] of [[480.4,.66],[481.9,.57],[482.3,.8],[500.3,.74]]){
    if(x<a||x>b)continue;
    const v=z+1.25,y=ground(x,v)+h;
    for(let i=0;i<5;i++){
      const a=i*tau/5,p=(r,t,d)=>[x+r*Math.cos(t),y+r*Math.sin(t),v+.28+d];
      bare.quad(p(.012,a,0),p(.075,a-.5,.03),p(.1,a,.035),p(.075,a+.5,.03),[0,0,1],uv,lin('#c72c22'));
    }
  }
}
function ear(mesh,x,y,z,s,a,tilt){
  const C=Math.cos(a),S=Math.sin(a),h=s*(.55+.5*tilt),c=[.06,.135,.035];
  // Stalk, then a heart-shaped blade folded along its middle.
  const p=(d,w,l)=>[x+C*d-S*w,y+l,z+S*d+C*w],first=mesh.nv,put=(q,e,f)=>mesh.v(...q,-.35*C-.4*S*e,.82,-.35*S+.4*C*e,.5+.3*e,q[1],...c.map(v=>v*f));
  put(p(0,-.02,0),0,.4);put(p(0,.02,0),0,.4);put(p(s*.3,0,h),0,.9);
  mesh.tri(first,first+1,first+2);
  // Rib first, then the scalloped rim of each half from notch to tip.
  const k=mesh.nv,rib=[[.3,0],[.55,-.02],[.78,-.08],[1,-.24]],rim=[[.12,.1,-.05],[.13,.25,-.1],[.34,.36,-.13],[.58,.33,-.14],[.8,.2,-.16]];
  for(const [d,l] of rib)put(p(s*d,0,h+s*l),0,1.2);
  for(const e of [-1,1]){
    const q=mesh.nv;
    for(const [i,[d,w,l]] of rim.entries())put(p(s*d,s*w*e,h+s*(l+(i%2?.03:0))),e,i%2?.8:1);
    for(const t of [[0,q-k,q-k+1],[0,q-k+1,q-k+2],[0,q-k+2,1],[1,q-k+2,q-k+3],[1,q-k+3,2],[2,q-k+3,q-k+4],[2,q-k+4,3]])
      mesh.tri(k+t[0],k+t[1],k+t[2]);
  }
}

// ---- clipped knot garden east of the sail axis
function knotGarden({box,ground,put,at}){
  const {x,z,w,d}=knot;
  const hedge=(a,b,c,e,i)=>{
    const X=(a+c)/2,Z=(b+e)/2,y=ground(X,Z);
    box('hedge',X,y-.15,Z,Math.abs(c-a)+.36,.58+.03*Math.sin(i*3),Math.abs(e-b)+.36,i%2?'#8fa565':'#9db173');
  };
  let i=0;
  for(const sx of [-1,1])for(const sz of [-1,1]){
    // Four quarters, each with two nested L-shaped hedges and a round ball.
    const q=(u,v)=>[x+sx*u,z+sz*v],L=(a,b,c,e)=>hedge(...q(a,b),...q(c,e),i++);
    L(.7,d/2-.6,w/2-.5,d/2-.6);L(w/2-.5,.7,w/2-.5,d/2-.6);
    L(.7,d/2-2,w/2-1.9,d/2-2);L(w/2-1.9,.7,w/2-1.9,d/2-2);
    L(.7,d/2-3.5,w/2-3.2,d/2-3.5);
    const [u,v]=q(1.15,1.5);
    put('hedge',blob,at(u,ground(u,v)+.42,v,i,0,0,[.52,.52,.52]),'#8aa05c');
  }
}

// ---- lifebuoys, lamps and benches beside the walk
const ring=new TorusGeometry(.29,.062,6,18);
function lifebuoy({cyl,box,ground,put,at,solid},x,z,yaw){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
  cyl('metal',x,y-.15,z,.036,1.62,'#e0e1da',8);
  cyl('metal',x,y+1.47,z,.045,.03,'#c8cac4',8);
  put('white',ring,at(x+.1*s,y+1.12,z+.1*c,yaw),'#e7c6bd');
  for(let i=0;i<4;i++){
    const a=i*tau/4+.4,u=.29*Math.cos(a);
    box('white',x+.1*s+u*c,y+1.06+.29*Math.sin(a),z+.1*c-u*s,.1,.12,.135,'#c9483c',yaw,0,a);
  }
  box('metal',x+.05*s,y+1.36,z+.05*c,.06,.03,.12,'#8d928f',yaw);
  solid(x,z,.2,.2);
}
export const buoys=[[291.4,446.3],[279.3,533],[536.3,676.8],[574.3,746.3],[346,812]];
export function walkFurniture(site,lake){
  const {ground}=site,field=shoreField(lake);
  for(const [x,z] of buoys){
    const e=1.5,yaw=Math.atan2(field.at(x+e,z)-field.at(x-e,z),field.at(x,z+e)-field.at(x,z-e));
    lifebuoy(site,x,z,yaw);
  }
  globeMaterial(site);
  for(const [x,z,yaw] of benches){
    stoneBench(site,x,ground(x,z),z,yaw);
    // Clipped hedge at the sitter's back.
    const X=x-.68*Math.sin(yaw),Z=z-.68*Math.cos(yaw),h=.82+.1*Math.sin(x*3+z);
    site.box('hedge',X,ground(X,Z)-.15,Z,2.7+.5*Math.sin(x),h+.15,.55,x*7%2>1?'#93aa66':'#839d5a',yaw);
  }
  for(const [x,z] of globes){
    const h=3.2+.12*Math.sin(x);
    globeLamp(site,x,ground(x,z),z,h);
    // The fitting's pool of light on the path.
    site.canopyLamps?.push({x,z,h:h+.02,reach:10.5});
  }
}

// ---- water's edge: blades, floating leaves, the beach birds
function margins(site,lake,level){
  const {buf,ground,compact}=site,field=shoreField(lake);
  const rand=(s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296))(911);
  const rings=[lake.o,...(lake.h??[])];
  // Growth stands in front of the sail wall and along the south coping in the
  // older photograph. Elsewhere it comes in clumps with open water between.
  let clumps=0;
  for(const [j,ring] of rings.entries())for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let d=rand()*1.5;d<L;d+=compact?2.2:1.25){
      const t=d/L,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      const gate=Math.sin(x*.19+z*.11)+.6*Math.sin(z*.37-x*.13);
      const south=!j&&z>790&&x>392&&x<540;
      if(rand()>(south?.62:gate>.55?.8:.03))continue;
      const nx=field.at(x+1,z)-field.at(x-1,z),nz=field.at(x,z+1)-field.at(x,z-1),l=Math.hypot(nx,nz)||1;
      const out=.45+rand()*1.1,X=x+nx/l*out,Z=z+nz/l*out;
      if(onPier(X,Z,1.4)||X>546&&X<580&&Z>780&&Z<812||j&&X<352&&Z>526&&Z<578)continue;
      const tall=rand()<.3;
      tuft(buf('plain',X,Z),X,level-.12,Z,tall?1.15+rand()*.5:.5+rand()*.45,compact?5:9,rand()*9,
        rand()<.25?[.27,.26,.085]:tall?[.15,.235,.07]:[.17,.27,.065]);
      clumps++;
    }
  }
  // Camphor and banyan leaves drift into the quiet corners.
  const mesh=buf('white',400,600),tint=['#8b6a33','#a98a3a','#6f4a2a','#7f8a3c','#b06a38'].map(lin);
  for(let i=0;i<(compact?160:520);i++){
    const ring=rings[rand()<.8?0:1],k=rand()*ring.length|0,a=ring[k],b=ring[(k+1)%ring.length],t=rand();
    const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    const nx=field.at(x+1,z)-field.at(x-1,z),nz=field.at(x,z+1)-field.at(x,z-1),l=Math.hypot(nx,nz)||1,out=.4+2.8*rand()*rand();
    const X=x+nx/l*out+(rand()-.5),Z=z+nz/l*out+(rand()-.5);
    if(field.at(X,Z)<.25||onPier(X,Z,.3))continue;
    const s=.035+.04*rand(),h=rand()*tau,c=Math.cos(h),e=Math.sin(h),y=level+.013;
    mesh.quad([X-c*s,y,Z-e*s],[X-e*s*.45,y+.006,Z+c*s*.45],[X+c*s,y+.002,Z+e*s],[X+e*s*.45,y,Z-c*s*.45],up,uv,tint[i%5]);
  }
}

// The coping round the lake, in uneven blocks with a dark waterline, moss and
// the red earth of the 2020 pictures showing where the bank has slipped.
export function lakeLip({buf,compact},ring,level){
  const pale=lin('#a79f8c'),warm=lin('#a98e74'),moss=lin('#6f7350'),wet=lin('#3d3b2b'),half=.35;
  const area=ring.reduce((s,a,i)=>{const b=ring[(i+1)%ring.length];return s+a[0]*b[1]-b[0]*a[1]},0),side=area>0?1:-1;
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),wave=(x,z,k)=>.5+.5*Math.sin(x*k+z*k*.73+2*Math.sin(z*k*.41));
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(L<1)continue;
    const u=(b[0]-a[0])/L,v=(b[1]-a[1])/L,ix=-v*side,iz=u*side,n=Math.max(1,Math.round(L/(compact?3.7:1.9))),mesh=buf('plain',a[0],a[1]);
    for(let j=0;j<n;j++){
      const d=j*L/n-(j?0:.2),e=(j+1)*L/n+(j<n-1?0:.2),x=a[0]+u*(d+e)/2,z=a[1]+v*(d+e)/2;
      const q=(t,o,h)=>[a[0]+u*t+ix*o,level+h,a[1]+v*t+iz*o];
      const tone=.88+.2*wave(x*3.1,z*2.7,1.9),top=.47-.05*wave(x,z,2.3),red=wave(x,z,.17)>.82;
      const body=mix(red?warm:pale,moss,.55*wave(x+40,z,.31)**2).map(c=>c*tone);
      const face=(A,B,C,D,N,low,high)=>{
        const k=mesh.nv;
        [A,B,C,D].forEach((p,m)=>mesh.v(...p,...N,m===0||m===3?d:e,m<2?0:.5,...(m<2?low:high)));
        mesh.tri(k,k+1,k+2);mesh.tri(k,k+2,k+3);
      };
      const g=.018,D=d+g,E=e-g,dark=body.map(c=>c*.55);
      face(q(D,-half,top-.02),q(E,-half,top-.02),q(E,half-.04,top),q(D,half-.04,top),[0,1,0],mix(body,moss,.5),body);
      face(q(D,half-.04,top),q(E,half-.04,top),q(E,half,top-.05),q(D,half,top-.05),[ix*.6,.8,iz*.6],body,body);
      face(q(D,half,.15),q(E,half,.15),q(E,half,top-.05),q(D,half,top-.05),[ix,0,iz],mix(body,wet,.5),body);
      face(q(D,half,-.23),q(E,half,-.23),q(E,half,.15),q(D,half,.15),[ix,0,iz],wet,mix(body,wet,.72));
      face(q(D,-half,-.23),q(E,-half,-.23),q(E,-half,top-.02),q(D,-half,top-.02),[-ix,0,-iz],dark,body);
      if(compact)continue;
      // Joint seen between two blocks.
      face(q(e-g,half-.03,-.2),q(e+g,half-.03,-.2),q(e+g,half-.05,top-.03),q(e-g,half-.05,top-.03),[ix,.2,iz],wet,dark);
      face(q(e-g,-half,top-.04),q(e+g,-half,top-.04),q(e+g,half-.05,top-.03),q(e-g,half-.05,top-.03),[0,1,0],dark,dark);
    }
  }
}

// Broken granite in two loose courses below the sand with weeds between, a
// gravelly gap or two, moss across the back of the beach and bits blown down
// from the trees. All read from the January 2022 photograph.
function beachEdge(site,level){
  const {buf,ground,compact}=site,r=random(77),stone=buf('road',333,552),height=(x,z)=>sandHeight(x,z,ground,level);
  // The asphalt scan is dark and granular, so the tints that turn it into
  // mid-grey granite are brighter than white, more so for the phone texture.
  const granite=['#77736e','#6b6b6b','#857c70','#605e5b','#8b857c','#75695c'].map(c=>lin(c).map(v=>v*(compact?8.4:5.6)));
  const open=z=>Math.abs(z-541.4)<1.1||Math.abs(z-565.2)<1.5;
  const edge=z=>beachWidth(Math.max(526.1,Math.min(577.9,z)))[0];
  for(const [d,h,s,pitch] of [[-.5,-.06,.27,.36],[-.14,.1,.24,.36],[.16,.24,.2,.5],[.8,.36,.19,.42],[1.06,.5,.2,.4]])
    for(let z=526.6+r()*.4;z<577.8;z+=pitch*(compact?1.45:1)*(.6+.8*r())){
      if(open(z)&&r()<.85)continue;
      const k=s*(compact?1.05:1)*(.65+.8*r()+(r()<.08?.5:0)),x=edge(z)+d+(r()-.5)*.24,y=level+h+(r()-.5)*.1;
      rock(stone,x,d>0?Math.min(height(x,z)+k*.35,Math.max(y,height(x,z)+k*.05)):y,z,k*(1+.5*r()),k*(.62+.35*r()),k*(.9+.4*r()),z*7+d,granite[r()*6|0],{wet:level+.1,coarse:compact||k<.24});
    }
  // Gravel in the gaps and along the wet foot.
  for(let i=0;i<(compact?40:150);i++){
    const z=i%3?(i%2?541.4:565.2)+(r()-.5)*3:527+50*r(),x=edge(z)-.35+1.5*r(),s=.03+.06*r();
    rock(stone,x,Math.max(height(x,z),level)+s*.3,z,s*1.3,s*.7,s,i,granite[r()*6|0],{coarse:true});
  }
  const weeds=buf('dquFoliage',333,552);
  for(let i=0;i<(compact?60:170);i++){
    const z=527+50*(i+r())/(compact?60:170),x=edge(z)+.42+.3*r(),patchy=Math.sin(z*.9)+.6*Math.sin(z*2.3);
    if(patchy<-.55||open(z))continue;
    const s=.3+.2*r();
    if(i%3)site.items?.push({x,z,y:level+(compact?.28:.1)+.22*r(),k:2,s:(s+.1*patchy)*(compact?1.25:1),stretch:.62+.3*r(),azimuth:r()*tau,c:r()<.3?[.9,1,.5]:[.55,.72,.42],circuit:true});
    else for(const q of [0,2,4.1])shoot(weeds,x,level+.16,z,q+r(),s,s*.7,.14+.1*r(),4+(i+q|0)%3,[.42,.44,.36],false);
  }
  // Moss thickens towards the trees and the south end.
  const sheet=buf('plain',345,552),moss=[[.52,.33,.28],[.66,.4,.31],[.42,.29,.27],[.74,.44,.34]];
  for(let i=0;i<(compact?360:3000);i++){
    const z=527.6+49.6*r(),[w,e]=beachWidth(z),x=w+1.7+(e-w-1.9)*r()**.7;
    if(x>e-.15||mossAt(x,z)<.22+.45*r())continue;
    litterMat(weeds,x,z,(.07+.2*r()*r())*(compact?1.7:1),height,r()*tau,4+(r()*4|0),moss[r()*4|0],.014+.01*r());
    if(i%24===0)tuft(sheet,x,height(x,z),z,.05+.08*r(),compact?4:7,i,[.1,.14,.045]);
  }
  // Leaves, seed cases and twigs.
  const litter=['#3a3128','#57452f','#6b5a3e','#2b2722'].map(lin);
  for(let i=0;i<(compact?60:420);i++){
    const z=527.5+50*r(),[w,e]=beachWidth(z),x=w+1.3+(e-w-1.5)*r(),twig=i%15===0,s=twig?.16+.3*r():.014+.03*r(),g=twig?.009:s*(.4+.5*r());
    const A=r()*tau,C=Math.cos(A),S=Math.sin(A),y=(X,Z)=>height(X,Z)+.022,q=(u,v)=>{const X=x+C*u-S*v,Z=z+S*u+C*v;return [X,y(X,Z),Z]};
    sheet.quad(q(-s,-g),q(s,-g),q(s,g),q(-s,g),up,uv,litter[i%4]);
  }
  // Low dark kerb where the sand stops against the grass.
  const kerb=lin('#4b4a41');
  for(let z=527;z<577;z+=2){
    const P=(Z,h)=>{const x=beachWidth(Z)[1]-.05;return [x,height(x,Z)+h,Z]},Q=(Z,h)=>{const [x,y,v]=P(Z,h);return [x+.17,y,v]};
    sheet.quad(P(z,-.1),P(z+2,-.1),P(z+2,.17),P(z,.17),[-1,0,0],uv,kerb);
    sheet.quad(P(z,.17),P(z+2,.17),Q(z+2,.17),Q(z,.17),up,uv,kerb.map(v=>v*1.3));
  }
  for(const [x,z,white,yaw] of [[338.4,545,0,2.2],[334.2,558,1,3.5],[341.5,549.6,1,.5],[345.3,534.8,0,4],[343.2,571.3,0,2.9],[347.6,560.4,0,3.3]])
    wader(buf('white',x,z),x,height(x,z),z,white?1.12:.8,white,yaw);
}
// Standing bird. Egrets hold a tall S-shaped neck, night herons hunch.
export function wader(mesh,x,y,z,s,white,yaw){
  const C=Math.cos(yaw),S=Math.sin(yaw),n=6;
  const spine=white?[[-.25,.36,.02],[-.08,.43,.075],[.09,.5,.07],[.17,.6,.03],[.12,.71,.023],[.17,.83,.028],[.24,.84,.022],[.38,.81,.003]]:
    [[-.24,.27,.03],[-.06,.38,.1],[.08,.47,.1],[.13,.57,.068],[.19,.62,.055],[.25,.61,.03],[.38,.57,.004]];
  let last;
  spine.forEach(([d,h,r],j)=>{
    const first=mesh.nv,bill=j>=spine.length-2;
    for(let i=0;i<n;i++){
      const a=i*tau/n,c=Math.cos(a),e=Math.sin(a),back=e>.1||j===0;
      if(!white&&!i)h-=.11;
      const tone=bill?[.06,.06,.055]:white?[.78,.77,.72]:back?[.095,.1,.12]:[.5,.47,.42];
      mesh.v(x+s*(d*C-r*c*S-r*e*.5*C),y+s*(h+r*e*.9),z+s*(d*S+r*c*C-r*e*.5*S),-c*S,e,c*C,0,0,...tone);
    }
    if(j)for(let i=0;i<n;i++){const k=(i+1)%n;mesh.tri(last+i,last+k,first+k,last+i,first+k,first+i)}
    last=first;
  });
  for(const q of [-1,1]){
    const k=mesh.nv,w=.011*s,u=x-q*.035*s*S,v=z+q*.035*s*C;
    for(const h of [-.03,.4*s])for(const e of [-1,1])mesh.v(u-S*w*e-C*w*.4*e,y+h,v+C*w*e-S*w*.4*e,C,0,S,0,0,...lin(white?'#26241f':'#a98d3e'));
    mesh.tri(k,k+1,k+3);mesh.tri(k,k+3,k+2);
  }
}

// ---- 环湖西路: a dark clipped hedge behind the row of fan palms.
function westHedge({box,ground,items,walls,compact}){
  for(const [a,b] of hedgeRuns){
    const n=Math.round((b-a)/3),d=(b-a)/n;
    for(let i=0;i<n;i++){
      const z=a+(i+.5)*d,y=Math.min(ground(hedgeX,z-d/2),ground(hedgeX,z+d/2));
      box('hedge',hedgeX,y-.15,z,.95,1.62+.05*Math.sin(i*2.1),d+.03,i%2?'#6f8256':'#778a5b');
      for(let k=0;k<(compact?2:4);k++)items?.push({x:hedgeX+.2+.12*Math.sin(i*3+k),y:y+.8+.28*(k%2),z:z+(k/(compact?2:4)-.37)*d,
        k:2,s:.92+.12*Math.sin(k+i),stretch:.72,azimuth:Math.PI/2+.5*Math.sin(i+k*2),c:[.5,.66,.44],circuit:true});
    }
    walls.push([hedgeX+.47,a,hedgeX+.47,b]);
  }
}

export function lakeCircuit(site,lake,level){
  westHedge(site);
  boards(site);
  paddlingPool(site);
  playTower(site);
  bowls(site);
  creepers(site);
  knotGarden(site);
  walkFurniture(site,lake);
  margins(site,lake,level);
  beachEdge(site,level);
}
