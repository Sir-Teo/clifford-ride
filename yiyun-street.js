import {scooterRail} from './yiyun-rail.js';
import {breezePanel} from './breeze-fence.js';
import {upperDrive} from './yiyun-upper.js';
// The upper gate, the fire gate and the planted arc leading down to
// 半山会所. For the survey views see docs/yiyun-street.md.
import {paveRows} from './parking-surface.js';
import {slots,pitch,aprons,driveCentre,shoulders,yiyunPoint as pos} from './yiyun-parking.js';

const iron='#262827',ivory='#eee7d9',sand='#b7997c',gold='#dfaa27';
const angle=(d,t)=>{
  const [x,z]=pos(d,t),[X,Z]=pos(d+.1,t);
  return Math.atan2(z-Z,X-x);
};
function paving(W){
  const {strip,point,covers}=paveRows(W,pos,slots,pitch);
  // Keep the long approach in three strips, tapering at the garden and
  // again behind the guard. Clear the lane surfacing under the paint.
  for(const [a,b,t,start] of aprons){
    if(t===-50){
      const B=W.buf('lane',...pos(613,-37));
      const p=(i,j)=>point(driveCentre(-26-j/2)+a-613+(b-a)*i/12,-26-j/2,.171);
      for(let i=0;i<12;i++)for(let j=0;j<48;j++){
        const q=[p(i,j+1),p(i,j),p(i+1,j),p(i+1,j+1)];
        B.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.643,z*.643]),[.304,.249,.208]);
      }
      continue;
    }
    strip(a,b,Math.min(start,t),Math.max(start,t),.171,'lane',
      t===-9.64?[.353,.326,.314]:[.304,.249,.208]);
  }
  covers([[602.68,.94],[611.22,-2.2],[612.27,-7.54],[613.64,-7.51],[624.36,2.97],
    [635.77,-1.948],[646.12,2.93],[678.91,1.28],[683.39,-2.44],[695.52,1.16]],
    [602.27,617.22,639.17,677.44]);
  const B=W.buf('plain',...pos(665.73,-5)),colour=W.lin('#e8ae23');
  function line(a,b,c,e){
    const n=Math.ceil(Math.hypot(a-c,b-e)*2),r=.062/Math.hypot(a-c,b-e);
    const p=(i,s)=>point(a+(c-a)*i/n+(b-e)*r*s,b+(e-b)*i/n+(c-a)*r*s,.191);
    for(let i=0;i<n;i++)B.quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),[0,1,0],
      [[0,0],[0,1],[1,1],[1,0]],colour);
  }
  for(const t of [-4.02,-6.68])line(661.76,t,669.74,t);
  for(const d of [661.76,669.74])line(d,-4.02,d,-6.68);
  for(let j=0;j<3;j++){
    const d=661.76+2.66*j;
    line(d,-4.02,d+2.66,-6.68);
    line(d,-6.68,d+2.66,-4.02);
  }
}

// Build in a local frame on the sloping bank. x follows the drive
// opening and the positive z axis faces the road.
function mount(W,d,t,lift=0,slope=0){
  const a=angle(d,t),[x,z]=pos(d,t),y=W.ground(x,z)+.171+lift,c=Math.cos(a),s=Math.sin(a);
  const world=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const point=(u,h,v)=>{
    const [X,Z]=world(u,v);
    return [X,y+h+u*slope,Z];
  };
  const box=(u,h,v,w,H,D,C,m='plain')=>{
    const grade=w>H?slope:0;
    W.box(m,...point(u,h,v),w*Math.hypot(1,grade),H,D,C,a,0,Math.atan(grade));
  };
  const solid=(w,D)=>W.solid(x,z,w,D,a);
  return {a,point,box,solid};
}

function leaf(W,d,t,w,lift=0,slope=0){
  const {a,point,box,solid}=mount(W,d,t,lift,slope);
  if(lift)box(0,-1.31,0,w,1.464,.22,sand);
  // On the road side the curled wing points left. Reuse the garden
  // grille with its normal reversed so this side faces the drive.
  breezePanel(W,{a:a+Math.PI,at:(u,v,h)=>point(-u,h,-v),floor:()=>0,
    block:(u,v,h,width,H,D)=>box(-u,h,-v,width,H,D,iron,'metal'),
    solid:()=>solid(w,.134)},w);
  // The moving leaves also carry a low ladder rail and upright stiles.
  box(0,.154,0,w,.071,.073,iron,'metal');
  for(const s of [-1,1])box(s*(w-.049)/2,.14,0,.049,2.115,.081,iron,'metal');
  const m=W.buf('metal',...pos(d,t)),c=W.lin(iron),uv=[[0,0],[1,0],[1,1],[0,1]];
  const n=[Math.sin(a),0,Math.cos(a)];
  for(let i=-6;i<=6;i++){
    const u=w*i/14;
    const q=[point(u-.016,.22,0),point(u+.016,.22,0),point(u+.016,.392,0),point(u-.016,.392,0)];
    m.quad(...q,n,uv,c);
  }
}
function pier(W,d,t,rise=0){
  const {box,solid}=mount(W,d,t);
  box(0,-.45,0,.55,2.92+rise,.58,sand);
  for(const h of [.21,1.92+rise,2.27+rise])box(0,h,0,.607,.075,.626,ivory);
  box(0,2.46+rise,0,.741,.17,.734,ivory);
  solid(.55,.58);
}

