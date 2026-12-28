// Eastern end of 绿怡十七街. Both rows are on the residential side of
// the 绿怡东路 barrier. See docs/cuiyi-seventeen.md for the street views.
import {compactWalkupShell} from './qingyi-fronts.js';
import {cuiyiRoof} from './cuiyi-roofs.js';
import {northFront} from './cuiyi-seventeen-north.js';
import {cuiyiIndex} from './cuiyi-site.js';
import {planDiewuDoors} from './diewu-doors.js';
import {qingluDoors} from './qinglu-doors.js';
import {courtShoulder} from './cuiyi-shoulder.js';
import {courtEntrances} from './cuiyi-sixteen-gates.js';
import {meadowsSign} from './sixteen-sign.js';

export const seventeenPole=[92.16,-558.28];
export const eastLine=[29,-5562,40,-5561,52,-5564,99,-5580,118,-5583,
  696,-5583,723,-5580,828,-5551,848,-5546,997,-5546];
const south=[14,46.05,78.5],north=[13.3,45.4,77.85],left=3.5,right=83;
function axis(x){
  let i=2;
  while(i<eastLine.length-2&&x*10>eastLine[i])i+=2;
  return (eastLine[i-1]+(eastLine[i+1]-eastLine[i-1])*(x*10-eastLine[i-2])/(eastLine[i]-eastLine[i-2]))/10;
}
function edge(x){
  const lip=-552.45+.44*Math.max(0,Math.min(1,(x-61)/9));
  return Math.min(lip-axis(x),2.34+1.23*Math.min(x-left,right-x));
}
export const seventeenGarden=(x,z,X,Z)=>Math.min(x,X)>=.6&&Math.max(x,X)<=92&&
  Math.abs(z-Z)<.3&&z>=-550.75&&z< -548.5;
export function opening17(x,z){
  return x>=left&&x<=right&&(z>axis(x)||north.some(v=>Math.abs(x-v)<1.18));
}
export function apron17(x,z){
  if(x<left||x>right||z< -563||z> -551)return 0;
  const u=z-axis(x);
  if(u>=2.24&&u<=edge(x))return .13;
  if(u< -2.26&&north.some((v,i)=>Math.abs(x-v)<.962&&z>=(i===2?-562.67:-562.27)))return .138;
  return 0;
}

export function seventeenVerge(D){
  const r=D.roads?.[599];
  if(D.seventeenVerge||!D.items||r?.[4]!=='绿怡十七街'||r[5]?.join()!=='-840,-5553,997,-5546')return D;
  const items=D.items.map(t=>{
    const [X,Z,k,s]=t;
    if(k!==0&&k!==2)return t;
    if(X===927&&Z===-5604&&k===0)return [911,-5612,k,s];
    if(X<0||X>900)return t;
    if(Z<=-5580&&Z>=-5587){
      let x=X/10;
      if(X===0||X===18)x+=1.05;
      if(X===589)x=58.05;
      if(X===612)x=62.1;
      if(X===781)x=81;
      if(X===159)x=16.4;
      for(const gate of north)if(Math.abs(x-gate)<1.86)x=gate+(x<gate?-2.03:2.03);
      if(k===0&&X===590)x=57.67;
      return [Math.round(10*x),Math.round(10*(axis(x)-(k===0?3.22:2.84))),k,s];
    }
    if(Z< -5517||Z> -5510)return t;
    const x=X===288?283:X===290?273:X===613?599:X;
    return [x,(X>640?-5517:-5520)+(k===2?3:0),k,s];
  });
  return {...D,seventeenVerge:true,items};
}

export function porches17(W){
  const tops=W.tops.filter(t=>t.cuiyi?.roadIndex===599&&t.walkup?.nz<0&&t.walkup.x>0);
  courtEntrances({...W,tops},axis,edge,599);
}

// The three eastern blocks retain their existing backs and roof decks.
// Match the joined walkup by the full ring before replacing any face.
export function northDoors17(W,roofs){
  const ids=[40,917,913,914,915,916],blocks=ids.map(i=>W.D.buildings[i]);
  if(blocks.some(b=>!b))return;
  const pairs=cuiyiIndex(blocks,W.roads),plans=[];
  for(const b of blocks){
    const t=pairs.get(b);
    if(t?.owner!==b||t.site.roadIndex!==599)continue;
    const roof=roofs.find(r=>r.p[0][0]===t.p[0][0]&&r.p.join()===t.p.join());
    if(roof&&roof.st===0&&roof.floors===5&&Math.abs(roof.top-roof.lo-16.5)<.02)
      plans.push({...roof,cuiyi:t.site,bi:ids[t.members[0]],shell:roof});
  }
  planDiewuDoors(plans,W);
  qingluDoors(plans,W);
  return plans;
}

