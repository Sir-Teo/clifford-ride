import {compactBreeze} from './breeze-fronts.js';
import {lvyiRoof} from './lvyi-roofs.js';
import {balconyArch,balconyService} from './terrace-balcony.js';
import {zhongfuWall} from './zhongfu-market.js';
import {academyWall} from './academy-site.js';
import {internationalDoorWall} from './international-plan.js';
import {gymDoorWall} from './school-apron.js';
import {upperDoorWall} from './upper-entry.js';
import {doorsByBlock,southWall} from './school-south-plan.js';
import {lowerSchoolWall} from './school-kindergarten-link.js';
import {academyBlock} from './academy-hall.js';
import {funingEnd} from './funing-verge.js';
// The compact renderer uses the assembled footprints, including replacements,
// but puts the glazing, sills, railings and lit rooms on two small sheets.
import * as T from './lib/three.module.min.js';
import {gardenBays,gardenReturnWall} from './compact-hupan-courts.js';
import {hupanDeckTint} from './hupan-east.js';
import {southLobby} from './horizon-south.js';
import {eastLobby} from './horizon-east.js';
import {northLobby} from './horizon-bend.js';
import {gardenReturn} from './horizon-returns.js';
import {horizonWest} from './horizon-west.js';
import {compactYihu} from './lake-towers.js';
import {compactBanshan} from './banshan-fronts.js';
import {compactHuoli} from './huoli-fronts.js';
import {compactWonderland} from './compact-wonderland.js';
import {porchLight} from './compact-lanterns.js';
import {wallSeed} from './architecture.js';
import {westRowShell} from './west-front-row.js';
import {towerIndex,towerWall,towerPaint,compactRooms} from './compact-towers.js';
import {casement,sill,condenserFace} from './facade-detail.js';
import {towerWalk} from './compact-tower-walks.js';
import {compactBayGlass} from './cqu-compact.js';
import {rowWall} from './luyi-compact.js';
import {compactTerrace} from './bqu-compact.js';
import {broadHip} from './garden-block.js';
import {compactGardenVilla} from './garden-compact.js';
import {westRing} from './wonderland-west-plan.js';
import {deckPart,terraceRoof,terraced} from './wonderland-terrace.js';
import {roofMaterial,slabVertices} from './compact-roof.js';
import {skylit} from './compact-skylight.js';
import {tileRepair,terraceColour} from './cqu-roofs.js';
import {hujingCompactRoof} from './hujing-apron.js';
import {frontageIndex,frontage,frontagePaint,hujingWall} from './compact-frontages.js';
import {showroomShell} from './showrooms.js';
import {warehouseShell} from './warehouse-fronts.js';
import {loadingShell} from './loading-fronts.js';
import {warehouseWestShell} from './warehouse-west.js';
import {logisticsShell} from './logistics-shed.js';
import {wenxingShell} from './wenxing.js';
import {isOffice,isTerminal} from './north-landmarks.js';
import {clubFootprint,clubLobbyEdge,clubParapet} from './water-club.js';

// Preserve the compact map and collision rings. Replace the graphics only
// when the export matches the two retail outlines, in edge order.
export function bindShopRows(tops,D){
  if(!D?.fuyi)return;
  for(const id of [1710,1713]){
    const ring=D.buildings[id][4];
    const row=tops.find(t=>t.st===3&&t.floors===2&&t.p.length*2===ring.length&&
      t.p.every(([x,z],i)=>x===ring[2*i]/10&&z===ring[2*i+1]/10));
    if(row)row.fuyi=id;
  }
}

function sheet(size){
  const c=document.createElement('canvas');
  c.width=c.height=size;
  const g=c.getContext('2d'),map=new T.CanvasTexture(c);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=2;
  return {g,map};
}

