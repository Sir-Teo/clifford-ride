// Street details at 倚湖湾 5 and 6. See docs/yihu-pair.md for the
// camera sequence and the distinction between stops and marked bays.
import {crest} from './yihu-one-garden.js';
import {patch,pavers,chain} from './yihu-drive-garden.js';
import {pairBrick} from './yihu-junction.js';

const iron='#252427',yellow='#fbb62d',light='#e8e2cd',red='#ae352c',lane=[.366,.323,.297];

function island(W,t,items,six){
  const {box,ground,cyl,walls}=W,{x,z}=t.lobby;
  const edge=917.16;
  patch(W,x,(edge+z-.13)/2,six?23.1:23.2,edge-z+.13,lane);
  const middle=six?916.249:915.68,depth=six?.981:1.835,w=six?3.194:5.052;
  // Two curved kerb returns narrow to a point, with the hedge just inside.
  const steps=24;
  for(let j=0;j<steps;j++){
    const a=(j+.5)*2/steps-1,u=x+a*w,v=depth*Math.sqrt(1-a**6),y=ground(u,middle);
    box('plain',u,y+.037,middle,w/12+.006,.174,v,'#706557');
    box('hedge',u,y+.198,middle,w/12+.014,.328,v-.103,j%5?'#95a546':'#9ca64a');
    box('hedge',u,y+.202,middle+.318*v,w/12+.02,.216,.351*v,'#c7c144');
    for(const s of [-1,1])walls.push([u-w/24,middle+s*v/2,u+w/24,middle+s*v/2]);
  }
  crest(W,x,middle+.069,six?6:5);
  if(six)return;
  for(const s of [-1,1]){
    items.push({x:x+s*4.284,z:middle-.26,k:1,s:1.063,stretch:1.12,azimuth:s});
    // The bars stand on broad weighted blocks rather than permanent posts.
    for(const side of [0,1]){
      if(s<0&&side===0)continue;
      const X=x+side*s*4.27,Z=916.888,Y=ground(X,Z)+.11;
      for(let j=0;j<3;j++)box('plain',X,Y+j*.134,Z,.439,.135,.366,j===1?iron:yellow);
    }
    for(let j=0;j<8;j++){
      const X=x+(j+.5)*s*.534;
      box('metal',X,ground(X,916.882)+.399,916.882,.535,.038,.042,j%2?yellow:iron);
    }
    walls.push([x,916.882,x+s*4.27,916.882]);
    for(let i=0;i<7;i++)items.push({x:x+s*(4.54+i*.778),z:z+.633,k:2,s:.861,c:[.779,.851,.449]});
  }
  for(const X of [309.23,309.811]){
    const Z=916.8,Y=ground(X,Z)+.117;
    box('plain',X,Y,Z,.434,.071,.429,iron);
    for(let j=0;j<5;j++)cyl('plain',X,Y+.068+j*.107,Z,.177-j*.029,.108,j%2?light:'#274886',8,.148-j*.029);
  }
  blooms(W,315.02,915.75,true);
}
export function blooms({ground,box,ball,walls,buf,lin},x,z,trim=false){
  const y=ground(x,z)+.108;
  box('plain',x,y,z,.697,.786,.69,'#934938');
  box('plain',x,y+.759,z,.772,.083,.753,'#a85a42');
  if(trim){
    box('plain',x,y+.677,z,.756,.044,.745,'#77322a');
    box('plain',x,y+.734,z,.735,.028,.73,'#512821');
  }
  ball('hedge',x,y+.894,z,.394,'#536b39',.50);
  // The 2017 views show low, pointed clusters spreading over the rim.
  // Tilt the outer leaves down into the existing foliage.
  const leaves=buf('white',x,z),uv=[[0,0],[0,1],[1,1],[1,0]];
  const tints=[red,'#f39b87','#d55351','#f0a39a'].map(lin);
  for(let i=0;i<18;i++){
    const a=i*2.4,r=.36*Math.sqrt(i/18),X=x+r*Math.cos(a),Z=z+r*Math.sin(a);
    const h=y+1.087-.69*r*r;
    for(let j=0;j<7;j++){
      const t=a+j*2*Math.PI/7,u=Math.cos(t),v=Math.sin(t);
      const slope=.28-.18*(j%3)-r*Math.cos(t-a);
      const p=(d,w,b)=>[X+u*d-v*w,h+d*slope+b,Z+v*d+u*w];
      const f=1/Math.hypot(1,slope);
      leaves.quad(p(0,0,0),p(.063,.046,.032),p(.138,0,-.011),p(.063,-.046,.032),
        [-u*slope*f,f,-v*slope*f],uv,tints[(i+j)%4],undefined,[.48,1,.76,.83]);
    }
  }
  walls.push([x-.334,z,x+.334,z]);
}