// The five sides facing the residential lane form a continuous Z-shaped
// return on either side of the stair. Share the same edge set between
// the detailed elevation and the generic outer wall loop.
export function northShells17(W,plans){
  const fronts=new Map(),edges=new Set([13,14,15,0,1]);
  for(const t of plans||[]){
    const face=northFront(t.p,t.cuiyi,t.walkup);
    if(!face?.project||face.owner!==t.bi)continue;
    compactWalkupShell(W,t,cuiyiRoof,edges);
    fronts.set(t.shell,edges);
  }
  return fronts;
}

// Northern porches stay in their surveyed positions. Make a short
// flared landing from the existing bottom tread to the curve in the kerb.
function approaches({buf,ground,lin,drawDrain}){
  const tile=lin('#d0b18e'),joint=lin('#9c8568'),up=[0,1,0];
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  for(const [i,x] of north.entries()){
    const start=i===2?-562.67:-562.27,q=buf('plain',x,start);
    const p=(d,t,h)=>{
      const u=x+d*(.961+.18*t*t),z=start+t*(axis(u)-2.267-start);
      return [u,ground(u,z)+h,z];
    };
    const n=Math.ceil((axis(x)-2.267-start)/.23);
    for(let j=0;j<n;j++){
      const t=j/n,v=(j+1)/n;
      q.quad(p(-1,t,.136),p(-1,v,.136),p(1,v,.136),p(1,t,.136),up,uv,joint);
      for(let k=0;k<9;k++){
        const a=k/4.5-1,b=a+.214;
        q.quad(p(a,t,.142),p(a,v-.036/n,.142),p(b,v-.036/n,.142),p(b,t,.142),up,uv,tile);
      }
      for(const d of [-1,1])q.quad(p(d,t,.14),p(d,v,.14),p(d,v,-.12),p(d,t,-.12),[d,0,0],uv,joint);
    }
    const X=x-1.73;
    drawDrain(buf('kerb',X,start),(a,b)=>{
      const u=X+a,z=axis(u)-1.84+b;
      return [u,ground(u,z)+.148,z];
    });
  }
}

function details(W){
  const {box,cyl,solid,ground}=W;
  meadowsSign(W,seventeenPole,.85,'17');
  for(const [x,blue] of [[27.6,true],[59.4,false],[60.02,true],[60.64,false]]){
    const z=axis(x)-2.777,y=ground(x,z),c=blue?'#315d99':'#293947';
    box('white',x,y+.084,z,.49,.785,.55,c);
    box('white',x,y+.853,z,.528,.083,.579,c);
    box('metal',x,y+.892,z+.252,.245,.072,.105,'#182a3a');
    box('white',x,y+.386,z+.277,.26,.245,.012,'#dfdfd9');
    for(const d of [-1,1])box('metal',x+.21*d,y,z-.191,.063,.16,.136,'#191a1c');
    solid(x,z,.534,.566);
  }
  for(const x of [3.93,31.41,35.31]){
    const z=axis(x)+(x>35?.89:-.84),y=ground(x,z);
    cyl('metal',x,y+.126,z,.375,.008,'#727068',18);
    cyl('metal',x,y+.134,z,.317,.007,'#514f49',18);
    for(let j=-3;j<=3;j++)box('metal',x,y+.141,z+j*.084,Math.sqrt(.357-j*j*.028),.005,.012,'#6e6a62');
  }
}

const ink=[.018,.021,.024],white=[.861,.834,.795];
export function east17(W){
  courtShoulder(W,{left,right,axis,edge,south:[...south,30.15,62.17],drains:[29.4,62.32]});
  approaches(W);
  details(W);
  truck(W);
  const cars=[
    [19.57,0,white],[25.5,1,white],[34.88,2,[.47,.094,.025]],
    [40.83,0,[.43,.359,.29]],[51.64,1,ink],[57.58,0,[.085,.106,.144]],
    [66.26,0,white],[71.96,2,[.51,.254,.046]]
  ].map(([x,parkModel,c])=>({x,z:x<60?-554.76:-554.33,s:x<60?-1.167:-1.31,k:4,parkModel,c}));
  for(const [x,z,s] of [[15.98,-553.62,.1],[43.93,-553.66,-.11],[48.14,-553.59,-.12],[80.53,-553.17,.1]])
    cars.push({x,z,s,k:5,c:[.025,.053,.113]});
  return cars;
}

