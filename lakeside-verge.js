// May 2017, the two gates on the bend of 倚湖路. All coordinates in m.
// See docs/lakeside-kindergarten.md for the source views and uncertainties.
import {at} from './road-surface.js';
import {gatePoint} from './lakeside-site.js';

const u=6.1/Math.hypot(6.1,6.3),v=6.3/Math.hypot(6.1,6.3);
export const sidePoint=(a,b)=>[672.6+u*a+v*b,694.13+v*a-u*b];
const sideLocal=(x,z)=>[u*(x-672.6)+v*(z-694.13),v*(x-672.6)-u*(z-694.13)];

const route=[[674.8,691.8],[677,689.7],[680.4,687.6],[683.6,687.35],[691.98,689.55]];
export function sideCut(x,z,i){
  if(i===19&&z<919.9&&z>916&&north.some(a=>Math.abs(a-x)<2.81))return true;
  if(i!==19||x<664||x>693||z<683||z>716)return false;
  if(Math.hypot(x-688.6,z-712.2)<4.18)return true;
  const [a,b]=sideLocal(x,z);
  return a> -11&&a<3.45&&b>.25;
}
export function sideLot(x,z,extra=0){
  if(x<662||x>694||z<668||z>699)return false;
  const [a,b]=sideLocal(x,z);
  return b>2.6&&b<17+extra&&a> -13.5-extra&&a<3+extra||
    x>679&&x<692.1&&z>684.85-extra&&z<691.85+extra;
}

// Park parallel to the stone frontage as seen on either side of the
// kindergarten. The earlier diagonal marks crossed the rider's line.
const clearBend=new Set(['1343,9103','1309,9072','1252,8956','1234,8910','1245,8855','1245,8802']);
const north=[430.3,413.6,408,399.8,361.2];
const spaces=[[6784,7038],[6800,7091],[6828,7139],[6856,7186],[6884,7235],
  [6912,7283],[6939,7329],[6968,7378],[7007,7418]];
export function yihuBend(D,graded){
  if(!D.lakeside||D.yihuBend||D.buildings[1129]?.[3]!=='16座'||!D.items||!D.bays)return D;
  const moves=new Map(),add=[],bays=new Set();
  const old=([x,z])=>x>=1234&&x<=1343&&z>=8802&&z<=9103&&clearBend.has(x+','+z);
  const parked=D.items.filter(t=>t[2]===4&&old(t)),pads=D.bays.filter(old);
  if(D.buildings[1124]?.[3]!=='1座'||parked.length!==6||pads.length!==5)return D;
  for(const [i,[x,z]] of spaces.entries()){
    const here=t=>t[0]===x&&t[1]===z;
    const car=D.items.find(t=>t[2]===4&&here(t)),bay=D.bays.find(here);
    if(!car||car[3]!==(!i?54:i===8?53:-52)||!!bay!==(i>0&&i<8))return D;
    const d=-4.16+i*5.87,A=.529;
    const X=Math.round(6823+10*d*Math.sin(A)-29*Math.cos(A));
    const Z=Math.round(7070+10*d*Math.cos(A)+29*Math.sin(A));
    const pad=[X,Z,53];
    bays.add(pad);
    moves.set(car,[X,Z,4,i===3||i===7?367:53]);
    if(bay)moves.set(bay,pad);else add.push(pad);
  }
  // Five unmarked spaces against the towers. The service truck and
  // saloons in the view past 7座 run parallel to this stretch as well.
  const parallel=[];
  for(const x of north.map(n=>n*10)){
    const car=D.items.find(t=>t[0]===x&&t[1]===(x===3612?9182:9183)&&t[2]===4&&t[3]===-157);
    if(!car)return D;
    const slot=[x,x===3612?9170:9172,4,-157];
    parallel.push(slot);
    moves.set(car,slot);
  }
  for(const pad of bays)graded.add(pad);
  const move=t=>moves.get(t)??t;
  return {...D,items:D.items.filter(t=>t[2]!==4||!old(t)).map(move),
    bays:D.bays.filter(t=>!old(t)).map(move).concat(add),yihuBend:bays,yihuParallel:parallel};
}
export function offYihuVerge({x,z,k,s}){
  if(k===2&&z>914&&z<919&&north.some(a=>Math.abs(a-x)<3.4))return true;
  if(k>3||x<662||x>694||z<668||z>749)return false;
  if(sideLot(x,z,k===2?s*.85:1.3))return true;
  if(x>675&&z>695&&x>677+(z-699)*.584)return true;
  if(z<699)return false;
  const d=(682.3-x)*.863+(z-707)*.505;
  return d>1.7&&d<4.8;
}

