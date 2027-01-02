// The long hall facing 福华路, pictured during works in May 2017.
// Keep the existing hall and north wing rings. Facing the street,
// +x is towards the doors and +z follows the palm row south.
import * as T from './lib/three.module.min.js';
import {parkedCycles} from './school-scooter-bays.js';

const offwhite='#eeeae2',cream='#dfd6c6',stone='#afa597',dark='#332f2c',frame='#514d46';
const landing=30.69;
// The upper floor ends eleven bays down. A restaurant of one tall storey
// carries on past the mapped ring, to the yard at 福华七街. Stops
// 09004800121705021545574959B and 09004800121705021546032219B.
export const hallStep=-410.3,hallEnd=-384.3,annexTop=35.5;
export const hallCourt=[[606.25,-487,646.85,-470],[606.25,-470,613,hallEnd]];
export const hallPalms=[-464.6,-459.5,-454.6,-449.4,-444.3,-439.5,-434,-427.9,
  -423.1,-417.9,-412.1,-406.8,-401.1,-396.2,-391.4,-387.1].map((z,i)=>({
  x:608.91+.09*Math.sin(i*6.9),z,k:1,species:1,s:1.08+.09*Math.sin(i*2.81),lift:.498,
  crownPose:{stretch:.82+.068*Math.cos(i*5.25),azimuth:i*2.52}
}));

// Parallel cars with two wheels up on the footway, and scooters in the gap
// between them. The kinds and the gaps follow the stops, the cars do not.
export const hallCars=[-449.5,-443.1,-413.2,-406.9,-399.6].map((z,i)=>({
  x:604.93+(z+575.4)*.00395,z,k:4,s:-.004+(i%4===2?Math.PI:0),parkModel:[4,1,0,2,5][i],c:[[.02,.022,.026],[.6,.62,.63],[.3,.02,.03],[.02,.02,.024],[.82,.83,.82]][i]
}));
export function hallCycles(W){
  const list=[[606.1,-433.3,1.35,'#c98a98',{case:'#efeee5'}],[605.7,-431.9,1.75,'#c5c8c8',{}],
  [606,-430.7,1.5,'#2b3a55',{case:'#333135'}],[605.9,-429.4,1.66,'#3a3a40',{}],[606.6,-426.2,.2,'#5b6570',{bike:true}]];
  // At the mouths of 八街, 九街 and 十二街 on 2 May 2017.
  for(const [x,z,a,c,o] of [[577.3,-334,1.5,'#2b2e33',{}],[583.4,-293.3,1.4,'#8e2733',{bike:true}],[584.6,-293.2,1.7,'#303e4d',{}],
    [582.3,-162.9,1.9,'#d9dadb',{case:'#b3352b'}],[584.9,-162.8,2.4,'#262a31',{}]]){
    parkedCycles(W,[[x,z,a,c,{...o,lift:.125}]]);W.solid(x,z,.7,1);
  }
  parkedCycles(W,list.map(([x,z,a,c,o])=>[x,z,a,c,{...o,lift:.275}]));
  for(const [x,z] of list)W.solid(x,z,.7,1);
}

// The gallery sits on a shallow plinth. Interpolate between the nosings
// so the wheel can follow both perpendicular flights and the outer corner.
export function hallLift(x,z,ground){
  if(x<606.25||x>646.85||z< -487||z>hallEnd||z> -470&&x>613)return 0;
  const run=Math.min(x-609.38,z+473.22,635.32-x,hallEnd-z);
  return run<=0?.089:.089+(landing-ground(x,z)-.089)*Math.min(1,run/1.16);
}

function finishes({mats,night}){
  if(mats.cultureBrick)return;
  // Staggered ochre cladding on the narrow storefront piers. Three
  // metres of wall per texture repeat, matching the box UV scale.
  const n=192,bytes=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const row=Math.floor(j/6),u=i+row%2*8;
    const tint=.87+.1*Math.cos(row*1.74+Math.floor(u/16)*4.55)+.04*Math.cos(i*j*23.51);
    const c=j%6&&u%16?[206*tint,135*tint,84*tint]:[139,112,84];
    bytes.set([...c,255],4*(j*n+i));
  }
  const map=new T.DataTexture(bytes,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  mats.cultureBrick=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.88});
  const glass=mats.foyer?.map??null;
  const pane=mats.cultureShop=new T.MeshStandardMaterial({
    map:glass,emissiveMap:glass,vertexColors:true,roughness:.21,metalness:.32,
    emissive:0xffbb88,emissiveIntensity:0
  });
  night?.push([pane,.27]);
}