function windows(high,night){
  const {g,map}=sheet(512),{g:lamp,map:emissiveMap}=sheet(256);
  lamp.fillStyle='#000';lamp.fillRect(0,0,256,256);lamp.scale(.5,.5);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function wash(x,y,w,h,a,b){
    const fade=g.createLinearGradient(0,y,0,y+h);
    fade.addColorStop(0,a);fade.addColorStop(1,b);
    rect(x,y,w,h,fade);
  }
  if(high)towerPaint(g,lamp);
  else {
    frontagePaint(g,lamp);
    for(const ctx of [g,lamp]){
      ctx.translate(0,128);
      ctx.scale(1,.75);
    }
  }
  if(!high)for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    g.save();lamp.save();
    g.translate(i*128,j*128);lamp.translate(i*128,j*128);
    const id=j*4+i,porch=id===13;
    const balcony=!porch&&i===1;
    const narrow=i===3,metal='#384744';
    rect(0,0,128,128,'#faf8f2');
    for(let t=0;t<128;t+=4){
      rect(t,0,.68,128,'#34281412');rect(0,t,128,.84,'#34281413');
    }
    wash(0,0,128,15,'#332b2570','#332b2500');
    const w=porch?68:balcony?100:narrow?56:84;
    const h=porch?100:balcony?94:68;
    const x=(128-w)/2,y=porch?26:balcony?16:27;
    if(balcony){
      rect(5,8,118,115,'#363b39');
      wash(7,9,114,95,'#191c1c','#6c6961');
    }
    // The door occupies a ground-floor bay only. The high-rise sheet can
    // repeat over any number of storeys without carrying it upstairs.
    rect(x-4,y-4,w+8,h+8,'#bfbcb2');
    rect(x-2,y-2,w+4,h+4,metal);
    if(porch){
      porchLight(g,lamp);
      rect(x,y,w,h,'#2a2421');
      for(const l of [x+3,x+35]){
        rect(l,y+4,30,92,'#593e2c');
        for(const t of [y+8,y+55]){
          rect(l+4,t,22,36,'#956943');rect(l+5,t+2,20,34,'#483425');
        }
        rect(l===x+3?l+26:l+2,79,2,13,'#deb570');
      }
    }else{
      wash(x,y,w,h,'#9ab2b5','#46565a');
      // Partial blinds, curtain folds and frames are independent of the tint.
      if(id%3===1)for(let t=y+4;t<y+h*.68;t+=4)rect(x,t,w,3,'#d4d8cdc0');
      if(id%3===2||id===8)for(let k=0;k<7;k++){
        const tint=k%2?'#e6dec99f':'#ada9959f';
        rect(x+k*3,y,3,h,tint);rect(x+w-3-k*3,y,3,h,tint);
      }
      const panes=narrow?2:i===2?4:3;
      casement(g,x,y,w,h,panes,id);
      lamp.fillStyle='#e2e2e2';
      for(let k=0;k<panes;k++){
        const a=x+w*k/panes;
        if(k)rect(a-1.5,y,3,h,metal);
        lamp.fillRect(a+2,y+3,w/panes-4,h*.24-4);
        lamp.fillRect(a+2,y+h*.24+3,w/panes-4,h*.76-6);
      }
      rect(x,y+h*.24,w,2,metal);
      wash(x,y,w,13,'#14171196','#12181100');
      rect(x,y,4,h,'#26251f54');
      // A shallow sill, runoff and a continuous balcony rail.
      if(balcony){
        rect(6,79,116,41,'#1f333644');
        for(let t=8;t<123;t+=9)rect(t,79,2,41,'#292d2c');
        rect(5,77,118,3,'#2a302f');rect(5,76,118,1,'#a0abab');
        rect(5,115,118,9,'#bdb9ac');
      }else{
        rect(x-6,y+h+3,w+12,5,'#e1ded2');
        wash(x-6,y+h+8,w+12,10,'#221b167d','#221b1600');
        sill(g,x-6,y+h+6,w+12,122,id);
      }
      // The A and B terraces have arches over the second floor.
      // Two columns also let C move that detail to the upper floor.
      if((i===0&&j===2)||(i===2&&j===1))balconyArch(g,lamp,j===1);
      if(i===1&&j===2)balconyService(g,lamp);
      if(narrow&&j!==0){
        rect(94,84,29,22,'#0005');
        condenserFace(g,92,82,29,20);
        rect(90,102,33,2,'#b4b2a4');
        wash(90,104,33,10,'#21160967','#362b1c00');
      }
    }
    rect(0,122,128,2,'#928e813d');rect(0,124,128,4,'#f5f5f0');
    g.restore();lamp.restore();
  }
  const m=new T.MeshLambertMaterial({map,vertexColors:true,emissive:0xffffff,emissiveMap,emissiveIntensity:0});
  if(!high)m.alphaTest=.41;
  compactRooms(m,high);
  night?.push([m,.82]);
  return skylit(m);
}

