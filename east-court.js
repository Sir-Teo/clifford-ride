// The light roof at the end of 倚湖街. Keep the site itself unlabelled.
// See docs/east-court.md for roof traces, site grading and uncertainties.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
import {teachingGarden} from './east-garden.js';
import {makeUpperApproach} from './east-approach.js';
import {wallSeed} from './architecture.js';

const rect=(a,b,c,d)=>[[a,b],[a,d],[c,d],[c,b]];
const outline=[[780,660],[780,686.4],[784,686.4],[784,698],[795,698],
  [795,703],[809.7,703],[809.7,689.5],[797.9,689.5],[797.9,676],
  [814.8,676.8],[814.8,681],[822.7,681],[822.7,677.1],[835.3,677.5],
  [835.3,683.2],[844.5,683.2],[844.5,677.8],[854.2,677.8],[854.2,666.4],
  [844.8,666.4],[844.8,663.7],[809,662.7],[790,661],[790,660]];
const hash=p=>p?.reduce((h,x)=>Math.imul(h,31)+x|0,0);
export function eastCourtModel(data){
  if(data.eastCourt||hash(data.roads?.[624]?.[5])!==-187153502||
     hash(data.estate?.[0])!==1780597349||hash(data.areas?.[4]?.[1])!==340797272||
     !data.buildings)return data;
  // Defer to any new survey of this previously empty parcel.
  for(const [,,,,p] of data.buildings){
    let x=Infinity,X=-Infinity,z=Infinity,Z=-Infinity;
    for(let i=0;i<p.length;i+=2){
      x=Math.min(x,p[i]);X=Math.max(X,p[i]);z=Math.min(z,p[i+1]);Z=Math.max(Z,p[i+1]);
    }
    if(x<8560&&X>7750&&z<7160&&Z>6500)return data;
  }
  const record=[5,3,1,'',outline.flat().map(n=>Math.round(10*n)),2];
  // The original car stood on the new south crossing. Use the vacant
  // stall next to the northern pair, preserving instance order and paint.
  const items=hash(data.roads[620]?.[5])===-171658198&&data.items?
    data.items.map(([x,z,k,a],i)=>x===5484&&z===5472&&k===4&&a===-302?
      [5475,5106,4,309]:data.items[i]):data.items;
  return {...data,items,eastCourt:{plan:[record]}};
}
const plots=[[778,643.4,787,650],[775,650,856,709],[775,709,807,716],[807,709,841,712]];
const beds=[[775.3,652,777,693],[775.3,700,777,715],[779,713.8,788,715.6],
  [791,650.2,803,651.6],[816,650.2,835,652.2],[847.6,650.2,855.8,652.2],
  [854.5,684,856,709],[817,685,821.4,686.4],
  [834,685,838,686.5],[810,710,827,711.6]];
const trees=[[776.2,656],[776.2,663],[776.2,675],[776.2,683],[776.2,689],[776.2,704],
  [776.2,711],[782,714.6],[800,650.9],[819,651.2],[830,651.2],[849,651.2],[854,651.2],
  [855.2,686],[855.2,700],[855.2,708],[814,710.8],[823,710.8]]
  .map(([x,z],i)=>({x,z,k:i%6===1?1:0,s:.74+.059*(i%4),lift:.45}));
export const eastCourtMap={decks:plots.map(a=>rect(...a)),beds:beds.map(a=>rect(...a)),
  courts:[rect(814,692,839,706)],pools:[],trees};
export function eastCourtBlocked({x,z}){
  if(x<774||x>857||z<643.4||z>717)return false;
  return z<650?x>776&&x<790:z<=710||(x<843&&z<713)||x<808;
}
export function eastCourtLift(x,z,ground){
  if(!eastCourtBlocked({x,z}))return 0;
  return plots.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d) ? .12 : 0;
}