function fire(W){
  for(const d of [661.975,669.525])pier(W,d,-14.14);
  // The two ends formerly met at different heights. A common grade
  // brings both rails together while keeping the uprights vertical.
  const [x,z]=pos(664.006,-14.16),[X,Z]=pos(667.494,-14.16);
  const width=Math.hypot(X-x,Z-z),fall=(W.ground(X,Z)-W.ground(x,z))/width;
  for(const d of [664.006,667.494])leaf(W,d,-14.16,width,0,fall);
  const {a,point,box,solid}=mount(W,665.75,-4.568);
  W.cyl('metal',...point(0,0,0),.29,.064,ivory,12);
  W.cyl('metal',...point(0,.064,0),.164,.035,ivory,10);
  W.cyl('metal',...point(0,.05,0),.032,.932,ivory);
  box(0,.457,0,.941,.728,.066,ivory,'metal');
  W.sign(['消防通道','禁止停车'],...point(0,.818,.041),a,.912,.699,
    {streetPlate:true,bg:'#20578a',fg:'#f6f6ef',glow:.09,fill:.78});
  solid(.94,.444);
  for(const d of [662.27,669.23]){
    const {box,solid}=mount(W,d,-4.568);
    box(0,0,0,.59,.104,.59,iron,'metal');
    for(let j=0;j<4;j++)box(0,.1+j*.139,0,.427,.141,.427,j%2?gold:iron,'metal');
    solid(.58,.58);
  }
  // A striped rail dips in front of the portable board. Its ends sit
  // in the two blocks, leaving both sides of the apron accessible.
  const bar=t=>{
    const [x,z]=pos(662.27+6.96*t,-4.48);
    return W.V(x,W.ground(x,z)+.721-.79*t*(1-t),z);
  };
  for(let j=0;j<7;j++)W.beam('metal',bar(j/7),bar((j+1)/7),.042,.042,j%2?gold:iron);
  const rail=mount(W,665.75,-4.48);
  rail.solid(6.96,.05);
  // Red no-entry disc under a short arm above the low clipped bed.
  const post=mount(W,671,-12.77);
  post.box(0,-.18,0,.074,2.874,.074,ivory,'metal');
  post.box(-.312,2.611,0,.748,.069,.074,ivory,'metal');
  post.solid(.11,.11);
  W.sign('',...post.point(-.431,2.237,.062),post.a,.731,.731,{streetPlate:true,glow:.09,
    draw:(g,w,h)=>{
      g.clearRect(0,0,w,h);
      for(const [r,c] of [[.493,'#fff9e6'],[.44,'#aa291f']]){
        g.fillStyle=c;g.beginPath();g.arc(w/2,h/2,w*r,0,2*Math.PI);g.fill();
      }
      g.fillStyle='#fff9e6';g.fillRect(.174*w,.439*h,w*.652,h*.122);
    }});
}

