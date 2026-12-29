// At the south driveway from 学院路. The lawn and paper colours are
// visible in the two 2017 views, but the small text cannot be read.
import {schoolVerge} from './college-road.js';

const metal='#9aabae',dark='#404d53',cream='#dadbd2',up=[0,1,0];
const X=248.16,Z=-123.189;
const apron=[[-119.94,-115.39],[-114.46,-112.24]];
const west=246.992,east=248.032;
export const noticeApron=(x,z)=>x>=west&&x<=east&&apron.some(([a,b])=>z>=a&&z<=b);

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
    const z=Z+d*.823;
    box('metal',x,y+.975,z,.087,1.064,1.417,dark);
    box('metal',x-.038,y+1.002,z,.028,1.013,1.356,metal);
    for(const s of [-1,1]){
      const u=z+s*.577;
      cyl('metal',x+.052,y-.044,u,.031,2.104,metal,7);
      box('metal',x-.058,y+(s>0?1.989:1.023),z,.043,.023,1.346,cream);
      box('metal',x-.064,y+1.325,z+s*.686,.036,.121,.025,metal);
    }
    box('metal',x-.01,y+2.037,z,.139,.043,1.467,metal);
    sign('',x-.061,y+1.508,z,-Math.PI/2,1.302,.934,
      {draw:(g,w,h)=>panelArt(g,w,h,d<0),bg:cream,pixelsPerMetre:99,glow:.064});
  }
  cyl('metal',x-.11,y-.045,Z,.073,4.72,'#707877',10,.055);
  cyl('metal',x-.11,y+.038,Z,.104,1.334,'#525c5c',9);
}

function stands({ground,box,cyl,buf,solid,lin,roadY,roads}){
  const lift=roadY(roads[192].c)+.11;
  const B=buf('pave',west,-118),stone=lin('#a8a89f'),border=lin('#858379');
  // Three parked scooters behind the through pavement. The broad
  // break in the paving keeps the existing tree at (247.3,-115).
  const rows=[
    [247.423,-118.572,-3.017,'#e5e9df'],
    [247.504,-116.512,-2.962,'#e6ad29'],
    [247.453,-113.35,-2.986,'#353842']
  ];
  const p=(x,z,h=lift)=>[x,ground(x,z)+h,z];
  const add=(q,n,c)=>B.quad(...q,n,q.map(([x,y,z])=>[.46*x,.46*(z-y)]),c);
  for(const [a,b] of apron){
    const count=Math.ceil((b-a)/.72);
    for(let k=0;k<count;k++){
      const z=a+k*(b-a)/count,Z=a+(k+1)*(b-a)/count;
      add([p(west,z),p(west,Z),p(east,Z),p(east,z)],up,stone);
      for(const x of [west,east])
        add([p(x,z),p(x,Z),p(x,Z,-.035),p(x,z,-.035)],[x===west?-1:1,0,0],border);
    }
    for(const z of [a,b])
      add([p(west,z),p(east,z),p(east,z,-.035),p(west,z,-.035)],[0,0,z===a?-1:1],border);
  }
  const x=247.254,z=-119.673,y=ground(x,z)+lift;
  box('plain',x,y-.017,z,.327,.094,.327,'#232628');
  solid(x,z,.322,.322);
  for(let i=0;i<6;i++)cyl('plain',x,y+.077+i*.084,z,.139-i*.016,.084,
    i===5?'#212527':i%2?cream:'#a33d37',8,.123-i*.016);
  return rows.map(([x,z,s,c])=>({x,z,s,k:5,c:lin(c),y:ground(x,z)+lift}));
}

export function schoolNotices(W){
  if(!W.D?.academy||!schoolVerge(W.roads))return [];
  display(W);
  return stands(W);
}
