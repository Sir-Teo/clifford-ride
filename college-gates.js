// Internal gates along 学院路. No changes to the north checkpoint.
// See docs/college-gates.md for sightlines and clearance allowances.
import {CylinderGeometry} from './lib/three.module.min.js';
import {straightAhead,speed20} from './aqu-corner.js';
import {clippedHedge} from './street-hedge.js';
import {looseStrip,tones} from './loose-planting.js';
import {gardenBorder,vergeSprays} from './xueyuan-planting.js';
import {gardenGates} from './college-road.js';
import {edges} from './xueyuan-edges.js';
import {avenueTree,diagonalCone,gateFive,wicketPaving} from './gate-five.js';

const ivory='#f4f1e5',yellow='#efb50d',red='#b73231',green='#2d5747',steel='#a6aeb0',ink='#263235';
const up=[0,1,0],pi=Math.PI;
const row=[.64,.93,.58];
// Surveyed shrubs on the villa side, followed by their fitted position
// on the wire. Keep the opening towards 十三街 between the two groups.
const westShrubs=[
  [-321.4,-319.29],[-317.1,-317.35],[-315.1,-315.48],[-312.7,-313.78],
  [-310.9,-311.03],[-309.6,-309.14],[-301.1,-303.74],[-300.1,-300.39],
  [-298,-298.36],[-296.1,-295.07],[-293.8,-293.57],[-291.6,-291.39]
];

// Clear the surveyed driveway and booth. Set nearby plants back from
// the entrances, the lowered arm and the two walking routes.
export function gatePlant(t){
  // Six evenly spaced lamps stood between the parked cars and the
  // wire hedge. Align the posts with the planted strip beside the walk.
  if(t.k===3&&t.x>=232.8&&t.x<=233.6&&t.z>=-222.3&&t.z<=97.6){
    t.x-=1.14;
    return false;
  }
  if(t.k!==0&&t.k!==2)return false;
  if(avenueTree(t))return false;
  if(t.k===2&&t.x>=230.6&&t.x<=231&&t.z>=-321.4&&t.z<-289.2){
    // Bring the existing broadleaf crowns out to the wire. Use the
    // shaded shrub tint without changing the estate's random sequence.
    const spot=westShrubs.find(([z])=>z===t.z);
    if(!spot)return false;
    t.x=231.79;t.z=spot[1];t.bendShrub=true;
    t.s=.928+.037*Math.sin(t.z*8);
    t.lift=.927+.061*Math.sin(t.z);
    t.stretch=1.31+.076*Math.cos(t.z);
    return false;
  }
  if(t.x===247.8&&t.z===-315.6){t.z=-319.81;return false}
  if(t.x===247.7&&t.z===-301.6){t.z=-299.4;t.x=249.46;return false}
  if(t.x===232&&t.z===-401.2){t.z=-403.66;return false}
  if(t.k===2&&t.x===232.7&&t.z===-391.5){t.x=231.56;t.z=-390.76;return false}
  return t.x>=245&&t.x<=267&&t.z> -316.2&&t.z< -300.85||
    t.x>=227&&t.x<233.8&&t.z>-402&&t.z< -398.1;
}

export function discs(W,x,z,side=1){
  const y=W.ground(x,z);
  W.cyl('metal',x,y-.07,z,.043,2.84,green,9);
  W.solid(x,z,.097,.097);
  for(const [h,d,draw] of [[2.41,.74,straightAhead],[1.69,.65,speed20]]){
    W.put('metal',new CylinderGeometry(d/2,d/2,.05,24),W.at(x+side*.04,y+h,z,side*pi/2,pi/2),steel);
    W.sign('',x+side*.069,y+h,z,side*pi/2,d,d,{draw,streetPlate:true,pixelsPerMetre:181,glow:.09});
  }
}

