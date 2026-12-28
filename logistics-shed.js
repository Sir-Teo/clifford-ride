// Building C and its attached pale sheet-metal shed share a parcel west
// of the freight gate. The road coordinate s increases towards 市广路.
import {freightPoint} from './freight-gate.js';

const old=[12042,-6151,11933,-5937,11398,-6209,11507,-6423];
const ring=[[38,-9],[19,-9],[19,-18],[7.5,-18],[6.44,-18.44],[6,-19.5],
  [6,-27],[2,-27],[2,-36],[6,-36],[6,-71],[38,-71]]
  .flatMap(([s,v])=>freightPoint(s,v).map(q=>Math.round(q*10)));
const scale=Math.hypot(105.3,202.2),a=105.3/scale,b=-202.2/scale;

export function logisticsSite(data){
  const src=data.buildings?.[5357];
  if(data.logistics||src?.[0]!==4||src[1]!==2||src[4].join()!==old.join())return data;
  const buildings=data.buildings.slice(),logistics=[4,3,1,'',ring,2];
  buildings[5357]=logistics;
  // The exported car row at s≈5 is now inside the steps and front wall.
  const items=data.items.filter(([X,Z,k])=>{
    if(k!==4||X<11300||X>11900||Z< -6200||Z> -5850)return true;
    const dx=X/10-1196.5,dz=Z/10+578.1,s=a*dx+b*dz,v=a*dz-b*dx;
    return s<2||s>8||v< -71||v> -18;
  });
  return {...data,buildings,items,logistics};
}

export function logisticsShell(t,data){
  return !!data?.logistics&&t?.st===4&&t.floors===3&&t.p.length*2===ring.length&&
    t.p.every(([x,z],i)=>x===ring.at(-2-i*2)/10&&z===ring.at(-1-i*2)/10);
}

export function logisticsTop(t,data,ground){
  if(!logisticsShell(t,data))return;
  const lo=ground(...freightPoint(13.5,-18))+.13;
  return {lo,top:lo+11.74};
}

const chalk='#dddcd6',ash='#9a9d99',slate='#545a5b',shade='#292c31',steel='#bec0bb';

// Face the gate (+v) or yard (-s). Both frames use the C shutter's
// doorstep as vertical datum. The windows share the 1栋 glazing atlas.
function face(W,lo,s,v,direction=0){
  const [x,z]=freightPoint(s,v),dx=direction?a*direction:-b,dz=direction?b*direction:a,yaw=Math.atan2(-dz,dx);
  const p=(u,y,d)=>[x+dx*u-dz*d,lo+y,z+dz*u+dx*d];
  const box=(u,y,d,w,h,l,c,m='plain',roll=0)=>
    W.box(m,...p(u,y,d),w,h,l,c,yaw,0,roll);
  function pane(u,y,d,w,h,n=4,shut=false){
    const l=shut?.503:.002,r=shut?.998:n/12-.002,t=shut?.66:.997,f=shut?.337:.672;
    W.buf('warehouseGlass',x,z).quad(p(u-w/2,y,d),p(u+w/2,y,d),
      p(u+w/2,y+h,d),p(u-w/2,y+h,d),[-dz,0,dx],[[l,f],[r,f],[r,t],[l,t]],
      shut?[.8,.92,.73]:[.82,.88,.9]);
  }
  function window(u,y,w,h,n,grille=false){
    pane(u,y,.048,w,h,n);
    box(u,y-.09,.062,w+.16,.095,.15,ash);
    box(u,y+h-.04,.065,w+.08,.075,.12,slate);
    if(grille)for(let i=0;i<=n*3;i++)
      box(u-w/2+w*i/(n*3),y,.107,.032,h,.035,slate,'metal');
  }
  return {W,x,z,p,yaw,box,pane,window};
}

