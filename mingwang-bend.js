// The two planted islands and brick pedestrian refuge opposite 4座.
// Photographs and estimated fit in docs/mingwang.md.
import {streetFinish} from './road-wear.js';
import {palmBed} from './hongfu-gardens.js';

const crossing=758.75,up=[0,1,0];
const north=x=>-610.5+.6*(x-721.7)/65.5+4.501;
const south=x=>(x>749.1?-590.8+(x-749.1)/35.9:-590.8+4.1*(x-749.1)/148.4)-4.502;
const centre=x=>(north(x)+south(x))/2;
const radius=x=>(south(x)-north(x))/2-.353;

// Move both stripes together, including the lane paint, walker endpoints
// and pavement strips. Keep the usual offsets if either arm changes.
export function bendCrossings(roads,marks){
  const east=roads[11],west=roads[568];
  if(east?.p[8]?.join()!=='749.1,-590.8'||east.p[9]?.join()!=='785,-589.8'||
     west?.p[0]?.join()!=='787.2,-609.9'||west.p[1]?.join()!=='721.7,-610.5'||
     !marks.has(east)||!marks.has(west))return;
  // The spur next to the green hoarding is unmarked. A procedural
  // T junction here would leave a crossing and pavement in the turn.
  const spur=roads[437];
  if(spur?.p.at(-1)?.join()==='785,-589.8'&&spur.p.at(-2)?.join()==='787.2,-609.9'&&
     marks.get(spur)?.at(-1)>spur.len-10)marks.get(spur).pop();
  for(const [r,i,j] of [[east,8,marks.get(east).length-1],[west,0,0]]){
    const ratio=(crossing-r.p[i][0])/(r.p[i+1][0]-r.p[i][0]);
    marks.get(r)[j]=r.L[i]+ratio*(r.L[i+1]-r.L[i]);
  }
}

function base({ground,buf,roads}){
  const batch=buf(streetFinish(roads[11])[0],760,-600);
  let last;
  for(let i=0;i<=62;i++){
    const x=696+i*1.4,a=north(x),b=south(x);
    const row=Array.from({length:9},(_,j)=>{
      const z=a+(b-a)*j/8+(j===0?-.126:j===8?.126:0);
      return [x,ground(x,z)+(j===0||j===8?.141:.165),z];
    });
    if(last)for(let j=1;j<row.length;j++){
      const q=[row[j],row[j-1],last[j-1],last[j]];
      batch.quad(...q,up,q.map(([x,,z])=>[x*.21,z*.21]),[.969,.95,.927]);
    }
    last=row;
  }
}

const left=crossing-2.58,right=crossing+2.58,start=north(left)+.25,end=south(left)-.15;
export function onMingwangRefuge(x,z){
  return x>=left&&x<=right&&z>=start&&z<=end;
}
function refuge({patch,ball,buf,lin,solid,ground,rng}){
  const random=rng(756);
  const stones=[-1.725,-.575,.575,1.725];
  patch(left,start,right,end,28,(g,w,d)=>{
    // The two orientations interlock. A straight soldier course frames
    // each side where the brickwork meets the planting.
    const unit=w/32;
    g.fillStyle='#764e48';g.fillRect(0,0,w,d);
    function brick(x,y,W,H){
      g.fillStyle=['#b47971','#b0736c','#a56966','#bd817a'][Math.floor(random()*4)];
      g.fillRect(x*unit+.009,y*unit+.009,W*unit-.018,H*unit-.018);
    }
    for(let j=-1;j<d/unit;j++)for(let i=-4-(j%4);i<32;i+=4){
      brick(i,j,2,1);
      brick(i+2,j,1,2);
    }
    for(const x of [0,30]){
      g.fillStyle='#764e48';g.fillRect(x*unit,0,2*unit,d);
      for(let j=0;j<d/unit;j++)brick(x,j,2,1);
    }
    g.fillStyle='#cebfa8';g.fillRect(0,0,w,.17);g.fillRect(0,d-.17,w,.17);
    for(const u of stones){
      const shade=g.createRadialGradient(u+2.58,.375,.19,u+2.58,.375,.38);
      shade.addColorStop(0,'#392d2abb');shade.addColorStop(1,'#392d2a00');
      g.fillStyle=shade;g.fillRect(u+2.2,0,.76,.76);
    }
  },.207);
  // Each stone sits on a low flared foot with a pale bevel. Stop the
  // profile inside the sphere and omit both hidden end caps.
  const batch=buf('plain',crossing,start),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(const offset of stones){
    const x=crossing+offset,Z=start+.375,g=ground(x,Z);
    for(let i=0;i<10;i++){
      const p=(j,r,y)=>[x+r*Math.cos(j*Math.PI/5),g+y,Z+r*Math.sin(j*Math.PI/5)];
      const t=(i+.5)*Math.PI/5;
      for(const [r,h,R,H,c] of [[.234,.17,.234,.252,'#89827f'],[.234,.252,.181,.278,'#b6aea4'],
        [.181,.278,.132,.344,'#9e9791']]){
        const slope=Math.atan2(r-R,H-h);
        batch.quad(p(i,r,h),p(i,R,H),p(i+1,R,H),p(i+1,r,h),
          [Math.cos(t)*Math.cos(slope),Math.sin(slope),Math.sin(t)*Math.cos(slope)],uv,lin(c));
      }
    }
    ball('plain',x,g+.499,Z,.222,'#a8a5a3');
    solid(x,Z,.414,.414);
  }
}

