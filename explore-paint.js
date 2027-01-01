import {drawAtrium} from './international-atrium.js';
import {groundRooms} from './international-ground.js';
import {drawDormWalk} from './dorm-map.js';
import {drawBack} from './academy-back-map.js';
import {westYards} from './academy-west-plan.js';
import {drawWestYards} from './academy-west-map.js';
import {drawEntrance,drawFieldWalk} from './academy-entrance-map.js';
import {drawPool,isSchoolPool} from './school-pool-map.js';
import {sportsMap} from './school-sports-map.js';
import {drawGateFive,drawCrossing,drawPlazaEntry} from './gate-five-map.js';
import {at,pts} from './road-surface.js';
import {streetName} from './explore-places.js';

// A cutaway at walking scale. Room sides and door centres share the
// ground-floor collision plan. The open lightwell separates 105 and 106.
function drawGroundFloor(g,s){
  g.save();
  g.fillStyle='#eadfbd';
  g.fillRect(277.16,-331.65,55.17,4.65);
  g.fillRect(303.49,-327,2.02,2.18);
  g.fillRect(332.33,-340.62,2.27,12.62);
  g.fillRect(334.6,-340.5,3.25,2.3);
  drawAtrium(g,s);
  g.fillStyle='#ac8857';
  for(let i=0;i<8;i++)g.fillRect(332.44,-337.47+i*.59,2.04,.13);
  g.textAlign='center';g.textBaseline='middle';g.font='600 '+Math.min(3.6,12/s)+'px sans-serif';
  for(const {left,right,door,id} of groundRooms){
    g.fillStyle='#9bcbb9';g.fillRect(left,-341.25,right-left,9.6);
    g.fillStyle='#415e56';g.fillRect(left,-331.99,right-left,.53);
    g.fillStyle='#eadfbd';g.fillRect(door-.75,-336.65,1.5,5.25);
    if(s>=4){g.fillStyle='#234e43';g.fillText(id,(left+right)/2,-339)}
  }
  drawPlazaEntry(g);g.restore();
}

const anchors=[.5,.25,.75,.1,.9];
const symbols={
  hospital:['#c44b53','M0 -5V5M-5 0H5'],
  park:['#318960','M0 -6L-4 0H-2L-5 3H5L2 0H4ZM0 3V6'],
  lake:['#247fa6','M-6 -2q2 -2 4 0t4 0t4 0M-6 2q2 -2 4 0t4 0t4 0'],
  school:['#8662ad','M-6 -1L0 -5L6 -1L0 2ZM-4 1V4Q0 7 4 4V1'],
  market:['#b86a35','M-5 -2H5L6 5H-6ZM-2 0V-3a2 2 0 0 1 4 0V0'],
  metro:['#3864ad','M-5 4V-4L0 2L5 -4V4'],
  camera:['#426179','M-6 -3H-3L-2 -5H2L3 -3H6V5H-6ZM-2.5 1a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0'],
  poi:['#386863','M-4 5V-5L5 -2L-4 1'],
  zone:['#637979','M-4 5V-4H2V5M2 0H5V5M-1 -2V-1M-1 2V3']
};
function shape(p,closed=true,kind){
  const path=new Path2D();
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  let start=true;
  for(const [x,z] of p){
    if(kind==='jambs')path.rect(x-.21,z-.35,.42,.7);
    else if(kind==='pairs'){
      if(start)path.moveTo(x,z);
      else path.lineTo(x,z);
      start=!start;
    }else path.lineTo(x,z);
    if(x<l)l=x;if(x>r)r=x;if(z<t)t=z;if(z>b)b=z;
  }
  if(closed)path.closePath();
  return {l,r,t,b,path};
}
const palette=['#b1d6ae','#d8e6bf','#98ceb1','#e8b9a1','#8dcedd','#e4dfd2','#e9dcc7'];
const font='Outfit,"PingFang SC","Noto Sans SC",sans-serif';

