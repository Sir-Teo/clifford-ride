// The three foyers climbing the eastern bend of 倚湖路. The narrow
// terrace behind the island follows the wall. The outermost paving and
// parked vehicles follow the road instead. See docs/yihu-rise.md.
import {risePoint as at,riseLots,aprons,footpath} from './yihu-rise-plan.js';
import {booth} from './yihu-junction.js';
import {crest,digit} from './yihu-one-garden.js';
import {globe} from './lakeside-verge.js';

const up=[0,1,0],iron='#2a2928',uv=[[0,0],[1,0],[1,1],[0,1]];
function paving({ground,buf}){
  const point=(s,d,h=.12)=>{
    const [x,z]=at(s,d);
    return [x,ground(x,z)+h,z];
  };
  const tile=(a,b,c,d,col,m='lane',h=.12)=>{
    const B=buf(m,...at((a+b)/2,(c+d)/2));
    const cols=Math.ceil((b-a)/.85),rows=Math.ceil((d-c)/.85);
    const p=(i,j)=>point(a+(b-a)*i/cols,c+(d-c)*j/rows,h);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];
      const u=q.map(([x,,z])=>m==='yihuBond'?[(x+z)/4.66,(z-x)/4.66]:[x*.65,z*.65]);
      B.quad(...q,up,u,col);
    }
  };
  for(const [a,b,d] of [...aprons,footpath])tile(a,b,2.68,d,[.379,.358,.342]);
  for(const [a,b] of riseLots){
    tile(a,b,2.68,8.49,[.334,.312,.258]);
    const B=buf('plain',...at((a+b)/2,5.56));
    // Stagger the green cells below the parked cars. Use the same road
    // frame as the pavers to keep the pattern continuous over a turn.
    for(let j=0;j<16;j++)for(let i=0;a+.409+i*.359<b;i++){
      const s=a+.184+i*.359+(j%2)*.093,d=2.954+j*.351;
      const p=(u,v)=>point(s+u,d+v,.127);
      B.quad(p(-.124,0),p(0,-.118),p(.124,0),p(0,.118),up,uv,
        (i+3*j)%4?[.115,.126,.044]:[.154,.115,.072]);
    }
  }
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
  for(let i=0;i<28;i++){
    const right=section(i+1);
    for(const k of [0,9])walls.push([left[k][0],left[k][2],right[k][0],right[k][2]]);
    for(let j=0;j<9;j++){
      const a=left[j],b=left[j+1],L=Math.hypot(a[0]-b[0],a[2]-b[2]);
      const H=rows[j+1][1]-rows[j][1],r=Math.hypot(L,H);
      const normal=[H*Math.sin(yaw)/r,L/r,H*Math.cos(yaw)/r];
      const u=i*.244,v=j*.224;
      (j<2||j>6?planter:hedge).quad(a,right[j],right[j+1],b,normal,
        [[u,v],[u+.244,v],[u+.244,v+.224],[u,v+.224]],cols[j]);
    }
    left=right;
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

function gate(W){
  const {ground,buf,box,cyl}=W;
  const [x,z]=at(98.32,4.256),y=ground(x,z);
  booth(W,x,z);
  // Red 57 above the two road-facing panes, and a small roof beacon.
  const B=buf('plain',x,z);
  for(const [i,k] of [5,7].entries())digit(B,k,(u,v)=>[x+(i-.5)*.171+.203*u,y+2.328+.19*v,z+.756],[.428,.04,.022]);
  cyl('metal',x,y+2.727,z,.095,.109,'#a13328',9);
  // The door on the east return stands ajar in the photograph.
  box('plain',x+1.148,y+.162,z+.446,.803,2.123,.058,'#eee9d8',.48);
  box('metal',x+1.169,y+1.16,z+.486,.63,.992,.036,'#62706d',.48);
  W.walls.push([x+.796,z+.626,x+1.511,z+.271]);
}

function fittings(W,items){
  const {box,cyl,solid,ground}=W;
  for(const [s,d] of [[40.42,6.14],[70.77,5.98],[96.939,7.62],[128.254,5.983],
    [143.03,5.9],[154.2,5.64],[178.69,6.94],[206.36,9.214]])globe(W,...at(s,d));
  for(const s of [147.18,149.05,150.92]){
    const [x,z]=at(s,5.27),y=ground(x,z);
    cyl('metal',x,y+.117,z,.051,.922,'#7c7873',9);
    cyl('metal',x,y+1.039,z,.056,.047,'#cfc9c1',9);
    solid(x,z,.132,.132);
  }
  for(const s of [139.61,140.28]){
    const [x,z]=at(s,3.548),y=ground(x,z);
    box('plain',x,y+.071,z,.571,.798,.58,'#1e478b',.201);
    box('plain',x,y+.856,z,.611,.093,.626,'#234f9b',.201);
    solid(x,z,.591,.617);
  }
  for(const [s,d] of [[49.45,3.342],[61.52,3.492],[107.46,3.56],[119.245,3.61],
    [126.091,4.1],[186.7,3.871],[199.75,3.218]]){
    const [x,z]=at(s,d),y=ground(x,z)+.116;
    box('metal',x,y,z,.293,.048,.293,iron);
    if(s===126.091){
      for(let j=0;j<5;j++)cyl('plain',x,y+.048+j*.103,z,.139-j*.021,.103,j%2?'#ecebe3':'#263951',8,.118-j*.021);
    }else for(let j=0;j<6;j++)cyl('metal',x,y+.048+j*.116,z,.048,.117,j%2?'#efbf20':iron,8);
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
  gate(W);
  fittings(W,items);
  return items;
}