// Split yellow and buff stones in pale joints on the street side and both
// ends of a planter. The back is against the steps.
const split=['#b99a5c','#a98a52','#c7ad74','#8f7a50','#bfa468','#9d8a62'];
function stoneFace({buf,box,lin,compact},x,y,z,w,h,d,seed){
  box('plain',x,y,z,w,h,d,compact?'#b39860':'#cdc3a6');
  if(compact)return;
  const B=buf('plain',x,z),uv=[[0,0],[.1,0],[.1,.1],[0,.1]];
  for(const [l,at,n] of [[d,(u,v)=>[x-w/2-.012,y+v,z-d/2+u],[-1,0,0]],[w,(u,v)=>[x+w/2-u,y+v,z-d/2-.012],[0,0,-1]],[w,(u,v)=>[x-w/2+u,y+v,z+d/2+.012],[0,0,1]]]){
    const m=Math.round(l/.42),j=(i,k)=>i%m?.13*Math.sin(i*4.7+k*3.1+seed):0,g=.012;
    for(let k=0;k<2;k++)for(let i=0;i<m;i++){
      const a=i*l/m,b=(i+1)*l/m,y0=k*h*.5+.05*Math.sin(i*2.9+seed)*k,Y=k?h:h*.5+.05*Math.sin(i*2.9+seed);
      B.quad(at(a+j(i,k)+g,y0+g),at(b+j(i+1,k)-g,y0+g),at(b+j(i+1,k+1)-g,Y-g),at(a+j(i,k+1)+g,Y-g),n,uv,lin(split[(i*5+k*3+seed)%6]));
    }
  }
}

function forecourt(env){
  const {ground,patch,box,cyl,solid,speck,buf,lin,compact}=env;
  for(const [l,b,r,f] of hallCourt)patch(l,b,r,f,8,(g,w,d)=>{
    // Granite under the canopy. Pale brick in front of the shops, worn and
    // here and there broken.
    const shops=f!==-470,[a,b,c]=shops?[.5,.25,.02]:[1.14,.73,.044];
    g.fillStyle=shops?'#b9aa97':'#b0a99f';g.fillRect(0,0,w,d);
    g.strokeStyle=shops?'#958776':'#9a958b';g.lineWidth=c;
    for(let j=0,k=0;j<d;j+=b,k++)for(let i=shops&&k%2?-a/2:0;i<w;i+=a)g.strokeRect(i,j,a,b);
    if(shops)for(let i=0;i<26;i++){g.fillStyle=i%3?'#a39483':'#7f776c';g.fillRect(i*3.7%w,i*7.9%d,.5+i%3*.25,.25+i%2*.25)}
    // Dark run of the covered carriage entrance through the granite.
    if(f===-470){
      g.fillStyle='#898787';g.fillRect(0,10.66,w,3.6);
      g.fillStyle='#595750';g.fillRect(0,10.5,w,.16);g.fillRect(0,14.26,w,.16);
    }
    speck(g,w,d,w*d*6,.057);
  },.089);
  for(let i=0;i<4;i++){
    const step=i*.33,l=609.38+step,b=-473.22+step,r=635.32-step;
    const y=landing-(3-i)*.117;
    box('pave',(l+613)/2,y-.48,(-470+hallEnd-step)/2,613-l,.48,hallEnd+470-step,'#d0c6b6');
    box('pave',(l+r)/2,y-.48,(b-470)/2,r-l,.48,-470-b,'#d0c6b6');
  }
  // Mixed brown and grey tiles on the terrace, as a loose checkerboard.
  if(!compact){
    const B=buf('pave',611.7,-430),uv=[[0,0],[0,.6],[.6,.6],[.6,0]],tint=['#8b7663','#a59c90','#77695c','#b3aa9c'].map(lin);
    for(let i=0;i<4;i++)for(let j=0;j<88;j++){
      const x=610.42+i*.64,z=-469.9+j*.97;
      if(z>hallEnd-2)break;
      B.quad([x,landing+.006,z],[x,landing+.006,z+.97],[x+.64,landing+.006,z+.97],[x+.64,landing+.006,z],[0,1,0],uv,tint[(i+j)%2+2*((i*7+j*3)%5>3)]);
    }
  }
  for(const [i,{x,z}] of hallPalms.entries()){
    const y=ground(x,z)+.079,d=i%3===1?2.83:2.26;
    // Knee-high walls in irregular yellow stone (09004800121705021545506489B).
    stoneFace(env,x,y,z,1.68,.44,d,i);
    box('plain',x,y+.42,z,1.764,.06,d+.09,'#b9a67c');
    box('pave',x,y+.452,z,1.58,.023,d-.09,'#675440');
    solid(x,z,1.764,d+.09);
  }
  // The two round supports keep the central vehicle opening clear.
  for(const x of [622.25,630.8]){
    const z=-476.66,y=ground(x,z)+.076;
    cyl('plain',x,y,z,.526,4.34,cream,20);
    for(const h of [0,.38,1.18,1.98,2.78,3.58,4.04])
      cyl('metal',x,y+h,z,h===0?.581:.536,h===0?.16:.034,'#807664',20);
    solid(x,z,1.07,1.07);
  }
}

