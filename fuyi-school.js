// North-west apron at the track. Positions are local fits to the three
// 2017 street views, not surveyed parking stalls. See docs/fuyi-school.md.
import {bicycle} from './cuiyi-south-details.js';
import {schoolDiscs} from './school-discs.js';
import {streetCastings} from './street-castings.js';
import {trackPlant,trackStop} from './fuyi-track-stop.js';

const ivory=[.71,.69,.625];
const row=[
  [-5139,810,350,1,[.024,.061,.134]],[-5109,810,328,2,ivory],
  [-5079,808,309,5,[.446,.36,.235]],[-5049,806,291,0,ivory],
  [-5019,803,275,0,ivory]
];
const trees=new Map([[-5193,[-5231,741]],[-5112,[-5298,748]],[-5040,[-5334,745]],[-5001,[-5001,748]]]);

// Keep trees in their original draw order. Those at or inside Z 69 are
// already screened out by estatesBlocked along the ironwork.
const verge=new Map([
  [-6503,[-6567,827]],[-6441,[-6423,825]],[-6970,[-6938,828]],
  [-5332,[-5349,778]],[-5617,[-5617,753]],[-5684,[-5684,753]],
  [-5853,[-5853,748]],[-5903,[-5903,753]],[-6015,[-6004,752]],[-6047,[-6049,758]],
  [-6376,[-6376,785]],[-6448,[-6412,784]],[-6452,[-6581,790]],[-6481,[-6617,778]],
  [-6709,[-6698,782]],[-6740,[-6741,779]],[-6919,[-6886,784]]
]);
export function schoolPlan(D){
  if(!D.qiWest||D.fuyiSchool||D.sport?.[1]?.join()!=='track,-597,-110,-505,60'||
    D.roads[649]?.[5]?.slice(-4).join()!=='-4952,-7524,-4909,8397')return D;
  const paint=new Map(D.qiBays.paint),cars=[];
  function car([x,z,angle,parkModel,c],samplePaint){
    const a=[x,z,4,angle];
    cars.push(a);
    paint.set(a,{parkModel,c,samplePaint});
    return a;
  }
  // Reuse the two saloons on the crossing approach and the three
  // templates facing along the road, preserving the five paint draws.
  const items=D.items.map(t=>{
    const [x,z,k,a]=t;
    if(x>=-7000&&x< -5240&&z>690&&z<840){
      if(k===0&&verge.has(x))return [...verge.get(x),k,a];
      // Open two breaks in the hedge onto the road sidewalk.
      if(k===2&&z>810){
        if(x>=-6555&&x<=-6435)return [x+117,z-15,k,a];
        if(x< -6950)return [x+127,z-25,k,a];
      }
    }
    if(x>=-4852&&x<=-4841&&z>=747&&z<=787)return trackPlant(x,z,k,a)||t;
    if(x===-4981&&z===709&&k===3)return [x,741,k,a];
    if(x< -5237||x> -4893||z<662||z>852)return t;
    if(k===4&&((x===-5237&&z===852)||(z===851&&(x===-5113||x===-5051))||
      x===-4893&&(z===662||z===786)))return car(row[cars.length],true);
    if(k===3&&x===-5048&&z===835)return [-5100,768,k,a];
    // Keep both spurs to the red track walk clear. Preserve tree order
    // and move broad crowns onto the lawn beyond the two openings.
    if(k===0&&x===-5001&&z===701)return [-5030,726,k,a];
    if(k===2&&x===-5012&&z===710)return [-5031,714,k,a];
    if(k===2&&x===-5012&&z>=775)return [x-8,z===797?741:z-91,k,a];
    if(k===0&&trees.has(x)&&z>780)return [...trees.get(x),k,a];
    if(k===2&&x< -5000&&z>=804&&z<=806)return [x===-5199?-5183:x===-5052?-5028:x,746,k,a];
    return t;
  });
  if(cars.length!==5)return D;
  // At the north tip of the table, off the running surface. Retain
  // the full crossing exclusion radius even at this narrow end.
  items.push(car([-5185,810,472,0,ivory],false));
  return {...D,items,qiBays:{...D.qiBays,paint},fuyiSchool:{cars}};
}