// Shaded desk behind booth 28. Fine fabric folded over the ribs ends
// in a scalloped edge with contrasting piping on each panel.
function umbrella(W,a,b){
  const {box,ground,cyl,solid,V,beam}=W,h=ground(a,b),rose='#8a3f45';
  cyl('metal',a,h-.07,b,.034,2.497,steel,8);
  cyl('white',a,h+2.024,b,1.55,.355,'#9a4a50',10,.156);
  cyl('white',a,h+2.38,b,.664,.109,'#a4565b',10,.101);
  const B=W.buf('white',a,b),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<10;i++){
    const t=i*pi/5,d=t+pi/5,s=Math.sin(t),c=Math.cos(t);
    const u=Math.sin(d)-s,v=Math.cos(d)-c;
    const normal=[Math.sin(t+pi/10),0,Math.cos(t+pi/10)];
    const p=(f,y)=>[a+1.55*(s+f*u),h+2.032+y,b+1.55*(c+f*v)];
    beam('metal',V(a,h+2.365,b),V(...p(0,-.016)),.022,.019,'#845d64');
    const dip=f=>-.04-.147*Math.sin(f*pi);
    for(let j=0;j<4;j++){
      const F=j/4,G=(j+1)/4;
      B.quad(p(F,0),p(G,0),p(G,dip(G)),p(F,dip(F)),normal,uv,W.lin(rose));
      B.quad(p(F,dip(F)),p(G,dip(G)),p(G,dip(G)-.022),p(F,dip(F)-.022),normal,uv,W.lin('#b9777b'));
    }
  }
  solid(a,b,.08,.08);
  const z=b+.648,y=h+.76;
  for(const u of [-.534,.534])for(const v of [-.223,.223]){
    const g=ground(a+u,z+v);
    box('metal',a+u,g-.032,z+v,.038,y-g+.032,.038,steel);
  }
  box('white',a,y,z,1.196,.086,.585,'#c6cdce');
  box('white',a+.27,y+.086,z,.245,.028,.319,ivory,.21);
  box('white',a+.27,y+.114,z,.225,.008,.297,'#698997',.21);
  solid(a,z,1.196,.585);
  box('metal',a-.34,h+.433,b-.029,.384,.06,.385,ink);
  box('metal',a-.34,h+.47,b-.195,.384,.454,.056,ink);
  cyl('metal',a-.34,ground(a-.34,b)-.04,b,.058,.486,ink,8);
  solid(a-.34,b-.029,.384,.385);
}

// A few scarlet flowers peep out beside the striped post. Small folded
// fans give the blossoms a silhouette without another alpha texture.
function boothHedge(W){
  clippedHedge(W,()=>230.68,-404.5,-400.71,2.06,.679,row);
  vergeSprays(W,230.68,-404.43,-400.78,2.06,.679,1);
  W.solid(230.68,-402.605,2.06,3.79);
  const B=W.buf('white',231.62,-402.5),c=W.lin('#e94238'),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let j=0;j<13;j++){
    const z=-404.12+.244*j+.091*Math.sin(2.1*j),x=231.44+.186*Math.cos(j*1.64);
    const y=W.ground(x,z)+.857+.079*Math.cos(j*2.4);
    W.cyl('white',x,y-.34,z,.008,.359,'#57703b',4);
    for(let i=0;i<5;i++){
      const a=i*2*pi/5+j,cos=Math.cos(a),sin=Math.sin(a);
      const p=(r,d,h)=>{
        const u=r*cos-d*sin;
        return [x+.72*u+.693*h,y-.693*u+.72*h,z+r*sin+d*cos];
      };
      B.quad(p(0,-.006,0),p(0,.006,0),p(.052,.028,.022),p(.047,-.027,.016),
        [.693,.72,0],uv,c,undefined,[.35,.53,.95,.86]);
    }
  }
}

