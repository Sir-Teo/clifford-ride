// Flanking porches in the January 2024 courtyard photograph. Left is east
// when facing the General Building from 晋福路.
import {MeshStandardMaterial} from './lib/three.module.min.js';

const cream='#edece3',trim='#d6d2c6',silver='#a8a8a0',ink='#364548';
export const entries=[
  {x:-711.5,z:-40.5,side:1,zh:'小    学',en:'ELEMENTARY'},
  {x:-667.5,z:-42,side:-1,zh:'中    学',en:'SECONDARY'}
];

export function porchLights({mats,night}){
  if(!mats||!night||mats.estatesTube)return;
  for(const [name,color,k] of [['estatesTube',0xffecc9,2.36],['estatesEntry',0xfbd6a1,.29],
    ['estatesSoffit',0xffe8c1,.21]]){
    const m=mats[name]=new MeshStandardMaterial({vertexColors:true,emissive:color,
      emissiveIntensity:0,roughness:name==='estatesEntry'?.21:.7});
    night.push([m,k]);
  }
}

function porch(e,{x,z,side,zh,en},items){
  const leaves=e.buf('dquFoliage',x,z);
  const ry=side*Math.PI/2,p=(u,t)=>[x+side*t,z-side*u];
  const block=(u,y,t,w,h,d,c,m='plain',rx=0)=>e.box(m,x+t*side,y,z-u*side,w,h,d,c,ry,rx);
  const sign=(text,u,y,t,w,h,o)=>e.sign(text,x+t*side,y,z-u*side,ry,w,h,
    {fg:'#302821',serif:true,fill:.92,glow:.17,...o});
  const front=4.19,steps=10,d=.291,rise=1.413,b=e.ground(x+front*side,z)+.099,top=b+rise;
  const width=6.45,depth=steps*d;
  // Ten stone risers terminate at the raised landing. Both flanks
  // have continuous cheek walls and polished, sloping handrails.
  block(0,b-.18,.61,width,top-b+.18,1.5,trim);
  for(let i=0;i<steps;i++){
    const t=front-d*(i+.5),h=rise*(i+1)/steps;
    block(0,b-.11,t,width,h+.11,d+.012,i%2?cream:'#e6dcc5');
    block(0,b+h-.055,t+d/2,width,.045,.046,'#cdb187');
  }
  e.solid(...p(0,front/2),width+.53,front,ry);
  for(const s of [-1,1]){
    const u=s*(width/2+.11),angle=Math.atan2(rise,depth),L=Math.hypot(depth,rise);
    block(u,b-.17,.59,.255,rise+1.09,1.48,cream);
    for(let j=0;j<steps;j++){
      const t=front-d*(j+.5);
      block(u,b-.16,t,.24,rise*(j+.5)/steps+.801,d+.008,cream);
    }
    for(const [h,w,c] of [[.615,.255,cream],[.855,.066,ink],[.901,.058,silver]])
      block(u,b+rise*.5+h,front-depth/2,w,w,L+.04,c,'metal',angle);
    for(const a of [.04,.48,.94])
      block(u,b+rise*a+.63,front-depth*a,.06,.261,.06,silver,'metal');
    block(u,top+.91,.65,.071,.064,1.27,silver,'metal');
    // Two white piers and rounded stops frame each entrance.
    const U=s*5.28;
    block(U,b-.32,1.21,1.02,3.86,1.01,cream);
    block(U,b+3.48,1.21,1.077,.166,1.07,trim);
    e.ball('plain',x+side*1.21,b+3.904,z-side*U,.451,cream,.73);
    e.solid(...p(U,1.2),1.06,1.06);
    for(const h of [.57,1.21,1.86,2.47])block(U,b+h,1.219,1.035,.029,1.021,'#a8a693');
    block(U,b+2.211,1.74,.81,.403,.061,'#808681','metal');
    block(U,b+1.714,1.74,.54,.292,.061,'#9b9988','metal');
    // Dense low leaves beside each flight, back from the riding loop.
    block(s*5.46,b-.23,3.022,3.98,.351,1.66,'#b7b29d');
    block(s*5.46,b+.117,3.022,3.87,.069,1.55,'#96a958','hedge');
    e.solid(...p(s*5.46,3.022),3.98,1.66,ry);
    for(let j=0;j<9;j++){
      const [a,c]=p(s*(3.79+j*.391),3.08+.238*Math.sin(j*5));
      const base=b+.132;
      for(let k=0;k<16;k++){
        const A=k*2.391+j,R=.28+.115*Math.sin(A*7),v=R*Math.cos(A),w=R*Math.sin(A);
        const leaf=(l,h)=>[a+v*(.4+h)+w*l,base+h*(.69+.21*Math.cos(A*7)+.108*Math.sin(j*6.94)),c+w*(.4+h)-v*l];
        leaves.quad(leaf(-.51,0),leaf(.51,0),leaf(.51,1),leaf(-.51,1),
          [v*2,.69,w*2],[[.51,.01],[.74,.01],[.74,.49],[.51,.49]],[1.19+k*.06,1.23+k*.029,.56]);
      }
    }
    const [X,Z]=p(s*2.77,.81);
    e.cyl('plain',X,top,Z,.202,.41,cream,9,.276);
    items.push({x:X,z:Z,k:2,s:1.31,lift:top+.41-e.ground(X,Z),c:[.87,1.09,.68]});
  }
  block(0,top,.768,.96,2.89,.85,'#e3dece');
  block(.12,top+1.346,1.207,.616,.75,.03,side===1?'#cd9235':'#66979d');
  for(let j=0;j<4;j++)block(.12,top+1.45+j*.071,1.23,.481,.04,.03,cream);
  if(side===-1)sign('5',-.222,top+2.31,1.229,.437,.44,{fg:'#f6ead4',bg:'#263e3d'});
  block(0,top+2.679,.363,11.94,.86,3.67,cream);
  block(0,top+2.56,.363,11.89,.12,3.67,'#bca980','estatesSoffit');
  for(const u of [-5.2,-3.43,-1.71,1.71,3.43,5.2])block(u,top+2.689,2.205,.021,.821,.016,'#b2ae9d');
  sign(zh,0,top+3.28,2.226,2.11,.439);
  sign(en,0,top+2.851,2.226,3.22,.39);
  for(const u of [-3.34,-1.41,1.41,3.34])
    block(u,top+2.496,1.66,.95,.079,.184,cream,'estatesTube');
}
export function estatesPorches(e,items){
  for(const site of entries)porch(e,site,items);
}