// A short silver pickup with an olive cover, as seen either side of the
// first gate. The open rear, tied corners and reflective tailboard face out.
function truck({ground,solid,buf,lin,box}){
  const x=9.97,z=-554.81,a=-.82,c=Math.cos(a),s=Math.sin(a);
  const y=ground(x,z)+.13,world=(u,v,h)=>[x+u*c+v*s,y+h,z-u*s+v*c];
  const body=(u,v,h,w,d,t,col)=>box('metal',...world(u,v,h),w,t,d,col,a);
  const alloy='#b6b7b1',glass='#323d41',rubber='#222526',trim='#626968';
  const red='#c42423',ivory='#e6e5d2',olive='#777035';
  const q=buf('metal',x,z),uv=[[0,0],[0,1],[1,1],[1,0]];
  const quad=(list,n,tint)=>q.quad(...list,[c*n[0]+s*n[2],n[1],c*n[2]-s*n[0]],uv,lin(tint));
  solid(x,z,1.68,3.88,a);
  body(0,0,.335,1.358,3.66,.229,rubber);
  body(0,-.706,.562,1.642,2.456,.437,alloy);
  body(0,1.22,.555,1.59,1.416,.545,alloy);
  body(0,1.126,1.093,1.573,1.22,.636,glass);
  body(0,1.124,1.722,1.61,1.25,.094,alloy);
  body(0,-.71,2.05,1.685,2.45,.091,olive);
  body(0,.472,1.002,1.64,.081,1.1,olive);
  body(0,-1.964,.488,1.69,.095,.132,trim);
  body(0,-1.896,1.014,1.616,.034,.742,'#2d2d1d');
  for(let j=-4;j<=4;j++){
    body(j*.174,-1.929,1,.021,.036,1.058,trim);
    body(j*.177,-1.942,.8,.175,.018,.064,j%2?red:ivory);
  }
  for(const u of [-.625,.625]){
    body(u,-1.95,.605,.263,.031,.111,red);
    body(u,1.93,.907,.25,.023,.121,ivory);
  }
  body(0,-2.012,.506,.284,.024,.094,'#20598a');
  body(0,1.933,.77,.82,.024,.116,glass);
  for(const side of [-1,1]){
    const u=side*.788;
    for(const v of [.56,1.695])body(u,v,1.069,.063,.071,.702,alloy);
    body(side*.85,1.58,1.178,.156,.076,.217,trim);
    body(side*.82,-.71,.994,.065,2.46,1.079,olive);
    body(side*.83,-.71,.72,.033,2.46,.044,trim);
    // Diagonal lacing turns around low hooks under the cover.
    for(let j=0;j<8;j++){
      const v=-1.92+j*.302,h=j%2?.916:1.292,H=2.208-h;
      const p=(t,w)=>world(side*.858,v+t*.302,h+(H-h)*t+w);
      quad([p(0,0),p(1,0),p(1,.021),p(0,.021)],[side,0,0],rubber);
    }
    for(const v of [-1.26,1.231]){
      const [X,,Z]=world(side*.726,v,0),cy=ground(X,Z)+.13-y+.288;
      const rim=(i,d,r=.288)=>world(side*d,v+r*Math.cos(i),cy+r*Math.sin(i));
      for(let j=0;j<12;j++){
        const m=j*Math.PI/6,n=m+Math.PI/6;
        quad([rim(m,.601),rim(n,.601),rim(n,.829),rim(m,.829)],[0,Math.sin(m+.262),Math.cos(m+.262)],rubber);
        quad([rim(m,.829),rim(n,.829),rim(n,.829,.157),rim(m,.829,.157)],[side,0,0],rubber);
        quad([rim(m,.829,.157),rim(n,.829,.157),rim(n,.832,.042),rim(m,.832,.042)],[side,0,0],alloy);
      }
      body(side*.834,v,cy-.044,.031,.087,.088,trim);
    }
  }
}