function sixteen(W){
  const {ground,box,cyl,solid,sign}=W;
  const x=231.56,z=-399.64,y=ground(x,z);
  // The booth is cream, unlike the white arms beside it.
  const cream='#efe4c2';
  const panel=(u,h,v,w,H,d,c)=>box('white',x+u,y+h,z+v,w,H,d,c);
  panel(0,-.25,0,1.628,1.25,1.667,cream);
  panel(0,1.946,0,1.628,.404,1.667,cream);
  // Through view to the lawn. Leave one half of each sliding sash open.
  const glass=W.buf('foyer',x,z),uv=[[0,0],[.55,0],[.55,1],[0,1]];
  const pane=(point,n)=>glass.quad(point(-.55,1),point(0,1),point(0,1.95),point(-.55,1.95),
    n,uv,[.23,.368,.396]);
  panel(0,.06,0,1.725,.104,1.765,'#c2c0b6');
  panel(0,2.347,0,1.777,.089,1.83,'#d7d4c8');
  W.put('plain',new CylinderGeometry(1.019,1.277,.133,4),W.at(x,y+2.496,z,pi/4),cream);
  cyl('metal',x,y+2.564,z,.081,.097,red,8);
  for(const k of [-1,1]){
    pane((u,h)=>[x+.799*k,y+h,z-u],[k,0,0]);
    pane((u,h)=>[x+u,y+h,z+.817*k],[0,0,k]);
    for(const s of [-1,1]){
      panel(.682*k,.998,.692*s,.264,.952,.283,cream);
      panel(.814*k,.979,.563*s,.074,1.002,.056,steel);
      panel(.563*s,.979,.833*k,.056,1.002,.074,steel);
    }
    panel(.818*k,.974,0,.059,1.022,.057,cream);
    panel(0,.974,.837*k,.057,1.022,.059,cream);
    for(const h of [.961,1.945]){
      panel(.84*k,h,0,.058,.051,1.27,'#d5d3cd');
      panel(0,h,.857*k,1.27,.051,.058,'#d5d3cd');
    }
    panel(0,.14,.843*k,1.04,.806,.043,'#e9dfc2');
  }
  panel(0,.949,0,1.365,.043,1.355,'#7c715d');
  panel(.106,.99,-.216,.417,.151,.072,ink);
  panel(-.27,.99,.32,.135,.205,.113,'#868c8a');
  panel(0,2.064,.838,.435,.154,.018,red);
  panel(.269,1.229,.837,.278,.394,.02,'#5b8094');
  panel(.269,1.251,.849,.239,.332,.011,'#e2edf0');
  for(let i=0;i<6;i++)panel(.269,1.307+.039*i,.856,.171,.009,.004,'#91abb6');
  // Recessed pair of door panels and the frame below the emergency plate.
  for(const a of [-1,1])panel(.838,1.01,a*.586,.058,.963,.052,'#cccac0');
  for(const h of [.245,.631]){
    panel(.82,h,0,.029,.327,1.14,'#c3c0b6');
    panel(.84,h+.032,0,.021,.274,1.09,'#e6dcbd');
  }
  W.ball('metal',x+.875,y+1.133,z-.716,.055,steel);
  solid(x,z,1.73,1.77);
  sign('28',x+.846,y+2.173,z+.408,pi/2,.314,.20,{fg:red,fill:.94,glow:.06,pixelsPerMetre:223});
  sign(['紧急援助','Emergency Aid'],x+.846,y+2.148,z-.19,pi/2,.72,.255,
    {bg:'#e8c482',fg:'#912b22',fill:.77,pixelsPerMetre:266,glow:.06});
  // A creeper hangs over the eaves on the villa side.
  for(const [at,l,out] of [[t=>[x-.86,y+2.42,z-.8+t],1.6,[-1,0]],[t=>[x-.8+t,y+2.42,z-.88],1,[0,-1]]])
    looseStrip(W,at,l,out,{h:.95,w:.16,tone:tones.weed,hang:true,seed:28});
  // Umbrella and striped post nestled in the planting behind the booth.
  umbrella(W,229.72,-400.41);
  boothHedge(W);
  const Y=ground(231.77,-401.74);
  for(let i=0;i<4;i++)cyl('metal',231.77,Y+i*.321,-401.74,.084,.321,i%2?red:ivory,8);
  const pole=ground(231.36,-402.37);
  cyl('metal',231.36,pole-.09,-402.37,.071,4.863,ivory,8,.052);
  box('white',231.36,pole+3.426,-402.212,.261,.397,.206,ivory);
  for(let i=0;i<4;i++)
    box('metal',231.494,pole+3.491+.035*i,-402.212,.013,.014,.139,'#828073');
  // Inbound arm up, outward arm lowered towards the southern traffic cone.
  const u=232.26,Z=-398.02,H=ground(u,Z)+.13;
  box('metal',u,H-.105,Z,.37,1.214,.402,yellow);
  box('metal',u,H+1.104,Z,.31,.07,.337,yellow);
  box('metal',u,H-.112,Z,.431,.078,.46,'#77673c');
  // The south face has a small label. The taller checker faces north.
  // Compare the reverse approaches in docs/booth-28.md.
  box('metal',u,H+.833,Z+.204,.249,.092,.013,ivory);
  for(let i=-1;i<=1;i++)box('metal',u+i*.069,H+.846,Z+.212,.043,.067,.007,red);
  box('metal',u,H+.609,Z-.204,.178,.422,.013,ivory);
  for(const side of [-1,1])
    box('metal',u+side*.044,H+.715+side*.105,Z-.212,.088,.21,.007,red);
  W.put('metal',new CylinderGeometry(.117,.117,.113,12),W.at(u+.206,H+.901,Z,pi/2,pi/2),ink);
  // Include the clamp, keeping the previous east limit of the footway.
  solid(u+.08,Z,.53,.402);
  // Single raised arm with the yellow clamp facing 学院路.
  // Rotate about the hub so the bands stay on both faces of the rail.
  const arm=(x,h,w,l,d,c)=>box('metal',u+x,H+.901+h*Math.cos(.1)-l/2,
    Z+h*Math.sin(.1),w,l,d,c,0,.1);
  arm(.259,1.91,.083,4,.102,ivory);
  arm(.313,.055,.035,.32,.142,yellow);
  for(const h of [-.066,.176])for(const side of [-1,1])
    box('metal',u+.335,H+.89+h,Z+.1*h+side*.043,.016,.022,.022,'#72532b');
  // Flat reflective tape shares the existing white trim with the parasol.
  const tape=W.buf('white',u,Z),scarlet=W.lin(red);
  function bands(x,y,z,w,h,d,angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const side of [-1,1]){
      const p=(a,b)=>[x+side*w,y+a*c-b*s,z+a*s+b*c];
      const r=side*d;
      tape.quad(p(-h,r),p(-h,-r),p(h,-r),p(h,r),[side,0,0],uv,scarlet);
    }
  }
  for(let i=0;i<10;i++){
    const h=.34+i*.378;
    bands(u+.259,H+.901+h*Math.cos(.1),Z+h*Math.sin(.1),.046,.081,.042,.1);
  }
  // The long arm of the way out rests on two legs. A thicker post stands
  // in the bushes at its north end.
  {
    const x=233.3,a=-394.1,b=-388.4,m=(a+b)/2,l=b-a,g=ground(x,m);
    box('metal',x,g+.95,m,.07,.11,l,ivory);
    for(let i=0;i<9;i++)bands(x,g+1.005,b-.35-i*.62,.037,.04,.16,0);
    for(const z of [-393.85,-389.9]){
      const h=ground(x,z)+.13;
      cyl('metal',x,h,z,.03,g+.95-h,red,7);cyl('metal',x,h+.3,z,.032,.2,ivory,7);box('metal',x,h,z,.14,.04,.14,ink);
    }
    solid(x,(b-393.9)/2,.12,b+393.9);
    const X=232.3,z=-388.2,y=ground(X,z);
    cyl('metal',X,y,z,.085,1.1,red,8);for(const u of [.1,.62])cyl('metal',X,y+u,z,.088,.24,ivory,8);
    solid(X,z,.18,.18);
  }
  diagonalCone(W,233.75,-393.7,'#172844',.124);
  discs(W,224.05,-399.6);
}