const left=-521.42,right=-497.5,top=77.42;
const edge=x=>83.98-(x+492.9)*2.3/210.2;
// Red path in front of the iron fence. Two short returns descend
// from the higher beige walk behind the parking apron.
const ends=[[-521.42,-519.6],[-505.9,-503.8]];
const trackLift=(x,z)=>.104+.156*Math.max(0,Math.min(1,Math.max(z-73.97,x+501.69)/2));
const gateL=-655.5,gateR=-643.5;
const gateHeight=z=>.104+.156*Math.max(0,Math.min(1,(z-80)/3.4));
export function schoolLift(x,z){
  if(x<left&&x>=-700){
    if(x<=-696&&z>=75&&z<=84.13)return gateHeight(z);
    if(x>=gateL&&x<=gateR&&z>=68&&z<=83.7)return gateHeight(z);
    return z>=69&&z<=(x<=-622?75:73.2) ? .104:0;
  }
  if(x>=left&&x<=-499.69&&z>=69&&z<75.97&&
      (z<=71||ends.some(([a,b])=>x>=a&&x<=b)))return trackLift(x,z);
  if(x>=-486.23&&x<=-483.63&&Math.abs(z-76.7)<=1.61)return .26;
  if(x<left||x>right||z<top-1.45||z>edge(x))return 0;
  return z<top?.26:.147;
}
export function schoolCut(r,x,z,g){
  return r.i===6&&x>left+.4&&x<right&&z<85&&
    (g<.8||x>left+2.3);
}

// The grate crosses the road on the east side of the broad table.
// Plate joints and lids follow the exact road triangles, including camber.
const plates=Array.from({length:18},(_,i)=>[194.995,(i-8.5)*.55]);
const castings=[[198.5,.44],[202.65,-1.535],[204.25,-3.15],
  [204.93,.57],[208.16,-1.42],[212.97,1.34]];
