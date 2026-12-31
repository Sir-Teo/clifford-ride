// At the south driveway from 学院路. The lawn and paper colours are
// visible in the two 2017 views, but the small text cannot be read.
import {noticeBed} from './academy-entrance-plan.js';
import {schoolVerge} from './college-road.js';
import {driveWalk} from './academy-drive-gates.js';

const metal='#9aabae',dark='#404d53',cream='#dadbd2',up=[0,1,0];
const {x:X,z:Z}=noticeBed;
const west=246.992,east=248.032;
const apron=[[-119.94,-115.39,west,east],[-114.46,-112.24,west,east],
  [-134.978,-131.56,246.973,251.322]];
const curb=x=>-131.545-(x-246.973)*2.1/26.2;
export const noticeApron=(x,z)=>driveWalk(x,z)||x>=246.973&&x<=251.322&&
  apron.some(([a,b,l,r])=>z>=a&&z<=b&&x>=l&&x<=r&&(a>-130||z<=curb(x)));

function panelArt(g,w,h,building){
  g.scale(w/144,h/94);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(x,y,X,Y,d,c)=>{
    g.beginPath();g.strokeStyle=c;g.lineWidth=d;g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  };
  rect(0,0,144,94,'#cbd3cf');
  if(building){
    const sky=g.createLinearGradient(0,0,0,91);
    sky.addColorStop(0,'#256196');sky.addColorStop(.4,'#8bc8df');sky.addColorStop(1,'#f3f4e9');
    rect(0,0,144,90,sky);
    for(let j=0;j<4;j++){
      const n=5+j*2;
      for(let k=0;k<n;k++)rect(72-4*n+8*k,8+6*j,6,3,j?'#f9f6e4':'#eeda8b');
    }
    for(let x=0;x<144;x+=8){
      const y=46+Math.abs(x-71)*.234;
      rect(x,y,8,81-y,'#f4f0df');
      for(let k=0;k<3;k++)rect(x+1,y+3+6*k,6,4,'#5a818a');
    }
    rect(0,81,144,13,'#658069');rect(37,52,70,29,'#f2f3ee');
    rect(57,59,30,22,'#335768');
    for(const x of [43,51,65,79,90,99])rect(x,59,4,22,'#b9c2bb');
    for(const x of [36,73])line(x,52,x===36?73:107,x===36?39:52,4,'#f1f4f2');
    rect(45,82,57,3,'#bfc8cb');rect(37,85,75,3,'#e3ded2');
  }else{
    // Overlapping pale sheets pinned inside the second case.
    for(const [x,y,d,t,c] of [[5,4,42,61,'#eeeede'],[52,4,47,77,'#e9ede9'],
      [104,4,35,51,'#e6ece7'],[18,53,34,36,'#bed8b1'],[87,47,48,42,'#bbd6bd']]){
      rect(x+1,y+2,d,t,'#8a9e9d');rect(x,y,d,t,c);
      rect(x+7,y+5,d-14,2,'#718a89');
      for(let j=0;j<(t-12)/4;j++)rect(x+4,y+11+j*4,d-9-j%4*2,1,'#a6b5ad');
      rect(x+d/2-1,y+1,2,2,'#9b5143');
    }
  }
  line(12,94,47,0,19,'#ffffff20');line(37,94,72,0,4,'#ffffff28');
}