// The former through line is a continuous hedge and green wire fence.
export function wireHedge(W,x,Z,end,border=gardenBorder){
  const {ground,cyl,beam,V,solid,buf}=W;
  const count=Math.round((end-Z)/2),span=(end-Z)/count;
  const c=W.lin('#53785c'),B=buf(W.mats?.clubMesh?'clubMesh':'rail',x,Z);
  border(W,x,Z,end);
  for(let i=0;i<=count;i++){
    const z=Z+span*i,y=ground(x,z),h=ground(x,z+span);
    cyl('metal',x,y-.11,z,.043,2.14,green,7);
    if(i===count)break;
    beam('metal',V(x,y+1.95,z),V(x,h+1.95,z+span),.04,.053,green);
    B.quad([x,y+.4,z],[x,h+.4,z+span],[x,h+1.95,z+span],[x,y+1.95,z],[1,0,0],
      [[0,0],[7,0],[7,5.4],[0,5.4]],c);
  }
  solid(Math.round((x+.27)*100)/100,(Z+end)/2,1.397,end-Z);
}
function gardenFence(W){
  // Continue the diamond fence south from 十六街. The taller planting
  // behind the mesh is intermittent, leaving views through to the villas.
  // The full street now has its clipped bushes and galvanised wire in
  // xueyuan-verge.js. Keep this run for the older survey without them.
  if(edges(W.roads)){discs(W,223.75,-308.9);slowBoard(W,230.9);return}
  wireHedge(W,231.52,-390.6,-321.29,(W,x,a,b)=>{
    clippedHedge(W,()=>x+.454,a,b,.872,.517,[.34,.734,.389]);
    // The low sprays show most clearly in the openings between crowns.
    for(const [u,v] of [[-384.8,-383],[-380.8,-378.7],[-373.6,-371],[-351.5,-350.7],[-341,-338],[-323.3,-321.6]])
      vergeSprays(W,x+.398,u,v,.872,.51,1);
  });
  for(const [a,b,h] of [[-388.1,-385,1.36],[-383.1,-380.8,1.15],[-378.7,-373.6,1.54],
    [-371,-366.1,1.69],[-365.4,-351.5,1.86],[-350.7,-341,1.7],[-338,-329.2,1.52],[-328.1,-323.3,1.67]]){
    clippedHedge(W,()=>231.13,a,b,.644,h,[.36,.648,.362]);
  }
  wireHedge(W,231.52,-321.2,-289.2);
  discs(W,217.88,-308.51);
  for(const [,z] of westShrubs)clippedCrown(W,z);
  slowBoard(W);
}

