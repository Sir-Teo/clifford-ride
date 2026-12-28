// 海晴居 west rows. The narrow side faces of the buildings beside 457
// carry two service stacks between the taller white wings. See the
// matching camera positions in docs/haiqing-service.md.
import {westCourt} from './haiqing-end-gardens.js';
import {palmEntry} from './haiqing-palm-plan.js';
import {byBridge} from './haiqing-bridge-plan.js';
import {channelSide,exposedEnd} from './haiqing-channel-plan.js';
import {byCircle} from './haiqing-circle-plan.js';
import {sixth,uphill} from './haiqing-slope.js';
import {wallSeed} from './architecture.js';

const rows=new Map([
  [470,[0,1,2,3,4,5,13,14,15,16]],
  [471,[24,25,26,27]],
  [472,[37,38,39,40]]
]);
export const westHaiqing=s=>!!rows.get(s.lane?.i)?.includes(s.index);
export const byGardenWalk=s=>s.lane?.i===468&&s.index>=41&&s.index<=45||
  s.lane?.i===459&&s.index>=52&&s.index<=56;
export const southEntry=s=>s.row==='F'&&s.lane?.i===459&&s.index>=64&&s.index<=69;
// Skip generated sidewalk furniture spanning a gate walk on the south
// side of 459. In full mode one pair of bins used to block entrance 65.
export function southEntryApron(x,z,sites){
  return z>=315&&z<319&&sites.some(s=>southEntry(s)&&
    Math.abs((x-s.x)*s.fz-(z-s.z)*s.fx)<2.12);
}
export const northEntry=s=>s.row==='A'&&(s.index===6&&s.lane?.i===457||
  s.index===7&&s.lane?.i===458||s.index>=8&&s.index<=12&&s.lane?.i===466);
export const laneNorth=s=>s.row==='E'&&s.lane?.i===462&&s.lane.c===8&&s.index>=57&&s.index<=60;
export const southeast=s=>s.row==='F'&&s.lane?.i===462&&s.index>=70&&s.index<=73;
export const byPool=s=>s.row==='C'&&s.lane?.i===468&&s.index===30;
export const gardenEntry=s=>southEntry(s)||northEntry(s)||sixth(s)||southeast(s)||laneNorth(s)||byBridge(s)||palmEntry(s);
export const detailedHaiqing=s=>s.lane?.i===469||westHaiqing(s)||byGardenWalk(s)||gardenEntry(s)||uphill(s)||byCircle(s)||channelSide(s)||byPool(s);

