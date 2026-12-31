// Second play terrace in 千色园, south of the paired pavilions.
// The face is visible from three positions on 绿怡东路. See docs/qianse-sun.md.
import {eastKerb,gardenLantern} from './qianse-edge.js';
import {southRow} from './luyi-east-parking.js';

const Z=68.38,half=1.23,front=124.26;
const base=26.217,rise=.167;
const cream='#f5e7d2',red='#ad2841',yellow='#efbd35',sky='#639ab9',teal='#13698c';
// Flight, intermediate landing, shorter flight and upper landing.
const flights=[[117.25,7,.323],[119.511,0,2.727],[122.238,3,.344],[123.27,0,.99]];
const steps=[];
let level=base;
for(const [start,n,tread] of flights)for(let j=0;j<Math.max(1,n);j++){
  if(n)level+=rise;
  steps.push({x:start+j*tread,w:tread,y:level,riser:n>0});
}

export function sunFloor(x,z){
  if(x<117.25||x>=front||Math.abs(z-Z)>half)return;
  return steps.find(q=>x<q.x+q.w)?.y??steps.at(-1).y;
}

const h=steps.at(-1).y;

function arch({buf,lin,box},v,r,H,rise,pointed){
  const B=buf('plain',front,v),uv=[[0,0],[1,0],[1,1],[0,1]];
  const rim=.065,x=front,D=front+.485,Y=h+H+rise+.21;
  const at=(z,y,a=x)=>[a,h+y,v+z];
  const edge=(a,b,c,d,n,k)=>B.quad(a,b,c,d,n,uv,lin(k));
  const color=pointed?teal:sky;
  // Recess the cream returns and sill behind a separate narrow edge.
  box('plain',D+.156,h-.01,v,.32,Y-h,r*2+.19,'#dbd4be');
  for(const s of [-1,1]){
    const u=v+s*(r+rim/2);
    box('plain',front+.23,h,u,.56,H,rim,pointed?cream:sky);
    box('plain',front+.203,h+.002,u,.079,.076,.089,'#ae966e');
  }
  // Space the returns by angle so the curve meets the uprights smoothly.
  const p=j=>{
    const t=Math.sin((j-7)*Math.PI/14);
    const y=H+rise*Math.sqrt((1-Math.abs(t))*(pointed?1+.22*Math.abs(t):1+Math.abs(t)));
    return [at(r*t,y),at(r*t,y,D),at((r+rim)*t,y+rim),at((r+rim)*t,Y-h)];
  };
  let prev=p(0);
  for(let i=1;i<=14;i++){
    const [a,b,c,d]=prev;
    prev=p(i);
    const [A,B1,C,D1]=prev;
    const n=[0,a[2]-A[2],A[1]-a[1]],l=Math.hypot(...n);
    edge(a,A,B1,b,n.map(f=>f/l),cream);
    edge(a,A,C,c,[-1,0,0],pointed?cream:sky);
    edge(c,C,D1,d,[-1,0,0],color);
  }
  // The strip over the right point is visible between the palms.
  // Repeat its colour order from the centre out on the obscured left.
  if(pointed)for(const [i,tint] of [yellow,red,'#287f68'].entries()){
    const s=Math.sign(v-Z),a=s*(i-1)*.48-.24,b=a+.48;
    edge(at(a,3.61,x-.01),at(b,3.61,x-.01),at(b,3.73,x-.01),at(a,3.73,x-.01),[-1,0,0],tint);
  }
  box('plain',front+.3,Y-.018,v,.615,.085,2*r+.19,pointed?teal:sky);
}

function sun(g,w,h){
  g.scale(w/200,h/100);
  g.fillStyle=red;
  g.translate(100,50);
  for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.fillRect(-5,31,10,13)}
  g.beginPath();g.arc(0,0,26,0,Math.PI*2);g.fill();
  g.fillStyle=g.strokeStyle=yellow;
  for(const x of [-9,9]){
    g.beginPath();g.arc(x,-7,3,0,Math.PI*2);g.fill();
  }
  g.beginPath();g.arc(0,1,15,.2,Math.PI-.2);g.lineWidth=3;g.stroke();
}

// Only isolated letters and figures can be read behind the palms.
function tiles(cells){
  const colors=[sky,'#287f68',yellow,red,cream];
  return (g,w,h)=>{
    g.scale(w/200,h/400);
    g.font='bold 78px sans-serif';g.textAlign='center';g.textBaseline='middle';
    cells.forEach(([glyph,tint,ink],i)=>{
      const x=i%2*100,y=Math.floor(i/2)*100;
      g.fillStyle=colors[tint];g.fillRect(x+2,y+2,96,96);
      g.fillStyle=ink;g.fillText(glyph,x+51,y+55);
    });
  };
}

