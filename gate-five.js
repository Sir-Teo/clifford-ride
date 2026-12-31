// Along 学院路 at 5号门. Compare the street tiles in docs/gate-five.md.
// The leaves are wheeled north for the modelled Open Day. The narrower
// south entrance is also open, with its pickets folded against the fence.
import {CylinderGeometry,SphereGeometry,TorusGeometry,RepeatWrapping} from './lib/three.module.min.js';
import {topiary} from './xueyuan-planting.js';
import {gateCorner} from './college-road.js';
import {walkU} from './road-wear.js';

const ivory='#f1f0e6',sand='#d4cdbc',shade='#a8a596',ink='#283137';
const steel='#a6aeb0',iron='#243238';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];

// Retain six of the old scatter trees cleared for the paving. Set their
// trunks along the new bed edges, narrowing toward the small plaza.
const transplants=[
  [257.6,-315,258.83,-315.92],[258.7,-311.6,263.64,-315.93],
  [266.1,-314.2,270.36,-311.75],[257.5,-304.4,258.48,-301.66],
  [264.4,-303.5,262.15,-301.8],[267.9,-309.2,270.4,-305.25]
];
export function avenueTree(t){
  if(t.k!==0||t.x<257||t.x>268||t.z< -315||t.z> -303)return false;
  const mark=transplants.find(([x,z])=>x===t.x&&z===t.z);
  if(!mark)return false;
  [,,t.x,t.z]=mark;
  return true;
}

