// East face of #923. The 2024 plan shows the shallow bow. From the pool
// the glazed ribbon stands over an open gallery, with another setback
// behind the flower boxes. The heights between those bands are estimates.
import {MeshStandardMaterial,DataTexture,LinearFilter} from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';

const north=[676.7,-844.5],south=[677,-773.3];
const back=z=>north[0]+(south[0]-north[0])*(z-north[1])/(south[1]-north[1]);
const centre=-810.65,half=13.15,bulge=3.6,radius=(half**2+bulge**2)/(2*bulge);
const front=z=>681.5+Math.max(0,bulge-radius+Math.sqrt(Math.max(0,radius**2-(z-centre)**2)));
// Five broad openings span the bow. Three facets between each pair of
// columns carry the fascia and coping along the same circular arc.
const knots=[-844.42,-839,-831.1,-827.5,-823.8];
for(let i=1;i<=15;i++)knots.push(centre+half*(2*i/15-1));
knots.push(-792.1,-786.1,-779.5,-773.4);
const rim=knots.map(z=>[front(z),z]);
export const verandaPlan=[north,...rim,south];

const plaster='#f2ede2',cap='#fffaf0',stone='#c7b9a3',shadow='#978973';
const iron='#283b40',bronze='#9f8353',aqua='#296d70';
const slab=39.68;
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const rect=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];