function alphabet(W){
  const {box,sign,solid}=W;
  for(const s of [-1,1])arch(W,Z+s*1.87,.665,2.52,1.015,true);
  arch(W,Z,.585,1.693,.302,false);
  box('plain',front+.246,h+2.203,Z,.545,1.166,2.355,yellow);
  sign('',front-.037,h+2.785,Z,-Math.PI/2,2.27,1.121,{bg:yellow,draw:sun,glow:.02});
  for(const s of [-1,1]){
    const v=Z+s*.932;
    box('plain',front+.27,h,v,.61,2.242,.562,sky);
    const b=W.buf('white',front,v);
    for(let i=0;i<4;i++){
      const p=b.nv;
      for(const [z,y] of [[-.283,0],[.283,0],[-.283,.486]])
        b.v(front-.046,h+.282+i*.486+y,v+s*z,-1,0,0,0,0,...W.lin(yellow));
      const q=b.nv;
      for(const [z,y] of [[-.283,.486],[.283,0],[.283,.486]])
        b.v(front-.046,h+.282+i*.486+y,v+s*z,-1,0,0,0,0,...W.lin(red));
      if(s>0)b.tri(p,p+1,p+2,q,q+1,q+2);
      else b.tri(p,p+2,p+1,q,q+2,q+1);
    }
    const cells=s<0?[['',1,cream],['',0,cream],['',2,red],['2',0,yellow],
      ['',1,cream],['A',0,cream],['',2,red],['4',3,yellow]]:
      [['',0,cream],['6',1,cream],['7',0,yellow],['E',2,red],
        ['V',0,cream],['8',1,yellow],['',3,yellow],['0',4,'#287f68']];
    const z=Z+s*3.383;
    box('plain',front+.412,h,z,.65,3.15,1.565,cream);
    sign('',front+.076,h+1.572,z,-Math.PI/2,1.561,3.133,{bg:cream,draw:tiles(cells),glow:.02,pixelsPerMetre:80});
  }
  // Carry the shallow recesses down to the tiled plinth. There is no
  // evidence of a route through the coloured screen.
  box('pave',front+.405,25.93,Z,.81,h-25.93,8.34,[1.12,1.09,1]);
  box('plain',front+.927,25.93,Z,.273,h-25.93+3.11,8.36,'#c6b5a1');
  box('plain',front+.921,h+3.11,Z,.317,.073,8.39,'#a8957f');
  solid(front+.49,Z,1.15,8.38);
}

function stairs({box,solid,beam,V,buf}){
  // A continuous tiled profile from shoulder to shoulder. Keep the
  // narrow tread edging flush with the same surface used by sunFloor.
  const shoulder=half+.112,wall=.217,span=shoulder-wall/2;
  const tile=buf('pave',front,Z);
  const strip=(x,y,X,Y,c)=>{
    const a=Z-span,b=Z+span,u=(x+y)/3,v=(X+Y)/3;
    tile.quad([x,y,a],[x,y,b],[X,Y,b],[X,Y,a],x===X?[-1,0,0]:[0,1,0],
      [[a/3,u],[b/3,u],[b/3,v],[a/3,v]],c);
  };
  let last=25.69;
  for(const {x,w,y,riser} of steps){
    if(riser){
      strip(x,last,x,y,[.93,.8,.72]);
      strip(x,y,x+.063,y,[1,.87,.72]);
    }
    strip(riser?x+.063:x,y,x+w,y,[1.17,1.04,.97]);
    last=y;
  }
  // Shoulder walls and slim rails. Both landings stay clear.
  for(const s of [-1,1]){
    const z=Z+s*shoulder;
    for(const [a,b,H] of [[117.25,119.511,28.15],[119.511,front,28.34]]){
      box('plain',(a+b)/2,25.68,z,b-a,H-25.68,wall,'#d3c7b2');
      solid((a+b)/2,z,b-a,wall);
    }
    const rail=Z+s*(half-.083);
    for(const i of [0,3,6]){
      const {x,w,y}=steps[i];
      box('metal',x+w/2,y,rail,.045,.736,.045,'#40564a');
    }
    beam('metal',V(117.4115,steps[0].y+.736,rail),V(119.3495,steps[6].y+.736,rail),.049,.052,'#40564a');
  }
}