function lodge(W){
  // The sliding leaves are parked beside the piers. The boom stands up
  // on the south side of the passage in the May 2017 view.
  // Keep the drive-side ends fixed. Seat the outer ends on a level
  // sill above the two different slopes without changing the drive.
  leaf(W,608.14,-25.63,2.63,.33);
  leaf(W,617.94,-25.63,2.63,.71);
  pier(W,609.49,-25.76,.58);
  pier(W,616.654,-25.76,.88);
  const {box,solid,a,point}=mount(W,607.636,-27.31);
  box(0,-1.19,0,3.186,1.886,3.094,sand);
  box(0,.69,0,3.04,1.744,2.943,'#304846');
  for(const s of [-1,1]){
    for(const k of [-1,1])box(s*1.43,.31,k*1.39,.31,2.37,.326,'#d4b89b');
    for(let j=-1;j<=1;j++){
      box(s*1.536,.69,j*.63,.071,1.805,.048,ivory,'metal');
      box(j*.642,.69,s*1.49,.048,1.805,.046,ivory,'metal');
    }
  }
  for(const [h,H,w,c] of [[.513,.129,3.343,ivory],[2.4,.237,3.243,sand],[2.635,.078,3.43,ivory],
    [2.709,.154,3.597,sand],[2.856,.085,3.695,ivory],[2.936,.273,3.421,sand],[3.21,.195,4.04,ivory]]){
    box(0,h,0,w,H,w-.075,c);
  }
  // Projecting white rafters, an open glass door facing the hill,
  // the number and the small intercom underneath.
  for(let j=-3;j<=3;j++)for(const s of [-1,1]){
    box(j*.467,3.009,s*1.775,.131,.206,.338,ivory);
    box(s*1.817,3.009,j*.431,.31,.206,.134,ivory);
  }
  box(.082,-.064,-1.511,1.076,2.416,.051,'#233431');
  for(const u of [-.488,.642])box(u,-.041,-1.57,.068,2.459,.147,ivory);
  box(-.493,.167,-2.07,.082,2.032,1.035,'#476362','metal');
  for(const h of [.163,1.039,2.192])box(-.49,h,-2.07,.11,.075,1.051,iron,'metal');
  box(1.087,1.83,-1.586,.463,.268,.061,'#eadac1');
  W.sign('129',...point(1.087,1.965,-1.621),a+Math.PI,.448,.249,
    {streetPlate:true,bg:'#eadac1',fg:'#8d2822',fill:.96,glow:.062});
  box(1.087,1.42,-1.586,.384,.257,.064,'#9e3925');
  box(1.087,.94,-1.584,.268,.401,.07,'#c8bfa7');
  for(let i=-1;i<=1;i++)box(1.087+i*.049,1.042,-1.627,.018,.207,.021,iron);
  solid(3.206,3.125);
  const boom=mount(W,610.415,-24.64);
  boom.box(0,-.12,0,.386,1.239,.388,'#d68d30','metal');
  // Pink cap and three ventilation slots on the uphill service panel.
  boom.box(0,.962,0,.413,.16,.414,'#cc896f','metal');
  boom.box(0,.094,-.199,.276,.793,.017,'#ab6b30','metal');
  for(let j=0;j<3;j++)boom.box(0,.601+j*.043,-.214,.147,.018,.016,iron,'metal');
  // The road view shows the pivot below the pink lid. The reverse
  // view shows the white arm beyond the lid with inset diagonal strips.
  boom.box(0,.764,.237,.093,3.851,.059,ivory,'metal');
  boom.box(0,.754,.247,.108,.227,.111,'#554333','metal');
  boom.box(.118,.635,.218,.072,.057,.058,iron,'metal');
  const tape=W.buf('metal',...pos(610.415,-24.64)),red=W.lin('#af3424');
  for(const side of [-1,1]){
    const n=[side*Math.sin(boom.a),0,side*Math.cos(boom.a)];
    for(let j=0;j<5;j++){
      const y=1.288+j*.706;
      const at=(s,h)=>boom.point(s*.032,y+h-s*.018,.237+side*.032);
      tape.quad(at(-side,0),at(side,0),at(side,.196),at(-side,.196),n,
        [[0,0],[1,0],[1,1],[0,1]],red);
    }
  }
  boom.solid(.41,.42);
}

function planting(W){
  const plants=[];
  function green(d,t,k,s){
    const [x,z]=pos(d,t);
    plants.push(k===2?{x,z,k,s,c:[.543,.724,.209]}:{x,z,k,s,azimuth:d,crown:1,stretch:1.02});
  }
  for(const [a,b,s] of shoulders)for(let d=a+.36;d<b;d+=.904){
    if(s>0&&d>600&&d<610)continue;
    green(d,s*10.412,2,.872+.12*Math.cos(d*2.32));
  }
  for(const [a,b,t] of [[647.24,659.76,-5.32],[671.84,696.45,-11.082],[676.39,681.34,-9.34]]){
    for(let d=a;d<=b;d+=.663){
      if(d>651&&d<660)continue;
      green(d,t,2,.961+.079*Math.sin(7*d));
    }
  }
  for(const d of [650.3,655.76,660.11,673.37,679.23,685.08,691.38,697.09,702.95])green(d,-12.276,1,.926+.087*Math.sin(d));
  for(const [d,t] of [[578,-11.4],[592,-11.7],[602,-11.6],[622,-11.7],[632,-11.7],[641,-11.6],
    [615,11.5],[625,11.4],[637,11.3],[650,11.45],[663,11.6],[681,11.3],[692,11.3]]){
    green(d,t,0,.85+.092*Math.sin(d));
  }
  for(const d of [606.44,619.8])for(let t=-13.6;t> -24;t-=.83)green(d,t,2,1.068);
  // Scooters on the tower side of the upper drive, behind the fence.
  for(let i=0;i<11;i++){
    const t=-27.52-i*1.087,d=driveCentre(t)+2.926,[x,z]=pos(d,t);
    plants.push({x,z,k:5,s:angle(d,t)+1.52+.14*Math.sin(7*i),
      c:i===6?[.31,.026,.017]:i%4?[.03,.032,.037]:[.041,.085,.144]});
  }
  return plants;
}

export function yiyunStreet(W){
  paving(W);
  upperDrive(W);
  lodge(W);
  scooterRail(W,mount);
  fire(W);
  return planting(W);
}