// u runs north along the wall, v faces the water. The jambs and glass
// use the same local frame even at the shoulders of the arc.
function face({buf,lin,box},[x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w;
  const yaw=Math.atan2(-dz,dx),normal=[-dz,0,dx];
  const p=(u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v];
  function panel(u,width,y,h,v,c,m='plain',seed){
    const l=u-width/2,r=u+width/2;
    const uv=seed!==undefined?room:m==='lobbyGlass'||m==='clubWash'?rect(1,1):rect(width/3,h/3);
    buf(m,x,z).quad(p(l,y,v),p(r,y,v),p(r,y+h,v),p(l,y+h,v),normal,uv,lin(c),seed);
  }
  function block(u,width,y,h,v,d,c,m='plain'){
    box(m,...p(u,y,v),width,h,d,c,yaw);
  }
  return {w,p,panel,block,yaw};
}

// A hard sunlit edge and a shaded wall joint, including on low graphics.
function floor({buf,lin},a,b,y,inner,shade,down=false){
  const points=[[back(a[1]),a[1]],a,b,[back(b[1]),b[1]]];
  const q=buf('plain',...a),i=q.nv;
  for(const [j,[x,z]] of points.entries()){
    q.v(x,y,z,0,down?-1:1,0,x/3,z/3,...lin(j===0||j===3?inner:shade));
  }
  if(down)q.tri(i,i+1,i+2,i,i+2,i+3);
  else q.tri(i,i+2,i+1,i,i+3,i+2);
}

function doors(e,u,w,y,h,v,id){
  const {panel,block}=e;
  panel(u,w,y,h,v,iron,'metal');
  for(const d of [-1,1]){
    const c=u+d*w/4;
    panel(c,w/2-.1,y+.09,h-.17,v+.028,'#77a4a3','lobbyGlass');
    block(u+.105*d,.032,y+.78,.62,v+.089,.056,bronze,'metal');
    panel(c,w/2-.1,y+.17,.075,v+.048,'#607d7c','metal');
  }
  panel(u,w-.1,y+h-.48,.06,v+.058,iron,'metal');
  for(const side of [-1,1]){
    const a=u+side*(w/2+.45);
    panel(a,.82,y+.11,h-.17,v,'#427578','dquPane',id);
    block(a,.85,y,.11,v,.12,stone);
  }
}

function flowers(env,e,i){
  // The reference shows clusters of pink blooms between stretches of
  // plain coping. Reuse the near-field leaf atlas for their silhouettes.
  const {p,block,w}=e,u=w/2;
  const width=Math.min(w-.48,2.65);
  block(u,width,40.20,.34,-.38,.52,'#ded5c5');
  block(u,width+.055,40.49,.074,-.38,.57,cap);
  block(u,width-.074,40.562,.018,-.43,.39,'#443f2b','white');
  const leaves=env.buf('dquFoliage',...rim[i]);
  const count=Math.ceil(width*9);
  for(let j=0;j<count;j++){
    const seed=wallSeed(923,i,j)/65535;
    const a=u+width*((j+.5)/count-.5),t=.16+.091*seed,depth=-.47+.138*Math.sin(j*2.4);
    const y=40.56,Y=y+.25+.19*seed;
    const cell=j%5===0?5:j%4===0?3:0,l=(cell%4+.015)/4,b=1-((cell>>2)+.99)/2;
    const uv=[[l,b],[l+.242,b],[l+.242,b+.49],[l,b+.49]];
    const lean=.162*Math.cos(j*2.4);
    leaves.quad(p(a-t,y,depth),p(a+t,y,depth),p(a+t,Y,depth+lean),p(a-t,Y,depth+lean),
      [1,0,0],uv,[1.17,1.1,1.08]);
  }
}

// Raised continuous courses around the curve have common ends. A line
// of overlapping boxes along the bow tends to flicker from above.
function course({buf,lin},a,b,y,h,v,d,c,m='plain'){
  const q=buf(m,...a),tint=lin(c),L=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const n=[(b[1]-a[1])/L,0,(a[0]-b[0])/L];
  const p=([x,z],H,r)=>[x+v+r*d/2,H,z];
  for(const s of [-1,1]){
    const h0=s===1?y+h:y;
    q.quad(p(a,h0,-1),p(b,h0,-1),p(b,h0,1),p(a,h0,1),[0,s,0],rect(L/3,d/3),tint);
    q.quad(p(a,y,s),p(a,y+h,s),p(b,y+h,s),p(b,y,s),n.map(k=>k*s),rect(h/3,L/3),tint);
  }
}

function ribbon(env){
  for(let i=0;i<rim.length-1;i++){
    const a=rim[i],b=rim[i+1],e=face(env,b,a);
    const {w,panel}=e,u=w/2;
    // Terrazzo just above the deck, the soffit below the
    // ribbon, then the smaller upper terrace directly over the glazing.
    floor(env,a,b,33.289,'#7d6d57','#d9bd90');
    floor(env,a,b,36.02,'#967d58','#dfcfa8',true);
    floor(env,a,b,slab,'#8d847a','#c4b5a8');
    panel(u,w,33.23,.059,0,shadow);
    panel(u,w,36.02,.81,0,plaster);
    // Offset the backing along X so adjacent facets meet at their seams.
    const f=face(env,[b[0]-.123,b[1]],[a[0]-.123,a[1]]);
    f.panel(u,w,36.83,2.19,0,iron,'metal');
    panel(u,w,39.02,1.42,0,plaster);
    course(env,a,b,36.22,.102,.025,.136,cap);
    course(env,a,b,36.77,.093,-.032,.237,stone);
    course(env,a,b,38.94,.13,-.005,.256,aqua,'metal');
    course(env,a,b,39.23,.073,.012,.128,cap);
    course(env,a,b,40.44,.1,-.045,.225,cap);
    f.panel(u,w,slab,40.44-slab,0,stone);
    const n=Math.ceil(w/1.6);
    for(let j=0;j<n;j++){
      const c=w*(j+.5)/n;
      panel(c,w/n-.056,36.91,1.99,-.085,'#344e55','dquPane',wallSeed(923,41,i*10+j));
    }
    panel(u,w,38.48,.052,-.046,'#45575a','metal');
    // Alternating raised and lowered turquoise blinds in the 2023 view.
    if(i===2||i===20||i===21||i>=7&&i<10||i>=13&&i<16){
      const drop=i===2?.59:i===21?1.27:1.97;
      panel(u,w,38.92-drop,drop,-.014,i===2?'#167f78':'#1e7776');
      course(env,a,b,38.88-drop,.045,.001,.051,'#585650','metal');
    }
    if(!env.compact&&i%3!==1)flowers(env,e,i);
  }

  // The square pilasters continue past the cross beam to four projecting
  // fins above each opening. Darker plinths pick up the edge of the pool.
  for(const i of [1,2,3,4,7,10,13,16,19,20,21,22]){
    const [x,z]=rim[i],X=x-.35;
    env.box('plain',X,33.265,z,.69,5.97,.74,plaster);
    env.box('plain',X,33.28,z,.79,.31,.84,stone);
    env.box('plain',X,33.59,z,.83,.074,.88,cap);
    env.box('plain',X,35.82,z,.78,.2,.85,cap);
    for(let j=0;j<4;j++)env.box('plain',X,37.39+j*.345,z,1.04,.126,1.17,cap);
  }

  if(env.compact)return;
  // A sheltered walkway behind the columns. The centre opens through
  // double glass doors. Two secondary doors serve the straight returns.
  for(const [i,z] of [-835.05,-810.65,-782.8].entries()){
    const e=face(env,[678,z+2.1],[678,z-2.1]);
    e.block(2.1,4.2,33.265,2.755,-.65,1.27,'#bbac94');
    doors(e,2.1,2.2,33.31,2.58,0,wallSeed(923,44,i));
    e.block(2.1,2.74,33.291,.028,.21,.46,stone);
  }
  for(let j=0;j<18;j++){
    const z=-842+j*3.89,x=front(z)-1.35;
    env.box('metal',x,35.935,z,.282,.085,.65,iron);
    env.box('white',x,35.915,z,.223,.02,.56,'#fff5cc');
  }
}

// Raised wrought-iron grilles. Draw the ring with flat strips instead of
// many torus meshes. The central disc and cross sit at separate depths.
function grille(env,e,u){
  const {p,panel}=e,y=46.85,r=.928;
  const metal=env.buf('metal',677,-810),color=env.lin('#273941');
  const strip=(a,b,c,d,w,v)=>{
    const len=Math.hypot(c-a,d-b),s=w*.5/len,x=(d-b)*s,h=(a-c)*s;
    metal.quad(p(u+a-x,y+b-h,v),p(u+c-x,y+d-h,v),p(u+c+x,y+d+h,v),
      p(u+a+x,y+b+h,v),[1,0,0],rect(1,1),color);
  };
  for(const s of [-1,1]){
    panel(u+s*r,.072,y-r,2*r,.092,iron,'metal');
    panel(u,2*r+.072,y+s*r-.036,.072,.098,iron,'metal');
    strip(-r,-s*r,r,s*r,.074,.12);
  }
  strip(-r,0,r,0,.065,.123);
  strip(0,-r,0,r,.065,.125);
  e.block(u,2.12,y-r-.14,.101,.094,.25,cap);
  const n=env.compact?8:16;
  for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n,b=a+2*Math.PI/n;
    strip(.426*Math.cos(a),.426*Math.sin(a),.426*Math.cos(b),.426*Math.sin(b),.077,.147);
  }
  panel(u,.166,y-.083,.166,.169,iron,'metal');
}