// A row of four blue pop-ups appears on the east side in the 2024
// photograph. Keep the frames against the classroom side of the walk.
export function blueAwnings({buf,box,ground,solid,lin}){
  const b=buf('white',-675,-15);
  const uv=[[0,0],[1,0],[1,1],[0,1]],z=-14.28;
  for(let i=0;i<4;i++){
    const x=-679.02+3.361*i,y=ground(x,z)+.099,d=1.66;
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
      const point=(u,t,h)=>[x+t*c-u*s,y+h,z+t*s+u*c];
      const [X,Y,Z]=point(-1.553,1.553,0);
      box('metal',X,Y-.08,Z,.055,2.49,.055,'#b6babc');
      solid(X,Z,.066,.066);
      box('metal',...point(0,1.56,2.317),.079,.09,3.14,'#a2a597',-a);
      box('white',...point(0,d,2.23),.042,.27,3.343,'#385e9e',-a);
      for(const [r,R,h,H] of [[d,.79,2.5,2.762],[.79,.012,2.762,3.39]]){
        const angle=Math.atan2(H-h,r-R);
        b.quad(point(-r,r,h),point(-R,R,H),point(R,R,H),point(r,r,h),
          [c*Math.sin(angle),Math.cos(angle),s*Math.sin(angle)],uv,
          lin(j%2?'#497fbf':'#568ad7'));
      }
    }
  }
}

// Light pools remain on the existing asphalt patch so riders cross them
// without extra transparent surfaces or per-pixel lights.
export function porchSpill(mesh,night){
  if(!mesh?.material||!night)return;
  const m=mesh.material,prepare=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.emissive.set(0xffda9d);
  m.emissiveIntensity=0;
  night.push([m,.097]);
  m.onBeforeCompile=s=>{
    prepare(s);
    s.vertexShader='varying vec2 courtOffset;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncourtOffset=position.xz+vec2(688.,40.);');
    s.fragmentShader='varying vec2 courtOffset;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        {
          vec2 p=courtOffset;
          vec2 u=fract(floor(p*39.)*vec2(.1031,.1573));
          float grain=fract((u.x+u.y)*dot(u,u+26.21));
          float fade=1.-smoothstep(.008,.089,length(fwidth(p)));
          diffuseColor.rgb*=1.+(grain-.5)*fade*.31;
        }`)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        {
          vec2 p=courtOffset;
          vec2 lobby=(p-vec2(0.,24.8))*vec2(.149,.292);
          vec2 west=(p-vec2(-20.1,-.5))*vec2(.375,.219);
          vec2 east=(p-vec2(17.1,-2.))*vec2(.375,.219);
          totalEmissiveRadiance*=exp(-dot(lobby,lobby))+
            .56*(exp(-dot(west,west))+exp(-dot(east,east)));
        }`);
  };
  m.customProgramCacheKey=()=>key+'-estates-drive';
}
