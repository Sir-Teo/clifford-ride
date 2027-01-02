// 2017 street views from the junction of 福荫路 and 第十九街.
// Positive x faces the ride. The two shopfronts share one roof.
import {SphereGeometry} from './lib/three.module.min.js';
import {clippedHedge} from './street-hedge.js';
import {looseStrip} from './loose-planting.js';
import {fuyinRing} from './fuyin-mart-plan.js';
import {primeBoard} from './funing-mart.js';
import {martFinish} from './qianse-shopfront.js';

const [[back,north],[X],[,south]]=fuyinRing;
const pale='#f4f1e9',trim='#aaa493',bronze='#423831',teal='#133e38';
const level=ground=>ground(X,55)+.49;
export function fuyinRoof(ground){
  const y=level(ground);
  return {p:fuyinRing,lo:y-.95,top:y+4.67,name:'福荫路 · 便利店',floors:1,st:0};
}

// Let the two scooter bays rise a little towards the shop, keeping
// the visible kerb at the mat. The ends taper before the stall lines.
const apron=(x,z)=>.277+.11*Math.max(0,Math.min((406.85-x)/.95,z-52.02,57.71-z));

// Keep the raised paving and the bike on the same plane. The concrete
// follows the crossfall of the Fuyin pavement below the shop step.
export function martGround(x,z,ground){
  if(z>78.19&&z<=81.72&&Math.abs(x-398.68)<.59){
    const t=(z-78.19)/3.53;
    return level(ground)*(1-t)+(ground(x,81.72)+.143)*t-ground(x,z);
  }
  if(z<41.76||z>78.19||x<back||x>411.25)return 0;
  if(x<405.895)return level(ground)-ground(x,z);
  return apron(x,z);
}

export function martAccess(items){
  // Replace trees and parallel parking only within the historical
  // projection. The lamp to the north and the avenue row stay put.
  let w=0;
  for(let i=0;i<items.length;i++){
    const item=items[i],{x,z,k}=item;
    if(k!==3&&z>=40.5&&z<78.84&&x>394.28&&x<(k===4?413.7:411.35))continue;
    items[w++]=item;
  }
  items.length=w;
  const light=[.83,.81,.77];
  for(const [i,parkModel,c] of [[0,1,light],[6,5,light],[7,3,[.15,.10,.085]],
    [8,6,[.50,.51,.47]],[9,0,light],[11,2,light]]){
    items.push({x:408.61,z:43.26+(i+.5)*2.89,k:4,s:Math.PI/2+.041*Math.cos(i*6.98),
      c,parkModel});
  }
  for(const [i,z] of [49.28,50.45,51.62,56.81,57.85,59.1].entries()){
    items.push({x:407.42+.25*Math.cos(i),z,k:5,s:-1.35+.23*Math.sin(i*7),
      c:[[.15,.25,.19],[.044,.035,.055],[.46,.55,.12],[.49,.07,.06]][i%4]});
  }
}