function hall(env){
  const e=face(env,south,north),{panel,block,w}=e;
  // The east-bank night photo shows gold fans on the plaster, behind
  // the black ironwork. One shared falloff, no local lights or shadows.
  if(env.mats&&env.night){
    const data=new Uint8Array(32*32*4);
    for(let i=0;i<1024;i++){
      const x=(i%32-15.5)/16,y=(i>>5)/31;
      const glow=(.46+.54*Math.exp(-x*x/(.08+y*.58)))*(1-y**3);
      data.set([255*glow,210*glow,62*glow,255],4*i);
    }
    const map=new DataTexture(data,32,32);
    map.minFilter=map.magFilter=LinearFilter;
    map.needsUpdate=true;
    const m=env.mats.clubWash=new MeshStandardMaterial({vertexColors:true,
      emissive:0xffffff,emissiveMap:map,emissiveIntensity:0});
    env.night.push([m,.84]);
    for(let j=0;j<18;j++)panel((j+.5)*w/18,w/18,44.48,4.49,.018,plaster,'clubWash');
    for(const j of [6,12])panel(j*w/18,2.22,44.48,5.72,.431,plaster,'clubWash');
  }
  // The original club wall supplies the plaster behind these reveals.
  // Each group of six tall openings ends at a stepped masonry pier.
  const step=w/18;
  for(let j=0;j<18;j++){
    const u=(j+.5)*step,id=wallSeed(923,45,j);
    const width=step-1.13;
    if(j===2||j===8||j===15){
      doors(e,u,1.94,slab+.08,2.98,.026,id);
    }else{
      panel(u,width,slab+.12,3,.03,iron,'metal');
      panel(u,width-.18,slab+.21,2.82,.057,j%4?'#33717a':'#27525c','dquPane',id);
      for(const s of [-1,1])panel(u+s*.641,.067,slab+.12,3,.091,iron,'metal');
      panel(u,width,42.14,.065,.096,iron,'metal');
      block(u,width+.1,slab,.12,.092,.23,stone);
    }
    panel(u,1.81,43.61,.61,.04,iron,'metal');
    for(const s of [-1,1])panel(u+s*.449,.79,43.67,.49,.066,'#486168','dquPane',id);
    panel(u,2.14,44.71,.72,.041,'#4d6771','dquPane',id);
    panel(u,.061,44.71,.72,.075,iron,'metal');
    grille(env,e,u);
  }
  for(const y of [43.26,44.38,48.43]){
    block(w/2,w-.4,y,.173,.096,.27,cap);
    block(w/2,w-.4,y-.079,.079,.045,.16,stone);
  }
  block(w/2,w-.4,48.94,.98,-.045,.23,plaster);
  block(w/2,w-.4,49.92,.146,-.045,.365,cap);
  for(const j of [6,12]){
    const u=j*step;
    block(u,2.22,slab+.012,10.49,.18,.48,plaster);
    block(u,2.52,50.18,.22,.18,.65,cap);
    block(u,1.82,50.4,.49,.18,.51,plaster);
    block(u,2.04,50.89,.129,.18,.61,cap);
    // Decorated lozenges on the light pilasters, as seen from the pool.
    for(const [v,size,c] of [[.452,1.1,'#a73949'],[.488,.72,'#63354c'],[.523,.344,cap]]){
      env.box('metal',...e.p(u,46.32-size/2,v),size,size,.043,c,e.yaw,0,Math.PI/4);
    }
  }
  if(env.compact)return;
  // The pool-side guard has a small square joined to each corner of
  // the outer frame. The taller tennis mesh is inset behind this rail.
  const green='#203d35';
  for(const y of [50.09,51.08])block(w/2,w-.34,y,.056,0,.071,green,'metal');
  for(let j=0;j<=36;j++){
    const u=.24+j*(w-.48)/36;
    block(u,.056,50.05,1.05,0,.061,green,'metal');
    if(j===36)break;
    if(j%2===0){
      const x=u+(w-.48)/72;
      for(const s of [-1,1]){
        panel(x+s*.22,.051,50.394,.38,.036,green,'metal');
        panel(x,.49,50.558+s*.21,.052,.036,green,'metal');
        for(const l of [-1,1]){
          const A=x+.221*s,B=50.584+l*.211,C=x+.974*s,D=50.584+l*.491;
          env.buf('metal',677,-810).quad(e.p(A,B-.028,.034),e.p(C,D-.028,.034),
            e.p(C,D+.028,.034),e.p(A,B+.028,.034),[1,0,0],rect(1,1),env.lin(green));
        }
      }
    }
    if(j%6!==3)continue;
    block(u,.077,50.065,1.89,-.095,.077,green,'metal');
    block(u,.115,51.865,.082,.106,.472,green,'metal');
    block(u,.297,51.785,.144,.389,.352,iron,'metal');
    block(u,.259,51.761,.024,.389,.29,'#fff2c5','white');
  }
}