function office(W,lo,compact){
  const {box,window,pane}=face(W,lo,0,-18,1);
  const south=face(W,lo,6,0);
  // Four walls set into the hill. The concrete wraps the corner all
  // the way down to the yard instead of sitting on a tall stone podium.
  box(16,-1,-25.25,16,12.35,47.5,chalk);
  box(7,-1,-9.75,2,12.35,16.5,chalk);
  box(19.5,-1,-51,9,12.35,4,chalk);
  box(15.75,4,-.75,16.5,7.35,1.5,chalk);
  for(const u of [9.75,19.5])box(u,-1,-.75,u<12?4.5:9,5,1.5,chalk);
  box(13.5,-.06,-1.44,3,4.08,.16,shade);
  box(13.5,-.06,-.68,3,.12,1.7,ash);
  pane(13.5,2.59,.023,2.92,1.37,0,true);
  for(const u of [12,15])box(u,-.1,.065,.13,4.13,.14,steel,'metal');
  box(13.5,4.11,.97,4.4,.1,2.15,slate,'metal');
  for(const u of [11.52,15.48])box(u,3.86,.84,.066,.24,1.75,slate,'metal');
  for(const u of [9.64,17.53])window(u,1,u<12?4.02:4.66,2.34,6,true);
  for(const u of [11.3,18.21]){
    window(u,4.79,2.85,1.97,4,u>12);
    window(u,8.19,2.85,2.08,4);
  }
  for(const [u,h] of [[9.05,3.55],[11.8,7.43],[17.63,7.51]]){
    box(u,h,.32,1.05,.68,.47,steel);
    box(u-.12,h+.075,.571,.64,.51,.035,slate);
    if(!compact)for(let j=0;j<6;j++)box(u-.12,h+.1+.08*j,.596,.64,.02,.02,ash,'metal');
  }
  box(7.83,-.14,.091,.093,11.45,.12,slate,'metal');
  // The glass bands sweep around a short radius above the painted C.
  const {p,yaw}=south,uv=[[0,0],[1,0],[1,1],[0,1]],wall=W.buf('plain',south.x,south.z);
  const arc=(r,q,y)=>p(-19.5+r*Math.sin(q),y,-1.5+r*Math.cos(q));
  const parts=compact?5:9;
  for(let i=0;i<parts;i++){
    const q=i*Math.PI/(parts*2),r=(i+1)*Math.PI/(parts*2),A=arc(1.5,q,0),B=arc(1.5,r,0);
    const angle=Math.atan2(A[2]-B[2],B[0]-A[0]),n=[Math.sin(angle),0,Math.cos(angle)];
    for(const [y,Y,c] of [[-1,4.79,chalk],[4.79,6.76,'#738487'],[6.76,8.19,chalk],
      [8.19,10.27,'#3e494d'],[10.27,11.35,chalk]])
      wall.quad(arc(1.5,q,y),arc(1.5,r,y),arc(1.5,r,Y),arc(1.5,q,Y),n,uv,W.lin(c));
    const k=wall.nv;
    for(const P of [arc(1.5,q,11.35),arc(1.5,r,11.35),arc(0,q,11.35)])
      wall.v(...P,0,1,0,0,0,...W.lin(chalk));
    wall.tri(k,k+1,k+2);
    for(const y of [4.79,8.19])W.box('metal',...arc(1.508,q,y),.036,y<5?1.97:2.08,.046,slate,angle);
  }
  W.sign('C栋',...arc(1.54,.8,1.55),yaw+.8,1.24,.93,{fg:'#8c4944',glow:0});
  south.window(-23.25,4.79,7.5,1.97,9);
  south.window(-23.25,8.19,7.5,2.08,9,true);
  south.window(-21.39,1.24,1.17,1.98,2,true);
  south.box(-25.94,-.1,.046,1.07,2.21,.1,shade);
  // Weathered flat roof with low perimeter upstands.
  south.box(-43.25,11.35,-10,47.49,.03,15.99,ash);
  south.box(-27.75,11.35,-1,16.5,.03,2,ash);
  south.box(-45.25,11.35,-17.91,51.5,.39,.18,chalk);
  south.box(-27.75,11.35,-.09,16.5,.39,.18,chalk);
  south.box(-19.59,11.35,-9,.18,.39,17.64,chalk);
  south.box(-70.91,11.35,-13.55,.18,.39,8.7,chalk);
}

function stair(W,lo,compact,westEnd=false){
  // The second flight faces west, above a higher patch of ground.
  const {box}=westEnd?face(W,lo,-21,-67,-1):face(W,lo,6,0);
  // Paired switchbacks with a sheltered landing facing the yard.
  const count=westEnd?4:6,run=5,base=westEnd?3.61:.88,riser=(10.87-base)/count;
  box(-35,-.3,1.25,2,base+.07,2.49,ash);
  for(let i=0;i<5;i++)box(-35,-.27,3.84-.32*i,2.24-.06*i,base-.418+.172*i,.34,'#a67161');
  for(const u of [-34.1,-28.9])box(u,-.3,1.95,.31,11.72,.32,ash);
  for(let i=0;i<=count;i++){
    const y=base+i*riser,west=i%2===0,u=west?-35:-28;
    box(u,y-.23,i?1.98:1.25,2,.23,i?3.94:2.5,'#b3b4b0');
    box(u+(west?-1:1)*.91,y,i?1.98:1.25,.19,.79,i?3.94:2.5,chalk);
    if(i){
      box(u,y,3.86,2,.79,.16,steel);
      box(u,y+.77,3.86,2,.062,.21,slate,'metal');
    }
    if(i===count)break;
    if(west)box(u,y,.032,1.17,2.19,.074,slate);
    const v=west?2.95:1.1,rot=Math.atan2(west?riser:-riser,run);
    box(-31.5,y+riser/2-.23,v,Math.hypot(run,riser)+.15,.21,1.82,ash,'plain',rot);
    box(-31.5,y+riser/2-.09,v+.83,Math.hypot(run,riser)+.36,.83,.13,chalk,'plain',rot);
    if(!compact)for(let j=0;j<10;j++)
      box(west?-33.75+.5*j:-29.25-.5*j,y+j*riser/10-.12,v,.5,.21,1.58,'#a68a7e');
  }
  box(-28,11.41,1.96,2.49,.2,4.28,ash);
}

