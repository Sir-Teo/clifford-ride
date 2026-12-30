// The shared 康怡居 / 蝶舞轩 entrance viewed from 祈福大道.
// Coordinates follow the island between 21 and 619. See docs/kangyi-island.md.
import {cabinRoof} from './kangyi-stone.js';
const z0=483.42,ivory='#ebe5d7',trim='#c8bda9',iron='#35423d';
const places=[-182.4,-176.7,-171.3,-165.7,-159.4];
export function gateStall(x,z){
  return z>=485.49&&z<=485.51&&places.includes(x);
}
export function gateForecourt(x,z){
  return x>=-163.48&&x<=-157.42&&z>=480.83&&z<=486.05;
}
export function gateApron(x,z){
  return x>=-173.75&&x<=-157.75&&z>=491.05&&z<=496.96;
}
export function islandVerge(items){
  for(const t of items){
    const {x,z,k}=t;
    if(x< -205||x> -157||z<465||z>497)continue;
    if(k===4){
      // Open the island sightline. Keep the original fleet slots.
      if(gateStall(x,z)||x===-159.4&&z===486.4){
        t.x=-172.15+places.indexOf(x)*3.2;t.z=494.07;t.s=0;
      }else if(x===-159.4&&(z===483.5||z===480.6)){
        t.z=z===483.5?466.1:469;
      }else if((x===-175.9||x===-203.3)&&t.s===.52)t.s-=Math.PI;
    }else if(k<=2){
      if(k===1&&x===-159.7&&z===466)t.x=-163.5;
      else if(x>=-183.1&&z>=481&&z<=486)t.z=k===2?472:468.8;
      else if(x>=-174&&z>=491&&z<497)t.z=k===2?498.1:500.4;
      else if(k===2&&z>=473&&z<475.5)t.z=471.5;
    }
  }
}

// The photograph shows a pair of tall palm rows either side of the entry.
export function gatePalms(){
  return [[-169,469.72],[-166.3,469.9],[-163.3,469.7],[-171.6,498.68],[-166.2,499.3]]
    .map(([x,z],i)=>({k:1,x,z,s:1.02,stretch:1.09+.05*(i%3),azimuth:i*1.5}));
}

function letters(g,w,h){
  g.save();
  g.translate(w*.5,h*.238);g.scale(h*.21,h*.21);
  g.beginPath();g.moveTo(0,-1);g.lineTo(1,0);g.lineTo(0,1);g.lineTo(-1,0);g.closePath();
  g.fillStyle='#835525';g.fill();
  g.lineWidth=.065;g.strokeStyle='#d2ac54';g.stroke();
  g.beginPath();g.moveTo(-.88,0);g.quadraticCurveTo(-.69,-.09,-.49,.04);
  g.quadraticCurveTo(-.64,-.43,-.22,-.24);g.quadraticCurveTo(-.17,-.46,0,-.57);
  g.quadraticCurveTo(.17,-.46,.22,-.24);g.quadraticCurveTo(.64,-.43,.49,.04);
  g.quadraticCurveTo(.69,-.09,.88,0);g.bezierCurveTo(.34,-.01,.26,.67,0,.63);
  g.bezierCurveTo(-.45,.65,-.33,-.08,-.88,0);g.stroke();g.restore();
  g.translate(0,h*.49);h*=.51;
  g.textBaseline='middle';g.textAlign='center';
  for(const [text,y,size] of [['康 怡 居     蝶 舞 轩',.31,.51],['KANGYI COURT   BUTTERFLY GARDEN',.8,.207]]){
    g.font='bold '+h*size+'px Georgia, "Songti SC", serif';
    g.fillStyle='#594326';g.fillText(text,w*.5,h*(y+.035),w*.96);
    g.fillStyle='#91682e';g.fillText(text,w*.5,h*y,w*.96);
  }
}
// Head-on photograph from the avenue. The rails span the short end of
// each pavement, stopping before either traffic lane.
function yellowRail({buf,ground,lin,solid},x,z){
  const m=buf('metal',x,z),s=z<480?1:-1,y=ground(x,z);
  const gold=lin('#e3b441'),uv=[[0,0],[1,0],[1,1],[0,1]];
  // The narrower pool-side verge must leave the walk at Z 491.85 free.
  const span=s>0?1:.45,at=v=>z+s*(.286+(v-.286)*span);
  const point=(v,h)=>[x,y+h,at(v)];
  function bar(l,r,a,b,L=l,R=r){
    const p=[point(l,a),point(r,a),point(R,b),point(L,b)];
    if(s>0)p.reverse();
    m.quad(...p,[1,0,0],uv,gold);
  }
  for(let j=0;j<5;j++){
    const v=.31+j*.34;
    bar(v-.024,v+.024,-.06,.997);
  }
  for(const v of [.34,.82])bar(.31,1.67,v,v+.038);
  bar(.406,1.574,1.066,1.114);
  bar(.286,.334,.997,1.114,.406,.447);
  bar(1.646,1.694,.997,1.114,1.533,1.574);
  solid(x,at(.99),.052,1.41*span);
}