// Square traffic markers. The tape climbs one face and descends the
// next. Cut the stripes at the same heights on each shared corner.
export function diagonalCone(W,x,z,colour,base=.148){
  const y=W.ground(x,z)+base,b=W.buf('white',x,z);
  const band=[ink,colour,ivory,colour,ivory,colour,ivory,colour,ink].map(W.lin);
  W.box('white',x,y-.022,z,.35,.068,.35,'#22262a');
  W.box('white',x,y+.046,z,.311,.028,.311,'#353638');
  const phase=z< -350?-.21:Math.sin(z*5)*.66;
  function corner(i,j){
    const a=phase+Math.PI*(.25+.5*i);
    const h=j===0?.072:j===9?.742:.093+j*.074+(i%2?.044:-.044);
    const r=.204-h*.198;
    return [x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  }
  for(let i=0;i<4;i++){
    const a=phase+Math.PI*(.5+.5*i);
    for(let j=0;j<band.length;j++)
      b.quad(corner(i+1,j),corner(i,j),corner(i,j+1),corner(i+1,j+1),
        [.99*Math.cos(a),.139,.99*Math.sin(a)],uv,band[j]);
  }
  b.quad(corner(3,9),corner(2,9),corner(1,9),corner(0,9),up,uv,W.lin(ink));
  W.solid(x,z,.35,.35);
}

// The February 2024 photograph resolves the old dark circles as caged
// lamps. Keep their opal lenses lit at dusk without adding point lights.
function bulkhead(W,x,y,z,lens,guard){
  const {mats,night,put,at}=W;
  if(mats?.white&&night&&!mats.gateOpal){
    const m=mats.gateOpal=mats.white.clone();
    m.emissive.setHex(0xffedbf);m.emissiveIntensity=0;
    night.push([m,1.69]);
  }
  put('metal',new CylinderGeometry(.106,.106,.04,16),at(x-.017,y,z,Math.PI/2,Math.PI/2),iron);
  const half=Math.PI/2;
  // Rotate the hemisphere's pole towards 学院路. The mounting plate
  // hides the back. Two horizontal wires cross the central upright in
  // the 2024 photo. Their spacing and the two side lugs are estimates.
  put(mats?.gateOpal?'gateOpal':'white',lens,at(x-.034,y,z,0,0,half,[1,.761,1]),'#e1dfd3');
  put('metal',guard,at(x-.036,y,z,0,0,half,[1,.8,1]),iron,true);
  for(const side of [-1,1]){
    put('metal',guard,at(x-.036,y+.038*side,z,0,half,half,[.925,.74,1]),iron,true);
    W.box('metal',x-.021,y-.012,z+side*.108,.028,.024,.021,iron);
  }
}

function blueFive(g,w,h){
  g.scale(w/128,h/128);
  g.beginPath();g.arc(64,64,58,0,Math.PI*2);
  g.fillStyle='#fbfbf5';g.fill();
  g.strokeStyle='#003fac';g.lineWidth=10;g.stroke();
  g.fillStyle='#003fac';g.font='bold 105px Arial, sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText('5',64,70);
}

function pier(W,x,z,numbered,lens,guard){
  const y=W.ground(x,z)+.148;
  const p=(h,w,d,c)=>W.box('plain',x,y+h,z,w,d,w,c);
  p(-.264,.434,2.599,ivory);
  p(-.117,.45,.158,'#bcbab1');
  p(2.182,.439,.146,'#dfc2b6');
  p(2.328,.471,.047,sand);
  p(2.375,.53,.039,shade);
  p(2.414,.646,.041,sand);
  p(2.455,.777,.091,ivory);
  // The white rectangular courses are narrower than the square backing.
  const B=W.buf('white',x,z);
  for(let j=0;j<24;j++){
    const lo=y+.04+j*.089,hi=lo+.086,tint=W.lin(j%3?'#f8f6ef':'#f1eee5');
    const pt=(h,d)=>[x-.22,h,z+d];
    B.quad(pt(lo,-.202),pt(lo,.202),pt(hi,.202),pt(hi,-.202),[-1,0,0],uv,tint,
      undefined,j<2?[.57,.57,.83,.83]:undefined);
  }
  bulkhead(W,x-.22,y+2.046,z,lens,guard);
  if(numbered){
    W.sign('',x-.225,y+1.773,z,-Math.PI/2,.348,.348,
      {streetPlate:true,pixelsPerMetre:376,glow:.145,draw:blueFive});
    // The pale rectangle below ⑤ has faint rows but no legible wording.
    // Keep the ink on the pier face, inside its original collision outline.
    const strip=(h,H,w,d,c)=>{
      const p=(v,t)=>[x-d,y+h+t,z+v];
      B.quad(p(-w,0),p(w,0),p(w,H),p(-w,H),[-1,0,0],uv,c);
    };
    strip(1.104,.47,.169,.2225,W.lin('#ebdcd2'));
    const ink=W.lin('#c9b7ad');
    for(let j=0;j<9;j++)strip(1.15+j*.045,j===8?.012:.006,j===8?.092:.14-j%3*.012,.2245,ink);
  }
  W.solid(x,z,.45,.45);
}

function wicket(W,x,z){
  const {ground,box,beam,V}=W,y=ground(x,z)+.148;
  for(const h of [.21,1.64]){
    box('metal',x+.211,y+h,z,.116,.106,.153,steel);
    W.cyl('metal',x+.247,y+h-.023,z-.077,.039,.154,ink,8);
  }
  for(const h of [.089,.306,1.775,1.949])
    box('metal',x+.902,y+h,z-.079,1.354,.046,.063,iron);
  for(let i=0;i<=8;i++){
    const heavy=i===0||i===8;
    box('metal',x+.262+i*.16,y+.089,z-.079,heavy?.061:.022,1.897,heavy?.066:.028,iron);
  }
  box('metal',x+1.44,y+.909,z-.079,.176,.258,.056,ink);
  for(const s of [-1,1])box('metal',x+1.393,y+1.033,z-.079+.046*s,.136,.031,.049,steel);
  W.solid(x+.908,z-.079,1.38,.097);

  // 20 Feb 2024, 07:25. Eight spokes run from an open centre to
  // the edges and corners of alternate panels above the passage.
  const Z=-303.24,Y=ground(x,Z)+.148;
  for(const h of [2.02,2.229])box('metal',x,Y+h,Z,.071,.042,1.53,iron);
  for(let i=-3;i<=4;i++){
    const v=Z+i*.214;
    box('metal',x,Y+2.055,v-.107,.039,.18,.023,iron);
    if(i%2||i===4)continue;
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
      const p=(r,t=0)=>V(x,Y+2.145+r*c-t*s,v+r*s+t*c);
      beam('metal',p(.034,-.017),p(.034,.017),j%2?.028:.026,.016,iron);
      beam('metal',p(.034),p(j%2?.133:j%4?.101:.09),.021,.019,iron);
    }
  }
}