// North and south roof colours use the same aerial survey as terrace-roofs.
const cover={'.':'#aa745c',r:'#b96755',d:'#925a49',a:'#c48d72',g:'#8a8885',
  k:'#665952',p:'#e7e7df',b:'#cbbeaa',s:'#a4b2b6'};
const plaster=[[.15,.15],[.15,.15],[.15,.15],[.15,.15]];
const homes=['#e5e2d6','#eeeae3','#e8dfcf','#f8f5ed','#e2ddd5'];
const towers=['#e5dbca','#e8e5de','#f3f0eb','#e1dacf','#edddc6'];

function terrace(B,p,top,tones,wall,lin,row){
  // These strips run east-west, with side walls exactly on the party lines.
  const [a,b,c,d]=p.map(([x,z])=>[x,top-1.45,z]);
  const left=[a[0],top,(a[2]+d[2])/2],right=[b[0],top,(b[2]+c[2])/2];
  const repair=row?.kind==='cqu'?tileRepair(row.s):null;
  const run=Math.abs(a[2]-d[2])/2,hyp=Math.hypot(run,1.45),u=(b[0]-a[0])/2.5;
  for(const [west,east] of [[a,b],[d,c]]){
    const south=west[2]>left[2],colour=lin(cover[tones[+south]]||cover['.']);
    const uv=[[0,0],[u,0],[u,hyp/2.5],[0,hyp/2.5]];
    const n=south?1:-1;
    west[2]+=n*.08;east[2]+=n*.08;
    const slope=(a,b,c,d,col)=>B.quad(a,b,c,d,[0,run/hyp,n*1.45/hyp],uv,col,undefined,[.73,.73,1,1]);
    if(repair){
      const middle=(a,b)=>a.map((v,i)=>(v+b[i])*.5);
      const e=middle(west,east),r=middle(left,right),patch=lin(repair[1]);
      slope(west,e,r,left,repair[0]<0?patch:colour);
      slope(e,east,right,r,repair[0]>0?patch:colour);
    }else slope(west,east,right,left,colour);
    B.quad([west[0],top-1.59,west[2]],[east[0],top-1.59,east[2]],east,west,
      [0,0,n],plaster,[.58,.52,.42]);
  }
  for(const [u,v,r,n] of [[a,d,left,-1],[b,c,right,1]]){
    // Interior gables share their bottom edge with the wall below.
    if((n<0?row?.west:row?.east)!=null)continue;
    const first=B.nv;
    for(const q of [u,v,r])B.v(...q,n,0,0,.15,.15,...wall);
    B.tri(first,first+1,first+2);
  }
}

function hip(B,p,top,area,edge,colour){
  // Fit to the longest wall. A concave block with large cutouts retains
  // its own footprint as a flat roof rather than covering the courtyard.
  const [x,z]=p[edge],[X,Z]=p[(edge+1)%p.length],length=Math.hypot(X-x,Z-z);
  const ex=(X-x)/length,ez=(Z-z)/length;
  let u=Infinity,v=Infinity,U=-Infinity,V=-Infinity;
  for(const [a,b] of p){
    const s=a*ex+b*ez,t=b*ex-a*ez;
    u=Math.min(s,u);U=Math.max(s,U);v=Math.min(t,v);V=Math.max(t,V);
  }
  if(area<.68*(U-u)*(V-v)||Math.min(U-u,V-v)<2)return;
  const w=(U-u)/2+.19,d=(V-v)/2+.19,h=Math.min(w,d),rise=Math.min(2.2,h*.41);
  const point=(s,t,y=top-rise)=>[(s+(u+U)/2)*ex-(t+(v+V)/2)*ez,y,(s+(u+U)/2)*ez+(t+(v+V)/2)*ex];
  const corners=[point(-w,-d),point(w,-d),point(w,d),point(-w,d)];
  const a=point(h-w,h-d,top),b=point(w-h,d-h,top);
  const ridge=w>=d?[a,b,b,a]:[a,a,b,b];
  for(let j=0;j<4;j++){
    const k=(j+1)%4,A=corners[j],C=corners[k],r=ridge[j],R=ridge[k];
    const dx=C[0]-A[0],dz=C[2]-A[2],L=Math.hypot(dx,dz);
    const slope=Math.hypot(h,rise),n=[dz/L*rise/slope,h/slope,-dx/L*rise/slope];
    const first=B.nv;
    for(const [i,q] of [A,C,R,r].entries()){
      if(i===3&&L-2*h<.001)break;
      const s=i===0?0:i===1?L:i===2?L-h:h;
      B.v(...q,...n,s/2.8,i<2?0:slope/2.8,...(i<2?colour.map(c=>.77*c):colour));
    }
    B.tri(first,first+1,first+2);
    if(L-2*h>=.001)B.tri(first,first+2,first+3);
    B.quad([A[0],A[1]-.16,A[2]],[C[0],C[1]-.16,C[2]],C,A,[dz/L,0,-dx/L],plaster,[.88,.81,.7]);
  }
  B.quad(...corners.map(([x,y,z])=>[x,y-.16,z]),[0,-1,0],plaster,[.39,.36,.31]);
  return top-rise;
}