function forecourt(W,y){
  const {ground,buf,lin,box,solid}=W;
  box('plain',400.4,y-.96,59.975,11,.96,36.43,'#b9b69f');
  // Small diagonal flags, including the return to the south entrance.
  const B=buf('pave',403,59);
  B.quad([back,y+.004,41.76],[back,y+.004,78.19],[405.9,y+.004,78.19],[405.9,y+.004,41.76],
    [0,1,0],[[0,0],[27,27],[35.16,18.84],[8.16,-8.16]],[.72,.81,.88]);
  const p=(x,z,h)=>[x,ground(x,z)+apron(x,z)+h,z];
  const grid=(x,X,a,b,m,col,h=0)=>{
    const q=[p(x,a,h),p(x,b,h),p(X,b,h),p(X,a,h)];
    buf(m,x,a).quad(...q,[0,1,0],q.map(([x,,z])=>[(x-406)*.24,z*.24]),lin(col));
  };
  for(let j=0;j<12;j++){
    const a=43.26+2.89*j,b=a+2.89;
    grid(j===3||j===4?406.85:405.9,411.25,a,b,'plain','#99968e');
    if(j===4)grid(405.9,406.85,a,a+.088,'plain','#e3e0cc',.009);
    grid(j===4?406.85:405.9,411.2,a,a+.088,'plain','#e3e0cc',.009);
    grid(411.11,411.2,a+.088,b,'plain','#e3e0cc',.009);
  }
  // Reuse six vertices for the sloping trapezoid and both returns.
  grid(405.9,406.85,51.93,52.02,'plain','#99968e');
  const band=buf('plain',405.9,54.38),tone=lin('#99968e');
  const tip=(x,z,s)=>band.v(...p(x,z,0),.115,.993,s,(x-406)*.24,z*.24,...tone);
  const a=tip(405.9,52.02,-.11),b=tip(405.9,53.02,0),c=tip(405.9,56.71,0),
    d=tip(405.9,57.71,.11),e=tip(406.85,57.71,0),f=tip(406.85,52.02,0);
  band.tri(a,b,f);band.tri(b,c,e);band.tri(b,e,f);band.tri(c,d,e);
  grid(405.9,411.2,77.84,77.94,'plain','#e3e0cc',.009);
  // Gently return the bay ends to the tiled pavement.
  for(const [a,b] of [[41.76,43.26],[77.94,78.19]])grid(405.9,411.25,a,b,'pave','#aaa8a3');
  for(const [z,d] of [[41.76,-1],[78.19,1]]){
    const u=d<0?411.25:405.9,v=d<0?405.9:411.25;
    B.quad(p(u,z,-.42),p(v,z,-.42),p(v,z,0),p(u,z,0),[0,0,d],
      [[0,0],[2,0],[2,.17],[0,.17]],[.39,.4,.4]);
  }
  for(let i=0;i<3;i++){
    const x=409.68+.22*i,z=42.08+.47*i,Y=ground(x,z)+.277;
    const c=i===2?'#285a89':'#303639';
    box('plain',x,Y,z,.47,.81,.44,c);
    box('plain',x,Y+.81,z,.52,.085,.5,c);
    box('plain',x+.246,Y+.37,z,.02,.16,.12,'#c2c7bb');
    solid(x,z,.48,.47);
  }
}

// Printed cards and fine lines present only their east faces to the terrace.
function poster(W,x,y,z,w,h,c,m='plain'){
  const p=(u,v)=>[x,y+v,z-u];
  W.buf(m,x,z).quad(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h),
    [1,0,0],[[0,0],[w/3,0],[w/3,h/3],[0,h/3]],W.lin(c));
}

function sandwich(W,y){
  const {box,sign,cyl,solid}=W;
  for(const [i,z] of [45.33,50.08].entries()){
    box('plain',X+.128,y+2.68,z,.28,.661,4.47,teal);
    sign(i?'SUBWAY':'赛百味',X+.274,y+3.006,z,Math.PI/2,3.61,.57,
      {fg:i?['#f8f5e7','#f8f5e7','#f8f5e7','#f3ca38','#f3ca38','#f3ca38']:'#ffdc48',glow:1.24});
    // A dark counter and pendant strips can be seen behind the panes.
    box('plain',X-.89,y,z,.08,2.7,4.57,'#2e2a24');
    box('plain',X-.48,y+.69,z,.69,.096,4.16,'#8b6344');
    for(const k of [-1,1]){
      box('martPearl',X-.47,y+2.34,z+k*.96,.086,.036,1.54,'#d6c98b');
      for(let j=0;j<3;j++){
        poster(W,X-.845,y+1.35,z+k*(.41+j*.635),.57,.46,
          ['#8b4939','#b9b29a','#728450'][j]);
      }
    }
    box('metal',X-.06,y+1.98,z,.074,.049,4.48,bronze);
    for(let j=-2;j<=2;j++)box('metal',X-.06,y,z+j*1.04,.079,2.7,.048,bronze);
    if(!i)for(let k=0;k<4;k++){
      const Z=43.85+k*.97;
      box('plain',X-.101,y+.19,Z,.035,1.41,.88,['#819f90','#9d8ca0','#95878c','#9d997b'][k]);
      for(let j=0;j<4;j++)poster(W,X-.0805,y+.84+j*.125,Z,.606,.061,'#dedaca');
    }
  }
  // Rail over the small terrace on the north side. Leave the
  // entrance and the cafe tables to the south of the ramp clear.
  for(let j=0;j<=22;j++)box('metal',405.67,y,43.19+j*.194,.034,.91,.03,'#bdbcb0');
  box('metal',405.67,y+.91,45.324,.064,.053,4.38,'#cfcdbd');
  solid(405.67,45.324,.064,4.38);
  for(const z of [48.7,50.83]){
    cyl('metal',405.04,y,z,.067,.72,bronze);
    cyl('plain',405.04,y+.72,z,.363,.057,'#906442',16);
    for(const d of [-1,1]){
      box('plain',405.04,y+.42,z+d*.56,.43,.084,.41,'#83523c');
      box('plain',405.04,y+.43,z+d*.73,.43,.45,.057,'#87543a');
      for(const k of [-1,1])box('metal',405.04+k*.16,y,z+d*.56,.035,.42,.06,bronze);
    }
    solid(405.04,z,.69,1.52);
  }
}