// Narrow palm beds follow the bend. The raised walls behind the stair
// open onto the lower landing. Only the street side is visible in the run.
function plantedWall({ground,buf,walls,box},a,b,height,depth){
  const X=z=>eastKerb(z)+.54;
  const x=X(a),dx=X(b)-x,len=Math.hypot(dx,b-a),yaw=Math.atan2(dx,b-a);
  const stone=buf('parkTiles',x,a),back=buf('hedge',x,a),n=Math.ceil(len/1.8);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let j=0;j<n;j++){
    const Z=i=>a+(b-a)*i/n;
    const point=(i,d,h)=>[X(Z(i))+d,ground(X(Z(i)),Z(i))+h,Z(i)];
    const u=j*len/n,v=(j+1)*len/n;
    for(const d of [0,depth]){
      const k=d?1:-1;
      stone.quad(point(j,d,-.16),point(j+1,d,-.16),point(j+1,d,height),point(j,d,height),
        [k*c,0,-k*s],[[u*.36,0],[v*.36,0],[v*.36,1],[u*.36,1]],[1,1,1],undefined,[.61,.61,1,1]);
    }
    back.quad(point(j,0,height),point(j+1,0,height),point(j+1,depth,height),point(j,depth,height),
      [0,1,0],[[u,0],[v,0],[v,depth],[u,depth]],[.76,.89,.57]);
    const z=Z(j+.5),x=X(z);
    box('plain',x+.078,ground(x,z)+height-.022,z,.16,.052,len/n+.02,'#b5aea2',yaw);
  }
  for(const z of [a,b])box('plain',X(z)+depth/2,ground(X(z),z)-.137,z,depth,height+.14,.037,'#cbbead');
  const X1=X(b);
  walls.push([x,a,X1,b],[x+depth,a,X1+depth,b],[x,a,x+depth,a],[X1,b,X1+depth,b]);
}

export function family(g,w,h){
  g.scale(w/100,h/100);g.fillStyle='#2159a4';
  g.beginPath();g.arc(50,50,50,0,Math.PI*2);g.fill();
  g.fillStyle=g.strokeStyle='#eeefe9';g.lineCap='round';
  for(const [x,y,r,dir] of [[36,20,7,1],[68,40,5,-1]]){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    g.lineWidth=r*.82;
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(x+s*r*.56,83);g.lineTo(x+s*r*.56,y+r*1.7);
      g.lineTo(x+s*r*2.2,s===dir?52:y+r*4.3);g.stroke();
    }
    g.fillRect(x-r*.72,y+r*1.3,1.44*r,60-y);
  }
}

export function familySign({ground,cyl,solid,sign},z,angle){
  const x=eastKerb(z)-.055,y=ground(x,z);
  cyl('metal',x,y-.05,z,.04,2.37,'#48827c',9);
  solid(x,z,.091,.091);
  sign('',x+.045*Math.sin(angle),y+2.191,z+.045*Math.cos(angle),angle,.614,.614,
    {draw:family,pixelsPerMetre:185,streetPlate:true,glow:.10});
}

export function sunGarden(W){
  if(!W.D?.equ||!southRow(W.roads))return [];
  const {ground,box,solid}=W;
  for(const [a,b,t,d] of [[39.03,42.706,.813,.38],[45.493,48.5,.813,1.16],[48.5,64.2,.813,1.16],
    [64.2,Z-half,2.17,1.58],[Z+half,73.83,2.17,1.58],[73.83,77.78,.85,1.16]])
    plantedWall(W,a,b,t,d);
  stairs(W);alphabet(W);
  for(const s of [-1,1]){
    const z=Z+s*2.849;
    box('plain',121.18,25.85,z,6.17,2.284,2.884,'#c5baa4');
    box('hedge',121.18,28.134,z,6.122,.119,2.862,[.76,.89,.69]);
    solid(121.18,z,6.17,2.884);
  }
  gardenLantern(W,70.55);
  familySign(W,72.14,-1.14);
  const items=[];
  for(const side of [-1,1]){
    for(let i=0;i<3;i++)items.push({x:119.35+1.41*i,z:Z+side*(3.37-.273*i),
      y:28.161,k:2,s:1.07+.15*i,c:[.59,.74,.61]});
  }
  for(const Z of [47.58,51.09,54.61,59.6,62.78,65.64,71.64,75.61]){
    const X=eastKerb(Z)+1.16;
    items.push({x:X,z:Z,y:ground(X,Z)+(Z>64&&Z<74?2.04:.72),k:1,s:.76+.057*Math.sin(Z)});
  }
  return items;
}

export function sunPlants(items,ground){
  for(const t of items){
    if(t.k>2||t.z<42.39||t.z>77.79||t.x<110||t.x>125)continue;
    // The lateral view places the play frame here on the higher court.
    if(t.k===0&&t.z<52){
      if(t.z===42.5){t.x=128.43;t.z=36.74}
      else if(t.z===43.5){t.x=123.19;t.z=36.55}
      else {t.x=t.x<115?118.67:123.62;t.z=54.51}
      continue;
    }
    if(t.k===2&&t.z<45.49)t.z=42.17;
    const x=eastKerb(t.z);
    if(t.k===2){
      if(t.z>Z-half&&t.z<Z+half)t.z=66.16;
      t.x=eastKerb(t.z)+1.14;
      t.y=ground(t.x,t.z)+(t.z>64.2&&t.z<73.83?2.1:.71);
      t.s=.736+.13*Math.sin(t.z);
      t.c=[.655,.85,.54];
    }else if(t.x<x+2.57){
      t.x=x+3.39;
      if(t.z>62){
        t.x=130.53;
        t.s+=.151;
      }
    }
  }
}