// A white porter’s booth stands behind the southern opening. The service
// window faces the pedestrian lane, which remains open on the right.
function booth(W){
  const {ground,box,solid}=W;
  const x=256.21,z=-304.921,y=ground(x,z)+.148;
  const block=(u,h,v,w,H,d,c,m='white')=>box(m,x+u,y+h,z+v,w,H,d,c);
  block(0,-.362,0,1.854,3.036,1.978,ivory);
  block(0,-.209,0,1.894,.332,2.008,'#b7b8b1');
  block(0,2.671,0,2.023,.104,2.137,sand);
  block(0,2.77,0,2.229,.115,2.298,ivory);
  solid(x,z,1.894,2.008);
  const glass=W.buf('foyer',x,z);
  for(const [u,v] of [[-1,0],[0,1],[0,-1]]){
    const point=(a,h,d)=>[x+v*a+u*(.93+d),y+h,z-u*a+v*(.992+d)];
    const trim=(a,h,w,H,d,t,colour)=>box('metal',...point(a,h,d),v?w:t,H,v?t:w,colour);
    // One reflection across the sash and transom. Seat the bars into
    // the booth wall, with the horizontal rails proud at the joints.
    for(const a of [-.689,0,.689])trim(a,.892,.045,1.261,.033,.082,iron);
    for(const h of [.892,1.853,2.117])trim(0,h,1.417,.043,.039,.092,iron);
    const p=(a,h)=>point(a,h,.032);
    glass.quad(p(-.689,.91),p(.689,.91),p(.689,2.14),p(-.689,2.14),[u,0,v],
      [[.04,.09],[.95,.09],[.95,.99],[.04,.99]],[.139,.255,.275]);
    trim(0,.815,1.541,.077,.085,.212,steel);
    trim(0,.794,1.379,.028,.084,.196,iron);
  }
  block(.936,.118,0,.029,2.115,.919,'#a9adab');
  block(.953,.137,0,.032,2.039,.826,ivory);
  block(.981,1.023,.315,.059,.16,.03,iron,'metal');
  // Letter tray and an open book on the counter.
  block(-1.038,.892,-.408,.152,.073,.378,'#405775');
  block(-1.038,.968,-.408,.137,.018,.355,ivory);
  for(const d of [.097,.281])block(-1.031,.893,d,.156,.022,.176,'#f8f4e8');
  // Gridded steel awning below the upper cap. Extend it past the booth
  // and over the gate, with the street edge just above the post caps.
  const left=-3.41,width=2.64,mid=left+width/2;
  for(let i=0;i<=4;i++){
    block(left+i*width/4,2.596,.581,.061,.078,3.614,steel,'metal');
    block(mid,2.591,-1.192+i*.887,width,.074,.059,steel,'metal');
  }
  block(mid,2.665,.581,width+.066,.038,3.607,'#727f82','metal');
  block(mid,2.704,.581,width+.096,.065,3.652,ivory);
  for(const v of [-.882,.876]){
    block(-.955,2.416,v,.089,.248,.09,steel,'metal');
    W.beam('metal',W.V(x-.96,y+2.42,z+v),W.V(x-1.731,y+2.599,z+v),.056,.044,steel);
  }
}

// A common set of eight square tiles across each axis. Stretch the UVs
// for the longer grey flags outside. A single surface keeps the grout
// visible without coplanar strips shimmering in the distance.
export function wicketPaving(W){
  const {mats,cv,tx}=W;
  if(!mats?.white||!cv||!tx)return 'pave';
  if(mats.wicketPaving)return 'wicketPaving';
  const [canvas,g]=cv(256,256),r=W.rng(20240220);
  g.fillStyle='#757777';g.fillRect(0,0,256,256);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=32*i,y=32*j,v=Math.round(232+22*r());
    g.fillStyle='#d6d6d6';g.fillRect(x+1,y+1,31,31);
    g.fillStyle='rgb('+[v,v,v]+')';g.fillRect(x+1,y+1,30,30);
    for(let k=0;k<46;k++){
      g.fillStyle=k%2?'#ffffff26':'#54463813';
      g.fillRect(x+r()*32,y+r()*32,1.37,.93);
    }
  }
  const m=mats.wicketPaving=mats.white.clone();
  m.map=tx(canvas);m.map.wrapS=m.map.wrapT=RepeatWrapping;
  m.map.anisotropy=4;m.roughness=.87;
  return 'wicketPaving';
}