const white='#f4f1e7',light='#d3d9d7',iron='#425755',slate='#707e84',blue='#81bad5';
const base=59.52,step=3.63,roof=base+3*step,glass=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
function wall(e,[x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w,yaw=Math.atan2(-dz,dx);
  const P=(u,y,t)=>[x+dx*u-dz*t,y,z+dz*u+dx*t];
  const slab=(u,y,t,l,h,d,c,m='plain')=>e.box(m,...P(u,y,t),l,h,d,c,yaw);
  function panel(u,y,t,l,h,c,key='plain',seed){
    const q=u-l/2,Q=u+l/2;
    e.buf(key,x,z).quad(P(q,y,t),P(Q,y,t),P(Q,y+h,t),P(q,y+h,t),[-dz,0,dx],
      key==='dquPane'?glass:uv(l/2,h/2),e.lin(c),seed);
  }
  return {panel,slab,P,w};
}

function opening(f,u,y,w,id,door,accent){
  const {panel,slab}=f,h=door?2.92:2.12,b=door?y:y+.78,n=door?4:Math.ceil(w/.96);
  panel(u,b,.032,w,h,iron);
  panel(u,b+.073,.052,w-.13,h-.146,id%3?'#81a0a1':'#778f92','dquPane',id);
  for(let i=0;i<=n;i++)panel(u+w*(i/n-.5),b,.076,.06,h,light);
  panel(u,b+h-.5,.084,w,.063,light);
  slab(u,b+h,.105,w+.28,.13,.29,accent);
  if(door){
    for(const t of [-.125,.125])slab(u+t,y+.74,.13,.046,.65,.07,light,'metal');
  }else{
    slab(u,b-.12,.13,w+.28,.117,.32,accent);
    panel(u,b+.631,.086,w,.041,white);
  }
}
function sides(e,j,a){
  const b=outline[(j+1)%outline.length],f=wall(e,a,b),{w,slab,panel}=f;
  e.walls.push([...a,...b]);
  panel(w/2,base-1,0,w,1,'#a8a193');
  const gallery=j>=8&&j<=17;
  panel(w/2,base,0,w,roof-base,gallery?'#c2c7c8':white);
  if(!gallery){
    slab(w/2,roof,-.117,w,.68,.232,white);
    slab(w/2,roof+.68,-.117,w+.044,.139,.33,blue);
  }
  if(w<2.4)return;
  const count=Math.max(1,Math.round(w/4.48)),spacing=w/count;
  for(let h=0;h<3;h++){
    const y=base+h*step;
    slab(w/2,y+step-.25,.056,w,.19,.17,white);
    for(let k=0;k<count;k++){
      const id=wallSeed(9026,j,4*k+h),u=(k+.5)*spacing;
      const door=!h&&((j===24&&k===1)||(j===13&&k===1)||(j===18&&k===0)||
        (j===2&&k===1)||(j===3&&k===1)||(j===22&&k===1));
      if(w<3.3||j===7)continue;
      if(j===6&&k===count-1)opening(f,u,y,1.81,id,false,white);
      else opening(f,u,y,Math.min(door?3.42:3.62,spacing-.85),id,door,white);
    }
  }
  if(w<3.3||gallery)return;
  for(let k=1;k<count;k++){
    const u=k*spacing;
    slab(u,base,.103,.32,roof-base,.25,white);
    if((k+j)%3)continue;
    const [x,,z]=f.P(u,base,.316);
    e.cyl('metal',x,base,z,.072,roof-base+.34,light,10);
    for(let h=0;h<3;h++)slab(u,base+.26+h*step,.26,.19,.063,.22,slate,'metal');
  }
}

// Two continuous open galleries with solid parapets in front of
// the stepped inner wall. The projecting stair has one higher window.
function galleries(e){
  const run=(a,b,n,depth,sharedEnd=false)=>{
    const {w,slab,P}=wall(e,a,b);
    for(let h=1;h<=3;h++){
      const y=base+h*step;
      slab(w/2,y-.247,-depth/2,w,.247,depth,'#d9d6ca');
      slab(w/2,y,-.095,w,h===3?.83:1.23,.196,white);
      slab(w/2,y+(h===3?.83:1.23),-.088,w,.111,.24,h===3?blue:white);
      for(let k=0;k<n;k++){
        slab((k+.5)*w/n,y-.311,-.828,1.292,.067,.162,'#fffbed');
        slab((k+.5)*w/n,y-.284,-1.467,w/n,.041,.063,light,'metal');
      }
    }
    for(let k=0;k<=n-(sharedEnd?1:0);k++){
      const u=k*w/n;
      slab(u,base,.019,.372,roof-base+.952,.421,blue);
      slab(u,base,.025,.416,.239,.47,'#5f9cb9');
      const [x,,z]=P(u,base,.019);
      e.solid(x,z,.401,.44);
    }
  };
  run([799.98,683.94],[854.09,683.94],9,7.896);
  run([799.98,689.41],[799.98,683.94],1,2.16,true);
  const f=wall(e,[809.7,694.04],[809.7,689.5]);
  f.panel(2.27,roof+.538,.017,1.81,1.379,'#82969a','dquPane',403);
  for(const u of [1.354,1.944,2.552,3.194])f.panel(u,roof+.539,.026,.051,1.41,white);
  f.panel(2.27,roof+1.557,.028,1.86,.051,white);
}

function roofscape(e){
  const b=e.buf('plain',800,670),start=b.nv;
  for(const [x,z] of outline)b.v(x,roof,z,0,1,0,x/4,z/4,...e.lin('#b1ab9c'));
  for(const [i,j,k] of ShapeUtils.triangulateShape(outline.map(q=>new Vector2(...q)),[]))
    b.tri(start+i,start+k,start+j);
  // Bright rectangular grid above the north-west landing.
  for(let i=0;i<3;i++)e.box('plain',781+i*3.94,roof,665.6,.22,1.31,9.82,white);
  for(let i=0;i<8;i++)e.box('plain',784.94,roof+1.31,661+i*1.32,8.14,.19,.29,white);
  for(const [x,z,w,d] of [[785,672,8.6,4.2],[806.9,694.1,4.5,8.5],
    [839.6,679.5,7.5,4.8],[851.3,669.8,4.25,5.2]]){
    e.box('plain',x,roof,z,w,2.58,d,white);
    e.box('plain',x,roof+2.58,z,w+.28,.17,d+.28,light);
    e.box('plain',x,roof+2.75,z,w-.31,.057,d-.31,'#867f72');
    e.box('metal',x,roof+.59,z+d/2,2.46,1.29,.14,iron);
    for(let k=0;k<8;k++)e.box('metal',x,roof+.64+.16*k,z+d/2+.1,2.53,.063,.09,light);
  }
  e.box('plain',807.28,roof,691.77,4.84,2.578,4.54,white);
  e.box('plain',807.28,roof+2.578,691.77,4.94,.172,4.64,light);
  // Cluster along the parapet visible above the long roof.
  const {slab}=wall(e,outline[21],outline[22]);
  for(let i=0;i<14;i++){
    const u=1.65+2.45*i;
    slab(u,roof,-1.15,1.87,.16,1.16,slate);
    slab(u,roof+.16,-1.15,1.69,.93,.98,light,'metal');
    for(const d of [-.41,.41])slab(u+d,roof+1.09,-1.15,.72,.055,.76,iron,'metal');
  }
  for(const x of [816,823,830,837])e.box('plain',x,roof,670,.08,.053,12,'#ccc6b5');
}

function shelters(e){
  // Painted roof sheets in two blues and pale grey. A triangular open web
  // carries each span. The cantilever on the south returns to the west wall.
  for(const [x,z,X,Z,n,colour] of [
    [780,652.1,802.5,659.7,4,'#526891'],[813,654.1,843.9,661.36,6,'#a8b4ac'],
    [798.4,684.18,810.4,688.8,2,'#849369'],[789,703.25,804.7,715.3,3,'#b3bfba'],
    [789,698.3,794.6,703.25,1,'#b3bfba']]){
    const roofY=base+(z===684.18?3.43:4.27),d=Z-z,w=X-x,zz=(z+Z)/2;
    e.box('metal',(x+X)/2,roofY,zz,w,.103,d,colour);
    const teeth=Math.round(w/.61);
    for(let i=0;i<=teeth;i++)
      e.box('metal',x+i*w/teeth,roofY+.102,zz,.042,.055,d,i%9===0?light:colour);
    if(z===652.1)for(let j=0;j<8;j++)
      e.box('metal',783.76+j*1.19,roofY+.138,zz,1.09,.093,d,'#934467');
    for(const v of [z+.25,Z-.25])e.box('metal',(x+X)/2,roofY-.21,v,w,.28,.19,light);
    for(let i=0;i<=n;i++){
      const u=x+.32+i*(w-.64)/n;
      for(const v of [z+.28,Z-.28]){
        if(z===698.3&&v>Z-.5)continue;
        if(x===780&&i===0&&v<656)continue;
        e.box('metal',u,base,v,.168,roofY-base-.16,.168,white);
        e.box('plain',u,base,v,.37,.45,.37,light);
        e.solid(u,v,.37,.37);
      }
      e.box('metal',u,roofY-.17,zz,.14,.17,d,white);
      e.box('metal',u,roofY-.8,zz,.14,.12,d-.47,white);
      const step=(d-.56)/10;
      for(let k=0;k<10;k++)e.box('metal',u,roofY-.49,z+.28+(k+.5)*step,
        .077,.079,Math.hypot(step,.61),white,0,(k%2?1:-1)*Math.atan2(.61,step));
    }
  }
  // A small square roof is visible on the west corner of the entrance
  // canopy. The simple windowed enclosure below it is an estimate.
  const centre=779.397,depth=654.937;
  e.box('plain',centre,base,depth,2.896,.887,3.096,white);
  e.box('metal',centre,base+.887,depth,2.817,1.543,3.014,'#547073');
  e.box('plain',centre,base+2.43,depth,2.896,1.383,3.096,white);
  e.box('plain',centre,base+3.813,depth,3.413,.286,3.513,'#f0eee6');
  e.box('plain',centre,base+4.099,depth,2.964,.416,3.212,light);
  e.box('plain',centre,base+4.515,depth,3.413,.126,3.513,'#e5e3da');
  for(const u of [-1.416,1.416])for(const v of [-1.506,1.506])
    e.box('plain',centre+u,base+.883,depth+v,.161,1.558,.167,blue);
  for(const u of [-.467,.467])e.box('plain',centre+u,base+.883,depth-1.511,.043,1.558,.039,white);
  for(const h of [.887,2.014,2.425])e.box('plain',centre,base+h,depth-1.519,2.816,.067,.094,white);
  e.solid(centre,depth,2.899,3.109);

  // Short timber frames east of the striped playing surface.
  for(const [x,z,d] of [[841.8,692,9.6],[849.53,692,4.6]]){
    for(const a of [x,x+4.7]){
      for(let b=z;b<=z+d;b+=d/2){
        e.box('plain',a,base,b,.153,3.15,.153,'#a57e56');
        e.solid(a,b,.15,.15);
      }
      e.box('plain',a,base+3.15,z+d/2,.18,.19,d+.55,'#986d4f');
    }
    for(let j=0;j<=Math.ceil(d/.46);j++)
      e.box('plain',x+2.35,base+3.34,z+j*d/Math.ceil(d/.46),5.25,.135,.092,'#bb946b');
  }
}
function pitch(e){
  const stripe=(x,z,X,Z,col,h=.026)=>e.box('plain',(x+X)/2,base+h,(z+Z)/2,X-x,.008,Z-z,col);
  for(let i=0;i<10;i++)stripe(814+i*2.5,692,816.5+i*2.5,706,i%2?'#53865a':'#477f51',.011);
  for(const z of [692.8,705.2])stripe(815.8,z-.04,837.2,z+.04,white);
  for(const x of [815.8,826.5,837.2])stripe(x-.042,692.8,x+.042,705.2,white);
  for(const side of [-1,1]){
    const x=826.5+10.7*side,X=x-side*3.35;
    e.schoolGoal(x,base+.021,699,side,0,3.36,1.82);
    for(const z of [695.8,702.2])stripe(Math.min(x,X),z-.045,Math.max(x,X),z+.045,white);
    stripe(X-.04,695.8,X+.04,702.2,white);
  }
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    e.box('plain',826.5+2.14*Math.sin(a),base+.026,699+2.14*Math.cos(a),.43,.009,.076,white,a);
  }
  // Ball-stop netting behind the goals. Leave a walking gap at the north.
  for(const [a,b] of [[[812.6,690.8],[812.6,707.3]],[[840.4,707.3],[840.4,690.8]]]){
    const f=wall(e,a,b);
    f.panel(f.w/2,base,.008,f.w,4.1,iron,'rail');
    for(let i=0;i<=4;i++)f.slab(i*f.w/4,base,0,.092,4.25,.092,iron,'metal');
    for(let i=0;i<=12;i++)f.slab(f.w/2,base+.1+i*.337,0,f.w,.024,.035,iron,'metal');
    e.walls.push([...a,...b]);
  }
}
function grounds(e){
  for(const [i,[x,z,X,Z]] of plots.entries()){
    // The first 60 cm of the entrance crosses the edge of the level bench.
    const count=i?1:2;
    const point=(u,j)=>{
      const v=!i&&j===1?644:z+(Z-z)*j/count;
      return [u,i?base:e.ground(u,v)+.12,v];
    };
    if(i)e.box('plain',(x+X)/2,base-.21,(z+Z)/2,X-x,.19,Z-z,'#ac9c84');
    for(let j=0;j<count;j++)
      e.buf('pave',x,z).quad(point(x,j),point(x,j+1),point(X,j+1),point(X,j),
        [0,1,0],uv((point(x,j+1)[2]-point(x,j)[2])/4,(X-x)/4),e.lin('#d5d0be'));
  }
  e.box('plain',826.5,base,699,30.2,.008,16.9,'#57845e');
  e.box('plain',827.4,base,686.1,32,.01,8.9,'#40714e');
  e.box('plain',804.5,base,683.1,12.9,.009,12.28,'#486966');
  e.box('plain',816,base,708.56,22,.013,2.02,'#a85744');
  // Short seats between the courtyard planters and the grass.
  for(const [x,z] of [[820,684.51],[836,686.99],[795,652.14],[822,652.79]]){
    for(let i=0;i<4;i++)
      e.box('plain',x,base+.431,z-.18+.12*i,2.86,.064,.102,'#b28863');
    for(const side of [-1,1])e.box('metal',x+.95*side,base,z,.16,.438,.44,iron);
    e.solid(x,z,2.86,.46);
  }
  const plants=trees.map(t=>({...t}));
  for(const [x,z,X,Z] of beds){
    const a=(x+X)/2,b=(z+Z)/2,w=X-x,d=Z-z;
    e.box('plain',a,base,b,w,.34,d,'#bcad93');
    e.box('plain',a,base+.34,b,w+.08,.07,d+.08,white);
    e.box('plain',a,base+.41,b,w-.19,.024,d-.19,'#655c46');
    e.solid(a,b,w,d);
    const n=Math.ceil(Math.max(w,d)/.88);
    for(let i=0;i<n;i++){
      const u=w>d?x+(i+.5)*w/n:a,v=w>d?b:z+(i+.5)*d/n;
      if(trees.some(t=>Math.abs(t.x-u)<.49&&Math.abs(t.z-v)<.49))continue;
      plants.push({x:u,z:v,k:2,s:.68+(i%4)*.042,lift:.53});
    }
  }
  return plants;
}
export function makeEastCourt(W){
  if(!W.D.eastCourt)return [];
  outline.forEach((a,j)=>sides(W,j,a));
  galleries(W);
  roofscape(W);
  shelters(W);
  pitch(W);
  teachingGarden(W,base);
  W.tops.push({p:outline,st:5,name:'',floors:3,lo:base,top:roof+2.807,eastCourt:true});
  return grounds(W).concat(makeUpperApproach(W));
}