// Taller, separately clipped crowns rise above the continuous low bed.
// The surveyed leaf instances soften the shoulders of the clipped forms.
function clippedCrown({V,beam,ground,buf},z){
  const x=231.79,y=ground(x,z),b=buf('hedge',x,z);
  const stem=V(x,y+.683,z);
  for(const side of [-1,1])beam('white',stem,V(x+.047,y+1.19,z+.31*side),.039,.053,'#6a5943');
  beam('white',V(x-.04,y+.247,z+.046),stem,.071,.065,'#554c3a');
  const H=1.671+.09*Math.sin(z),r=.473+.079*Math.cos(2*z);
  const point=(i,j)=>{
    const a=(i+.5)*Math.PI/4,u=Math.sin(a),v=Math.cos(a);
    const w=[.56,1,.91,.54][j]+.053*Math.sin(5*a+z);
    return [x+.292*u*w,y+[.944,1.145,H-.187,H][j]+.038*Math.sin(z+3*a),z+r*v*w];
  };
  const c=[.536,.769,.313],shade=[.27,.77,.96,1],uv=[[0,0],[.64,0],[.64,.58],[0,.58]];
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){
    const a=(i+1)*Math.PI/4,v=[-.49,.09,.64][j],d=Math.sqrt(1-v*v);
    b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
      [d*Math.sin(a),v,d*Math.cos(a)],uv,c,undefined,[shade[j],shade[j],shade[j+1],shade[j+1]]);
  }
  for(let i=1;i<=5;i+=2)for(const j of [0,3])
    b.quad(point(0,j),point(i,j),point(i+1,j),point(i+2,j),j?up:[0,-1,0],uv,c);
}