function display({ground,box,cyl,sign,solid,buf,lin}){
  const x=247.65,y=ground(x,Z);
  // Rounded nose of the low bed. Follow both slopes at the stone rim.
  const leafy=buf('hedge',X,Z),stone=buf('kerb',X,Z);
  function point(a,t,h){
    const u=X+t*1.18*Math.cos(a),v=Z+t*1.727*Math.sin(a);
    return [u,ground(u,v)+h,v];
  }
  const grey=lin('#b4b1a2'),green=[.69,.89,.48];
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12,b=(j+1)*Math.PI/12,m=(a+b)/2;
    const edge=(B,r,R,h,H,c,f)=>{
      const q=[point(a,r,h),point(b,r,h),point(b,R,H),point(a,R,H)];
      const normal=h===H?up:[Math.cos(m),0,Math.sin(m)];
      const u=j*.38,v=u+.38,t=H+(r-R)*.6;
      const uv=h===H?q.map(([x,,z])=>[x,z]):[[u,h],[v,h],[v,t],[u,t]];
      B.quad(...q,normal,uv,c,undefined,f);
    };
    edge(stone,1,1,-.064,.278,grey);
    edge(stone,1,.911,.278,.278,grey);
    edge(leafy,.94,.94,.269,.787,green,[.35,.38,.89,.91]);
    edge(leafy,.94,.814,.787,.869,green);
    edge(leafy,.814,0,.869,.869,green);
  }
  solid(X,Z,2.029,2.251);
  for(const d of [-1,1]){
    solid(X,Z+d*1.352,1.433,.519);
    // From the southern end of the crossing the sheet case is square
    // to the camera while the blue one recedes behind the pole.
    const z=Z+d*.823,yaw=d*.35,c=Math.cos(yaw),s=Math.sin(yaw);
    const pos=(u,h,v=0)=>[x+c*u+s*v,y+h,z-s*u+c*v];
    const frame=(u,h,v,w,H,D,tint)=>box('metal',...pos(u,h,v),w,H,D,tint,yaw);
    frame(0,.975,0,.087,1.064,1.417,dark);
    frame(-.038,1.002,0,.028,1.013,1.356,metal);
    for(const side of [-1,1]){
      frame(.052,-.044,side*.642,.055,2.104,.055,metal);
      frame(-.058,side>0?1.989:1.023,0,.043,.023,1.346,cream);
      frame(-.064,1.325,side*.686,.036,.121,.025,metal);
    }
    frame(-.01,2.037,0,.139,.043,1.467,metal);
    sign('',...pos(-.061,1.508),yaw-Math.PI/2,1.302,.934,
      {draw:(g,w,h)=>panelArt(g,w,h,d<0),bg:cream,pixelsPerMetre:99,glow:.064});
  }
  cyl('metal',x-.11,y-.045,Z,.073,4.72,'#707877',10,.055);
  cyl('metal',x-.11,y+.038,Z,.104,1.334,'#525c5c',9);
}

// A blue umbrella shades a small red two-wheeler by the yellow box.
// Lift the hem slightly over the handlebar and the umbrella's hub.
function canopy({buf,cyl,ground,lin,box,solid,sign},lift){
  const x=248.694,z=-133.42,y=ground(x,z)+lift;
  const cloth=buf('white',x,z),n=10,mast=x+.216;
  // The clamp reaches the handlebar on either scooter model.
  cyl('metal',mast,y+.828,z,.016,1.078,dark,7);
  box('metal',mast+.109,y+.843,z,.24,.033,.036,dark);
  cyl('metal',mast+.214,y+.806,z,.026,.116,dark,7);
  cyl('metal',mast,y+1.879,z,.034,.061,metal,7,.022);
  const p=(a,t,h=0)=>{
    const u=t*Math.cos(a),v=t*Math.sin(a);
    return [mast+u*.754,y+1.912-.224*t*t-.086*u+h,z+v*.551];
  };
  const uv=[[0,0],[1,0],[1,1],[0,1]],sky=lin('#65beed'),rib=lin('#247dab');
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,m=(a+b)/2;
    const normal=[.166+.369*Math.cos(m),.898,.39*Math.sin(m)];
    for(let j=0;j<3;j++){
      const r=j/3,t=(j+1)/3;
      cloth.quad(p(a,r),p(m,r),p(m,t),p(a,t),normal,uv,sky,undefined,[.81,.959,1,.886]);
      cloth.quad(p(m,r),p(b,r),p(b,t),p(m,t),normal,uv,sky,undefined,[.959,.836,.886,1]);
      cloth.quad(p(a,r,.004),p(a+.024,r,.004),p(a+.024,t,.004),p(a,t,.004),normal,uv,rib);
    }
    for(const t of [a,m]){
      const T=t+(b-a)/2;
      const hem=u=>p(u,1,u===m?-.053:-.016);
      cloth.quad(p(t,1),p(T,1),hem(T),hem(t),[Math.cos(m),0,Math.sin(m)],uv,rib);
    }
  }
  // The original wording cannot be read. Set two short lines drawn
  // from the school name and street address in the same pale type.
  const X=247.454,Z=-134.302,Y=ground(X,Z)+lift,yaw=-.906;
  const foot=buf('metal',X,Z);
  const ring=(i,r)=>[X+r*Math.cos(i*Math.PI/10),Y+.018,Z+r*Math.sin(i*Math.PI/10)];
  const iron=lin(dark);
  for(let i=0;i<20;i++)foot.quad(ring(i,.222),ring(i+1,.222),ring(i+1,.258),ring(i,.258),up,uv,iron);
  box('metal',X,Y+.009,Z,.037,.026,.49,dark,yaw);
  cyl('metal',X,Y+.01,Z,.017,1.185,dark,8);
  box('metal',X,Y+.596,Z,.546,.634,.048,metal,yaw);
  sign(['祈福英校','学院路1号'],X+.026*Math.sin(yaw),Y+.914,Z+.026*Math.cos(yaw),
    yaw,.507,.596,{bg:'#473874',fg:'#eceadf',fill:.512,pixelsPerMetre:189,glow:.074});
  solid(X,Z,.478,.487);
}