// The paving narrows beyond the apron. Hedges are broken into stretches
// to leave a connection to each lawn, including the north/south walk at
// x=275.4. Coping follows the same measured plane as the feet and paving.
function border(W,a,b,z,width,base){
  const B=W.buf('hedge',a,z),S=W.buf('pave',a,z);
  const curb=W.lin('#d7c9b4'),green=[.48,.749,.39];
  const n=Math.ceil((b-a)/.94);
  for(let i=0;i<n;i++){
    const x=a+i*(b-a)/n,X=a+(i+1)*(b-a)/n;
    const p=(u,v,h)=>[u,W.ground(u,z+v)+base+h,z+v];
    const r=width/2,h=.587;
    for(const s of [-1,1]){
      const face=(m,u,v,U,V,n,c,shade)=>{
        const q=[p(x,u*s,v),p(X,u*s,v),p(X,U*s,V),p(x,U*s,V)];
        m.quad(...q,n,[[x,0],[X,0],[X,.44],[x,.44]],c,undefined,shade);
      };
      face(S,r,-.191,r,.132,[0,0,s],curb,[.41,.41,.86,.86]);
      face(S,r,.132,r-.111,.132,up,curb);
      face(B,r-.111,.082,r-.126,h-.095,[0,0,s],green,[.34,.34,.86,.86]);
      face(B,r-.126,h-.095,r-.221,h,[0,.771,.637*s],green);
    }
    const edge=r-.221;
    B.quad(p(x,-edge,h),p(x,edge,h),p(X,edge,h),p(X,-edge,h),up,
      [[x,0],[x,.4],[X,.4],[X,0]],green);
    if(i===0||i===n-1){
      const u=i===0?a:b,normal=[i===0?-1:1,0,0];
      S.quad(p(u,-r,-.19),p(u,r,-.19),p(u,r,.132),p(u,-r,.132),normal,uv,curb);
      B.quad(p(u,.111-r,.13),p(u,r-.111,.13),p(u,r-.126,h-.095),p(u,.126-r,h-.095),normal,uv,green);
      B.quad(p(u,.126-r,h-.095),p(u,r-.126,h-.095),p(u,edge,h),p(u,-edge,h),normal,uv,green);
    }
  }
  W.solid((a+b)/2,z,b-a,width);
  // Irregular rounded upper layer above the square-cut bed.
  const crowns=Math.floor((b-a)/1.64);
  for(let i=0;i<crowns;i++){
    const u=a+(b-a)*(i+.5)/crowns;
    topiary(W,u,W.ground(u,z)+base+.616,z,.546+.067*Math.sin(u));
  }
}