export function schoolPaving({buf,ground,lin,mats},r,surface){
  streetCastings(r,surface,buf,plates,mats.laneIron?castings:[]);
  const up=[0,1,0],clay=lin('#b89981'),slab=lin('#bdb8af'),stone=lin('#aaa89e');
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  function quad(key,a,b,c,d,col,n=up){
    const pts=[a,b,c,d];
    buf(key,a[0],a[2]).quad(...pts,n,pts.map(([x,,z])=>[x*.44,z*.44]),col);
  }
  const brick=lin('#ba7969');
  const track=(a,b,l,r,sides,c=brick)=>{
    const at=(x,z)=>p(x,z,x<left ? .104:trackLift(x,z));
    const q=[at(a,r),at(b,r),at(b,l),at(a,l)];
    quad('pave',...q,c);
    const down=([x,,z])=>p(x,z,-.026);
    for(const i of sides){
      const j=(i+1)%4,n=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][i];
      quad('kerb',q[i],down(q[i]),down(q[j]),q[j],stone,n);
    }
  };
  // The ochre strip runs parallel to the red walk up to the bike court.
  const sand=lin('#d3b798');
  for(const [l,r] of [[-700,-696],[-696,gateL],[gateR,-622],[-622,left]]){
    const count=Math.ceil((r-l)/3);
    for(let i=0;i<count;i++){
      const a=l+(r-l)*i/count,b=l+(r-l)*(i+1)/count;
      if(r===left){
        track(a,b,69,71,[2]);
        track(a,b,71,73.2,[0],sand);
      }else{
        track(a,b,69,75,r===-696?(a===-700?[2,3]:[2]):[0,2],sand);
        if(b===-622)quad('kerb',p(b,75,.104),p(b,75,-.026),p(b,73.2,-.026),p(b,73.2,.104),stone,[1,0,0]);
      }
    }
  }
  // Closed gate. The long slope by the road meets its existing pavement
  // at +26 cm. Subdivide the yellow diagonals to follow the change in grade.
  const gate=(x,z,d=0)=>p(x,z,gateHeight(z)+d+(z>83.4?.004:0));
  for(const [l,r,end] of [[gateL,gateR,83.7],[-700,-696,84.13]])for(let x=l;x<r;x+=2){
    for(const [z,t] of [[68,69],[69,72],[72,75],[75,78],[78,80],[80,81.7],[81.7,83.4],[83.4,end]]){
      if(l===-700&&z<75)continue;
      quad('pave',gate(x,t),gate(x+2,t),gate(x+2,z),gate(x,z),sand);
      if(z<69||z>=75)for(const a of [l,r])if(a===x||a===x+2){
        const L=a===x?z:t,H=a===x?t:z;
        quad('kerb',gate(a,L),p(a,L,-.026),p(a,H,-.026),gate(a,H),stone,[a===x?-1:1,0,0]);
      }
    }
  }
  const yellow=lin('#ffcb2e');
  for(const dir of [-1,1])for(let j=-5;j<=5;j++){
    const pt=(k,w)=>gate(-649.5+dir*((k+j*2-6)*.99+w),70+k,.012);
    const end=Math.min(12,12-j*2);
    for(let k=Math.max(0,-j*2);k<end;k++){
      const u=.059*dir;
      quad('plain',pt(k,-u),pt(k+1,-u),pt(k+1,u),pt(k,u),yellow);
    }
  }
  const stops=[left,-519.6,-516,-512,-509,-505.9,-503.8,-501.69,-499.69];
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i];
    // Both openings share the north kerb and meet the same east-west walk.
    track(a,b,69,71,a===left||a===ends[1][0]?[2]:[0,2]);
  }
  for(const [a,b] of ends){
    track(a,b,71,73.97,[1,3]);
    track(a,b,73.97,75.97,[1,3]);
  }
  // Bridge the grass gap between the two existing island pavements.
  const landing=(x,z)=>p(x,z,.263);
  quad('pave',landing(-486.23,78.31),landing(-483.63,78.31),
    landing(-483.63,75.09),landing(-486.23,75.09),slab);
  // Photo 3. The darker red groups flank a pale strip between the
  // zebras. Fit them to the eastern footway, behind the yellow tiles.
  // The north end needs 8 mm extra clearance over the compact mesh.
  const frame=lin('#776159'),reds=['#ba7970','#c5857e','#b68279'].map(c=>lin(c));
  for(const [z,h] of [[73.73,.271],[77.77,.264]]){
    const panel=(x,X,a,b,H,c)=>quad('lane',p(x,b,H),p(X,b,H),p(X,a,H),p(x,a,H),c);
    panel(-483.37,-482.38,z,z+1.47,h,frame);
    for(let j=0;j<3;j++){
      const a=z+j*.48+.024;
      panel(-483.347,-482.403,a,a+.456,h+.004,reds[j]);
      panel(-482.52,-482.478,a+.177,a+.277,h+.008,frame);
    }
  }
  for(let i=0;i<14;i++){
    const x=left+(right-left)*i/14,X=left+(right-left)*(i+1)/14;
    const a=(x,t)=>p(x,top+(edge(x)-top)*t,.147);
    for(let j=0;j<4;j++)
      quad('lane',a(x,(j+1)/4),a(X,(j+1)/4),a(X,j/4),a(x,j/4),slab);
    const line=(z,h)=>[p(x,z,h),p(X,z,h)];
    const strip=(z,h,Z,H,col,n=up)=>{
      const [a,b]=line(z,h),[c,d]=line(Z,H);
      quad('pave',a,b,d,c,col,n);
    };
    strip(top,.14,top,.27,stone,[0,0,1]);
    strip(top,.27,top-.16,.27,stone);
    strip(top-.16,.26,top-1.45,.26,clay);
    strip(top-1.45,.26,top-1.45,-.02,clay,[0,0,-1]);
  }
}