// Only the outer ends are exposed enough to resolve these details.
// The party-facing utility wells retain the simple inset treatment.
const east=[5,16,27,40],west=[0,13,24,37];
export function haiqingService({block,quad,windowBay,point,fits},s,end){
  const wave=s.dir!==end&&westCourt(s);
  const exposed=wave||s.dir===end&&(sixth(s)&&s.index===63||uphill(s)&&s.index===51)||
    s.dir!==end&&(byCircle(s)&&(s.index===21||s.index===33)||exposedEnd(s)||southeast(s)&&s.index===70);
  if(!exposed&&(!westHaiqing(s)||!(s.dir===end?east:west).includes(s.index)))return false;
  const a=s.width/2,b=s.depth/2,c=a-2.1,w=1.9;
  const yaw=Math.atan2(end*s.fz,-end*s.fx);
  // The larger kitchen window changes sides between the two
  // photographed ends. Treat the reverse faces as estimates.
  const flip=wave?1:([24,27].includes(s.index)?-1:1)*(end===s.dir?1:-1);
  const pale='#ecece5',cream='#e0dfd6',cap='#b2afa1',steel='#8e908a';
  const box=(v,V,y,Y,u,U,col,mat='plain')=>
    block(end*(u+U)/2,y,(v+V)/2,U-u,Y-y,V-v,col,mat);
  const panel=(v,V,y,Y,u,col,mat='metal')=>{
    const q=[[end*u,y,V],[end*u,y,v],[end*u,Y,v],[end*u,Y,V]];
    quad(mat,end>0?q:q.reverse(),col);
  };
  const shelf=(u,v,h)=>box(v-.495,v+.495,h-.089,h,u-.005,u+.433,cap);
  const ac=(u,v,h,shade)=>{
    shelf(u,v,h);
    fits.push([3,...point(end*(u+.01),h+.35,v),yaw,1,1,shade?[.76,.74,.68]:[.94,.92,.84]]);
  };
  // A few longer condenser lines curl back to the wall. The open
  // side of the loop meets the rear of the compressor, not the fan.
  function hose(v,h,k){
    const path=[[.36,.38],[.49,.373],[.582,.334],[.64,.242],[.637,.116],
      [.605,-.083],[.543,-.214],[.426,-.251],[.329,-.213],[.288,-.154]];
    const q=path.map(([l,H],i)=>{
      const [x,y]=path[Math.max(0,i-1)],[X,Y]=path[Math.min(i+1,path.length-1)];
      const radius=.013/Math.hypot(X-x,Y-y);
      return [-1,1].map(r=>[end*(a+(i===0?.116:i===path.length-1?.002:.056)),
        h+H+r*radius*(X-x),v+k*(l-r*radius*(Y-y))]);
    });
    for(let i=1;i<q.length;i++)quad('metal',[q[i-1][0],q[i][0],q[i][1],q[i-1][1]],'#555855');
  }
  // Exposed pipe banks with metal mounting bands.
  for(const k of [-1,1]){
    for(const v of [1.598,1.713,1.828]){
      const V=k*v;
      box(V-.039,V+.039,s.foundation,17.66,c+.062,c+.14,pale,'metal');
    }
    for(let i=0;i<6;i++){
      const h=.81+i*2.95;
      if(wave)panel(k*1.715-.17,k*1.715+.17,h,h+.043,c+.154,steel);
      else box(k*1.715-.17,k*1.715+.17,h,h+.043,c-.004,c+.154,steel,'metal');
    }
    // Wrap the return above the second floor. The ledge is marked by
    // a dark drip course and lighter stone below it.
    const l=k<0?-b:w,r=k<0?-w:b;
    box(l,r,5.673,5.861,a-.012,a+.115,cream);
    box(l-.048,r+.048,5.861,5.95,a-.01,a+.172,cap);
    panel(l,r,5.812,5.859,a+.118,'#77776c');
    for(const h of [2.95,8.85,11.8,14.75])panel(l,r,h,h+.019,a+.012,'#bdbeb7');
  }
  // The broad blank lower pier in images 09:59:48 and 10:00:19.
  const pier=2.98*flip,r=1.031;
  box(pier-r,pier+r,s.foundation,5.663,a+.001,a+.014,'#d5d7d0');
  for(const k of [-1,1]){
    const v=pier+k*(r-.16);
    box(v-.16,v+.16,s.foundation,5.675,a,a+.091,pale);
  }
  box(pier-r,pier+r,5.273,5.682,a+.003,a+.094,pale);

  for(let j=0;j<6;j++){
    const y=j*2.95;
    for(const k of [-1,1]){
      const wide=k<0,v=flip*(wide?-.631:.951);
      const width=wide?1.702:1.042,id=wallSeed(s.seed,j,k+5);
      windowBay(end*c,y+.748,v,width,1.355,wide?3:2,cream,end*2);
      if(j<2||id%3===0){
        const left=v-width*.5,right=v+width*.5,count=wide?10:6;
        for(let i=0;i<=count;i++){
          const at=left+width*i/count;
          panel(at-.014,at+.014,y+.695,y+2.117,c+.132,steel);
        }
        for(const h of [.723,1.17,1.641,2.083])panel(left,right,y+h,y+h+.024,c+.138,'#686e68');
        for(const z of [left,right])quad('metal',
          [[end*c,y+.694,z],[end*(c+.143),y+.694,z],[end*(c+.143),y+2.12,z],[end*c,y+2.12,z]],steel);
      }
      const u=v+(wide?-.266*flip:0);
      if(id%11)ac(c,u,y+2.219,id%3===1);
      else shelf(c,u,y+2.219);

      // Small tilting panes on the inside returns of the service
      // recess. Hinge the middle light at its head so its sill projects.
      const X=end*(c+.976),Z=k*w;
      windowBay(X,y+.78,Z,.754,1.32,1,cream,-k);
      const d=Z-k*.081,D=d-k*(id%4?.171:.01);
      const face=(l,r,h,H,z,V,tint,mat='metal')=>{
        const q=[[X+l,h,z],[X+r,h,z],[X+r,H,V],[X+l,H,V]];
        quad(mat,k>0?q.reverse():q,tint);
      };
      face(-.346,.346,y+1.127,y+1.723,D,d,'#526360','white');
      for(const side of [-.337,.337])face(side-.019,side+.019,y+1.115,y+1.734,D,d,pale);
      face(-.353,.353,y+1.102,y+1.139,D,D,pale);
      face(-.353,.353,y+1.72,y+1.762,d,d,pale);

      // The wing with the blank panel has another line of shelves
      // facing into the recess, directly above the return lights.
      if(k===flip){
        const u=end*(c+1.332),h=y+2.219;
        block(u,h-.089,Z-k*.214,.99,.089,.438,cap);
        if(id%4)fits.push([3,...point(u,h+.35,Z-k*.01),Math.atan2(-k*s.fx,-k*s.fz),1,1,[.88,.85,.79]]);
      }

      if(wave&&k===flip&&j<2)continue;
      const q=k*(b-1.222),level=y+1.793;
      if(id%12){
        ac(a,q,level,id%4===1);
        if(id%3===1)hose(q,level,-k);
      }
      else shelf(a,q,level);
      if(id%4!==2)shelf(a,q,level+.787);
    }
  }
  return true;
}
