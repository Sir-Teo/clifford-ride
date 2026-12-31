// The western 5座 court, looking in from the parked cart on 241.
// See docs/horizon-five.md for the evidence and estimated dimensions.
import {fiveFace,fiveCenter as mid,fiveHalf as half,fiveEnd as end,lip,toe} from './horizon-five-plan.js';
import {brickPoint as p,brickYaw as yaw} from './horizon-brick.js';
import {wingDetail} from './horizon-seven.js';
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
const base=19.19,floor=19.42,grille=-8.701;
const lime=[.61,.804,.114],green=[.203,.448,.115],leaf=[.142,.331,.071];

function threshold({ground,walls,buf,details,Buf},block){
  // One shutter and a dark, closed aperture. Preserve the small
  // existing fall towards the door and soften the lip at the road.
  const g=ground(...p(mid,end))+.067;
  block(mid,11.224,g-.124,half*2,2.324,.142,'#262626');
  block(mid,11.143,g-.142,1.509,2.289,.053,'#172021');
  block(mid,11.156,g+2.184,2.047,.059,.117,'#948f84');
  walls.push([...p(mid-half,end),...p(mid+half,end)]);
  block(-13.833,11.204,18.431,2.903,2.509,.166,'#646662');
  // Continuous folded curtain under the cap. The short underside of
  // each fold catches less light. Keep the trim in the near batch.
  const centre=p(-13.833,11.088),shutter=details?.batch('plain',...centre,Buf)??buf('plain',...centre);
  const point=(u,d,y)=>{const [x,z]=p(u,d);return [x,y,z]};
  for(const u of [-15.28,-12.386])block(u,11.09,18.45,.058,2.44,.094,'#88877e');
  for(const [dy,d,h,D,c] of [[0,11.098,.022,11.07,[.282,.271,.242]],[.022,11.07,.084,11.098,[.509,.497,.44]]]){
    const l=Math.hypot(h,D-d),n=[Math.sin(yaw)*h/l,(D-d)/l,Math.cos(yaw)*h/l];
    for(let j=0;j<23;j++){
      const y=18.452+j*.106+dy;
      shutter.quad(point(-15.254,d,y),point(-12.412,d,y),point(-12.412,D,y+h),point(-15.254,D,y+h),n,uv,c);
    }
  }
  block(-13.833,11.115,20.89,3.02,.118,.341,'#ded8c8');
  const surface=buf('plain',...p(mid,6));
  const plane=(u,i)=>{
    const a=toe(u),d=i===0?a:a+.314+(end-a-.314)*(i-1)/24;
    const [x,z]=p(u,d);
    return [x,ground(x,z)+lip(u,d),z];
  };
  for(let j=0;j<25;j++)for(let k=0;k<3;k++){
    const u=mid-half+k*half*2/3,v=u+half*2/3;
    const c=j===0?[.304,.281,.251]:[.4,.378,.311].map(v=>v+.036*Math.sin(25*k+j*61));
    surface.quad(plane(u,j),plane(v,j),plane(v,j+1),plane(u,j+1),up,uv,c);
  }
  // White cheeks start low and rise on either side of the lower walk.
  for(const side of [-1,1]){
    const u=mid+side*(half+.074),l=u-.082,r=u+.082;
    const pos=(q,j,h)=>{
      const d=3.172+(end-3.172)*j/12,[x,z]=p(q,d);
      return [x,ground(x,z)+(h?.213+.729*j/12:-.137),z];
    };
    function face(a,b,c,d){
      const dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz);
      surface.quad(a,b,c,d,[-dz/L,0,dx/L],uv,[.711,.696,.648]);
    }
    face(pos(l,0),pos(r,0),pos(r,0,true),pos(l,0,true));
    for(let i=0;i<12;i++){
      const a=pos(l,i,true),b=pos(r,i,true),c=pos(r,i+1,true),d=pos(l,i+1,true);
      surface.quad(a,b,c,d,up,uv,[.81,.79,.741]);
      face(pos(l,i+1),pos(l,i),a,d);
      face(pos(r,i),pos(r,i+1),c,b);
    }
    walls.push([...p(u,3.172),...p(u,end)]);
  }
}