// The low planted island rounds the corner between the crossing and the
// tiled path. Carry the existing courses and joints around that return.
function corner(W){
  const {x,z,r,walk}=gateCorner;
  const flags=W.buf(wicketPaving(W),x,z),K=W.buf('white',x,z),G=W.buf('hedge',x,z);
  const p=(a,b,h=.148)=>[a,W.ground(a,b)+h,b];
  const stone=W.lin('#9a9890'),slate=W.lin('#959aa3'),leaf=[.393,.664,.259];
  const tile=(a,b,c,d)=>{
    const q=[a,b,c,d];
    flags.quad(...q,up,q.map(([u,,v])=>[(u-253.2)/6.432,(v+304.21)/3.42]),slate);
  };
  const start=-302.5;
  tile(p(walk,start),p(walk,z-r),p(x,z-r),p(x,start));
  // In compact mode the generic ribbon drops a full station (3 m)
  // before the opening. Carry the footway to its first raised joint.
  const end=z+.024;
  const lip=(u,d)=>p(u,d,.265);
  const bridge=[lip(245.46,start),lip(245.46,end),lip(walk,end),lip(walk,start)];
  W.buf('pave',x,z).quad(...bridge,up,bridge.map(([u,,v])=>[walkU(0)+u-246.425,v+590.316]),
    W.lin('#bfd6ed'));
  const kerbEnd=-302.224;
  K.quad(lip(245.29,start),lip(245.46,start),lip(245.46,kerbEnd),lip(245.29,kerbEnd),up,uv,stone);
  K.quad(lip(245.29,start),lip(245.29,kerbEnd),p(245.29,kerbEnd),p(245.29,start),[-1,0,0],uv,stone);
  K.quad(lip(245.29,start),lip(walk,start),p(walk,start),p(245.29,start),[0,0,-1],uv,stone);
  K.quad(lip(walk,start),lip(walk,z),p(walk,z),p(walk,start),[1,0,0],uv,stone);
  // A thin coping course runs between the hatch and the outer flags.
  for(let i=0;i<9;i++){
    const a=245.298+i*.873,b=a+.862;
    const pt=(u,v)=>p(u,-304.21+v,.157);
    K.quad(pt(a,-.045),pt(a,.089),pt(b,.089),pt(b,-.045),up,uv,stone,undefined,
      [.72,.96,.94,.72]);
  }
  const foliage=W.mats?.vergeSprays&&W.buf('vergeSprays',x,z);
  const edge=i=>{
    const a=Math.min(i,12)*Math.PI/24,u=-Math.sin(a),v=-Math.cos(a);
    const at=(w,h)=>p(x+(r-w)*u,z+(r-w)*v+Math.max(i-12,0)*.49,h);
    return {at,u,v};
  };
  for(let i=0;i<15;i++){
    const {at:a,u,v}=edge(i),{at:b,u:U,v:V}=edge(i+1);
    const A=a(0,.148),B=b(0,.148);
    if(i<12)tile(A,B,p(walk,B[2]),p(walk,A[2]));
    const normal=[(u+U)/2,0,(v+V)/2];
    const side=(batch,w,h,d,H,n,c,shade)=>{
      const pts=[a(w,h),b(w,h),b(d,H),a(d,H)];
      batch.quad(...pts,n,uv,c,undefined,shade);
    };
    side(K,0,-.075,0,.268,normal,stone,[.18,.18,.8,.8]);
    side(K,0,.268,.125,.268,up,stone);
    side(G,.123,.165,.151,.597,normal,leaf,[.24,.24,.86,.86]);
    side(G,.151,.597,.259,.688,[normal[0]*.64,.768,normal[2]*.64],leaf);
    side(G,.259,.688,.884,.653,up,leaf);
    side(G,.884,.653,1.039,-.066,normal.map(c=>-c),leaf,[.74,.74,.25,.25]);
    if(foliage){
      const f=i%2*.5,h=.737+.044*Math.sin(i*4);
      const cut=[[f+.13,.51],[f+.38,.51],[f+.38,1],[f+.13,1]],c=[.112,.212,.042];
      foliage.quad(a(.095,.372),b(.105,.306),b(.132,h),a(.153,h-.041),normal,cut,c,
        undefined,[.29,.46,.85,1]);
      foliage.quad(a(.176,.67),b(.154,.678),b(.673,h+.042),a(.724,h+.067),up,cut,c);
    }
    if(i===0||i===14){
      const end=i?b:a,n=i?[0,0,1]:[1,0,0];
      K.quad(end(0,-.075),end(.125,-.075),end(.125,.268),end(0,.268),n,uv,stone);
      G.quad(end(.123,.165),end(.151,.597),end(.884,.653),end(1.039,-.066),n,uv,leaf);
      G.quad(end(.151,.597),end(.259,.688),end(.884,.653),end(.517,.625),n,uv,leaf);
    }
    const [X,,Z]=a(.532,0),[s,,t]=b(.532,0);
    W.solid((X+s)/2,(Z+t)/2,.935+Math.abs(X-s),.935+Math.abs(Z-t));
  }
}

function bin(W){
  const x=248.22,z=-301.97,y=W.ground(x,z)+.148;
  const body='#293b45',lid='#40514a';
  for(const v of [-.217,.217]){
    W.put('metal',new CylinderGeometry(.096,.096,.059,10),W.at(x+.21,y+.105,z+v,0,Math.PI/2),ink);
    W.box('white',x+.241,y+.864,z+v,.153,.045,.051,body);
  }
  W.box('white',x,y+.076,z,.49,.582,.494,body);
  W.box('white',x,y+.658,z,.522,.202,.522,body);
  W.box('white',x,y+.86,z,.58,.046,.564,lid);
  W.box('white',x,y+.906,z,.508,.049,.486,lid);
  W.box('white',x+.316,y+.869,z,.046,.042,.476,lid);
  W.box('white',x-.303,y+.869,z,.067,.041,.244,body);
  W.put('white',new CylinderGeometry(.073,.073,.008,12),
    W.at(x-.248,y+.566,z,Math.PI/2,Math.PI/2),'#b7cac7');
  W.solid(x,z,.595,.565);
}

export function gateFive(W,x){
  const lens=new SphereGeometry(.094,16,5,0,Math.PI*2,0,Math.PI/2);
  const guard=new TorusGeometry(.098,.0055,4,8,Math.PI);
  for(const z of [-315,-304.21,-302.27])pier(W,x,z,z===-304.21,lens,guard);
  wicket(W,x,-302.51);
  booth(W);
  border(W,255.15,261.28,-313.75,1.79,.148);
  border(W,262.89,266.73,-313.75,1.79,.148);
  border(W,259.24,262.86,-304.6,1.37,.148);
  for(const z of [-311.55,-305.45])border(W,267.22,273.3,z,1.19,0);
  corner(W);
  bin(W);
}
