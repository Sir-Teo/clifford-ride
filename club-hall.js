// BC0104012, 21 Nov 2024 context plan. North up, metres in the game
// plane. Aerials locate the two pale long spans and the diamond pavilion.
// Pitch, mechanical details and window sections are estimates.
import {ensureClubGlass} from './club-walk.js';
import {MeshStandardMaterial,ShapeUtils,Vector2} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';

const main=54.38,cream='#eee9dc',cap='#faf5e7',stone='#ab9e8f',bronze='#665c51',
  steel='#314448',ink='#192d33',glass='#326069',deck='#827f77';
export const clubHallTop=58.30;
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const diamond=[[632.5,-876],[642.5,-866.3],[652.2,-875.7],[641.9,-885.3]];
// Leave a full bay under the separate office crossing at x=679.75.
// The projection steps back at the closely planted edge of the footway.
const west=[[654.23,-888.84],[654.23,-882.65],[675.74,-882.76],
  [675.74,-889.15],[667.49,-889.15],[667.49,-888.84]];
const east=[[683.76,-889.15],[683.76,-882.8],[690.19,-882.84],[690.19,-889.15]];
const gallery=[[682.04,-844.55],[682.04,-840.51],[731.1,-840.78],[731.1,-844.82]];
export const clubHallMap=[diamond,west,east,gallery];

// Retain the hedge on the verge and clear just the penetrating trunks
// and large crowns. The eastern row curves around the corner of #923.
export function clubHallBlocked({x,z,k}){
  // Single trunk in front of the clock and its approach.
  if(k===0&&Math.abs(x-627.1)<.1&&Math.abs(z+811.2)<.1)return true;
  if(k>2||x<627||x>735||z< -897||z> -839)return false;
  if(x>=654&&x<=691&&z> -890&&z< -882)return true;
  if(k!==2&&x>=651&&x<=693&&z> -893&&z< -882)return true;
  if(k!==2&&x>=718&&x<735&&z> -889&&z< -881)return true;
  return Math.abs(x-642.17)+Math.abs(z+875.82)<(k===2?11.12:14.1);
}