// The clipped bed wraps around the name wall. Trace the outer kerb,
// its coping and the inset hedge together so the paving never steps.
function nameBed({buf,ground,lin}){
  const cx=-165.05,r=1.52,stone=buf('white',cx,z0),green=buf('hedge',cx,z0);
  const leaf=lin('#a0b960'),toe=lin('#998e7e'),cap=lin(trim),up=[0,1,0];
  const at=(x,u,v)=>(k,h)=>[x+k*u,ground(x+k*u,z0+k*v)+h,z0+k*v];
  function strip(a,b){
    const A=a(r,.26),B=b(r,.26),C=b(1.42,.26),D=a(1.42,.26);
    const x=B[0]-A[0],z=B[2]-A[2],l=Math.hypot(x,z),n=[z/l,0,-x/l];
    const uv=[[0,0],[0,.24],[l,.24],[l,0]];
    stone.quad(a(r,-.14),A,B,b(r,-.14),n,uv,toe);
    stone.quad(A,D,C,B,up,uv,cap);
    green.quad(D,a(1.42,.66),b(1.42,.66),C,n,uv,leaf);
  }
  function top(...points){
    const k=green.nv;
    for(const [x,y,z] of points)green.v(x,y,z,0,1,0,x*.72,z*.72,...leaf);
    green.tri(k,k+1,k+2);
    if(points.length===4)green.tri(k,k+2,k+3);
  }
  const side=(x,s)=>at(x,0,s);
  for(let i=0;i<5;i++){
    const x=cx-1.66*i,y=x-1.66;
    strip(side(y,-1),side(x,-1));
    strip(side(x,1),side(y,1));
    top(side(y,-1)(1.42,.66),side(y,1)(1.42,.66),side(x,1)(1.42,.66),side(x,-1)(1.42,.66));
  }
  const rim=t=>at(cx,Math.cos(t),Math.sin(t));
  for(let i=-5;i<5;i++){
    const a=rim(i*Math.PI/10),b=rim((i+1)*Math.PI/10);
    strip(a,b);
    top(a(0,.66),b(1.42,.66),a(1.42,.66));
  }
}

