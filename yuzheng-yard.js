// The pale inner quadrangle, a second court by the specialist rooms
// and a narrow passage past the sports hall. Steps, planting and
// finishes interpolate between the visible slabs and entrance levels.
import {courts} from './yuzheng-sports.js';

const up=[0,1,0],chalk='#e2ded2',grey='#98978f',dark='#435052';
const unit=(x,y,z)=>{
  const k=1/Math.hypot(x,y,z);
  return [x*k,y*k,z*k];
};
const uv=(u,v,s=0,t=0)=>[[s,t],[s+u,t],[s+u,t+v],[s,t+v]];
const tau=2*Math.PI;

export function makeYuzhengYard({buf,lin,rng,walls,mats},site){
  const low=site.classBase+.03,mid=site.specialBase+.03,high=site.gymBase+.095;
  const r=rng(20190903),atlas=!!mats?.gardenSpray;
  const spray=atlas?'gardenSpray':'dquFoliage';
  const quad=(m,a,b,c,d,n,map,color,shade)=>
    buf(m,a[0],a[2]).quad(a,b,c,d,n,map,typeof color==='string'?lin(color):color,undefined,shade);
  function wall([x,z],[X,Z],y,Y,c=grey,m='plain'){
    const l=Math.hypot(X-x,Z-z);
    quad(m,[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z],unit(z-Z,0,X-x),
      uv(l/3,(Y-y)/3),c,[.64,.64,1,1]);
  }
  function pad(x,z,X,Z,y,c,m='plain',shade){
    const p=[[x,y,z],[x,y,Z],[X,y,Z],[X,y,z]];
    quad(m,...p,up,p.map(([a,,b])=>[a*.352,b*.352]),c,shade);
  }
  function block(x,z,X,Z,y,Y,c,m='plain'){
    const a=[x,z],b=[x,Z],d=[X,Z],e=[X,z];
    wall(a,b,y,Y,c,m);wall(b,d,y,Y,c,m);wall(d,e,y,Y,c,m);wall(e,a,y,Y,c,m);
    pad(x,z,X,Z,Y,c,m);
  }
  // A slightly irregular stone grid with a darker course beside walls.
  // Shared edges give a continuous deck even at the two tapered corners.
  function paving(x,z,X,Z,y,L=X,l=x){
    const n=Math.ceil((X-x)/3.9),k=Math.ceil((Z-z)/3.65);
    const p=(i,j)=>[x+(l-x)*j/k+(X-x+(L-X-l+x)*j/k)*i/n,y,z+(Z-z)*j/k];
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const points=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      const v=.966+r()*.071,flip=r()>.5;
      const u=r(),w=r();
      quad('plain',...points,up,points.map(([a,,b])=>
        flip?[b*.35+u,a*.35+w]:[a*.35+u,b*.35+w]),
        [.64*v,.598*v,.52*v],[.933,.989,1,.978]);
    }
  }
  const posts=new Set();
  function edge([x,z],[X,Z],y,depth=5.6,fence=true){
    wall([x,z],[X,Z],y-depth,y,'#b2aa9a');
    if(!fence)return;
    const l=Math.hypot(X-x,Z-z);
    const point=(t,h)=>[x+(X-x)*t,y+h,z+(Z-z)*t];
    const a=point(0,.09),b=point(1,.09);
    quad('rail',a,b,point(1,1.075),point(0,1.075),unit(z-Z,0,X-x),
      uv(l/1.19,1),'#657070');
    for(const h of [.088,1.083])pole(point(0,h),point(1,h),.041,dark);
    const n=Math.ceil(l/2.74);
    for(let i=0;i<=n;i++){
      const p=point(i/n,-.135),key=p.join(',');
      if(posts.has(key))continue;
      posts.add(key);
      pole(p,point(i/n,1.094),.044,dark);
    }
    walls.push([x,z,X,Z]);
  }
  // Tapered square section for rail tubes, balusters, stems and tree props.
  function pole([x,y,z],[X,Y,Z],w,c,W=w,m='metal'){
    const a=unit(X-x,Y-y,Z-z);
    const b=x===X&&z===Z ? [1,0,0] : unit(Z-z,0,x-X);
    const d=[a[1]*b[2],a[2]*b[0]-a[0]*b[2],-a[1]*b[0]];
    const ends=[[x,y,z],[X,Y,Z]];
    const p=(s,t,k)=>b.map((v,i)=>ends[k][i]+(s*v+t*d[i])*(k?W:w));
    for(const k of [-1,1]){
      quad(m,p(k,-1,0),p(k,1,0),p(k,1,1),p(k,-1,1),b.map(v=>v*k),uv(1,1),c);
      quad(m,p(-1,k,0),p(1,k,0),p(1,k,1),p(-1,k,1),d.map(v=>v*k),uv(1,1),c);
    }
  }
  function stair(x,X,z,Z,y,Y,n,tubes=[],end=X){
    const east=v=>X+(end-X)*(v-z)/(Z-z);
    const h=(Y-y)/n,d=(Z-z)/n;
    for(let i=0;i<n;i++){
      const v=z+i*d,b=y+i*h;
      wall([x,v],[east(v),v],b,b+h,'#8f897f');
      const tread=(a,t,color)=>{
        const p=[[x,b+h,a],[x,b+h,t],[east(t),b+h,t],[east(a),b+h,a]];
        quad('plain',...p,up,p.map(([u,,w])=>[u*.33,w*.33]),color);
      };
      tread(v,v+.05,'#c5c1b4');
      tread(v+.05,v+d,i%3?'#b2afa5':'#b6b1a3');
      wall([x,v],[x,v+d],y-4,b+h,'#ada99e');
      wall([east(v+d),v+d],[east(v),v],y-4,b+h,'#ada99e');
    }
    for(const u of [x+.132,null,...tubes]){
      const p=(t,h)=>[u??X+(end-X)*t-.132,y+(Y-y)*t+h,z+(Z-z)*t];
      for(const b of [.32,1.095])pole(p(0,b),p(1,b),.031,dark);
      const k=Math.ceil((Z-z)/1.36);
      for(let i=0;i<=k;i++)pole(p(i/k,-.035),p(i/k,1.098),.029,dark);
    }
  }
  // Two flights separated by a resting platform. The west route goes
  // under the open galleries, between the two rows of concrete piers.
  function flights(x,X,z,Z,y,Y,n,tubes=[],end=X){
    const v=(z+Z)/2,a=v-.82,b=v+.82,H=(y+Y)/2;
    const A=X+(end-X)*(a-z)/(Z-z),B=X+(end-X)*(b-z)/(Z-z);
    stair(x,X,z,a,y,H,n,tubes,A);
    paving(x,a,A,b,H,B);
    wall([x,a],[x,b],y-3,H,'#ada99e');
    wall([B,b],[A,a],y-3,H,'#ada99e');
    stair(x,B,b,Z,H,Y,n,tubes,end);
    for(const u of [x+.132,null,...tubes]){
      for(const d of [.32,1.095])pole([u??A-.132,H+d,a],[u??B-.132,H+d,b],.031,dark);
    }
  }
  function sapling(x,z,y,s){
    // Young trees tied to three temporary braces on the field side.
    const trunk=(u,h,v)=>[x+s*u,y+s*h,z+s*v];
    const lean=r()*.34-.17,phase=r()*tau;
    const bark='#635442',stem=h=>trunk(lean*h*.311,h,-.04*Math.max(0,h-1.58));
    pole(stem(-.19),stem(1.59),s*.074,bark,s*.053,'plain');
    pole(stem(1.57),stem(3.13),s*.055,bark,s*.028,'plain');
    for(let i=0;i<3;i++){
      const a=i*tau/3+phase;
      pole(trunk(.812*Math.cos(a),-.054,.813*Math.sin(a)),
        stem(1.58),.032,'#ab946d',.031,'plain');
    }
    const tint=['#809759','#536f40','#668744','#72824d'][r()*4|0];
    for(let j=0;j<9;j++){
      const a=phase+j*2.392+r()*.45,l=(.64+.58*r())*(1-.008*j*j);
      const h=2.361+j*.216+r()*.49;
      const u=Math.cos(a)*l+lean,v=Math.sin(a)*l;
      const elbow=trunk(u*.57+.075*Math.sin(a),h-.44,v*.65-.041);
      pole(stem(1.79+j*.147),elbow,.033,bark,.022,'plain');
      pole(elbow,trunk(u,h,v),.022,bark,.009,'plain');
      for(let k=0;k<8;k++){
        const t=k*2.412+r()*.94,w=.293+r()*.34,H=.256+r()*.812;
        const len=.337+r()*.714;
        const p=(b,d)=>trunk(u+Math.cos(t)*w*b+d*len*Math.sin(t),
          h-.105+d*H,v+Math.sin(t)*w*b-d*len*Math.cos(t));
        const n=unit(-Math.sin(t)*H,len,Math.cos(t)*H);
        const cell=atlas?uv(.484,.484,r()<.5?.508:.008,.508):
          uv(.241,.486,.005+(r()*4|0)*.25,.008);
        const light=.674+.48*r()+.045*j;
        quad(spray,p(-1,0),p(1,0),p(1,1),p(-1,1),
          n,cell,atlas?tint:'#c2bd88',[.46,.46,light,light]);
      }
    }
  }
  function bed(x,z,X,Z,y,count){
    block(x,z,X,Z,y-.095,y+.255,'#bcb6a7');
    block(x-.042,z-.042,X+.042,Z+.042,y+.246,y+.349,chalk);
    pad(x+.144,z+.144,X-.144,Z-.144,y+.368,'#826c55');
    const alongX=X-x>Z-z;
    const p=(u,v)=>[x+(X-x)*(alongX?u:v),z+(Z-z)*(alongX?v:u)];
    const n=Math.ceil(Math.max(X-x,Z-z)/1.24);
    for(let i=0;i<n;i++){
      const [a,b]=p((i+.5)/n,.5),h=y+.634+.16*r();
      const w=alongX?.57:.421,d=alongX?.422:.57;
      // Low rounded cores read as clipped privet from across the court.
      // Lean the outer shoots away from the centre to soften the rim.
      const tint=[.61+.21*r(),.59+.17*r(),.68];
      const rim=(k,s,Y)=>[a+s*w*Math.cos(k*tau/6),Y,b+s*d*Math.sin(k*tau/6)];
      for(let k=0;k<6;k++){
        const t=(k+.5)*tau/6;
        quad('hedge',rim(k,1,y+.344),rim(k+1,1,y+.344),rim(k+1,.69,h),rim(k,.69,h),
          unit(Math.cos(t),.47,Math.sin(t)),uv(.53,.39),tint,[.51,.53,.98,1]);
      }
      for(const k of [0,3])quad('hedge',rim(k,.69,h),rim(k+1,.69,h),rim(k+2,.69,h),
        rim(k+3,.69,h),up,uv(.7,.47),tint);
      for(let j=0;j<14;j++){
        const t=j*2.392+.4*r(),B=h+.051+r()*.215,v=.32+.49*r();
        const q=(s,m)=>[a+(v+.43*m)*w*Math.cos(t)+s*.253*Math.sin(t),
          h-.205+(B-h+.205)*m,b+(v+.44*m)*d*Math.sin(t)-s*.253*Math.cos(t)];
        quad(spray,q(-1,0),q(1,0),q(1,1),q(-1,1),
          unit(Math.cos(t),.681,Math.sin(t)),
          atlas?uv(.486,.486,.007,.007):uv(.242,.482,.005+(r()*4|0)*.25,.008),
          atlas?'#506d33':'#bbc18e',[.43,.44,1,1]);
      }
    }
    for(let i=0;i<count;i++)sapling(...p((i+.5)/count,.5),y+.36,.832+r()*.34);
  }
  function lamp(x,z,y){
    pole([x,y-.02,z],[x,y+3.28,z],.047,dark,.036);
    block(x-.094,z-.094,x+.094,z+.094,y,y+.229,'#575656','metal');
    block(x-.174,z-.174,x+.174,z+.174,y+3.274,y+3.41,'#fff6de','white');
    block(x-.203,z-.203,x+.203,z+.203,y+3.405,y+3.487,dark,'metal');
  }

  function seat(x,z,y){
    for(const u of [x-.943,x+.943])block(u-.146,z-.173,u+.146,z+.176,y-.015,y+.361,'#8d8a82');
    block(x-1.296,z-.216,x+1.296,z+.216,y+.36,y+.449,'#bfb8a6');
    for(let i=0;i<4;i++){
      const v=z-.197+i*.103;
      block(x-1.282,v,x+1.282,v+.089,y+.448,y+.483,i%2?'#96724d':'#8b6443');
    }
  }

  function channel(x,X,z,y){
    pad(x,z,X,z+.046,y+.012,'#938f81');
    pad(x,z+.046,X,z+.104,y+.012,'#69675e');
    pad(x,z+.104,X,z+.164,y+.012,'#999588');
  }

  // The first court is open, with a straight drive passing under C2.
  // Paving continues beneath the recessed classroom fronts and the
  // stair return. Along its north and south edges are drainage strips.
  paving(-1342.5,-55,-1340,-44,low);
  edge([-1342.5,-55],[-1340,-55],low,3,false);
  paving(-1342.5,-44,-1295,-20,low);
  paving(-1336,-45.78,-1296,-44,low);
  paving(-1336,-20,-1296,-18.22,low);
  paving(-1295,-43.1,-1283.995,-20.9,low);
  paving(-1342.5,-20,-1337,-9,low);
  for(const z of [-43.28,-20.91])channel(-1336.9,-1295.3,z,low);
  for(const x of [-1335.67,-1326,-1315.86,-1305.98]){
    pad(x,-43.11,x+.175,-20.93,low+.01,'#b2afa3');
  }
  for(const z of [-41.44,-23.76])bed(-1334.2,z,-1328.7,z+1.55,low,1);
  for(const z of [-39.57,-24.09])seat(-1331.45,z,low);

  // C3 south apron. Keep the diagonal east edge behind the road fence.
  paving(-1342.5,-9,-1295,-3,low);
  paving(-1333,-3,-1295,10,low,-1309);
  paving(-1333,10,-1309,13.5,low,-1315);
  edge([-1295,-9],[-1295,-3],low);
  edge([-1295,-3],[-1309,10],low);
  edge([-1309,10],[-1315,13.5],low);
  bed(-1327.8,-6.74,-1320.3,-4.64,low,1);
  for(const x of [-1325.72,-1322.38])seat(x,-4.31,low);
  channel(-1333,-1295.4,-8.34,low);
  lamp(-1296.4,-4.54,low);
  lamp(-1310.33,9.24,low);
  edge([-1342.5,-8],[-1342.5,-3],low,3,false);

  // Raise the western and eastern walks up to the specialist rooms.
  flights(-1342.5,-1333,-3,8,low,mid,12,[-1338.5]);
  paving(-1342.5,8,-1333,13.5,mid);
  flights(-1322,-1317,2.65,13.5,low,mid,12);
  edge([-1333,13.5],[-1333,8],mid);
  edge([-1342.5,8],[-1342.5,13.5],mid);
  edge([-1333,13.5],[-1322,13.5],mid);
  edge([-1317,13.5],[-1315,13.5],mid);
  bed(-1331.45,10.72,-1323.58,12.92,low,2);

  // Long landing across the front, a short lower court and a fan of
  // connecting stairs in the gap between the return and sports hall.
  paving(-1368.66,13.5,-1315,17,mid);
  edge([-1368.66,13.5],[-1342.5,13.5],mid);
  edge([-1368.66,17],[-1368.66,13.5],mid,2,false);
  paving(-1319,17,-1315,28,mid);
  paving(-1357,28,-1315,31.5,mid);
  paving(-1357,26.22,-1325.39,28,mid);
  edge([-1315,13.5],[-1315,31.5],mid);
  lamp(-1315.7,19.3,mid);
  flights(-1357,-1315,31.5,40,mid,high,9,[-1348.22,-1337.74],-1328.7);
  edge([-1328.7,40],[-1330,42],high,5,false);
  edge([-1330,42],[-1330,75.36],high,3,false);
  paving(-1357,40,-1328.7,42,high,-1330);
  paving(-1357,42,-1330,52,high);
  bed(-1346.6,42.4,-1343.5,49.73,high,2);
  bed(-1355.81,42.56,-1353.87,48.75,high,1);
  channel(-1356.75,-1330.35,40.61,high);
  lamp(-1331.16,45.42,high);
  lamp(-1331.16,73.72,high);

  // Follow the end of the basketball landing to the recessed door in
  // the west corner of the gym, clear of the angled sprint lanes.
  const [a,b]=courts[1].at(25,10),[c,d]=courts[1].at(25,12.65);
  stair(-1368.66,-1367,17,20.93,mid,16.966,6);
  paving(-1368.66,20.93,-1367,28,16.966);
  // Turn west from the outer slots, then south to the court landing.
  for(let i=0;i<8;i++){
    const x=-1368.66-i*.339,h=16.966+(18.16-16.966)*(i+1)/8;
    wall([x,23.84],[x-.339,23.84],15.36,h,'#aaa699');
    wall([x,23.84],[x,28],h-.14925,h,'#918b81');
    pad(x-.339,23.84,x,28,h,'#b2afa6');
  }
  for(const z of [23.97,27.82]){
    const p=(t,h)=>[-1368.66-2.712*t,16.966+1.194*t+h,z];
    for(const h of [.32,1.095])pole(p(0,h),p(1,h),.031,dark);
    for(const t of [0,.5,1])pole(p(t,-.034),p(t,1.093),.029,dark);
  }
  paving(-1373.12,23.84,-1371.372,28,18.16);
  edge([-1373.12,23.84],[-1371.372,23.84],18.16,2);
  edge([-1373.12,28],[-1373.12,23.84],18.16,2);
  edge([-1368.66,23.84],[-1368.66,20.93],16.966,2);
  edge([-1371.372,28],[-1369,28],18.16,3);
  stair(-1373.12,-1369,28,35.34,18.16,high,6);
  paving(-1373.12,35.34,-1369,b,high,-1369,a);
  edge([-1373.12,35.34],[a,b],high,2.4,false);
  paving(a,b,-1369,d,high,-1369,c);
  edge([a,b],[c,d],high,.21,false);
  edge([c,d],[c,76],high,.22,false);
  paving(c,d,-1369,74,high);
  paving(-1369,68.66,-1367.51,74,high);
  paving(-1367.51,72.41,-1363,74,high);
  paving(-1335,52,-1330,74,high);
  paving(c,74,-1363.31,76,high);
  paving(-1363.31,74,-1330,75.36,high);
  edge([c,76],[-1363.31,76],high,.25,false);
  edge([-1363.31,76],[-1363.31,75.36],high,.25,false);
  edge([-1363.31,75.36],[-1330,75.36],high,.25,false);

  for(const z of [37.56,58.76,65.81]){
    pad(-1371.96,z-.612,-1370.74,z+.612,high+.012,'#776448');
    sapling(-1371.36,z,high,.794+r()*.205);
  }
  bed(-1332.65,54.36,-1330.77,72.42,high,4);
}