function frameOpening({panel,block},u,y,w,h,n,door=false){
  panel(u,y,.062,w,h,dark,'metal');
  const colour=door?'#aaa198':h>2?'#a58679':'#937c6d';
  const kind=door&&Math.floor(u)%3!==1?'cultureShop':'foyer';
  const cols=n/2;
  panel(u,y+.073,.079,w-.137,h-.139,colour,kind,undefined,
    [[0,.024],[cols,.024],[cols,.972],[0,.972]]);
  for(let i=1;i<n;i++)panel(u+w*(i/n-.5),y,.102,.057,h,frame,'metal');
  if(h>2)panel(u,y+h-.53,.102,w,.077,frame,'metal');
  if(door)for(const d of [-1,1])block(u+d*.128,y+.68,.149,.036,.83,.067,'#d7cabe','metal');
}

function westFacade(wall){
  const {block,panel}=wall,L=470+hallStep,n=11,step=L/n;
  block(L/2,29.86,.182,L,.83,.396,stone);
  block(L/2,38.08,-.125,L,.343,.25,offwhite);
  block(L/2,34.17,.166,L,.224,.754,dark,'metal');
  block(L/2,34.31,1.17,L,.1,1.73,'#556564','metal');
  block(L/2,34.24,2.047,L,.19,.094,dark,'metal');
  for(let j=0;j<=n;j++){
    const u=j*step;
    if(j)block(u,landing,.401,1.17,3.61,.838,j%3?'#f7faf7':'#ecf1ef','cultureBrick');
    block(u,34.17,1.206,.113,.136,1.66,dark,'metal');
    if(j===n)break;
    const x=u+step/2;
    frameOpening(wall,x,landing+.014,step-1.056,3.454,4,j%5!==3);
    if(j%3===0)panel(x-1.14,landing+1.5,.132,.318,.449,'#b4b9ac','white');
    frameOpening(wall,x,35.78,step-(j%4?1.12:.7),1.206,4);
    if(j%5!==3){
      // Condenser racks, the low service guard and open top of the awning.
      block(x,34.425,.446,step-.46,.096,.864,'#b2aba0','metal');
      for(const d of [-1,1])block(x+d*1.14,34.52,.382,1.035,.767,.47,'#c6c3b7','plain');
      for(const d of [-1,1])panel(x+d*1.14,34.59,.623,.64,.622,'#676967','metal');
      for(let l=0;l<6;l++)panel(x,34.553+l*.144,.786,step-.53,.068,dark,'metal');
      for(const d of [-1,1])panel(x+d*(step/2-.31),34.51,.79,.06,.904,dark,'metal');
    }
  }
}

