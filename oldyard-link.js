// Southern edge of the former station. See the pale layered fascia,
// dark end panels and round columns in Panyu district's panorama.
// https://www.panyu.gov.cn/img/1/1224/1224700/9801441.jpg
// The underlying road and plaza sit at similar heights in the DEM.
// The arcade height, bend and three flights are a visual interpretation.
import {deck as y} from './oldyard-site.js';
const east=-945.8,stone='#c8bca3',ivory='#f6efde',bronze='#766d5e';
export const yardLinkPlan=[[379,-917.6],[439,-917.6],[443.6,-920.1],
  [449,-928.2],[474,east],[478,east],[496,east]];

export function yardLinkBlocked({x,z,k}){
  if(k>2||x<375||x>500||z< -950||z> -912)return false;
  // Low planting remains under the colonnade. Preserve the two lamps
  // and the row of parked cars against the kerb south of the display.
  if(k===2)return false;
  for(let i=1;i<yardLinkPlan.length;i++){
    const [a,b]=yardLinkPlan[i-1],[c,d]=yardLinkPlan[i],u=c-a,v=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    if(Math.hypot(a+t*u-x,b+t*v-z)<5.2)return true;
  }
  return false;
}

// Original plaza artwork in the photographed pink and ink layout.
// The current image and any actual advertising schedule are unknown.
function display(g,w,h){
  g.save();g.scale(w/1700,h/450);
  g.fillStyle='#171b2c';g.fillRect(0,0,1700,450);
  const palette=['#ff384a','#ff922b','#ffe34e','#6bd764','#33c1f4','#836aea','#f3428f'];
  g.textAlign='center';g.textBaseline='middle';
  for(const x of [225,1475]){
    for(let i=0;i<7;i++){
      const t=i-3,a=Math.sqrt(12.25-t*t)*14;
      g.fillStyle=palette[i];g.beginPath();g.roundRect(x-110-a,167+t*16,2*a,15,6);g.fill();
    }
    g.fillStyle='#fff6de';g.font='700 36px sans-serif';g.fillText('CLIFFORD',x+52,151);
    g.font='600 31px sans-serif';g.fillText('祈 福 新 邨',x+52,197);
    g.fillStyle='#89dce0';g.font='500 21px sans-serif';g.fillText('P A N Y U     /     广 州 番 禺',x,277);
  }
  g.translate(850,0);g.scale((14/30)*1700/800,1);g.translate(-850,0);
  const glow=g.createLinearGradient(450,0,1250,450);
  glow.addColorStop(0,'#ffd1bb');glow.addColorStop(.53,'#fff2db');glow.addColorStop(1,'#f8a3b3');
  g.fillStyle=glow;g.fillRect(450,0,800,450);
  g.save();g.beginPath();g.rect(450,0,800,450);g.clip();
  // Fan-shaped calla lily ribs inspired by the sculptures in front.
  for(const [x,a,s] of [[495,131,1],[1186,58,.92],[1118,310,.48]]){
    for(let i=-9;i<=9;i++){
      g.strokeStyle=i%3===0?'#fff2de':'#eb8189';g.lineWidth=3*s;
      g.beginPath();g.moveTo(x+i*s*1.4,470);
      g.bezierCurveTo(x+i*s*1.3,a+98*s,x+i*s*5,a+25*s,x+i*s*15,a+14*Math.cos(i*.68));
      g.stroke();
    }
  }
  g.fillStyle='#922c46';g.font='700 96px sans-serif';g.fillText('祈 福 广 场',850,186);
  g.font='600 34px sans-serif';g.fillText('CLIFFORD  SQUARE',850,273);
  for(let i=0;i<7;i++){g.fillStyle=palette[i];g.fillRect(759+i*26,330,26,7)}
  g.restore();
  g.fillStyle='rgba(15,12,38,.10)';
  for(let v=0;v<450;v+=4)g.fillRect(0,v,1700,1);
  g.restore();
}

function pier(W,x,z,r,Y){
  const base=W.ground(x,z)-.23;
  W.cyl('plain',x,base,z,r+.12,.43,bronze,12);
  W.cyl('plain',x,base+.42,z,r,Y-base-.42,'#ede8d8',16);
  W.cyl('metal',x,Y-.27,z,r+.075,.27,stone,16);
  W.solid(x,z,2*r+.24,2*r+.24);
}

// Approximate overall dimensions from the indexed Panyu advertising
// guideline, p.97, checked against the proportions in the panorama.
// https://www.panyu.gov.cn/attachment/7/7109/7109256/8325880.pdf#page=97
function billboard(W){
  const z=-920.37,bottom=y-2.02;
  for(const x of [411.3,422.7,434.65]){
    pier(W,x,z+.18,.63,bottom+.02);
    W.box('metal',x,bottom,z+.33,.34,7.8,.34,'#393a40');
  }
  W.box('metal',423,bottom,z,30.24,8.24,.66,'#23242d');
  for(const x of [408.1,416,430,437.9])W.box('metal',x,bottom+.05,z+.4,.16,8.1,.17,'#424350');
  for(let j=0;j<8;j++)W.box('metal',423,bottom+.33+1.07*j,z+.37,29.82,.074,.085,'#3e3e48');
  W.box('metal',423,bottom+8.23,z,30.43,.145,.94,'#303139');
  W.sign('',423,bottom+4.12,z-.348,Math.PI,30,8,
    {bg:'#171b2c',draw:display,glow:1.03,day:.21});
}