// The green cantilever is visible from each direction. Both sides
// carry the warning in the May 2017 views beside 十三街.
function slowBoard({ground,sign,box,cyl,put,at},x=232.18){
  const z=-316.44,y=ground(x,z),blue='#18294e',paint='#23634e';
  const arm=(u,r,w,c)=>put('metal',new CylinderGeometry(r,r,w,12),
    at(x+u,y+3.435,z,0,0,pi/2),c);
  cyl('metal',x,y-.03,z,.059,3.47,paint,12);
  arm(.745,.059,1.572,paint);
  arm(1.527,.062,.026,'#478b75');
  arm(0,.072,.157,paint);
  for(const d of [.259,1.301]){
    cyl('metal',x+d,y+3.197,z,.012,.19,steel,8);
    arm(d,.064,.045,green);
    box('metal',x+d,y+3.172,z,.068,.054,.059,steel);
  }
  box('metal',x+.78,y+2.201,z,1.341,1.016,.052,blue);
  for(const side of [-1,1]){
    box('metal',x+.78,y+2.218,z+side*.027,1.307,.982,.006,ivory);
    sign(['学校路段','车辆慢行'],x+.78,y+2.709,z+side*.033,side<0?pi:0,1.278,.953,
      {bg:blue,fg:ivory,weight:500,fill:.52,glow:.09,pixelsPerMetre:134});
  }
}

// Draw the yellow grid clipped to the concrete, not the raised pavement.
function schoolDrive(W){
  const {ground,buf,lin}=W,y=(x,z)=>ground(x,z)+.148;
  const B=buf('pave',249,-308),C=buf('plain',249,-308),slab=buf('lane',249,-308);
  const flags=buf(wicketPaving(W),253,-304);
  const p=(x,z)=>[x,y(x,z),z],cream=lin('#dfdbcf'),ochre=lin('#ffb64b');
  // The broad grey slab has a separate flagged strip beside the wicket.
  // Continue the terracotta borders towards the plaza behind the booth.
  const rows=[-315,-313.75,-312.5,-311.25,-310.55,-310.28,-309,-307.81,-306.72,-306.45,
    -305.3,-304.21,-303.29,-302.5];
  const brick=lin('#b98d7a'),stone=lin('#c7c8c5');
  const concrete=lin('#edf2ff'),slate=lin('#959aa3'),beige=lin('#c8b9a1');
  for(let i=0;i<22;i++)for(let j=0;j<rows.length-1;j++){
    const a=i===0?245.16:i===8?253.2:245+i,b=i===7?253.2:246+i,c=rows[j],d=rows[j+1];
    if(i<12&&c>=-304.21){
      const apron=i<8;
      const tex=(x,z)=>[(x-253.2)/(apron?6.432:1.368),(z+304.21)/(apron?3.42:1.368)];
      flags.quad(p(a,c),p(a,d),p(b,d),p(b,c),up,[tex(a,c),tex(a,d),tex(b,d),tex(b,c)],
        apron?slate:beige);
      continue;
    }
    const grey=i<12&&c< -304.21;
    let tint=grey?concrete:stone;
    if(i>=12){
      if(d-c<.3)tint=brick;
      else if(c>=-310.55&&d<=-306.45)tint=cream;
    }
    const scale=grey?.175:.37;
    (grey?slab:B).quad(p(a,c),p(a,d),p(b,d),p(b,c),up,
      [[a,c],[a,d],[b,d],[b,c]].map(([x,z])=>[x*scale,z*scale]),tint);
  }
  // Keep the hatch inside its golden perimeter. The strip of unpainted
  // concrete separates it from the point where the gate travels.
  const west=245.74,east=251.76,north=-314.72,south=-304.36;
  const line=(a,c,b,d)=>C.quad(...[[a,c],[a,d],[b,d],[b,c]].map(([x,z])=>[x,y(x,z)+.019,z]),
    up,[[0,0],[0,1],[1,1],[1,0]],ochre);
  for(let x=west;x<east;x+=.8)for(const z of [north,south])
    line(x,z-.05,Math.min(east,x+.8),z+.05);
  for(let z=north;z<south;z+=.8)for(const x of [west,east])
    line(x-.05,z,x+.05,Math.min(south,z+.8));
  for(const k of [-1,1])for(let j=-9;j<=9;j++){
    const Z=-308.75+j*1.3;
    const lo=Math.max(west,249.3+k*((k>0?north:south)-Z));
    const hi=Math.min(east,249.3+k*((k>0?south:north)-Z));
    const q=(x,t)=>{const z=Z+k*(x-249.3)+t;return [x,y(x,z)+.019,z]};
    for(let x=lo;x<hi;x+=.78){
      const b=Math.min(hi,x+.78);
      C.quad(q(x,-.05),q(x,.05),q(b,.05),q(b,-.05),up,[[0,0],[0,1],[1,1],[1,0]],ochre);
    }
  }
}