const dark='#2c2925',ochre='#e0ae3c',pale='#edebe4',green='#274733';
export const warning=['学校路段','减速慢行'];
export function schoolSign(g,w,h){
  g.save();g.scale(w/100,h/100);
  g.fillStyle='#242728';g.fillRect(0,0,100,100);
  g.fillStyle=pale;g.fillRect(2,2,96,96);
  g.beginPath();g.moveTo(50,7);g.lineTo(72,45);g.lineTo(28,45);g.closePath();
  g.lineJoin='round';g.lineWidth=3;g.fillStyle='#f6c82e';g.strokeStyle='#181a18';g.fill();g.stroke();
  g.fillStyle=g.strokeStyle;
  for(const [x,y,r] of [[54,23,2.6],[45,30,2.05]]){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    g.save();g.translate(x,y);g.scale(r,r);g.lineWidth=1.05;
    g.beginPath();g.moveTo(-1,2.8);g.lineTo(.3,1.5);g.lineTo(2,2.4);
    g.moveTo(.3,1.5);g.lineTo(.8,4.2);g.lineTo(-.73,6.6);
    g.moveTo(.8,4.2);g.lineTo(3.2,6);g.stroke();g.restore();
  }
  g.font='bold 20px sans-serif';g.textAlign='center';g.textBaseline='middle';
  warning.forEach((line,i)=>g.fillText(line,50,61+23*i,88));g.restore();
}
function paint(W){
  const pad=W.patch(665,672,694,718,16,g=>{
    g.translate(-665,-672);
    function line(p,col,w){
      g.beginPath();for(const q of p)g.lineTo(...q);
      g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.stroke();
    }
    function court(){
      g.beginPath();g.rect(-12.8,5.6,10.26,10.65);g.fillStyle='#938f83';g.fill();
      g.save();g.clip();g.strokeStyle='#5e564c';g.lineWidth=.029;
      for(let i=0;i<30;i++)for(let j=0;j<18;j++)
        g.strokeRect(-13+(j+.5*(i%2))*.64,5.5+i*.38,.64,.38);
      g.restore();
    }
    function hatch(x,y,w,h){
      g.save();g.translate(x,y);
      g.strokeStyle='#e3b94d';g.lineWidth=.086;
      g.beginPath();g.rect(.05,.05,w-.1,h-.1);g.stroke();g.clip();
      g.beginPath();
      for(let a=-h;a<w+h;a+=1.54)for(const s of [-1,1]){
        g.moveTo(a,0);g.lineTo(a+s*h,h);
      }
      g.stroke();g.restore();
    }
    line(route,'#928b7f',4.38);line(route,'#958f87',4.22);
    g.save();g.transform(u,v,v,-u,672.6,694.13);
    court();g.fillStyle='#958f87';
    g.beginPath();g.moveTo(-10.94,.5);g.lineTo(-2,2.39);g.lineTo(3.21,2.4);
    g.lineTo(3.21,5.72);g.lineTo(-10.94,5.72);g.closePath();g.fill();
    hatch(-10.8,1.86,13.88,3.48);
    g.fillStyle=dark;g.fillRect(-9.59,5.42,3.57,.16);
    for(let j=0;j<22;j++){g.fillStyle='#a29e99';g.fillRect(-9.58+j*.16,5.42,.056,.16)}
    g.restore();
    g.save();const [x,z]=gatePoint(0,0),[X,Z]=gatePoint(1,0);
    g.transform(X-x,Z-z,z-Z,X-x,x,z);hatch(-4.08,.68,8.16,4.24);g.restore();
  },.153,.93,false);
  if(pad?.userData)pad.userData.parkingSurface=sideLot;
}

export function sideScooters(){
  const items=[];
  for(const a of [-11.4,-4.05])for(let j=0;j<8;j++){
    if(j===4&&a< -10)continue;
    const [x,z]=sidePoint(a+.12*Math.cos(j*6.8),6.72+j*1.206);
    items.push({x,z,k:5,s:(a< -10?.79:3.93)+.18*Math.sin(j*2)});
  }
  return items;
}