// A projecting pier at alternate bays gives the tower banks their strong
// vertical rhythm. One strip serves the entire height of each stack.
function fins(B,x,z,ex,ez,n,count,L,lo,top){
  const light=[.98,.94,.84],shade=[.51,.48,.43];
  const pt=(u,v,y)=>[x+u*ex+v*n[0],y,z+u*ez+v*n[2]];
  for(let k=1;k<count;k+=2){
    const s=k*L/count,a=s-.15,b=s+.15;
    B.quad(pt(a,.36,lo),pt(b,.36,lo),pt(b,.36,top),pt(a,.36,top),n,plaster,light);
    for(const d of [-1,1]){
      const u=d<0?a:b;
      B.quad(pt(u,0,lo),pt(u,.36,lo),pt(u,.36,top),pt(u,0,top),[ex*d,0,ez*d],plaster,shade);
    }
    B.quad(pt(a,0,top),pt(a,.36,top),pt(b,.36,top),pt(b,0,top),[0,1,0],plaster,light);
  }
}

// Opposing faces of the same party wall used to z-fight along the
// roofline. Keep an entire reversed edge if it covers the full vertical
// extent of both faces. A taller wall can start higher on sloping ground.
function sharedWalls(tops,ground){
  const edges=new Map(),hidden=new Map();
  for(const t of tops){
    if(t.st!==0||!t.flat||t.terrace||t.street18||t.floors!==4)continue;
    for(const [i,a] of t.p.entries()){
      const b=t.p[(i+1)%t.p.length],other=edges.get([b,a].join('/'));
      if(!other){edges.set([a,b].join('/'),{t,i});continue}
      const side=t.top===other.t.top?(t.lo>=other.t.lo?{t,i}:other)
        :t.top<other.t.top?{t,i}:other;
      if(t.top!==other.t.top){
        const taller=side.t===t?other:{t,i};
        // The stepped eave on the front of 湖景居 has its own height.
        if(taller.t.p.length===28&&taller.i>=8&&taller.i<=18)continue;
        const floor=Math.min(ground(...a),ground(...b),ground((a[0]+b[0])/2,(a[1]+b[1])/2));
        if(Math.min(taller.t.lo,floor)>Math.min(side.t.lo,floor))continue;
      }
      if(!hidden.has(side.t))hidden.set(side.t,new Set());
      hidden.get(side.t).add(side.i);
    }
  }
  return hidden;
}

// Strip the survey joins between the perimeter and enclosed courts.
// Keep the wide, walkable notch for the kindergarten in the perimeter.
// academyBlock checks that every vertex still matches in either winding.
function schoolRings(p,sign,id){
  const points=sign>0?p:p.slice().reverse();
  const rings=id===767?[
    [points[0],points[1],points[9],...points.slice(22)],
    points.slice(3,7),points.slice(11,20)
  ]:[[0,1,8,9,16,17,24,25,26,27].map(i=>points[i]),
    ...[3,11,19].map(i=>points.slice(i,i+4))];
  if(sign<0)for(const ring of rings)ring.reverse();
  return rings;
}