function schoolGate(W){
  const {box,cyl,beam,V,solid,ground}=W;
  const x=253.2,Z=-314.75,y=z=>ground(x,z)+.154;
  W.fence([[250.5,-321],[250.5,-315],[x,-315]]);
  W.fence([[250.5,-296],[250.5,-302.27],[x,-302.27]]);
  // Gate 5 is the advertised pedestrian entrance on Open Day. Fold
  // the same wheeled leaves to the north of the walk and park the motor.
  const pitch=.168,count=24;
  const wheel=new CylinderGeometry(.067,.067,.046,9);
  for(let i=0;i<=count;i++){
    const z=Z+i*pitch,h=y(z);
    cyl('metal',x,h+.12,z,.022,1.709,steel,6);
    box('metal',x,h+.115,z,.297,.063,.083,steel);
    for(const side of [-1,1])W.put('metal',wheel,W.at(x+side*.112,h+.067,z,pi/2,pi/2),ink);
    box('metal',x,h+1.809,z,.122,.037,.117,ivory);
    if(i===count)continue;
    const d=z+pitch,b=y(d);
    beam('metal',V(x,h+1.797,z),V(x,b+1.797,d),.097,.064,steel);
    for(const j of [-1,1])beam('metal',V(x+.024*j,h+.961+.745*j,z),V(x+.024*j,b+.961-.745*j,d),.033,.038,steel);
    box('metal',x,(h+b)*.5+.932,z+pitch/2,.093,.058,.058,'#718088');
  }
  const c=Z+count*pitch+.408;
  box('metal',x,y(c),c,.416,1.762,.816,steel);
  box('metal',x,y(c)+1.761,c,.43,.042,.828,ivory);
  box('metal',x+.214,y(c)+.166,c,.022,1.347,.597,'#858f92');
  box('metal',x+.247,y(c)+1.134,c,.052,.053,.258,steel);
  for(let i=0;i<7;i++)box('plain',x-.214,y(c)+.148+.117*i,c,.014,.032,.618,'#626b70');
  box('plain',x-.215,y(c)+1.07,c,.014,.469,.63,'#d9d7c6');
  W.sign('5号门',x-.224,y(c)+1.302,c,-pi/2,.573,.285,
    {fg:'#153d62',fill:.93,glow:.05,pixelsPerMetre:245});
  const span=count*pitch+.816;
  solid(x,Z+span/2,.438,span);
  // Park the Open Day sign with the folded leaves. This keeps the
  // numbered entrance visible from the zebra on 学院路.
  const a5=x-.72,z5=-312.21,h5=ground(a5,z5)+.153;
  box('metal',a5,h5,z5,.54,.072,1.16,ink);
  for(const k of [-1,1])box('metal',a5,h5+.07,z5+k*.43,.044,1.96,.043,steel);
  box('plain',a5,h5+.343,z5,.091,1.69,1.205,'#163766');
  for(const k of [-1,1]){
    W.sign(['5号门','GATE  5'],a5+k*.048,h5+1.534,z5,k*pi/2,1.07,.763,
      {fg:ivory,fill:.87,glow:.08,pixelsPerMetre:214});
    W.sign(['校园开放日','OPEN  DAY'],a5+k*.048,h5+.818,z5,k*pi/2,1.084,.45,
      {fg:'#ffda78',fill:.93,glow:.08,pixelsPerMetre:222});
  }
  solid(a5,z5,.54,1.2);
  for(const z of [-314.62,-312.53,-310.52,-308.91,-306.59,-304.61,-302.65])
    diagonalCone(W,245.72,z,red);
  gateFive(W,x);
}

export function collegeGates(W){
  if(!gardenGates(W.roads))return false;
  sixteen(W);
  gardenFence(W);
  schoolDrive(W);
  schoolGate(W);
  return true;
}