// Fold the dark hood and base back to the tiled pier. The street
// views show a narrow vertical bar across the light under the hood.
function lantern(W,y,z){
  const {buf,lin}=W;
  const metal=buf('metal',X,z),glass=buf('martPearl',X,z);
  const edge=[0,0],uv=[edge,edge,edge,edge],dark=lin(bronze);
  const side=d=>[[X,y+2.48,d],[X+.23,y+2.61,d],[X+.23,y+2.78,d],[X,y+2.94,d]];
  const a=side(z-.077),b=side(z+.077);
  metal.quad(...b,[0,0,1],uv,dark);
  metal.quad(...a.slice().reverse(),[0,0,-1],uv,dark);
  for(let i=0;i<3;i++){
    const x=a[i+1][1]-a[i][1],h=a[i][0]-a[i+1][0],l=Math.hypot(x,h);
    (i===1?glass:metal).quad(a[i],a[i+1],b[i+1],b[i],[x/l,h/l,0],uv,
      i===1?lin('#988d71'):dark);
  }
  poster(W,X+.232,y+2.61,z,.018,.17,bronze,'metal');
}

export function fuyinMart(W){
  const {ground,box,solid,sign,tops,mats,buf,cyl}=W;
  const y=level(ground),roof=fuyinRoof(ground);
  tops.push(roof);
  solid((back+X)/2,(north+south)/2,X-back,south-north);
  forecourt(W,y);
  const wall=mats.bquTile?'bquTile':'plain';
  const slab=(x,h,z,w,H,d,c=pale,m=wall)=>box(m,x,y+h,z,w,H,d,c);
  slab(398.95,0,59.65,8.1,3.99,33.7);
  slab(403.55,3.21,59.65,1.1,.78,33.7);
  slab(399.5,3.99,59.65,9.39,.114,33.85,trim);
  // Recess the entry tile and raise the sign above the shared parapet.
  slab(401.8,4.104,54.39,4.64,.456,4.18);
  slab(401.8,4.56,54.39,4.78,.11,4.31,trim);
  const print=martFinish(W,X,y,0);
  for(const z of [42.98,47.7,52.38,56.38,60.53,64.74,68.81,72.93]){
    slab(403.7,0,z,.8,3.28,.367);
    lantern(W,y,z);
  }
  sandwich(W,y);
  // South shop. Reuse the estate's glass and shelf stock, mirrored
  // in world space so the lettering reads correctly from the east.
  for(const [i,a] of [56.38,60.53,64.74,68.81].entries()){
    const b=[60.53,64.74,68.81,72.93][i];
    slab(403.75,.01,(a+b)/2,.47,.391,b-a,trim);
    for(let j=0;j<3;j++){
      const L=a+.16+(b-a-.32)*j/3,R=a+.16+(b-a-.32)*(j+1)/3;
      // A blue backing fills the pane next to the ride, with a dark
      // transom at waist height. Leave the adjacent shelves visible.
      if(i===0&&j===2){
        slab(X-.135,.401,(L+R)/2,.018,2.81,R-L,'#225481','metal');
        slab(X-.09,1.24,(L+R)/2,.073,.043,R-L,bronze,'metal');
      }else print(R,.401,.135,L-R,0,2.81,[((j+i)%3)*338+3,4,331,501],'#e4e6dd',true);
      slab(X-.09,.38,L,.083,2.85,.054,bronze,'metal');
    }
    slab(X-.092,2.46,(a+b)/2,.073,.043,b-a,bronze,'metal');
    slab(X-.092,.4,(a+b)/2,.073,.058,b-a,bronze,'metal');
    slab(X-.093,2.81,(a+b)/2,.074,.049,b-a,'#fff5ae','martPearl');
    slab(X+.72,3.041,(a+b)/2,1.71,.077,b-a,teal,'plain');
    for(let j=0;j<5;j++)
      slab(X+.7,2.966,a+j*.83,1.7,.078,.031,'#314e4a','metal');
  }
  slab(403.55,0,74.69,1.1,3.42,3.62);
  serviceEnd(W,y,slab);
  for(const [i,z] of [43.1,76.18].entries()){
    const d=i?1:-1;
    slab(404.62,3.35,z,1.25,.047,.055,bronze,'metal');
    const B=buf('martFront',404.8,z);
    // Both sides of each sector use the same rim and centre vertices.
    const start=B.v(404.89,y+3.07,z,0,0,d,160/1024,1-683/1024,1,1,1);
    for(let k=0;k<24;k++){
      const a=k*Math.PI/12,u=Math.cos(a),v=Math.sin(a);
      B.v(404.89+d*.409*u,y+3.07+.409*v,z,0,0,d,(160+150*u)/1024,1-(683-150*v)/1024,1,1,1);
    }
    for(let k=0;k<24;k++)B.tri(start,start+1+k,start+1+(k+1)%24);
  }
  for(const [z,c] of [[74.06,'#306546'],[75.35,'#377e8a']]){
    slab(404.132,.92,z,.052,1.17,.83,trim,'metal');
    slab(404.17,1.011,z,.03,1.01,.72,c,'plain');
    for(let k=0;k<5;k++)poster(W,404.188,y+1.17+k*.161,z,.49,.05,pale);
  }
  // The head-on view resolves the three coloured letters and the
  // separate yellow band. Reuse the sister shop's lettering in one draw.
  slab(404.15,2.38,54.38,.24,1.42,3.68,'#175088','plain');
  sign('',404.283,y+3.09,54.38,Math.PI/2,3.68,1.42,
    {draw:(g,w,h)=>primeBoard(g,w,h,true),bg:'#184b7a',pixelsPerMetre:W.compact?86:110,glow:.48,day:.05});
  slab(404.57,3.76,54.38,1.42,.115,4.27);
  print(56.2,.063,.72,-3.65,0,2.37,[678,2,331,502],'#e9e1cd',true);
  for(const z of [52.62,54.38,56.15])slab(403.46,.06,z,.085,2.37,.072,'#bab7a5','metal');
  for(const z of [54.23,54.53])slab(403.55,.79,z,.073,.61,.039,trim,'metal');
  slab(404.38,0,54.38,1.39,.021,2.17,'#873332','plain');
  slab(405.11,0,52.71,.59,.076,.81,bronze,'metal');
  slab(405.11,.03,52.71,.07,1.64,.831,'#ac3867','plain');
  // A pink freestanding offer board. The small print is unresolved.
  // Crop the existing product texture into six strips within its frame.
  for(let j=0;j<6;j++)
    print(53.075,.32+.155*j,-1.052,-.73,0,.14,[13+338*(j%3),305+61*(j%2),310,54],'#fff0e7');
  slab(405.151,1.328,52.71,.017,.146,.557,'#f6df8f','plain');
  // A purple parasol amongst the scooters and the small yellow ride.
  const Y=ground(407.64,57.85)+.277;
  cyl('metal',407.64,Y+.62,57.85,.016,1.37,trim);
  cyl('plain',407.64,Y+1.94,57.85,.847,.308,'#9753bd',9,.041);
  // The children's ride sits tight against the blue panel at the pier.
  // Reuse one rounded shell for its body, red cowling and blue lamp.
  const x=404.47,z=60.39,shell=new SphereGeometry(1,10,6);
  const oval=(u,h,w,H,d,c)=>W.put('plain',shell,W.at(x+u,y+h,z,0,0,0,[w,H,d]),c,true);
  slab(x,.004,z,.5,.168,.79,'#244767','metal');
  slab(x,.172,z,.58,.084,.9,'#428ca5');
  oval(0,.461,.276,.293,.416,'#f0be22');
  slab(x-.132,.703,z,.27,.081,.386,bronze,'metal');
  slab(x-.234,.688,z,.072,.243,.402,'#a52d24');
  oval(.098,.863,.193,.237,.273,'#be3427');
  oval(.098,1.105,.061,.089,.068,'#2586bf');
  slab(x-.089,.902,z,.031,.031,.58,bronze,'metal');
  for(const d of [-1,1]){
    slab(x-.089,.892,z+d*.32,.052,.052,.13,'#34628c','metal');
    slab(x+.254,.32,z+d*.174,.052,.117,.155,'#77ae49');
  }
  slab(x+.278,.434,z,.02,.093,.121,bronze,'metal');
  solid(x,z,.59,.9);
}