function stands(W){
  const {ground,box,cyl,buf,solid,lin,roadY,roads}=W;
  const lift=roadY(roads[192].c)+.11;
  const B=buf('pave',west,-118),stone=lin('#bccbd6'),border=lin('#929899');
  // Three scooters south of the crossing, one beside the gate. The broad
  // break in the paving keeps the existing tree at (247.3,-115).
  const rows=[
    [247.423,-118.572,-3.017,'#e5e9df'],
    [247.504,-116.512,-2.962,'#e6ad29'],
    [247.453,-113.35,-2.986,'#353842'],
    [248.694,-133.42,1.521,'#a3282a']
  ];
  const p=(x,z,h=lift)=>[x,ground(x,z)+h,z];
  const add=(q,n,c)=>B.quad(...q,n,q.map(([x,y,z])=>[.46*x,.46*(z-y)]),c);
  for(const [a,b,west,east] of apron){
    const count=Math.ceil((b-a)/.72);
    const edge=(x,z,h)=>p(x,a< -130&&z===b?curb(x):z,h);
    for(let k=0;k<count;k++){
      const z=a+k*(b-a)/count,Z=k+1===count?b:a+(k+1)*(b-a)/count;
      add([edge(west,z),edge(west,Z),edge(east,Z),edge(east,z)],up,stone);
      for(const x of [west,east])
        add([edge(x,z),edge(x,Z),edge(x,Z,-.035),edge(x,z,-.035)],[x===west?-1:1,0,0],border);
    }
    for(const z of [a,b])
      add([edge(west,z),edge(east,z),edge(east,z,-.035),edge(west,z,-.035)],[0,0,z===a?-1:1],border);
  }
  const x=247.254,z=-119.673,y=ground(x,z)+lift;
  box('plain',x,y-.017,z,.327,.094,.327,'#232628');
  solid(x,z,.322,.322);
  for(let i=0;i<6;i++)cyl('plain',x,y+.077+i*.084,z,.139-i*.016,.084,
    i===5?'#212527':i%2?cream:'#a33d37',8,.123-i*.016);
  canopy(W,lift);
  return rows.map(([x,z,s,c])=>({x,z,s,k:5,c:lin(c),y:ground(x,z)+lift}));
}

export function schoolNotices(W){
  if(!W.D?.academy||!schoolVerge(W.roads))return [];
  display(W);
  return stands(W);
}