function warning(g,w,h){
  g.fillStyle='#1b55a3';g.fillRect(0,0,w,h);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#f5f4df';
  g.font='bold '+h*.25+'px sans-serif';
  g.fillText('学校路段',w/2,h*.329);
  g.fillText('车辆慢行',w/2,h*.68);
}

export function schoolFurniture(W){
  trackStop(W);
  // The handlebars face the walk. Project the two tyre contacts onto
  // the slope along each bicycle's own axis rather than the world X axis.
  for(const [x,z,angle] of [[-665.8,70,-1.08],[-664.69,69.97,-1.31],[-663.6,70,-1.14],
    [-639.83,73.94,1.36],[-638.74,73.93,1.23],[-637.61,73.94,1.17],[-636.51,73.97,1.31]]){
    const floor=u=>W.ground(x+(u-x)*Math.cos(angle),z-(u-x)*Math.sin(angle))+.104;
    bicycle({...W,ground:floor},x,z,angle);
  }
  // Photo 3 shows a bicycle along the fence beyond the red rail end.
  // Use the raised pavement, leaving the centre of the walk clear.
  const bikeX=-499.46,bikeZ=72.04;
  bicycle({...W,ground:u=>W.ground(bikeX,bikeZ+(u-bikeX))+.26},bikeX,bikeZ,-Math.PI/2);
  schoolDiscs(W,-514.95,76.98,1.12);
  // Square-cornered overhead hanger above the blue warning panel.
  const {sign,ground,cyl,box,solid,V,beam}=W,x=-507.27,z=76.86,y=ground(x,z);
  const angle=.75,tx=Math.cos(angle),tz=-Math.sin(angle),green='#65b6a2';
  cyl('metal',x,y+.21,z,.049,3.02,green,9);
  solid(x,z,.12,.12);
  const end=t=>V(x+tx*t,y+3.23,z+tz*t);
  beam('metal',end(0),end(-1.42),.078,.078,green);
  for(const d of [-1.2,-.39])cyl('metal',x+tx*d,y+2.93,z+tz*d,.018,.29,'#9d9b8f',7);
  const a=x-tx*.8,b=z-tz*.8;
  box('metal',a,y+1.79,b,1.38,1.22,.059,'#969a93',angle);
  sign('',a-tz*.038,y+2.4,b+tx*.038,angle,1.37,1.21,{draw:warning,pixelsPerMetre:120,streetPlate:true});

  // White mast, small enclosure and two camera hoods over the saloon.
  const u=-519.24,v=76.9,h=ground(u,v),white='#d9dcd7';
  cyl('metal',u,h+.192,v,.095,5.86,white,9,.057);
  solid(u,v,.197,.197);
  box('metal',u-.17,h+2.57,v,.33,.51,.26,white);
  box('metal',u-.21,h+2.61,v+.132,.21,.431,.016,'#a6adaa');
  beam('metal',V(u,h+5.97,v),V(u,h+6.15,v+2.39),.081,.09,white);
  box('metal',u,h+6.091,v+2.22,.39,.078,.073,white);
  for(const side of [-1,1]){
    const a=u+side*.156,b=v+2.22;
    cyl('metal',a,h+6.09,b,.032,.22,white,6);
    box('metal',a,h+6.29,b,.308,.122,.125,white);
    box('metal',a+side*.158,h+6.302,b,.014,.084,.089,'#303336');
  }
  // Upright palms on the lawn, distinct from the canopy inside the track.
  return [[-517.3,72.85,1.12],[-513.6,72.74,1.08],[-510.2,72.35,.98]].map(([x,z,s],i)=>({
    x,z,s,k:1,azimuth:.3+2.3*i,stretch:1.08,c:[.97,.99,.88]
  }));
}
