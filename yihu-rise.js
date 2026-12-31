// The three foyers climbing the eastern bend of 倚湖路. The narrow
// terrace behind the island follows the wall. The outermost paving and
// parked vehicles follow the road instead. See docs/yihu-rise.md.
import {risePoint as at,riseLots,aprons,footpath} from './yihu-rise-plan.js';
import {guardHouse,stripedPosts} from './yihu-east.js';
import {crest} from './yihu-one-garden.js';
import {grassBlock} from './shan-pavers.js';
import {globe} from './lakeside-verge.js';

const up=[0,1,0],iron='#2a2928',uv=[[0,0],[1,0],[1,1],[0,1]];
function paving({ground,buf,mats}){
  const point=(s,d,h=.12)=>{
    const [x,z]=at(s,d);
    return [x,ground(x,z)+h,z];
  };
  const tile=(a,b,c,d,col,m='lane',h=.12)=>{
    const B=buf(m,...at((a+b)/2,(c+d)/2));
    const grass=m==='shanPaver';
    const cols=Math.ceil((b-a)/(grass?1.12:.85)),rows=grass?5:Math.ceil((d-c)/.85);
    // Mirror five columns of paving at a time. The interior of the existing
    // tile has open cells without the white edge stones of the lake bays.
    const U=i=>(4+Math.abs(i%10-5)*4)/28;
    const p=(i,j)=>point(a+(b-a)*i/cols,c+(d-c)*j/rows,h);
    const row=j=>Array.from({length:cols+1},(_,i)=>p(i,j));
    let low=row(0);
    for(let j=1;j<=rows;j++){
      const high=row(j);
      for(let i=0;i<cols;i++){
        const q=[low[i],low[i+1],high[i+1],high[i]];
        const u=grass?uv.map(([x,z])=>[U(i+x),(23+4*(j-1+z))/48])
          :q.map(([x,,z])=>m==='yihuBond'?[(x+z)/4.66,(z-x)/4.66]:[x*.65,z*.65]);
        B.quad(...q,up,u,col);
      }
      low=high;
    }
  };
  for(const [a,b,d] of [...aprons,footpath])tile(a,b,2.68,d,[.379,.358,.342]);
  mats.shanPaver??=grassBlock();
  for(const [a,b] of riseLots)tile(a,b,2.68,8.49,[.552,.578,.493],'shanPaver');
  // Small rectangular castings with paired rows of slots.
  for(const [s,d] of [[100.24,3.067],[151.46,5.82]]){
    const B=buf('metal',...at(s,d));
    function plate(u,v,w,h,t,col){
      const p=(a,b)=>point(s+a,d+b,t);
      B.quad(p(u,v),p(u+w,v),p(u+w,v+h),p(u,v+h),up,uv,col);
    }
    plate(-.264,-.184,.528,.368,.132,[.147,.142,.133]);
    for(let i=0;i<5;i++)for(const v of [-.139,.022])
      plate(-.216+i*.093,v,.054,.115,.137,[.013,.012,.01]);
  }
  const lid=(u,v)=>point(149.7+u,4.19+v,.132);
  buf('iron',...at(149.7,4.19)).quad(lid(-.41,-.41),lid(.41,-.41),lid(.41,.41),lid(-.41,.41),up,uv,[.73,.71,.69]);
  tile(142.32,157.55,-2.769,2.787,[.961,.961,.961],'yihuBond',.164);
}

function island(W,items,s,n,width,d,yaw){
  const {cyl,buf,walls,ground}=W;
  // Continuous bands follow the grade. Using level blocks here exposes
  // their downhill ends on the steeper slope in front of 12.
  const planter=buf('plain',...at(s,d)),hedge=buf('hedge',...at(s,d));
  const edge=[.31,.274,.222],lime=[1.09,1.213,.653],leaf=[.579,.782,.456];
  const rows=[[-1,.071],[-1,.234],[-.866,.234],[-.818,.433],[-.474,.43],
    [-.425,.586],[.75,.604],[.849,.234],[1,.234],[1,.071]];
  const cols=[edge,edge,lime,lime,leaf,leaf,leaf,edge,edge];
  function section(i){
    const t=Math.cos((28-i)*Math.PI/28),u=s+t*width/2;
    const reach=.856*Math.sqrt(Math.max(.003,1-t**6));
    return rows.map(([a,h])=>{
      const [x,z]=at(u,d+a*reach);
      return [x,ground(x,z)+h,z];
    });
  }
  let left=section(0);
  // Retain the tight end curves. The long sides need fewer sections.
  for(let i=0;i<28;){
    const next=i+(i>=4&&i<24?2:1),right=section(next);
    for(const k of [0,9])walls.push([left[k][0],left[k][2],right[k][0],right[k][2]]);
    for(let j=0;j<9;j++){
      const a=left[j],b=left[j+1],L=Math.hypot(a[0]-b[0],a[2]-b[2]);
      const H=rows[j+1][1]-rows[j][1],r=Math.hypot(L,H);
      const normal=[H*Math.sin(yaw)/r,L/r,H*Math.cos(yaw)/r];
      const u=i*.244,v=j*.224;
      (j<2||j>6?planter:hedge).quad(a,right[j],right[j+1],b,normal,
        [[u,v],[next*.244,v],[next*.244,v+.224],[u,v+.224]],cols[j]);
    }
    left=right;i=next;
  }
  if(n===11)for(const side of [-1,1])for(let j=0;j<5;j++){
    const [x,z]=at(s+side*(2.01+.54*j),d-.162);
    items.push({k:2,x,z,s:.536,lift:.377,c:j%3?[1.064,.163,.15]:[.708,.118,.081]});
  }
  crest(W,...at(s,d-.203),n,yaw);
  for(const side of [-1,1]){
    const [x,z]=at(s+side*width*.383,d+.073);
    items.push({x,z,k:1,s:n===11?1.038:.987,stretch:1.04,lift:.201,azimuth:side+n});
    const [X,Z]=at(s+side*width*.297,d-.56),y=ground(X,Z);
    cyl('metal',X,y+.338,Z,.076,.329,iron,9);
    cyl('shoreLens',X,y+.667,Z,.073,.079,'#f5eabc',9);
    cyl('metal',X,y+.746,Z,.085,.047,iron,9);
  }
}