function reveal(W,block,items){
  // A small pale panel of offset diagonal and vertical ribs stands
  // behind the stone pillars. Keep the centre sightline open.
  const {beam,V,ground,walls}=W;
  const x=grille,y=floor+1.38;
  block(x,2.423,floor-.031,2.819,.092,.184,'#9b8364');
  block(x,2.458,y-.747,1.094,1.494,.099,'#a8987d');
  block(x,2.402,y-.704,.993,1.404,.054,'#736856');
  for(const s of [-1,1]){
    block(x+s*.521,2.343,y-.738,.046,1.482,.107,'#efe7da');
    block(x,2.343,y+s*.718-.022,1.081,.045,.107,'#efe7da');
  }
  const point=(u,h)=>{
    const [a,b]=p(x+u,2.327);
    return V(a,y+h,b);
  };
  const rib=(a,b)=>beam('plain',a,b,.033,.054,'#fff6e3');
  for(let k=0;k<5;k++){
    const u=-.401+.2*k;
    for(let i=0;i<4;i++){
      const t=(i-1.5)*.291-.077*(k-2);
      if(t<-.525||t>.52)continue;
      rib(point(u,t-.136),point(u,t+.136));
      if(k<4)rib(point(u,t+.115),point(u+.2,t-.11));
    }
  }
  block(-8.577,1.929,floor-.073,.984,.319,.691,'#ae9376');
  block(-8.577,1.929,floor+.246,1.02,.038,.732,'#d9ceb4');
  for(let j=0;j<3;j++){
    const [x,z]=p(-8.873+j*.311,1.915);
    items.push({x,z,k:2,y:floor+.214,s:.559,c:leaf,azimuth:j});
  }
  const [a,b]=p(-9.925,1.452);
  items.push({x:a,z:b,deckY:floor,k:5,c:[.31,.047,.021],s:yaw+.103});
  for(let i=0;i<3;i++){
    const d=-.735+.29*i,h=ground(...p(x,-.888))+.067,top=h+(floor-h)*(i+1)/4;
    block(x,d,18.61,1.753,top-18.61,.31,'#a08571');
    block(x,d-.019,top,1.77,.029,.333,'#c69c87');
  }
  walls.push([...p(x-.884,-.89),...p(x+.884,-.89)]);
}

function planting({ground,cyl,solid},block,items){
  const line=(a,b,d,D,c,s=.689)=>{
    const n=Math.ceil(Math.hypot(b-a,D-d)/.562);
    for(let i=0;i<=n;i++){
      const u=a+(b-a)*i/n,[x,z]=p(u,d+(D-d)*i/n);
      items.push({x,z,k:2,c,s,azimuth:u});
    }
  };
  // A low clipped edge with leafy tufts above it.
  for(let i=0;i<14;i++){
    const d=-1.918+.815*i,h=ground(...p(-15.301,d));
    block(-15.301,d,h-.091,.957,.52,.832,[1.146,1.447,.528],'hedge');
  }
  line(-15.572,-15.572,-2.133,10.065,lime);
  line(-15.044,-15.044,-2.133,8.975,lime);
  line(-15.267,-13.732,-2.538,-2.722,lime);
  line(-15.14,-11.646,9.412,9.412,green);
  line(-12.297,-11.924,.436,8.562,leaf,.825);
  line(-11.82,-10.065,-.453,-.471,green);
  line(-18.93,-19.641,3.263,10.682,leaf,.88);
  line(-18.995,-19.702,3.638,3.363,green);
  line(-19.232,-20.558,-1.222,-1.592,leaf,.727);
  line(-18.547,-19.312,1.744,2.898,leaf,.69);
  for(const [u,d,h,r]of [[-18.74,-1.469,.453,.349],[-15.823,-1.274,.336,.294],[-18.637,2.88,.458,.405]]){
    const [a,b]=p(u,d),y=ground(a,b);
    solid(a,b,r*1.47,r*1.47);
    cyl('plain',a,y-.12,b,r,h*.77,'#736250',6,r*1.036);
    cyl('plain',a,y+h*.77-.121,b,r*1.036,h*.45,'#8f8065',6,r*.429);
  }
  for(const [u,d,s]of [[-19.431,7.87,.737],[-12.128,2.267,.239],[-11.793,3.022,.207]]){
    const [x,z]=p(u,d);
    items.push({x,z,k:0,s,azimuth:u});
  }
  const [x,z]=p(-11.517,.394),y=ground(x,z);
  solid(x,z,.134,.127);
  cyl('metal',x,y-.092,z,.063,1.071,'#b63326',7);
  cyl('metal',x,y+.811,z,.096,.127,'#9c3223',8);
  block(-11.517,.394,y+.93,.313,.081,.11,'#b64335','metal');
  for(const v of [-1.393,7.13]){
    const [a,b]=p(-15.202,v),h=ground(a,b)+.537;
    cyl('metal',a,h-.64,b,.063,.651,'#39362d',6);
    cyl('shoreLens',a,h,b,.067,.126,'#efe7bb',8,.093);
    cyl('metal',a,h+.123,b,.117,.058,'#383b37',8,.059);
  }
}

export function fiveGarden(W,items){
  const b=W.D.buildings[1153];
  if(b?.[3]!=='5座'||b[1]!==17)return;
  const ring=W.pts(b[4]);
  if(!fiveFace(ring,5))return;
  const block=(u,d,y,w,h,l,c,m='plain')=>{
    const [x,z]=p(u,d);
    W.box(m,x,y,z,w,h,l,c,yaw);
  };
  // The three pipes on this return fall clear of the shutter. The
  // horizontal louvres have a pale projecting frame on each floor.
  for(const i of [3,4,5])wingDetail(W,ring,i,base,12-i,true,{pipes:[.235,.42,.605],projecting:true});
  threshold(W,block);
  reveal(W,block,items);
  planting(W,block,items);
}