export function mingwangBend(site){
  const {ground,box}=site;
  if(site.D?.hongfu)worksGate(site);
  base(site);
  palmBed(site,698.45,left,centre,radius);
  palmBed(site,right,772.48,centre,radius);
  refuge(site);
  const items=[];
  for(const [i,x]of [703.6,710.4,717.1,724.3,731.2,738.1,745.4,751.6,764.1,769.5].entries()){
    const z=centre(x),y=ground(x,z);
    items.push({x,z,y:y+.57,k:1,s:.525+.055*Math.cos(i*2.5),stretch:1.21+.057*Math.sin(i*3.7),
      azimuth:i*2.4,c:[.89,1.04,.74]});
    // Three sloped supports tied around each narrow trunk.
    for(let j=0;j<3;j++){
      const a=j*2*Math.PI/3+i*.84;
      box('metal',x+.407*Math.sin(a),y+.828,z+.407*Math.cos(a),.053,.053,1.72,
        '#b1a78e',a,1.134);
    }
    site.cyl('metal',x,y+2.39,z,.126,.133,'#595340',8);
  }
  return items;
}

// Temporary return seen from the eastern end of the street. The longer
// green run across the excavation itself belongs to hongfu-site.js.
export function worksGate({ground,patch,box,walls,rng}){
  const rand=rng(43995);
  patch(791,-606,813,-586,5,(g,w,d)=>{
    g.beginPath();
    for(const [i,[x,z]]of [[2.7,0],[22,0],[22,17.5],[17,d],[0,19.4],[.9,9]].entries())
      g[i?'lineTo':'moveTo'](x,z);
    g.closePath();g.clip();g.fillStyle='#86827b';g.fillRect(0,0,w,d);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      g.fillStyle=['#99958b','#a29b91','#94928d'][Math.floor(rand()*3)];
      g.fillRect(i*5.5,j*5,5.46,4.95);
    }
    for(let i=0;i<3000;i++){
      g.fillStyle=i%2?'#655f5739':'#ede7d525';
      g.fillRect(w*rand(),d*rand(),.21,.22);
    }
  },.083);
  const abut=[[799,-604.5],[798.1,-595.3],[811.35,-593.64]];
  for(let i=1;i<abut.length;i++){
    const [a,b]=abut[i-1],[A,B]=abut[i],length=Math.hypot(A-a,B-b);
    const n=Math.ceil(length/1.55),w=length/n,ry=Math.atan2(b-B,A-a);
    const c=Math.cos(ry),s=Math.sin(ry);
    walls.push([a,b,A,B]);
    for(let j=0;j<n;j++){
      const x=a+c*w*(j+.5),z=b-s*w*(j+.5),g=ground(x,z);
      const steel=j%3===1?'#c3c2ad':'#c9c7b1';
      box('metal',x,g-.25,z,w+.01,2.14,.044,steel,ry);
      box('metal',x,g+1.89,z,w+.01,.047,.08,'#a2a18a',ry);
      for(let k=-3;k<3;k++){
        const u=k*w/6;
        box('metal',x+c*u,g-.17,z-s*u,.026,2.06,.094,k===-3?'#82857a':'#b4b3a0',ry);
      }
    }
  }
  // Short black barriers with yellow bands and two outward feet.
  for(const [x,z,yaw]of [[795.4,-596.2,1.39],[796.67,-594.28,-.27],
    [800.96,-593.37,-.07],[804.24,-592.99,-.16],[808.1,-592.4,-.21]]){
    const at=u=>[x+u*Math.cos(yaw),z-u*Math.sin(yaw)];
    const shade='#25282a',band='#d59c31',a=at(-1),b=at(1);
    walls.push([...a,...b]);
    const g=ground(x,z);
    const slope=Math.atan2(ground(...b)-ground(...a),2);
    for(const h of [.33,1.1]){
      box('metal',x,g+h,z,2.03,.038,.039,shade,yaw,0,slope);
      for(const u of [-.72,.72]){
        const [X,Z]=at(u);
        box('metal',X,g+h+u*Math.tan(slope)-.002,Z,.185,.043,.044,band,yaw,0,slope);
      }
    }
    for(let i=-3;i<=3;i++){
      const [X,Z]=at(i/3),y=g+i*Math.tan(slope)/3;
      if(Math.abs(i)===3){
        box('metal',X,y+.081,Z,.049,.045,.464,shade,yaw);
        box('metal',X,y+.102,Z,.04,1.01,.042,shade,yaw);
        box('metal',X,y+.81,Z,.044,.12,.046,band,yaw);
      }else box('metal',X,y+.348,Z,.022,.763,.024,shade,yaw);
    }
  }
}