// Share a mitred cross-section at each bend. Both the trim and the
// soffit continue around the corner without coplanar end faces.
function arcade(W){
  const deck=yardLinkPlan.slice(0,-1);
  const normals=deck.slice(1).map(([X,Z],i)=>{
    const [x,z]=deck[i],l=Math.hypot(X-x,Z-z);
    return [(z-Z)/l,(X-x)/l];
  });
  const section=deck.map(([x,z],i)=>{
    const [a,b]=normals[i-1]||normals[0],[c,d]=normals[i]||normals.at(-1);
    const div=1+a*c+b*d;
    return (v,h)=>[x+v*(a+c)/div,y+h,z+v*(b+d)/div];
  });
  for(const [i,[nx,nz]] of normals.entries()){
    const [x,z]=deck[i],[X,Z]=deck[i+1],L=Math.hypot(X-x,Z-z);
    const edge=(a,h,b,H,c,m='plain')=>{
      const w=Math.hypot(a-b,h-H);
      const face=[section[i](a,h),section[i+1](a,h),section[i+1](b,H),section[i](b,H)];
      const uv=[[0,0],[L/3,0],[L/3,w/3],[0,w/3]];
      W.buf(m,x,z).quad(...face,[nx*(H-h)/w,(a-b)/w,nz*(H-h)/w],uv,W.lin(c));
    };
    edge(2.1,0,-2.1,0,'#d4c8b3');
    edge(-2.1,-.74,2.1,-.74,stone);
    for(const s of [-1,1]){
      const wall=(a,h,b,H,c,m)=>s>0?edge(a,h,b,H,c,m):edge(-b,H,-a,h,c,m);
      wall(2.1,-.74,2.1,1.11,'#817768');
      wall(2.1,1.11,1.84,1.11,ivory);
      wall(1.84,1.11,1.84,0,stone);
      for(const h of [-.74,-.08,.58]){
        wall(2.1,h,2.2,h,bronze);
        wall(2.2,h,2.2,h+.33,ivory);
        wall(2.2,h+.33,2.1,h+.33,ivory);
      }
      wall(2.12,1.09,2.12,1.215,ivory);
      wall(2.12,1.215,1.8,1.215,ivory);
      wall(1.8,1.215,1.8,1.09,stone);
      if(s===1){
        wall(1.84,1.20,1.84,1.53,'#5c7539','hedge');
        wall(1.84,1.53,1.48,1.53,'#809546','hedge');
        wall(1.48,1.53,1.48,.01,'#64793d','hedge');
      }
    }
    for(let j=0;j<Math.ceil(L/2);j++){
      const t=(j+.5)/Math.ceil(L/2);
      W.box('metal',x+(X-x)*t,y-.779,z+(Z-z)*t,.075,.045,3.96,bronze,Math.atan2(nx,nz));
    }
  }
  const posts=[[387,-917.6],[396,-917.6],[404,-917.6],[414,-917.6],[425,-917.6],
    [436,-917.6],[443.6,-920.1],[449,-928.2],[455.25,-932.6],[461.5,-937],
    [467.75,-941.4],[474,-945.8]];
  for(const [x,z] of posts)pier(W,x,z,.49,y-.73);
}

// Estimate the stair flights at the photographed eastern end. The solid
// side walls keep riders off the stair and out of its decreasing headroom.
function stairs(W){
  const g=W.ground(496,east),rise=(y-g-.08)/42,tread=.34;
  let x=478,h=y;
  function run(n,step,length){
    const next=h-step*n;
    for(let j=0;j<n;j++){
      const u=x+(j+.5)*length,H=h-(j+1)*step;
      W.box('plain',u,g-.35,east,length,H-g+.35,4.2,stone);
      W.box('white',u,H,east,length,.017,4.2,ivory);
    }
    const L=n*length;
    for(const side of [-1,1]){
      const z=east+side*1.94,posts=Math.ceil(L/1.45);
      for(let j=0;j<posts;j++)W.box('metal',x+j*L/posts,h-j*n*step/posts-.17,z,.077,1.29,.077,bronze);
      for(const v of [.5,1.07])W.box('metal',x+L/2,(h+next)/2+v,z,
        Math.hypot(L,h-next),.075,.085,bronze,0,0,Math.atan2(next-h,L));
    }
    x+=L;h=next;
  }
  for(let i=0;i<3;i++){run(14,rise,tread);run(1,0,1.24)}
  for(const s of [-1,1])W.box('metal',496-.05,h,east+s*1.94,.077,1.12,.077,bronze);
  W.solid(487,east,18,4.2);
}

export function makeYardLink(W){
  arcade(W);
  billboard(W);
  stairs(W);
}
