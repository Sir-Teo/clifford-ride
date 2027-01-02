import {villaRoad} from './fuyi-verge.js';
import {schoolTurn,courtRoads,boardRoads,byThirdStreet} from './fuyi-crossings.js';
import {qiNorthTables} from './qingyi-north.js';
import {secondTable,shoulderCell} from './qingyi-second.js';
import {entryTable} from './qingyi-entry.js';
// The original estate art specified approximate locations along north/south
// streets. Resolve those against the current centre lines before drawing.
import {D,at,buf,ground,lin,roadY,broadRibbon} from './world.js';
import {fuyiTables} from './fuyi-tables.js';
import {hospitalTables} from './hospital-tables.js';
import {luyiTables} from './luyi-tables.js';
import {gateTables} from './gate-tables.js';
import {freightBands,freightLift} from './freight-gate.js';
import {gateSurface} from './gate-approach.js';
import {roadCell} from './road-surface.js';
import {xueyuanSite} from './school-approach.js';
import {seg,spatialHash} from './navigation.js';
import {cquRoads} from './cqu-site.js';

// The two views near z -326 show uninterrupted concrete. The next
// raised surfaces on each side are the painted tables in luyi-tables.js.
const north=[-480,-107];
const fuyi=[-98,-2,67,240,420,600];
const sites=[
  // On the eastern carriageway the surveyed table in luyi-tables.js
  // replaces the old generic rubber strip near z=5.
  [7,'',[...north,5]],[8,'祈福大道',north],
  [224,'福怡路',fuyi],[649,'福怡路',fuyi]
];

