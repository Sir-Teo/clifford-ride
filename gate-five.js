// Along 学院路 at 5号门. Compare the street tiles in docs/gate-five.md.
// The leaves are wheeled north for the modelled Open Day. The narrower
// south entrance is also open, with its pickets folded against the fence.
import {CylinderGeometry} from './lib/three.module.min.js';
import {topiary} from './xueyuan-planting.js';

const ivory='#f1f0e6',sand='#d4cdbc',shade='#a8a596',ink='#283137';
const steel='#a6aeb0',iron='#243238',gold='#b28e55';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];

// Retain six of the old scatter trees cleared for the paving. Set their
// trunks along the new bed edges, narrowing toward the small plaza.
const transplants=[
  [257.6,-315,258.83,-315.92],[258.7,-311.6,263.64,-315.93],
  [266.1,-314.2,270.36,-311.75],[257.5,-304.4,258.48,-301.66],
  [264.4,-303.5,265.02,-301.8],[267.9,-309.2,270.4,-305.25]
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

function pier(W,x,z){
  const y=W.ground(x,z)+.148;
  const p=(h,w,d,c)=>W.box('plain',x,y+h,z,w,d,w,c);
  p(-.264,.491,2.297,ivory);
  p(-.062,.551,.217,shade);
  p(.155,.533,.046,sand);
  p(1.938,.54,.034,shade);
  p(1.972,.596,.09,sand);
  p(2.062,.691,.073,ivory);
  p(2.135,.613,.053,sand);
  // Dark plaques on the street side. Their detail cannot be read in
  // the capture. A narrow brass surround frames a plain dark insert.
  const disc=(offset,r,col)=>W.put('metal',new CylinderGeometry(r,r,.026,16),
    W.at(x-offset,y+1.64,z,Math.PI/2,Math.PI/2),col);
  disc(.255,.114,gold);disc(.271,.096,iron);
  W.solid(x,z,.55,.55);
}

function wicket(W,x,z){
  const y=W.ground(x,z)+.148;
  for(const h of [.21,1.54]){
    W.box('metal',x+.215,y+h,z,.116,.106,.153,steel);
    W.cyl('metal',x+.247,y+h-.023,z-.077,.039,.154,ink,8);
  }
  for(const h of [.097,.342,1.451,1.654])
    W.box('metal',x+.902,y+h,z-.079,1.354,.046,.063,iron);
  for(let i=0;i<=10;i++){
    const heavy=i===0||i===10;
    W.box('metal',x+.264+i*.128,y+.089,z-.079,heavy?.061:.022,1.602,heavy?.066:.028,iron);
  }
  W.box('metal',x+1.44,y+.909,z-.079,.176,.258,.056,ink);
  for(const s of [-1,1])W.box('metal',x+1.393,y+1.033,z-.079+.046*s,.136,.031,.049,steel);
  W.solid(x+.908,z-.079,1.38,.097);
}

// A light projecting roof is visible behind the two southern piers.
// The supports and small table under it are interpretations.
function shadeStand(W){
  const {ground,box,solid}=W;
  const x=256.04,z=-304.59,y=ground(x,z)+.148;
  for(const a of [-1,1])for(const b of [-1,1]){
    const u=x+a*1.05,v=z+b*.908,g=ground(u,v)+.148;
    box('metal',u,g-.04,v,.068,y+2.374-g,.068,steel);
    box('metal',u,g-.041,v,.132,.142,.132,iron);
    solid(u,v,.136,.136);
  }
  box('plain',x,y+2.328,z,2.771,.084,2.463,sand);
  box('white',x,y+2.404,z,2.819,.05,2.501,ivory);
  for(const side of [-1,1]){
    box('metal',x,y+2.264,z+.905*side,2.48,.072,.049,steel);
    box('metal',x+side,y+2.255,z,.054,.076,1.78,steel);
  }
  // Short feet of different lengths keep the tabletop level on the rise.
  const X=x-.15;
  for(const a of [-1,1])for(const b of [-1,1]){
    const u=X+.206*a,v=z+.604*b,g=ground(u,v)+.148;
    box('metal',u,g-.018,v,.041,y+.759-g,.041,iron);
  }
  box('metal',X,y+.63,z,.428,.112,1.276,steel);
  box('white',X,y+.736,z,.598,.063,1.43,'#8e6244');
  for(const d of [-.41,.06]){
    box('white',X,y+.798,z+d,.279,.024,.313,ivory);
    box('white',X+.01,y+.824,z+d,.206,.003,.297,'#eff5ed',.17);
    for(let i=-2;i<=2;i++)box('metal',X+.031*i,y+.828,z+d,.006,.001,.182,shade,.16);
  }
  solid(X,z,.6,1.43);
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

function bin(W){
  const x=248.68,z=-301.67,y=W.ground(x,z)+.013;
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
  for(const z of [-315,-304.21,-302.27])pier(W,x,z);
  wicket(W,x,-302.51);
  shadeStand(W);
  border(W,255.15,261.28,-313.75,1.79,.148);
  border(W,262.89,266.73,-313.75,1.79,.148);
  border(W,259.24,266.73,-304.6,1.37,.148);
  for(const z of [-311.55,-305.45])border(W,267.22,273.3,z,1.19,0);
  bin(W);
}