function face(env,[x,z],[X,Z]){
  const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L,yaw=Math.atan2(-s,c);
  const point=(u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c];
  const block=(u,y,v,w,h,d,col,m='plain')=>env.box(m,...point(u,y,v),w,h,d,col,yaw);
  function panel(u,U,y,Y,v,col,m='plain',id){
    const uv=id===undefined?[[0,0],[(U-u)/3,0],[(U-u)/3,(Y-y)/3],[0,(Y-y)/3]]:
      [[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
    env.buf(m,x,z).quad(point(u,y,v),point(U,y,v),point(U,Y,v),point(u,Y,v),
      [-s,0,c],uv,env.lin(col),id);
  }
  return {L,point,block,panel};
}

function floor(env,p,y,col){
  const q=env.buf('plain',...p[0]),start=q.nv,tint=env.lin(col);
  for(const [x,z] of p)q.v(x,y,z,0,1,0,x*.29,z*.29,...tint);
  for(const [a,b,c] of ShapeUtils.triangulateShape(p.map(v=>new Vector2(...v)),[]))
    q.tri(start+a,start+c,start+b);
}

function perimeter(env,p,build){
  p.forEach((a,i)=>build(face(env,a,p[(i+1)%p.length]),i));
}

function register(env,p){
  if(env.walls)for(let i=0;i<p.length;i++)env.walls.push([...p[i],...p[(i+1)%p.length]]);
}

function windowBay({panel,block},u,w,y,Y,seed,awning=false){
  const a=u-w/2,b=u+w/2;
  panel(a,b,y,Y,.029,ink,'metal');
  panel(a+.072,b-.072,y+.07,Y-.08,.045,seed%3===0?'#315461':glass,'dquPane',seed);
  const n=Math.ceil(w/1.37);
  for(let i=1;i<n;i++){
    const x=a+i*w/n;
    panel(x-.035,x+.035,y+.024,Y-.04,.071,steel,'metal');
  }
  if(Y-y>1.6)panel(a,b,Y-.54,Y-.47,.078,steel,'metal');
  block(u,y-.105,.096,w+.095,.105,.22,stone);
  if(awning){
    block(u,Y+.03,.23,w+.28,.13,.54,cap);
    block(u,Y-.018,.445,w+.18,.046,.069,bronze,'metal');
  }
}

function grille({panel},u,w,y,h){
  const n=Math.ceil(h/.16),dy=h/n;
  panel(u-w/2,u+w/2,y,y+h,.042,ink,'metal');
  for(let i=0;i<n;i++)
    panel(u-w/2+.04,u+w/2-.04,y+dy*(i+.18),y+dy*(i+.8),.079,'#998e80','metal');
}

// Main floor and two rows of upper glazing on the long pool face.
// In the March 2019 aerial the low strip in front has twelve dark bays.
function poolFront(env,p){
  const e=face(env,p[18],p[19]),w=e.L/13;
  e.panel(0,e.L,31,49.81,0,cream);
  for(let j=0;j<13;j++){
    const u=w*(j+.5);
    for(const [f,y] of [33.61,37.96,42.25,46.05].entries()){
      if(f<2&&j!==0)continue;
      if(f===3&&(j===0||j===12))grille(e,u,w*.64,y+.19,1.52);
      else windowBay(e,u,w-.84,y,y+(f===3?2.31:2.84),wallSeed(923,118+f,j),f===2);
    }
    e.block(u-w/2+.14,41.34,.092,.29,7.87,.25,cap);
  }
  for(const y of [37.3,41.2,45.35,49.14]){
    e.block(e.L/2,y,.095,e.L,.33,.25,'#cfc7b8');
    e.block(e.L/2,y+.33,.125,e.L,.135,.32,cap);
  }
  register(env,gallery);
  floor(env,gallery,41.49,'#b6ada1');
  perimeter(env,gallery,(g,i)=>{
    if(i===3)return;
    const {L,block,panel}=g,n=i===1?12:1,pitch=L/n;
    panel(0,L,31,41.49,0,'#ddd8ca');
    panel(0,L,32.8,33.41,.017,'#837d71');
    block(L/2,37.92,.08,L,.39,.24,cap);
    block(L/2,38.31,.12,L,.163,.317,stone);
    block(L/2,40.94,.17,L,.23,.37,cap);
    block(L/2,41.17,.12,L,.32,.27,stone);
    block(L/2,41.49,.025,L,.38,.23,cream);
    block(L/2,41.87,.024,L,.096,.31,cap);
    for(let j=0;j<n;j++){
      const u=pitch*(j+.5);
      for(const f of [0,1]){
        const door=f&&j%4===2;
        const y=f?(door?38.53:38.94):33.55,Y=f?40.74:37.59;
        windowBay(g,u,pitch-.57,y,Y,wallSeed(923,240+f,j+13*i));
        if(door){
          block(u,38.466,.144,pitch-.42,.051,.324,'#b6afa6','metal');
          block(u,38.51,.08,.068,2.2,.045,steel,'metal');
          for(const s of [-1,1]){
            block(u+.114*s,39.25,.136,.035,.57,.044,'#c3ac7d','metal');
            for(const h of [39.28,39.77])block(u+.114*s,h,.089,.038,.037,.081,steel,'metal');
          }
        }
      }
      block(u,37.79,.15,pitch-.29,.081,.28,stone);
      if(j===0)continue;
      const a=j*pitch;
      block(a,33.12,.12,.47,7.91,.29,cap);
      block(a,33.12,.176,.58,.52,.357,stone);
      for(let k=0;k<3;k++)block(a,40.12+k*.169,.155,.68,.089,.373,cap);
    }
    // Inset rails have a shadow gap above the white base.
    for(let j=0;j<=2*n;j++)block(j*L/(2*n),41.95,.02,.051,.66,.058,steel,'metal');
    for(const h of [42.13,42.55])block(L/2,h,.02,L,.058,.055,steel,'metal');
  });
}

// The diagonal wing's central dark roof reads as a recessed glazed
// plane inside a much brighter rim. The connectors are kept low.
function pavilion(env){
  register(env,diamond);
  floor(env,diamond,35.22,'#526463');
  perimeter(env,diamond,(e,i)=>{
    const {L,panel,block}=e;
    panel(0,L,27.8,35.22,0,cream);
    panel(0,L,28.1,31.2,.018,'#a0927e');
    for(let j=0;j<4;j++){
      const u=(j+.5)*L/4;
      windowBay(e,u,L/4-.52,31.28,34.43,wallSeed(923,128+i,j),true);
      block(j*L/4+.12,29,.09,.26,5.94,.24,cap);
    }
    block(L/2,34.95,.089,L+.07,.27,.36,stone);
    block(L/2,35.22,-.09,L,.39,.29,cream);
    block(L/2,35.61,-.089,L+.12,.102,.43,cap);
  });
  // Glazing bars follow the two non-orthogonal edges.
  const mid=(a,b,f)=>a.map((x,j)=>x+(b[j]-x)*f);
  for(const side of [0,1])for(let i=1;i<8;i++){
    const a=mid(diamond[side],diamond[side+1],i/8);
    const b=mid(diamond[(side+3)%4],diamond[side+2],i/8);
    const {L,block}=face(env,a,b);
    block(L/2,35.22,0,L-.42,.08,.081,'#758887','metal');
  }
}

// Yingfu Road, Jan 2021. The panes above the black rail pick up the
// podium opposite. Trace the reflected ray back to its outer face.
function northGlass(){
  const m=new MeshStandardMaterial({vertexColors:true,roughness:.235,metalness:.12});
  m.onBeforeCompile=s=>{
    const vars='varying vec3 hallPos;varying vec3 hallNormal;\n';
    s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      hallPos=position;hallNormal=normal;
    `);
    s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 v=normalize(hallPos-cameraPosition);
      vec3 ray=reflect(v,hallNormal);
      vec2 hit=hallPos.xy+ray.xy*(hallPos.z+919.)/max(.16,-ray.z);
      vec2 grid=(hit-vec2(640.,30.))/vec2(2.67,4.48);
      vec2 edge=abs(fract(grid)-.5);
      float keep=1.-smoothstep(.08,.45,length(fwidth(grid)));
      float bar=smoothstep(.438,.493,max(edge.x,edge.y))*keep;
      float wall=smoothstep(636.,640.,hit.x)*(1.-smoothstep(681.,684.,hit.x));
      vec3 outside=mix(vec3(.024,.053,.044),vec3(.28,.42,.49),smoothstep(44.,77.,hit.y));
      vec3 office=mix(vec3(.017,.038,.035),vec3(.125,.136,.132),bar);
      outside=mix(outside,office,wall*(1.-smoothstep(55.,66.,hit.y)));
      float drape=1.-smoothstep(35.5,35.7,hallPos.y);
      vec3 inside=diffuseColor.rgb*(.68+.29*drape*sin(hallPos.x*47.));
      diffuseColor.rgb=mix(inside,outside,.53);
    `);
  };
  return m;
}

const iron='#162121';
function balcony(env,e){
  const {block,panel,L,point}=e;
  const trim=env.buf('metal',...west[0]),tint=env.lin(iron);
  const n=Math.ceil(L/1.43);
  for(const y of [32.67,33.31,33.51])block(L/2,y,.606,L,.053,.064,iron,'metal');
  const bar=(x,y,X,Y)=>{
    const w=.017,normal=[0,0,-1];
    trim.quad(point(x,y-w,.606),point(X,Y-w,.606),point(X,Y+w,.606),point(x,y+w,.606),
      normal,[[0,0],[1,0],[1,1],[0,1]],tint);
  };
  for(let i=0;i<=n;i++){
    const x=i*L/n;
    block(x,32.49,.606,.047,1.065,.047,iron,'metal');
    if(i===n)break;
    bar(x,32.67,x+L/n,33.31);bar(x,33.31,x+L/n,32.67);
  }
  panel(.02,L-.02,41.33,42.43,.07,'#9ad0cf','clubGlass');
  for(let i=0;i<=n;i++)panel(i*L/n-.013,i*L/n+.013,41.33,42.43,.079,'#6f9691','metal');
  block(L/2,42.43,.07,L,.038,.045,'#8f9f99','metal');
}

// The approval plan fixes the two footprints. The street panoramas
// resolve two levels of windows and the low wall below their railing.
function wing(env,p){
  register(env,p);
  floor(env,p,41.14,deck);
  perimeter(env,p,(e,i)=>{
    if(i===1)return;
    const {L,block,panel}=e;
    const front=i===3||i===5;
    panel(0,L,29,41.14,0,'#f6f2e8');
    if(L<1)return;
    const n=front?Math.round(L/4.24):1;
    for(let j=0;j<n;j++){
      const l=j*L/n+.37,r=(j+1)*L/n-.37;
      for(const [y,Y] of [[32.61,35.5],[36.95,40.37]]){
        panel(l,r,y,Y,.035,iron,'metal');
        panel(l+.069,r-.069,y+.077,Y-.074,.047,'#2e5051','clubNorth');
        for(const t of [.26,.74]){
          const u=l+(r-l)*t;
          panel(u-.033,u+.033,y,Y,.082,iron,'metal');
        }
        panel(l,r,Y-.74,Y-.67,.087,iron,'metal');
        if(y>36)panel(l,r,y+.5,y+.57,.088,iron,'metal');
      }
    }
    for(const [y,h,width,col] of [[32.07,.24,1.29,cream],[32.31,.18,1.44,cap],
      [35.58,.11,.4,cap],[40.99,.23,.59,cream],[41.22,.11,.72,cap]])
      block(L/2,y,width*.5-.04,L,h,width,col);
    if(front)balcony(env,e);
  });
}

export function clubNorth(env){
  if(env.mats){
    env.mats.clubNorth??=northGlass();
    ensureClubGlass(env.mats);
  }
  wing(env,west);
  wing(env,east);
  // Set back from the railing, the bilingual sign sits above a row
  // of windows and between two pairs of small vents.
  const {block,panel}=face(env,[690.19,-883.86],[654.23,-883.86]);
  block(17.98,41.34,-.66,35.96,8.42,1.32,cream);
  block(17.98,49.52,.08,36.12,.29,.46,cap);
  block(10.44,45.41,.16,12.32,.19,.36,cap);
  for(let j=0;j<10;j++){
    const u=1.8+3.595*j;
    panel(u-1.45,u+1.45,42.36,45.31,.043,iron,'metal');
    panel(u-1.39,u+1.39,42.43,45.25,.062,'#416967','clubNorth');
    for(const d of [-.58,.58])panel(u+d-.032,u+d+.032,42.39,45.3,.08,steel,'metal');
    panel(u-1.39,u+1.39,44.68,44.75,.081,steel,'metal');
    if(j<1||j>4){
      grille({panel},u,2.12,46.81,1.57);
      block(u,46.69,.095,2.39,.115,.2,cap);
    }
  }
  env.sign?.(['祈 福 度 假 俱 乐 部','CLIFFORD RESORT CENTER'],679.75,47.58,-883.94,
    Math.PI,11.78,2.41,{fg:'#765632',glow:.87,pixelsPerMetre:68});
}

export function clubNorthPlanting(ground){
  const items=[];
  for(const [x,s] of [[659.94,1.02],[662.64,.98]])
    items.push({x,z:-890.63,k:1,s,stretch:1.21,azimuth:x,c:[.53,.63,.56]});
  const leaf=(x,z,y,s,stretch)=>items.push({x,z,y,s,k:2,stretch,azimuth:x*12.81,c:[.82,1,.72]});
  for(const [l,r,z] of [[654.5,667.26,-888.84],[667.76,675.53,-889.15],[684,690,-889.15]]){
    for(let x=l+.23;x<r;x+=.53){
      leaf(x,z-1.19,ground(x,z-1.19)-.04,.5,1);
      if(x>l+.85&&x<r-.66&&Math.cos(x*1.54)<.42)leaf(x,z-.31,32.48,.77,1.38);
    }
    for(let x=l+.72;x<r;x+=2.76)leaf(x,z-1.01,ground(x,z-1.01),.61,2.53);
  }
  return items;
}

function plant({box,cyl},x,z,y){
  for(const s of [-1,1])box('plain',x+s*1.13,y,z,.3,.22,2.06,stone);
  box('metal',x,y+.22,z,3.64,1.27,1.93,'#acaaa2');
  box('metal',x,y+1.49,z,3.72,.087,2.02,'#dcdcd2');
  for(const s of [-1,1]){
    box('metal',x,y+.39,z+s*.963,3.28,.85,.028,steel);
    for(let j=0;j<6;j++)
      box('metal',x,y+.42+j*.14,z+s*1.008,3.32,.067,.12,'#aaa799');
    const a=x+s*.86;
    cyl('metal',a,y+1.57,z,.726,.13,steel,16);
    cyl('metal',a,y+1.70,z,.63,.036,ink,16);
    cyl('metal',a,y+1.736,z,.153,.092,stone,10);
    for(let j=0;j<4;j++)
      box('metal',a,y+1.749,z,1.29,.03,.07,'#898d87',j*Math.PI/4);
  }
}

// The taller shell ends along the curved edge of the four-storey
// recess in the approval drawing. Follow the original wall at its
// rounded corner and at both street elevations.
function roofOutline(p){
  const c=[[655.48,-845.05],[655.48,-856.65]];
  for(let i=1;i<=9;i++){
    const a=(95+208*i/9)*Math.PI/180;
    c.push([655.92+4.62*Math.cos(a),-861.26+4.62*Math.sin(a)]);
  }
  c.push([659.4,-866.01],[663.15,-871.22],[673.4,-871.22],
    [673.4,-872.93],[681.21,-872.93],[681.21,-844.53]);
  return {upper:[...p.slice(0,6),[635.29,-845.05],...c,p[19],p[20],p[21]],low:c};
}

function clerestory(env,p){
  const {upper,low}=roofOutline(p);
  floor(env,upper,main,deck);
  floor(env,low,49.15,'#9b9b92');
  perimeter(env,upper,(e,i)=>{
    const {L,block,panel}=e;
    const inset=i>=6&&i<upper.length-4;
    // The glazed curved return meets the lower roof at the court end.
    const bottom=inset?48.94:49.81;
    const side=i===upper.length-4,n=Math.max(1,Math.round(L/(side?4.2:5.2)));
    panel(0,L,bottom,main,0,cream);
    block(L/2,main,-.11,L+.048,.59,.24,cream);
    block(L/2,main+.59,-.077,L+.067,.102,.36,'#d8d4cc');
    block(L/2,main-.36,.069,L+.026,.15,.18,'#c6bcab');
    block(L/2,main-.21,.14,L+.04,.21,.34,cap);
    if(L<1.4)return;
    const pitch=L/n;
    for(let j=0;j<n;j++){
      const u=pitch*(j+.5),left=j*pitch;
      if((i===upper.length-3&&j%3===0)||(!inset&&j%7===3&&!side)){
        grille(e,u,pitch*.62,50.88,1.84);
      }else{
        const w=side?pitch-.99:inset?pitch-.29:pitch-.61;
        windowBay(e,u,w,side?50.17:inset?50.02:50.84,side?53.39:53.29,
          wallSeed(923,201+i,j),side);
      }
      if(j)block(left,bottom,.085,.25,main-bottom-.38,.21,cap);
    }
    if(!side)return;
    // A row of slim lamps and dark railing runs just above the parapet.
    for(const y of [55.21,55.89])block(L/2,y,-.094,L,.064,.051,steel,'metal');
    for(let j=0;j<=n*2;j++){
      const u=j*pitch*.5;
      block(u,55.04,-.091,.059,.91,.066,steel,'metal');
      if(j%4===1){
        block(u,55.08,-.07,.079,1.73,.084,steel,'metal');
        block(u,56.69,.145,.19,.11,.51,steel,'metal');
        block(u,56.661,.27,.166,.029,.196,'#fff5d8','white');
      }
    }
  });
  // Close the return of the lower pale roof facing the tennis fence.
  const lower=face(env,low[0],low.at(-1));
  lower.panel(0,lower.L,48.945,49.18,0,stone);
  lower.block(lower.L/2,49.18,-.05,lower.L,.155,.19,cap);
}

// A shallow pitched metal span. Gradually vary panel widths at the
// gutters and let the two falls share a single continuous ridge flashing.
function span({box},x,z,X,Z,base,rise){
  const w=X-x,mid=(z+Z)/2,h=(Z-z)/2;
  const length=Math.hypot(h,rise),angle=Math.atan2(rise,h);
  const courses=Math.ceil(w/1.29),pitch=w/courses;
  const sheet=['#e5e2db','#e7e3dd','#e9e6dd','#e2dfd8','#e8e5de'];
  for(const sign of [-1,1]){
    const v=mid+sign*h/2,y=base+rise*.5;
    for(let i=0;i<courses;i++){
      const u=x+i*pitch;
      box('metal',u+pitch/2,y,v,pitch,.119,length,
        sheet[(i*17+(sign+1))%5],0,sign*angle);
      box('metal',u,y+.106,v,.051,.085,length+.035,'#b7b5a9',0,sign*angle);
    }
    for(const u of [x-.03,X+.03])
      box('plain',u,y-1.28,v,.087,1.4,length,'#c2bdad',0,sign*angle);
    box('metal',(x+X)/2,base-.045,mid+sign*(h+.122),w+.32,.19,.28,stone);
  }
  box('metal',(x+X)/2,base+rise+.11,mid,w+.14,.084,.42,cap);
}

function enclosure(env,x,z,w,d){
  const {box}=env;
  const floor=main+.03,h=clubHallTop-floor;
  box('plain',x,floor-.065,z,w,h-.15,d,'#d2cbc0');
  box('plain',x,clubHallTop-.215,z,w+.27,.215,d+.27,cap);
  box('metal',x,clubHallTop-.306,z,w+.17,.092,d+.17,stone);
  perimeter(env,rect(x-w/2,z-d/2,x+w/2,z+d/2),(e,i)=>{
    if(i===3||i===2)grille(e,e.L*.5,e.L*.59,55.36,1.62);
    else{
      e.panel(.42,e.L-.42,55.91,56.86,.037,steel,'metal');
      const m=Math.ceil(e.L/1.15);
      for(let j=1;j<m;j++)e.block(.42+(e.L-.84)*j/m,55.87,.069,.085,1.02,.1,'#b8ac9c');
      e.block(e.L/2,55.79,.106,e.L-.49,.13,.29,stone);
    }
  });
}

export function clubHall(env,p){
  const {box}=env;
  pavilion(env);
  clubNorth(env);
  poolFront(env,p);
  clerestory(env,p);
  span(env,681.97,-882.06,718.89,-845.74,54.49,.85);
  span(env,656.12,-864.62,680.36,-845.94,49.27,.59);
  span(env,663.82,-870.61,680.36,-865.48,49.27,.23);
  // The stepped access enclosures occupy the sixth-floor returns on
  // the plan. The western pair follows the club's offset at the corner.
  enclosure(env,640.97,-855.22,4.71,6.18);
  enclosure(env,642.25,-860.09,5.96,2.77);
  enclosure(env,725.53,-880.05,8.07,3.58);
  enclosure(env,725.62,-859.72,8.07,8.86);
  plant(env,660.04,-878.34,main);
  plant(env,674.81,-878.34,main);
  plant(env,727.02,-871.21,main);
  // Connecting pipework on the upper roof.
  for(let j=0;j<3;j++){
    box('metal',667.42,main+.16,-878.11+j*.21,11.38,.121,.123,stone);
  }
}