// Populated only when the matching 6座 garden is built.
export let pairRampFloor;
function ramp(W,t){
  const {buf,ground,walls}=W,X=347.41,Z=913.719,end=916.791;
  const B=buf('plain',X,Z),uv=[[0,0],[1,0],[1,1],[0,1]],top=t.lobby.y+.314;
  const low=ground(X,end)+.125,turn=low+(top-low)*.377;
  // The return rises from the level corner to the doors. Follow its
  // slopes with the rails, keeping the opening on the side of the stairs.
  const lip=352.486,run=.33;
  const p=(x,y,z)=>[x,y,z],left=X-.637,right=X+.637,back=Z-.625,front=Z+.625;
  const up=[0,1,0],dark=[.028,.026,.024],edge=[.242,.196,.147];
  B.quad(p(left,turn,back),p(left,turn,front),p(right,turn,front),p(right,turn,back),up,uv,lane);
  B.quad(p(right,turn,back),p(right,turn,front),p(lip,top,front),p(lip,top,back),up,uv,lane);
  B.quad(p(left,turn,front),p(left,low,end),p(right,low,end),p(right,turn,front),up,uv,lane);
  function rail(a,b,count,skipStart=false){
    const [x,y,z]=a,[u,v,w]=b,len=Math.hypot(u-x,w-z),dx=(u-x)/len,dz=(w-z)/len;
    const point=(t,h,r=0)=>p(x+t*(u-x)+dz*r,y+t*(v-y)+h,z+t*(w-z)-dx*r);
    walls.push([x,z,u,w]);
    B.quad(point(0,-.99),point(0,0),point(1,0),point(1,-.99),[dz,0,-dx],uv,edge);
    // Crossed strips keep the slim posts visible from both approaches.
    for(let i=skipStart?1:0;i<=count;i++){
      const [X,Y,Z]=point(i/count,0);
      for(const [a,b] of [[.022,0],[0,.022]]){
        const q=(s,h)=>p(X+s*a,Y+h,Z+s*b);
        B.quad(q(-1,0),q(1,0),q(1,.879),q(-1,.879),[-b/.022,0,a/.022],uv,dark);
      }
    }
    for(const h of [.224,.589,.832]){
      for(const r of [-1,1]){
        const q=[point(0,h,r*.025),point(0,h+.047,r*.025),point(1,h+.047,r*.025),point(1,h,r*.025)];
        if(r<0)q.reverse();
        B.quad(...q,[dz*r,0,-dx*r],uv,dark);
      }
      B.quad(point(0,h+.047,.025),point(0,h+.047,-.025),point(1,h+.047,-.025),point(1,h+.047,.025),up,uv,dark);
    }
  }
  rail(p(left,low,end),p(left,turn,front),6);
  rail(p(left,turn,front),p(left,turn,back),3,true);
  // Both rails follow the same sloping deck up to the stair opening.
  rail(p(left,turn,back),p(right,turn,back),3,true);
  rail(p(right,turn,back),p(351.583,turn+(top-turn)*(351.583-right)/(lip-right),back),10,true);
  rail(p(right,turn,front),p(right,low,end),6,true);
  rail(p(lip,top,front),p(right,turn,front),12);
  // The entrance photo shows three dark nosings. Fit the side return
  // to the paved court without extending into the hedge approach.
  const drop=(top-ground(lip+3*run,Z)-.12)/4;
  for(let i=0;i<3;i++){
    const x=lip+i*run,y=top-drop*(i+1),u=x+run;
    B.quad(p(x,y,front),p(u,y,front),p(u,y,back),p(x,y,back),up,uv,lane);
    B.quad(p(x,y-.8,front),p(u,y-.8,front),p(u,y,front),p(x,y,front),[0,0,1],uv,edge);
    B.quad(p(x,y,front),p(x,y,back),p(x,y+drop,back),p(x,y+drop,front),[1,0,0],uv,dark);
  }
  const toe=lip+3*run;
  B.quad(p(toe,top-1,front),p(toe,top-1,back),p(toe,top-3*drop,back),p(toe,top-3*drop,front),[1,0,0],uv,dark);
  walls.push([lip,front,toe,front]);
  const {x:cx,z:cz}=t.lobby;
  pairRampFloor=(x,z)=>{
    if(x<left||x>=toe||z<back||z>end||z>front&&x>right){
      if(Math.abs(x-cx)<=11.55&&z>=cz-.13&&z<=917.16)return ground(x,z)+.12;
      return;
    }
    if(z>front)return turn+(low-turn)*(z-front)/(end-front);
    if(x<=right)return turn;
    if(x<=lip)return turn+(top-turn)*(x-right)/(lip-right);
    return top-drop*(1+Math.floor((x-lip)/run));
  };
  blooms(W,349.19,916.307,true);
}