export function speedHumps(roads,roadH,crossings){
  const strips=[],villa=villaRoad(roads[649])&&boardRoads(roads);
  for(const [id,name,targets] of sites){
    const r=roads[id];
    if(!r || r.n!==name || r.c!==5)continue;
    for(const z0 of targets){
      if((z0===240||id===649&&z0===420)&&courtRoads(roads))continue;
      if(id===649&&z0===600&&villa)continue;
      if(id===649&&z0===67&&schoolTurn(roads))continue;
      const k=r.p.findIndex((p,i)=>i && (p[1]-z0)*(r.p[i-1][1]-z0)<=0 && p[1]!==r.p[i-1][1]);
      if(k<1)continue;
      const d0=r.L[k-1]+(r.L[k]-r.L[k-1])*(z0-r.p[k-1][1])/(r.p[k][1]-r.p[k-1][1]);
      // Fit whole half-metre modules. Leave the gutter and inlet on each side clear.
      const count=Math.floor((r.w-1.2)/.5), half=count*.25;
      for(const offset of [0,3,-3,6,-6,9,-9,12,-12]){
        const d=3*Math.floor(d0/3)+1.5+offset;
        if(d<15 || d>r.len-15 || r.L.some(l=>Math.abs(l-d)<2))continue;
        const [x,z,tx,tz]=at(r,d);
        if(crossings.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<R+half+2))continue;
        const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
        // Stay out of side streets across the full strip, including its ends.
        const overlap=roadH.get(x,z).some(([a,b,q])=>{
          if(q===r || q.c>8)return false;
          for(let v=-half;v<=half;v+=.5)if(seg(...point(0,v),a,b)[0]<q.w/2+.5)return true;
          return false;
        });
        if(overlap)continue;
        strips.push({x,z,tx,tz,half,count,point,r,d});
        break;
      }
    }
  }
  // Short strips at two estate corners and just west of the gate on 十八街.
  // Use the same three-metre mesh grid as the avenue strips.
  for(const [enabled,id,name,vertex,station] of [
    [D?.bqu,261,'福华十一街',1,17],
    [D?.aqu,251,'福华八街',2,14],
    [D?.academy,628,'绿怡花园十八街',0,69]
  ]){
    const r=roads[id];
    if(!enabled||r?.n!==name)continue;
    const d=3*Math.floor((r.L[vertex]+station)/3)+1.5;
    // At No. 2 the narrow diagonal bands reach over the extension
    // of the carriageway to the dropped driveway, just short of its tiles.
    const [X,Z,tx,tz]=at(r,d),offset=id===628?1.25:0;
    const x=X-offset*tz,z=Z+offset*tx;
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    strips.push({x,z,tx,tz,half:offset?2.2:2,count:offset?32:8,point,r,d,offset});
  }
  // Narrow diagonal bands across both mouths of each C区 street, just past
  // the first house. Read from the 2 May 2017 views of every junction.
  if(D?.cqu)for(const id of cquRoads){
    const r=roads[id];
    if(id===4||!r?.n.startsWith('福华'))continue;
    const back=r.p[0][0]>r.p.at(-1)[0];
    for(const [X,inward] of [[415,1],[602,-1]]){
      let k=0;
      r.p.forEach((p,i)=>{if(Math.abs(p[0]-X)<Math.abs(r.p[k][0]-X))k=i});
      if(Math.abs(r.p[k][0]-X)>12)continue;
      const d=3*Math.floor((r.L[k]+(back?-inward:inward)*(inward>0?10.5:12))/3)+1.5;
      const [x,z,tx,tz]=at(r,d),point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
      strips.push({x,z,tx,tz,half:2.15,count:14,point,r,d,diagonal:true});
    }
  }
  // In the May 2017 panorama the strip spans both lanes between
  // the row of scooters and the small parking entrance on the east.
  const funing=roads[705];
  if(D?.yuxian&&funing?.n==='福宁路'&&funing.w===8.5&&funing.L[4]<120&&funing.L[5]>123){
    const d=121.5,[x,z,tx,tz]=at(funing,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    strips.push({x,z,tx,tz,half:3.6,count:38,point,r:funing,d});
  }
  // Southbound at the main gate. The blue cones stand just beyond
  // the rubber strip. Its mounting surface is the broad gate apron.
  const gate=roads[7];
  if(gate?.n===''&&gate.w===7.6&&gate.c===5&&gate.one===1&&
    gate.p[0].join()==='-155,-575.7'&&gate.p[1]?.join()==='-153.8,-243.4'){
    const d=40.5,half=3,[x,z,tx,tz]=at(gate,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(crossings.every(([X,Z,R])=>Math.hypot(x-X,z-Z)>R+half+2))
      strips.push({x,z,tx,tz,half,count:12,point,r:gate,d,apron:true});
  }
  // Painted table just west of the junction on 绿怡南路. Its ridge
  // falls between two centre-line dashes in the same road mesh cell.
  const r=roads[4];
  if(D?.hujing&&r?.n==='绿怡南路'&&r.w===10){
    const d=193.5,[x,z,tx,tz]=at(r,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(Math.hypot(x-101.9,z-89.2)<.2&&crossings.every(([X,Z,R])=>Math.hypot(x-X,z-Z)>R+6.375))
      strips.push({x,z,tx,tz,half:4.375,count:14,point,r,d,table:true});
  }
  // Between the two hospital drives on 福怡路. The road cell at the
  // panorama overlaps a lane dash (176–180 m). Use the next cell south.
  const market=roads[649],drives=[roads[613]?.p?.[0],roads[609]?.p?.[0]];
  if(D?.fuyi&&market?.n==='福怡路'&&market.c===5&&market.one===1&&market.w===9.4&&
    drives.join()==='-495.1,-707.7,-495,-678.9'&&market.p.slice(9,11).join()===drives.join()){
    const d=181.5,half=4.1,[x,z,tx,tz]=at(market,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(Math.hypot(x+495.04,z+691.54)<.2&&
      crossings.every(([X,Z,R])=>Math.hypot(x-X,z-Z)>R+half+2)&&
      roadH.get(x,z).every(([a,b,q])=>q===market||q.c>8||seg(x,z,a,b)[0]>q.w/2+half+2))
      strips.push({x,z,tx,tz,half,count:13,point,r:market,d,table:true});
  }
  // Near the school corner the lane and zebra rectangles stay
  // separate even though their outer bounding circles intersect.
  const court=courtRoads(roads),board=boardRoads(roads);
  const second=byThirdStreet(roads)&&roads[492]?.n==='康怡二街'&&roads[492].p[0]?.join()==='-452.6,730.6';
  for(const [enabled,r,d,half=4] of [[schoolTurn(roads),market,943.5],[court,roads[224],727.5],
    [court,market,1084.5],[court,market,1210.5],[court,market,1276.5],[court,roads[224],598.5],
    [board,market,1351.5],[board,roads[224],304.5],[villa,market,1450.5,4.05],[villa,market,1480.5,4.05],
    [byThirdStreet(roads),roads[224],205.5,4.05],[second,market,1588.5,4.05],[second,roads[224],97.5,4.05]]){
    if(!enabled)continue;
    const [x,z,tx,tz]=at(r,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(crossings.every(([X,Z,R])=>R===r.w/2&&Math.abs((X-x)*tz-(Z-z)*tx)<.01?
      Math.abs((X-x)*tx+(Z-z)*tz)>4.1:Math.hypot(x-X,z-Z)>R+half+2))
      strips.push({x,z,tx,tz,half,count:12,point,r,d,table:true,centred:true});
  }
  // The eastern return at 康怡雅园, after the bend. Both rows of
  // triangular teeth sit on the straight leading to 福怡路.
  if(D?.kornvilleEntry&&board&&roads[477]?.w===5.5&&roads[477].one===1){
    const r=roads[477],d=64.5,half=2.1,[x,z,tx,tz]=at(r,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(Math.hypot(x+511.52,z-523.28)<.02&&crossings.every(([a,b,R])=>Math.hypot(x-a,z-b)>R+half+2))
      strips.push({x,z,tx,tz,half,count:7,point,r,d,table:true,centred:true});
  }
  // The smaller pair visible from above opposite the last row E
  // house. Keep the whole strip in the straight 3 m paving cell.
  const lane=D?.kornvilleEntry&&roads[D.kangyi.start+8];
  if(lane?.w===4.1&&lane.c===7&&lane.p.slice(-2).join()==='-595,478.2,-514.2,478.2'){
    const d=127.5,half=1.44,[x,z,tx,tz]=at(lane,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(Math.hypot(x+520.6,z-478.2)<.01&&crossings.every(([a,b,R])=>Math.hypot(x-a,z-b)>R+half+2))
      strips.push({x,z,tx,tz,half,count:4,point,r:lane,d,table:true,centred:true});
  }
  // Both May 2017 views have opposing rows of yellow triangles. Keep
  // the tables between lane dashes, beyond the junction or zebra.
  for(const [site,id,d,half,count] of [[D?.fireStation,647,559.5,3.6,12],
    [D?.hujing,622,538.5,3.16,11]]){
    const r=roads[id];
    if(!site||r?.c!==5||r.w!==(id===647?8.5:7.6)||r.len<=d+.94)continue;
    const [x,z,tx,tz]=at(r,d);
    if(Math.hypot(x-(id===647?-442.2:116),z-(id===647?849.78:332))>.21)continue;
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(crossings.every(([X,Z,R])=>Math.hypot(x-X,z-Z)>half+R+2))
      strips.push({x,z,tx,tz,half,count,point,r,d,table:true});
  }
  // Yellow teeth before the northbound zebra on 学院路. Only the
  // eastern lane rises. Keep the tyre field centred on that lane.
  const school=roads[192];
  if(xueyuanSite(school)){
    const d=16.5,offset=-2.75,half=2.15;
    const [X,Z,tx,tz]=at(school,d);
    const point=(u,v)=>[X+u*tx-(v+offset)*tz,Z+u*tz+(v+offset)*tx];
    const [x,z]=point(0,0);
    if(crossings.every(([a,b,R])=>Math.abs((a-x)*tx+(b-z)*tz)>run+2||
      Math.abs((b-z)*tx-(a-x)*tz)>R+half+2))
      strips.push({x,z,tx,tz,half,count:7,point,r:school,d,offset,table:true});
  }
  // Between the two louvred buildings on 倚湖路, alongside the estate car.
  const alley=roads[19];
  if(D.yihuService&&alley?.n==='倚湖路'&&alley.w===5.5){
    const d=673.5,half=2,[x,z,tx,tz]=at(alley,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(Math.hypot(x-332.7,z-919.9)<.05&&crossings.every(([a,b,R])=>Math.hypot(x-a,z-b)>R+half+2))
      strips.push({x,z,tx,tz,half,count:8,point,r:alley,d});
  }
  // The gold and black row directly before the brick return by 9座.
  const east=roads[623];
  if(D.yihuEast&&east?.w===5.5&&east.p.join()==='501.3,870.2,501.3,920'){
    const d=43.5,half=2,[x,z,tx,tz]=at(east,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(crossings.every(([a,b,R])=>Math.hypot(x-a,z-b)>R+half+2))
      strips.push({x,z,tx,tz,half,count:8,point,r:east,d});
  }
  if(D.yihuLink&&roads[19]?.n==='倚湖路'){
    const d=127.5,r=roads[19],[x,z,tx,tz]=at(r,d);
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    if(!crossings.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<R+4))
      strips.push({x,z,tx,tz,half:2,count:8,point,r,d});
  }
  // The same opposing teeth appear at both ends of 二街 and beyond 九街.
  // Fit whole sets between the paired inlets and the residential walks.
  if(D.shan)for(const [i,d,X,Z,count=8,half=2.125] of [[13,103.5,-1189.83,3.2],
    [13,256.5,-1284.81,4.88,14,2.1],[22,100.5,-1191.45,349.38]]){
    const r=roads[i];
    if(r?.w!==5.5||r.c!==7)continue;
    const [x,z,tx,tz]=at(r,d);
    if(Math.hypot(x-X,z-Z)>.05||crossings.some(([a,b,R])=>Math.hypot(x-a,z-b)<=R+half+2))continue;
    const point=(u,v)=>[x+u*tx-v*tz,z+u*tz+v*tx];
    strips.push({x,z,tx,tz,half,count,point,r,d,table:true,centred:true});
  }
  strips.push(...gateTables(roads,crossings));
  if(D.warehouse)strips.push(...freightBands(roads[1064],crossings,at));
  const entry=entryTable(roads[479],crossings);
  if(entry)strips.push(entry);
  if(D.qiNorth)strips.push(...qiNorthTables(roads,crossings));
  if(D.qiSecond)for(const d of [13.5,115.5]){
    const second=secondTable(roads[573],crossings,d);
    if(second)strips.push(second);
  }
  strips.push(...luyiTables(roads,crossings));
  // The villa side of 学院路 is two metres wider than the mapped road and
  // the painted tables run on to its kerb.
  if(xueyuanSite(school))for(const d of [184.5,433.5,481.5]){
    const [X,Z,tx,tz]=at(school,d),offset=6.45;
    const main=strips.find(s=>s.r===school&&s.d===d);
    if(!main)continue;
    const point=(u,v)=>[X+u*tx-(v+offset)*tz,Z+u*tz+(v+offset)*tx],[x,z]=point(0,0);
    strips.push({x,z,tx,tz,half:.95,count:main.centred?2:4,point,r:school,d,offset,slab:true,table:true,centred:main.centred});
  }
  // At the junction with 绿怡南路 they reach the kerbs of both shoulders.
  for(const [i,d,offset,half] of [[192,655.5,6.2,1.25],[192,694.5,6.2,1.25],[4,313.5,-6.45,2.1],[4,313.5,6.1,1.75],[4,352.5,-6.5,2.15],[4,352.5,6.3,1.95],[4,493.5,-5.85,1.5],[4,493.5,6.3,1.95]]){
    const r=roads[i];
    if(!D.equ||!strips.some(s=>s.r===r&&s.d===d))continue;
    const [X,Z,tx,tz]=at(r,d),point=(u,v)=>[X+u*tx-(v+offset)*tz,Z+u*tz+(v+offset)*tx],[x,z]=point(0,0);
    strips.push({x,z,tx,tz,half,count:half>1.5?4:3,point,r,d,offset,slab:true,table:true,centred:true});
  }
  // On 学院路 and at this junction both rows of teeth point the same way,
  // north or west, and the tips of one row meet the feet of the next.
  if(D.equ&&xueyuanSite(school))for(const s of strips)
    if(s.table&&(s.r===school&&s.d>100||s.r===roads[4]&&(s.d===313.5||s.d===352.5)))s.teeth=-1;
    // By the shop the teeth of each lane point the way it runs.
    else if(s.table&&s.r===roads[4]&&s.d===493.5)s.teeth=!s.offset?2:s.offset<0?1:-1;
  if(D.fuyi)strips.push(...fuyiTables(roads,crossings));
  if(D.hospitalNorth)strips.push(...hospitalTables(roads,crossings));
  return strips;
}

const black=lin('#252629'),yellow=lin('#e6ad26'),recess=lin('#151617');
const uv=[[0,0],[0,.1],[.1,.1],[.1,0]];
const profile=[[-.175,.004],[-.115,.032],[-.055,.046],[0,.05],[.055,.046],[.115,.032],[.175,.004]];

// Both wheels and cars use this longer, gentler profile. The small
// flat at the crest joins the two opposing rows of painted triangles.
const run=.94;
function tableHeight(u){
  const t=Math.min(1,(run-Math.abs(u))/(run-.1));
  return t>0?.05*t*t*(3-2*t):0;
}

// Pass the packed attributes directly. Spreading a vertex and a colour
// into a fresh argument list adds up across the 100+ painted tables.
function tableVertex(batch,p,c){
  return batch.v(p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],c[0],c[1],c[2]);
}
function tableFace(batch,a,b,c,colour){
  batch.tri(tableVertex(batch,a,colour),tableVertex(batch,b,colour),tableVertex(batch,c,colour));
}

function paintTable({half,count,tx,tz,centred,teeth,r},batch,vertex){
  // On 环湖北路 both rows of yellow triangles point the same way along the
  // road, with the tips of one row between the feet of the next.
  const shared=r.i===620;
  const ochre=lin(centred?'#e0ab44':'#ebb853'),grey=lin(centred?'#4e4d4d':'#706d6c');
  const width=2*half/count;
  for(const side of [-1,1])for(let i=0;i<count;i++){
    // One painted tooth per repeat, clipped to the width of the table.
    // Cut the two colours into one mesh, with no decal depth bias.
    const left=i*width-half,right=left+width;
    const wear=.1+.08*Math.sin(1.28*i+.43*side);
    const turn=teeth===2?(i<count/2?1:-1):teeth;
    const paint=ochre.map((k,j)=>k+(grey[j]-k)*wear);
    let prior,prev;
    for(const step of [0,.1,.24,.38,.52,.66,.8,run]){
      const u=side*step,h=tableHeight(u);
      const slope=(tableHeight(u-.001)-tableHeight(u+.001))/.002,m=1/Math.hypot(slope,1);
      // The Fuyi triangles point away from the crest on both sides.
      // Their left and right boundaries meet halfway across each repeat.
      const delta=width*(step/run);
      const cuts=centred||turn?[left,left+delta/2,step===run?left+width/2:right-delta/2,right]:[left,left+delta,right];
      const row=cuts.map(v=>{
        const p=vertex(u,v,h+.002);
        return [p[0],p[1],p[2],tx*slope*m,m,tz*slope*m,u*.8,v*.8];
      });
      if(prior)for(let j=0;j<row.length-1;j++){
        const colour=(turn?side===turn:centred&&!shared||side>0)===(j===1)?paint:grey;
        const a=side>0?prior:row,b=side>0?row:prior;
        if(a[j][7]!==a[j+1][7])tableFace(batch,a[j],a[j+1],b[j+1],colour);
        if(b[j][7]!==b[j+1][7])tableFace(batch,a[j],b[j+1],b[j],colour);
      }
      if(prior&&(i===0||i===count-1)){
        const edge=i===0?-1:1,v=edge*half;
        const panel=[vertex(prev,v,0),vertex(u,v,0),vertex(u,v,h+.002),vertex(prev,v,tableHeight(prev)+.002)];
        batch.quad(...(side===edge?panel:panel.reverse()),[-tz*edge,0,tx*edge],uv,grey);
      }
      prior=row;prev=u;
    }
  }
}

export function drawHump(strip,batch=buf('kerb',strip.x,strip.z),compact=false){
  const {point,half,count,r,tx,tz,offset=0}=strip;
  // 十八街 keeps its full concrete slab mesh in both graphics modes.
  const apronBand=r.i===628&&r.n==='绿怡花园十八街';
  const diagonal=apronBand||strip.diagonal;
  const height=strip.apron?gateSurface:roadY(r.c);
  // The 绿怡十五街 strip sits near the end of its three-metre cell.
  // Keep the road triangles anchored to the grid even off centre.
  const shift=strip.apronWidth?0:strip.d%3-1.5;
  const sample=roadCell((u,v)=>point(u-shift,v-offset),strip.apronWidth??r.w,(x,z)=>ground(x,z)+height,
    !strip.apronWidth&&broadRibbon(r,compact)&&!apronBand);
  const wing=strip.shoulder&&shoulderCell({...strip,point:(u,v)=>point(u,v-offset)},ground,height);
  const vertex=(u,v,h)=>{
    if(wing&&Math.abs(v+offset)>r.w/2)return wing(u,v+offset,h);
    if(strip.freight&&Math.abs(v+offset)>r.w/2){
      const [x,z]=point(u,v);
      return [x,ground(x,z)+freightLift(x,z)+h,z];
    }
    if(strip.slab){
      const [x,z]=point(u,v);
      return [x,ground(x,z)+height+h+.008,z];
    }
    if(apronBand&&v+offset>r.w/2){
      const [x,z]=point(u,v);
      return [x,ground(x,z)+.124+h,z];
    }
    return sample(u+shift,v+offset,h);
  };
  if(strip.table)return paintTable(strip,batch,vertex);
  // The short rubber hump at the gate has diagonal bands. Keep its
  // ends square to the gutter and its mounting holes on the crown.
  for(let i=0;i<count;i++){
    const width=2*half/count,v=(i+.5)*width-half,l=v-width/2+.003,rgt=v+width/2-.003;
    // Compare the faded ochre and charcoal rubber at 3.75 s in the pan.
    const wear=.82+.12*Math.sin(i*2.1);
    const color=diagonal?(i%2?[.511,.316,.073]:[.063,.059,.054]).map(k=>k*wear):i%2?yellow:black;
    const edge=(u,b)=>diagonal&&Math.abs(b)<half-.01?b-u*.61:b;
    for(let j=1;j<profile.length;j++){
      const [u,h]=profile[j-1],[w,k]=profile[j],slope=(h-k)/(w-u),m=1/Math.hypot(slope,1);
      const normal=[tx*slope*m,m,tz*slope*m];
      batch.quad(vertex(u,edge(u,l),h),vertex(u,edge(u,rgt),h),
        vertex(w,edge(w,rgt),k),vertex(w,edge(w,l),k),normal,uv,color);
      for(const side of [-1,1]){
        const e=side<0?l:rgt;
        const a=edge(u,e),b=edge(w,e);
        batch.quad(vertex(u,a,0),vertex(w,b,0),vertex(w,b,k),vertex(u,a,h),[-tz*side,0,tx*side],uv,black);
      }
    }
    // Recessed mounting holes represented by a dark inset on the crown.
    for(const j of [v-width*.32,v+width*.32]){
      batch.quad(vertex(-.017,j,.051),vertex(0,j+.017,.052),vertex(.017,j,.051),
                 vertex(0,j-.017,.052),[0,1,0],uv,recess);
    }
  }
}

// A rounded tyre starts rising before its contact patch reaches the rubber.
// Keep the same footprint for motion and sound, including angled crossings.
export function humpField(strips){
  const index=spatialHash(8),empty=[];
  for(const s of strips){
    const r=s.half+1;
    index.put(s.x-r,s.z-r,s.x+r,s.z+r,s);
  }
  return function lift(x,z){
    for(const s of index.get(x,z,empty)){
      const dx=x-s.x,dz=z-s.z,u=dx*s.tx+dz*s.tz;
      if(Math.abs(u)>=(s.table?run:.255) || Math.abs(dz*s.tx-dx*s.tz)>s.half)continue;
      if(s.table)return tableHeight(u);
      return .05*(1-(u/.255)**2);
    }
    return 0;
  };
}

// Rotate the fork around the head tube instead of the rider's hips. The
// handlebar and front tyre must pivot about the same point on tight turns.
const stem=.84;
export function steerBar(bar){
  const a=bar.rotation.y;
  bar.position.set(stem*Math.sin(a),0,stem*(Math.cos(a)-1));
}

// Axle offsets are those of the rendered bicycle. Sample the swept path
// even at the 50 ms frame cap. No force is fed into guidance or hill grade.
export function wheelResponse(lift,impact){
  const front={},rear={};
  function wheel(w,x,z,dt){
    const dx=x-w.x,dz=z-w.z,d=Math.hypot(dx,dz);
    if(!dt || !Number.isFinite(d) || d>1.5){
      w.y=lift(x,z);
      w.on=w.y>0;
    }else{
      const n=Math.max(1,Math.ceil(d/.075)),mix=1-Math.exp(-dt*34/n);
      for(let i=1;i<=n;i++){
        const h=lift(w.x+dx*i/n,w.z+dz*i/n);
        if(!w.on && h>.012 && d/dt>.65)impact(d/dt);
        w.on=h>.012 || (w.on && h>0);
        w.y+=(h-w.y)*mix;
      }
      if(w.y<.00001)w.y=0;
    }
    w.x=x;
    w.z=z;
    return w.y;
  }
  return function respond(bike,dt,barAngle=0){
    const dx=Math.sin(bike.h),dz=-Math.cos(bike.h);
    const trail=1.07-stem,a=bike.h-barAngle;
    const f=wheel(front,bike.x+dx*stem+trail*Math.sin(a),bike.z+dz*stem-trail*Math.cos(a),dt);
    const b=wheel(rear,bike.x-dx*.42,bike.z-dz*.42,dt);
    return {rise:(f*.42+b*1.07)/1.49,pitch:Math.atan2(f-b,1.49)};
  };
}