// The yard-facing gallery is visible from the west parking entry.
// Its lower casements step up with the hillside at the back of the lot.
function gallery(W,lo,compact){
  const {box,window}=face(W,lo,8,0);
  const width=31/6,rails=compact?7:14;
  for(let i=0;i<6;i++){
    const u=-67+width*(i+.5),y=Math.max(1.09,W.ground(...freightPoint(8,u))-lo+.52);
    box(u,-1,-.005,width-.02,5.69,.07,'#867d6f');
    window(u,y,4,4.45-y,6);
    box(u,4.01,.28,4,.065,.61,'#635e52','metal');
    box(u-width/2+.12,-1,.12,.24,12.35,.26,steel);
    window(u,5.07,4.38,2.28,5);
    if(i>=4)box(u,8.32,1.94,width,1.64,.13,'#b7aa97');
    else box(u,8.38,.05,width-.24,2.94,.15,shade);
    box(u-width/2+.12,8.33,1.76,.24,3,.27,chalk);
    box(u,5.8,2.12,width,.065,.074,shade,'metal');
    for(let j=0;j<rails;j++)
      box(u-width/2+width*j/rails,4.8,2.12,.042,1.08,.042,shade,'metal');
  }
  for(const h of [4.62,8.05])box(-51.5,h,1.16,31,.25,2.36,'#9a958a');
  box(-51.5,8.3,1.86,31,.66,.22,chalk);
  box(-51.5,11.15,1.39,31,.2,2.82,slate,'metal');
  for(const u of [-64.5,-47,-37.4]){
    box(u,-.12,2.05,.123,4.8,.123,steel,'metal');
    box(u,4.39,1.09,.13,.13,2.01,steel,'metal');
  }
  const end=face(W,lo,0,-71,-1);
  for(const y of [4.85,8.22])end.window(-19.53,y,8.91,2.2,11,true);
  end.window(-19.53,2.7,8.9,1.48,11);
}

function shed(W,lo,compact){
  const {box,pane}=face(W,lo,19,0),side=face(W,lo,0,-9,1);
  box(-44.5,-1,-12,53,5.93,14,'#c4c6bc');
  box(-13.5,-1,-9.5,9,1.02,19,slate);
  for(const u of [-16.23,-10.77])box(u,.02,-9.55,.09,3.58,18.89,slate);
  box(-13.5,0,-18.8,9,5.02,.4,'#444848');
  pane(-13.5,1.56,-18.58,3.58,1.87,4);
  // White masonry, ribbed pale fascia, and the green roller left
  // part open. The far window stays visible through the shadowed bay.
  for(const u of [-17.13,-9.87])box(u,-1,-9.5,1.74,4.6,19,chalk);
  box(-13.5,3.6,-9.5,9,1.36,19,'#d7d8c6');
  pane(-13.5,2.69,.053,5.52,1.68,0,true);
  for(const u of [-16.31,-10.69])box(u,-.05,.073,.135,4.48,.14,steel,'metal');
  box(-13.5,4.38,.084,5.83,.16,.24,slate,'metal');
  box(-13.5,2.67,.083,5.6,.064,.08,slate,'metal');
  for(const u of [24.6,33.7])side.window(u,1.28,3.82,2.25,4);
  for(let i=0;i<38;i++)side.box(19.25+i*.5,3.6,.022,.038,1.39,.045,steel,'metal');
  box(-44.8,4.93,-12.26,53.86,.17,14.57,'#c8c7b8','metal');
  box(-13.44,4.96,-8.69,9.93,.16,21.72,'#c8c7b8','metal');
  for(const u of [-17.97,-15,-12,-9.04])box(u,4.73,.98,.094,.24,2.36,slate,'metal');
  box(-13.44,4.78,2.09,9.91,.18,.12,slate,'metal');
  for(let i=0;i<17;i++)side.box(19+i*1.17,4.83,.21,.09,.14,.58,slate,'metal');
  for(let i=0;i<6;i++)box(-13.5,3.45,-1.6-3*i,5.56,.14,.105,steel,'metal');
  if(!compact)for(let i=0;i<62;i++){
    const near=i>52;
    box(-70.6+i,near?5.12:5.1,near?-8.69:-12.26,.05,.034,near?21.72:14.57,ash,'metal');
  }
}

export function logisticsShed(W,compact){
  const roof=W.tops.find(t=>logisticsShell(t,W.D));
  if(!roof)return;
  office(W,roof.lo,compact);
  stair(W,roof.lo,compact);
  stair(W,roof.lo,compact,true);
  gallery(W,roof.lo,compact);
  shed(W,roof.lo,compact);
}