function fireLane(W,items){
  const {box,cyl,ball,ground,walls,sign}=W;
  pairBrick(W);
  // Hollow pavers south of the scooter stands. Distances between rows
  // match the 2.7 m body spacing in the paired car overlay.
  for(const s of [-1,1]){
    pavers(W,384+s*5.496,909.65);
    const x=384+s*3.29;
    patch(W,x,890.617,1.233,26.936,lane);
    for(let j=0;j<19;j++){
      const z=878.238+j*1.347;
      if(j===6||s>0&&j===16)continue;
      items.push({k:5,x:x+.114*Math.sin(j),z,s:-s*(1.171+.127*Math.cos(j)),
        c:[ [.057,.039,.055],[.241,.039,.031],[.387,.384,.322],[.056,.083,.121] ][(j+(s+1))%4]});
    }
    for(let j=0;j<21;j++)items.push({k:2,x:x+1.185*s,z:877.796+j*1.24,
      s:j%3?1.236:1.333,c:j%5?[.657,.811,.498]:[.533,.253,.288]});
    for(let j=0;j<8;j++)items.push({k:2,x:x+s*(.302+j*.631),z:916.19,
      s:1.197,c:j%4?[.664,.799,.361]:[.918,.861,.454]});
    const p=384+s*1.533;
    chain(W,Math.min(x,p),Math.max(x,p),875.781,true,true);
  }
  // Portable sign faces the park. There is room either side of the
  // centreline for opposing bicycles, including their handlebar clearance.
  const x=381.824,z=875.349,y=ground(x,z)+.161;
  box('metal',x,y+.518,z,.896,.61,.062,'#27588e');
  for(const u of [x-.438,x+.438]){
    box('metal',u,y,z,.032,1.146,.035,light);
    box('metal',u,y,z,.048,.048,.556,light);
  }
  walls.push([x-.449,z,x+.449,z]);
  sign?.('',x,y+.826,z-.035,Math.PI,.865,.58,{bg:'#285d98',pixelsPerMetre:145,glow:.024,
    draw(g,w,h){
      g.fillStyle='#f5f0de';g.font='bold '+h*.315+'px sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      g.fillText('消防通道',w/2,h*.287,w*.93);g.fillText('禁止停车',w/2,h*.721,w*.93);
    }
  });
  // Recess beside the other white SUV and the small pink barrier.
  patch(W,369.38,914.975,4.36,4.36,lane);
  patch(W,372.023,913.958,.926,6.397,lane);
  patch(W,374.155,913.958,3.338,6.397,[.302,.316,.202]);
  patch(W,394.341,913.958,4.261,6.397,[.303,.288,.203]);
  patch(W,386.54,925.975,5.42,6.667,[.298,.272,.204]);
  const X=376.682,Z=916.439,Y=ground(X,Z);
  box('plain',X,Y+.033,Z,.941,.176,.329,'#a43653');
  box('plain',X,Y+.191,Z,.755,.361,.167,'#bc4469');
  box('plain',X,Y+.502,Z,.832,.069,.164,'#df7381');
  walls.push([X-.42,Z,X+.42,Z]);
  const u=370.615,v=912.066,h=ground(u,v);
  cyl('metal',u,h-.173,v,.058,2.972,iron,8);
  cyl('metal',u,h+.06,v,.122,.412,iron,8,.077);
  ball('shoreLens',u,h+2.866,v,.216,'#e9d5af');
  cyl('metal',u,h+2.846,v,.223,.031,iron,9);
  walls.push([u-.069,v,u+.069,v]);
}
export function pairGarden(W,t,items){
  const six=t.lobby.yihuDrive===1128;
  island(W,t,items,six);
  if(six){
    ramp(W,t);
    items.push({x:345.42,z:914.168,k:0,s:.65,crown:1,azimuth:.23,c:[.764,.811,.534]});
    for(let j=0;j<5;j++){
      for(const u of [344.448,348.58])items.push({x:u+.409*j,z:u<346?915.932:914.836,
        k:2,s:.798,c:[.923,1.096,.427]});
    }
    for(let j=0;j<7;j++)items.push({x:367.93,z:906.17+j*.953,k:2,s:1.323,c:[.697,.825,.569]});
    patch(W,371.91,907.873,1.62,5.773,lane);
    fireLane(W,items);
  }
}