export function kangyiIsland(W){
  const {box,buf,ground,lin,solid,sign}=W;
  const post=(x,z,w,d,h,c)=>box('white',x,ground(x,z)-.09,z,w,h+.09,d,c);
  nameBed(W);
  const x=-165.05,y=ground(x,z0);
  box('white',x,y+.41,z0,.38,1.95,2.7,'#e0d6c4');
  for(const s of [-1,1]){
    box('white',x+.192,y+.65,z0+s*1.31,.05,1.7,.055,trim);
    box('white',x+.192,y+1.48+s*.835,z0,.05,.05,2.68,trim);
  }
  // Draw the diamond and the petal motif on the lettering atlas.
  // The fence photograph gives a closer view of the outline.
  sign('',x+.232,y+1.514,z0,Math.PI/2,2.57,1.442,{draw:letters,streetPlate:true,pixelsPerMetre:154,glow:.018});
  solid(-168.58,z0,10.12,2.98);

  const a=-175.55,b=ground(a,z0)+.28;
  box('plain',a,b-.72,z0,4.32,.72,3.48,trim);
  box('white',a,b,z0,3.81,2.84,2.98,ivory);
  // Pale panel above the front window in the courtyard photo. Its
  // markings do not resolve, so leave the plaque unlettered.
  box('white',a+1.918,b+2.423,z0,.046,.242,.86,'#b9a687');
  const metal=buf('metal',a,z0),uv=[[0,0],[0,1],[1,1],[1,0]];
  for(const s of [-1,1]){
    box('metal',a+s*1.911,b+.98,z0,.032,1.38,1.88,'#26393a');
    box('metal',a+s*1.93,b+1.02,z0,.048,1.34,.055,iron);
    box('white',a+s*1.922,b+.94,z0,.075,.052,2.03,trim);
    box('metal',a,b+.98,z0+s*1.498,2.84,1.38,.032,'#273638');
    box('white',a,b+.94,z0+s*1.52,3.04,.05,.076,trim);
    box('white',a,b+.97,z0+s*1.515,.052,1.4,.05,ivory);
    // Both arms are upright in the game. The striped ends never
    // enter the traffic paths or obstruct the turn out of a bay.
    const z=z0+s*1.91;
    const h=ground(a,z);
    post(a,z,.36,.35,1.14,'#c1914f');
    // The May 2017 cabinet has a white drive head, a small dark
    // latch and a red indicator on its amber face.
    box('white',a,h+1.14,z,.402,.274,.4,ivory);
    const plate=(x,w,y,d,c)=>metal.quad([x,h+y,z-w],[x,h+y+d,z-w],
      [x,h+y+d,z+w],[x,h+y,z+w],[1,0,0],uv,lin(c));
    plate(a+.205,.087,1.222,.094,iron);
    plate(a+.185,.054,.92,.112,'#972f29');
    box('white',a,h+1.414,z,.104,3.006,.104,ivory);
    // Bands need only their four exposed sides.
    for(let j=0;j<4;j++){
      const y=h+1.49+.77*j;
      for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
        const pt=(t,l)=>[a+.055*(u-v*t),l,z+.055*(v+u*t)];
        metal.quad(pt(-1,y),pt(-1,y+.25),pt(1,y+.25),pt(1,y),[u,0,v],uv,lin('#af4232'));
      }
    }
  }
  box('white',a,b+2.74,z0,4.53,.22,3.74,ivory);
  cabinRoof(W,a,b+2.96,z0);
  solid(a,z0,4.32,4.16);

  // Five perpendicular spaces beside the pool fence and an opening
  // at the end pier. Split the slabs across the crossfall.
  for(let i=0;i<10;i++){
    const u=-173.75+i*1.6;
    for(let j=0;j<4;j++){
      const v=491.05+j*1.4775;
      const p=(x,z)=>[x,ground(x,z)+.137,z];
      buf('lane',u,v).quad(p(u,v),p(u,v+1.4775),p(u+1.6,v+1.4775),p(u+1.6,v),[0,1,0],uv,lin('#bcb8b1'));
    }
  }
  for(const z of [473.3,493.15]){
    const u=z<480?-172.92:-174.88,h=ground(u,z);
    post(u,z,.49,.49,2.26,ivory);
    box('white',u,h+2.18,z,.67,.133,.67,trim);
    box('white',u,h+2.31,z,.77,.085,.77,ivory);
    solid(u,z,.49,.49);
    yellowRail(W,u,z);
  }

  // The outer walls turn along the backs of the stalls. Thin metal
  // strips use the shared double-sided trim instead of boxed pickets.
  for(const [x0,x1,z] of [[-172.92,-162.63,471.13],[-174.88,-162.88,497.38]]){
    const metal=buf('metal',x0,z),base=ground(x0,z),g=(ground(x1,z)-base)/(x1-x0);
    const y=x=>base+(x-x0)*g;
    const panel=(u,v,h,H,c)=>{
      const p=(x,b)=>[x,y(x)+b,z];
      const [a,b]=z<480?[u,v]:[v,u];
      metal.quad(p(a,h),p(b,h),p(b,H),p(a,H),[0,0,z<480?1:-1],uv,lin(c));
    };
    const count=Math.round((x1-x0)/4);
    for(let i=0;i<=count;i++){
      const u=x0+(x1-x0)*i/count;
      box('white',u,y(u)-.36,z,.38,2.49,.38,ivory);
      box('white',u,y(u)+2.1,z,.56,.134,.56,trim);
      box('white',u,y(u)+2.23,z,.63,.062,.63,ivory);
    }
    for(const h of [.28,1.71])panel(x0,x1,h,h+.053,iron);
    for(let u=x0+.27;u<x1-.22;u+=.146)panel(u,u+.033,.24,1.87,iron);
    panel(x0,x1,-.44,.26,trim);
    solid((x0+x1)/2,z,x1-x0,.26);
  }
  for(let i=0;i<4;i++){
    const u=-163.48+i*1.515;
    const p=(a,b)=>[a,ground(a,b)+.14,b];
    buf('lane',u,z0).quad(p(u,480.83),p(u,486.05),p(u+1.515,486.05),p(u+1.515,480.83),
      [0,1,0],uv,lin('#aaa59a'));
  }
  // Two low black and yellow blocks linked by a rail in the closer photo.
  for(const u of [-162.93,-161.53]){
    for(let j=0;j<3;j++)box('metal',u,ground(u,z0)+.14+j*.167,z0,.26,.167,.28,j%2?iron:'#dcac32');
  }
  W.beam('metal',W.V(-162.93,ground(-162.93,z0)+.51,z0),W.V(-161.53,ground(-161.53,z0)+.51,z0),.065,.065,'#d9a631');
  solid(-162.23,z0,1.66,.3);
  // Paired lids straddle the concrete seam just outside the sign.
  for(const [u,v] of [[-155.42,484.71],[-153.65,485.77]]){
    const p=(x,z)=>[x,ground(x,z)+.174,z];
    buf('laneIron',u,v).quad(p(u-.4,v-.4),p(u-.4,v+.4),p(u+.4,v+.4),p(u+.4,v-.4),[0,1,0],uv,[.8,.8,.78]);
  }
}