export function mapPainter(canvas,{D,roads,mapRoads=roads,footprints,box},places){
  const g=canvas.getContext('2d',{alpha:false});
  const labelScale=[.10,.23,.36,.7,.58,1.8];
  const icons=Object.fromEntries(Object.entries(symbols).map(([key,[color,path]])=>[key,[color,new Path2D(path)]]));
  const zones=D.zones.map(([,,,r])=>shape(pts(r)));
  const greens=D.estate.map(r=>shape(pts(r)));
  const sports=sportsMap(D),pool=D.pools.find(isSchoolPool);
  const drive=roads[409],mainGate=drive?.w===5.5&&drive.p[0][0]===239.4&&drive.p.at(-1)[1]===-180.4;
  const yards=mainGate&&westYards(D.sport);
  const areas=[];
  for(const [i,[k,r]] of D.areas.entries()){
    if(pool&&k===4&&r[0]===3718&&r[1]===-2081)continue;
    if(sports&&(i>=67&&i<=83||i===10&&r[0]===2604||i===13&&r[0]===2718))continue;
    areas.push({...shape(pts(r)),color:palette[k]});
  }
  const water=D.water.map(([,ring,holes])=>{
    const a=shape(pts(ring));
    for(const hole of holes||[])a.path.addPath(shape(pts(hole)).path);
    return a;
  });
  // Batch two-point gate approaches by row and width. Keep the individual
  // walks in the navigation index for picking and directions.
  const paths=[],gates=new Map(),campusWalk=new Path2D();
  const walks=mapRoads.slice(roads.length),trails=new Set([713,718]);
  for(const w of walks)if(w.cuiyi>=575&&w.cuiyi<=579&&!w.one)trails.add(w.cuiyi);
  for(const r of places.labelRoads.filter(r=>!trails.has(r.i)).concat(walks)){
    if(r.campus){
      campusWalk.moveTo(...r.p[0]);
      for(let i=1;i<r.p.length;i++)campusWalk.lineTo(...r.p[i]);
    }else if((r.luyi||r.cuiyi)&&r.one){
      const key=(r.luyi||r.cuiyi)+':'+r.w;
      if(!gates.has(key))gates.set(key,{road:r,p:[]});
      gates.get(key).p.push(...r.p);
    }else paths.push({...shape(r.p,false),road:r,name:r.n&&streetName(r.n)});
  }
  for(const {road,p} of gates.values())paths.push({...shape(p,false,'pairs'),road});
  paths.sort((a,b)=>b.road.c-a.road.c||a.road.len-b.road.len);
  const blocks=footprints.map(p=>shape(p));
  const detailInk={shaft:'#9ac7c9',mat:'#873332',bank:'#c7d6ac',mushroom:'#cd5c55',parasol:'#b53f46',cycle:'#bc382a',busRoof:'#648b83',hipRoof:'#bf6c53',tileSun:'#e59873ce',tileShade:'#af523bcc',silver:'#9eb5b6cf',awningSun:'#f1ce74b8',awningShade:'#c3994db8',notice:'#405b56',slide:'#6398bc',stair:'#dfaa57',lantern:'#c75136',sand:'#efdcb6',court:'#ebe2d5',deck:'#e8cfab',sail:'#fffdf3',fold:'#eae6d6',mast:'#a29475',gate:'#425956',
    flowers:'#dc8a93',pool:'#93d4e1',roundel:'#f6ecd6',shelter:'#b7b79d',bench:'#b7b79d',pad:'#a5c3ae',tortoise:'#418e7b',rabbit:'#fffcef'};
  const plans=(D.sitePlans||[]).map(([kind,ring])=>{
    const bars=kind==='zebra'||kind==='yellowBars';
    const plan=shape(ring,!bars,bars?'pairs':kind);
    if(kind==='mushroom'||kind==='parasol'||kind==='hipRoof'||kind==='silver'){
      // Cache the highlighted roof faces or canopy pattern once.
      const trim=plan.trim=new Path2D(),x=(plan.l+plan.r)/2,z=(plan.t+plan.b)/2,r=plan.r-x;
      if(kind!=='mushroom'){
        for(let j=1;j<ring.length;j+=2){
          trim.moveTo(x,z);trim.lineTo(...ring[j]);trim.lineTo(...ring[(j+1)%ring.length]);
        }
      }else{
        const count=r<2?5:8;
        for(let j=0;j<count;j++){
          const a=2*Math.PI*j/count,u=x+r*.64*Math.cos(a),v=z+r*.64*Math.sin(a);
          trim.moveTo(u+.23,v);trim.arc(u,v,.23,0,2*Math.PI);
        }
        trim.moveTo(x+.3,z);trim.arc(x,z,.3,0,2*Math.PI);
      }
    }
    if(kind==='steps'){
      // Cache transverse lines at symbol scale, about one per metre.
      const [[x,z],[u,v],[U,V],[X,Z]]=ring;
      const n=Math.max(2,Math.round(Math.hypot(u-x,v-z)));
      for(let i=1;i<n;i++){
        plan.path.moveTo(x+(u-x)*i/n,z+(v-z)*i/n);
        plan.path.lineTo(X+(U-X)*i/n,Z+(V-Z)*i/n);
      }
    }
    return {...plan,kind,above:!['deck','court','pool','sand','bank','shelter'].includes(kind)};
  });
  function drawPlans(g,s,visible,above){
    if(s<.9)return;
    for(const plan of plans){
      const {kind,path}=plan;
      if(above!==plan.above||!visible(plan))continue;
      if(kind==='zebra'||kind==='yellowBars'){
        if(s>=2){
          g.lineCap='butt';g.lineWidth=.45;
          g.strokeStyle=kind==='zebra'?'#9eaaa3':'#d69c38';g.stroke(path);
          g.lineCap='round';
        }
        continue;
      }
      if(kind==='jambs'){
        if(s>=2){g.fillStyle='#817764';g.fill(path)}
        continue;
      }
      if(kind==='steps'){
        if(s>=2){g.strokeStyle='#8b775c99';g.lineWidth=.8/s;g.stroke(path)}
        continue;
      }
      if(kind==='boundary'){
        g.strokeStyle='#fffdf3';g.lineWidth=1.25/s;g.stroke(path);
        continue;
      }
      g.fillStyle=detailInk[kind];g.fill(path);
      if(plan.trim&&s>=2){g.fillStyle=kind==='hipRoof'?'#e59873':kind==='silver'?'#e6efeb9c':'#fff5d9';g.fill(plan.trim)}
      if(kind==='fold'||kind==='mast')continue;
      g.strokeStyle=kind==='silver'?'#a0765f':above?'#576e6366':'#ac956e91';g.lineWidth=.8/s;g.stroke(path);
    }
  }
  // Group the survey by column so a street-level redraw only visits
  // nearby trees. Retain both shade assignments from the original order.
  const columns=new Map();
  for(let i=0;i<D.trees.length;i+=2){
    const k=Math.floor(D.trees[i]/96);
    if(!columns.has(k))columns.set(k,[[],[]]);
    columns.get(k)[(i/2)%2].push(i);
  }
  const buildings=places.all.filter(p=>p.type==='building');
  const named=new Map(buildings.map(p=>[p.id,p]));
  const hits=[],widths=new Map();
  // Every roof has its own polygon. The model has numbers for some
  // entrances only, so never infer an address from a drawing order.
  function roofAt(x,z){
    // Both flights and the glazed shaft share the same ground approach.
    if(x>=355.17&&x<=364.73&&z>=-587.34&&z<=-581.72)
      return places.all.find(p=>p.start==='#hongfubridge');
    g.save();
    g.resetTransform();
    let result;
    for(let id=blocks.length-1;id>=0;id--){
      const b=blocks[id];
      if(x<b.l||x>b.r||z<b.t||z>b.b||!g.isPointInPath(b.path,x,z))continue;
      result=named.get(id)||{x,z,type:'building',id,zh:'建筑',en:'Building',floors:D.floorsByRoof[id]};
      break;
    }
    g.restore();
    return result;
  }
  function hit(x,y){
    return hits.find(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)?.[4];
  }
  function bounds({x,z,s},w,h,roads=paths){
    // Keep complete crowns at each edge, even at the closest zoom.
    const margin=Math.max(10/s,7),dx=w/(2*s)+margin,dz=h/(2*s)+margin;
    const left=x-dx,right=x+dx,top=z-dz,bottom=z+dz;
    const visible=a=>a.r>=left&&a.l<=right&&a.t<=bottom&&a.b>=top;
    return {left,right,top,bottom,visible,active:roads.filter(a=>visible(a)&&(a.road.c<=7||s>.42))};
  }
  function terrain(g,view,w,h,ratio,selected){
    const {x,z,s}=view;
    const cx=w/2,cy=h/2,X=a=>cx+(a-x)*s,Z=b=>cy+(b-z)*s;
    const {left,right,top,bottom,visible,active}=bounds(view,w,h);
    g.setTransform(ratio,0,0,ratio,0,0);
    g.fillStyle='#e8ebe6';g.fillRect(0,0,w,h);
    g.save();
    g.translate(X(0),Z(0));g.scale(s,s);
    g.beginPath();g.rect(box[0],box[2],box[1]-box[0],box[3]-box[2]);g.clip();
    g.lineCap=g.lineJoin='round';
    g.fillStyle='#eeeae0';g.fillRect(box[0],box[2],box[1]-box[0],box[3]-box[2]);
    g.fillStyle='#e2ebd6';for(const a of greens)g.fill(a.path);
    g.fillStyle='#f5f2e8';for(const a of zones)if(visible(a))g.fill(a.path);
    for(const a of areas)if(visible(a)){g.fillStyle=a.color;g.fill(a.path)}
    for(const patch of D.sport){
      if(sports?.old.includes(patch)||yards&&yards.has(patch))continue;
      const [kind,u,v,a,b]=patch;
      if(a+3<left||u-3>right||b+3<top||v-3>bottom)continue;
      const track=kind==='track';
      g.beginPath();g.roundRect(u,v,a-u,b-v,track?Math.min(a-u,b-v)/2:2);
      g.fillStyle=track?'#a3ce9d':kind==='blue'?'#8bbfd8':'#9acbbe';g.fill();
      g.strokeStyle=track?'#e2a285':'#fffdf2';g.lineWidth=track?6:1;g.stroke();
    }
    g.fillStyle='#93d4e1';g.strokeStyle='#6fbfce';g.lineWidth=1.3/s;
    for(const a of water)if(visible(a)){g.fill(a.path,'evenodd');g.stroke(a.path)}
    for(const [u,v,a,b] of D.pools)if(a>=left&&u<=right&&b>=top&&v<=bottom)g.fillRect(u,v,a-u,b-v);
    // Use actual survey locations. Build one canopy path per shade, without
    // a texture atlas or a canvas covering the entire 4.7 km estate.
    if(s>.27){
      const trees=D.trees;
      for(let j=0;j<2;j++){
        g.fillStyle=j?'#78b47b49':'#87bc7d55';g.beginPath();
        for(let c=Math.floor(left/96);c<=Math.floor(right/96);c++){
          const col=columns.get(c)?.[j];
          if(!col)continue;
          for(let k=0;k<col.length;k++){
            const i=col[k],a=trees[i],b=trees[i+1];
            if(a<left||a>right||b<top||b>bottom)continue;
            const radius=4+((a^b)&3);
            g.moveTo(a+radius,b);g.arc(a,b,radius,0,Math.PI*2);
          }
        }
        g.fill();
      }
    }
    const entrance=mainGate&&s>=.9&&visible({l:246,r:342,t:-307,b:-119});
    if(entrance)drawEntrance(g,s);
    if(yards&&visible({l:253,r:278,t:-303,b:-53}))drawWestYards(g,s);
    if(sports&&visible({l:250,r:406,t:-580,b:-315}))sports.draw(g,s);
    drawPlans(g,s,visible,false);
    const gate=s>=.9&&visible({l:232,r:339,t:-396,b:-284});
    if(gate)drawGateFive(g,s);
    if(s>.18){
      const shown=blocks.filter(visible);
      g.save();g.translate(.65,Math.min(1.8,2/s));g.fillStyle='#c5c1b5';
      for(const a of shown)g.fill(a.path);
      g.restore();
      g.fillStyle='#e2ddd2';g.strokeStyle='#c8c2b5';g.lineWidth=.8/s;
      for(const a of shown){g.fill(a.path);if(s>.85)g.stroke(a.path)}
    }
    if(yards&&s>=.9&&visible({l:384,r:406,t:-290,b:42}))drawBack(g,s);
    if(yards&&s>=.9&&visible({l:260,r:368,t:-55,b:83}))drawDormWalk(g,s);
    if(pool&&s>=.9&&visible({l:341,r:389,t:-269,b:-184}))drawPool(g,s);
    if(mainGate&&s>=.9&&visible({l:335,r:355,t:-405,b:-54}))drawFieldWalk(g,s);
    if(selected?.type==='building'){
      const roof=blocks[selected.id];
      g.fillStyle='#ec916a';g.strokeStyle='#a84924';g.lineWidth=1.7/s;
      g.fill(roof.path);g.stroke(roof.path);
    }
    for(const edge of [true,false]){
      for(const {path,road:r} of active){
        if(r.verge)continue;
        const trail=r.c>=9,major=r.c<=3;
        if(edge&&trail)continue;
        // At walking scale the courtyard paving already traces the
        // circular walk and its four spokes. Keep them in the road index.
        if(entrance&&trail&&(r.i===408||r.i>=581&&r.i<=584))continue;
        const wide=Math.max(r.w*s,major?5:r.c<=5?3.4:r.c<8?1.75:1);
        g.strokeStyle=edge?(major?'#d7ae66':'#cbc9bb'):major?'#ffdf94':trail?'#ad9782':'#fffefa';
        g.lineWidth=(wide+(edge?1.55:0))/s;
        if(trail)g.setLineDash([3/s,4/s]);
        g.stroke(path);
        if(trail)g.setLineDash([]);
      }
    }
    // At walking scale show the clear side of each row inside the lane.
    // The seven transverse links have their own painted bars.
    if(s>=1.6){
      g.strokeStyle='#dbc9a8';
      for(const {path,road:r} of active)if(r.verge&&r.p.length>2){
        g.lineWidth=Math.max(1/s,r.w*.72);g.stroke(path);
      }
    }
    if(gate&&places.school&&s>=2)drawGroundFloor(g,s);
    // One fine stroke keeps the court markings and paving visible.
    if(s>=1.6&&visible({l:231,r:423,t:-592,b:371})){
      g.strokeStyle='#9a754c88';g.lineWidth=Math.max(1/s,.2);g.stroke(campusWalk);
    }
    drawPlans(g,s,visible,true);
    if(gate)drawCrossing(g,s);
    g.restore();
    return active;
  }
  // During a pan keep one screen of streets plus a small gutter. Labels,
  // hit targets and the rider's trail remain live at every position.
  let sheet,releaseTimer,lastScale,cacheAvailable=true;
  function release(){
    if(!sheet)return;
    clearTimeout(releaseTimer);
    sheet.canvas.width=sheet.canvas.height=0;
    sheet=null;
  }
  function paint(view,lang,selected,start,dragging,trail,campus){
    const {x,z,s}=view,w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(2500000/(w*h)));
    const cw=Math.round(w*ratio),ch=Math.round(h*ratio);
    if(canvas.width!==cw)canvas.width=cw;
    if(canvas.height!==ch)canvas.height=ch;
    const cx=w/2,cy=h/2,X=a=>cx+(a-x)*s,Z=b=>cy+(b-z)*s;
    // Limit the extra margin to 0.5 MP even on very wide displays.
    const pad=Math.min(88,Math.floor(245000/(cw+ch+176)));
    // At address scale only a few roofs are visible. Redrawing them is
    // cheaper than copying a whole screen, especially on a moving bike.
    const moving=cacheAvailable&&dragging&&!selected&&lastScale===s&&s<3.25;
    lastScale=s;
    if(sheet&&(sheet.w!==w||sheet.h!==h||sheet.ratio!==ratio||!dragging))release();
    if(moving&&!sheet){
      const layer=document.createElement('canvas');
      layer.width=cw+pad*2;layer.height=ch+pad*2;
      const context=layer.getContext('2d',{alpha:false});
      if(context)sheet={canvas:layer,context,w,h,ratio};
      else cacheAvailable=false;
    }
    let active;
    if(moving&&sheet){
      let dx=Math.round((sheet.x-x)*s*ratio),dz=Math.round((sheet.z-z)*s*ratio);
      if(sheet.s!==s||Math.abs(dx)>pad||Math.abs(dz)>pad){
        sheet.roads=terrain(sheet.context,view,w+2*pad/ratio,h+2*pad/ratio,ratio);
        sheet.x=x;sheet.z=z;sheet.s=s;
        dx=dz=0;
      }
      // Whole backing pixels prevent resampling the streets. At rest the
      // vectors are painted directly at the exact subpixel position.
      g.resetTransform();
      g.drawImage(sheet.canvas,dx-pad,dz-pad);
      g.setTransform(ratio,0,0,ratio,0,0);
      clearTimeout(releaseTimer);
      releaseTimer=setTimeout(release,420);
      // The cached gutter already contains every road visible on screen.
      // Cull just that subset as labels move, preserving their draw order.
      active=bounds(view,w,h,sheet.roads).active;
    }else active=terrain(g,view,w,h,ratio,selected);
    g.save();
    g.translate(X(0),Z(0));g.scale(s,s);
    g.beginPath();g.rect(box[0],box[2],box[1]-box[0],box[3]-box[2]);g.clip();
    g.lineCap=g.lineJoin='round';
    if(trail?.length){
      g.beginPath();
      for(const a of trail)g.lineTo(a[0],a[1]);
      g.lineTo(x,z);
      g.strokeStyle='white';g.lineWidth=6/s;g.stroke();
      g.strokeStyle='#228771';g.lineWidth=3/s;g.stroke();
    }
    if(selected?.r){
      g.strokeStyle='#198672';g.lineWidth=Math.max(3/s,selected.r.w*.52);
      const r=selected.r;
      if(r.campus||(r.luyi||r.cuiyi)&&r.one){
        g.beginPath();g.moveTo(...r.p[0]);
        for(let i=1;i<r.p.length;i++)g.lineTo(...r.p[i]);
        g.stroke();
      }else g.stroke(paths.find(a=>a.road===r).path);
    }
    g.restore();
    g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
    hits.length=0;
    const occupied=[[cx-21,cy-46,cx+21,cy+16]];
    for(const selector of ['.mapCredit','.mapZoom','.mapDock','.searchBox']){
      const {left,top,right,bottom}=document.querySelector('#explorer '+selector).getBoundingClientRect();
      occupied.push([left-2,top-2,right+2,bottom+2]);
    }
    if(!dragging&&start){
      const a=X(start.x),b=Z(start.z);
      occupied.push([a-12,b-12,a+12,b+12]);
    }
    function reserve(l,t,r,b,p){
      if(l<3||r>w-3||t<3||b>h-3||
        occupied.some(a=>a[2]>=l&&a[0]<=r&&a[3]>=t&&a[1]<=b))return false;
      const rect=[l,t,r,b,p];occupied.push(rect);if(p)hits.push(rect);
      return true;
    }
    function width(word){
      const key=g.font+word;
      if(!widths.has(key))widths.set(key,g.measureText(word).width);
      return widths.get(key);
    }
    function label(word,color,u,v,stroke=3){
      g.lineWidth=stroke;g.strokeStyle='#fffef8f5';g.fillStyle=color;
      g.strokeText(word,u,v);g.fillText(word,u,v);
    }
    for(const p of places.labels){
      // The extra camera labels belong at street scale only. Higher
      // priorities have already claimed their space at this point.
      if(p.pr===5&&s<labelScale[5])break;
      if(p===selected||s<labelScale[Math.max(0,p.pr)])continue;
      const a=X(p.x),b=Z(p.z);
      if(a<0||a>w||b<0||b>h)continue;
      const word=p[lang],zone=p.type==='zone';
      g.font='600 '+(zone?13:p.pr<=0?15:13)+'px '+font;
      const dw=width(word)/2+5;
      // Keep the tiled path through Gate 1 clear of both captions.
      const above=s>=3&&(p===places.school||p.photo==='#upperschool');
      if(above){
        if(!reserve(a-dw,b-34,a+dw,b+16))continue;
        // Only the icon and text capture taps, leaving the path beside them selectable.
        hits.push([a-dw,b-34,a+dw,b-11,p],[a-16,b-16,a+16,b+16,p]);
      }else if(!reserve(a-dw,b-(zone?13:16),a+dw,b+(zone?13:34),p))continue;
      if(zone){label(word,'#62756b',a,b);continue}
      const [color,icon]=icons[p.icon];
      g.save();g.translate(a,b);g.beginPath();g.arc(0,0,11,0,Math.PI*2);
      g.fillStyle=color;g.fill();g.lineWidth=2;g.strokeStyle='white';g.stroke();
      g.lineWidth=p.icon==='hospital'?3:1.65;g.stroke(icon);g.restore();
      label(word,color,a,b+(above?-22:22),3.8);
    }
    if(s>.20){
      const used=new Set();
      g.font='500 12px '+font;
      for(let i=active.length-1;i>=0;i--){
        const {road:r,name}=active[i];
        if(r.verge||!r.n||used.has(r.n)||r.c>=7&&s<1.25||r.c>=5&&s<.45)continue;
        const word=lang==='zh'?r.n:name,dw=width(word)/2+5;
        if(r.len*s<dw*2)continue;
        // A narrow viewport can sit between all five fixed anchors.
        // Project the centre onto straight villa rows at walking scale.
        const palm=r.i===4&&r.p[5]?.[0]===603.2&&x>603.2&&x<858.1;
        const project=s>=3&&(palm||r.source&&r.p.length===2);
        for(let i=0;i<(project?6:5);i++){
          const d=i<5?r.len*anchors[i]:palm?r.L[5]+(x-603.2)*(r.L[6]-r.L[5])/254.9:
            r.len*(x-r.p[0][0])/(r.p[1][0]-r.p[0][0]);
          if(i===5&&(d<dw/s||d>r.len-dw/s))continue;
          const [u,v,tx,tz]=at(r,d),a=X(u),b=Z(v);
          const dx=Math.abs(tx)*dw+7,dy=Math.abs(tz)*dw+7;
          if(!reserve(a-dx,b-dy,a+dx,b+dy))continue;
          g.save();g.translate(a,b);g.rotate(Math.atan2(tz,tx)+(tx<0?Math.PI:0));
          label(word,'#586762',0,.6);g.restore();
          used.add(r.n);break;
        }
      }
    }
    if(s>=3.25){
      g.font='500 12px '+font;
      for(const p of buildings){
        const a=X(p.x),b=Z(p.z);
        if(a<7||a>w-7||b<13||b>h-13)continue;
        const name=p.short?.[lang]||p.zh,dw=width(name)/2+4;
        if(reserve(a-dw,b-10,a+dw,b+10,p))label(name,'#655f58',a,b);
      }
    }
    if(!dragging&&start){
      const a=X(start.x),b=Z(start.z);
      if(Math.hypot(cx-a,cy-b)<13)return;
      g.save();
      // A campus landing can be across water or behind a wall. The
      // heading marker locates the start without implying a shortcut.
      if(!campus){
        g.beginPath();g.moveTo(cx,cy);g.lineTo(a,b);
        g.strokeStyle='#0e544a';g.lineWidth=2;g.setLineDash([2,5]);g.stroke();g.setLineDash([]);
      }
      g.translate(a,b);g.rotate(start.h);
      g.beginPath();g.moveTo(0,-10);g.lineTo(7,8);g.lineTo(0,5);g.lineTo(-7,8);g.closePath();
      g.fillStyle='#146a60';g.strokeStyle='white';g.lineWidth=3.5;g.stroke();g.fill();
      g.restore();
    }
  }
  return {paint,hit,roofAt,release};
}