// The south wing returns towards the camera. Only the last three
// clerestories glow in the east-bank photo. Its parapet and the light
// positions are fitted to the existing seam and surveyed outside corner.
function clerestory(env){
  const corner=[714,-766.2],southFace=face(env,[714.124,-738],corner);
  const end=face(env,corner,[696,-766.1]);
  for(const e of [southFace,end]){
    const {panel,block,w}=e;
    panel(w/2,w,41.64,6.69,.023,plaster);
    block(w/2,w,45.64,.18,.108,.24,cap);
    block(w/2,w,45.53,.11,.084,.2,stone);
    if(env.compact)block(w/2,w,48.38,.16,.092,.21,cap);
    const n=e===end?4:8;
    for(let j=0;j<n;j++){
      const u=w*(j+.5)/n;
      if(j>0)panel(j*w/n,.105,41.65,3.87,.045,stone);
      const lit=e===southFace&&j>=5&&env.mats?.clubWash;
      panel(u,2.46,46.05,1.16,.052,iron,'metal');
      panel(u,2.32,46.12,1.02,.067,lit?cap:'#355761',lit?'clubWash':'plain');
      for(const s of [-1,0,1])panel(u+s*.58,.057,46.12,1.02,.09,iron,'metal');
      panel(u,2.32,46.61,.054,.096,iron,'metal');
    }
    const x=e===end?1.46:w-1.46;
    if(env.mats?.clubWash)panel(x,2.47,41.74,3.72,.072,plaster,'clubWash');
    for(const [d,col] of [[.99,bronze],[.65,cap]])
      env.box('metal',...e.p(x,43.61-d/2,.21-d*.063),d,d,.03,col,e.yaw,0,Math.PI/4);
  }
}

export function clubVeranda(env){
  ribbon(env);
  hall(env);
  clerestory(env);
}