export function compactBlocks(tops,env){
  const {buf,mats,ground,lin,night,D}=env,match=frontageIndex(D,tops),tower=towerIndex(D);
  const hidden=sharedWalls(tops,ground);
  bindShopRows(tops,D);
  mats.compactHome=windows(false,night);
  mats.compactTower=windows(true,night);
  mats.compactRoof=skylit(roofMaterial());
  for(const t of tops){
    if(t.fuyi||westRowShell(t,D)||isOffice(t,D)||isTerminal(t,D)||wenxingShell(t,D)||showroomShell(t,D)||
        warehouseShell(t,D)||loadingShell(t,D)||warehouseWestShell(t,D)||logisticsShell(t,D))continue;
    const {p,lo,st}=t;
    const academy=st===7&&academyBlock(t,D);
    // The survey maximum is the north hall. The simplified shell at
    // the clock must end at the parapet supporting the west guard.
    const club=D?.waterClub&&st===5&&clubFootprint(p);
    const top=club?clubParapet:t.top;
    if(!p||p.length<3||!Number.isFinite(top)||!Number.isFinite(lo)||top<=lo)continue;
    let area=0,edge=0,long=0;
    for(let i=0;i<p.length;i++){
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],l=Math.hypot(X-x,Z-z);
      area+=x*Z-X*z;
      if(l>long){edge=i;long=l}
    }
    if(!Number.isFinite(area)||Math.abs(area)<.1)continue;
    const [cx,cz]=p[0],sign=area<0?1:-1;
    const floors=Math.max(1,t.floors||Math.round((top-lo)/3.2)),home=st===0&&floors<=4;
    const seed=Math.abs(Math.round(cx*137+cz*321));
    const stack=tower(t),row=match(t),site=row?.s,house=env.luyi?.houses.get(t);
    const lake=row?.kind==='hujing'&&p.length===28&&t.flat&&floors===4;
    const wall=lin(house?'#f6f6f1':lake?'#e1effd':stack?stack.paint:t.gardenVilla?'#f9f8f1':home?homes[seed%5]:st===2?towers[seed%5]:st===4?'#b1bdc2':'#eeeae1');
    const B=buf(home?'compactHome':'compactTower',cx,cz);
    let R=buf('compactRoof',cx,cz);
    const skyline=compactWonderland(t,B,R,lin)??compactBanshan(t,B,R,lin)??compactHuoli(t,B,R,lin)??compactYihu(t,B,R,lin,D,ground)??compactBreeze(t,B,R,lin,D);
    if(row)frontage(row,t,B,R,env);
    if(row?.kind==='garden'&&!site.quarters){
      compactGardenVilla(site,t,B,R,env);
      continue;
    }
    // Both Lake View and Haojing have straight casements. The home
    // sheet still supplies their gates, garden walls and garages.
    const gallery=row?.kind==='hupan';
    let facade=gallery||lake?buf('compactTower',cx,cz):B;
    const threshold=stack&&towerWalk(stack,R,env);
    let y,rings;
    const pitched=t.terrace||row?.kind==='cqu'&&site.pitched;
    const setback=t.terrace&&(row?.kind==='aqu'||row?.kind==='bqu');
    const deck=house&&env.luyi.terraces?.get(house);
    if(deck?.roof){
      y=deck.base+4*3.1+deck.par;
      lvyiRoof({p,site:deck,Q:R,top:y,par:0,bi:deck.bi,lin,compact:true});
    }else if(setback){
      compactTerrace(row,t,B,R,ground,lin,cover);
      y=top-1.45;
    }else if(pitched&&p.length===4&&top-lo>2){
      terrace(R,p,top,t.terrace||'rd',wall,lin,row);
      y=top-1.45;
    }else if(row?.kind==='garden'&&site.quarters&&typeof env.box==='function'){
      // Use the same four roof sectors as the full villa. Each quarter
      // opens on its own side of the street, beneath one common ridge.
      y=top-site.rowPlan.rise;
      broadHip(env,site,y,site.width/2-.12,site.depth/2-.12,true);
    }else if(home&&!t.flat&&row?.kind!=='hupan'&&row?.kind!=='equ'&&Math.abs(area)<1200&&top-lo>4){
      const tile=t.gardenVilla?'#be6248':['#ba7157','#ab6652','#b88065','#94533e'][seed%4];
      y=hip(R,p,top,Math.abs(area)*.5,edge,lin(tile));
    }
    const eave=lake&&hujingCompactRoof(R,site,t,lin);
    if(eave)y=top;
    if(t.mall)terraceRoof({buf:()=>({quad:(a,b,c,d,n,uv,tint)=>R.quad(a,b,c,d,n,plaster,tint)}),lin},top);
    if(y===undefined){
      y=top;
      const stair=row?.kind==='cqu'&&!site.pitched?site:null;
      const rc=lin(gallery&&site.front<0?hupanDeckTint(site.index):stair?terraceColour(stair):st===4?'#8796a4':seed%2?'#c6c1b4':'#b5b2a9'),start=R.nv;
      if(academy&&(t.academy===766||t.academy===767))rings=schoolRings(p,sign,t.academy);
      const outline=t.mall?deckPart(westRing(p,true)):p;
      slabVertices(R,rings?rings.flat():outline,y,rc,stair);
      const vectors=ring=>ring.map(q=>new T.Vector2(...q));
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(vectors(rings?rings[0]:outline),rings?rings.slice(1).map(vectors):[]))
        R.tri(start+a,start+b,start+c);
    }
    if(t.mall){
      // The front along 鸿福路 is two low storeys.
      const low=terraced({buf:b=>b},top);
      R=low.buf(R);facade=low.buf(facade);
    }
    for(const p of rings??[t.p])for(let i=0;i<p.length;i++){
      if(setback&&i!==0)continue;
      const blank=row?.kind==='garden'&&site.road&&i===2;
      if(hidden.get(t)?.has(i)||t.north17?.has(i))continue;
      if(st===3&&zhongfuWall(D,p,i))continue;
      // The terminal's glazed south facade takes the place of this wall.
      if(t.terminal&&i===2)continue;
      if(club&&t.clubLobby&&clubLobbyEdge(i))continue;
      if(row?.kind==='equ'&&site.side&&i===(site.side<0?0:2))continue;
      const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],dx=X-x,dz=Z-z,L=Math.hypot(dx,dz);
      if(L<.001)continue;
      const n=[-sign*dz/L,0,sign*dx/L];
      if(st===2&&floors===17&&D?.shore?.north&&i===southLobby(t.name,p))continue;
      if(st===2&&floors===17&&D?.shore?.north&&gardenReturn(env,t.name,p,i,lo,top,true))continue;
      const portico=st===2&&floors===17&&D?.shore&&
        (i===9&&horizonWest(t.name,p)||D.shore.north&&(i===northLobby(t.name,p)||i===eastLobby(t.name,p)?.edge));
      const bottom=portico?lo+6.2:Math.min(lo,ground(x,z),ground(X,Z),ground((x+X)/2,(z+Z)/2))-.18;
      if(st===7&&D?.academy&&t.academy===5774&&internationalDoorWall(R,p[i],p[(i+1)%p.length],n,
        bottom,y,lo,lin('#efece2'),plaster,[.73,.73,1,1],ground))continue;
      if(st===7&&D?.academy&&southWall(doorsByBlock[t.academy],R,p[i],p[(i+1)%p.length],n,
        bottom,y,ground,lin('#efece2'),plaster,[.73,.73,1,1]))continue;
      const split=t.academy===767?lowerSchoolWall:t.academy===5776?upperDoorWall:t.academy===5773?gymDoorWall:null;
      if(st===7&&D?.academy&&split&&split(R,p[i],p[(i+1)%p.length],n,
        bottom,y,ground,lin('#efece2'),plaster,[.73,.73,1,1]))continue;
      if((club&&t.clubLobby&&(i===5||i===17))||(academy&&academyWall(t.academy,p[i],p[(i+1)%p.length]))){
        R.quad([x,bottom,z],[X,bottom,Z],[X,y,Z],[x,y,z],n,plaster,lin('#efece2'),undefined,[.73,.73,1,1]);
        continue;
      }
      if(house){
        const face=rowWall(house,i,seed);
        (face?B:R).quad([x,bottom,z],[X,bottom,Z],[X,y,Z],[x,y,z],n,face?.uv??plaster,
          wall,face?.id,[.63,.63,.99,.99]);
        continue;
      }
      if(D?.yuxian&&home&&funingEnd(t,i,R,n,bottom,lin))continue;
      if(gallery&&gardenReturnWall(site,i,n,t,bottom,R,facade,lin))continue;
      if(skyline?.(i,bottom))continue;
      // The bevel and both arcades have their own glazing and doors.
      if(t.mall&&(i===2||i===3||i===4)){
        if(i===3)R.quad([x,bottom,z],[X,bottom,Z],[X,y,Z],[x,y,z],n,plaster,lin('#332e2b'));
        continue;
      }
      // The matching wall of the higher neighbour closes the party line.
      // Keep the outer two gables of each run and every stepped return.
      if(site&&(t.terrace||row.kind==='cqu')&&(i===1||i===3)){
        const neighbour=i===1?row.east:row.west;
        if(neighbour==null&&row.kind==='cqu'){
          // cquStreetDetails supplies the single stack of small casements.
          R.quad([x,bottom,z],[X,bottom,Z],[X,y,Z],[x,y,z],n,plaster,lin('#f7f7f2'),undefined,[.54,.53,.99,.98]);
          continue;
        }
        if(neighbour!=null){
          if(site.base<=neighbour)continue;
          if(pitched){
            const start=R.nv;
            for(const q of [[x,bottom,z],[X,bottom,Z],[X,y,Z],[(x+X)/2,top,(z+Z)/2],[x,y,z]])
              R.v(...q,...n,.15,.15,...wall);
            R.tri(start,start+1,start+2,start,start+2,start+4,start+2,start+3,start+4);
            continue;
          }
        }
      }
      if(lake){
        const face=hujingWall(site,t,i,bottom);
        const Y=eave&&i>=8&&i<=18?eave:y;
        const a=[x,bottom,z],b=[X,bottom,Z],c=[X,Y,Z],d=[x,Y,z];
        if(face?.id!==undefined)facade.quad(a,b,c,d,n,face.uv,wall,face.id,[.76,.76,1,1]);
        else R.quad(a,b,c,d,n,face?.uv??plaster,wall,undefined,[.78,.78,1,1]);
        continue;
      }
      const entry=t.terrace||row?.kind==='cqu'?i===2:edge===i;
      if(entry&&row?.kind==='cqu'){
        if(compactBayGlass(site,B,n))continue;
        // Mirror the two flats about a single shared stair. One atlas
        // column has the upper arch, the other the second-floor arch.
        const u=site.n<17?.75:0,U=.375,m=(x+X)/2,M=(z+Z)/2;
        for(const [a,b] of [[x,z],[X,Z]])B.quad([a,bottom,b],[m,bottom,M],[m,y,M],[a,y,b],
          n,[[u,.002],[U,.002],[U,.56],[u,.56]],wall,wallSeed(seed,i,a===x?0:1),[.64,.64,1,1]);
        continue;
      }
      const count=entry&&t.terrace?2:Math.max(1,Math.round(L/(t.terrace?2.4:3.36)));
      if(blank||!stack&&(L<1.7||st===4&&i%2===1)){
        R.quad([x,bottom,z],[X,bottom,Z],[X,y,Z],[x,y,z],n,plaster,wall,undefined,[.59,.59,1,1]);
        continue;
      }
      let uv,id,finsCount=count;
      if(home&&!gallery){
        const start=entry?1-Math.floor(count/2):2+(seed+i)%Math.max(1,4-count);
        const flip=t.terrace&&entry&&(site?row.door>0:seed%2);
        const u=(start+(flip?count:0))/4,U=(start+(flip?0:count))/4,V=floors*3/16-.002;
        uv=[[u,.002],[U,.002],[U,V],[u,V]];
        id=wallSeed(seed,i);
      }else{
        ({id,uv,count:finsCount}=towerWall(gallery?row:stack,t,i,count,seed,bottom,threshold));
      }
      const shade=stack ? .81 : floors<8 ? .59 : .75;
      facade.quad([x,bottom,z],[X,bottom,Z],[X,y,Z],[x,y,z],n,uv,wall,id,[shade,shade,1,1]);
      if(gallery&&site.front<0&&site.group===2&&n[0]>.999)gardenBays(R,facade,site,x,y,id,lin);
      if(st===2&&floors>10)fins(R,x,z,dx/L,dz/L,n,finsCount,L,bottom,y);
    }
  }
}