export function lakesideVerge(W){
  const {box,cyl,beam,solid,V,ground}=W;
  paint(W);
  northVerge(W);
  westVerge(W);
  // Three ochre bands sit above a long black heel. Keep sharp colour
  // seams but close only the exposed top of the eight-sided shaft.
  const rim=Array.from({length:8},(_,j)=>[Math.cos(j*Math.PI/4),Math.sin(j*Math.PI/4)]);
  const black=W.lin(dark),yellow=W.lin(ochre);
  const post=(x,z)=>{
    const y=ground(x,z)+.139;
    cyl('metal',x,y,z,.097,.047,dark,8);
    const B=W.details?.batch('plain',x,z,W.Buf)??W.buf('plain',x,z);
    let h=.047;
    for(const [j,H] of [.227,.339,.451,.563,.675,.787,.87].entries()){
      const k=B.nv,col=j%2?yellow:black;
      for(const [a,b] of rim)for(const t of [h,H])
        B.v(x+.054*a,y+t,z+.054*b,a,0,b,0,0,...col);
      for(let i=0;i<16;i+=2){
        const a=k+i,b=k+(i+2)%16;
        B.tri(a,a+1,b);B.tri(b,a+1,b+1);
      }
      h=H;
    }
    const k=B.nv;
    for(const [a,b] of rim)B.v(x+.054*a,y+h,z+.054*b,0,1,0,0,0,...black);
    for(let i=1;i<7;i++)B.tri(k,k+i+1,k+i);
    solid(x,z,.132,.132);
  };
  for(const a of [-10.59,-5.68,-2.84,2.92])post(...sidePoint(a,2.98));
  for(const a of [-3.8,-2.8,-1.84,1.84,2.8,3.8])post(...gatePoint(a,4.31));
  // The grey return of the staff entrance has a shallow hood over the
  // two white leaves. Steps and cupboards abut the existing perimeter.
  const h=ground(691.3,689.4);
  box('schoolTile',691.7,h-.31,689.47,1.33,3.75,4.44,'#c4c0b6');
  box('schoolTile',691.7,h+3.36,689.47,1.58,.17,4.64,pale);
  box('plain',690.97,h+.17,688.86,.19,2.37,1.8,pale);
  for(const z of [688.46,689.26]){
    box('foyer',690.86,h+1.53,z,.079,.87,.73,'#3e4b48');
    box('metal',690.76,h+1.06,z,.12,.1,.08,dark);
  }
  box('plain',690.76,h+2.6,688.86,.69,.107,2.02,pale);
  box('plain',690.71,h-.15,688.86,.72,.4,1.97,'#958e85');
  for(const z of [690.17,690.76,691.35]){
    box('metal',690.73,h+.095,z,.52,1.11,.57,'#948e85');
    box('metal',690.45,h+.62,z,.04,.054,.133,dark);
  }
  solid(691.35,689.47,2.06,4.44);
  const cord=[[677.5,693.48],[681.38,698.6],[684.52,703.79],[686.94,707.73]];
  for(const [i,[x,z]] of cord.entries()){
    const Y=ground(x,z);
    globe(W,x,z);
    if(i){
      const [X,Z]=cord[i-1],H=ground(X,Z);
      const point=t=>V(X+(x-X)*t,H+t*(Y-H)+.63-.78*t*(1-t),Z+(z-Z)*t);
      for(let j=0;j<20;j++)beam('plain',point(j/20),point((j+1)/20),.022,.022,j%6<2?'#bb4035':pale);
      W.walls.push([X,Z,x,z]);
    }
  }
  const [x,z]=sidePoint(4.25,4.66),y=ground(x,z);
  cyl('metal',x,y,z,.043,2.98,dark,9);
  const a=-.38,X=x-.5*Math.cos(a),Z=z+.5*Math.sin(a);
  box('metal',X,y+2.83,Z,1.11,.065,.06,dark,a);
  W.sign('',X,y+2.31,Z+.044,a,1.02,1.02,{draw:schoolSign,glow:.05,pixelsPerMetre:240});
  solid(x,z,.12,.12);
  // The scooter gate has diamond wire on a steel frame. Clip two sets
  // of sloping strips at the rails. Both sides share the metal material.
  const wire=W.lin(green),uv=[[0,0],[1,0],[1,1],[0,1]];
  function panel(a,b,A,B,braced=false,posts=[0]){
    const [X,Z]=sidePoint(a,b),[U,T]=sidePoint(A,B),Y=ground(X,Z),H=ground(U,T);
    const point=(t,h)=>V(X+(U-X)*t,Y+(H-Y)*t+h,Z+(T-Z)*t);
    const steel='#334d3b';
    for(const i of posts)beam('metal',point(i,.07),point(i,1.96),.073,.073,steel);
    for(const h of [.19,.95,1.87])beam('metal',point(0,h),point(1,h),.039,.039,steel);
    if(braced){
      // Pale kerb and a braced half-panel to the right of the drain.
      beam('plain',point(0,.154),point(1,.154),.19,.218,'#d2cabb');
      beam('metal',point(.49,.24),point(.49,1.87),.056,.056,steel);
      beam('metal',point(0,1.87),point(.61,.24),.052,.052,steel);
    }
    const w=Math.hypot(A-a,B-b),n=[(Z-T)/w,0,(U-X)/w],mesh=W.buf('metal',X,Z);
    const edge=(d,h)=>{
      const t=d/w;
      return [X+t*(U-X),Y+t*(H-Y)+h,Z+t*(T-Z)];
    };
    const count=Math.ceil((w+1.68)/.18);
    for(let k=1;k<count;k++){
      const start=k*(w+1.68)/count-1.68,l=Math.max(0,start),r=Math.min(w,start+1.68);
      for(const s of [-1,1]){
        const low=1.022+s*(l-start-.84),high=low+s*(r-l);
        mesh.quad(edge(l,low),edge(r,high),edge(r,high+.016),edge(l,low+.016),n,uv,wire);
      }
    }
    W.walls.push([X,Z,U,T]);
  }
  panel(-12.8,5.6,-10.1,5.6,false,[1]);panel(-5.75,5.6,-2.54,5.6,true);
  for(let j=0;j<4;j++){
    const a=-12.8+j*2.565,b=5.6+j*2.6625;
    panel(a,16.25,a+2.565,16.25,false,j===3?[0,1]:[0]);
    for(const x of [-12.8,-2.54])panel(x,b,x,b+2.6625);
  }
  // Low planting under the panels bordering the service entrance.
  for(let j=0;j<14;j++){
    const [x,z]=sidePoint(-2.18,5.93+j*.745);
    box('hedge',x,ground(x,z)+.046,z,.58,.45+.11*Math.cos(j),.78,[.68,.76,.54],-Math.atan2(v,u));
  }
  return sideScooters();
}