function fittings(W,items){
  const {box,cyl,solid,ground}=W;
  for(const [s,d] of [[40.42,6.14],[70.77,5.98],[96.939,7.62],[128.254,5.983],
    [143.03,5.9],[154.2,5.64],[178.69,6.94],[206.36,9.214]])globe(W,...at(s,d));
  for(const s of [146.875,148.325,149.775,151.225]){
    const [x,z]=at(s,5.27),y=ground(x,z);
    cyl('metal',x,y+.117,z,.051,.922,'#7c7873',9);
    cyl('metal',x,y+1.039,z,.056,.047,'#cfc9c1',9);
    solid(x,z,.132,.132);
  }
  for(const [s,small] of [[139.61,false],[140.36,true],[140.95,false]]){
    const [x,z]=at(s,3.548),y=ground(x,z);
    const w=small?.467:.571,h=small?.744:.813;
    const blue=small?'#343742':'#2956a4';
    box('metal',x,y-.018,z,w,h+.089,w,small?'#292e39':'#1e478b',.201);
    box('metal',x,y+h+.069,z,w+.037,.063,w+.037,blue,.201);
    box('metal',x,y+h+.132,z,w-.073,.042,w-.098,blue,.201);
    solid(x,z,w+.02,w+.02,.201);
  }
  const post=stripedPosts(W);
  // Four linked weights along the 12座 island. Leave both turns free.
  let prev;
  for(const [s,d] of [[49.45,3.342],[61.52,3.492],[107.46,3.56],[119.245,3.61],
    [126.091,4.1],[186.7,3.871],
    [190.78,3.218],[193.77,3.218],[196.76,3.218],[199.75,3.218]]){
    const [x,z]=at(s,d),y=ground(x,z)+.116;
    box('metal',x,y,z,.293,.048,.293,iron);
    if(s===126.091){
      for(let j=0;j<5;j++)cyl('plain',x,y+.048+j*.103,z,.139-j*.021,.103,j%2?'#ecebe3':'#263951',8,.118-j*.021);
    }else if(s<190)post(x,y+.048,z,'plain');
    else{
      post(x,y+.048,z,'rope');
      if(prev){
        const [X,Y,Z]=prev,B=W.buf('metal',x,z),col=[.534,.523,.499];
        const L=Math.hypot(x-X,z-Z),a=(Z-z)/L,b=(x-X)/L;
        const q=(t,h,o)=>[X+(x-X)*t+a*o,Y+(y-Y)*t+.63-.57*t*(1-t)+h,Z+(z-Z)*t+b*o];
        for(let k=0;k<6;k++){
          const l=k/6,r=(k+1)/6;
          B.quad(q(l,-.012,0),q(r,-.012,0),q(r,.012,0),q(l,.012,0),[a,0,b],uv,col);
          B.quad(q(l,0,.012),q(r,0,.012),q(r,0,-.012),q(l,0,-.012),up,uv,col);
        }
        W.walls.push([X,Z,x,z]);
      }
      prev=[x,y,z];
    }
    solid(x,z,.149,.149);
  }
  for(const [a,b,d] of [[41.3,45.82,7.67],[66.09,69.74,7.776],[99.5,107.61,7.48],
    [119.74,121.52,7.665],[140.19,145.63,6.72],[152.54,157.14,6.74],[181.2,188.83,8.251],[200.29,201.85,8.25]]){
    const len=Math.ceil((b-a)/.664);
    for(let j=0;j<len;j++){
      const [x,z]=at(a+(j+.5)*(b-a)/len,d+.114*Math.sin(j*2));
      items.push({k:2,x,z,lift:.1,s:1.128+.085*Math.cos(j*2),c:j%3?[.735,.872,.321]:[.918,1.042,.372]});
    }
  }
  for(const [s,d] of [[43.55,6.41],[67.85,6.23],[101.64,6.29],[124.78,6.364],
    [76.2,10.842],[85.1,10.38],[93.14,11.446],[142.33,8.45],[154.16,9.11],[186.34,7.443],[206.035,6.686]]){
    const [x,z]=at(s,d);
    items.push({k:0,x,z,lift:.108,s:.739,crown:1,azimuth:s});
  }
  for(const [s,d] of [[47.088,8.395],[48.23,8.409],[63.631,8.08],[64.8,8.038],
    [122.45,8.286],[123.6,8.281],[125.07,8.302],[203.11,8.525],[204.388,8.468]]){
    const [x,z]=at(s,d);
    items.push({x,z,k:5,s:(s<100?.06:s<128?.21:.89)+.103*Math.sin(s),c:s<48?[.256,.023,.017]:[.03,.024,.022]});
  }
}

export function yihuRise(W){
  const items=[];
  paving(W);
  island(W,items,55.93,10,10.21,4.067,.06);
  island(W,items,113.29,11,10.36,4.058,.12);
  island(W,items,195.54,12,9.92,4.167,.909);
  guardHouse(W,...at(98.32,4.256),57);
  fittings(W,items);
  return items;
}