// Brick piers and red boards under a pent roof of cream sheet, with a plain
// white parapet above. The boards carry no names.
function annex(env,wall){
  const {box,buf,lin,solid,walls}=env,{block,panel,pos}=wall;
  const a=470+hallStep,b=470+hallEnd,L=b-a,m=(a+b)/2,n=5,step=L/n,z=(hallStep+hallEnd)/2;
  box('plain',623.5,29.51,z,21,annexTop-29.51,L,offwhite);
  box('plain',623.5,annexTop,z,20.4,.05,L-.6,'#837e75');
  for(const x of [613.15,633.85])box('plain',x,annexTop,z,.3,.32,L,offwhite);
  for(const q of [hallStep+.15,hallEnd-.15])box('plain',623.5,annexTop,q,20.4,.32,.3,offwhite);
  block(m,29.86,.182,L,.83,.396,stone);
  const P=(u,y,v)=>pos(u,y,v),tone=lin('#e6e1cb'),under=lin('#8c897c');
  for(let j=0;j<n;j++){
    const u=a+j*step,w=u+step,B=buf('plain',613,z);
    B.quad(P(u,34.08,2.1),P(w,34.08,2.1),P(w,34.66,.05),P(u,34.66,.05),[-.27,.96,0],[[0,0],[1,0],[1,1],[0,1]],tone);
    B.quad(P(w,34.02,2.1),P(u,34.02,2.1),P(u,34.02,.05),P(w,34.02,.05),[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],under);
    for(let k=0;k<4;k++)block(u+(k+.5)*step/4,34.36,1.08,.035,.05,2.1,'#cfcab4');
    block(w-(j===n-1?.45:0),landing,.401,1.05,3.34,.838,j%2?'#f7faf7':'#ecf1ef','cultureBrick');
    frameOpening(wall,u+step/2,landing+.014,step-1.02,2.62,4,j===1);
    panel(u+step/2,landing+2.68,.3,step-1.05,.62,'#7d2528','plain');
  }
  block(m,34,2.1,L,.11,.07,'#8f8b7c','metal');
  // South side: dark glazing under the returning pent roof. The number of
  // panes is inferred.
  const S=buf('plain',623.5,hallEnd),e=hallEnd,dull=lin('#73756f');
  S.quad([613-2.1,34.08,e+2.1],[634,34.08,e+2.1],[634,34.66,e+.05],[613,34.66,e+.05],[0,.96,.27],[[0,0],[1,0],[1,1],[0,1]],dull);
  S.quad([634,34.02,e+2.1],[613-2.1,34.02,e+2.1],[613,34.02,e+.05],[634,34.02,e+.05],[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],under);
  box('plain',623.5,29.67,e+.03,21,1.03,.1,stone);
  box('cultureBrick',613.4,landing,e+.2,1.05,3.34,.5,'#f7faf7');
  for(let j=0;j<5;j++){
    const x=614.1+(j+.5)*3.97;
    box('foyer',x,landing+.03,e+.05,3.8,2.9,.08,'#5d5650');
    box('metal',x+1.985,landing,e+.08,.09,3.3,.12,dark);
  }
  for(const h of [landing+2.05,landing+2.93])box('metal',624,h,e+.1,19.9,.06,.1,dark);
  for(const s of [[613,-394,613,hallEnd],[613,hallEnd,634,hallEnd],[634,hallEnd,634,-394]])walls.push(s);
}

function northFacade(env,wall){
  const {box,sign,solid}=env;
  const {panel,block}=wall;
  // From the north u increases westwards. A ribbon window runs to
  // the sign blade, opposite four tall pairs of lights at the corner.
  block(10.5,29.91,.083,21,.78,.169,stone);
  block(10.5,38.083,-.114,21,.34,.228,offwhite);
  for(let j=0;j<4;j++){
    const u=1.045+j*2.025;
    frameOpening(wall,u,landing+.04,1.74,3.279,2,j===1||j===2);
    frameOpening(wall,u,34.74,1.715,2.61,1);
    block(u+.972,landing,.116,.208,7.43,.251,offwhite);
  }
  block(8.36,landing,.323,.996,7.993,.732,offwhite);
  frameOpening(wall,14.58,35.693,10.96,1.452,12);
  frameOpening(wall,14.58,landing+.041,10.87,3.21,10,true);
  for(let j=0;j<5;j++)panel(10.25+j*2.043,35.007,.097,.5,.685,'#946344','cultureBrick');
  // The awning crosses the drop-off lane. Its ends return to the hall.
  const x=626.525,z=-474.008;
  box('metal',x,34.46,z,10.24,.584,8.016,'#565454');
  for(const h of [34.46,35.01])box('metal',x,h,z,10.31,.071,8.088,'#968e82');
  box('plain',x,34.389,z,10.026,.073,7.868,'#bbb7ac');
  for(let j=0;j<5;j++)box('white',x-4.26+j*2.13,34.378,z,.076,.035,7.83,stone);
  for(let j=0;j<7;j++){
    box('metal',x-4.5+j*1.5,34.51,z-4.04,.027,.492,.04,frame);
    box('metal',x+5.134,34.51,z-3.51+j*1.17,.028,.492,.044,frame);
  }
  const sx=612.245,sz=-469.443;
  box('plain',sx,landing,sz,1.577,8.4,2.172,cream);
  solid(sx,sz,1.577,2.172);
  box('metal',611.398,33.232,sz,.136,5.742,2.074,'#49323a');
  sign([...'祈福农家菜馆'],611.314,36.091,sz,-Math.PI/2,1.967,5.55,
    {fg:'#f4daa3',bg:'#402936',serif:true,fill:.84,glow:.86,day:.16});
  for(const dz of [-.836,0,.836]){
    box('metal',610.898,38.851,sz+dz,1.064,.033,.03,dark);
    box('metal',610.379,38.812,sz+dz,.279,.07,.211,frame);
    box('white',610.379,38.804,sz+dz,.234,.016,.161,'#dfd8b9');
  }
}

export function cultureHall(env,west,north){
  finishes(env);
  forecourt(env);
  westFacade(west);
  annex(env,west);
  northFacade(env,north);
}