export function globe(W,x,z){
  const {ground,cyl,solid}=W,Y=ground(x,z);
  cyl('metal',x,Y-.12,z,.094,1.01,dark,9,.064);
  cyl('metal',x,Y+.85,z,.048,2.1,dark,9);
  cyl('metal',x,Y+2.92,z,.091,.13,dark,9,.22);
  W.ball('schoolLamp',x,Y+3.17,z,.218,'#fff0c7',.91);
  cyl('metal',x,Y+3.14,z,.225,.024,dark,12);
  cyl('metal',x,Y+3.36,z,.105,.088,dark,9,.04);
  solid(x,z,.2,.2);
}

// Short strips of concrete under the unmarked parallel spaces. The dark
// opening at the end of 7座 still has room between the two groups of cars.
function northVerge({ground,buf,D}){
  for(const x of north){
    if(D?.yihuEast&&x>375)continue;
    const z=x<370?917:917.2;
    for(const d of [-2.74,0]){
      const q=[[x+d,z-1.23],[x+d,z+.48],[x+d+2.76,z+.48],[x+d+2.76,z-1.23]];
      buf('lane',x,z).quad(...q.map(([a,b])=>[a,ground(a,b)+.109,b]),[0,1,0],
        q.map(([a,b])=>[a*.4,b*.4]),[.65,.65,.62]);
    }
  }
}

function westVerge(W){
  const {roads,ground,box,cyl,solid,sign}=W,r=roads[19];
  const atEnd=(d,t)=>{
    const [x,z,U,V]=at(r,r.len-d);
    return [x-V*t,z+U*t,Math.atan2(-V,U)];
  };
  for(const side of [-1,1]){
    for(let j=0;j<23;j++){
      if(side===1&&j>17)break;
      if(side<0&&(j===11||j===12||j>=19))continue;
      const [x,z,a]=atEnd(11.4+1.73*j,side*3.62);
      const h=ground(x,z);
      box('hedge',x,h-.145,z,side>0?1.65:2.04,.74+.054*Math.sin(j*3),1.06,[.65,.75,.56],a);
    }
    for(const d of (side>0?[13,34]:[17,31,45])){
      const [x,z]=atEnd(d,side*3.13);
      globe(W,x,z);
    }
  }
  const disc=(d,t,entry)=>{
    const [x,z]=atEnd(d,t),y=ground(x,z);
    cyl('metal',x,y,z,.051,2.76,green,8);
    solid(x,z,.12,.12);
    sign('',x,y+2.45,z-.065,Math.PI,.66,.66,{glow:.047,draw(g,w,h){
      g.translate(w/2,h/2);g.scale(w/100,h/100);
      const fill=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()};
      fill(49,'#eceae1');fill(47,'#c51f23');
      if(entry){g.fillStyle=pale;g.fillRect(-31,-7,62,14)}
      else{
        fill(40,'#173f91');g.fillStyle='#c51f23';g.rotate(.7854);
        g.fillRect(-41,-4,82,8);g.fillRect(-4,-41,8,82);
      }
    }});
    // The back faces the legal direction of travel in the 2017 view.
    const b=W.buf('metal',x,z),c=W.lin('#8c9088');
    const centre=b.v(x,y+2.45,z+.01,0,0,1,0,0,...c);
    for(let k=0;k<=16;k++){
      const a=k*Math.PI/8;
      const n=b.v(x+.318*Math.cos(a),y+2.45+.318*Math.sin(a),z+.01,0,0,1,0,0,...c);
      if(k)b.tri(centre,n-1,n);
    }
  };
  disc(10,-3.32,true);disc(18,3.13,false);
}