// The reverse view from 绿怡南路 separates the dark awning over the
// east corner from the three openings in the south service wall.
function serviceEnd(W,y,slab){
  const {ground,solid,box,buf,cyl,lin}=W;
  slab(402.97,2.67,76.92,2.48,.286,.94,teal,'plain');
  for(const h of [.8,1.59,2.38,3.17])slab(399.5,h,76.508,9.19,.012,.017,trim,'plain');
  slab(395.28,.0,76.547,.043,3.99,.05,trim,'metal');
  for(const [x,w] of [[396.52,1.52],[399.95,1.03],[401.59,1.03]]){
    slab(x,1.74,76.538,w,.754,.074,bronze,'metal');
    if(x<398){
      for(const s of [-1,1])slab(x+s*.38,1.803,76.583,.676,.625,.041,'#332f29','plain');
    }else{
      box('metal',x,y+1.917,76.645,w-.045,.557,.038,'#5b6468',0,-.29);
      slab(x,1.881,76.744,w,.05,.059,trim,'metal');
    }
    slab(x-w/2-.13,2.268,76.543,.177,.21,.055,bronze,'plain');
  }
  slab(398.68,.009,76.542,1.156,2.031,.09,bronze,'metal');
  for(const x of [398.435,398.925])for(const h of [.106,1.071])
    slab(x,h,76.599,.429,.858,.036,'#352b1f','plain');
  slab(398.29,.892,76.662,.031,.244,.106,trim,'metal');
  // Tile the narrow passage through the two beds and blend the level
  // shop plinth back into the sloping pavement outside.
  const path=buf('pave',398.68,79);
  const q=[[398.09,78.19],[398.09,81.72],[399.27,81.72],[399.27,78.19]];
  path.quad(...q.map(([x,z])=>[x,z===78.19?y+.004:ground(x,z)+.15,z]),
    [0,1,0],q.map(([x,z])=>[(x+z)*.77,(z-x)*.77]),lin('#d3cfc2'));
  for(const [x,w] of [[396.39,3.36],[401.14,3.71]]){
    // Loose yellow-green shrubs, lower than the windows.
    const l=w-.5,y=ground(x,79.6)+.1,lime=[.3,.43,.1];
    clippedHedge(W,()=>x,78.1,80.75,l,.95,[.62,.84,.27]);
    for(const [z,h] of [[80.72,.98],[80.1,1.25],[79.2,1.3]])
      looseStrip(W,t=>[x-l/2+t,y+(z<80.5?.25:0),z],l,[0,1],{h:z<80.5?h-.25:h,w:.34,tone:lime,both:z<79.5,seed:Math.round(x+z*9)});
    for(const s of [-1,1])looseStrip(W,t=>[x+s*l/2,y,78.3+t],2.4,[s,0],{h:1,w:.3,tone:lime,seed:Math.round(x)+s});
    solid(x,79.54,w,3.28);
  }
  // Blue wayfinding panel. Only the up arrow is legible.
  slab(400.59,.173,80.19,.041,1.51,.041,trim,'metal');
  slab(400.59,1.289,80.19,.892,.56,.047,'#15417e','plain');
  for(const h of [1.38,1.493,1.606,1.719])slab(400.481,h,80.218,.508,.026,.013,'#9fadb7','plain');
  slab(400.894,1.55,80.226,.036,.214,.019,pale,'plain');
  for(const k of [-1,1])box('plain',400.894+.041*k,y+1.702,80.226,.045,.124,.019,pale,0,0,.68*k);
  // Linked weighted posts around the corner apron, clear of the sidewalk.
  // One iron cover sits under the western foot. Two more cross the
  // approach to the speed table, on the lower road surface.
  const lane=W.roadY(W.roads[4].c);
  for(const [x,z,h] of [[406.88,80.07,.143],[408.24,86.83,lane],[408.37,89.94,lane]]){
    const p=(i,j)=>[x+i,ground(x+i,z+j)+h+.012,z+j];
    buf('laneIron',x,z).quad(p(-.4,-.4),p(-.4,.4),p(.4,.4),p(.4,-.4),
      [0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.86,.86,.82]);
  }
  const g=ground(407.9,80.07)+.143;
  for(const x of [406.88,408.92]){
    box('metal',x,g-.019,80.07,.357,.092,.363,bronze);
    box('metal',x,g-.016,80.07,.103,.091,.367,'#d8ac28');
    cyl('metal',x,g+.073,80.07,.045,.76,bronze,7);
    for(const j of [1,3])cyl('metal',x,g+.073+j*.152,80.07,.048,.152,'#efbb2d',7);
  }
  for(let j=0;j<12;j++){
    const x=406.965+j*.17,d=x-407.9;
    box('plain',x,g+.62+d*d*.144,80.07,.18,.019,.019,j%2?pale:'#a64236',0,0,d*.27);
  }
  solid(407.9,80.07,2.4,.37);
}
